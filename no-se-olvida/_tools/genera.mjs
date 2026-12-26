// Escribe todo el HTML del sitio a partir de _tools/datos/.
// Uso: node no-se-olvida/_tools/genera.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ERAS, CASOS } from './datos/mexico.mjs';
import { MUNDO, INSPIRAN } from './datos/mundo.mjs';
import { TEMAS, ESTADOS, MANUAL, LUCHAS, HACER } from './datos/secciones.mjs';

import { CORREO, ESTADOS_MX, DONDE, DIA, TARDA, RUTAS, FRASES, JUEGO, GLOSARIO, PREGUNTAS, BITACORA, PRIMERAS_HORAS, DERECHOS, CLASE, HOJA } from './datos/extras.mjs';
const pide = createRequire(import.meta.url);
const correo = pide('../js/correo.js');
const qrcode = pide('./qrcode-generator.cjs');

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://lukoffmon.github.io/WebDesignLKM/no-se-olvida/';
const FECHA = '2026-12-26';
const FECHA_TXT = '26 de diciembre de 2026';
// cambia solo cuando cambia algo de lo que se guarda en el teléfono
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const V = createHash('sha1').update(['../css/estilos.css', '../js/app.js', '../js/extra.js', '../js/correo.js', '../js/documental.js', 'documental/tiempos.json', 'genera.mjs', 'datos/mexico.mjs', 'datos/mundo.mjs', 'datos/secciones.mjs', 'datos/extras.mjs'].map((f) => fs.readFileSync(path.join(AQUI, f))).join('')).digest('hex').slice(0, 8);

const esc = (s) => s.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n) => n.toLocaleString('es-MX').replace(/\s/g, ',');
const porId = Object.fromEntries([...CASOS, ...MUNDO].map((c) => [c.id, c]));
const eraDe = Object.fromEntries(ERAS.map((e) => [e.id, e]));
const anio = (c) => c.f.slice(0, 4);
const plano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/<[^>]+>/g, '');

const nombreEdo = Object.fromEntries(ESTADOS_MX.map((e) => [e[0], e[1]]));
const falla = (m) => { console.error('ERROR: ' + m); process.exitCode = 1; };
for (const c of [...CASOS, ...MUNDO]) {
  if (!c.fuentes?.length) falla(`${c.id} no tiene fuentes`);
  if (!ESTADOS[c.estado]) falla(`${c.id} estado inválido`);
  for (const t of c.temas || []) if (!TEMAS[t]) falla(`${c.id} tema inválido ${t}`);
}
for (const m of MANUAL) for (const id of m.c) if (!porId[id]) falla(`manual apunta a ${id}`);

/* ---------- piezas ---------- */

function cabeza({ titulo, desc, url, img, raiz, ld, tipo = 'website' }) {
  return `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}${url}">
<meta name="theme-color" content="#1d2c8f">
<meta name="referrer" content="no-referrer">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="No se olvida">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${BASE}${url}">
<meta property="og:image" content="${BASE}img/og/${img}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${raiz}img/icono.svg" type="image/svg+xml">
<link rel="manifest" href="${raiz}manifest.webmanifest">
<link rel="apple-touch-icon" href="${raiz}img/icono-192.png">
<link rel="alternate" type="application/atom+xml" title="No se olvida, novedades" href="${raiz}canal.xml">
<link rel="preload" href="${raiz}fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${raiz}css/estilos.css?v=${V}">
<script>(function(d){d.classList.add('js');try{var a=JSON.parse(localStorage.getItem('no-se-olvida-vista'))||{};if(a.letra)d.style.fontSize=a.letra+'%';if(a.contraste)d.classList.add('contraste')}catch(e){}})(document.documentElement)</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>`;
}

const filtros = `<svg class="oculto" aria-hidden="true" width="0" height="0"><filter id="brocha" x="-2%" y="-4%" width="104%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".035 .09" numOctaves="3" seed="4" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="6"/></filter><filter id="brocha-chica" x="-2%" y="-4%" width="104%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".05 .12" numOctaves="2" seed="4" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="3"/></filter></svg>`;

const PAGINAS = [['documental', 'El documental'], ['rutas', 'Rutas para leer'], ['juego', '¿Quién lo dijo?'], ['herramientas', 'Herramientas'], ['escuela', 'Para la escuela'], ['mundo', 'El mundo'], ['acerca', 'Cómo se hizo'], ['contacto', 'Escríbenos']];
const menu = (raiz, aqui) => {
  const act = (k) => (aqui === k ? ' aria-current="page"' : '');
  return `<a class="salto" href="#contenido">Saltar al contenido</a>
<header class="menu">
<a class="marca" href="${raiz || './'}">No se olvida</a>
<nav aria-label="Principal">
<a href="${raiz}#linea">Casos</a>
<a class="solo-ancho" href="${raiz}documental/"${act('documental')}>Documental</a>
<a class="solo-ancho" href="${raiz}juego/"${act('juego')}>¿Quién lo dijo?</a>
<a class="solo-ancho" href="${raiz}herramientas/"${act('herramientas')}>Herramientas</a>
<a class="solo-ancho" href="${raiz}mundo/"${act('mundo')}>El mundo</a>
<details class="todo"><summary>Menú</summary><div class="panel"><div class="caja panel-in">
<ul><li><a href="${raiz}#linea">Línea del tiempo</a></li><li><a href="${raiz}#mapa">Mapa por estado</a></li><li><a href="${raiz}#manual">El manual</a></li><li><a href="${raiz}#cuentas">Las cuentas</a></li><li><a href="${raiz}#luchas">Los que no se dejaron</a></li></ul>
<ul>${PAGINAS.map(([k, t]) => `<li><a href="${raiz}${k}/"${act(k)}>${t}</a></li>`).join('')}</ul>
<div class="ajustes js-solo"><p>Letra</p><div><button type="button" class="boton borde" data-letra="100">Normal</button><button type="button" class="boton borde" data-letra="118">Grande</button><button type="button" class="boton borde" data-letra="136">Muy grande</button></div>
<div><button type="button" class="boton borde" data-contraste aria-pressed="false">Más contraste</button><button type="button" class="boton amarillo" data-salir>Salir rápido</button></div>
<p class="chica">«Salir rápido» cambia esta página por una búsqueda del clima. No borra tu historial.</p></div>
</div></div></details>
</nav>
</header>`;
};

const pie = (raiz) => `<footer class="pie">
<div class="caja">
<p class="pie-marca">No se olvida</p>
<div class="pie-cols">
<p>Un sitio independiente, sin partido, sin anuncios y sin dinero de nadie. No usa cookies, no cuenta visitas y no guarda quién eres. Lo que marcas se queda en tu teléfono.</p>
<p>¿Una duda, un error, un caso que falta? <a href="${raiz}contacto/">Tu mensaje ya está medio escrito</a>. O directo a <a class="correo" href="${esc(correo.mailto(correo.arma({ tipo: 'duda' })))}">${CORREO.replace('@', '<wbr>@')}</a></p>
<p>${PAGINAS.slice(0, 7).map(([k, t]) => `<a href="${raiz}${k}/">${t}</a>`).join('<br>')}<br>Revisado el ${FECHA_TXT}</p>
</div>
</div>
</footer>
<div class="aviso" role="status" aria-live="polite"></div>`;
const guiones = (raiz, extra = '') => `<script src="${raiz}js/datos.js?v=${V}" defer></script>
<script src="${raiz}js/app.js?v=${V}" defer></script>
${extra}<script src="${raiz}js/extra.js?v=${V}" defer></script>`;
const maniobrasDe = (id) => MANUAL.filter((m) => m.c.includes(id));
const ancla = (t) => 'm-' + plano(t).replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const wa = (c) => 'https://wa.me/?text=' + encodeURIComponent(`*${c.t}* (${anio(c)})\n${c.corto}\n\n${BASE}casos/${c.id}/`);

const cifra = (c) => c.cifra ? `<p class="cifra"><b>${esc(c.cifra[0])}</b> <span>${esc(c.cifra[1])}</span></p>` : '';
const fuentes = (c) => `<div class="fuentes"><h4>Fuentes</h4><ul>${c.fuentes.map(([n, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></div>`;

