import {
  loadAudioManifest,
  resolveR2AudioUrl,
  resolveUrlFromManifest,
} from "./audioManifest";

export const AUDIO_CACHE_NAME = "neoquenya-audio-v1";

async function putAudioWithVersionCleanup(
  cache: Cache,
  url: string,
  response: Response
): Promise<void> {
  await cache.put(url, response);
  const target = new URL(url, window.location.origin);
  const targetPrefix = `${target.origin}${target.pathname}`;
  const keys = await cache.keys();

  await Promise.all(
    keys.map((req) => {
      const keyUrl = new URL(req.url);
      if (
        `${keyUrl.origin}${keyUrl.pathname}` === targetPrefix &&
        keyUrl.search !== target.search
      ) {
        return cache.delete(req);
      }
      return Promise.resolve(false);
    })
  );
}

async function runWithConcurrency<T>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<void>,
  signal?: AbortSignal
): Promise<void> {
  let index = 0;
  async function next() {
    while (index < items.length) {
      if (signal?.aborted) return;
      const current = items[index++];
      await worker(current);
    }
  }
  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => next()
  );
  await Promise.all(workers);
}

export async function prefetchAudioTexts(
  texts: string[],
  options?: { concurrency?: number; signal?: AbortSignal }
): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  if (texts.length === 0) return;

  const uniqueTexts = Array.from(new Set(texts.map((t) => t.trim()).filter(Boolean)));
  const urls = (
    await Promise.all(uniqueTexts.map((t) => resolveR2AudioUrl(t)))
  ).filter((u): u is string => Boolean(u));

  const uniqueUrls = Array.from(new Set(urls));
  if (uniqueUrls.length === 0) return;

  const cache = await caches.open(AUDIO_CACHE_NAME);
  const concurrency = options?.concurrency ?? 2;

  await runWithConcurrency(
    uniqueUrls,
    concurrency,
    async (url) => {
      if (options?.signal?.aborted) return;
      const existing = await cache.match(url);
      if (existing) return;

      try {
        const res = await fetch(url, { signal: options?.signal });
        if (res.ok || res.type === "opaque") {
          await putAudioWithVersionCleanup(cache, url, res.clone());
        }
      } catch {
        // Ignore abort or transient network errors during background prefetch
      }
    },
    options?.signal
  );
}

export async function getOfflineAudioStats(): Promise<{
  cachedCount: number;
  totalAvailable: number;
}> {
  const manifest = await loadAudioManifest();
  const totalAvailable = Object.keys(manifest.items).length;

  if (typeof window === "undefined" || !("caches" in window)) {
    return { cachedCount: 0, totalAvailable };
  }

  const cache = await caches.open(AUDIO_CACHE_NAME);
  const keys = await cache.keys();
  return { cachedCount: keys.length, totalAvailable };
}

export async function downloadAllOfflineAudio(options?: {
  concurrency?: number;
  signal?: AbortSignal;
  onProgress?: (state: {
    done: number;
    total: number;
    cachedBytes: number;
  }) => void;
}): Promise<{ done: number; total: number; cachedBytes: number }> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return { done: 0, total: 0, cachedBytes: 0 };
  }

  const manifest = await loadAudioManifest();
  const urls = Object.keys(manifest.items)
    .map((hash) => resolveUrlFromManifest(manifest, hash))
    .filter((u): u is string => Boolean(u));

  const total = urls.length;
  let done = 0;
  let cachedBytes = 0;

  options?.onProgress?.({ done, total, cachedBytes });
  if (total === 0) return { done, total, cachedBytes };

  const cache = await caches.open(AUDIO_CACHE_NAME);
  const concurrency = options?.concurrency ?? 4;

  await runWithConcurrency(
    urls,
    concurrency,
    async (url) => {
      if (options?.signal?.aborted) return;

      const existing = await cache.match(url);
      if (existing) {
        const len = Number(existing.headers.get("content-length") || 0);
        cachedBytes += Number.isFinite(len) && len > 0 ? len : 8192;
        done += 1;
        options?.onProgress?.({ done, total, cachedBytes });
        return;
      }

      const res = await fetch(url, { signal: options?.signal });
      if (res.ok || res.type === "opaque") {
        const clone = res.clone();
        const headerLen = Number(res.headers.get("content-length") || 0);
        let size = headerLen;
        if (!Number.isFinite(size) || size <= 0) {
          try {
            const buf = await res.arrayBuffer();
            size = buf.byteLength;
          } catch {
            size = 8192;
          }
        }
        await putAudioWithVersionCleanup(cache, url, clone);
        cachedBytes += size;
      }
      done += 1;
      options?.onProgress?.({ done, total, cachedBytes });
    },
    options?.signal
  );

  return { done, total, cachedBytes };
}

export async function clearOfflineAudioCache(): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  await caches.delete(AUDIO_CACHE_NAME);
}
