/* Doña Chayo · primero la copia guardada: el menú abre al instante y sin señal. Sube VERSION en cada cambio del sitio. */
var VERSION = "dch-2026-12-24a";
var FILES = ["./", "aqui/", "data.js", "app.js", "manifest.webmanifest", "img/icono.svg", "img/icono-192.png",
  "fonts/asap-400.woff2", "fonts/asap-700.woff2", "fonts/sansita-900.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("dch-") === 0 && n !== VERSION; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (r) { return r || fetch(e.request); }));
});
