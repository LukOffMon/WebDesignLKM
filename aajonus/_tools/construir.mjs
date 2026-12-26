// node aajonus/_tools/construir.mjs → páginas, js/recetas.json, sw.js, manifest y bloque del sitemap
import { writeFileSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as D from './datos.mjs';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const { BASE, FUENTES } = D;
const errores = [];
const pelar = (s) => s.replace(/<[^>]+>/g, '');
const attr = (s) => pelar(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// 'rec:146' → «The Recipe…, p. 146»; varias páginas del mismo libro se juntan
const cita1 = (f, r) => { const [k, p] = f.split(':'); if (!FUENTES[k]) errores.push('Fuente inexistente: ' + f); return `<a href="${r}fuentes/#${k}">${FUENTES[k]?.[0]}</a>${p ? ', p.\u00a0' + p : ''}`; };
const citas = (fs, r) => { if (!fs.length) return ''; const m = new Map(); fs.forEach((f) => { const [k, p] = f.split(':'); m.set(k, [...(m.get(k) || []), ...(p ? [p] : [])]); }); return `<small class="cita">Fuente: ${[...m].map(([k, p]) => cita1(p.length ? k + ':' + p.join(', ') : k, r)).join('; ')}</small>`; };

// ---------- recetas ----------
const CATS = []; const RECETAS = [];
for (const f of ['formulas.txt', 'recetas-1.txt', 'recetas-2.txt']) {
  let cat;
  for (const l of readFileSync(join(RAIZ, '_tools', f), 'utf8').split('\n').filter(Boolean)) {
    if (l.startsWith('# ')) { const [id, nombre, materia, rinde, intro] = l.slice(2).split('|'); CATS.push(cat = { id, nombre, materia, rinde, intro, recetas: [] }); continue; }
    const [n, min, ings, paso, fuente] = l.split('|');
    const r = { n, id: slug(n), min: +min, ings: ings.split('; ').map((x) => x.trim()), paso, fuente: fuente?.[0] === '!' ? '' : fuente, cat };
    r.adapta = fuente?.[0] === '!' ? fuente.slice(1) : cat.id === 'aves' ? 'él comía el ave cruda; aquí va cocida' : /\b(cocina (el|la)|hornea|sella el|cocido)\b/i.test(ings + ' ' + paso) ? 'él lo comía crudo; aquí va cocido' : '';
    r.modo = ['formulas', 'su-libro'].includes(cat.id) ? 'libro' : r.adapta ? 'adapta' : 'regla';
    if (!r.min || !paso) errores.push('Receta incompleta: ' + l);
    if (['formulas', 'su-libro'].includes(cat.id) && !fuente) errores.push('Fórmula sin fuente: ' + n);
    if (cat.recetas.some((x) => x.id === r.id)) errores.push('Receta repetida: ' + n);
    cat.recetas.push(r); RECETAS.push(r);
  }
}
const catDe = (id) => CATS.find((c) => c.id === id);
const BASES = RECETAS.filter((r) => ['mantequillas', 'salsas', 'aderezos'].includes(r.cat.id) || /del libro$|^Crema agria con queso$/.test(r.n)).sort((a, b) => b.n.length - a.n.length);
const REF = /^.*?(?=salsa|mantequilla de|mayonesa|pesto|mole |pipián|xnipec|nogada|chimichurri|aderezo|vinagreta|crema de limón)/i;
function base(ing, r) {
  if (!REF.test(ing)) return null;
  const t = norm(ing);
  if (t.includes('mayonesa casera')) return BASES.find((b) => b.id === 'mayonesa-de-limon');
  return BASES.find((b) => b !== r && (b.cat !== r.cat || /del libro$/.test(b.n)) && t.includes(norm(b.n))) || null;
}
function etiquetas(r, prof = 0) {
  const e = new Set();
  for (const ing of r.ings) {
    const b = prof < 3 && base(ing, r);
    if (b) etiquetas(b, prof + 1).forEach((x) => e.add(x));
    if (REF.test(ing) && !b && !/mayonesa casera/.test(ing)) errores.push(`Sin enlace: ${r.n} → ${ing}`);
    const t = norm(ing).replace(/(crema|leche|agua) de coco|crema de ajonjoli/g, 'coco');
    if (/\b(huevos?|yemas?|claras?)\b/.test(t)) e.add('huevo');
    if (/\b(leche|crema|mantequilla|queso|yogur|suero|requeson|kefir|jocoque)\b/.test(t)) e.add('lacteo');
    if (/\bnue(z|ces)\b(?! moscada)|almendra|avellana|pinon|pepita|cacahuate|girasol/.test(t)) e.add('nuez');
    if (/ajonjoli/.test(t)) e.add('ajonjoli');
    if (/\bmiel\b/.test(t)) e.add('miel');
    if (/anchoa|sardina|hueva fresca/.test(t)) e.add('pescado');
    if (/\bde res\b|cordero|venado/.test(t)) e.add('carne');
    if (/pollo|pavo|pato\b/.test(t)) e.add('ave');
    if (/camaron|ostion|callo de|pulpo/.test(t)) e.add('marisco');
  }
  if (r.cat.id === 'pescado' && !e.has('marisco')) e.add('pescado');
  return e;
}
for (const r of RECETAS) {
  r.tags = etiquetas(r);
  const t = norm(r.ings.join(' ') + r.paso), m = [], T = r.tags;
  if (T.has('carne')) m.push(/hamburguesa/i.test(r.n) ? 'Tortitas a 71 °C' : 'Pieza entera a 63 °C, con 3 minutos de reposo, y se sirve igual');
  if (T.has('ave')) m.push('Ave a 74 °C');
  if (r.cat.id === 'pescado' && T.has('pescado')) m.push('Pescado congelado antes 7 días a −20 °C; o cocido a 63 °C');
  if (T.has('huevo')) m.push('Huevo pasteurizado');
  if (T.has('lacteo')) m.push('Lácteos pasteurizados');
  if (T.has('nuez')) m.push('Lleva nueces o semillas');
  if (T.has('ajonjoli')) m.push('Lleva ajonjolí');
  if (T.has('marisco')) m.push('Marisco cocido');
  if (T.has('miel')) m.push('Miel: no a menores de 1 año');
  if (!m.length) m.push('Lava y desinfecta la verdura');
  if (['aceite-italiano'].includes(r.id)) m.push('Con ajo, siempre en frío');
  r.manejo = m.join('. ') + '.';
}
const TOTAL = RECETAS.length;
const ingHTML = (ing, r, rel) => { const b = base(ing, r); if (!b) return ing; const i = norm(ing).indexOf(norm(b.n)); const h = `${rel}${b.cat.id}/#${b.id}`; return i < 0 ? `<a href="${h}">${ing}</a>` : ing.slice(0, i) + `<a href="${h}">${ing.slice(i, i + b.n.length)}</a>` + ing.slice(i + b.n.length); };
const receta = (r) => `<article class="receta" id="${r.id}"><h2>${r.n}</h2><p class="min">${r.min} min</p>${r.modo === 'adapta' ? `<p class="modo adapta"><b>Adaptación:</b> ${r.adapta}.</p>` : r.modo === 'regla' ? '<p class="modo"><b>A su manera</b></p>' : ''}<ul>${r.ings.map((i) => `<li>${ingHTML(i, r, '../')}</li>`).join('')}</ul><p>${r.paso}.</p>${r.fuente ? citas([r.fuente], '../../') : ''}<p class="manejo"><b>Con menos riesgo.</b> ${r.manejo}</p><button type="button" class="guardar" data-id="${r.cat.id}/${r.id}" aria-label="Guardar ${attr(r.n)}" aria-pressed="false" hidden>Guardar</button></article>`;

// ---------- plantilla ----------
const paginas = [];
function pagina({ ruta = '', titulo, desc, h1, intro, materia = 'm-leche', cuerpo, ld = [], og = 'og.jpg', portada = '' }) {
  const n = ruta ? ruta.split('/').length : 0, r = n ? '../'.repeat(n) : './', url = BASE + (ruta ? ruta + '/' : ''), act = ruta.split('/')[0];
  const migas = ruta ? [{ '@type': 'BreadcrumbList', itemListElement: [['Aajonus en crudo', BASE], ...(n > 1 ? [['Recetas', BASE + 'recetas/']] : []), [h1, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] : [];
  const grafo = { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', '@id': url, url, name: titulo, description: desc, inLanguage: 'es-MX', dateModified: D.FECHA, isPartOf: { '@type': 'WebSite', name: 'Aajonus en crudo', url: BASE }, publisher: { '@type': 'Organization', name: 'LKM’r Company' } }, ...migas, ...ld] };
  const html = `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${titulo}</title>
<meta name="description" content="${attr(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#8E0E24">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Aajonus en crudo">
<meta property="og:title" content="${attr(titulo)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}img/${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Aajonus en crudo: vida, enseñanzas y ${TOTAL} recetas">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${r}img/icono-180.png">
<link rel="manifest" href="${r}manifest.webmanifest">
<link rel="preload" href="${r}fonts/caprasimo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}fonts/hanken.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}estilos.css">
<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, '\\u003c')}</script>
</head>
<body data-r="${r}">
<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="barra"><a class="marca" href="${r}">Aajonus en crudo</a><nav aria-label="Secciones"><ul>${D.NAV.map(([id, t]) => `<li><a href="${r}${id}/"${id === act ? ` aria-current="${n > 1 ? 'true' : 'page'}"` : ''}>${t}</a></li>`).join('')}</ul></nav></header>
<main id="contenido">
${portada || `<div class="charola" style="background-image:url(${r}img/${materia}.webp)"><div class="etiqueta"><h1>${h1}</h1><p>${intro}</p></div></div>`}
${cuerpo(r)}
</main>
<footer class="pie"><p><b>Esto es historia y cocina, no consejo médico.</b> Las ideas de Aajonus sobre curar enfermedades no están probadas. Contamos lo que enseñó; no lo recetamos. No dejes un tratamiento por esto.</p><p>Sitio independiente. No representa a su familia, a sus editores ni a la marca Primal Diet. Las texturas son dibujos, no fotografías.</p><p>Hecho en Aguascalientes por <a href="https://lukoffmon.github.io/LKMLPR/">LKM’r Company</a>. ¿Un dato mal? <a href="https://wa.me/524492094034?text=${encodeURIComponent('Hola, vi un dato por corregir en Aajonus en crudo: ')}">WhatsApp 449 209 4034</a></p></footer>
<script src="${r}js/app.js" defer></script>
</body>
</html>
`;
  mkdirSync(join(RAIZ, ruta), { recursive: true });
  writeFileSync(join(RAIZ, ruta, 'index.html'), html);
  paginas.push(ruta);
}
const sec = (id, h, html, cls = '') => `<section class="hoja ${cls}"${id ? ` id="${id}"` : ''}><h2>${h}</h2>${html}</section>`;
const mosaico = (r) => `<ul class="mosaico">${CATS.map((c) => `<li><a href="${r}recetas/${c.id}/" style="background-image:url(${r}img/${c.id === 'formulas' ? 'portada' : 'm-' + c.materia}.webp)"><span><b>${c.nombre}</b> ${c.recetas.length} recetas</span></a></li>`).join('')}</ul>`;
const NL = CATS.filter((c) => ['formulas', 'su-libro'].includes(c.id)).reduce((s, c) => s + c.recetas.length, 0), NR = RECETAS.filter((r) => r.modo === 'regla').length, NA = TOTAL - NL - NR, NE = D.ENSENANZAS.length;
const persona = { '@type': 'Person', '@id': BASE + '#aajonus', name: 'Aajonus Vonderplanitz', alternateName: ['John Richard Swigart', 'Aajonus Vonderplantz'], birthDate: '1947-04-17', birthPlace: 'Denver, Colorado', deathDate: '2013-08-28', deathPlace: 'Tailandia', sameAs: ['https://en.wikipedia.org/wiki/Aajonus_Vonderplanitz'] };
const signo = (g) => (g < 0 ? '−' + -g : g) + ' °C';

// ---------- portada ----------
pagina({
  titulo: `Aajonus Vonderplanitz en español: vida, dieta y ${TOTAL} recetas`,
  desc: `La filosofía de Aajonus Vonderplanitz contada desde sus libros y charlas: ${NE} enseñanzas, sus planes de comida, su vida y ${TOTAL} recetas crudas, ${NL} de ellas suyas.`,
  h1: 'Aajonus en crudo', ld: [persona],
  portada: `<div class="charola inicio" style="background-image:url(./img/portada.webp)"><div class="etiqueta grande"><h1>Aajonus Vonderplanitz, en crudo</h1><p class="lema">«Podemos vivir sin miedo a la enfermedad.» Comió carne cruda casi cuarenta años y enseñó a otros a hacerlo. Aquí está lo que vivió, lo que enseñó y lo que preparaba sin fuego, contado desde sus libros y sus charlas.</p>
<dl><div><dt>Nombre de nacimiento</dt><dd>John Richard Swigart</dd></div><div><dt>Producción</dt><dd>Denver, 17 de abril de 1947</dd></div><div><dt>Último día</dt><dd>Tailandia, 28 de agosto de 2013</dd></div><div><dt>Contenido</dt><dd>${TOTAL} recetas, ${D.ENSENANZAS.length} enseñanzas, 2 libros</dd></div></dl>
<p class="acciones"><a class="boton" href="./recetas/">Ver las recetas</a> <a class="boton claro" href="./vida/">Conocer su vida</a></p>
<div class="instrucciones"><h2>Instrucciones de manejo</h2><p>Aquí hablan sus ideas, no la medicina. Carne, huevo y leche crudos pueden enfermar de gravedad. Embarazo, niños, mayores de 65 y defensas bajas: nada crudo de origen animal. <a href="./riesgos/">Lee los riesgos</a></p></div></div></div>`,
  cuerpo: (r) => `<section class="hoja termo" id="termometro"><h2>Toda su obra cabe en un termómetro</h2><p>Para Aajonus la comida está viva entre los 3 y los 40 °C, y cada alimento tiene su límite. Recorre la escala con él.</p>
<div class="escala" hidden><label for="grados">Temperatura</label><output id="grado" for="grados"></output><input type="range" id="grados" min="0" max="${D.GRADOS.length - 1}" step="1" value="7"><div class="topes" aria-hidden="true"><span>Congelado</span><span>Hervor</span></div></div>
<ol class="grados">${D.GRADOS.map(([g, t, el, hoy, f]) => `<li data-g="${signo(g)}"><h3><span>${signo(g)}</span> ${t}</h3><p class="dicho">${el}</p>${hoy ? `<p class="nota"><b>En tu cocina.</b> ${hoy}</p>` : ''}${citas(f, r)}</li>`).join('')}</ol></section>
<section class="hoja ancha"><h2>${TOTAL} recetas por materia</h2><p>${NL} son suyas, con la página de donde salen. ${NR} las escribimos nosotros con sus reglas: crudas, sin sal, sin harina, sin azúcar y con grasa. Las otras ${NA} son adaptaciones y dicen en qué se apartan de él.</p>${mosaico(r)}</section>
<section class="hoja caminos"><h2>¿Por dónde empiezo?</h2><ul>
<li><a href="./ensenanzas/">Quiero entender qué enseñaba</a><p>${NE} ideas en cuatro partes: por qué enfermamos, qué comer, cómo vivir y conocerse. Con sus palabras y la página.</p></li>
<li><a href="./su-dia/">Quiero ver cómo se come en un día</a><p>Sus dos planes completos, los cambios que hizo al final, cómo combinar y el ciclo de peso.</p></li>
<li><a href="./conocete/">Quiero conocer mi propio cuerpo</a><p>Un cuaderno de siete días que se queda en tu teléfono.</p></li>
<li><a href="./legado/">Quiero saber qué dejó</a><p>Dos libros, una ley ganada, ochenta clubes y un archivo de charlas.</p></li></ul></section>
<section class="hoja"><blockquote class="cita-grande"><p>Nutrir es el camino más sabio para prevenir y revertir la enfermedad.</p><footer>Aajonus, ${cita1('rec:165', r)}</footer></blockquote></section>`,
});

// ---------- vida ----------
pagina({ ruta: 'vida', titulo: 'La vida de Aajonus Vonderplanitz, año por año', h1: 'Vida', materia: 'm-cordero',
  desc: 'De John Richard Swigart a Aajonus: infancia, enfermedad, el viaje en bicicleta, los coyotes, sus libros, Rawesome y su muerte en Tailandia, año por año.',
  intro: 'Casi todo lo que se repite sobre él lo contó él mismo. Aquí va marcado: lo que solo tiene su palabra lleva la nota «según él».', ld: [persona],
  cuerpo: (r) => `<ol class="linea">${D.VIDA.map(([a, t, x, f, solo]) => `<li${solo ? ' class="solo"' : ''}><p class="anio">${a}</p><div><h2>${t}</h2>${solo ? '<p class="segun">Según él</p>' : ''}<p>${x}</p>${citas(f, r)}</div></li>`).join('')}</ol>
${sec('', 'Lo que no se ha podido comprobar', `<p>No hay expediente médico público de sus cánceres ni del coma de su hijo, y algunas fechas cambian de una fuente a otra. Lo contamos porque es el origen de lo que enseñó. Sacar a alguien de terapia intensiva o darle de comer en coma puede matarlo.</p>${citas(['wiki', 'aalife'], r)}`)}` });

// ---------- enseñanzas ----------
pagina({ ruta: 'ensenanzas', titulo: `La filosofía de Aajonus: ${NE} enseñanzas de la Primal Diet`, h1: 'Enseñanzas', materia: 'm-miel',
  desc: `Las ${NE} enseñanzas de Aajonus Vonderplanitz contadas desde sus libros y charlas: toxicidad, microbios, grasa, carne cruda, queso, agua, sueño, enojo y libertad.`,
  intro: `${NE} ideas en cuatro partes, contadas como él las explicaba y con la página de donde salen.`,
  cuerpo: (r) => `<section class="hoja"><p class="aviso"><b>Aquí habla él.</b> Resumimos sus libros, artículos y charlas sin discutirle en cada renglón. Lo que afirma sobre curar o prevenir enfermedades es suyo y no está comprobado. El otro lado está en <a href="../riesgos/">Riesgos</a>.</p></section>
<nav class="hoja indice" aria-label="Las enseñanzas">${D.PARTES.map(([t, , l]) => `<h2>${t}</h2><ol>${l.map(([x]) => `<li><a href="#${slug(x)}">${x}</a></li>`).join('')}</ol>`).join('')}</nav>
${D.PARTES.map(([t, s, l], i) => `<div class="parte" id="${slug(t)}"><p>Parte ${i + 1} de ${D.PARTES.length}</p><h2>${t}</h2><p>${s}</p></div>${l.map(([x, ps, q, f, nota]) => `<section class="hoja idea" id="${slug(x)}"><h3>${x}</h3>${q ? `<blockquote><p>«${q[0]}»</p><footer>${cita1(q[1], r)}</footer></blockquote>` : ''}${ps.map((p) => `<p>${p}</p>`).join('')}${nota ? `<p class="nota"><b>Cuidado.</b> ${nota}</p>` : ''}${citas(f, r)}</section>`).join('')}`).join('')}
${sec('', 'Lo que dejamos fuera', '<p>Queremos contarlo completo, y hay cuatro cosas suyas que nombramos sin dar el instructivo, porque pueden matar o dañar a alguien que solo lea esta página:</p><ul class="lista"><li>La receta de la carne pasada, por el botulismo.</li><li>Sus fórmulas con miel, hígado y carne crudos para bebés.</li><li>Sus métodos caseros para no embarazarse o interrumpir un embarazo.</li><li>Sus remedios contra el cáncer, los efectos de las vacunas o una hemorragia, y usos medicinales de orina, moho o excremento.</li></ul><p>Todo eso está en sus libros y en el archivo, que enlazamos en <a href="../fuentes/">Fuentes</a>.</p>')}` });

// ---------- recetas ----------
pagina({ ruta: 'recetas', titulo: `${TOTAL} recetas de la Primal Diet de Aajonus: salsas, jugos, res y postres`, h1: `${TOTAL} recetas`, materia: 'm-res',
  desc: `Busca entre ${TOTAL} recetas de la Primal Diet: ${NL} de los libros de Aajonus, con página, y las demás con sus reglas. Jugos, salsas, res, pescado, huevo, queso y postres.`,
  intro: 'Busca por ingrediente, quita lo que no comes y guarda las que quieras: con ellas se arma tu lista del súper.',
  cuerpo: (r) => `<section class="hoja buscador" id="buscador" hidden><h2>Buscar</h2><label for="q">Ingrediente o nombre</label><input id="q" type="search" autocomplete="off" placeholder="aguacate, salsa, mango…"><fieldset class="fichas"><legend>Quitar</legend>${[['huevo', 'Huevo'], ['lacteo', 'Lácteos'], ['nuez', 'Nueces y semillas'], ['ajonjoli', 'Ajonjolí'], ['miel', 'Miel'], ['carne', 'Res y cordero'], ['ave', 'Aves'], ['pescado', 'Pescado'], ['marisco', 'Marisco']].map(([v, t]) => `<label><input type="checkbox" name="sin" value="${v}"><span>${t}</span></label>`).join('')}</fieldset><label for="modo">De quién es</label><select id="modo"><option value="">Todas</option><option value="libro">De Aajonus, con página</option><option value="regla">Nuestras, a su manera</option><option value="adapta">Adaptaciones</option></select><label for="tiempo">Tiempo</label><select id="tiempo"><option value="99">El que sea</option><option value="5">5 minutos o menos</option><option value="10">10 minutos o menos</option><option value="15">15 minutos o menos</option></select><p id="cuantas" aria-live="polite"></p><ul class="resultados" id="resultados"></ul><button type="button" class="boton claro" id="mas" hidden>Ver más</button></section>
<section class="hoja guardadas" id="guardadas" hidden><h2>Tu recetario</h2><p id="g-vacio">Todavía no guardas nada. Toca «Guardar» en cualquier receta.</p><div id="g-lleno" hidden><ul class="resultados" id="g-lista"></ul><h3>Lista del súper</h3><ul id="super" class="super"></ul><p class="acciones"><button type="button" class="boton" id="copiar">Copiar lista</button> <a class="boton claro" id="mandar" href="https://wa.me/">Mandar por WhatsApp</a></p><p id="copiado" role="status"></p></div></section>
<section class="hoja ancha"><h2>Por materia</h2>${mosaico(r)}</section>
${sec('reglas', 'Cómo leer cada receta', `<ul class="lista"><li><b>Con página (${NL}).</b> Suyas. Ingredientes y cantidades de sus libros o charlas, explicadas con nuestras palabras.</li><li><b>A su manera (${NR}).</b> Nuestras, siguiendo lo que pedía: crudo, sin sal, sin harina ni azúcar, con grasa, casi sin agua y sin mezclar fruta dulce con carne roja.</li><li><b>Adaptación (${NA}).</b> Se apartan de él en algo, y ahí mismo dice en qué. Casi siempre es ave o marisco que servimos cocidos.</li><li><b>Con menos riesgo.</b> La última línea es de nosotros, no de él: cómo prepararla si vas a cuidar a alguien. Dice qué cocer y qué comprar pasteurizado.</li></ul>`)}
${sec('libro', 'Las recetas que trae su libro', `<p>El índice de <i>The Recipe for Living Without Disease</i>, traducido y con su página. Tiene derechos de autor, así que las que no publicamos completas se leen ahí.</p><dl class="glosario">${D.INDICE.map(([t, l]) => `<div><dt>${t}</dt><dd>${l}</dd></div>`).join('')}</dl>${citas(['rec'], r)}`)}` });
for (const c of CATS) {
  const T = new Set(c.recetas.flatMap((r) => [...r.tags]));
  const reglas = [];
  if (T.has('carne')) reglas.push('<b>Res y cordero.</b> Cruda siempre tiene riesgo, aunque sea fresca y de confianza. Para bajarlo: pieza entera a 63 °C con 3 minutos de reposo; picada o molida, 71 °C.');
  if (T.has('ave')) reglas.push('<b>Aves.</b> 74 °C en el centro, medidos con termómetro.');
  if (c.id === 'pescado') reglas.push('<b>Pescado.</b> Congelado 7 días a −20 °C para matar parásitos. Las bacterias siguen ahí. Si no sabes cómo se congeló, cocínalo a 63 °C.');
  if (T.has('huevo')) reglas.push('<b>Huevo.</b> Pasteurizado cuando no lleva cocción.');
  if (T.has('lacteo')) reglas.push('<b>Lácteos.</b> Pasteurizados, también la mantequilla y el queso fresco.');
  if (T.has('nuez')) reglas.push('<b>Nueces y semillas.</b> Son alérgenos. Pregunta antes de invitar.');
  if (T.has('miel')) reglas.push('<b>Miel.</b> Nunca antes de cumplir 1 año.');
  if (['jugos', 'hidratacion'].includes(c.id)) reglas.push('<b>Hoja verde.</b> Con anticoagulantes o enfermedad de los riñones, consulta antes de tomar jugo a diario.');
  pagina({ ruta: 'recetas/' + c.id, h1: c.nombre, materia: c.id === 'formulas' ? 'portada' : 'm-' + c.materia,
    titulo: c.id === 'formulas' ? 'Fórmulas de Aajonus: lubricación, licuado, deportiva y jugo verde' : c.id === 'su-libro' ? `${c.recetas.length} platos del libro de Aajonus: tartare, ceviche, salsas y helados` : `${c.nombre}: ${c.recetas.length} recetas al estilo de Aajonus`,
    desc: `${c.recetas.length} recetas: ${c.recetas.slice(0, 3).map((x) => x.n.toLowerCase()).join(', ')} y más. ${c.recetas[0].modo === 'libro' ? 'Con ingredientes, cantidades y la página de su libro.' : 'Con ingredientes, pasos y manejo seguro.'}`,
    intro: c.intro,
    ld: [{ '@type': 'ItemList', name: c.nombre, numberOfItems: c.recetas.length, itemListElement: c.recetas.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.n, url: `${BASE}recetas/${c.id}/#${x.id}` })) }],
    cuerpo: () => { const k = CATS.indexOf(c), s = CATS[(k + 1) % CATS.length]; return `<section class="hoja reglas"><h2>Antes de empezar</h2><p>Cada receta rinde ${c.rinde}. Cdta: 5 ml. Cda: 15 ml. Taza: 240 ml. Para entibiar, el frasco cerrado va en agua tibia: nunca a la lumbre.</p><h3>Con menos riesgo</h3><ul class="lista">${reglas.map((x) => `<li>${x}</li>`).join('')}</ul></section><div class="recetas">${c.recetas.map(receta).join('\n')}</div><p class="sigue"><a class="boton" href="../${s.id}/">Sigue: ${s.nombre}</a> <a class="boton claro" href="../">Todas las recetas</a></p>`; } });
}

// ---------- despensa ----------
pagina({ ruta: 'despensa', titulo: 'La despensa de Aajonus: 12 ingredientes y sus reglas', h1: 'Despensa', materia: 'm-mantequilla',
  desc: 'Carne, huevo, leche, mantequilla sin sal, queso, miel, coco y hojas: para qué los usaba Aajonus, cómo los pedía, a qué temperatura los guardaba y cómo bajar el riesgo.',
  intro: 'Doce ingredientes hacen todo su recetario. Para qué los quería, cómo los pedía y a qué temperatura los guardaba.',
  cuerpo: (r) => `<div class="despensa">${D.DESPENSA.map(([t, m, el, compra, guarda, seguro]) => `<section id="${slug(t)}"><div class="muestra" style="background-image:url(${r}img/${m}.webp)" aria-hidden="true"></div><h2>${t}</h2><dl><dt>En su cocina</dt><dd>${el}</dd><dt>Qué pedía</dt><dd>${compra}</dd><dt>Cómo lo guardaba</dt><dd>${guarda}</dd><dt>Con menos riesgo</dt><dd>${seguro}</dd></dl></section>`).join('')}</div>
${sec('', 'Lo que no entraba', '<ul class="lista"><li>Nada que pase de 40 °C, ni congelado, irradiado, pasteurizado o deshidratado.</li><li>Sal de ninguna clase, azúcar, harina, café, té seco y chocolate comercial.</li><li>Aceites vegetales de botella. Solo oliva prensada en piedra y otros que no pasen de 35 °C, y pocos.</li><li>Vitaminas, polvos y suplementos.</li><li>Agua clorada o en botella de plástico.</li></ul>' + citas(['rec:26', 'rec:34', 'rec:157', 'rec:159', 'wwtl:182', 'agua'], r))}
${sec('', 'Sus herramientas', '<ul class="lista"><li>Licuadora con frascos de vidrio de boca ancha en lugar de vaso: se licúa, se guarda y se entibia en el mismo frasco.</li><li>Extractor de los que machacan y prensan, para jugo y crema de coco.</li><li>Procesador para picar carne.</li><li>Heladera de manivela. Sin motor junto a la comida.</li></ul>' + citas(['rec:45', 'rec:46', 'rec:48'], r))}` });

// ---------- su día ----------
const pasos = (l) => l.map(([a, t, x]) => `<li><p class="anio">${a}</p><div><h3>${t}</h3><p>${x}</p></div></li>`).join('');
pagina({ ruta: 'su-dia', titulo: 'Un día en la Primal Diet: los dos planes de Aajonus, paso a paso', h1: 'Su día', materia: 'm-huevo',
  desc: 'Los dos planes diarios de Aajonus con horarios y cantidades, los cambios que hizo en 2012 y 2013, cómo combinaba los alimentos, su ciclo de peso y sus viajes.',
  intro: 'Los dos planes de su libro con horas y cantidades, los cambios que hizo al final y sus reglas para combinar.',
  cuerpo: (r) => `${D.PLANES.map(([t, p, l, f], i) => `${sec('plan-' + (i + 1), `Plan ${i + 1}: ${t.toLowerCase()}`, `<p>${p}</p>${citas([f], r)}`)}<ol class="linea dia">${pasos(l)}</ol>`).join('')}
${sec('', '¿Cuál es el tuyo?', '<p>Si no te reconoces en ninguno, alterna los dos. Ambos están hechos para subir de peso, porque ese es el primer paso de su limpieza. No dejes pasar cinco horas sin comer algo, ni dormido.</p>' + citas(['rec:41', 'wwtl:331'], r))}
${sec('ultimos', 'Lo que cambió en sus últimos años', '<p>En 2012 y 2013 le preguntaron si el horario del libro seguía igual. Contestó que no: entraban el queso y la fórmula deportiva.</p>' + citas(['huevo'], r))}<ol class="linea dia">${pasos(D.ULTIMO)}</ol>
${sec('', 'La cuenta del día', `<table><caption>Lo que proponía para un adulto</caption><thead><tr><th scope="col">Alimento</th><th scope="col">Cantidad</th></tr></thead><tbody>${[['Carne cruda, roja y blanca', '450 g a 1.4 kg (25 a 30 %)'], ['Grasa cruda', '225 a 680 g (25 %)'], ['Jugo verde', '2 a 6 tazas (25 a 30 %)'], ['Leche cruda', '240 a 350 ml (10 a 20 %)'], ['Fruta, a mediodía y con grasa', '115 a 170 g (5 % máximo)'], ['Ensalada', 'Una cada 2 a 4 semanas, o ninguna']].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table><p class="nota"><b>Cuidado.</b> Son cantidades muy altas: tan solo 225 g de mantequilla dan más de cinco veces la grasa saturada que se recomienda al día. Con colesterol alto, diabetes, enfermedad del corazón o de los riñones, consulta antes.</p>${citas(['rec:39'], r)}`)}
${sec('combinar', 'Cómo combinaba', '<ul class="lista"><li><b>Jugo verde:</b> una hora lejos de todo, salvo mantequilla, crema, coco y miel.</li><li><b>Mantequilla, crema y coco:</b> neutros, van con cualquier cosa.</li><li><b>Leche:</b> a cualquier hora, menos una hora antes o después del jugo.</li><li><b>Carne roja:</b> sin fruta. Un poco de limón, piña o vinagre se vale si lo mezclas con grasa diez minutos antes.</li><li><b>Ave y pescado:</b> sí con limón, piña o mandarina, y con grasa.</li><li><b>Plátano, durazno, higo:</b> una vez al día, con grasa y nunca con carne.</li><li><b>Queso:</b> con al menos la misma cantidad de grasa.</li><li><b>Ensalada:</b> sola, y nada más en cinco horas.</li></ul>' + citas(['rec:36', 'rec:37'], r))}
${sec('peso', 'El ciclo de peso', '<ol class="lista"><li><b>Subir</b> con cualquiera de los dos planes: hombres de 7 a 14 kg, mujeres de 5 a 7, en unos dos meses.</li><li><b>Sostener</b> ocho semanas, para que la grasa saque lo que está hondo.</li><li><b>Bajar</b> comiendo solo cuando haya mucha hambre, en este orden: jugo, carne con una cucharadita de mantequilla, carne otra vez, jugo, huevo, carne sin grasa. Y se repite. Antes de dormir, una taza de leche.</li><li><b>Parar</b> si llega un catarro, fiebre o dolor fuerte: ahí el cuerpo necesita comer.</li></ol><p>Dos veces al año.</p><p class="nota"><b>Cuidado.</b> Subir y bajar de peso a propósito no es para embarazo, adolescentes ni quien haya tenido un trastorno alimentario.</p>' + citas(['rec:38', 'rec:42'], r))}
${sec('viaje', 'De viaje y en la calle', '<p>Carne para 36 horas y, por cada dos semanas, 1.1 kg de queso, 1.4 kg de mantequilla y un litro de miel. Sin extractor, masticaba apio y escupía la fibra, o comía jitomate y toronja. En la mochila le bastaba mantequilla batida con miel.</p>' + citas(['rec:42', 'rec:43', 'fuera'], r))}
<section class="hoja armador" id="armador"><h2>Arma tu día</h2><p>Un menú al azar en el orden de su segundo plan, con recetas de este sitio.</p><form id="a-f" hidden><fieldset class="fichas"><legend>Sin</legend>${[['huevo', 'Huevo'], ['lacteo', 'Lácteos'], ['nuez', 'Nueces y semillas'], ['carne', 'Res y cordero'], ['pescado', 'Pescado']].map(([v, t]) => `<label><input type="checkbox" value="${v}"><span>${t}</span></label>`).join('')}</fieldset></form><ol id="menu" class="resultados">${[['Al despertar', 'jugos', 0], ['Primera carne', 'su-libro', 14], ['Después', 'licuados', 0], ['Mediodía', 'postres', 13], ['Segunda carne', 'pescado', 0], ['Al final', 'formulas', 0]].map(([m, c, i]) => { const x = catDe(c).recetas[i]; return `<li><a href="../recetas/${c}/#${x.id}"><small>${m}</small><b>${x.n}</b></a></li>`; }).join('')}</ol><button type="button" class="boton" id="otro" hidden>Otro día</button></section>` });

// ---------- conócete ----------
const PREG = ['¿Qué comiste cuando tuviste más energía?', '¿Con qué te duermes más pesado?', '¿Tu antojo fue hambre, cansancio o ánimo?', '¿Cuánto aguantas bien entre comidas?', '¿Qué comida repetirías diario y cuál comes por costumbre?', '¿Cómo amaneces según la cena?', '¿Qué patrón se repitió y cuál fue casualidad?'];
pagina({ ruta: 'conocete', titulo: 'Conócete: cuaderno de 7 días para aprender de tu propio cuerpo', h1: 'Conócete', materia: 'm-verde',
  desc: 'Aajonus enseñaba a preguntarse y a experimentar en uno mismo. Este cuaderno de 7 días te ayuda a observar energía, sueño, digestión y ánimo. Se guarda solo en tu teléfono.',
  intro: '«La mía es una dieta enteramente empírica, de la experiencia.» Se usó de laboratorio toda la vida y pedía lo mismo: escucha, prueba, anota.',
  cuerpo: (r) => `${sec('', 'Cómo se conocía él', '<ul class="lista"><li><b>Se preguntaba.</b> Qué necesito, qué disfruto, qué me cae mal. Las respuestas, escribió, llevan a la felicidad y a quererse.</li><li><b>Probaba en su cuerpo</b> y se fijaba en la digestión, el sueño, el ánimo y las ganas de moverse.</li><li><b>Leía las emociones como datos.</b> El enojo dice que algo tiene que cambiar; la tristeza, que hace falta carne y grasa; el antojo, que falta un nutriente.</li><li><b>Se daba tiempo.</b> Cuarenta años para rehacer un cuerpo, y mejorar en cada uno.</li><li><b>Se preparaba para lo bueno.</b> ¿Estás tan listo para que salga bien como para que salga mal?</li></ul>' + citas(['wwtl:224', 'wwtl:325', 'wwtl:326', 'animo', 'rec:23', 'creo'], r))}
${sec('', 'Para que tu prueba valga', '<ol class="lista"><li><b>Cambia una sola cosa.</b> Si cambias tres, no sabrás cuál fue.</li><li><b>Anota antes de opinar.</b> La memoria acomoda los datos a lo que esperabas.</li><li><b>Mide lo que no se siente.</b> Presión, azúcar, colesterol y anemia salen en el laboratorio, no en el espejo.</li></ol>')}
${sec('', 'Una pregunta por día', `<ol class="siete">${PREG.map((p, i) => `<li><b>Día ${i + 1}</b> ${p}</li>`).join('')}</ol>`)}
<section class="hoja cuaderno" id="cuaderno" hidden><h2>Tu cuaderno</h2><p>Se guarda solo en este teléfono. Nadie más lo ve, y si borras los datos del navegador se pierde.</p><div class="dias" role="group" aria-label="Día">${PREG.map((_, i) => `<button type="button" data-dia="${i}" aria-pressed="${!i}">Día ${i + 1}</button>`).join('')}</div><form id="c-f"><p class="pregunta" id="c-p">${PREG[0]}</p>${[['energia', 'Energía'], ['sueno', 'Sueño'], ['digestion', 'Digestión'], ['animo', 'Ánimo']].map(([k, t]) => `<fieldset class="nivel"><legend>${t}, de 1 (mal) a 5 (muy bien)</legend>${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${k}" value="${n}"><span>${n}</span></label>`).join('')}</fieldset>`).join('')}<label for="c-c">Qué comí</label><textarea id="c-c" name="comida" rows="3"></textarea><label for="c-n">Qué noté</label><textarea id="c-n" name="nota" rows="3"></textarea></form><div id="resumen" class="resumen" aria-live="polite"></div><p class="acciones"><button type="button" class="boton" id="c-copiar">Copiar mi semana</button> <button type="button" class="boton claro" id="c-borrar">Borrar todo</button></p><p id="c-aviso" role="status"></p></section>
<noscript><p class="hoja">El cuaderno interactivo necesita JavaScript. En papel funciona igual: cuatro renglones por día, del 1 al 5.</p></noscript>
${sec('', 'Cuándo parar', '<p>Si anotar la comida te da ansiedad o culpa, o ya tuviste un trastorno alimentario, este ejercicio no es para ti. Si notas pérdida de peso sin razón, cansancio que no cede, sangre o dolor que vuelve, lleva tus notas a consulta: son muy útiles ahí.</p>')}` });

// ---------- riesgos ----------
pagina({ ruta: 'riesgos', titulo: 'Riesgos de la dieta cruda: quién no debe, temperaturas y señales de alarma', h1: 'Riesgos', materia: 'm-jitomate',
  desc: 'Carne, huevo y leche crudos: qué puede pasar, quién no debe comerlos, a qué temperatura cocinar cada cosa y cuándo ir a urgencias.',
  intro: 'Lo que dice la microbiología, no él. Aajonus no compartía casi nada de esta página. Léela antes de servir algo crudo, sobre todo si cocinas para alguien más.',
  cuerpo: (r) => `${sec('quien', 'Quién no debe comer nada crudo de origen animal', `<ul class="lista"><li>Embarazadas: la Listeria puede causar aborto o la muerte del recién nacido.</li><li>Niños menores de 5 años. E. coli puede dañarles los riñones.</li><li>Personas de 65 años o más.</li><li>Quien tiene defensas bajas: cáncer en tratamiento, trasplante, VIH, diabetes, enfermedad del hígado o de los riñones.</li><li>Bebés menores de 1 año: además, nada de miel.</li></ul>${citas(['riesgo', 'fdaleche', 'stat'], r)}`)}
${sec('temperaturas', 'A qué temperatura', `<table><caption>Con termómetro, en la parte más gruesa</caption><thead><tr><th scope="col">Alimento</th><th scope="col">Llega a</th></tr></thead><tbody>${[['Res, cordero y cerdo en pieza', '63 °C y 3 min de reposo'], ['Carne molida', '71 °C'], ['Pollo, pavo y pato', '74 °C'], ['Pescado', '63 °C'], ['Pescado para servir crudo', '−20 °C por 7 días (solo parásitos)'], ['Refrigerador', '4 °C o menos']].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>${citas(['cdc', 'fda'], r)}`)}
${sec('leche', 'Leche cruda en números', `<p>De 2009 a 2014, en Estados Unidos, solo 3.2 % de la población tomaba leche sin pasteurizar y 1.6 % comía queso sin pasteurizar. Aun así, causaron 96 % de los enfermos por lácteos contaminados: unas 840 veces más que los pasteurizados.</p><p>La pasteurizada tampoco es infalible. En una revisión de 32 brotes de 2007 a 2020, los pasteurizados causaron menos enfermos y más muertes, casi siempre por Listeria. Refrigera y respeta la fecha.</p>${citas(['costard', 'seb'], r)}`)}
${sec('botulismo', 'Carne en frasco', `<p>La toxina del botulismo se forma sin aire. En Alaska los casos aumentan cuando la comida tradicional fermentada pasa de hoyos con pasto a frascos y bolsas de plástico. No confíes en el olor ni en el aspecto.</p>${citas(['eid'], r)}`)}
${sec('cuando', 'Cuándo ir al médico', '<div class="alarma"><h3>Urgencias, ahora: 911</h3><p>Visión doble o borrosa, párpados caídos, dificultad para tragar, hablar o respirar, debilidad que baja por el cuerpo.</p></div><h3>Consulta el mismo día</h3><ul class="lista"><li>Fiebre de más de 39 °C.</li><li>Sangre en el excremento.</li><li>Diarrea por más de 3 días.</li><li>Vómito que no deja retener líquidos.</li><li>Orinas muy poco, te mareas al pararte o tienes la boca muy seca.</li><li>Embarazo con fiebre, aunque parezca gripe.</li></ul><p>Di qué comiste crudo y cuándo. No esperes a que «termine la limpieza».</p>')}
${sec('cocina', 'Si aun así vas a servir algo crudo', '<ol class="lista"><li>Avísale a todos en la mesa y ten una versión cocida.</li><li>Compra pieza entera ese mismo día y mantenla bajo 4 °C.</li><li>Tabla y cuchillo solo para eso. Lávate las manos antes y después.</li><li>Pica al final, sirve y come enseguida. Tira lo que sobre.</li></ol><p>Esto baja el riesgo. No lo quita.</p>')}` });

// ---------- legado ----------
pagina({ ruta: 'legado', titulo: 'El legado de Aajonus: leche cruda, Rawesome, libros y archivo', h1: 'Legado', materia: 'm-leche',
  desc: 'Lo que dejó Aajonus Vonderplanitz: la venta de leche cruda en Los Ángeles, 80 clubes de comida, dos libros, cientos de charlas y una comunidad dividida.',
  intro: 'Dejó dos libros, una forma legal de proteger al granjero, cientos de horas de charlas y mucha gente que sigue comiendo como él.',
  cuerpo: (r) => `${sec('derechos', 'El derecho a elegir qué comes', `<p>Decía que un gobierno que escoge tu comida escoge tu salud. En 2001 un informe suyo y del médico William Campbell Douglass II ayudó a terminar la prohibición de vender leche cruda en tiendas del condado de Los Ángeles.</p><p>Donde seguía prohibida inventó otra vía: que el club de consumidores rentara la vaca. Si el animal es del club, decía, el club decide si pasteuriza. Hacia 2010 su red tenía unos 80 clubes, algunos con más de mil miembros. Muchos granjeros amish firmaron sus contratos.</p><p>En 2012 un juez federal vio un arreglo parecido, el de un granjero de Pensilvania que ya había dejado su red, y lo llamó «mero subterfugio».</p>${citas(['wiki'], r)}`)}
${sec('rawesome', 'Rawesome, lo mejor y lo peor', `<p>El club de Venice juntó a famosos, enfermos y curiosos alrededor de comida que no se conseguía en otro lado. Lo catearon en 2010 y en 2011. Entre un cateo y otro, Aajonus demandó por 20 millones de dólares al encargado y a una proveedora. El club cerró, y varios de los suyos lo culparon a él.</p>${citas(['wiki', 'sw'], r)}`)}
${sec('libros', 'Sus libros', `<div class="libros"><article style="--c:#8E0E24"><h3>We Want to Live</h3><p>1997; segunda edición, 2005. 364 páginas.</p><p>La historia de su hijo, la suya, los apéndices sobre cada nutriente y los remedios de la A a la Z. Lo cierra una carta en la que contesta a quien lo criticaba.</p></article><article style="--c:#1E5A35"><h3>The Recipe for Living Without Disease</h3><p>2002.</p><p>Cuatro volúmenes en uno: Qué hay que discutir, ¡a comer!; La receta para vivir sano y recetas óptimas; La ciencia de vivir sanamente; ¿Salud o enfermedad? <a class="claro" href="../recetas/#libro">Su índice</a>.</p></article></div><p>En finés se publicaron como <i>Terveen elämän reseptit</i> (2009) y <i>Tahdomme elää terveinä</i> (2011). No encontramos edición oficial en español.</p>${citas(['ol', 'rec'], r)}`)}
${sec('archivo', 'El archivo', `<p>Sus seguidores transcribieron sus charlas. AajonusNET reúne sus dos libros, sus artículos, entrevistas y más de cien sesiones de preguntas de 1997 a 2013. Está en inglés y es gratuito. Quedó obra sin publicar: un libro sobre desintoxicación y otro sobre comida.</p>${citas(['repo', 'aalife'], r)}<p>De ahí salió este sitio. Si vas a llevarlo a la mesa, lee también <a href="../riesgos/">Riesgos</a>.</p>`)}
${sec('queda', 'Lo que pidió que hiciéramos', '<ul class="lista"><li>Perderle el miedo a la comida y a los microbios.</li><li>Conocer a quien produce lo que comes, y pagarle.</li><li>Defender el derecho a la leche cruda y a la comida sin químicos, con cartas, abogados y visitas al Congreso.</li><li>Dejar que los niños se ensucien y coman comida de verdad.</li><li>Alimentar antes que atacar, también en el trato con los demás.</li><li>Estudiar. Sus libros son para leerse muchas veces.</li></ul>' + citas(['rec:186', 'rec:177', 'micro', 'derechos', 'wwtl:326'], r))}
${sec('critica', 'Lo que se le critica', `<ul class="lista"><li>Hablaba de más de 90 % de pacientes con cáncer vivos y nunca publicó un expediente.</li><li>Usaba el título de doctor en nutrición. Un libro de 2009 reportó que no tenía formación acreditada.</li><li>Parte de la comunidad lo culpa del cierre de Rawesome.</li></ul>${citas(['wiki'], r)}`)}` });

// ---------- preguntas ----------
const abs = (h) => h.replace(/href="\.\.\//g, `href="${BASE}`);
pagina({ ruta: 'preguntas', titulo: 'Preguntas sobre Aajonus Vonderplanitz y la Primal Diet', h1: 'Preguntas', materia: 'm-suero',
  desc: 'Lo que le preguntaban a Aajonus sobre huevo, queso, agua, peso y sueño, con sus respuestas y la fecha. Y lo que se pregunta sobre él, con fuente y glosario.',
  intro: 'Primero lo que le preguntaban a él y contestaba. Luego lo que se pregunta sobre él. Al final, un glosario.',
  ld: [{ '@type': 'FAQPage', mainEntity: D.PREGUNTAS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: abs(a) } })) }],
  cuerpo: (r) => `${sec('dialogos', 'Le preguntaban a él', '<p>Resumen de sus respuestas en charlas y artículos.</p>')}<div class="hoja faq dialogo">${D.DIALOGOS.map(([q, a, fecha, f]) => `<section><h3>${q}</h3><p>${a}</p><small class="cita">${/libro|p\. /.test(fecha) ? cita1('wwtl:206', r) : `${fecha}. ${cita1(f, r)}`}</small></section>`).join('')}</div>${sec('sobre', 'Se pregunta sobre él', '')}<div class="hoja faq">${D.PREGUNTAS.map(([q, a, f]) => `<section id="${slug(q)}"><h3>${q}</h3><p>${a}</p>${citas(f, r)}</section>`).join('')}</div>${sec('glosario', 'Glosario', `<dl class="glosario">${D.GLOSARIO.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`)}` });

// ---------- fuentes ----------
const lf = (v) => `<ul class="fuentes">${Object.entries(FUENTES).filter(([, f]) => f[3] === v).map(([k, f]) => `<li id="${k}"><a href="${f[2]}">${f[0]}</a><p>${f[1]}</p></li>`).join('')}</ul>`;
pagina({ ruta: 'fuentes', titulo: 'Fuentes de Aajonus en crudo y cómo las usamos', h1: 'Fuentes', materia: 'm-nuez',
  desc: 'De dónde sale cada dato del sitio sobre Aajonus Vonderplanitz: qué leímos completo, qué consultamos por medio de un buscador y qué falta verificar.',
  intro: 'De dónde sale cada cosa y qué tan de cerca la vimos.',
  cuerpo: () => `${sec('', 'Sus libros, artículos y charlas', '<p>Leídos en las transcripciones de AajonusNET, en inglés. Las citas entre comillas las tradujimos nosotros.</p>' + lf('l'))}${sec('', 'Otras, leídas directamente', lf('d'))}${sec('', 'Consultadas por medio de un buscador', '<p>Estas no las pudimos abrir completas: trabajamos con lo que el buscador mostró de ellas.</p>' + lf('b'))}${sec('', 'Lo que falta verificar', '<ul class="lista"><li>La numeración de páginas contra los libros impresos: usamos la de la transcripción.</li><li>Las fechas de su juventud, que vienen de su propio relato.</li><li>Su día de fallecimiento: casi todas las fuentes dicen 28 de agosto de 2013; alguna da el 23.</li></ul>')}${sec('', 'Cómo se hizo el recetario', `<p>Las ${NL} recetas con página son suyas, resumidas y convertidas a gramos y mililitros. Las otras ${TOTAL - NL} las redactamos para este sitio, con apoyo de inteligencia artificial, siguiendo sus reglas de temperatura, sal, grasa y combinación. No todas se han probado en cocina: ajusta a tu gusto y avísanos si algo no sale.</p>`)}` });

// ---------- archivos ----------
if (errores.length) { console.error([...new Set(errores)].join('\n')); process.exit(1); }
writeFileSync(join(RAIZ, 'js/recetas.json'), JSON.stringify({ cats: Object.fromEntries(CATS.map((c) => [c.id, c.nombre])), recetas: RECETAS.map((r) => ({ c: r.cat.id, i: r.id, n: r.n, m: r.min, g: r.ings, t: [...r.tags], k: r.modo })) }));
writeFileSync(join(RAIZ, 'manifest.webmanifest'), JSON.stringify({ name: 'Aajonus en crudo', short_name: 'En crudo', description: `Vida, filosofía y ${TOTAL} recetas`, lang: 'es-MX', start_url: './', scope: './', display: 'standalone', background_color: '#F3F6F4', theme_color: '#8E0E24', icons: [{ src: 'img/icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/icono-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
const listar = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === '_tools' ? [] : listar(p)) : [p]; });
const arch = listar(RAIZ).filter((p) => !/sw\.js$|LEEME|LICENCIAS|og\.jpg$/.test(p)).sort();
const ver = createHash('sha1'); arch.forEach((p) => ver.update(readFileSync(p)));
const rutas = arch.map((p) => relative(RAIZ, p).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '$1') || './');
writeFileSync(join(RAIZ, 'sw.js'), `const VERSION = 'aajonus-${ver.digest('hex').slice(0, 10)}';
const ARCHIVOS = ${JSON.stringify(rutas)};
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('aajonus-') && n !== VERSION).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(VERSION).then((c) => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
`);
const sm = join(RAIZ, '../sitemap.xml');
let x = readFileSync(sm, 'utf8').replace(/  <url>\s*<loc>[^<]*\/aajonus\/[^<]*<\/loc>[\s\S]*?<\/url>\n/g, '');
x = x.replace('</urlset>', paginas.map((p) => `  <url>\n    <loc>${BASE}${p ? p + '/' : ''}</loc>\n    <lastmod>${D.FECHA}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${p ? '0.8' : '0.9'}</priority>\n  </url>\n`).join('') + '</urlset>');
writeFileSync(sm, x);
console.log(`${paginas.length} páginas, ${TOTAL} recetas`, CATS.map((c) => c.id + ':' + c.recetas.length).join(' '));
