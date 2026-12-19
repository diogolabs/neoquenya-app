export const FINNISH_VOICE_MISSING_EVENT = "quenya-finnish-voice-missing";
export const PIPER_TTS_STATUS_EVENT = "quenya-piper-tts-status";
export const TTS_VOICE_CHANGE_EVENT = "quenya-tts-voice-change";

export type TtsVoiceProfile = "fi" | "pt-BR";

export const PIPER_VOICES: Record<TtsVoiceProfile, string> = {
  fi: "fi_FI-harri-medium",
  "pt-BR": "pt_BR-faber-medium",
};

export const PIPER_VOICE_ID = PIPER_VOICES.fi;

const TTS_VOICE_STORAGE_KEY = "neoquenya_tts_voice";
const ONNX_WASM_BASE =
  "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";

export type PiperTtsStatus = {
  state: "downloading" | "synthesizing" | "ready" | "error";
  progress?: number;
  message?: string;
  voiceProfile?: TtsVoiceProfile;
};

type PiperTtsModule = typeof import("@mintplex-labs/piper-tts-web");
type PiperSession = Awaited<
  ReturnType<PiperTtsModule["TtsSession"]["create"]>
>;

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
// Mantém referência ativa para evitar coleta de lixo prematura no Chrome/Android
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

let piperModulePromise: Promise<PiperTtsModule> | null = null;
let piperSessionPromise: Promise<PiperSession> | null = null;
let piperSessionProfile: TtsVoiceProfile | null = null;
let modelLoadPromise: Promise<void> | null = null;
let loadedProfile: TtsVoiceProfile | null = null;
const audioUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;

export function getTtsVoiceProfile(): TtsVoiceProfile {
  if (typeof window === "undefined") return "fi";
  try {
    const saved = window.localStorage.getItem(TTS_VOICE_STORAGE_KEY);
    return saved === "pt-BR" ? "pt-BR" : "fi";
  } catch {
    return "fi";
  }
}

export function setTtsVoiceProfile(profile: TtsVoiceProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TTS_VOICE_STORAGE_KEY, profile);
  } catch {
    // Ignora falha de storage em modo privado
  }
  stopActiveAudio();
  piperSessionPromise = null;
  piperSessionProfile = null;
  modelLoadPromise = null;
  loadedProfile = null;
  window.dispatchEvent(
    new CustomEvent<TtsVoiceProfile>(TTS_VOICE_CHANGE_EVENT, { detail: profile })
  );
}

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
 */
