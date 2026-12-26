const VERSION = 'grinberg-652b1b4087';
const ARCHIVOS = ["aula/","ausencia/","biblioteca/","chamanes/","contacto/","eco/","estilos.css","experimento/","fonts/literata-italica.woff2","fonts/literata.woff2","fonts/sofia.woff2","fuentes/","glosario/","img/icono-180.png","img/icono-192.png","img/icono-512.png","img/icono.svg","./","js/app.js","js/biblioteca.js","js/contacto.js","js/experimento.js","js/indice.json","js/red.js","js/simulador.js","laboratorio/","manifest.webmanifest","teoria/","vida/"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('grinberg-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(VERSION).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
