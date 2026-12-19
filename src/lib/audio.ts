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
const MIN_ONNX_MODEL_BYTES = 1_000_000;
const LEGACY_PIPER_VOICES = ["fi_FI-harri-low"] as const;
const MAX_DOWNLOAD_ATTEMPTS = 2;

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
type OpfsWritable = {
  write: (data: BufferSource | Blob) => Promise<void>;
  close: () => Promise<void>;
  abort?: () => Promise<void>;
};
type WritableOpfsFileHandle = FileSystemFileHandle & {
  createWritable?: () => Promise<OpfsWritable>;
};

class VoiceSwitchedError extends Error {
  constructor() {
    super("Voz TTS alterada durante o carregamento.");
    this.name = "VoiceSwitchedError";
  }
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
// Mantém referência ativa para evitar coleta de lixo prematura no Chrome/Android
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

let piperModulePromise: Promise<PiperTtsModule> | null = null;
let resolvedPiperModule: PiperTtsModule | null = null;
let piperSessionPromise: Promise<PiperSession> | null = null;
let piperSessionProfile: TtsVoiceProfile | null = null;
let modelLoadPromise: Promise<void> | null = null;
let loadingProfile: TtsVoiceProfile | null = null;
const loadedProfiles = new Set<TtsVoiceProfile>();
let voiceGeneration = 0;
let speakRequestSeq = 0;
let predictQueue: Promise<void> = Promise.resolve();
let legacyCleanupDone = false;
const audioUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;

function resetPiperSingleton(tts: PiperTtsModule | null): void {
  if (tts?.TtsSession) {
    tts.TtsSession._instance = null;
  }
}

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
  voiceGeneration += 1;
  stopActiveAudio();
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignora falha de cancelamento da Web Speech API
  }
  piperSessionPromise = null;
  piperSessionProfile = null;
  modelLoadPromise = null;
  loadingProfile = null;
  resetPiperSingleton(resolvedPiperModule);
  if (piperModulePromise) {
    void piperModulePromise.then(resetPiperSingleton).catch(() => {});
  }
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
    piperModulePromise = import("@mintplex-labs/piper-tts-web").then((mod) => {
      resolvedPiperModule = mod;
      return mod;
    });
  }
  return piperModulePromise;
}

async function getPiperOpfsDir(): Promise<FileSystemDirectoryHandle | null> {
  if (
    typeof navigator === "undefined" ||
    !navigator.storage ||
    typeof navigator.storage.getDirectory !== "function"
  ) {
    return null;
  }
  try {
    const root = await navigator.storage.getDirectory();
    return await root.getDirectoryHandle("piper", { create: true });
  } catch {
    return null;
  }
}

function getVoiceAssets(
  tts: PiperTtsModule,
  voiceId: string
): {
  onnxUrl: string;
  configUrl: string;
  onnxName: string;
  configName: string;
} {
  const path = tts.PATH_MAP[voiceId];
  if (!path) {
    throw new Error(`Modelo Piper desconhecido: ${voiceId}`);
  }
  const onnxUrl = `${tts.HF_BASE}/${path}`;
  const configUrl = `${tts.HF_BASE}/${path}.json`;
  const onnxName = path.split("/").at(-1) ?? `${voiceId}.onnx`;
  const configName = `${onnxName}.json`;
  return { onnxUrl, configUrl, onnxName, configName };
}

export async function isPiperConfigBlobValid(blob: Blob): Promise<boolean> {
  if (blob.size <= 50) return false;
  try {
    const parsed = JSON.parse(await blob.text()) as {
      audio?: { sample_rate?: unknown };
      espeak?: { voice?: unknown };
    };
    return (
      typeof parsed?.audio?.sample_rate === "number" &&
      typeof parsed?.espeak?.voice === "string" &&
      parsed.espeak.voice.length > 0
    );
  } catch {
    return false;
  }
}

async function removeOpfsEntries(
  dir: FileSystemDirectoryHandle | null,
  names: string[]
): Promise<void> {
  if (!dir) return;
  await Promise.all(
    names.map(async (name) => {
      try {
        await dir.removeEntry(name);
      } catch {
        // Arquivo inexistente ou OPFS indisponível
      }
    })
  );
}

