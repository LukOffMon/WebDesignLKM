/* Crispy Club · abre sin señal. Sube VERSION cuando cambie cualquier archivo. */
var VERSION = 'crispy-2026-12-22b';
var CORE = ['./', 'index.html', 'estilos.css', 'data.js', 'app.js', 'img/icono.svg', 'fonts/montserrat-latin-900-italic.woff2', 'fonts/knewave-latin-400-normal.woff2', 'fonts/figtree-latin-400-normal.woff2', 'fonts/figtree-latin-700-normal.woff2'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('crispy-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var guarda = function (r) { if (r.ok) { var c = r.clone(); caches.open(VERSION).then(function (k) { k.put(e.request, c); }); } return r; };
  // lo pesado no cambia dentro de una versión: primero lo guardado
  if (/\/(modelos|vendor|fonts)\//.test(u.pathname)) { e.respondWith(caches.open(VERSION).then(function (k) { return k.match(e.request); }).then(function (m) { return m || fetch(e.request).then(guarda); })); return; }
  e.respondWith(fetch(e.request).then(guarda).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()); }); }));
});
