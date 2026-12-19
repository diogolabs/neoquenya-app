type SupertonicModule = typeof import("./supertonicTts");

let supertonicModulePromise: Promise<SupertonicModule> | null = null;

function getSupertonicModule(): Promise<SupertonicModule> {
  if (!supertonicModulePromise) {
    supertonicModulePromise = import("./supertonicTts");
  }
  return supertonicModulePromise;
}

export const TTS_STATUS_EVENT = "quenya-tts-status";
const LEGACY_TTS_VOICE_STORAGE_KEY = "neoquenya_tts_voice";

export type TtsStatus = {
  state: "downloading" | "initializing" | "synthesizing" | "ready" | "error";
  progress?: number;
  loadedBytes?: number;
  totalBytes?: number;
  message?: string;
};

export interface PhonemeRule {
  readonly pattern: RegExp;
  readonly replacement: string;
  readonly description: string;
}

/**
 * Regras fonéticas Quenya → Finlandês (restauradas da v2.4 — commit 09d27a7).
 * Estruturadas em tabela ordenada para facilitar futuras ampliações.
 *
 * Atenção à ordem:
 * - Limpeza de notações lexicográficas do Eldamo vem antes das regras de fim de palavra (`(?=\s|$)`).
 * - Hiatos/vogais finais (`ië(?=\s|$)`, `ë(?=\s|$)`) vêm antes das regras gerais (`ië`, `ë`).
 * - Dígrafos (`qu`, `ch`, `hw`, `th`) vêm antes das letras simples (`q`, `c`, `w`).
 */
