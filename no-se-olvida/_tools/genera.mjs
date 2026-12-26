// Escribe todo el HTML del sitio a partir de _tools/datos/.
// Uso: node no-se-olvida/_tools/genera.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ERAS, CASOS } from './datos/mexico.mjs';
import { MUNDO, INSPIRAN } from './datos/mundo.mjs';
import { TEMAS, ESTADOS, MANUAL, LUCHAS, HACER } from './datos/secciones.mjs';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://lukoffmon.github.io/WebDesignLKM/no-se-olvida/';
const CORREGIR = 'https://github.com/LukOffMon/WebDesignLKM/issues/new?title=' + encodeURIComponent('Corrección en No se olvida: ');
const FECHA = '2026-12-26';
const FECHA_TXT = '26 de diciembre de 2026';
const V = Date.now().toString(36);

const esc = (s) => s.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n) => n.toLocaleString('es-MX').replace(/\s/g, ',');
const porId = Object.fromEntries([...CASOS, ...MUNDO].map((c) => [c.id, c]));
const eraDe = Object.fromEntries(ERAS.map((e) => [e.id, e]));
const anio = (c) => c.f.slice(0, 4);
const plano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/<[^>]+>/g, '');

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
<link rel="preload" href="${raiz}fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${raiz}css/estilos.css?v=${V}">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>`;
}

const filtros = `<svg class="oculto" aria-hidden="true" width="0" height="0"><filter id="brocha" x="-2%" y="-4%" width="104%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".035 .09" numOctaves="3" seed="4" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="6"/></filter><filter id="brocha-chica" x="-2%" y="-4%" width="104%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".05 .12" numOctaves="2" seed="4" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="3"/></filter></svg>`;

const menu = (raiz, aqui) => `<a class="salto" href="#contenido">Saltar al contenido</a>
<header class="menu">
<a class="marca" href="${raiz || './'}">No se olvida</a>
<nav aria-label="Principal">
<a href="${raiz}#linea">Casos</a>
<a class="solo-ancho" href="${raiz}#manual">El manual</a>
<a href="${raiz}#hacer">Qué hacer</a>
<a href="${raiz}mundo/"${aqui === 'mundo' ? ' aria-current="page"' : ''}>El mundo</a>
</nav>
</header>`;

const pie = (raiz) => `<footer class="pie">
<div class="caja">
<p class="pie-marca">No se olvida</p>
<div class="pie-cols">
<p>Un sitio independiente, sin partido, sin anuncios y sin dinero de nadie. No usa cookies, no cuenta visitas y no guarda quién eres. Lo que marcas se queda en tu teléfono.</p>
<p>¿Viste un error, falta una fuente o cambió un caso? <a href="${CORREGIR}" rel="noopener">Pide la corrección aquí</a>. Es una página pública de GitHub: no pongas datos que te comprometan.</p>
<p><a href="${raiz}#metodo">Cómo se hizo y con qué reglas</a><br><a href="${raiz}mundo/">Casos del mundo</a><br>Revisado el ${FECHA_TXT}</p>
</div>
</div>
</footer>
<div class="aviso" role="status" aria-live="polite"></div>`;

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
<div class="acciones">
<button type="button" class="boton marcar" data-id="${c.id}" aria-pressed="false">No me lo habían contado</button>
<button type="button" class="boton claro compartir" data-t="${esc(c.t)}" data-u="${BASE}casos/${c.id}/">Compartir</button>
${pagina ? '' : `<a class="boton claro" href="${raiz}casos/${c.id}/">Página del caso</a>`}
</div>
${fuentes(c)}
</div>`;
}