async function hasValidCachedVoice(
  dir: FileSystemDirectoryHandle,
  onnxName: string,
  configName: string
): Promise<boolean> {
  try {
    const [onnxHandle, configHandle] = await Promise.all([
      dir.getFileHandle(onnxName),
      dir.getFileHandle(configName),
    ]);
    const [onnxFile, configFile] = await Promise.all([
      onnxHandle.getFile(),
      configHandle.getFile(),
    ]);
    if (
      onnxFile.size >= MIN_ONNX_MODEL_BYTES &&
      (await isPiperConfigBlobValid(configFile))
    ) {
      return true;
    }
  } catch {
    // Arquivo inexistente ou falha de leitura
  }
  await removeOpfsEntries(dir, [onnxName, configName]);
  return false;
}

async function cleanupLegacyVoices(
  dir: FileSystemDirectoryHandle | null
): Promise<void> {
  if (legacyCleanupDone || !dir) return;
  legacyCleanupDone = true;
  const names = LEGACY_PIPER_VOICES.flatMap((id) => [
    `${id}.onnx`,
    `${id}.onnx.json`,
  ]);
  await removeOpfsEntries(dir, names);
}

async function purgeCachedVoice(
  tts: PiperTtsModule | null,
  voiceId: string
): Promise<void> {
  const dir = await getPiperOpfsDir();
  if (!dir) return;
  if (tts) {
    try {
      const { onnxName, configName } = getVoiceAssets(tts, voiceId);
      await removeOpfsEntries(dir, [onnxName, configName]);
      return;
    } catch {
      // Fallback para nomes padrão
    }
  }
  await removeOpfsEntries(dir, [`${voiceId}.onnx`, `${voiceId}.onnx.json`]);
}

function isRetryableNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return true;
  return !/^HTTP 4\d\d\b/.test(error.message);
}

async function downloadConfigToOpfs(
  dir: FileSystemDirectoryHandle,
  configUrl: string,
  configName: string
): Promise<boolean> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_DOWNLOAD_ATTEMPTS; attempt += 1) {
    let writable: OpfsWritable | undefined;
    try {
      const res = await fetch(configUrl, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ao baixar configuração do modelo`);
      }
      const blob = await res.blob();
      if (!(await isPiperConfigBlobValid(blob))) {
        throw new Error("Configuração do modelo inválida ou incompleta");
      }

      const handle = (await dir.getFileHandle(configName, {
        create: true,
      })) as WritableOpfsFileHandle;
      if (typeof handle.createWritable !== "function") {
        await removeOpfsEntries(dir, [configName]);
        return false;
      }

      writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    } catch (error) {
      lastError = error;
      try {
        await writable?.abort?.();
      } catch {
        // Ignora erro ao abortar stream
      }
      await removeOpfsEntries(dir, [configName]);
      if (attempt < MAX_DOWNLOAD_ATTEMPTS && isRetryableNetworkError(error)) {
        continue;
      }
      throw lastError;
    }
  }
  return false;
}

/**
 * Faz streaming direto chunk-a-chunk do arquivo .onnx para o OPFS, evitando
 * acumular ~63 MB na RAM do Chrome Android e garantindo gravação fechada (await).
 */
async function streamOnnxToOpfs(
  dir: FileSystemDirectoryHandle,
  onnxUrl: string,
  onnxName: string,
  onProgress?: (p: { loaded: number; total: number }) => void
): Promise<boolean> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_DOWNLOAD_ATTEMPTS; attempt += 1) {
    let writable: OpfsWritable | undefined;
    try {
      const res = await fetch(onnxUrl, { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ao baixar modelo de voz`);
      }
      const contentLength = Number(res.headers.get("Content-Length") ?? 0);

      const handle = (await dir.getFileHandle(onnxName, {
        create: true,
      })) as WritableOpfsFileHandle;
      if (typeof handle.createWritable !== "function") {
        await removeOpfsEntries(dir, [onnxName]);
        return false;
      }

      writable = await handle.createWritable();
      const reader = res.body?.getReader();
      let loaded = 0;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value && value.byteLength > 0) {
            await writable.write(new Uint8Array(value));
            loaded += value.byteLength;
            onProgress?.({ loaded, total: contentLength });
          }
        }
      } else {
        const blob = await res.blob();
        await writable.write(blob);
        loaded = blob.size;
        onProgress?.({ loaded, total: contentLength || blob.size });
      }

      if (loaded < MIN_ONNX_MODEL_BYTES) {
        throw new Error(`Modelo de voz truncado (${loaded} bytes)`);
      }
      if (contentLength > 0 && loaded !== contentLength) {
        throw new Error(
          `Download incompleto do modelo (${loaded}/${contentLength} bytes)`
        );
      }

      await writable.close();
      return true;
    } catch (error) {
      lastError = error;
      try {
        await writable?.abort?.();
      } catch {
        // Ignora erro ao abortar stream
      }
      await removeOpfsEntries(dir, [onnxName]);
      if (attempt < MAX_DOWNLOAD_ATTEMPTS && isRetryableNetworkError(error)) {
        continue;
      }
      throw lastError;
    }
  }
  return false;
}

