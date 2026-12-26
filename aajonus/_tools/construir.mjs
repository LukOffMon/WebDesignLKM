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
const citas = (fs, r) => fs.length ? `<small class="cita">Fuente: ${fs.map((f) => { if (!FUENTES[f]) errores.push('Fuente inexistente: ' + f); return `<a href="${r}fuentes/#${f}">${FUENTES[f]?.[0]}</a>`; }).join(', ')}</small>` : '';

// ---------- recetas ----------
const CATS = []; const RECETAS = [];
for (const f of ['formulas.txt', 'recetas-1.txt', 'recetas-2.txt']) {
  let cat;
  for (const l of readFileSync(join(RAIZ, '_tools', f), 'utf8').split('\n').filter(Boolean)) {
    if (l.startsWith('# ')) { const [id, nombre, materia, rinde, intro] = l.slice(2).split('|'); CATS.push(cat = { id, nombre, materia, rinde, intro, recetas: [] }); continue; }
    const [n, min, ings, paso, fuente] = l.split('|');
    const r = { n, id: slug(n), min: +min, ings: ings.split('; ').map((x) => x.trim()), paso, fuente, cat };
    if (!r.min || !paso) errores.push('Receta incompleta: ' + l);
    if (cat.id === 'formulas' && !fuente) errores.push('Fórmula sin fuente: ' + n);
    if (cat.recetas.some((x) => x.id === r.id)) errores.push('Receta repetida: ' + n);
    cat.recetas.push(r); RECETAS.push(r);
  }
}
const catDe = (id) => CATS.find((c) => c.id === id);
const BASES = RECETAS.filter((r) => ['mantequillas', 'salsas', 'aderezos'].includes(r.cat.id)).sort((a, b) => b.n.length - a.n.length);
const REF = /^.*?(?=salsa|mantequilla de|mayonesa|pesto|mole |pipián|xnipec|chimichurri|aderezo|vinagreta|crema de limón)/i;
function base(ing, r) {
  if (!REF.test(ing)) return null;
  const t = norm(ing);
  if (t.includes('mayonesa casera')) return BASES.find((b) => b.id === 'mayonesa-de-limon');
  return BASES.find((b) => b !== r && b.cat !== r.cat && t.includes(norm(b.n)) || b !== r && t.includes('mole crudo') && b.id === 'mole-crudo-de-cacao') || null;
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
    if (/anchoa|sardina/.test(t)) e.add('pescado');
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
  if (/venado/.test(t)) m.push('Venado a 71 °C');
  else if (T.has('carne')) m.push(/hamburguesa/i.test(r.n) ? 'Con menos riesgo: tortitas a 71 °C' : 'Con menos riesgo: cocina la pieza entera a 63 °C, repósala 3 minutos y sírvela igual');
  if (T.has('ave')) m.push('Ave a 74 °C');
  if (r.cat.id === 'pescado' && T.has('pescado')) m.push('Pescado congelado antes 7 días a −20 °C; o cocido a 63 °C');
  if (T.has('huevo')) m.push(/cuece/.test(t) ? 'Huevo bien cocido' : 'Huevo pasteurizado');
  if (T.has('lacteo')) m.push('Lácteos pasteurizados');
  if (T.has('nuez')) m.push('Lleva nueces o semillas');
  if (T.has('ajonjoli')) m.push('Lleva ajonjolí');
  if (T.has('marisco')) m.push('Marisco cocido');
  if (T.has('miel')) m.push('Miel: no a menores de 1 año');
  if (!m.length) m.push('Lava y desinfecta la verdura');
  r.manejo = m.join('. ') + '.';
}
const TOTAL = RECETAS.length;
const ingHTML = (ing, r, rel) => { const b = base(ing, r); if (!b) return ing; const i = norm(ing).indexOf(norm(b.n)); const h = `${rel}${b.cat.id}/#${b.id}`; return i < 0 ? `<a href="${h}">${ing}</a>` : ing.slice(0, i) + `<a href="${h}">${ing.slice(i, i + b.n.length)}</a>` + ing.slice(i + b.n.length); };
const receta = (r) => `<article class="receta" id="${r.id}"><h2>${r.n}</h2><p class="min">${r.min} min</p><ul>${r.ings.map((i) => `<li>${ingHTML(i, r, '../')}</li>`).join('')}</ul><p>${r.paso}.</p><p class="manejo">${r.manejo}</p>${r.fuente ? citas([r.fuente], '../../') : ''}<button type="button" class="guardar" data-id="${r.cat.id}/${r.id}" aria-label="Guardar ${attr(r.n)}" aria-pressed="false" hidden>Guardar</button></article>`;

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
<footer class="pie"><p><b>Esto es historia y cocina, no consejo médico.</b> Las ideas de Aajonus sobre curar enfermedades no están probadas. No dejes un tratamiento por ellas.</p><p>Sitio independiente. No representa a su familia, a sus editores ni a la marca Primal Diet. Las texturas son dibujos, no fotografías.</p><p>Hecho en Aguascalientes por <a href="https://lukoffmon.github.io/LKMLPR/">LKM’r Company</a>. ¿Un dato mal? <a href="https://wa.me/524492094034?text=${encodeURIComponent('Hola, vi un dato por corregir en Aajonus en crudo: ')}">WhatsApp 449 209 4034</a></p></footer>
<script src="${r}js/app.js" defer></script>
</body>
</html>
`;
  mkdirSync(join(RAIZ, ruta), { recursive: true });
  writeFileSync(join(RAIZ, ruta, 'index.html'), html);
  paginas.push(ruta);
}
const sec = (id, h, html, cls = '') => `<section class="hoja ${cls}"${id ? ` id="${id}"` : ''}><h2>${h}</h2>${html}</section>`;
const mosaico = (r) => `<ul class="mosaico">${CATS.map((c) => `<li><a href="${r}recetas/${c.id}/" style="background-image:url(${r}img/${c.materia === 'mantequilla' && c.id === 'formulas' ? 'portada' : 'm-' + c.materia}.webp)"><span><b>${c.nombre}</b> ${c.recetas.length} recetas</span></a></li>`).join('')}</ul>`;
const persona = { '@type': 'Person', '@id': BASE + '#aajonus', name: 'Aajonus Vonderplanitz', alternateName: ['John Richard Swigart', 'Aajonus Vonderplantz'], birthDate: '1947-04-17', birthPlace: 'Denver, Colorado', deathDate: '2013-08-28', deathPlace: 'Tailandia', sameAs: ['https://en.wikipedia.org/wiki/Aajonus_Vonderplanitz'] };
const signo = (g) => (g < 0 ? '−' + -g : g) + ' °C';

// ---------- portada ----------
pagina({
  titulo: `Aajonus Vonderplanitz en español: vida, dieta y ${TOTAL} recetas`,
  desc: `Quién fue Aajonus Vonderplanitz, qué enseñó con su Primal Diet, qué se sabe hoy de cada idea y ${TOTAL} recetas con su despensa, cada una con su manejo seguro.`,
  h1: 'Aajonus en crudo', ld: [persona],
  portada: `<div class="charola inicio" style="background-image:url(./img/portada.webp)"><div class="etiqueta grande"><h1>Aajonus Vonderplanitz, en crudo</h1><p class="lema">Comió carne cruda casi cuarenta años y enseñó a otros a hacerlo. Aquí está completo: lo que vivió, lo que enseñó, lo que cocinaba sin fuego y lo que no resultó cierto.</p>