function caso(c, raiz) {
  const buscar = plano([c.t, c.lugar, c.cuando, c.corto, c.que.join(' '), c.quedo, c.dijeron, c.era ? eraDe[c.era].quien : ''].join(' '));
  return `<details class="caso" id="${c.id}" data-temas="${(c.temas || []).join(' ')}" data-buscar="${esc(buscar)}">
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

<section class="intro caja">
<p class="grande">Cada gobierno llega, encala la barda y escribe encima su frase. Abajo se quedan los muertos, el dinero que falta y las preguntas que nadie contestó.</p>
<div class="intro-dos">
<p>Aquí hay ${CASOS.length} casos de México, desde 1900 hasta este mes. Algunos te los sabes. Otros no te los contaron en la escuela, ni en la tele, ni en la mañanera.</p>
<p>Son del PRI, del PAN y de Morena, porque el abuso no tiene partido. Cada uno trae lo que dijeron, lo que pasó, cómo quedó y las fuentes para que no nos creas a nosotros.</p>
</div>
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
</div>
<div class="barra js-solo">
<div class="caja barra-in">
<label class="ir"><span class="oculto">Ir a un sexenio</span><select>${ERAS.map((e) => `<option value="${e.id}">${esc(e.quien)}</option>`).join('')}</select></label>
<label class="busca"><span class="oculto">Buscar</span><input type="search" placeholder="Busca tu estado, un nombre, un año" autocomplete="off" enterkeyhint="search"></label>
<label class="tema"><span class="oculto">Filtrar por tema</span><select><option value="">Todos los temas</option>${Object.entries(TEMAS).map(([k, v]) => `<option value="${k}">${v} (${CASOS.filter((c) => c.temas.includes(k)).length})</option>`).join('')}</select></label>
<p class="cuantos" role="status">${CASOS.length} casos</p>
</div>
</div>
<p class="caja vacio" hidden>No hay casos con esa búsqueda. Prueba con el nombre del estado o quita el tema. Que no esté aquí no significa que no pasó: <a href="${CORREGIR}" rel="noopener">propón un caso</a>.</p>
${ERAS.map((e) => `<section class="era p-${e.partido}" id="era-${e.id}" data-era="${e.id}" aria-label="${esc(e.quien)}">
<div class="lema"><div class="caja"><p class="lema-t">${esc(e.lema)}</p></div></div>
<div class="franja"><div class="caja"><p class="quien">${esc(e.quien)} <span>${esc(e.anos)}</span></p><p>${esc(e.nota)}</p></div></div>
<div class="caja casos">
${CASOS.filter((c) => c.era === e.id).map((c) => caso(c, '')).join('\n')}
</div>
</section>`).join('\n')}
<div class="lema blanca"><div class="caja"><p>Este pedazo de barda está recién encalado. Lo que se escriba aquí también depende de ti.</p></div></div>
</section>

<section class="manual" id="manual" aria-labelledby="t3">
<div class="caja">
<h2 id="t3">El manual</h2>
<p class="bajada">Cambian los partidos y las caras. Las maniobras son las mismas diez. Cuando las conoces, las reconoces en el noticiero de esta noche.</p>
<div class="maniobras">
${MANUAL.map((m) => `<div class="maniobra"><h3>${m.t}</h3><div><p>${m.p}</p><ul>${m.c.map((id) => `<li><a href="#${id}">${esc(CORTOS[id] || porId[id].t)}, ${anio(porId[id])}</a></li>`).join('')}</ul></div></div>`).join('\n')}
</div>
</div>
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
<p class="bajada">Indignarse dura un día. Esto dura más.</p>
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

<section class="metodo caja" id="metodo" aria-labelledby="t9">
<h2 id="t9">Cómo se hizo</h2>
<div class="metodo-l">
<div><h3>Qué entra</h3><p>Casos en los que el Estado mexicano mató, robó, espió, mintió o dejó morir, y también los que permitió. No están todos. Ningún sitio podría.</p></div>
<div><h3>Quién es culpable</h3><p>Solo quien tiene sentencia. A los demás les decimos acusados, y anotamos si lo niegan. Estar en esta página no prueba un delito.</p></div>
<div><h3>Las cifras</h3><p>Cuando las fuentes no coinciden damos el rango y decimos de quién es cada número. En muchos casos no hay cuenta final porque alguien se encargó de que no la hubiera.</p></div>
<div><h3>Lo que dijeron</h3><p>Entre comillas van palabras textuales. Lo demás es un resumen de la versión oficial.</p></div>
<div><h3>Las fuentes</h3><p>Sentencias, recomendaciones de la CNDH, informes de la ONU, archivos y prensa. Wikipedia aparece como punto de partida, nunca como la última palabra.</p></div>
<div><h3>Los errores</h3><p>Se armó con ayuda de inteligencia artificial y seguro hay algo que corregir. Revisa las fuentes y, si algo está mal, <a href="${CORREGIR}" rel="noopener">dilo aquí</a>.</p></div>
</div>
</section>
</main>
${pie('')}
<script src="js/app.js?v=${V}" defer></script>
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
<script src="../js/app.js?v=${V}" defer></script>
</body>
</html>`);