export async function ensurePiperModelLoaded(
  profile: TtsVoiceProfile = getTtsVoiceProfile(),
  expectedGeneration: number = voiceGeneration
): Promise<PiperTtsModule> {
  const tts = await getPiperModule();
  if (expectedGeneration !== voiceGeneration) {
    throw new VoiceSwitchedError();
  }
  const voiceId = PIPER_VOICES[profile];

  if (loadedProfiles.has(profile)) {
    return tts;
  }

  if (modelLoadPromise && loadingProfile === profile) {
    await modelLoadPromise;
    if (expectedGeneration !== voiceGeneration) {
      throw new VoiceSwitchedError();
    }
    return tts;
  }

  loadingProfile = profile;
  const loadTask = (async () => {
    const dir = await getPiperOpfsDir();
    void cleanupLegacyVoices(dir);
    const { onnxUrl, configUrl, onnxName, configName } = getVoiceAssets(
      tts,
      voiceId
    );

    if (!dir) {
      return;
    }

    if (await hasValidCachedVoice(dir, onnxName, configName)) {
      loadedProfiles.add(profile);
      return;
    }

    if (expectedGeneration === voiceGeneration) {
      emitPiperStatus({
        state: "downloading",
        progress: 0,
        voiceProfile: profile,
      });
    }

    const configSaved = await downloadConfigToOpfs(dir, configUrl, configName);
    if (!configSaved) {
      await removeOpfsEntries(dir, [onnxName, configName]);
      return;
    }

    const onnxSaved = await streamOnnxToOpfs(dir, onnxUrl, onnxName, (p) => {
      if (expectedGeneration !== voiceGeneration) return;
      const progress =
        p.total > 0
          ? Math.min(99, Math.round((p.loaded / p.total) * 100))
          : undefined;
      emitPiperStatus({
        state: "downloading",
        progress,
        voiceProfile: profile,
      });
    });

    if (onnxSaved && (await hasValidCachedVoice(dir, onnxName, configName))) {
      loadedProfiles.add(profile);
      if (expectedGeneration === voiceGeneration) {
        emitPiperStatus({
          state: "ready",
          progress: 100,
          voiceProfile: profile,
        });
      }
    } else {
      await removeOpfsEntries(dir, [onnxName, configName]);
    }
  })();

  modelLoadPromise = loadTask;

  try {
    await loadTask;
  } finally {
    if (modelLoadPromise === loadTask) {
      modelLoadPromise = null;
      loadingProfile = null;
    }
  }

  if (expectedGeneration !== voiceGeneration) {
    throw new VoiceSwitchedError();
  }
  return tts;
}