export const QUENYA_FINNISH_PHONEME_RULES: readonly PhonemeRule[] = [
  // Limpeza de pontuação e marcações lexicográficas do Eldamo
  {
    pattern: /[«»!?,."()*·[\]/:¹²³⁴]+/g,
    replacement: "",
    description: "Remove pontuação, parênteses, colchetes e sobrescritos",
  },
  {
    pattern: /-/g,
    replacement: "",
    description: "Remove hifens de afixos e compostos",
  },
  {
    pattern: /[’']/g,
    replacement: "",
    description: "Remove apóstrofos de elisão",
  },
  // Mácrons e caracteres especiais raros do léxico
  { pattern: /ā/g, replacement: "aa", description: "Mácron ā → aa" },
  { pattern: /ē/g, replacement: "ee", description: "Mácron ē → ee" },
  { pattern: /ī|î/g, replacement: "ii", description: "Mácron ī / circunflexo î → ii" },
  { pattern: /ō/g, replacement: "oo", description: "Mácron ō → oo" },
  { pattern: /ū/g, replacement: "uu", description: "Mácron ū → uu" },
  { pattern: /χ/g, replacement: "kh", description: "Chi grego χ → kh" },
  // Hiatos e tremas (antes da conversão geral de vogais — v2.4)
  {
    pattern: /ië(?=\s|$)/g,
    replacement: "ijee",
    description: "Hiato final -ië → ijee (evita vogal final engolida)",
  },
  { pattern: /ië/g, replacement: "ije", description: "Hiato medial ië → ije" },
  {
    pattern: /ëa|eä/g,
    replacement: "ea",
    description: "Hiato ëa/eä → ea",
  },
  { pattern: /ëo/g, replacement: "eo", description: "Hiato ëo → eo" },
  {
    pattern: /ë(?=\s|$)/g,
    replacement: "ee",
    description: "Vogal final -ë → ee (evita vogal final engolida)",
  },
  { pattern: /ë/g, replacement: "e", description: "Trema ë → e" },
  { pattern: /ï/g, replacement: "i", description: "Trema ï → i" },
  { pattern: /ä/g, replacement: "a", description: "Trema ä → a (evita [æ])" },
  { pattern: /ö/g, replacement: "o", description: "Trema ö → o (evita [ø])" },
  // Vogais longas → vogais duplas no finlandês
  { pattern: /á/g, replacement: "aa", description: "Vogal longa á → aa" },
  { pattern: /é/g, replacement: "ee", description: "Vogal longa é → ee" },
  { pattern: /í/g, replacement: "ii", description: "Vogal longa í → ii" },
  { pattern: /ó/g, replacement: "oo", description: "Vogal longa ó → oo" },
  { pattern: /ú/g, replacement: "uu", description: "Vogal longa ú → uu" },
  // Consoantes do Quenya → equivalentes fonéticos no finlandês (v2.4)
  { pattern: /qu/g, replacement: "kv", description: "Dígrafo qu → kv" },
  { pattern: /q/g, replacement: "k", description: "q → k" },
  { pattern: /x/g, replacement: "ks", description: "x → ks" },
  { pattern: /ch/g, replacement: "kh", description: "ch → kh" },
  { pattern: /c/g, replacement: "k", description: "c → k (sempre oclusiva)" },
  { pattern: /y/g, replacement: "j", description: "y consonantal → j finlandês" },
  { pattern: /hw/g, replacement: "hv", description: "hw → hv" },
  { pattern: /w/g, replacement: "v", description: "w → v ([ʋ] aproximante)" },
  { pattern: /þ/g, replacement: "s", description: "Thorn þ → s (Quenya tardio)" },
  { pattern: /th/g, replacement: "s", description: "th → s (Quenya tardio)" },
  { pattern: /ñ/g, replacement: "n", description: "ñ → n" },
] as const;

let activeAudio: HTMLAudioElement | null = null;
const audioUrlCache = new Map<string, string>();
let predictQueue: Promise<void> = Promise.resolve();
let speakRequestSeq = 0;
let lastSpeechRequest: { text: string; slow: boolean } | null = null;
let legacyStorageCleaned = false;

function cleanupLegacyVoicePreference(): void {
  if (legacyStorageCleaned || typeof window === "undefined") return;
  legacyStorageCleaned = true;
  try {
    window.localStorage.removeItem(LEGACY_TTS_VOICE_STORAGE_KEY);
  } catch {
    // Ignora falha de storage em modo privado
  }
}

/**
 * Adapta a ortografia do Quenya para leitura em TTS finlandês usando as regras da v2.4.
 * Aceita `extraRules` opcionais para facilitar testes e ampliações futuras.
 */
export function quenyaToFinnishTTS(
  text: string,
  extraRules: readonly PhonemeRule[] = []
): string {
  if (!text) return "";

  let output = text.toLowerCase();
  for (const rule of QUENYA_FINNISH_PHONEME_RULES) {
    output = output.replace(rule.pattern, rule.replacement);
  }
  for (const rule of extraRules) {
    output = output.replace(rule.pattern, rule.replacement);
  }

  return output.replace(/\s+/g, " ").trim();
}

export const toQuenyaSpeechText = quenyaToFinnishTTS;

export function isAudioSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "Audio" in window &&
    typeof WebAssembly === "object"
  );
}

function emitTtsStatus(status: TtsStatus): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<TtsStatus>(TTS_STATUS_EVENT, { detail: status })
  );
}

function stopActiveAudio(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
}

async function playAudioUrl(url: string, playbackRate: number): Promise<void> {
  stopActiveAudio();
  const audio = new Audio(url);
  audio.playbackRate = playbackRate;
  activeAudio = audio;
  audio.onended = () => {
    if (activeAudio === audio) activeAudio = null;
  };
  audio.onerror = () => {
    if (activeAudio === audio) activeAudio = null;
  };
  await audio.play();
}

async function playGeneratedAudio(url: string): Promise<void> {
  try {
    await playAudioUrl(url, 1.0);
  } catch (error) {
    // Bloqueio de autoplay após download longo ou AbortError por novo clique:
    // não trata como erro de carregamento do modelo offline.
    console.warn("[TTS] Falha ao reproduzir áudio gerado:", error);
  }
}