function expediente(c, raiz, pagina) {
  const espejo = c.espejo?.length ? `<div class="espejo"><h4>En México se parece a</h4><ul>${c.espejo.map((id) => `<li><a href="${raiz}casos/${id}/">${esc(porId[id].t)}, ${anio(porId[id])}</a></li>`).join('')}</ul></div>` : '';
  const H = pagina ? 'h2' : 'h4';
  return `<div class="expediente">
<div class="dijeron"><${H}>Lo que dijeron</${H}><p>${esc(c.dijeron)}</p></div>
<div class="paso"><${H}>Lo que pasó</${H}>${c.que.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
<div class="quedo"><${H}>Cómo quedó</${H}><p>${esc(c.quedo)}</p></div>
${espejo}
${maniobrasDe(c.id).length ? `<p class="truco">La maniobra: ${maniobrasDe(c.id).map((m) => `<a href="${pagina || raiz ? raiz : ''}#${ancla(m.t)}">${m.t.toLowerCase()}</a>`).join(', ')}.</p>` : ''}
<div class="acciones">
<button type="button" class="boton marcar" data-id="${c.id}" aria-pressed="false">No me lo habían contado</button>
<a class="boton claro" href="${esc(wa(c))}" rel="noopener">WhatsApp</a>
<button type="button" class="boton claro compartir" data-t="${esc(c.t)}" data-u="${BASE}casos/${c.id}/">Compartir</button>
${pagina ? '' : `<a class="boton claro" href="${raiz}casos/${c.id}/">Página del caso</a>`}
</div>
${pagina ? `<div class="mas-usos">
<button type="button" class="js-solo" data-voz>Escuchar</button>
<button type="button" class="js-solo" data-cartel>Imprimir el cartel</button>
<button type="button" class="js-solo" data-historia>Imagen para historia</button>
<button type="button" class="js-solo" data-citar="${esc(`No se olvida. (2026). ${c.t} (${anio(c)}). ${BASE}casos/${c.id}/`)}">Copiar la cita</button>
<a href="${raiz}contacto/?tipo=correccion&amp;caso=${c.id}">Reportar un error</a>
</div>` : `<p class="f"><a href="${raiz}contacto/?tipo=correccion&amp;caso=${c.id}">Reportar un error en este caso</a></p>`}
${fuentes(c)}
</div>`;
}

function caso(c, raiz) {
  const buscar = plano([c.t, c.lugar, c.cuando, c.corto, c.que.join(' '), c.quedo, c.dijeron, c.era ? eraDe[c.era].quien : '', (DONDE[c.id] || []).map((k) => nombreEdo[k]).join(' ')].join(' '));
  return `<details class="caso" id="${c.id}" data-temas="${(c.temas || []).join(' ')}" data-donde="${(DONDE[c.id] || []).join(' ')}" data-justicia="${c.estado}" data-buscar="${esc(buscar)}">
<summary>
<span class="anio">${anio(c)}</span>
<div class="res">
<h3>${esc(c.t)}</h3>
<p class="donde">${esc(c.cuando)}. ${esc(c.lugar)}.</p>
<p class="corto">${esc(c.corto)}</p>
<p class="estado e-${c.estado}">${ESTADOS[c.estado]}</p>
</div>
${cifra(c)}
</summary>
${expediente(c, raiz)}
</details>`;
}

const escribe = (rel, html) => {
  const f = path.join(RAIZ, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html.replace(/\n{2,}/g, '\n'));
};

/* ---------- portada ---------- */

const n = (e) => CASOS.filter((c) => c.estado === e).length;
const NOMBRES = ['yaquis', 'cananea', 'rio-blanco', 'torreon', 'zapata', 'jaramillo', 'tlatelolco', 'halconazo', 'radilla', 'san-juanico', 'caida-del-sistema', 'guadalajara', 'aguas-blancas', 'acteal', 'fobaproa', 'campo-algodonero', 'pasta-de-conchos', 'atenco', 'guarderia-abc', 'villas-de-salvarcar', 'san-fernando', 'allende', 'tlatlaya', 'ayotzinapa', 'tanhuato', 'nochixtlan', 'javier-valdez', 'tlahuelilpan', 'segalmex', 'linea-12', 'estacion-migratoria', 'teuchitlan'];
const CORTOS = { yaquis: 'Yaquis', cananea: 'Cananea', 'rio-blanco': 'Río Blanco', torreon: 'Torreón', zapata: 'Chinameca', jaramillo: 'Jaramillo', tlatelolco: 'Tlatelolco', halconazo: 'Halconazo', radilla: 'Radilla', 'san-juanico': 'San Juanico', 'caida-del-sistema': 'Se cayó el sistema', guadalajara: 'Guadalajara', 'aguas-blancas': 'Aguas Blancas', acteal: 'Acteal', fobaproa: 'Fobaproa', 'campo-algodonero': 'Campo Algodonero', 'pasta-de-conchos': 'Pasta de Conchos', atenco: 'Atenco', 'guarderia-abc': 'Guardería ABC', 'villas-de-salvarcar': 'Salvárcar', 'san-fernando': 'San Fernando', allende: 'Allende', tlatlaya: 'Tlatlaya', ayotzinapa: 'Ayotzinapa', tanhuato: 'Tanhuato', nochixtlan: 'Nochixtlán', 'javier-valdez': 'Javier Valdez', tlahuelilpan: 'Tlahuelilpan', segalmex: 'Segalmex', 'linea-12': 'Línea 12', 'estacion-migratoria': 'Estación migratoria', teuchitlan: 'Teuchitlán' };

const TOTAL = 130008, ESTE = 11883, AYO = 43;
const resto = TOTAL - ESTE - AYO;
const tramo = Math.round(resto / 3);
const puntos = (k, cl = '') => `<div class="puntos ${cl}" data-n="${k}" style="--filas:${Math.floor(k / 80)};--sobra:${k % 80}"><i></i><b></b></div>`;

const barras = [['Vicente Fox', 60280], ['Felipe Calderón', 120463], ['Enrique Peña Nieto', 156066], ['Andrés Manuel López Obrador', 199619]];
const montos = [['Fobaproa', 688, '687,844 millones convertidos en deuda pública (saldo de 1999)'], ['Segalmex', 15, 'Cerca de 15,000 millones con irregularidades (2019 a 2022)'], ['Estafa Maestra', 8, '7,670 millones en contratos ilegales (2013 y 2014)']];

const enlace = ([nn, u]) => `<a href="${esc(u)}" rel="noopener">${esc(nn)}</a>`;