async function getPiperSession(
  tts: PiperTtsModule,
  profile: TtsVoiceProfile,
  expectedGeneration: number
): Promise<PiperSession> {
  const voiceId = PIPER_VOICES[profile];
  const existingInstance = tts.TtsSession._instance;
  if (
    piperSessionPromise &&
    piperSessionProfile === profile &&
    existingInstance?.voiceId === voiceId
  ) {
    return piperSessionPromise;
  }

  // Garante que o singleton interno do piper-tts-web não fique preso em erro
  // ou no modelo do perfil anterior.
  resetPiperSingleton(tts);
  piperSessionProfile = profile;
  const sessionPromise = tts.TtsSession.create({
    voiceId,
    wasmPaths: {
      onnxWasm: ONNX_WASM_BASE,
      piperData: `${tts.WASM_BASE}.data`,
      piperWasm: `${tts.WASM_BASE}.wasm`,
    },
    progress: (p) => {
      if (expectedGeneration !== voiceGeneration) return;
      if (p.url === tts.INFERENCE_PROGRESS_URL) return;
      const progress =
        p.total > 0
          ? Math.min(99, Math.round((p.loaded / p.total) * 100))
          : undefined;
      emitPiperStatus({
        state: "downloading",
        progress,
        voiceProfile: profile,
      });
    },
  }).then((session) => {
    if (expectedGeneration !== voiceGeneration || session.voiceId !== voiceId) {
      resetPiperSingleton(tts);
      if (piperSessionPromise === sessionPromise) {
        piperSessionPromise = null;
        piperSessionProfile = null;
      }
      throw new VoiceSwitchedError();
    }
    return session;
  });

  piperSessionPromise = sessionPromise;

  sessionPromise.catch(() => {
    if (
      tts.TtsSession._instance?.voiceId === voiceId ||
      !tts.TtsSession._instance
    ) {
      resetPiperSingleton(tts);
    }
    if (piperSessionPromise === sessionPromise) {
      piperSessionPromise = null;
      piperSessionProfile = null;
    }
  });

  return sessionPromise;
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

function runSerializedPredict(
  session: PiperSession,
  text: string
): Promise<Blob> {
  const next = predictQueue.then(
    () => session.predict(text),
    () => session.predict(text)
  );
  predictQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function playGeneratedAudio(
  url: string,
  playbackRate: number
): Promise<void> {
  try {
    await playAudioUrl(url, playbackRate);
  } catch (error) {
    // No Chrome Android, se o download demorar > 5s o gesto expira (NotAllowedError);
    // isso não significa falha no download/carregamento do modelo.
    console.warn("[PiperTTS] Falha ao reproduzir áudio gerado:", error);
  }
}

async function speakWithPiper(text: string, slow: boolean): Promise<void> {
  const requestSeq = ++speakRequestSeq;
  const generation = voiceGeneration;
  const profile = getTtsVoiceProfile();
  const voiceId = PIPER_VOICES[profile];
  const clean = convertQuenyaForProfile(text, profile);
  if (!clean) return;

  const playbackRate = slow ? 0.75 : 1.0;
  const cacheKey = `${voiceId}:${clean}`;
  const cachedUrl = audioUrlCache.get(cacheKey);
  if (cachedUrl) {
    await playGeneratedAudio(cachedUrl, playbackRate);
    return;
  }

  let url: string;
  try {
    const tts = await ensurePiperModelLoaded(profile, generation);
    if (generation !== voiceGeneration || requestSeq !== speakRequestSeq) return;
    emitPiperStatus({ state: "synthesizing", voiceProfile: profile });
    const session = await getPiperSession(tts, profile, generation);
    if (generation !== voiceGeneration || requestSeq !== speakRequestSeq) return;
    const piperText = /[.!?]$/.test(clean) ? clean : `${clean}.`;
    const wav = await runSerializedPredict(session, piperText);
    if (generation !== voiceGeneration || requestSeq !== speakRequestSeq) return;
    url = URL.createObjectURL(wav);
    audioUrlCache.set(cacheKey, url);
  } catch (error) {
    if (error instanceof VoiceSwitchedError || generation !== voiceGeneration) {
      return;
    }
    piperSessionPromise = null;
    piperSessionProfile = null;
    loadedProfiles.delete(profile);
    resetPiperSingleton(resolvedPiperModule);
    void purgeCachedVoice(resolvedPiperModule, voiceId);
    console.error("[PiperTTS]", error);
    if (requestSeq === speakRequestSeq) {
      emitPiperStatus({
        state: "error",
        message: error instanceof Error ? error.message : String(error),
        voiceProfile: profile,
      });
      speakWithNativeTts(text, slow, profile);
    }
    return;
  }

  if (generation !== voiceGeneration || requestSeq !== speakRequestSeq) return;
  await playGeneratedAudio(url, playbackRate);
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
