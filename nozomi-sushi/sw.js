/* Nozomi Sushi · caché para abrir la carta al instante (y sin señal). Sube VERSION al cambiar la carta. */
var VERSION = "nozomi-v1";
var CORE = ["./", "index.html", "data.js", "manifest.webmanifest", "img/hero.webp", "img/icon.svg"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request; if (r.method !== "GET") return;
  var url = new URL(r.url);
  if (url.origin !== location.origin) return;
  if (/\.(webp|png|svg|jpg)$/.test(url.pathname)) {
    e.respondWith(caches.match(r).then(function (hit) { return hit || fetch(r).then(function (res) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); return res; }); }));
    return;
  }
  e.respondWith(fetch(r).then(function (res) { var cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); return res; }).catch(function () { return caches.match(r).then(function (h) { return h || caches.match("index.html"); }); }));
});