const portada = `${cabeza({
  titulo: 'No se olvida: la historia que cada sexenio pinta de blanco',
  desc: `${CASOS.length} abusos de poder en México, de 1900 a hoy y de todos los partidos: lo que dijeron, lo que pasó y cómo quedó. Con fuentes.`,
  url: '', img: 'portada', raiz: '',
  ld: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: 'No se olvida', url: BASE, inLanguage: 'es-MX', description: 'Línea del tiempo de los abusos de poder en México y en el mundo, con fuentes.' },
    { '@type': 'ItemList', name: 'Casos de México', numberOfItems: CASOS.length, itemListElement: CASOS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.t, url: `${BASE}casos/${c.id}/` })) },
  ] },
})}
<body>
${filtros}
${menu('', '')}
<main id="contenido">
<section class="barda" aria-labelledby="t0">
<div class="muro-abajo">
<h1 id="t0">No se olvida</h1>
<ul class="nombres">${NOMBRES.map((id) => `<li><a href="#${id}">${CORTOS[id]} <span>${anio(porId[id])}</span></a></li>`).join('')}</ul>
</div>
<canvas class="cal" aria-hidden="true"></canvas>
</section>
<div class="guardapolvo">
<div class="caja">
<p class="tesis">El país está sucio.<br>Nomás lo pintan de blanco.</p>
<div class="guardapolvo-acc">
<button type="button" class="boton amarillo quitar">Quitar la pintura</button>
<a href="#linea">Ir a la línea del tiempo</a>
</div>
</div>
</div>

<p class="memoria js-solo" hidden><span class="caja"></span></p>
<section class="intro caja">
<p class="grande">Cada gobierno llega, encala la barda y escribe encima su frase. Abajo se quedan los muertos, el dinero que falta y las preguntas que nadie contestó.</p>
<div class="intro-dos">
<p>Aquí hay ${CASOS.length} casos de México, desde 1900 hasta este mes. Algunos te los sabes. Otros no te los contaron en la escuela, ni en la tele, ni en la mañanera.</p>
<p>Son del PRI, del PAN y de Morena, porque el abuso no tiene partido. Cada uno trae lo que dijeron, lo que pasó, cómo quedó y las fuentes para que no nos creas a nosotros.</p>
</div>
</section>

<section class="puertas caja" id="empieza" aria-labelledby="t10">
<h2 id="t10">¿Por dónde empiezas?</h2>
<p class="sigue-aqui js-solo" hidden></p>
<div class="puertas-l">
<form class="puerta naci js-solo"><label for="ano">Nací en</label><input id="ano" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="1998" autocomplete="off" required><button class="boton">Ver qué me tocó vivir</button></form>
<a class="puerta" href="rutas/#cinco-minutos"><b>Tengo cinco minutos</b><span>Siete casos que explican el resto</span></a>
<a class="puerta" href="documental/"><b>Tengo una hora</b><span>El documental, con voces, música y subtítulos</span></a>
<a class="puerta" href="#mapa"><b>Mi estado</b><span>El mapa, con los casos de cada lugar</span></a>
<button type="button" class="puerta js-solo" data-azar><b>Uno que no me sepa</b><span>Al azar, de los que no has leído</span></button>
<a class="puerta" href="rutas/"><b>Un tema</b><span>Dinero, mujeres, prensa, tu voto, la tierra</span></a>
</div>
<div class="vida" hidden tabindex="-1"></div>
</section>

<section class="desaparecidos" aria-labelledby="t1">
<div class="caja">
<h2 id="t1">Cada punto es una persona desaparecida</h2>
<p class="bajada">Son ${num(TOTAL)} en el registro oficial, al 24 de diciembre de 2026. Están todas aquí. Baja a tu paso.</p>
<p><a href="#linea">Pasar a la línea del tiempo</a></p>
</div>
<div class="campo" data-total="${TOTAL}">
<div class="contador" aria-hidden="true"><b>0</b><span>personas</span></div>
<div class="campo-in">
<p class="nota-campo">Estos 43 son los estudiantes de Ayotzinapa. A ellos los conoces.</p>
${puntos(AYO, 'ama')}
<p class="nota-campo">A estos, casi nadie.</p>
${puntos(tramo)}
<p class="nota-campo">Cada uno tenía un apodo, una comida favorita y a alguien esperándolo a cenar.</p>
${puntos(tramo)}
<p class="nota-campo">Cada uno tiene a alguien que no ha dejado de marcarle.</p>
${puntos(resto - 2 * tramo)}
<p class="nota-campo">Este último tramo son ${num(ESTE)}: las que se reportaron en 2026.</p>
${puntos(ESTE, 'ama')}
<p class="nota-campo fin">${num(TOTAL)}.</p>
</div>
</div>
<div class="caja desap-pie">
<p>El registro incluye casos de todas las causas y sigue cambiando: a unas personas las encuentran y a otras las reportan tarde. Hay familias que no denuncian por miedo.</p>
<p>Fuente: Registro Nacional de Personas Desaparecidas y No Localizadas, corte citado por ${enlace(['Posta', 'https://www.posta.com.mx/mexico/que-estados-registraron-mas-homicidios-y-desapariciones-en-2026-asi-quedo-el-balance-nacional/vl2295236'])}.</p>
</div>
</section>

<section class="linea" id="linea" aria-labelledby="t2">
<div class="caja linea-cab">
<h2 id="t2">La línea del tiempo</h2>
<p class="bajada">Abre cada caso para ver qué había debajo de la pintura. En ${n('impune')} de ${CASOS.length} nadie importante ha sido castigado. Solo ${n('sentencia')} tienen condena contra un responsable principal.</p>
<div class="tablero">
<div id="mapa"><h3>Por estado</h3>
<div class="mapa">${ESTADOS_MX.map(([k, nn, s, x, y]) => { const q = CASOS.filter((c) => DONDE[c.id]?.includes(k)).length; return `<button type="button" data-edo="${k}" aria-pressed="false" aria-label="${nn}: ${q} ${q === 1 ? 'caso' : 'casos'}" title="${nn}" class="q${q === 0 ? 0 : q === 1 ? 1 : q < 4 ? 2 : q < 8 ? 3 : 4}" style="grid-area:${y}/${x}"><span>${s}</span><b>${q || ''}</b></button>`; }).join('')}</div>
<p class="f">Otros ${CASOS.filter((c) => !DONDE[c.id]).length} casos son de todo el país o de fuera. Un estado vacío no es un estado limpio: <a href="contacto/?tipo=caso">manda el caso que falta</a>.</p></div>
<div id="marcador"><h3>Cómo quedaron</h3>
<ul class="marcador">${['impune', 'parcial', 'proceso', 'disputa', 'sentencia'].map((k) => `<li><button type="button" data-just="${k}" aria-pressed="false"><b>${n(k)}</b> <span class="estado e-${k}">${ESTADOS[k]}</span><span class="tiras" aria-hidden="true">${'<i></i>'.repeat(n(k))}</span></button></li>`).join('')}</ul></div>
</div>
</div>
<div class="barra js-solo">
<div class="caja barra-in">
<label class="ir"><span class="oculto">Ir a un sexenio</span><select>${ERAS.map((e) => `<option value="${e.id}">${esc(e.quien)}</option>`).join('')}</select></label>
<label class="busca"><span class="oculto">Buscar</span><input type="search" placeholder="Busca tu estado, un nombre, un año" autocomplete="off" enterkeyhint="search"></label>
<label class="tema"><span class="oculto">Filtrar por tema</span><select><option value="">Todos los temas</option>${Object.entries(TEMAS).map(([k, v]) => `<option value="${k}">${v} (${CASOS.filter((c) => c.temas.includes(k)).length})</option>`).join('')}</select></label>
<p class="cuantos" role="status">${CASOS.length} casos</p>
</div>
<div class="caja activos" hidden><span></span><button type="button" data-copiar-busqueda>Copiar esta búsqueda</button><button type="button" data-limpiar>Quitar filtros</button></div>
</div>
<nav class="riel js-solo" aria-label="Épocas">${ERAS.map((e) => `<a href="#era-${e.id}" data-riel="${e.id}" title="${esc(e.quien)}">${e.anos.slice(0, 4)}</a>`).join('')}</nav>
<p class="caja vacio" hidden>No hay casos con esa búsqueda. Prueba con el nombre del estado o quita el tema. Que no esté aquí no significa que no pasó: <a href="contacto/?tipo=caso">propón un caso</a>.</p>
${ERAS.map((e) => `<section class="era p-${e.partido}" id="era-${e.id}" data-era="${e.id}" aria-label="${esc(e.quien)}">
<div class="lema"><div class="caja"><p class="lema-t">${esc(e.lema)}</p></div></div>
<div class="franja"><div class="caja"><p class="quien">${esc(e.quien)} <span>${esc(e.anos)}</span></p><p>${esc(e.nota)}</p></div></div>
<div class="caja casos">
${CASOS.filter((c) => c.era === e.id).map((c) => caso(c, '')).join('\n')}
</div>
</section>`).join('\n')}
<div class="lema blanca" id="tu-barda"><div class="caja"><p class="tb-texto">Este pedazo de barda está recién encalado. Lo que se escriba aquí también depende de ti.</p>
<p class="lema-t tb-vista" hidden></p>
<form class="tb js-solo"><label for="tb">Pinta tu frase</label><input id="tb" type="text" maxlength="48" placeholder="¿Qué le escribirías?" autocomplete="off"><div class="tb-col" role="group" aria-label="Color de la pintura">${[['#cf1f3a', 'Rojo'], ['#1d2c8f', 'Añil'], ['#0b6a3f', 'Verde'], ['#12163a', 'Negro']].map(([h, nn], i) => `<button type="button" data-color="${h}" aria-label="${nn}" aria-pressed="${!i}" style="background:${h}"></button>`).join('')}</div><button class="boton" disabled>Guardar mi barda</button></form></div></div>
</section>

<section class="manual" id="manual" aria-labelledby="t3">
<div class="caja">
<h2 id="t3">El manual</h2>
<p class="bajada">Cambian los partidos y las caras. Las maniobras son las mismas diez. Cuando las conoces, las reconoces en el noticiero de esta noche.</p>
<div class="maniobras">
${MANUAL.map((m) => `<div class="maniobra" id="${ancla(m.t)}"><h3>${m.t}</h3><div><p>${m.p}</p><ul>${m.c.map((id) => `<li><a href="#${id}">${esc(CORTOS[id] || porId[id].t)}, ${anio(porId[id])}</a></li>`).join('')}</ul></div></div>`).join('\n')}
</div>
</div>
</section>

<section class="frases caja" id="frases" aria-labelledby="t11">
<h2 id="t11">La misma frase, otro sexenio</h2>
<p class="bajada">Pasan los años y cambia el partido. El comunicado, no. Es el resumen de lo que dijo la autoridad en cada caso.</p>
<div class="frases-l">${FRASES.map((f) => `<div><h3>${f.t}</h3><ul>${f.c.map((id) => { const c = porId[id], e = eraDe[c.era]; return `<li class="p-${e.partido}"><b>${anio(c)}</b> <a href="#${id}">${esc(CORTOS[id] || c.t)}</a><span>${esc(e.quien)}</span></li>`; }).join('')}</ul></div>`).join('')}</div>
<p><a class="boton" href="juego/">Juega: ¿quién lo dijo?</a></p>
</section>

<section class="cuentas caja" id="cuentas" aria-labelledby="t4">
<h2 id="t4">Las cuentas</h2>
<figure class="graf">
<h3>De Fox a López Obrador, los asesinatos se triplicaron</h3>
<table class="barras"><caption class="oculto">Homicidios por sexenio</caption><tbody>
${barras.map(([q, v]) => `<tr><th scope="row">${q}</th><td><i style="width:${(v / 199619 * 100).toFixed(1)}%"></i><b>${num(v)}</b></td></tr>`).join('')}
</tbody></table>
<figcaption>Homicidios por sexenio. Con López Obrador la cifra anual dejó de subir y empezó a bajar, pero desde lo más alto. En 2025, el primer año completo de Claudia Sheinbaum, el INEGI contó 29,488: 12.1% menos que en 2024. Son 81 al día. Fuentes: ${enlace(['Publimetro', 'https://www.publimetro.com.mx/noticias/2024/02/19/violencia-en-mexico-ha-dejado-456-mil-23-homicidios-dolosos-en-los-ultimos-tres-sexenios/'])}, ${enlace(['El Financiero', 'https://www.elfinanciero.com.mx/nacional/2024/10/02/termina-el-sexenio-de-amlo-con-199-mil-619-asesinatos-la-cifra-mas-alta-en-la-historia-reciente/'])} y ${enlace(['Excélsior', 'https://www.excelsior.com.mx/nacional/diferencia-cifras-homicidio-2025'])}.</figcaption>
</figure>
<figure class="graf">
<h3>De cada 100 delitos, 93 no llegan a una investigación</h3>
<div class="cien" role="img" aria-label="Cien cuadros. 93 están vacíos y 7 llenos.">${'<i></i>'.repeat(93)}${'<i class="si"></i>'.repeat(7)}</div>
<figcaption>No se denuncian, o se denuncian y nadie abre una carpeta: 93.4% según la encuesta de victimización del ${enlace(['INEGI de 2026', 'https://inegi.org.mx/contenidos/saladeprensa/boletines/2026/envipe/ENVIPE2026_RR.pdf'])}. Y abrir una carpeta tampoco es resolver: apenas ${enlace(['1.1% de los delitos se resuelve', 'https://diario.elmundo.sv/el-mundo/solo-un-1-1-de-los-delitos-logra-ser-resuelto-en-mexico'])}.</figcaption>
</figure>
<figure class="graf">
<h3>Lo que tarda la verdad</h3>
<table class="barras tarda"><caption class="oculto">Años entre el hecho y el primer reconocimiento</caption><tbody>
${[...TARDA].sort((a, b) => (b[2] - b[1]) - (a[2] - a[1])).map(([id, a, b, q]) => `<tr><th scope="row"><a href="#${id}">${esc(CORTOS[id] || { 'digna-ochoa': 'Digna Ochoa', 'lydia-cacho': 'Lydia Cacho', 'montaje-cassez': 'El montaje de 2005' }[id] || porId[id].t)}</a><small>${q}, ${b}</small></th><td><i style="width:${((b - a) / 110 * 100).toFixed(1)}%"></i><b>${b - a} años</b></td></tr>`).join('')}
</tbody></table>
<figcaption>Años entre el hecho y el momento en que alguien con autoridad lo reconoció. En Tlatelolco, los vuelos de la muerte y muchos más, la barra seguiría creciendo.</figcaption>
</figure>
<figure class="graf">
<h3>Cada cuadro son mil millones de pesos</h3>
${montos.map(([q, k, d]) => `<div class="monto"><p><b>${q}</b> ${d}</p><div class="cuadros" aria-hidden="true">${'<i></i>'.repeat(k)}</div></div>`).join('')}
<figcaption>Pesos de cada época, sin ajustar por inflación. El Fobaproa fue una decisión votada en el Congreso, no un robo de un solo golpe; las otras dos son dinero público con irregularidades documentadas. Las fuentes están en cada caso.</figcaption>
</figure>
<ul class="renglones">
<li><b>27 de 100</b> sacó México en percepción de corrupción en 2025. Lugar 141 de 182 países y último de la OCDE. ${enlace(['Transparencia Internacional, vía Expansión', 'https://politica.expansion.mx/mexico/2026/02/10/mexico-retrocede-en-el-combate-a-la-corrupcion-respecto-a-2014'])}</li>
<li><b>21 centavos</b> de cada 100 pesos de impuestos federales pagan los ultrarricos. El 1% más rico tiene cerca de 40% de la riqueza privada. ${enlace(['Oxfam, vía El Imparcial', 'https://www.elimparcial.com/mexico/2026/02/25/mientras-millones-pagan-impuestos-completos-multimillonarios-aportan-solo-21-centavos-por-cada-100-pesos-federales-denuncio-oxfam-mexico-y-advirtio-que-la-opacidad-fiscal-frena-una-reforma-capaz-de-reducir-la-desigualdad-en-el-pais/'])}</li>
<li><b>9 mujeres</b> fueron asesinadas cada día de 2025. De 3,338, solo 721 se investigan como feminicidio. ${enlace(['INEGI', 'https://www.inegi.org.mx/contenidos/saladeprensa/aproposito/2026/EAP_ELIMINVIOLMUJ_26.pdf'])}</li>
</ul>
</section>

<section class="luchas" id="luchas" aria-labelledby="t5">
<div class="caja">
<h2 id="t5">Los que no se dejaron</h2>
<p class="bajada">Si aquí terminara la historia, ganarían ellos. Casi todo lo que sabes de esta página lo arrancó alguien que se negó a olvidar.</p>
<div class="luchas-l">
${LUCHAS.map((l) => `<article><p class="anio">${l.a}</p><div><h3>${l.t}</h3><p>${l.p}</p><p class="f">${enlace(l.u)}</p></div></article>`).join('\n')}
</div>
</div>
</section>

<section class="hacer caja" id="hacer" aria-labelledby="t6">
<h2 id="t6">Qué puedes hacer</h2>
<p class="bajada">Indignarse dura un día. Esto dura más. Hay <a href="herramientas/">herramientas listas</a>: una solicitud de información que se escribe sola, la lista de las primeras horas y tus derechos para la cartera.</p>
<div class="hacer-l">
${HACER.map((h, i) => `<details${i === 0 ? ' open' : ''}><summary><h3>${h.t}</h3></summary><ul>${h.p.map((x) => `<li>${x}</li>`).join('')}</ul>${h.u ? `<p class="f">Fuente: ${enlace(h.u)}</p>` : ''}</details>`).join('\n')}
</div>
</section>

<section class="cuenta js-solo" id="cuenta" aria-labelledby="t7">
<div class="caja">
<h2 id="t7">¿Cuántos no te habían contado?</h2>
<p class="cuenta-n"><b>0</b> de ${CASOS.length}</p>
<p class="cuenta-t">Abre un caso y toca «No me lo habían contado». Aquí se va juntando tu cuenta. Solo la ves tú.</p>
<div class="acciones"><button type="button" class="boton amarillo tarjeta" disabled>Hacer mi imagen para compartir</button><a class="boton borde" href="#linea">Volver a la línea del tiempo</a></div>
</div>
</section>

<section class="mundo-ll" aria-labelledby="t8">
<div class="caja">
<h2 id="t8">No es solo México</h2>
<p class="bajada">El mismo método, en otros idiomas. Reyes, generales, democracias y revoluciones: ${MUNDO.length} casos del mundo, cada uno con el caso mexicano al que se parece.</p>
<p class="paises">${MUNDO.map((m) => `<a href="mundo/#${m.id}">${m.id === 'holocausto' ? 'Europa' : m.id === 'lumumba' ? 'Congo, 1961' : m.id === 'congo' ? 'Congo' : esc(m.lugar.replace(/^Xinjiang, |^Pekín, | soviética/g, ''))}${['tiananmen', 'xinjiang'].includes(m.id) ? ', ' + anio(m) : ''}</a>`).join(' ')}</p>
<p><a class="boton" href="mundo/">Ver los casos del mundo</a></p>
</div>
</section>


</main>
${pie('')}
${guiones('')}
</body>
</html>`;
escribe('index.html', portada);