function runSerializedSynthesis<T>(fn: () => Promise<T>): Promise<T> {
  const next = predictQueue.then(fn, fn);
  predictQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export async function ensureOfflineVoiceLoaded(): Promise<void> {
  cleanupLegacyVoicePreference();
  const { createOrGetSupertonicEngine } = await getSupertonicModule();
  let emittedDownload = false;
  await createOrGetSupertonicEngine((event) => {
    if (event.state === "downloading") {
      emittedDownload = true;
    }
    emitTtsStatus(event);
  });
  if (emittedDownload) {
    emitTtsStatus({ state: "ready", progress: 100 });
  }
}

async function speakWithOfflineVoice(
  text: string,
  slow: boolean
): Promise<void> {
  cleanupLegacyVoicePreference();
  const requestSeq = ++speakRequestSeq;
  lastSpeechRequest = { text, slow };

  const clean = quenyaToFinnishTTS(text);
  if (!clean) return;

  const cacheKey = `${slow ? "slow" : "normal"}:${clean}`;
  const cachedUrl = audioUrlCache.get(cacheKey);
  if (cachedUrl) {
    await playGeneratedAudio(cachedUrl);
    return;
  }

  let url: string;
  try {
    const { createOrGetSupertonicEngine } = await getSupertonicModule();
    let emittedDownload = false;
    const engine = await createOrGetSupertonicEngine((event) => {
      if (event.state === "downloading") {
        emittedDownload = true;
      }
      if (requestSeq === speakRequestSeq || event.state === "downloading") {
        emitTtsStatus(event);
      }
    });

    if (emittedDownload) {
      emitTtsStatus({ state: "ready", progress: 100 });
    }
    if (requestSeq !== speakRequestSeq) return;

    emitTtsStatus({ state: "synthesizing" });
    const wavBlob = await runSerializedSynthesis(() =>
      engine.synthesize(clean, {
        speed: slow ? 0.78 : 1.0,
        totalStep: 5,
      })
    );
    if (requestSeq !== speakRequestSeq) return;

    url = URL.createObjectURL(wavBlob);
    audioUrlCache.set(cacheKey, url);
  } catch (error) {
    console.error("[SupertonicTTS]", error);
    const message = error instanceof Error ? error.message : String(error);
    const shouldPurge =
      /invalid|corrupt|protobuf|onnx|parse|incompleto/i.test(message);
    try {
      const { resetSupertonicEngine } = await getSupertonicModule();
      await resetSupertonicEngine(shouldPurge);
    } catch {
      supertonicModulePromise = null;
    }
    if (requestSeq === speakRequestSeq) {
      emitTtsStatus({ state: "error", message });
    }
    return;
  }

  if (requestSeq !== speakRequestSeq) return;
  await playGeneratedAudio(url);
}

/**
 * Tenta novamente baixar/carregar o motor de voz feminina finlandesa offline
 * e reproduz a última palavra ou frase solicitada.
 */
export function retryLastOfflineSpeech(): void {
  if (typeof window === "undefined") return;
  const last = lastSpeechRequest;
  void getSupertonicModule()
    .then(({ resetSupertonicEngine }) => resetSupertonicEngine(false))
    .then(() => {
      if (last) {
        void speakWithOfflineVoice(last.text, last.slow);
      } else {
        void ensureOfflineVoiceLoaded().catch((error) => {
          console.error("[SupertonicTTS]", error);
          emitTtsStatus({
            state: "error",
            message: error instanceof Error ? error.message : String(error),
          });
        });
      }
    });
}

/**
 * Toca o arquivo de áudio MP3 se existir; caso contrário, usa a voz finlandesa feminina
 * offline (Supertonic 3 F1, ONNX INT8 via WASM) com adaptação fonética da v2.4.
 */
export function speakQuenya(
  text: string,
  options?: { slow?: boolean; audioFile?: string }
): void {
  const slow = Boolean(options?.slow);
  const audioFile = options?.audioFile;

  if (typeof window === "undefined") return;

  if (audioFile) {
    playAudioUrl(audioFile, slow ? 0.75 : 1.0).catch(() => {
      void speakWithOfflineVoice(text, slow);
    });
    return;
  }

  void speakWithOfflineVoice(text, slow);
}
