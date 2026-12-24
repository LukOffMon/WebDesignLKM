// La tarjeta abre sin señal. Al cambiar cualquier archivo, sube VERSION.
const VERSION = 'mk-tarjeta-v1';
const ARCHIVOS = ['./', 'estilos.css', 'app.js', 'manifest.webmanifest', 'markos-macias.vcf',
  'img/sello.svg', 'img/reverso.svg', 'img/qr.svg', 'img/icono.svg', 'img/icono-192.png',
  'fonts/besley-latin-400-normal.woff2', 'fonts/besley-latin-500-normal.woff2', 'fonts/besley-latin-700-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((k) => Promise.all(k.filter((n) => n.startsWith('mk-tarjeta-') && n !== VERSION).map((n) => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
