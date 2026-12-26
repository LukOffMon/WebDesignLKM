const VERSION = 'grinberg-027ee57d67';
const ARCHIVOS = ["aula/","ausencia/","biblioteca/","chamanes/","contacto/","eco/","en-corto/","en/","estilos.css","experimento/","familia/","fonts/literata-italica.woff2","fonts/literata.woff2","fonts/sofia.woff2","fuentes/","glosario/","img/icono-180.png","img/icono-192.png","img/icono-512.png","img/icono.svg","img/qr.svg","imprimir/","./","js/app.js","js/biblioteca.js","js/contacto.js","js/experimento.js","js/fuentes.json","js/imprimir.js","js/indice.json","js/nudos.js","js/pruebas.js","js/red.js","js/revisar.js","js/simulador.js","js/tapiz.js","js/tejido.js","laboratorio/","manifest.webmanifest","pruebas/","tapiz/","teoria/","vida/"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('grinberg-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(VERSION).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
