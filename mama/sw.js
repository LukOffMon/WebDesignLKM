// El regalo abre al instante y funciona sin señal. Al cambiar cualquier archivo, sube VERSION.
const VERSION = 'mama-v2';
const ARCHIVOS = [
  './', 'estilos.css', 'app.js', 'regalo.js', 'preguntas.js', 'ramo.js', 'ramo-datos.js', 'piano.js', 'piano-notas.js', 'codec.js', 'tarjeta.js', 'ejemplo.js',
  'vendor/fflate.js', 'vendor/qrcode-generator.js', 'leer/', 'leer/leer.css', 'leer/leer.js', 'manifest.webmanifest', 'img/icono-192.png',
  'fonts/alegreya-latin-500-normal.woff2', 'fonts/alegreya-latin-500-italic.woff2', 'fonts/alegreya-sans-latin-500-normal.woff2', 'fonts/alegreya-sans-latin-700-normal.woff2',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mama-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hay = await c.match(e.request, { ignoreSearch: true });
    if (hay) return hay;
    const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
  })());
});
