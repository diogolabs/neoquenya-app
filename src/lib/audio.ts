export const FINNISH_VOICE_MISSING_EVENT = "quenya-finnish-voice-missing";
export const PIPER_TTS_STATUS_EVENT = "quenya-piper-tts-status";
export const PIPER_VOICE_ID = "fi_FI-harri-low";
const ONNX_WASM_BASE = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";

export type PiperTtsStatus = {
  state: "downloading" | "synthesizing" | "ready" | "error";
  progress?: number;
  message?: string;
};

type PiperTtsModule = typeof import("@mintplex-labs/piper-tts-web");
type PiperSession = Awaited<ReturnType<PiperTtsModule["TtsSession"]["create"]>>;

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
// Mantém referência ativa para evitar coleta de lixo prematura no Chrome/Android
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

let piperModulePromise: Promise<PiperTtsModule> | null = null;
let piperSessionPromise: Promise<PiperSession> | null = null;
let modelLoadPromise: Promise<void> | null = null;
let modelReady = false;
const audioUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;

export function isAudioSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    ("Audio" in window || "speechSynthesis" in window)
  );
}

export function preloadVoices(): SpeechSynthesisVoice[] {
  return ensureVoicesLoaded();
}

function ensureVoicesLoaded(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const synth = window.speechSynthesis;
  const current = synth.getVoices();
  if (current.length > 0) {
    cachedVoices = current;
  }
  if (!voicesListenerAttached && "addEventListener" in synth) {
    voicesListenerAttached = true;
    synth.addEventListener("voiceschanged", () => {
      cachedVoices = synth.getVoices();
    });
  }
  return cachedVoices.length > 0 ? cachedVoices : synth.getVoices();
}

/**
 * Adapta a ortografia do Quenya (Lição 0 do Atanquesta) para leitura fiel em TTS finlandês.
 * Preserva hiatos (ëa, eä, ëo, ië), vogais longas, consoantes especiais (qu, y, hw, þ/th, ch, ñ, x)
 * e garante que vogais finais com trema (-ë, -ië) não sejam engolidas.
 */
export function quenyaToFinnishTTS(text: string): string {
  if (!text) return "";

  return text
    .toLowerCase()
    .replace(/[«»!?,."]/g, "")
    .replace(/-/g, "")
    .replace(/[’']/g, "")
    // Hiatos e tremas (antes da conversão geral de vogais)
    .replace(/ië(?=\s|$)/g, "ijee")
    .replace(/ië/g, "ije")
    .replace(/ëa|eä/g, "ea")
    .replace(/ëo/g, "eo")
    .replace(/ë(?=\s|$)/g, "ee")
    .replace(/ë/g, "e")
    .replace(/ï/g, "i")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    // Vogais longas -> vogais duplas no finlandês
    .replace(/á/g, "aa")
    .replace(/é/g, "ee")
    .replace(/í/g, "ii")
    .replace(/ó/g, "oo")
    .replace(/ú/g, "uu")
    // Consoantes do Quenya -> equivalentes fonéticos no finlandês
    .replace(/qu/g, "kv")
    .replace(/q/g, "k")
    .replace(/x/g, "ks")
    .replace(/ch/g, "kh")
    .replace(/c/g, "k")
    .replace(/y/g, "j")
    .replace(/hw/g, "hv")
    .replace(/w/g, "v")
    .replace(/þ/g, "s")
    .replace(/th/g, "s")
    .replace(/ñ/g, "n")
    .replace(/\s+/g, " ")
    .trim();
}

export const toQuenyaSpeechText = quenyaToFinnishTTS;

function isFinnishVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = voice.lang.toLowerCase().replace("_", "-").trim();
  if (lang === "fi" || lang.startsWith("fi-")) {
    return true;
  }
  const name = voice.name.toLowerCase();
  return (
    name.includes("finnish") ||
    name.includes("finland") ||
    name.includes("suomi") ||
    name.includes("finlandês") ||
    name.includes("finlandes")
  );
}

function pickFinnishVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const fiVoices = voices.filter(isFinnishVoice);
  if (fiVoices.length === 0) return null;
  return (
    fiVoices.find((v) => v.lang.toLowerCase().replace("_", "-") === "fi-fi") ??
    fiVoices.find((v) =>
      v.lang.toLowerCase().replace("_", "-").startsWith("fi")
    ) ??
    fiVoices[0]
  );
}

export function hasFinnishVoice(): boolean {
  return pickFinnishVoice(ensureVoicesLoaded()) !== null;
}

function notifyFinnishVoiceMissing(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(FINNISH_VOICE_MISSING_EVENT));
}

function emitPiperStatus(status: PiperTtsStatus): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<PiperTtsStatus>(PIPER_TTS_STATUS_EVENT, { detail: status })
  );
}

