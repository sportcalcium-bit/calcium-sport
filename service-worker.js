const CACHE_NAME = "calcium-sport-weekly-planner-7123";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./logo-fallbacks.js?v=3",
  "./script.js?v=7123",
  "./lineup-editor.js",
  "./manifest.webmanifest",
  "./calcium-logo.jpeg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== 'GET' || event.request.cache === 'no-store') return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();

        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, copy);
        });

        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