export function quenyaToFinnishTTS(text: string): string {
  if (!text) return "";

  return text
    .toLowerCase()
    .replace(/[«»!?,."]/g, "")
    .replace(/-/g, "")
    .replace(/[’']/g, "")
    // Hiatos e tremas (antes da conversão geral de vogais)
    .replace(/ië/g, "ije")
    .replace(/ie/g, "ije")
    .replace(/ëa|eä/g, "ea")
    .replace(/ëo/g, "eo")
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
    .replace(/qu/g, "ku")
    .replace(/q/g, "k")
    .replace(/x/g, "ks")
    .replace(/ch/g, "kh")
    .replace(/c/g, "k")
    .replace(/y/g, "j")
    .replace(/hw/g, "hu")
    .replace(/w/g, "u")
    .replace(/þ/g, "s")
    .replace(/th/g, "s")
    .replace(/ñ/g, "n")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Adapta a ortografia do Quenya para leitura fiel em TTS Português do Brasil (PT-BR).
 */
export function quenyaToPtBrTTS(text: string): string {
  if (!text) return "";

  return text
    .toLowerCase()
    .replace(/[«»!?,."]/g, "")
    .replace(/-/g, "")
    .replace(/[’']/g, "")
    // Hiatos e tremas
    .replace(/ië/g, "iê")
    .replace(/ie/g, "iê")
    .replace(/ëa|eä/g, "êa")
    .replace(/ëo/g, "êo")
    .replace(/ë(?=\s|$)/g, "ê")
    .replace(/ë/g, "e")
    .replace(/ï/g, "i")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    // Vogais longas fechadas para PT-BR
    .replace(/é/g, "ê")
    .replace(/ó/g, "ô")
    // Consoantes do Quenya -> ortografia nativa PT-BR (evita soletração no eSpeak)
    .replace(/qu/g, "cu")
    .replace(/q/g, "c")
    .replace(/x/g, "cs")
    .replace(/(?<=[aeiouáéíóúâêô])ch(?=[aeiouáéíóúâêô])/g, "rr")
    .replace(/ch/g, "r")
    .replace(/c(?=[eiêí])/g, "qu")
    .replace(/g(?=[eiêí])/g, "gu")
    .replace(/hw/g, "ru")
    .replace(/\bh(?=[aeiouáéíóúâêô])/g, "r")
    .replace(/w/g, "u")
    .replace(/y/g, "i")
    .replace(/þ/g, "s")
    .replace(/th/g, "s")
    .replace(/ñ/g, "n")
    // Reduz consoantes dobradas não-nativas do PT-BR
    .replace(/cc/g, "c")
    .replace(/tt/g, "t")
    .replace(/pp/g, "p")
    .replace(/ll/g, "l")
    .replace(/nn/g, "n")
    .replace(/mm/g, "m")
    .replace(/(?<=[aeiouáéíóúâêô])s(?=[aeiouáéíóúâêô])/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

export const toQuenyaSpeechText = quenyaToFinnishTTS;

function convertQuenyaForProfile(
  text: string,
  profile: TtsVoiceProfile
): string {
  return profile === "pt-BR"
    ? quenyaToPtBrTTS(text)
    : quenyaToFinnishTTS(text);
}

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

function pickPtBrVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const ptVoices = voices.filter((v) => {
    const lang = v.lang.toLowerCase().replace("_", "-").trim();
    return lang === "pt-br" || lang.startsWith("pt");
  });
  if (ptVoices.length === 0) return null;
  return (
    ptVoices.find((v) => v.lang.toLowerCase().replace("_", "-") === "pt-br") ??
    ptVoices[0]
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

export async function ensurePiperModelLoaded(
  profile: TtsVoiceProfile = getTtsVoiceProfile()
): Promise<PiperTtsModule> {
  const tts = await getPiperModule();
  const voiceId = PIPER_VOICES[profile];

  if (loadedProfile === profile && modelLoadPromise) {
    await modelLoadPromise;
    return tts;
  }

  modelLoadPromise = (async () => {
    const storedVoices = await tts.stored();
    if (!storedVoices.includes(voiceId)) {
      emitPiperStatus({
        state: "downloading",
        progress: 0,
        voiceProfile: profile,
      });
      await tts.download(voiceId, (p) => {
        const progress =
          p.total > 0
            ? Math.min(100, Math.round((p.loaded / p.total) * 100))
            : undefined;
        emitPiperStatus({
          state: "downloading",
          progress,
          voiceProfile: profile,
        });
      });
      emitPiperStatus({
        state: "ready",
        progress: 100,
        voiceProfile: profile,
      });
    }
    loadedProfile = profile;
  })().catch((error) => {
    modelLoadPromise = null;
    loadedProfile = null;
    throw error;
  });

  await modelLoadPromise;
  return tts;
}

async function getPiperSession(
  tts: PiperTtsModule,
  profile: TtsVoiceProfile
): Promise<PiperSession> {
  const voiceId = PIPER_VOICES[profile];
  if (!piperSessionPromise || piperSessionProfile !== profile) {
    piperSessionProfile = profile;
    piperSessionPromise = tts.TtsSession.create({
      voiceId,
      wasmPaths: {
        onnxWasm: ONNX_WASM_BASE,
        piperData: `${tts.WASM_BASE}.data`,
        piperWasm: `${tts.WASM_BASE}.wasm`,
      },
    }).catch((error) => {
      piperSessionPromise = null;
      piperSessionProfile = null;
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

function speakWithNativeTts(
  text: string,
  slow: boolean,
  profile: TtsVoiceProfile
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (profile === "fi") notifyFinnishVoiceMissing();
    return;
  }
  const clean = convertQuenyaForProfile(text, profile);
  if (!clean) return;

  const synth = window.speechSynthesis;
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }

  const runSpeak = () => {
    const voices = ensureVoicesLoaded();
    const chosen =
      profile === "pt-BR" ? pickPtBrVoice(voices) : pickFinnishVoice(voices);
    if (!chosen) {
      if (profile === "fi") notifyFinnishVoiceMissing();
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
  const profile = getTtsVoiceProfile();
  const clean = convertQuenyaForProfile(text, profile);
  if (!clean) return;

  const playbackRate = slow ? 0.75 : 1.0;
  const cacheKey = `${profile}:${clean}`;
  const cachedUrl = audioUrlCache.get(cacheKey);
  if (cachedUrl) {
    await playAudioUrl(cachedUrl, playbackRate);
    return;
  }

  try {
    const tts = await ensurePiperModelLoaded(profile);
    emitPiperStatus({ state: "synthesizing", voiceProfile: profile });
    const session = await getPiperSession(tts, profile);
    const piperText = /[.!?]$/.test(clean) ? clean : `${clean}.`;
    const wav = await session.predict(piperText);
    const url = URL.createObjectURL(wav);
    audioUrlCache.set(cacheKey, url);
    await playAudioUrl(url, playbackRate);
  } catch (error) {
    piperSessionPromise = null;
    piperSessionProfile = null;
    console.error("[PiperTTS]", error);
    emitPiperStatus({
      state: "error",
      message: error instanceof Error ? error.message : String(error),
      voiceProfile: profile,
    });
    speakWithNativeTts(text, slow, profile);
  }
}

/**
 * Toca o arquivo de áudio MP3 se existir; caso contrário, usa Piper TTS (WASM offline)
 * no perfil selecionado (FI ou PT-BR) com fallback para a Web Speech API.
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
