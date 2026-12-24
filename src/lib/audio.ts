import type { AudioAssetType } from "./audioHash";
import { resolveR2AudioUrl } from "./audioManifest";

export const AUDIO_UNAVAILABLE_EVENT = "quenya-audio-unavailable";

export interface AudioReportContext {
  pagePath?: string;
  mode?: string;
  lessonId?: string;
  exerciseId?: string;
}

let activeReportContext: AudioReportContext = {};

export function setAudioReportContext(ctx: AudioReportContext): void {
  activeReportContext = { ...ctx };
}

export function getAudioReportContext(): AudioReportContext {
  return activeReportContext;
}

let activeAudio: HTMLAudioElement | null = null;

export function isAudioSupported(): boolean {
  return typeof window !== "undefined" && "Audio" in window;
}

export function stopActiveAudio(): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
}

function notifyAudioUnavailable(text: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ text: string }>(AUDIO_UNAVAILABLE_EVENT, {
      detail: { text },
    })
  );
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

async function resolveAndPlay(
  text: string,
  slow: boolean,
  audioFile?: string,
  audioType?: AudioAssetType
): Promise<void> {
  const playbackRate = slow ? 0.75 : 1.0;

  if (audioFile) {
    try {
      await playAudioUrl(audioFile, playbackRate);
      return;
    } catch {
      // Fall through to manifest lookup
    }
  }

  const r2Url = await resolveR2AudioUrl(text, audioType);
  if (!r2Url) {
    notifyAudioUnavailable(text);
    return;
  }

  try {
    await playAudioUrl(r2Url, playbackRate);
  } catch {
    notifyAudioUnavailable(text);
  }
}

/**
 * Plays Neo-Quenya audio directly from Cloudflare R2 via the local manifest,
 * with a graceful unavailable notification if the asset is still pending.
 */
export function speakQuenya(
  text: string,
  options?: { slow?: boolean; audioFile?: string; audioType?: AudioAssetType }
): void {
  if (typeof window === "undefined" || !text) return;
  void resolveAndPlay(
    text,
    Boolean(options?.slow),
    options?.audioFile,
    options?.audioType
  );
}
