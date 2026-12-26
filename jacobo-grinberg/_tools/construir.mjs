// node jacobo-grinberg/_tools/construir.mjs
import { writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as D from './datos.mjs';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const { BASE, ESTADOS, FUENTES, SALAS, EXTRAS, GLOSARIO, LIBROS, TEMAS } = D;
const errores = [];
const Carta = createRequire(import.meta.url)('../js/contacto.js');
const pelar = s => s.replace(/<[^>]+>/g, '');
const attr = s => pelar(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const numF = Object.fromEntries(Object.keys(FUENTES).map((k, i) => [k, i + 1]));
const CORTO = { psi: 'Psi Encyclopedia', wes: 'Wikipedia', wen: 'Wikipedia (inglés)', uni: 'El Universal', inf: 'Infobae', jor: 'La Jornada Veracruz', amb: 'Ambach 2008', tha: 'Thaheld 2005', phy: 'Physics Essays 1994', prh: 'Penguin Random House' };

function citas(fs, r) {
  return fs.map(f => { if (!FUENTES[f]) errores.push('Fuente inexistente: ' + f); return `<a href="${r}fuentes/#${f}">${CORTO[f]}</a>`; }).join(', ');
}
function dicho(x, r, tag = 'div') {
  if (x.estado !== 4 && !x.fuentes.length) errores.push('Sin fuente: ' + pelar(x.texto).slice(0, 80));
  return `<${tag} class="dicho" data-c="${x.estado}"><p class="cert"><span>${ESTADOS[x.estado]}</span>${x.fuentes.length ? ` <small>${citas(x.fuentes, r)}</small>` : ''}</p><p>${x.texto}</p></${tag}>`;
}
function item(x, r) {
  if (x.html) return x.html;
  if (x.nota) return `<div class="nota"><p class="cert"><span>Comentario</span> <small>de este sitio</small></p><p>${x.nota}</p></div>`;
  return dicho(x, r);
}
const vacio = '<p class="vacio">Con esta certeza, aquí no queda nada.</p>';
const seccion = (s, r) => s.html ? s.html : `<section class="bloque"><h2>${s.titulo}</h2><div>${s.items.map(i => item(i, r)).join('')}${s.items.some(i => i.estado) && !s.items.some(i => i.nota || i.html) ? vacio : ''}</div></section>`;

function cuerpo(p, r) {
  let o = '';
  if (p.anios) o += `<div class="anios" id="anios" aria-hidden="true"></div><ol class="vida">${p.anios.map(([a, t, x]) => `<li id="a${a}"><h2><time datetime="${a}">${a}</time> <span>${t}</span></h2>${dicho(x, r)}</li>`).join('')}</ol>`;
  if (p.niveles) o += `<section class="niveles" id="niveles"><h2 class="oculto">La teoría en tres niveles</h2>${p.niveles.map(([t, xs], i) => `<div class="nivel" id="nivel-${i + 1}"><h3>${t}</h3>${xs.map(x => dicho(x, r)).join('')}${vacio}</div>`).join('')}</section>`;
  if (p.simulador) o += `<section class="simulador" id="sim" hidden aria-labelledby="simt"><h2 id="simt">Arruga la red</h2><p>Arrastra los cerebros. Sube la coherencia y mira cómo sus ondas dejan de estorbarse.</p><canvas id="sim-c" role="img" aria-describedby="sim-d"></canvas><div class="perillas"><label>Cerebros <input type="range" id="s-n" min="1" max="5" value="2"></label><label>Coherencia <input type="range" id="s-c" min="0" max="100" value="60"></label><label>Intensidad <input type="range" id="s-i" min="0" max="100" value="60"></label></div><p id="sim-d" aria-live="polite"></p><p class="ayuda">Es una metáfora visual de su teoría, no una simulación física.</p></section>`;
  if (p.dias) o += `<ol class="dias">${p.dias.map(([d, t]) => `<li><b>${d}</b><span>de diciembre</span><p>${t}</p></li>`).join('')}</ol><p class="ayuda dias-f">Según ${citas(['inf', 'wes', 'psi'], r)}.</p>`;
  if (p.biblioteca) o += biblioteca(r);
  if (p.glosario) o += `<dl class="glosario">${GLOSARIO.map(([t, d, e, f]) => `<div id="${slug(t)}"><dt>${t}</dt><dd>${dicho({ estado: e, texto: d, fuentes: f }, r)}</dd></div>`).join('')}</dl>`;
  if (p.experimento) o += readFileSync(join(RAIZ, '_tools/experimento.html'), 'utf8');
  if (p.fuentes) o += fuentes(r);
  if (p.contacto) o += contacto();
  if (p.secciones) o += p.secciones.map(s => seccion(s, r)).join('');
  return o;
}
function biblioteca(r) {
  return `<section class="guia" id="guia" hidden aria-labelledby="gt"><h2 id="gt">¿Por cuál empiezo?</h2><form id="guia-f">
<fieldset><legend>¿Qué te trajo aquí?</legend><label><input type="radio" name="q1" value="historia" checked> La historia de Pachita</label><label><input type="radio" name="q1" value="teoria"> La teoría</label><label><input type="radio" name="q1" value="practica"> La meditación</label><label><input type="radio" name="q1" value="ciencia"> El cerebro</label></fieldset>
<fieldset><legend>¿Cómo prefieres leer?</legend><label><input type="radio" name="q2" value="relato" checked> Que me cuenten</label><label><input type="radio" name="q2" value="denso"> Que me expliquen a fondo</label></fieldset>
<fieldset><legend>¿Lo quieres conseguir ya?</legend><label><input type="radio" name="q3" value="si" checked> Sí, en librería</label><label><input type="radio" name="q3" value="no"> Puedo buscarlo en bibliotecas</label></fieldset>
</form><p id="guia-r" class="recomienda" aria-live="polite"></p></section>
<div class="filtros" id="filtros" hidden role="group" aria-label="Filtrar por tema"><button type="button" aria-pressed="true" data-t="">Todos</button>${Object.entries(TEMAS).map(([k, v]) => `<button type="button" aria-pressed="false" data-t="${k}">${v}</button>`).join('')}</div>
<ol class="libros" id="libros">${LIBROS.map(([t, a, e, k, n, s]) => `<li id="${slug(t)}" data-t="${k}"><details><summary><span class="lt">${t}</span><time datetime="${a}">${a}</time></summary><p>${e}, ${a}. ${TEMAS[k]}.${n ? ' ' + n : ''}</p>${s ? '<p class="hoy">Reeditado: se consigue en librerías.</p>' : '<p>Búscalo en bibliotecas universitarias o de segunda mano.</p>'}</details></li>`).join('')}</ol>
<section class="bloque"><h2>Sobre esta lista</h2><div><div class="nota"><p class="cert"><span>Comentario</span> <small>de este sitio</small></p><p>Son ${LIBROS.length} títulos, tomados sobre todo de ${citas(['wes', 'psi'], r)}. Los años pueden variar entre ediciones, el tema lo asignamos nosotros por el título y la reedición la vimos en ${citas(['prh'], r)}. No ofrecemos copias: su obra tiene dueños y se consigue legalmente.</p></div></div></section>`;
}
function contacto() {
  const K = Object.entries(D.CARTAS), base = Carta.arma({ carta: D.CARTAS.duda, datos: {} });
  return `<script type="application/json" id="cartas">${JSON.stringify({ correo: D.CORREO, cartas: D.CARTAS, salas: todas.map(t => [t.id || 'umbral', t.nombre]) })}</script>
<noscript><p>Escribe a <a href="${attr(Carta.enlace(D.CORREO, base))}">${D.CORREO}</a>. El enlace abre tu correo con el mensaje empezado.</p></noscript>
<section class="carta" id="carta" hidden><form id="carta-f"><fieldset class="tipos"><legend>¿De qué se trata?</legend>${K.map(([k, c], i) => `<label><input type="radio" name="tipo" value="${k}"${i ? '' : ' checked'}><span>${c[0]}</span></label>`).join('')}</fieldset>
<label class="campo">¿De qué sala? <select name="sala"><option value="">De todo el sitio</option>${todas.map(t => `<option value="${t.id || 'umbral'}">${t.nombre}</option>`).join('')}</select></label>
<div id="carta-c"></div><label class="campo">Tu nombre, si quieres <input name="nombre" maxlength="80" autocomplete="name"></label>
<div class="roles"><a class="boton" id="carta-m" href="#">Abrir mi correo</a><button type="button" class="boton suave" id="carta-k">Copiar el mensaje</button></div><p class="ayuda" id="carta-e" role="status">Va para ${D.CORREO}.</p></form>
<figure><pre id="carta-v" tabindex="0" aria-label="Así se verá tu correo"></pre><figcaption>Así llega. Los hilos de arriba son 48, y al último siempre le falta un tramo.</figcaption></figure></section>`;
}
function fuentes(r) {
  return `<ol class="fuentes">${Object.entries(FUENTES).map(([k, f]) => `<li id="${k}"><p>${f.u ? `<a href="${f.u}" rel="noopener">${f.t}</a>` : f.t}</p><p class="ayuda">${f.n}</p></li>`).join('')}</ol>
<section class="bloque"><h2>Lo que falta comprobar</h2><div><ul class="falta"><li>El artículo de 1994 en su versión original.</li><li>Los textos completos de May (2001) y Sabell (2001): los conocemos por Ambach.</li><li>Si hubo uno o dos doctorados.</li><li>El expediente de la desaparición. Lo que se dice de él viene de prensa y familia.</li><li>Los años y editoriales de los libros contra el catálogo de la Biblioteca Nacional.</li></ul></div></section>
<section class="bloque"><h2>Cómo leer las cuatro certezas</h2><div><ul class="falta"><li><strong>Consta:</strong> lo afirma al menos una de estas fuentes y no encontramos otra que lo contradiga. No es lo mismo que probado en un tribunal o un laboratorio.</li><li><strong>Él lo sostuvo:</strong> es una idea o un resultado suyo, contado por quien lo leyó.</li><li><strong>Se cuenta:</strong> testimonios y rumores.</li><li><strong>No se sabe:</strong> buscamos y no apareció, o las fuentes se contradicen.</li></ul></div></section>
<section class="bloque" id="correcciones"><h2>Correcciones</h2><div><p>Si eres de su familia, trabajaste con él o encontraste un error, escríbenos a ${D.CORREO}. Lo de la familia se atiende primero.</p><p><a class="boton" href="${r}contacto/?tipo=correccion">Escribir una corrección</a></p><p class="ayuda">No usamos fotografías suyas porque no tenemos permiso de nadie. Este sitio no representa a la familia ni a sus editoriales.</p></div></section>`;
}
function ld(p) {
  const url = BASE + (p.id ? p.id + '/' : '');
  const persona = { '@type': 'Person', '@id': BASE + '#grinberg', name: 'Jacobo Grinberg Zylberbaum', alternateName: ['Jacobo Grinberg', 'Jacobo Grinberg-Zylberbaum'], birthDate: '1946-12-12', birthPlace: { '@type': 'Place', name: 'Ciudad de México, México' }, jobTitle: 'Neurofisiólogo y psicólogo', knowsAbout: ['Teoría sintérgica', 'Psicofisiología', 'Conciencia', 'Chamanismo'], sameAs: [FUENTES.wes.u, FUENTES.wen.u, FUENTES.psi.u] };
  const g = [{ '@type': 'WebPage', '@id': url, url, name: p.title, description: p.desc, inLanguage: 'es-MX', dateModified: D.FECHA, about: { '@id': BASE + '#grinberg' }, isPartOf: { '@type': 'WebSite', '@id': BASE + '#sitio', name: 'Grinberg, 48 hilos', url: BASE } }, persona];
  if (p.id) g.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Jacobo Grinberg', item: BASE }, { '@type': 'ListItem', position: 2, name: p.nombre, item: url }] });
  if (p.biblioteca) g.push({ '@type': 'ItemList', name: 'Libros de Jacobo Grinberg', itemListElement: LIBROS.map((l, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Book', name: l[0], datePublished: String(l[1]), publisher: { '@type': 'Organization', name: l[2] }, author: { '@id': BASE + '#grinberg' } } })) });
  if (p.glosario) g.push({ '@type': 'DefinedTermSet', name: 'Términos de la teoría sintérgica', hasDefinedTerm: GLOSARIO.map(([t, d]) => ({ '@type': 'DefinedTerm', name: t, description: d, url: url + '#' + slug(t) })) });
  if (p.id === 'laboratorio') g.push({ '@type': 'ScholarlyArticle', name: 'The Einstein-Podolsky-Rosen Paradox in the Brain: The Transferred Potential', datePublished: '1994', isPartOf: { '@type': 'Periodical', name: 'Physics Essays' }, pagination: '422-428', author: { '@id': BASE + '#grinberg' } });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}
const todas = [...SALAS, ...EXTRAS];
function pagina(p) {
  const r = p.id ? '../' : './', url = BASE + (p.id ? p.id + '/' : '');
  const i = SALAS.indexOf(p), sig = i >= 0 && i < SALAS.length - 1 ? SALAS[i + 1] : null;
  const contenido = cuerpo(p, r), hayDial = /class="dicho"/.test(contenido);
  const js = ['red', 'app', ...(p.simulador ? ['simulador'] : []), ...(p.biblioteca ? ['biblioteca'] : []), ...(p.experimento ? ['experimento'] : []), ...(p.contacto ? ['contacto'] : [])];
  const nav = `<nav class="salas" aria-label="Salas"><ol>${SALAS.map(s => `<li><a href="${s.id ? r + s.id + '/' : r}" data-sala="${s.id || 'umbral'}"${s === p ? ' aria-current="page"' : ''}>${s.nombre}</a></li>`).join('')}</ol></nav>`;
  const portada = !p.id ? `<section class="entradas" aria-label="Por dónde seguir"><ul>
<li><a href="teoria/">¿Qué es la teoría sintérgica?</a><p>En tres niveles, desde los diez años.</p></li>
<li><a href="ausencia/">¿Qué le pasó?</a><p>Lo que consta, separado de lo que se cuenta.</p></li>
<li><a href="biblioteca/">¿Qué libro leo primero?</a><p>${LIBROS.length} títulos y tres preguntas.</p></li>
<li><a href="experimento/">¿Y si lo probamos?</a><p>Dos teléfonos, cinco minutos y medio.</p></li></ul></section>
<section class="bloque certezas"><h2>Aquí cada dato dice qué tan seguro es</h2><p>Sobre él circulan hechos, teorías y leyendas en el mismo tono. En este sitio van separados, y puedes elegir hasta dónde creer.</p><ul>${[[1, 'Nació el 12 de diciembre de 1946.', ['psi']], [2, 'El cerebro deforma la red del espacio.', ['psi']], [3, 'Faltaban sus manuscritos y sus discos duros.', ['inf']], [4, 'Dónde está.', []]].map(([e, t, f]) => `<li>${dicho({ estado: e, texto: t, fuentes: f }, r)}</li>`).join('')}</ul></section>` : '';
  const dial = hayDial || !p.id ? `<form class="dial" id="dial" hidden><fieldset><legend>¿Hasta dónde quieres creer?</legend>${[1, 2, 3, 4].map(n => `<label data-c="${n}"><input type="radio" name="certeza" value="${n}"${n === 4 ? ' checked' : ''}><span>${ESTADOS[n]}</span></label>`).join('')}</fieldset><output id="cuantas"></output></form>` : '';
  return `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${attr(p.desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="${p.id === 'ausencia' ? '#E4E1DE' : '#3A0B22'}">
<meta property="og:type" content="article">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Grinberg, 48 hilos">
<meta property="og:title" content="${attr(p.title)}">
<meta property="og:description" content="${attr(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}img/og${p.id ? '-' + p.id : ''}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${attr(p.h1)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${r}img/icono-180.png">
<link rel="manifest" href="${r}manifest.webmanifest">
<link rel="preload" href="${r}fonts/sofia.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}fonts/literata.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js');try{if(localStorage.lkmgSimple==='1')document.documentElement.classList.add('simple')}catch(e){}</script>
<link rel="stylesheet" href="${r}estilos.css">
<script type="application/ld+json">${ld(p)}</script>
</head>
<body class="p-${p.id || 'umbral'}" data-r="${r}" data-sala="${p.id || 'umbral'}">
<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="barra"><a class="marca" href="${r}">Grinberg, 48 hilos</a><div class="mandos"><button type="button" id="b-buscar" hidden>Buscar</button>${p.id === 'ausencia' ? '' : '<button type="button" id="b-sonido" aria-pressed="false" hidden>Sonido</button>'}<button type="button" id="b-simple" aria-pressed="false" hidden>Lectura simple</button></div>${nav}</header>
<main id="contenido">
<div class="cabeza"><canvas class="telar" data-figura="${p.figura}" aria-hidden="true"></canvas><div class="dicta"><h1>${p.h1}</h1><p class="intro">${p.intro}</p></div></div>
<div class="cuerpo">${portada}${contenido}</div>
${sig ? `<p class="sigue"><a href="${r}${sig.id}/"><small>Sigue el hilo</small> ${sig.nombre}</a></p>` : p.id === 'eco' ? `<p class="final" id="final">El hilo 48 no se termina de tejer.</p>` : `<p class="sigue"><a href="${r}"><small>Regresa al</small> Umbral</a></p>`}
</main>
${dial}
<footer class="pie"><ul>${EXTRAS.map(e => `<li><a href="${r}${e.id}/"${e === p ? ' aria-current="page"' : ''}>${e.nombre}</a></li>`).join('')}</ul><p>Sitio cultural independiente. No representa a la familia ni a las editoriales de Jacobo Grinberg, y nada aquí es consejo médico. <a href="${r}contacto/?sala=${p.id || 'umbral'}">Dudas y correcciones</a>.</p><p>Hecho en Aguascalientes por <a href="https://lukoffmon.github.io/LKMLPR/">LKM’r Company</a>. Sin cookies ni rastreo.</p></footer>
<dialog id="buscador" aria-labelledby="bt"><form method="dialog"><h2 id="bt">Buscar</h2><button class="cerrar" value="x">Cerrar</button></form><label for="bq">Palabra, libro, año o persona</label><input id="bq" type="search" autocomplete="off" spellcheck="false"><ul id="br"></ul><p id="bn" class="ayuda" aria-live="polite"></p></dialog>
${js.map(j => `<script src="${r}js/${j}.js" defer></script>`).join('\n')}
</body>
</html>
`;
}
for (const p of todas) {
  if (p.title.length > 65) errores.push(`Título largo (${p.title.length}): ${p.title}`);
  if (p.desc.length > 175) errores.push(`Descripción larga (${p.desc.length}): ${p.id}`);
  const d = join(RAIZ, p.id); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), pagina(p));
}
// índice del buscador
const idx = [];
for (const p of todas) {
  idx.push([p.id || 'umbral', p.nombre, p.h1 + ' ' + p.intro, p.id ? p.id + '/' : '']);
  for (const [a, t, x] of p.anios || []) idx.push(['vida', `${a}: ${t}`, pelar(x.texto), `vida/#a${a}`]);
  for (const s of p.secciones || []) if (s.titulo) idx.push([p.id, s.titulo, s.items.map(i => pelar(i.texto || i.nota || i.html || '')).join(' '), p.id + '/']);
}
for (const [t, d] of GLOSARIO) idx.push(['glosario', t, d, 'glosario/#' + slug(t)]);
for (const [t, a, e, k, n] of LIBROS) idx.push(['biblioteca', t, `${a} ${e} ${TEMAS[k]} ${n || ''}`, 'biblioteca/#' + slug(t)]);
writeFileSync(join(RAIZ, 'js/indice.json'), JSON.stringify(idx));
writeFileSync(join(RAIZ, 'manifest.webmanifest'), JSON.stringify({ name: 'Jacobo Grinberg, 48 hilos', short_name: 'Grinberg', lang: 'es-MX', start_url: './', scope: './', display: 'standalone', background_color: '#3A0B22', theme_color: '#3A0B22', icons: [{ src: 'img/icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/icono-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
// service worker: la versión sale del contenido, así que siempre cambia cuando debe
const lista = []; (function ve(d) { for (const f of readdirSync(d)) { const q = join(d, f); if (f.startsWith('_') || f === 'LEEME.md' || f === 'sw.js' || f === 'LICENCIAS.txt' || /^og/.test(f)) continue; statSync(q).isDirectory() ? ve(q) : lista.push(relative(RAIZ, q)); } })(RAIZ);
lista.sort(); const hh = createHash('sha1'); lista.forEach(f => hh.update(readFileSync(join(RAIZ, f))));
writeFileSync(join(RAIZ, 'sw.js'), `const VERSION = 'grinberg-${hh.digest('hex').slice(0, 10)}';
const ARCHIVOS = ${JSON.stringify(lista.map(f => f.replace(/index\.html$/, '') || './'))};
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('grinberg-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(VERSION).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
`);
if (errores.length) { console.error(errores.join('\n')); process.exit(1); }
console.log(todas.length + ' páginas, ' + idx.length + ' entradas de búsqueda, ' + LIBROS.length + ' libros');