/* ---------- mundo ---------- */

escribe('mundo/index.html', `${cabeza({
  titulo: 'El mundo: el poder sin límites no tiene ideología | No se olvida',
  desc: `${MUNDO.length} abusos de poder en el mundo, de Haití a Gaza, y a qué caso de México se parece cada uno.`,
  url: 'mundo/', img: 'mundo', raiz: '../',
  ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'El mundo', url: BASE + 'mundo/', inLanguage: 'es-MX', isPartOf: { '@type': 'WebSite', name: 'No se olvida', url: BASE } },
})}
<body>
${filtros}
${menu('../', 'mundo')}
<main id="contenido">
<section class="era p-anil mundo-cab">
<div class="lema"><div class="caja"><h1 class="lema-t">El poder sin límites no tiene ideología</h1></div></div>
<div class="franja"><div class="caja"><p class="quien">El mundo <span>1825 a hoy</span></p><p>Aquí hay reyes y revolucionarios, dictaduras y democracias, izquierdas y derechas. Si alguno te incomoda más que otro, empieza por ese.</p></div></div>
<div class="caja casos">
${MUNDO.map((c) => caso(c, '../')).join('\n')}
</div>
</section>
<section class="luchas" aria-labelledby="i1">
<div class="caja">
<h2 id="i1">Dos nombres detrás de este sitio, completos</h2>
<p class="bajada">Esta página nació de admirar su terquedad contra la injusticia. Por eso mismo se cuentan enteros.</p>
<div class="inspiran">
${INSPIRAN.map((x) => `<article><h3>${x.n}</h3>${x.p.map((p) => `<p>${esc(p)}</p>`).join('')}<p class="f">${enlace(x.u)}${x.u2 ? ' y ' + enlace(x.u2) : ''}</p></article>`).join('')}
</div>
<p class="grande">Admirar a alguien no obliga a encalarle la barda.</p>
<p><a class="boton amarillo" href="../#linea">Volver a México</a></p>
</div>
</section>
</main>
${pie('../')}
${guiones('../')}
</body>
</html>`);