/* ---------- una página por caso ---------- */

fs.rmSync(path.join(RAIZ, 'casos'), { recursive: true, force: true });
for (const lista of [CASOS, MUNDO]) {
  lista.forEach((c, i) => {
    const e = c.era ? eraDe[c.era] : { partido: 'anil', lema: null, quien: 'El mundo', anos: '' };
    const antes = lista[i - 1], sig = lista[i + 1];
    const volver = c.era ? `../../#${c.id}` : `../../mundo/#${c.id}`;
    escribe(`casos/${c.id}/index.html`, `${cabeza({
      titulo: `${c.t.replace(/[«»]/g, '')} (${anio(c)}) | No se olvida`, desc: c.corto, url: `casos/${c.id}/`, img: c.id, raiz: '../../', tipo: 'article',
      ld: { '@context': 'https://schema.org', '@type': 'Article', headline: c.t, description: c.corto, inLanguage: 'es-MX', datePublished: FECHA, dateModified: FECHA, image: `${BASE}img/og/${c.id}.jpg`, mainEntityOfPage: `${BASE}casos/${c.id}/`, about: { '@type': 'Event', name: c.t, startDate: c.f.replace(/[a-z]/g, ''), location: { '@type': 'Place', name: c.lugar } }, author: { '@type': 'Organization', name: 'No se olvida', url: BASE }, publisher: { '@type': 'Organization', name: 'No se olvida', url: BASE }, citation: c.fuentes.map((f) => f[1]) },
    })}
<body>
${filtros}
${menu('../../', '')}
<main id="contenido">
<article class="hoja p-${e.partido}">
<div class="lema"><div class="caja"><p class="anio">${anio(c)}</p><h1>${esc(c.t)}</h1></div></div>
<div class="franja"><div class="caja"><p class="quien">${esc(c.lugar)} <span>${esc(c.cuando)}</span></p>${c.era ? `<p>${esc(e.quien)}. Su lema: «${esc(e.lema)}».</p>` : ''}</div></div>
<div class="caja hoja-in">
<div class="hoja-cab"><p class="grande">${esc(c.corto)}</p>${cifra(c)}<p class="estado e-${c.estado}">${ESTADOS[c.estado]}</p></div>
${expediente(c, '../../', true)}
</div>
</article>
<nav class="sigue caja" aria-label="Más casos">
${antes ? `<a href="../${antes.id}/"><span>Antes, ${anio(antes)}</span>${esc(antes.t)}</a>` : ''}
${sig ? `<a href="../${sig.id}/"><span>Después, ${anio(sig)}</span>${esc(sig.t)}</a>` : ''}
<a class="toda" href="${volver}"><span>Todos los casos</span>${c.era ? `Ver los ${CASOS.length} de México` : `Ver los ${MUNDO.length} del mundo`}</a>
</nav>
</main>
${pie('../../')}
<script src="../../js/app.js?v=${V}" defer></script>
</body>
</html>`);
  });
}

/* ---------- mapa del sitio (fragmento para el sitemap.xml de la raíz) ---------- */
const urls = ['', 'mundo/', ...[...CASOS, ...MUNDO].map((c) => `casos/${c.id}/`)];
const frag = urls.map((u, i) => `  <url><loc>${BASE}${u}</loc><lastmod>${FECHA}</lastmod><changefreq>monthly</changefreq><priority>${i === 0 ? '0.9' : i === 1 ? '0.8' : '0.6'}</priority></url>`).join('\n');
fs.writeFileSync(path.join(RAIZ, '_tools', 'sitemap-fragmento.xml'), frag + '\n');
console.log(`Listo: ${CASOS.length} casos de México, ${MUNDO.length} del mundo, ${urls.length} páginas.`);
