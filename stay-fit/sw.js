/* STAY fit · abre sin señal. Sube VERSION en cada cambio del sitio. El panel y la copia 1:1 no pasan por aquí. */
var VERSION = "stayfit-2026-12-31a";
var FILES = ["./", "estilos.css", "app.js", "logica.js", "datos.js", "manifest.webmanifest", "img/icono.svg", "img/icono-192.png", "fonts/bebas.woff2", "fonts/barlow-400.woff2", "fonts/barlow-600.woff2", "fonts/barlow-700.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("stayfit-") === 0 && n !== VERSION; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\/stay-fit\/(panel|original)\//.test(e.request.referrer + " " + u.pathname)) return;
  e.respondWith(caches.open(VERSION).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (r) { return r || fetch(e.request); }));
});
