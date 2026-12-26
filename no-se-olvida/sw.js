/* Generado por _tools/genera.mjs. Solo se instala si la persona pide guardar el sitio. */
const VERSION = 'nso-8f331d90';
const BASICO = ["./","./documental/","./rutas/","./juego/","./herramientas/","./escuela/","./mundo/","./acerca/","./contacto/","css/estilos.css?v=8f331d90","js/datos.js?v=8f331d90","js/app.js?v=8f331d90","js/extra.js?v=8f331d90","js/correo.js?v=8f331d90","fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2","fonts/sofia-sans-latin-wght-normal.woff2","img/icono.svg"];
const CASOS = ["casos/yaquis/","casos/cananea/","casos/rio-blanco/","casos/torreon/","casos/zapata/","casos/topilejo/","casos/alameda-1952/","casos/ferrocarrileros/","casos/jaramillo/","casos/tlatelolco/","casos/halconazo/","casos/radilla/","casos/vuelos-de-la-muerte/","casos/excelsior/","casos/durazo/","casos/buendia/","casos/san-juanico/","casos/sismo-85/","casos/caida-del-sistema/","casos/telmex/","casos/guadalajara/","casos/colosio/","casos/aguas-blancas/","casos/acteal/","casos/esterilizaciones/","casos/fobaproa/","casos/pemexgate/","casos/digna-ochoa/","casos/campo-algodonero/","casos/montaje-cassez/","casos/lydia-cacho/","casos/pasta-de-conchos/","casos/atenco/","casos/eleccion-2006/","casos/guarderia-abc/","casos/villas-de-salvarcar/","casos/san-fernando/","casos/allende/","casos/garcia-luna/","casos/estafa-maestra/","casos/tlatlaya/","casos/rio-sonora/","casos/ayotzinapa/","casos/casa-blanca/","casos/tanhuato/","casos/nochixtlan/","casos/duarte/","casos/odebrecht/","casos/pegasus/","casos/javier-valdez/","casos/tlahuelilpan/","casos/samir-flores/","casos/segalmex/","casos/covid/","casos/cienfuegos/","casos/linea-12/","casos/estacion-migratoria/","casos/censo-desaparecidos/","casos/militarizacion/","casos/inai/","casos/teuchitlan/","casos/eleccion-judicial/","casos/la-barredora/","casos/huachicol-fiscal/","casos/carlos-manzo/","casos/tren-interoceanico/","casos/onu-desapariciones/","casos/rocha-moya/","casos/haiti/","casos/congo/","casos/holodomor/","casos/holocausto/","casos/iran/","casos/guatemala/","casos/sharpeville/","casos/lumumba/","casos/chile/","casos/camboya/","casos/argentina/","casos/sankara/","casos/tiananmen/","casos/ruanda/","casos/irak/","casos/xinjiang/","casos/nicaragua/","casos/cuba/","casos/gaza/","casos/venezuela/"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASICO)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const viejas = (await caches.keys()).filter((k) => k.startsWith('nso-') && k !== VERSION);
    const nueva = await caches.open(VERSION);
    // lo que la persona ya había guardado se conserva hasta poder renovarlo
    for (const k of viejas) { const v = await caches.open(k); for (const r of await v.keys()) if (r.url.includes('/casos/') && !(await nueva.match(r))) await nueva.put(r, await v.match(r)); await caches.delete(k); }
    await self.clients.claim();
  })());
});
self.addEventListener('message', (e) => {
  if (e.data !== 'guardar') return;
  e.waitUntil((async () => {
    const c = await caches.open(VERSION); let n = 0;
    try { for (let i = 0; i < CASOS.length; i += 8) { await c.addAll(CASOS.slice(i, i + 8)); n = Math.min(CASOS.length, i + 8); e.source.postMessage({ guardados: n, total: CASOS.length }); } }
    catch (x) { e.source.postMessage({ error: true, guardados: n }); }
  })());
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const pagina = e.request.mode === 'navigate';
  if (/\.mp4$/.test(u.pathname)) return; // el video se pide por partes: eso lo resuelve el navegador
  if (pagina) {
    // primero la red, para no enseñar un caso viejo; si no hay, lo guardado
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(VERSION).then((c) => c.put(u.origin + u.pathname, k)); } return r; })
      .catch(async () => (await caches.match(u.origin + u.pathname, { ignoreSearch: true })) || (await caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