<dl><div><dt>Nombre de nacimiento</dt><dd>John Richard Swigart</dd></div><div><dt>Producción</dt><dd>Denver, 17 de abril de 1947</dd></div><div><dt>Último día</dt><dd>Tailandia, 28 de agosto de 2013</dd></div><div><dt>Contenido</dt><dd>${TOTAL} recetas, ${D.ENSENANZAS.length} enseñanzas, 2 libros</dd></div></dl>
<p class="acciones"><a class="boton" href="./recetas/">Ver las recetas</a> <a class="boton claro" href="./vida/">Conocer su vida</a></p>
<div class="instrucciones"><h2>Instrucciones de manejo</h2><p>Carne, huevo y leche crudos pueden enfermar de gravedad. Embarazo, niños, mayores de 65 y defensas bajas: nada crudo de origen animal. <a href="./riesgos/">Lee los riesgos</a></p></div></div></div>`,
  cuerpo: (r) => `<section class="hoja termo" id="termometro"><h2>Toda su obra cabe en un termómetro</h2><p>Aajonus creía que el daño empieza cuando la comida se calienta. La microbiología dice que ahí empieza la seguridad. Recorre la escala y compara.</p>
<div class="escala" hidden><label for="grados">Temperatura</label><output id="grado" for="grados"></output><input type="range" id="grados" min="0" max="${D.GRADOS.length - 1}" step="1" value="3"><div class="topes" aria-hidden="true"><span>Congelado</span><span>Hervor</span></div></div>
<ol class="grados">${D.GRADOS.map(([g, t, el, hoy, f]) => `<li data-g="${signo(g)}"><h3><span>${signo(g)}</span> ${t}</h3><div class="dos"><div class="el"><h4>Él decía</h4><p>${el}</p></div><div class="hoy"><h4>Hoy se sabe</h4><p>${hoy}</p></div></div>${citas(f, r)}</li>`).join('')}</ol></section>
<section class="hoja ancha"><h2>${TOTAL} recetas por materia</h2><p>Diez fórmulas suyas con su fuente y ${TOTAL - catDe('formulas').recetas.length} escritas por nosotros con su despensa: sin harina, sin azúcar, sin sal añadida.</p>${mosaico(r)}</section>
<section class="hoja caminos"><h2>¿Por dónde empiezo?</h2><ul>
<li><a href="./ensenanzas/">Quiero entender qué enseñaba</a><p>Catorce ideas. Cada una con lo que él decía, lo que se sabe y lo que sirve para tu casa.</p></li>
<li><a href="./su-dia/">Quiero ver cómo comía en un día</a><p>De la carne de la mañana al licuado, y un armador para tu propio día.</p></li>
<li><a href="./conocete/">Quiero conocer mi propio cuerpo</a><p>Un cuaderno de siete días que se queda en tu teléfono.</p></li>
<li><a href="./legado/">Quiero saber qué dejó</a><p>Leyes, clubes, dos libros, un archivo enorme y un pleito.</p></li></ul></section>`,
});

// ---------- vida ----------
pagina({ ruta: 'vida', titulo: 'La vida de Aajonus Vonderplanitz, año por año', h1: 'Vida', materia: 'm-cordero',
  desc: 'De John Richard Swigart a Aajonus: infancia, cáncer, el viaje en bicicleta, los coyotes, Rawesome y su muerte en Tailandia. Separamos lo documentado de lo que contó él.',
  intro: 'Casi todo lo que se repite sobre él lo contó él mismo. Aquí va marcado: lo que solo tiene su palabra lleva la nota «según él».', ld: [persona],
  cuerpo: (r) => `<ol class="linea">${D.VIDA.map(([a, t, x, f, solo]) => `<li${solo ? ' class="solo"' : ''}><p class="anio">${a}</p><div><h2>${t}</h2>${solo ? '<p class="segun">Según él</p>' : ''}<p>${x}</p>${citas(f, r)}</div></li>`).join('')}</ol>