/* ---------- una página por caso ---------- */
function qr(texto) {
  const q = qrcode(0, 'M'); q.addData(texto); q.make();
  const k = q.getModuleCount(); let d = '';
  for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) if (q.isDark(y, x)) { let w = 1; while (x + w < k && q.isDark(y, x + w)) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w - 1; }
  return `<svg viewBox="-3 -3 ${k + 6} ${k + 6}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
}
// El título del cartel usa la letra más grande que cabe en una hoja carta (191 x 254 mm).
function letraCartel(c) {
  const filas = (t, car, ancho) => { let n = 1, x = 0; for (const p of t.split(' ')) { const w = p.length * car; if (x && x + car + w > ancho) { n++; x = w; } else x += (x ? car : 0) + w; } return n; };
  const libre = 254 - 28 - 10 - 54 - filas(c.corto, 3.9, 190) * 11 - filas(c.dijeron, 2.7, 190) * 7.1 - 5 - (c.cifra ? 26 + 8.2 * Math.max(0, filas(c.cifra[1], 3, 190) - 0) : 0);
  const larga = Math.max(...c.t.split(' ').map((p) => p.length));
  for (let t = 62; t > 18; t -= 2) if (larga * t * .46 <= 188 && filas(c.t, t * .44, 188) * t * .84 <= libre) return t;
  return 18;
}
function parecidos(c, lista) {
  return lista.filter((x) => x !== c).map((x) => {
    const m = MANUAL.filter((y) => y.c.includes(c.id) && y.c.includes(x.id)).length;
    const t = (c.temas || []).filter((y) => x.temas?.includes(y)).length;
    const e = (c.espejo || []).filter((y) => x.espejo?.includes(y)).length;
    return [m * 3 + t + e * 2 + (c.era && x.era !== c.era ? 0.5 : 0) - Math.abs(+anio(x) - +anio(c)) / 1000, x];
  }).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);
}

fs.rmSync(path.join(RAIZ, 'casos'), { recursive: true, force: true });
for (const lista of [CASOS, MUNDO]) {
  lista.forEach((c, i) => {
    const e = c.era ? eraDe[c.era] : { partido: 'anil', lema: null, quien: 'El mundo', anos: '' };
    const antes = lista[i - 1], sig = lista[i + 1];
    const cerca = parecidos(c, lista);
    const volver = c.era ? `../../#${c.id}` : `../../mundo/#${c.id}`;
    escribe(`casos/${c.id}/index.html`, `${cabeza({
      titulo: `${c.t.replace(/[«»]/g, '')} (${anio(c)}) | No se olvida`, desc: c.corto, url: `casos/${c.id}/`, img: c.id, raiz: '../../', tipo: 'article',
      ld: { '@context': 'https://schema.org', '@type': 'Article', headline: c.t, description: c.corto, inLanguage: 'es-MX', datePublished: FECHA, dateModified: FECHA, image: `${BASE}img/og/${c.id}.jpg`, mainEntityOfPage: `${BASE}casos/${c.id}/`, about: { '@type': 'Event', name: c.t, startDate: c.f.replace(/[a-z]/g, ''), location: { '@type': 'Place', name: c.lugar } }, author: { '@type': 'Organization', name: 'No se olvida', url: BASE }, publisher: { '@type': 'Organization', name: 'No se olvida', url: BASE }, citation: c.fuentes.map((f) => f[1]), breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [['No se olvida', ''], ...(c.era ? [] : [['El mundo', 'mundo/']]), [c.t, `casos/${c.id}/`]].map(([name, u], k) => ({ '@type': 'ListItem', position: k + 1, name, item: BASE + u })) } },
    })}
<body>
${filtros}
${menu('../../', '')}
<main id="contenido">
<article class="hoja p-${e.partido}" data-id="${c.id}" data-cifra="${esc((c.cifra || []).join('|'))}" data-anio="${anio(c)}">
<div class="lema"><div class="caja"><p class="anio">${anio(c)}</p><h1>${esc(c.t)}</h1></div></div>
<div class="franja"><div class="caja"><p class="quien">${esc(c.lugar)} <span>${esc(c.cuando)}</span></p>${c.era ? `<p>${esc(e.quien)}. Su lema: «${esc(e.lema)}».</p>` : ''}</div></div>
<div class="caja hoja-in">
<div class="hoja-cab"><p class="grande">${esc(c.corto)}</p>${cifra(c)}<p class="estado e-${c.estado}">${ESTADOS[c.estado]}</p></div>
${expediente(c, '../../', true)}
</div>
</article>
<nav class="ruta caja js-solo" aria-label="Ruta" hidden></nav>
<nav class="sigue caja" aria-label="Más casos">
<h2>Se parece a</h2>
${cerca.map((x) => `<a href="../${x.id}/"><span>${anio(x)}${maniobrasDe(x.id).some((m) => m.c.includes(c.id)) ? ', la misma maniobra' : ''}</span>${esc(x.t)}</a>`).join('')}
<h2>En orden</h2>
${antes ? `<a data-antes href="../${antes.id}/"><span>Antes, ${anio(antes)}</span>${esc(antes.t)}</a>` : ''}
${sig ? `<a data-sig href="../${sig.id}/"><span>Después, ${anio(sig)}</span>${esc(sig.t)}</a>` : ''}
<a class="toda" href="${volver}"><span>Todos los casos</span>${c.era ? `Ver los ${CASOS.length} de México` : `Ver los ${MUNDO.length} del mundo`}</a>
</nav>
</main>
<div class="cartel" aria-hidden="true"><p class="c-anio">${anio(c)}</p><p class="c-t" style="--t:${letraCartel(c)}mm">${esc(c.t)}</p><p class="c-corto">${esc(c.corto)}</p>${c.cifra ? `<p class="c-cifra"><b>${esc(c.cifra[0])}</b> ${esc(c.cifra[1])}</p>` : ''}<p class="c-dij"><b>Dijeron:</b> ${esc(c.dijeron)}</p><div class="c-pie">${qr(`${BASE}casos/${c.id}/`)}<p><b>No se olvida</b><br>Escanea para leer qué pasó, cómo quedó y las fuentes.</p></div></div>
${pie('../../')}
${guiones('../../')}
</body>
</html>`);
  });
}

/* ---------- páginas nuevas ---------- */
function pagina(k, { titulo, desc, h1, bajada, cuerpo, extra = '', ld, fijo, img }) {
  escribe(`${k}/index.html`, `${cabeza({ titulo: titulo + ' | No se olvida', desc, url: k + '/', img: img || 'portada', raiz: '../', ld: ld || { '@context': 'https://schema.org', '@type': 'WebPage', name: titulo, url: `${BASE}${k}/`, inLanguage: 'es-MX', isPartOf: { '@type': 'WebSite', name: 'No se olvida', url: BASE } } })}
<body class="pag-${k}">
${filtros}
${menu('../', k)}
<main id="contenido">
<div class="lema p-anil"><div class="caja"><h1 class="lema-t">${h1}</h1></div></div>
<div class="franja p-anil"><div class="caja"><p class="sola">${bajada}</p></div></div>
${cuerpo}
</main>
${fijo ? '<button type="button" class="boton amarillo salir-fijo js-solo" data-salir>Salir rápido</button>' : ''}
${pie('../')}
${guiones('../', extra)}
</body>
</html>`);
}
const liga = (id, q = '') => `<a href="../casos/${id}/${q}">${esc(porId[id].t)}</a>`;

