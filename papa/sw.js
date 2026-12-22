// El regalo abre al instante y funciona sin señal. Al cambiar cualquier archivo (también en ../regalos/), sube VERSION.
const VERSION = 'papa-v1';
const ARCHIVOS = [
  './', 'estilos.css', 'app.js', 'regalo.js', 'preguntas.js', 'leer/', 'manifest.webmanifest', 'img/icono-192.png',
  'carretera.js', 'guitarra.js', 'guitarra-notas.js', 'fonts/overpass-latin-500-normal.woff2', 'fonts/overpass-latin-800-normal.woff2',
  '../regalos/base.css', '../regalos/lector.css', '../regalos/cuestionario.js', '../regalos/dictado.js', '../regalos/musico.js', '../regalos/codec.js', '../regalos/tarjeta.js', '../regalos/lector.js',
  '../regalos/vendor/fflate.js', '../regalos/vendor/qrcode-generator.js',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('papa-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hay = await c.match(e.request, { ignoreSearch: true });
    if (hay) return hay;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  })());
});
