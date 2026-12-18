const CACHE_NAME = "sarsinti-net-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./auth.html",
  "./analiz.html",
  "./depremler.html",
  "./cocuk.html",
  "./harita.html",
  "./acil.html",
  "./test.html",
  "./css/style.css",
  "./js/ortak.js",
  "./js/dashboard.js",
  "./js/auth.js",
  "./js/analiz.js",
  "./js/depremler.js",
  "./js/cocuk.js",
  "./js/harita.js",
  "./js/acil.js",
  "./js/test.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
