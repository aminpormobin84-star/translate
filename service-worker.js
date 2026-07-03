const CACHE_VERSION = "yasi-translate-v1.0.1-mobile";
const OFFLINE_URL = "./offline.html";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./offline.html",
  "./404.html",
  "./manifest.json",
  "./assets/css/style.css",
  "./assets/css/variables.css",
  "./assets/css/animations.css",
  "./assets/css/components.css",
  "./assets/css/responsive.css",
  "./assets/js/app.js",
  "./assets/js/api.js",
  "./assets/js/history.js",
  "./assets/js/languages.js",
  "./assets/js/notifications.js",
  "./assets/js/speech.js",
  "./assets/js/storage.js",
  "./assets/js/theme.js",
  "./assets/js/translate.js",
  "./assets/js/utils.js",
  "./assets/icons/favicon.svg",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.svg",
  "./assets/icons/icon-512.svg",
  "./assets/icons/maskable-icon.svg",
  "./assets/images/logo.svg",
  "./assets/images/splash.svg",
  "./assets/images/og-image.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);

  if (requestUrl.origin !== self.location.origin) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(OFFLINE_URL))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request).then((networkResponse) => {
        const clone = networkResponse.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
        return networkResponse;
      });
    })
  );
});
