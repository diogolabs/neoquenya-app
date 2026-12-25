const CACHE_NAME = "neoquenya-v2.8";
const AUDIO_CACHE_NAME = "neoquenya-audio-v1";
const PRECACHE_URLS = [
  "/manifest.json",
  "/icon.svg",
  "/data/lexicon.json",
  "/data/lexicon-meta.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== AUDIO_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

async function handleAudioRequest(request, url) {
  const cache = await caches.open(AUDIO_CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    await cache.put(request, response.clone());
    const keys = await cache.keys();
    const targetPrefix = `${url.origin}${url.pathname}`;
    await Promise.all(
      keys.map((keyReq) => {
        const keyUrl = new URL(keyReq.url);
        if (
          `${keyUrl.origin}${keyUrl.pathname}` === targetPrefix &&
          keyUrl.search !== url.search
        ) {
          return cache.delete(keyReq);
        }
        return Promise.resolve(false);
      })
    );
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Cache-first para arquivos MP3 de áudio (inclusive cross-origin no R2), respeitando ?v=
  if (url.pathname.includes("/audio/") && url.pathname.endsWith(".mp3")) {
    event.respondWith(
      handleAudioRequest(event.request, url).catch(() =>
        caches.match(event.request)
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Network-first para o manifesto de áudio (reflete overrides imediatamente online)
  if (url.pathname === "/data/audio-manifest.json") {
    event.respondWith(
      fetch(event.request, { cache: "no-cache" })
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first apenas para dados lexicais e ícone estático
  if (url.pathname.startsWith("/data/") || url.pathname === "/icon.svg") {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((res) => {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
            return res;
          })
      )
    );
    return;
  }

  // Network-first (sem cache HTTP obsoleto) com fallback em cache apenas se offline
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
