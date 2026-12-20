export type AudioAssetType = "word" | "sentence";

export interface AudioManifestEntry {
  k: string;
  v: number;
}

export interface AudioManifest {
  generatedAt: string | null;
  baseUrl: string;
  items: Record<string, AudioManifestEntry>;
}

/**
 * Normalizes Neo-Quenya source text for deterministic hashing.
 */
export function normalizeAudioSourceText(text: string): string {
  return text.normalize("NFC").replace(/\s+/g, " ").trim();
}

/**
 * Classifies whether a normalized text is a single word or a sentence/phrase.
 */
export function classifyAudioType(text: string): AudioAssetType {
  const normalized = normalizeAudioSourceText(text);
  if (/\s/.test(normalized) || /[.!?]/.test(normalized)) {
    return "sentence";
  }
  return "word";
}

/**
 * Builds the canonical Cloudflare R2 object key for an audio asset.
 */
export function buildR2Key(audioType: AudioAssetType, textHash: string): string {
  return `audio/${audioType}/${textHash}.mp3`;
}

/**
 * Computes SHA-256 hash in browser/Node using Web Crypto API.
 */
export async function computeAudioHashBrowser(
  audioType: AudioAssetType,
  normalizedText: string
): Promise<string> {
  const payload = new TextEncoder().encode(`${audioType}:${normalizedText}`);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", payload);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Resolves a versioned R2 URL from the loaded audio manifest.
 */
export function resolveUrlFromManifest(
  manifest: AudioManifest,
  hash: string,
  fallbackBaseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? ""
): string | null {
  const entry = manifest.items[hash];
  if (!entry) return null;

  const base = (fallbackBaseUrl || manifest.baseUrl || "").replace(/\/+$/, "");
  const key = entry.k.replace(/^\/+/, "");
  return base ? `${base}/${key}?v=${entry.v}` : `/${key}?v=${entry.v}`;
}