pagina('rutas', {
  titulo: 'Rutas para leer', desc: 'Siete casos en cinco minutos, y rutas por dinero, mujeres, prensa, voto y tierra.', h1: 'Escoge un camino', bajada: 'Cada ruta es una fila de casos en orden. Al terminar uno, la página te lleva al siguiente.',
  cuerpo: RUTAS.map((r) => `<section class="ruta-s caja" id="${r.id}"><div><h2>${r.t}</h2><p class="bajada">${r.p}</p><p><a class="boton" href="../casos/${r.c[0]}/?ruta=${r.id}">Empezar</a></p></div><ol>${r.c.map((id) => `<li data-leido="${id}"><span>${anio(porId[id])}</span>${liga(id, `?ruta=${r.id}`)}</li>`).join('')}</ol></section>`).join('\n'),
});

/* ---------- el documental ---------- */
const DOC = JSON.parse(fs.readFileSync(path.join(AQUI, 'documental/tiempos.json'), 'utf8'));
const DOC_MB = (f) => { const q = path.join(RAIZ, 'documental', f); return fs.existsSync(q) ? Math.round(fs.statSync(q).size / 1e6) : 0; };
const reloj = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const QUIEN = { O: 'Versión oficial' };
const D1 = 'La cal es delgada', D2 = `El documental de No se olvida: ${Math.round(DOC.dur / 60)} minutos con más de cincuenta casos de abuso de poder en México, de Porfirio Díaz a hoy. Con voces, subtítulos y transcripción completa.`;
pagina('documental', {
  titulo: 'El documental', desc: D2, h1: 'El documental', img: 'documental',
  bajada: 'Una hora. Más de cincuenta casos. Todos los partidos. Ponte audífonos.',
  extra: `<script src="../js/documental.js?v=${V}" defer></script>\n`,
  ld: { '@context': 'https://schema.org', '@type': 'VideoObject', name: 'No se olvida, el documental', description: D2, thumbnailUrl: [`${BASE}documental/portada.jpg`], uploadDate: `${FECHA}T12:00:00-06:00`, duration: `PT${Math.round(DOC.dur / 60)}M`, contentUrl: `${BASE}documental/no-se-olvida.mp4`, url: `${BASE}documental/`, inLanguage: 'es-MX', isFamilyFriendly: true, isAccessibleForFree: true, hasPart: DOC.caps.map((c, i) => ({ '@type': 'Clip', name: c.t, startOffset: Math.floor(c.t0), endOffset: Math.floor(DOC.caps[i + 1]?.t0 ?? DOC.dur), url: `${BASE}documental/#t=${Math.floor(c.t0)}` })) },
  cuerpo: `<section class="cine" aria-label="Video">
<video controls playsinline preload="metadata" poster="portada.jpg" width="1920" height="1080" data-dur="${DOC.dur}">
<source src="no-se-olvida.mp4" type="video/mp4">
<track kind="subtitles" src="subtitulos.vtt" srclang="es-MX" label="Español" default>
<track kind="chapters" src="capitulos.vtt" srclang="es-MX" label="Capítulos">
<p>Tu navegador no reproduce el video aquí. <a href="no-se-olvida.mp4">Ábrelo o descárgalo</a>.</p>
</video>
<div class="caja cine-acc">
<button type="button" class="boton amarillo cine-sigue" hidden>Seguir</button>
<button type="button" class="boton borde js-solo cine-minuto">Compartir este minuto</button>
<a class="boton borde" href="no-se-olvida.mp4" download="No se olvida, el documental.mp4">Descargar (${DOC_MB('no-se-olvida.mp4')} MB)</a>
<p class="cine-dice" role="status"></p>
</div>
</section>
<section class="caja caps-s" id="capitulos"><h2>Los ${DOC.caps.length} capítulos</h2>
<ol class="caps">${DOC.caps.map((c) => `<li><a href="no-se-olvida.mp4#t=${Math.floor(c.t0)}" data-t="${c.t0}"><b>${esc(c.t)}</b><span>${reloj(c.t0)}</span></a></li>`).join('')}</ol></section>
<section class="avance p-anil" id="avance"><div class="caja avance-in"><div><h2>Para mandarlo</h2>
<p class="bajada">¿No tienen una hora? Mándales el avance. Dura menos de un minuto y pesa ${DOC_MB('avance.mp4')} MB: cabe en WhatsApp.</p>
<p class="acciones"><a class="boton amarillo" href="avance.mp4" download="No se olvida, avance.mp4">Descargar el avance</a></p></div>
<video controls playsinline preload="none" poster="avance.jpg" width="1920" height="1080" aria-label="Avance del documental"><source src="avance.mp4" type="video/mp4"><track kind="subtitles" src="avance.vtt" srclang="es-MX" label="Español" default></video></div></section>
<section class="caja doc-hecho" id="hecho"><h2>Cómo está hecho</h2><div class="intro-dos">
<div><h3>Las voces son sintéticas</h3><p>Las generó una computadora. Nadie prestó la suya y ninguna imita a una persona real.</p>
<h3>La versión oficial es un resumen</h3><p>Lo que suena con filtro de radio resume lo que dijo la autoridad en cada caso. No es una grabación ni una cita textual. Las palabras y las fuentes están en la página de cada caso.</p></div>
<div><h3>Todo está dibujado</h3><p>No hay fotografías, ni víctimas retratadas, ni escenas reales. Tampoco cuerpos. Hay siluetas, velas y bardas. La música y los sonidos también se hicieron para esto.</p>
<h3>Úsalo</h3><p>Proyéctalo en tu salón, en la plaza o en tu casa. Es libre y no hay que pedir permiso. Dura una clase larga; por capítulos cabe en varias.</p></div></div>
<p class="bajada">El documental habla de hechos duros: matanzas, tortura, desaparición y violencia contra mujeres y niños. No enseña nada de eso, pero lo cuenta.</p></section>
<section class="caja guion-s" id="guion"><h2>Todo lo que se dice</h2><p class="bajada">La transcripción completa, por si prefieres leer o no puedes oír.</p>
${DOC.caps.map((c) => `<details><summary><h3>${esc(c.t)}</h3><span>${reloj(c.t0)}</span></summary><div class="guion">${c.l.reduce((a, [q, t]) => { const u = a[a.length - 1]; if (u && u[0] === q && q !== 'O' && u[1].length < 420) u[1] += ' ' + t; else a.push([q, t]); return a; }, []).map(([q, t]) => q === 'O' ? `<p class="g-of"><b>${QUIEN.O}:</b> ${esc(t)}</p>` : `<p>${esc(t)}</p>`).join('')}</div></details>`).join('\n')}</section>`,
});

pagina('juego', {
  titulo: '¿Quién lo dijo?', desc: 'Lee la excusa y adivina qué gobierno la dio. Es más difícil de lo que crees.', h1: '¿Quién lo dijo?', bajada: 'Lee la versión oficial y adivina de qué gobierno es. Son resúmenes de lo que dijo la autoridad, no citas textuales.',
  cuerpo: `<section class="juego caja js-solo" aria-live="polite"></section>
<section class="juego-lista caja"><h2>Las ${JUEGO.length} respuestas</h2>${JUEGO.map((j) => `<details><summary><h3>${esc(j.q)}</h3></summary><p>${esc(eraDe[j.o[0]].quien)}. ${liga(j.c)}, ${anio(porId[j.c])}.</p></details>`).join('')}</section>`,
});

