/* Rubí · primero la copia guardada: el catálogo abre al instante y sin señal. Sube VERSION en cada cambio del sitio. */
var VERSION = "rubi-2026-12-28c";
var FILES = ["./", "catalogo/", "tarjeta/", "tarjeta/rubi.vcf", "estilos.css", "app.js", "datos.js", "lista.js", "catalogo.js", "manifest.webmanifest", "img/escena-cel.webp", "img/muro.webp", "img/icono.svg", "img/icono-192.png",
  "fonts/sansita-900.woff2", "fonts/figtree-400.woff2", "fonts/figtree-700.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("rubi-") === 0 && n !== VERSION; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (r) {
    /* Los dibujos se guardan conforme se ven: son muchos para bajarlos todos de entrada. */
    return r || fetch(e.request).then(function (n) {
      if (n.ok && /\.webp$/.test(u.pathname)) { var copia = n.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copia); }); }
      return n;
    });
  }));
});