${sec('', 'Dos caras', `<p>Se usó de conejillo de indias desde joven y aprendió leyes por su cuenta para defender a granjeros. En sus últimos años vio conspiraciones en su contra y peleó con antiguos aliados. Las dos cosas están en su legado.</p><p>En 1997 un reportero especializado en cáncer recogió su dato de más de 200 pacientes curados. Nunca hubo expedientes que revisar.</p>${citas(['wiki'], r)}`)}` });

// ---------- enseñanzas ----------
pagina({ ruta: 'ensenanzas', titulo: 'Qué enseñaba Aajonus: 14 ideas de la Primal Diet, explicadas', h1: 'Enseñanzas', materia: 'm-miel',
  desc: 'Las 14 ideas centrales de la Primal Diet de Aajonus Vonderplanitz: qué decía, qué se sabe hoy y qué puedes aprovechar sin riesgo.',
  intro: 'Catorce ideas, contadas como él las explicaba, junto a lo que hoy se sabe y a lo que puedes llevarte a tu cocina.',
  cuerpo: (r) => `<nav class="hoja indice" aria-label="Las catorce ideas"><ol>${D.ENSENANZAS.map(([t]) => `<li><a href="#${slug(t)}">${t}</a></li>`).join('')}</ol></nav>${D.ENSENANZAS.map(([t, el, hoy, tu, f]) => `<section class="hoja idea" id="${slug(t)}"><h2>${t}</h2><div class="dos"><div class="el"><h3>Él decía</h3><p>${el}</p></div><div class="hoy"><h3>Hoy se sabe</h3><p>${hoy}</p></div></div><p class="llevate"><b>Para tu casa.</b> ${tu}</p>${citas(f, r)}</section>`).join('')}` });

// ---------- recetas ----------
pagina({ ruta: 'recetas', titulo: `${TOTAL} recetas al estilo de Aajonus: salsas, jugos, res, pescado y postres`, h1: `${TOTAL} recetas`, materia: 'm-res',
  desc: `Busca entre ${TOTAL} recetas inspiradas en la Primal Diet: jugos verdes, licuados, ${catDe('salsas').recetas.length} salsas, res, pescado, huevo, quesos y postres sin azúcar, con su manejo seguro.`,
  intro: 'Busca por ingrediente, quita lo que no comes y guarda las que quieras: con ellas se arma tu lista del súper.',
  cuerpo: (r) => `<section class="hoja buscador" id="buscador" hidden><h2>Buscar</h2><label for="q">Ingrediente o nombre</label><input id="q" type="search" autocomplete="off" placeholder="aguacate, salsa, mango…"><fieldset class="fichas"><legend>Quitar</legend>${[['huevo', 'Huevo'], ['lacteo', 'Lácteos'], ['nuez', 'Nueces y semillas'], ['ajonjoli', 'Ajonjolí'], ['miel', 'Miel'], ['carne', 'Res y cordero'], ['ave', 'Aves'], ['pescado', 'Pescado'], ['marisco', 'Marisco']].map(([v, t]) => `<label><input type="checkbox" name="sin" value="${v}"><span>${t}</span></label>`).join('')}</fieldset><label for="tiempo">Tiempo</label><select id="tiempo"><option value="99">El que sea</option><option value="5">5 minutos o menos</option><option value="10">10 minutos o menos</option><option value="15">15 minutos o menos</option></select><p id="cuantas" aria-live="polite"></p><ul class="resultados" id="resultados"></ul><button type="button" class="boton claro" id="mas" hidden>Ver más</button></section>
