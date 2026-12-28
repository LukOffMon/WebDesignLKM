/* Cofre · funciona sin señal. Sube VERSION con cada cambio del sitio o del índice. */
const VERSION = "cofre-2026-12-28d";
const CORE = ["./", "index.html", "estilos.css", "app.js", "datos/plan.js", "datos/indice.json", "manifest.webmanifest", "img/icono.svg", "img/icono-192.png", "fonts/archivo.woff2"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
// Solo borra las versiones viejas de Cofre: el dominio lo comparten otros sitios con su propio caché.
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("cofre-") && x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    try {
      const r = await fetch(e.request, { cache: "no-cache" });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch {
      return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? c.match("index.html") : Response.error());
    }
  }));
});
