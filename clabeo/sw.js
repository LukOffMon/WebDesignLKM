// Service worker de Clabeo: el sitio, el editor y la página pública funcionan sin conexión.
// Al cambiar cualquier archivo precacheado, sube VERSION.
const VERSION = 'clabeo-v7';

const ARCHIVOS = [
  './', 'index.html', 'estilos.css', 'fuentes.css', 'manifest.webmanifest',
  'config.js', 'bancos.js', 'plantillas.js', 'render.js', 'qr.js', 'compartir.js', 'zip.js', 'ejemplos.js', 'editor.js', 'sitio.js',
  'personales.js', 'personal/', 'personal/index.html', 'personal/editor.js', 'personal/estilos.css', 'p/', 'p/index.html', 'p/pagina.js', 'p/estilos.css',
  'vendor/qrcode-generator.js', 'vendor/jsQR.js',
  'img/icono.svg', 'img/icono-192.png', 'img/icono-512.png',
  't/', 't/index.html', 't/tarjeta.js', 't/estilos.css', 't/menu.css', 't/iconos.js',
  'fonts/bricolage-grotesque-latin-400-normal.woff2', 'fonts/bricolage-grotesque-latin-700-normal.woff2', 'fonts/bricolage-grotesque-latin-800-normal.woff2',
  'fonts/inter-latin-400-normal.woff2', 'fonts/inter-latin-600-normal.woff2', 'fonts/inter-latin-700-normal.woff2',
  'fonts/jetbrains-mono-latin-500-normal.woff2', 'fonts/jetbrains-mono-latin-700-normal.woff2',
  'fonts/fraunces-latin-400-normal.woff2', 'fonts/fraunces-latin-700-normal.woff2',
  'fonts/pacifico-latin-400-normal.woff2', 'fonts/bebas-neue-latin-400-normal.woff2',
  'fonts/league-spartan-latin-600-normal.woff2', 'fonts/league-spartan-latin-800-normal.woff2',
  'fonts/montserrat-latin-900-normal.woff2', 'fonts/oswald-latin-700-normal.woff2',
  'fonts/poppins-latin-400-normal.woff2', 'fonts/poppins-latin-500-normal.woff2', 'fonts/poppins-latin-600-normal.woff2', 'fonts/poppins-latin-700-normal.woff2', 'fonts/poppins-latin-800-normal.woff2',
  'fonts/dancing-script-latin-600-normal.woff2', 'fonts/dancing-script-latin-700-normal.woff2',
  'fonts/besley-latin-400-normal.woff2', 'fonts/besley-latin-700-normal.woff2',
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k.startsWith('clabeo-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function redPrimero(req) {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return (await cache.match(req)) || new Response(JSON.stringify({ error: 'sin-conexion' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  }
}

async function cachePrimero(req) {
  const cache = await caches.open(VERSION);
  const guardado = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
  if (guardado) return guardado;
  try {
    const res = await fetch(req);
    if (res.ok && new URL(req.url).origin === location.origin) cache.put(req, res.clone());
    return res;
  } catch {
    if (req.mode === 'navigate') return (await cache.match((new URL(req.url).pathname.match(/\/(t|p|personal)\//)?.[1] ?? '.') + '/index.html')) || Response.error();
    return Response.error();
  }
}

self.addEventListener('fetch', (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== location.origin) return;
  // Las tarjetas publicadas cambian: red primero, caché de respaldo.
  ev.respondWith(/\/[tp]\/data\//.test(url.pathname) ? redPrimero(ev.request) : cachePrimero(ev.request));
});