<section class="hoja guardadas" id="guardadas" hidden><h2>Tu recetario</h2><p id="g-vacio">Todavía no guardas nada. Toca «Guardar» en cualquier receta.</p><div id="g-lleno" hidden><ul class="resultados" id="g-lista"></ul><h3>Lista del súper</h3><ul id="super" class="super"></ul><p class="acciones"><button type="button" class="boton" id="copiar">Copiar lista</button> <a class="boton claro" id="mandar" href="https://wa.me/">Mandar por WhatsApp</a></p><p id="copiado" role="status"></p></div></section>
<section class="hoja ancha"><h2>Por materia</h2>${mosaico(r)}</section>
${sec('reglas', 'Reglas de este recetario', '<ul class="lista"><li>Sin sal, azúcar ni harina, como él. Si quieres sal, ponla: es tu plato.</li><li>Cada receta termina con su manejo. No es adorno: dice qué cocer, qué comprar pasteurizado y quién no debe comerla.</li><li>No hay aves, cerdo ni venado crudos, ni ostiones ni camarón sin cocer.</li><li>No publicamos cómo fermentar carne en frasco. <a href="../ensenanzas/#high-meat-carne-pasada">Aquí está la razón</a>.</li></ul>')}` });
for (const c of CATS) {
  const T = new Set(c.recetas.flatMap((r) => [...r.tags]));
  const reglas = [];
  if (T.has('carne')) reglas.push('<b>Res y cordero.</b> Cruda siempre tiene riesgo, aunque sea fresca y de confianza. La versión de menor riesgo es la pieza entera a 63 °C con 3 minutos de reposo; picada o molida, 71 °C.');
  if (T.has('ave')) reglas.push('<b>Aves.</b> 74 °C en el centro, medidos con termómetro.');
  if (c.id === 'pescado') reglas.push('<b>Pescado.</b> Congelado 7 días a −20 °C para matar parásitos. Las bacterias siguen ahí. Si no sabes cómo se congeló, cocínalo a 63 °C.');
  if (T.has('huevo')) reglas.push('<b>Huevo.</b> Pasteurizado cuando no lleva cocción.');
  if (T.has('lacteo')) reglas.push('<b>Lácteos.</b> Pasteurizados, también la mantequilla y el queso fresco.');
  if (T.has('nuez')) reglas.push('<b>Nueces y semillas.</b> Son alérgenos. Pregunta antes de invitar.');
  if (T.has('miel')) reglas.push('<b>Miel.</b> Nunca antes de cumplir 1 año.');
  if (['jugos', 'hidratacion'].includes(c.id)) reglas.push('<b>Hoja verde.</b> Con anticoagulantes o enfermedad de los riñones, consulta antes de tomar jugo a diario.');
  pagina({ ruta: 'recetas/' + c.id, h1: c.nombre, materia: c.id === 'formulas' ? 'portada' : 'm-' + c.materia,
    titulo: c.id === 'formulas' ? 'Fórmulas de Aajonus: lubricación, licuado, deportiva y jugo verde' : `${c.nombre}: ${c.recetas.length} recetas al estilo de Aajonus`,
    desc: `${c.recetas.length} recetas: ${c.recetas.slice(0, 3).map((x) => x.n.toLowerCase()).join(', ')} y más. ${c.id === 'formulas' ? 'Con ingredientes, cantidades y fuente.' : 'Con ingredientes, pasos y manejo seguro.'}`,
    intro: c.intro,
    ld: [{ '@type': 'ItemList', name: c.nombre, numberOfItems: c.recetas.length, itemListElement: c.recetas.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.n, url: `${BASE}recetas/${c.id}/#${x.id}` })) }],
    cuerpo: () => { const k = CATS.indexOf(c), s = CATS[(k + 1) % CATS.length]; return `<section class="hoja reglas"><h2>Antes de empezar</h2><p>Cada receta rinde ${c.rinde}. Cdta: 5 ml. Cda: 15 ml. Taza: 240 ml.</p><ul class="lista">${reglas.map((x) => `<li>${x}</li>`).join('')}</ul></section><div class="recetas">${c.recetas.map(receta).join('\n')}</div><p class="sigue"><a class="boton" href="../${s.id}/">Sigue: ${s.nombre}</a> <a class="boton claro" href="../">Todas las recetas</a></p>`; } });
}

// ---------- despensa ----------
pagina({ ruta: 'despensa', titulo: 'La despensa de Aajonus: 12 ingredientes, cómo elegirlos en México', h1: 'Despensa', materia: 'm-mantequilla',
  desc: 'Carne, huevo, leche, mantequilla sin sal, queso, miel, coco y hojas: para qué los usaba Aajonus, cómo comprarlos en México, guardarlos y manejarlos sin enfermarte.',
  intro: 'Doce ingredientes hacen todo su recetario. Para qué los quería, cómo comprarlos en México y cómo tratarlos.',
  cuerpo: (r) => `<div class="despensa">${D.DESPENSA.map(([t, m, el, compra, guarda, seguro]) => `<section id="${slug(t)}"><div class="muestra" style="background-image:url(${r}img/${m}.webp)" aria-hidden="true"></div><h2>${t}</h2><dl><dt>Él la quería para</dt><dd>${el}</dd><dt>Al comprar</dt><dd>${compra}</dd><dt>Al guardar</dt><dd>${guarda}</dd><dt>Manejo seguro</dt><dd>${seguro}</dd></dl></section>`).join('').replace(/Él la quería para/g, 'En su cocina')}</div>
${sec('', 'Lo que no entraba', '<p>Nada cocinado, procesado, con sal añadida ni pasteurizado. Dejar lo procesado es buena idea. Dejar lo pasteurizado, no.</p>' + citas(['wiki', 'pm-dia', 'cdc'], r))}` });

