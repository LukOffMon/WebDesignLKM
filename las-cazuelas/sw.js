/* Las Cazuelas · funciona sin señal con lo último que se vio */
/* Sube VERSION cuando cambie el sitio. */
var VERSION = "lc-2026-12-18b";
var CACHE = VERSION;
var FILES = ["./", "index.html", "styles.css", "app.js", "config.js", "menu.js", "horario.js", "ticket.js", "grupo.js", "manifest.webmanifest", "img/icono.svg", "img/icon-192.png", "fonts/fraunces-latin-700-normal.woff2", "fonts/fraunces-latin-900-normal.woff2", "fonts/fraunces-latin-600-italic.woff2", "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2", "fonts/courier-prime-latin-400-normal.woff2", "fonts/courier-prime-latin-700-normal.woff2"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("lc-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // red primero para tener siempre la versión nueva; caché si no hay señal
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