pagina('herramientas', {
  titulo: 'Herramientas', desc: 'Pide información al gobierno, sigue los pasos de las primeras horas de una desaparición y lleva tus derechos en la cartera.', h1: 'Para usarse', bajada: 'Nada de lo que escribas aquí sale de tu teléfono.', fijo: true,
  cuerpo: `<section class="herr caja" id="horas"><h2>Las primeras horas</h2>
<p class="bajada">Si alguien no aparece, empieza ya. No esperes 72 horas.</p>
<p class="acciones"><a class="boton" href="tel:+528000287783">Llamar al 800 028 77 83</a><a class="boton claro" href="https://wa.me/525513099024">WhatsApp de búsqueda</a></p>
<ol class="lista-horas">${PRIMERAS_HORAS.map(([t, p], i) => `<li><label><input type="checkbox" data-hora="${i}"><span><b>${t}</b> ${p}</span></label></li>`).join('')}</ol>
<p class="acciones js-solo"><button type="button" class="boton claro" data-imprimir="horas">Imprimir la lista</button><button type="button" class="boton claro" data-borrar-horas>Borrar mis marcas</button></p>
<p class="f">Con base en las recomendaciones del ${enlace(['Comité Internacional de la Cruz Roja', 'https://www.icrc.org/es/document/mexico-recomendaciones-para-familiares-de-personas-desaparecidas'])}. Esto orienta; no sustituye a un abogado ni a un colectivo.</p></section>
<section class="herr caja" id="solicitud"><h2>Pide la información</h2>
<p class="bajada">Llena cuatro datos y la solicitud se escribe sola. Luego la pegas en la ${enlace(['Plataforma Nacional de Transparencia', 'https://www.plataformadetransparencia.org.mx/'])}. Es gratis y no tienes que decir para qué.</p>
<form class="sol js-solo">
<label>¿Qué quieres ver?<select name="que"><option value="contratos">Contratos y facturas</option><option value="obra">Una obra pública</option><option value="sueldos">Sueldos y viáticos</option><option value="publicidad">Gasto en publicidad oficial</option><option value="quejas">Quejas y sanciones a policías</option></select></label>
<label>¿De qué oficina?<input name="oficina" type="text" placeholder="Ayuntamiento, secretaría, hospital"></label>
<label>¿Sobre qué, en concreto?<input name="tema" type="text" placeholder="La pavimentación de mi calle"></label>
<label>¿De qué años?<input name="anos" type="text" placeholder="2024 y 2025"></label>
</form>
<pre class="papel sol-texto" tabindex="0">Solicito, en versión electrónica, copia de los contratos, convenios modificatorios, facturas y comprobantes de pago relacionados con [asunto], celebrados por [oficina] en [años].</pre>
<p class="acciones js-solo"><button type="button" class="boton" data-copiar=".sol-texto">Copiar la solicitud</button></p>
<p>Si te lo niegan o contestan otra cosa, puedes presentar una queja llamada recurso de revisión en la misma plataforma. Guarda siempre la respuesta.</p></section>
<section class="herr caja" id="derechos"><h2>Tus derechos, en la cartera</h2>
<p class="bajada">Si te detienen, no discutas ni corras. Di esto con calma, o enseña la tarjeta.</p>
<div class="tarjeta-d"><h3>Si me detienen</h3><ol>${DERECHOS.map((d) => `<li>${d}</li>`).join('')}</ol><p>Avisar a: ______________________ Tel: ______________</p></div>
<p class="acciones js-solo"><button type="button" class="boton" data-imprimir="derechos">Imprimir la tarjeta</button></p>
<p class="f">Constitución, artículos 16 y 20. El plazo de 48 horas se duplica solo en delincuencia organizada. ${enlace(['Ley del Registro de Detenciones', 'https://www.gob.mx/cms/uploads/attachment/file/465551/Ley_Nacional_del_Registro_de_Detenciones.pdf'])}.</p></section>
<section class="herr caja" id="sin-senal"><h2>Llévatelo sin señal</h2>
<p class="bajada">Guarda todo el sitio en este aparato y léelo sin internet. Pesa alrededor de 2 MB.</p>
<p class="acciones js-solo"><button type="button" class="boton" data-guardar>Guardar el sitio completo</button><button type="button" class="boton claro" data-olvidar>Borrar lo guardado</button></p><p class="guardado" role="status"></p></section>`,
});

pagina('escuela', {
  titulo: 'Para la escuela', desc: 'Una clase de 50 minutos sobre memoria y abuso de poder en México, con hoja de trabajo para imprimir.', h1: 'Una clase de 50 minutos', bajada: 'Para secundaria y preparatoria. No hace falta preparar nada: con un teléfono por equipo alcanza.',
  cuerpo: `<section class="caja clase"><h2>El plan</h2><ol>${CLASE.map(([m, t, p]) => `<li><b>${m}</b><div><h3>${t}</h3><p>${p}</p></div></li>`).join('')}</ol>
<div class="ojo"><h3>Antes de empezar</h3><p>Hay casos con tortura, violencia sexual y muerte de niños. No hay imágenes, pero léelos antes y escoge según el grupo. Puede haber alguien en el salón con una persona desaparecida en su familia: nadie está obligado a participar.</p></div>
<h2>Casos para repartir</h2><p class="bajada">Uno por equipo. Se cuentan en dos minutos y dejan mucho de qué hablar.</p><ul class="lista-casos">${['torreon', 'excelsior', 'sismo-85', 'caida-del-sistema', 'rio-sonora', 'casa-blanca', 'pegasus', 'inai'].map((id) => `<li><span>${anio(porId[id])}</span>${liga(id)}</li>`).join('')}</ul></section>
<section class="caja hoja-t" id="hoja"><h2>Hoja de trabajo</h2><p class="nombres-hoja">Equipo: ____________________ Fecha: ____________</p><ol>${HOJA.map((q) => `<li>${q}<i></i></li>`).join('')}</ol><p class="acciones js-solo"><button type="button" class="boton" data-imprimir="hoja">Imprimir la hoja</button><a class="boton claro" href="../contacto/?tipo=escuela">Escríbenos de tu escuela</a></p></section>`,
});