// ---------- su día ----------
pagina({ ruta: 'su-dia', titulo: 'Qué comía Aajonus en un día y cómo armar el tuyo', h1: 'Su día', materia: 'm-huevo',
  desc: 'El orden de un día en la Primal Diet según Aajonus: carne con mantequilla, jugo de apio, huevo, licuado y fruta con crema. Y un armador para tu propio menú.',
  intro: 'Publicó dos horarios: tres comidas de carne para metabolismo lento y dos para rápido. Este resumen junta el de tres con lo que cuentan sus seguidores.',
  cuerpo: (r) => `<ol class="linea dia">${[['Al despertar', 'Queso', 'Un trozo sin sal, solo, unos 10 minutos antes de lo demás.'], ['Primera comida', 'Carne con mantequilla', 'Cruda, a temperatura ambiente, sola o con salsa.'], ['Una hora después', 'Jugo verde', 'Casi todo apio, con una cucharada de grasa.'], ['Media mañana', 'Huevos', 'De uno en uno, cada media hora si había hambre.'], ['Mediodía', 'Segunda carne', 'Ave o pescado para alternar con la roja.'], ['Tarde', 'Fruta con crema', 'La única fruta del día, nunca sola.'], ['Más tarde', 'Tercera carne o licuado', 'El licuado podía reemplazarla.'], ['Noche', 'Algo a la mano', 'Decía no pasar más de cinco horas sin comer, ni dormido.']].map(([a, t, x]) => `<li><p class="anio">${a}</p><div><h2>${t}</h2><p>${x}</p></div></li>`).join('')}</ol>
${sec('', 'La cuenta', `<table><caption>Lo que proponía al día</caption><thead><tr><th scope="col">Alimento</th><th scope="col">Cantidad</th></tr></thead><tbody><tr><th scope="row">Carne cruda</th><td>450 g a 1.4 kg</td></tr><tr><th scope="row">Grasa: mantequilla, crema, coco, huevo, queso</th><td>225 a 680 g</td></tr><tr><th scope="row">Jugo verde</th><td>2 a 6 tazas</td></tr><tr><th scope="row">Fruta</th><td>Una vez, con grasa</td></tr></tbody></table><p>Son cantidades enormes. Las anotamos para entenderlo, no para copiarlo: con solo el mínimo de grasa ya rebasas varias veces la grasa saturada que se recomienda.</p>${citas(['pm-dia', 'aa-diet', 'guia', 'comio', 'aa-rec'], r)}`)}
<section class="hoja armador" id="armador"><h2>Arma tu día</h2><p>Un menú a tamaño humano con recetas de este sitio.</p><form id="a-f" hidden><fieldset class="fichas"><legend>Sin</legend>${[['huevo', 'Huevo'], ['lacteo', 'Lácteos'], ['nuez', 'Nueces y semillas'], ['carne', 'Res y cordero'], ['pescado', 'Pescado']].map(([v, t]) => `<label><input type="checkbox" value="${v}"><span>${t}</span></label>`).join('')}</fieldset></form><ol id="menu" class="resultados">${[['Al empezar', 'jugos', 0], ['Desayuno', 'huevos', 4], ['Comida', 'aves', 1], ['Colación', 'quesos', 0], ['Cena ligera', 'sopas', 0], ['Dulce', 'postres', 13]].map(([m, c, i]) => { const x = catDe(c).recetas[i]; return `<li><a href="../recetas/${c}/#${x.id}"><small>${m}</small><b>${x.n}</b></a></li>`; }).join('')}</ol><button type="button" class="boton" id="otro" hidden>Otro día</button></section>` });

