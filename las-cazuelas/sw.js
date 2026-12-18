/* Las Cazuelas · funciona sin señal con lo último que se vio. Sube VERSION cuando cambie el sitio. */
var VERSION = "lc-2026-12-19b";
var CACHE = VERSION;
var C = "comun/";
var FILES = ["./", "index.html", "elige.js", "manifest.webmanifest",
  "cenaduria/", "cenaduria/index.html", "cenaduria/sitio.js", "cenaduria/menu.js",
  "cocina/", "cocina/index.html", "cocina/sitio.js", "cocina/ejemplo.js",
  C + "app.js", C + "base.css", C + "carta.js", C + "horario.js", C + "negocio.js", C + "nube.js", C + "plantillas.js", C + "ticket.js",
  C + "img/icono.svg", C + "img/icon-192.png",
  C + "fonts/fraunces-latin-700-normal.woff2", C + "fonts/fraunces-latin-900-normal.woff2", C + "fonts/fraunces-latin-600-italic.woff2",
  C + "fonts/figtree-latin-400-normal.woff2", C + "fonts/figtree-latin-600-normal.woff2", C + "fonts/figtree-latin-700-normal.woff2",
  C + "fonts/courier-prime-latin-400-normal.woff2", C + "fonts/courier-prime-latin-700-normal.woff2"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("lc-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  // Solo este sitio y nunca el panel (admin siempre va a la red).
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/admin/") !== -1) return;
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
