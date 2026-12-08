let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;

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
    .replace(/-/g, "")
    .replace(/qu/gi, "ku")
    .replace(/c/gi, "k")
    .replace(/ë/gi, "e")
    .replace(/ï/gi, "i")
    .trim();
}

function pickPureVowelVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  const preferredLangs = [
    "it-it",
    "fi-fi",
    "es-es",
    "pt-br",
    "it",
    "fi",
    "es",
    "pt",
  ];
  for (const lang of preferredLangs) {
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (match) return match;
  }
  return voices[0] ?? null;
}

function speakWithTts(text: string, slow: boolean): void {
  if (!isAudioSupported()) return;
  const clean = toQuenyaSpeechText(text);
  if (!clean) return;

  const synth = window.speechSynthesis;
  try {
    synth.cancel();
    if (synth.paused) {
      synth.resume();
    }

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = slow ? 0.65 : 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voices = ensureVoicesLoaded();
    const chosen = pickPureVowelVoice(voices);
    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    } else {
      utterance.lang = "it-IT";
    }

    synth.speak(utterance);
  } catch {
    // Falha silenciosa se o navegador bloquear síntese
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