// ---------- conócete ----------
const PREG = ['¿Qué comiste cuando tuviste más energía?', '¿Con qué te duermes más pesado?', '¿Tu antojo fue hambre, cansancio o ánimo?', '¿Cuánto aguantas bien entre comidas?', '¿Qué comida repetirías diario y cuál comes por costumbre?', '¿Cómo amaneces según la cena?', '¿Qué patrón se repitió y cuál fue casualidad?'];
pagina({ ruta: 'conocete', titulo: 'Conócete: cuaderno de 7 días para aprender de tu propio cuerpo', h1: 'Conócete', materia: 'm-verde',
  desc: 'Aajonus se usó a sí mismo como laboratorio. Este cuaderno de 7 días te ayuda a observar energía, sueño, digestión y ánimo, sin sus errores. Se guarda solo en tu teléfono.',
  intro: 'Él se usó de laboratorio toda la vida. Esa es quizá su mejor enseñanza, si se hace con cuidado: observar, anotar y no engañarse.',
  cuerpo: (r) => `${sec('', 'Cuatro reglas para no engañarte', '<ol class="lista"><li><b>Cambia una sola cosa.</b> Si cambias tres, no sabrás cuál fue.</li><li><b>Anota antes de opinar.</b> La memoria acomoda los datos a lo que esperabas.</li><li><b>Decide qué te haría cambiar de idea.</b> Aajonus leía todo malestar como limpieza; así, ninguna prueba podía contradecirlo.</li><li><b>Hay cosas que no se sienten.</b> Presión, azúcar, colesterol y anemia se miden en laboratorio.</li></ol>')}
${sec('', 'Una pregunta por día', `<ol class="siete">${PREG.map((p, i) => `<li><b>Día ${i + 1}</b> ${p}</li>`).join('')}</ol>`)}
<section class="hoja cuaderno" id="cuaderno" hidden><h2>Tu cuaderno</h2><p>Se guarda solo en este teléfono. Nadie más lo ve, y si borras los datos del navegador se pierde.</p><div class="dias" role="group" aria-label="Día">${PREG.map((_, i) => `<button type="button" data-dia="${i}" aria-pressed="${!i}">Día ${i + 1}</button>`).join('')}</div><form id="c-f"><p class="pregunta" id="c-p">${PREG[0]}</p>${[['energia', 'Energía'], ['sueno', 'Sueño'], ['digestion', 'Digestión'], ['animo', 'Ánimo']].map(([k, t]) => `<fieldset class="nivel"><legend>${t}, de 1 (mal) a 5 (muy bien)</legend>${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${k}" value="${n}"><span>${n}</span></label>`).join('')}</fieldset>`).join('')}<label for="c-c">Qué comí</label><textarea id="c-c" name="comida" rows="3"></textarea><label for="c-n">Qué noté</label><textarea id="c-n" name="nota" rows="3"></textarea></form><div id="resumen" class="resumen" aria-live="polite"></div><p class="acciones"><button type="button" class="boton" id="c-copiar">Copiar mi semana</button> <button type="button" class="boton claro" id="c-borrar">Borrar todo</button></p><p id="c-aviso" role="status"></p></section>
<noscript><p class="hoja">El cuaderno interactivo necesita JavaScript. En papel funciona igual: cuatro renglones por día, del 1 al 5.</p></noscript>
${sec('', 'Cuándo parar', '<p>Si anotar la comida te da ansiedad o culpa, o ya tuviste un trastorno alimentario, este ejercicio no es para ti. Si notas pérdida de peso sin razón, cansancio que no cede, sangre o dolor que vuelve, lleva tus notas a consulta: son muy útiles ahí.</p>')}` });

// ---------- riesgos ----------
pagina({ ruta: 'riesgos', titulo: 'Riesgos de la dieta cruda: quién no debe, temperaturas y señales de alarma', h1: 'Riesgos', materia: 'm-jitomate',
  desc: 'Carne, huevo y leche crudos: qué puede pasar, quién no debe comerlos, a qué temperatura cocinar cada cosa y cuándo ir a urgencias.',
  intro: 'Lo que hay que saber del otro lado. Léelo antes de servir algo crudo, sobre todo si cocinas para alguien más.',
  cuerpo: (r) => `${sec('quien', 'Quién no debe comer nada crudo de origen animal', `<ul class="lista"><li>Embarazadas: la Listeria puede causar aborto o la muerte del recién nacido.</li><li>Niños menores de 5 años. E. coli puede dañarles los riñones.</li><li>Personas de 65 años o más.</li><li>Quien tiene defensas bajas: cáncer en tratamiento, trasplante, VIH, diabetes, enfermedad del hígado o de los riñones.</li><li>Bebés menores de 1 año: además, nada de miel.</li></ul>${citas(['riesgo', 'fdaleche', 'stat'], r)}`)}
${sec('temperaturas', 'A qué temperatura', `<table><caption>Con termómetro, en la parte más gruesa</caption><thead><tr><th scope="col">Alimento</th><th scope="col">Llega a</th></tr></thead><tbody>${[['Res, cordero y cerdo en pieza', '63 °C y 3 min de reposo'], ['Carne molida', '71 °C'], ['Venado y otra caza', '71 °C'], ['Pollo, pavo y pato', '74 °C'], ['Pescado', '63 °C'], ['Pescado para servir crudo', '−20 °C por 7 días (solo parásitos)'], ['Refrigerador', '4 °C o menos']].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>${citas(['cdc', 'fda'], r)}`)}
${sec('leche', 'Leche cruda en números', `<p>De 2009 a 2014, en Estados Unidos, solo 3.2 % de la población tomaba leche sin pasteurizar y 1.6 % comía queso sin pasteurizar. Aun así, causaron 96 % de los enfermos por lácteos contaminados: unas 840 veces más que los pasteurizados.</p><p>La pasteurizada tampoco es infalible. En una revisión de 32 brotes de 2007 a 2020, los pasteurizados causaron menos enfermos y más muertes, casi siempre por Listeria. Refrigera y respeta la fecha.</p>${citas(['costard', 'seb'], r)}`)}
${sec('botulismo', 'Carne en frasco', `<p>La toxina del botulismo se forma sin aire. En Alaska los casos aumentan cuando la comida tradicional fermentada pasa de hoyos con pasto a frascos y bolsas de plástico. No confíes en el olor ni en el aspecto.</p>${citas(['eid'], r)}`)}
${sec('cuando', 'Cuándo ir al médico', '<div class="alarma"><h3>Urgencias, ahora: 911</h3><p>Visión doble o borrosa, párpados caídos, dificultad para tragar, hablar o respirar, debilidad que baja por el cuerpo.</p></div><h3>Consulta el mismo día</h3><ul class="lista"><li>Fiebre de más de 39 °C.</li><li>Sangre en el excremento.</li><li>Diarrea por más de 3 días.</li><li>Vómito que no deja retener líquidos.</li><li>Orinas muy poco, te mareas al pararte o tienes la boca muy seca.</li><li>Embarazo con fiebre, aunque parezca gripe.</li></ul><p>Di qué comiste crudo y cuándo. No esperes a que «termine la limpieza».</p>')}
${sec('cocina', 'Si aun así vas a servir algo crudo', '<ol class="lista"><li>Avísale a todos en la mesa y ten una versión cocida.</li><li>Compra pieza entera ese mismo día y mantenla bajo 4 °C.</li><li>Tabla y cuchillo solo para eso. Lávate las manos antes y después.</li><li>Pica al final, sirve y come enseguida. Tira lo que sobre.</li></ol><p>Esto baja el riesgo. No lo quita.</p>')}` });

// ---------- legado ----------
pagina({ ruta: 'legado', titulo: 'El legado de Aajonus: leche cruda, Rawesome, libros y archivo', h1: 'Legado', materia: 'm-leche',
  desc: 'Lo que dejó Aajonus Vonderplanitz: la venta de leche cruda en Los Ángeles, 80 clubes de comida, dos libros, cientos de charlas y una comunidad dividida.',
  intro: 'Dejó dos libros, una figura legal, un archivo enorme y una discusión que sigue abierta.',
  cuerpo: (r) => `${sec('derechos', 'El derecho a elegir qué comes', `<p>Su victoria más comprobable no fue médica, sino legal. En 2001 un informe suyo y del médico William Campbell Douglass II ayudó a terminar la prohibición de vender leche cruda en tiendas del condado de Los Ángeles.</p><p>Donde seguía prohibida inventó otra vía: que el club de consumidores rentara la vaca. Si el animal es del club, decía, el club decide si pasteuriza. Hacia 2010 su red tenía unos 80 clubes, algunos con más de mil miembros. Muchos granjeros amish firmaron sus contratos.</p><p>En 2012 un juez federal vio un arreglo parecido, el de un granjero de Pensilvania que ya había dejado su red, y lo llamó «mero subterfugio».</p>${citas(['wiki'], r)}`)}
${sec('rawesome', 'Rawesome, lo mejor y lo peor', `<p>El club de Venice juntó a famosos, enfermos y curiosos alrededor de comida que no se conseguía en otro lado. Lo catearon en 2010 y en 2011. Entre un cateo y otro, Aajonus demandó por 20 millones de dólares al encargado y a una proveedora. El club cerró, y varios de los suyos lo culparon a él.</p>${citas(['wiki', 'sw'], r)}`)}
${sec('libros', 'Sus libros', `<div class="libros"><article style="--c:#8E0E24"><h3>We Want to Live</h3><p>1997; segunda edición, 2005. 364 páginas.</p><p>La historia de su hijo, la suya y la dieta explicada enfermedad por enfermedad. Léelo como memoria: las curaciones no están comprobadas.</p></article><article style="--c:#1E5A35"><h3>The Recipe for Living Without Disease</h3><p>2002.</p><p>Cuatro volúmenes en uno: por qué crudo, cómo comer, recetas y digestión. Trae 82 salsas, tártara, ceviche, helados y pays.</p></article></div><p>En finés se publicaron como <i>Terveen elämän reseptit</i> (2009) y <i>Tahdomme elää terveinä</i> (2011). No encontramos edición oficial en español.</p>${citas(['ol', 'aa-rec'], r)}`)}
${sec('archivo', 'El archivo', `<p>Sus seguidores transcribieron sus charlas. AajonusNET dice reunir 352 textos, 136 de ellos sesiones de preguntas de 1998 a 2013. Está en inglés y es gratuito. Otra parte de sus papeles la guarda un grupo distinto, y hay quien los acusa de retener obra inédita.</p>${citas(['repo'], r)}<p>Si lees ese material, ten a la mano <a href="../riesgos/">la página de riesgos</a>: ahí las advertencias no aparecen.</p>`)}
${sec('critica', 'Lo que se le critica', `<ul class="lista"><li>Decía curar cáncer en más de 90 % de los casos y nunca publicó uno solo.</li><li>Usaba el título de doctor en nutrición. Un libro de 2009 reportó que no tenía formación acreditada.</li><li>Contó que saboteó el tratamiento de su hijo en terapia intensiva. Nadie debe imitarlo.</li><li>Dijo que la pandemia de influenza de 2009 era un engaño ligado a las vacunas.</li><li>Leía cualquier síntoma como mejoría.</li></ul>${citas(['wiki'], r)}`)}
${sec('queda', 'Lo que sí queda', '<ul class="lista"><li>Preguntar de dónde viene la comida y conocer a quien la produce.</li><li>Cocinar menos, con ingredientes enteros y sin paquete.</li><li>Una mesa sin azúcar ni harina que no se siente pobre: salsas, crema, fruta, hierbas.</li><li>Observar el propio cuerpo con paciencia.</li><li>Una pregunta política legítima: hasta dónde decide el Estado lo que un adulto come.</li></ul>')}` });

// ---------- preguntas ----------
const abs = (h) => h.replace(/href="\.\.\//g, `href="${BASE}`);
pagina({ ruta: 'preguntas', titulo: 'Preguntas sobre Aajonus Vonderplanitz y la Primal Diet', h1: 'Preguntas', materia: 'm-suero',
  desc: '¿Quién fue Aajonus? ¿Cura el cáncer? ¿Es paleo? ¿De qué murió? ¿Dónde están sus libros? Respuestas cortas con fuente y un glosario.',
  intro: 'Lo que más se busca sobre él, en corto. Al final, un glosario.',
  ld: [{ '@type': 'FAQPage', mainEntity: D.PREGUNTAS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: abs(a) } })) }],
  cuerpo: (r) => `<div class="hoja faq">${D.PREGUNTAS.map(([q, a, f]) => `<section id="${slug(q)}"><h2>${q}</h2><p>${a}</p>${citas(f, r)}</section>`).join('')}</div>${sec('glosario', 'Glosario', `<dl class="glosario">${D.GLOSARIO.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`)}` });

