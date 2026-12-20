import {
  type AudioAssetType,
  type AudioManifest,
  type AudioManifestEntry,
  classifyAudioType,
  computeAudioHashBrowser,
  normalizeAudioSourceText,
  resolveUrlFromManifest,
} from "./audioHash";

export type { AudioManifest, AudioManifestEntry };
export { computeAudioHashBrowser, resolveUrlFromManifest };

let cachedManifestPromise: Promise<AudioManifest> | null = null;

export async function loadAudioManifest(): Promise<AudioManifest> {
  if (!cachedManifestPromise) {
    cachedManifestPromise = fetch("/data/audio-manifest.json")
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Failed to load audio manifest (${res.status})`);
        }
        return (await res.json()) as AudioManifest;
      })
      .catch(() => ({
        generatedAt: null,
        baseUrl: "",
        items: {},
      }));
  }
  return cachedManifestPromise;
}

export function resetAudioManifestCache(): void {
  cachedManifestPromise = null;
}

export async function resolveR2AudioUrl(
  text: string,
  preferredType?: AudioAssetType
): Promise<string | null> {
  const normalized = normalizeAudioSourceText(text);
  if (!normalized) return null;

  const manifest = await loadAudioManifest();
  const primaryType = preferredType ?? classifyAudioType(normalized);
  const primaryHash = await computeAudioHashBrowser(primaryType, normalized);
  const primaryUrl = resolveUrlFromManifest(manifest, primaryHash);
  if (primaryUrl) return primaryUrl;

  const fallbackType: AudioAssetType =
    primaryType === "word" ? "sentence" : "word";
  const fallbackHash = await computeAudioHashBrowser(fallbackType, normalized);
  return resolveUrlFromManifest(manifest, fallbackHash);
}