const METODO = `<section class="metodo caja" id="metodo" aria-labelledby="t9">
<h2 id="t9">Las reglas</h2>
<div class="metodo-l">
<div><h3>Qué entra</h3><p>Casos en los que el Estado mexicano mató, robó, espió, mintió o dejó morir, y también los que permitió. No están todos. Ningún sitio podría.</p></div>
<div><h3>Quién es culpable</h3><p>Solo quien tiene sentencia. A los demás les decimos acusados, y anotamos si lo niegan. Estar en esta página no prueba un delito.</p></div>
<div><h3>Las cifras</h3><p>Cuando las fuentes no coinciden damos el rango y decimos de quién es cada número. En muchos casos no hay cuenta final porque alguien se encargó de que no la hubiera.</p></div>
<div><h3>Lo que dijeron</h3><p>Entre comillas van palabras textuales. Lo demás es un resumen de la versión oficial.</p></div>
<div><h3>Las fuentes</h3><p>Sentencias, recomendaciones de la CNDH, informes de la ONU, archivos y prensa. Wikipedia aparece como punto de partida, nunca como la última palabra.</p></div>
<div><h3>Los errores</h3><p>Se armó con ayuda de inteligencia artificial y seguro hay algo que corregir. Revisa las fuentes y, si algo está mal, <a href="../contacto/?tipo=correccion">dilo aquí</a>.</p></div>
</div>
</section>`;
const mas = (t, id, dentro) => `<section class="caja acerca-s" id="${id}"><h2>${t}</h2>${dentro}</section>`;
pagina('acerca', {
  titulo: 'Cómo se hizo', desc: 'Reglas, preguntas incómodas, glosario, casos abiertos, datos libres y bitácora de cambios.', h1: 'Con las cartas en la mesa', bajada: 'Cómo se hizo, con qué reglas y qué falta.',
  ld: { '@context': 'https://schema.org', '@type': 'FAQPage', url: BASE + 'acerca/', inLanguage: 'es-MX', mainEntity: PREGUNTAS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  cuerpo: `METODO
${mas('Preguntas incómodas', 'preguntas', PREGUNTAS.map(([q, a], i) => `<details${i ? '' : ' open'}><summary><h3>${q}</h3></summary><p>${a}</p></details>`).join(''))}
${mas('Siguen abiertos', 'abiertos', `<p class="bajada">Estos casos todavía se mueven. Olvidarlos ahora es regalarles el final.</p><ul class="abiertos">${CASOS.filter((c) => c.estado === 'proceso').map((c) => `<li><h3>${liga(c.id)}</h3><p>${esc(c.quedo)}</p></li>`).join('')}</ul>`)}
${mas('Palabras de abogado, en español', 'glosario', `<dl>${GLOSARIO.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`)}
${mas('Datos libres', 'datos', `<p class="bajada">Los ${CASOS.length + MUNDO.length} casos con fechas, lugares, estado y fuentes. Úsalos, corrígelos, haz algo mejor.</p><p class="acciones"><a class="boton" href="../datos/casos.json" download>Descargar JSON</a><a class="boton" href="../datos/casos.csv" download>Descargar CSV</a><a class="boton claro" href="../canal.xml">Canal de novedades (Atom)</a></p>`)}
${mas('Bitácora', 'bitacora', `<ul class="abiertos">${BITACORA.map((b) => `<li><h3>${b.t}</h3><p>${b.f}. ${b.p}</p></li>`).join('')}</ul>`)}`.replace('METODO', () => METODO),
});

const T = correo.TIPOS;
pagina('contacto', {
  titulo: 'Escríbenos', desc: 'Dudas, correcciones, casos que faltan o material para tu escuela. El mensaje ya está medio escrito.', h1: 'Escríbenos', bajada: `Dudas, errores, casos que faltan. Llega a ${CORREO}`,
  extra: `<script src="../js/correo.js?v=${V}" defer></script>\n`,
  cuerpo: `<section class="caja contacto">
<div class="ojo"><h3>Antes de escribir</h3><p>El correo no es anónimo: lleva tu dirección. No mandes nombres de testigos, ubicaciones ni nada que ponga en riesgo a alguien. Si es una emergencia, marca al <a href="tel:911">911</a>. Si buscas a una persona, al <a href="tel:+528000287783">800 028 77 83</a>.</p></div>
<div class="contacto-l js-solo">
<form class="carta"><fieldset><legend>¿De qué se trata?</legend>${Object.entries(T).map(([k, x], i) => `<label class="op"><input type="radio" name="tipo" value="${k}"${i ? '' : ' checked'}><span>${x.t}</span></label>`).join('')}</fieldset>
<label class="c-caso">Caso (opcional)<select name="caso"><option value="">Ninguno en particular</option>${[...CASOS, ...MUNDO].map((c) => `<option value="${c.id}">${anio(c)}, ${esc(c.t)}</option>`).join('')}</select></label>
<label>Tu nombre (opcional)<input name="nombre" type="text" autocomplete="off"></label>
<div class="campos"></div></form>
<div class="previa"><h2>Así va a llegar</h2><pre class="papel carta-texto" tabindex="0"></pre>
<p class="acciones"><a class="boton" data-correo href="mailto:${CORREO}">Abrir en mi correo</a><a class="boton claro" data-gmail href="https://mail.google.com/" rel="noopener">Abrir en Gmail</a><button type="button" class="boton claro" data-copiar=".carta-texto">Copiar el mensaje</button></p>
<p class="f">Nada se envía desde esta página: tú le das enviar en tu correo. Si llega cortado, usa «Copiar el mensaje» y pégalo.</p></div>
</div>
<noscript><p class="bajada">Escoge y se abre tu correo con el mensaje armado:</p><ul class="lista-casos">${Object.keys(T).map((k) => `<li><a href="${esc(correo.mailto(correo.arma({ tipo: k })))}">${T[k].t}</a></li>`).join('')}</ul></noscript>
</section>`,
});

/* ---------- datos, canal, manifiesto, llms, sin conexión ---------- */
const plana = (c) => ({ id: c.id, region: c.era ? 'México' : 'Mundo', anio: +anio(c), fecha: c.cuando, titulo: c.t, lugar: c.lugar, estados: (DONDE[c.id] || []).map((k) => nombreEdo[k]), gobierno: c.era ? eraDe[c.era].quien : null, temas: (c.temas || []).map((t) => TEMAS[t]), justicia: ESTADOS[c.estado], cifra: c.cifra ? c.cifra.join(' ') : null, resumen: c.corto, version_oficial: c.dijeron, hechos: c.que.join('\n\n'), situacion: c.quedo, fuentes: c.fuentes.map((f) => f[1]), url: `${BASE}casos/${c.id}/` });
const todos = [...CASOS, ...MUNDO].map(plana);
escribe('datos/casos.json', JSON.stringify({ nombre: 'No se olvida', url: BASE, corte: FECHA, licencia: 'Uso libre citando la página', casos: todos }, null, 1));
const cel = (v) => `"${String(Array.isArray(v) ? v.join(' | ') : v ?? '').replace(/"/g, '""').replace(/\n+/g, ' ')}"`;
fs.writeFileSync(path.join(RAIZ, 'datos/casos.csv'), '\ufeff' + [Object.keys(todos[0]).join(','), ...todos.map((c) => Object.values(c).map(cel).join(','))].join('\r\n') + '\r\n');
escribe('js/datos.js', `/* Generado por _tools/genera.mjs */\nwindow.NSO=${JSON.stringify({ base: BASE, casos: Object.fromEntries([...CASOS, ...MUNDO].map((c) => [c.id, [c.t, +anio(c), c.era ? 1 : 0, DIA[c.id] || '']])), eras: ERAS.map((e) => [e.id, e.quien, +e.anos.slice(0, 4)]), rutas: RUTAS.map((r) => [r.id, r.t, r.c]), juego: JUEGO.map((j) => [j.q, j.c, j.o]) })};\n`);
escribe('canal.xml', `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="es-MX"><title>No se olvida</title><subtitle>Casos nuevos y correcciones</subtitle><link href="${BASE}"/><link rel="self" href="${BASE}canal.xml"/><id>${BASE}</id><updated>${FECHA}T12:00:00-06:00</updated><author><name>No se olvida</name></author>
${BITACORA.map((b, i) => `<entry><title>${esc(b.t)}</title><link href="${BASE}acerca/#bitacora"/><id>${BASE}acerca/#${b.f}-${BITACORA.length - i}</id><updated>${b.f}T${String(12 - i).padStart(2, '0')}:00:00-06:00</updated><summary>${esc(b.p)}</summary></entry>`).join('\n')}
</feed>`);
escribe('manifest.webmanifest', JSON.stringify({ name: 'No se olvida', short_name: 'No se olvida', lang: 'es-MX', start_url: './', scope: './', display: 'standalone', background_color: '#12163a', theme_color: '#1d2c8f', icons: [192, 512].map((x) => ({ src: `img/icono-${x}.png`, sizes: `${x}x${x}`, type: 'image/png', purpose: 'any maskable' })) }, null, 1));
escribe('llms.txt', `# No se olvida\n\n> Línea del tiempo de abusos de poder en México (${CASOS.length} casos) y el mundo (${MUNDO.length}). Cada caso separa la versión oficial de los hechos documentados, dice cómo quedó y cita fuentes. «Condenado» se usa solo con sentencia; las cifras en disputa llevan rango.\n\n- [Datos completos en JSON](${BASE}datos/casos.json)\n- [Datos en CSV](${BASE}datos/casos.csv)\n- [Documental de 60 minutos, con transcripción](${BASE}documental/)\n- [Reglas y método](${BASE}acerca/)\n\n## Casos de México\n\n${CASOS.map((c) => `- [${c.t} (${anio(c)})](${BASE}casos/${c.id}/): ${c.corto}`).join('\n')}\n\n## Casos del mundo\n\n${MUNDO.map((c) => `- [${c.t} (${anio(c)})](${BASE}casos/${c.id}/): ${c.corto}`).join('\n')}\n`);
const estaticos = ['', ...PAGINAS.map(([k]) => k + '/')];
escribe('sw.js', `/* Generado por _tools/genera.mjs. Solo se instala si la persona pide guardar el sitio. */
const VERSION = 'nso-${V}';
const BASICO = ${JSON.stringify([...estaticos.map((u) => './' + u), `css/estilos.css?v=${V}`, `js/datos.js?v=${V}`, `js/app.js?v=${V}`, `js/extra.js?v=${V}`, `js/correo.js?v=${V}`, 'fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2', 'fonts/sofia-sans-latin-wght-normal.woff2', 'img/icono.svg'])};
const CASOS = ${JSON.stringify([...CASOS, ...MUNDO].map((c) => `casos/${c.id}/`))};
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
  if (/\\.mp4$/.test(u.pathname)) return; // el video se pide por partes: eso lo resuelve el navegador
  if (pagina) {
    // primero la red, para no enseñar un caso viejo; si no hay, lo guardado
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(VERSION).then((c) => c.put(u.origin + u.pathname, k)); } return r; })
      .catch(async () => (await caches.match(u.origin + u.pathname, { ignoreSearch: true })) || (await caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
`);

/* ---------- mapa del sitio (fragmento para el sitemap.xml de la raíz) ---------- */
const urls = ['', ...PAGINAS.map(([k]) => k + '/'), ...[...CASOS, ...MUNDO].map((c) => `casos/${c.id}/`)];
const frag = urls.map((u, i) => `  <url><loc>${BASE}${u}</loc><lastmod>${FECHA}</lastmod><changefreq>monthly</changefreq><priority>${i === 0 ? '0.9' : i <= PAGINAS.length ? '0.8' : '0.6'}</priority></url>`).join('\n');
fs.writeFileSync(path.join(RAIZ, '_tools', 'sitemap-fragmento.xml'), frag + '\n');
console.log(`Listo: ${CASOS.length} casos de México, ${MUNDO.length} del mundo, ${urls.length} páginas.`);
