let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
// Mantém referência ativa para evitar coleta de lixo prematura no Chrome/Android
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingTimer: ReturnType<typeof setTimeout> | null = null;

export function isAudioSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function ensureVoicesLoaded(): SpeechSynthesisVoice[] {
  if (!isAudioSupported()) return [];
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
 * Adapta a ortografia do Quenya para uma leitura mais fiel em vozes TTS de vogais puras.
 */
export function toQuenyaSpeechText(text: string): string {
  return text
    .replace(/[«»!?,."']/g, "")
    .replace(/-/g, "")
    .replace(/qu/gi, "ku")
    .replace(/c/gi, "k")
    .replace(/ë/gi, "e")
    .replace(/ï/gi, "i")
    .trim();
}

function pickInstalledVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const preferredLangs = ["pt-br", "it-it", "es-es", "fi-fi", "pt", "it", "es"];
  for (const lang of preferredLangs) {
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (match) return match;
  }
  return voices.find((v) => v.default) ?? voices[0];
}

function speakWithTts(text: string, slow: boolean): void {
  if (!isAudioSupported()) return;
  const clean = toQuenyaSpeechText(text);
  if (!clean) return;

  const synth = window.speechSynthesis;
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }

  const runSpeak = () => {
    try {
      if (synth.paused) {
        synth.resume();
      }
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = slow ? 0.68 : 0.92;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voices = ensureVoicesLoaded();
      const chosen = pickInstalledVoice(voices);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      } else {
        // Fallback garantido em aparelhos sem lista de vozes carregada
        utterance.lang = navigator.language || "pt-BR";
      }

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

/**
 * Toca o arquivo de áudio MP3 se existir; caso contrário, usa síntese de voz (Web Speech API).
 */
export function speakQuenya(
  text: string,
  options?: { slow?: boolean; audioFile?: string }
): void {
  const slow = Boolean(options?.slow);
  const audioFile = options?.audioFile;

  if (typeof window === "undefined") return;

  if (audioFile) {
    const audio = new Audio(audioFile);
    audio.playbackRate = slow ? 0.75 : 1.0;
    audio.play().catch(() => {
      speakWithTts(text, slow);
    });
    return;
  }

  speakWithTts(text, slow);
}