// ---------- fuentes ----------
const lf = (v) => `<ul class="fuentes">${Object.entries(FUENTES).filter(([, f]) => f[3] === v).map(([k, f]) => `<li id="${k}"><a href="${f[2]}">${f[0]}</a><p>${f[1]}</p></li>`).join('')}</ul>`;
pagina({ ruta: 'fuentes', titulo: 'Fuentes de Aajonus en crudo y cómo las usamos', h1: 'Fuentes', materia: 'm-nuez',
  desc: 'De dónde sale cada dato del sitio sobre Aajonus Vonderplanitz: qué leímos completo, qué consultamos por medio de un buscador y qué falta verificar.',
  intro: 'De dónde sale cada cosa y qué tan de cerca la vimos.',
  cuerpo: () => `${sec('', 'Leídas directamente', lf('d'))}${sec('', 'Consultadas por medio de un buscador', '<p>Estas páginas no las pudimos abrir completas: trabajamos con lo que el buscador mostró de ellas. Si vas a citar una cantidad, revisa el original.</p>' + lf('b'))}${sec('', 'Lo que falta verificar', '<ul class="lista"><li>Cantidades de las diez fórmulas contra los libros impresos. Las guías de seguidores no siempre coinciden.</li><li>Las fechas de su juventud, que vienen de su propio relato.</li><li>Su día de fallecimiento: casi todas las fuentes dicen 28 de agosto de 2013; alguna da el 23.</li></ul>')}${sec('', 'Cómo se hizo el recetario', `<p>Las ${TOTAL - 10} recetas que no son fórmulas suyas las redactamos para este sitio, con apoyo de inteligencia artificial, a partir de su despensa y de platos conocidos: tártara, ceviche, gazpacho, kibbeh. No están copiadas de su libro. No todas se han probado en cocina: ajusta a tu gusto y avísanos si algo no sale.</p>`)}` });

// ---------- archivos ----------
if (errores.length) { console.error([...new Set(errores)].join('\n')); process.exit(1); }
writeFileSync(join(RAIZ, 'js/recetas.json'), JSON.stringify({ cats: Object.fromEntries(CATS.map((c) => [c.id, c.nombre])), recetas: RECETAS.map((r) => ({ c: r.cat.id, i: r.id, n: r.n, m: r.min, g: r.ings, t: [...r.tags] })) }));
writeFileSync(join(RAIZ, 'manifest.webmanifest'), JSON.stringify({ name: 'Aajonus en crudo', short_name: 'En crudo', description: `Vida, enseñanzas y ${TOTAL} recetas`, lang: 'es-MX', start_url: './', scope: './', display: 'standalone', background_color: '#F3F6F4', theme_color: '#8E0E24', icons: [{ src: 'img/icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/icono-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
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
