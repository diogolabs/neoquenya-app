export function isAudioSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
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

function pickPureVowelVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const preferredLangs = ["fi-fi", "it-it", "es-es", "pt-br", "fi", "it", "es", "pt"];
  for (const lang of preferredLangs) {
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (match) return match;
  }
  return voices[0] ?? null;
}

function speakWithTts(text: string, slow: boolean): void {
  if (!isAudioSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(toQuenyaSpeechText(text));
  utterance.rate = slow ? 0.65 : 0.92;
  utterance.pitch = 1.0;

  const voices = synth.getVoices();
  const chosen = pickPureVowelVoice(voices);
  if (chosen) {
    utterance.voice = chosen;
    utterance.lang = chosen.lang;
  } else {
    utterance.lang = "fi-FI";
  }

  synth.speak(utterance);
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