async function getPiperModule(): Promise<PiperTtsModule> {
  if (!piperModulePromise) {
    piperModulePromise = import("@mintplex-labs/piper-tts-web");
  }
  return piperModulePromise;
}

export async function ensurePiperModelLoaded(): Promise<PiperTtsModule> {
  const tts = await getPiperModule();
  if (modelReady) {
    return tts;
  }

  if (!modelLoadPromise) {
    modelLoadPromise = (async () => {
      const storedVoices = await tts.stored();
      if (!storedVoices.includes(PIPER_VOICE_ID)) {
        emitPiperStatus({ state: "downloading", progress: 0 });
        await tts.download(PIPER_VOICE_ID, (p) => {
          const progress =
            p.total > 0
              ? Math.min(100, Math.round((p.loaded / p.total) * 100))
              : undefined;
          emitPiperStatus({ state: "downloading", progress });
        });
        emitPiperStatus({ state: "ready", progress: 100 });
      }
      modelReady = true;
    })().catch((error) => {
      modelLoadPromise = null;
      throw error;
    });
  }

  await modelLoadPromise;
  return tts;
}

async function getPiperSession(tts: PiperTtsModule): Promise<PiperSession> {
  if (!piperSessionPromise) {
    piperSessionPromise = tts.TtsSession.create({
      voiceId: PIPER_VOICE_ID,
      wasmPaths: {
        onnxWasm: ONNX_WASM_BASE,
        piperData: `${tts.WASM_BASE}.data`,
        piperWasm: `${tts.WASM_BASE}.wasm`,
      },
    }).catch((error) => {
      piperSessionPromise = null;
      throw error;
    });
  }
  return piperSessionPromise;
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

function speakWithNativeTts(text: string, slow: boolean): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    notifyFinnishVoiceMissing();
    return;
  }
  const clean = quenyaToFinnishTTS(text);
  if (!clean) return;

  const synth = window.speechSynthesis;
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }

  const runSpeak = () => {
    const voices = ensureVoicesLoaded();
    const chosen = pickFinnishVoice(voices);
    if (!chosen) {
      notifyFinnishVoiceMissing();
      return;
    }

    try {
      if (synth.paused) {
        synth.resume();
      }
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = slow ? 0.68 : 0.92;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      utterance.voice = chosen;
      utterance.lang = chosen.lang;

      activeUtterance = utterance;
      utterance.onend = () => {
        if (activeUtterance === utterance) activeUtterance = null;
      };
      utterance.onerror = () => {
        if (activeUtterance === utterance) activeUtterance = null;
      };

      synth.speak(utterance);
    } catch {
      // Falha silenciosa se o navegador bloquear síntese
    }
  };

  // No Chrome/Android, chamar cancel() e speak() no mesmo tick pode descartar o áudio
  if (synth.speaking || synth.pending) {
    synth.cancel();
    pendingTimer = setTimeout(runSpeak, 60);
  } else {
    runSpeak();
  }
}

async function speakWithPiper(text: string, slow: boolean): Promise<void> {
  const clean = quenyaToFinnishTTS(text);
  if (!clean) return;

  const playbackRate = slow ? 0.72 : 0.96;
  const cachedUrl = audioUrlCache.get(clean);
  if (cachedUrl) {
    await playAudioUrl(cachedUrl, playbackRate);
    return;
  }

  try {
    const tts = await ensurePiperModelLoaded();
    emitPiperStatus({ state: "synthesizing" });
    const session = await getPiperSession(tts);
    const wav = await session.predict(clean);
    const url = URL.createObjectURL(wav);
    audioUrlCache.set(clean, url);
    await playAudioUrl(url, playbackRate);
  } catch (error) {
    piperSessionPromise = null;
    console.error("[PiperTTS]", error);
    emitPiperStatus({
      state: "error",
      message: error instanceof Error ? error.message : String(error),
    });
    speakWithNativeTts(text, slow);
  }
}

/**
 * Toca o arquivo de áudio MP3 se existir; caso contrário, usa Piper TTS (WASM offline)
 * com fallback para a Web Speech API finlandesa.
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
      void speakWithPiper(text, slow);
    });
    return;
  }

  void speakWithPiper(text, slow);
}
