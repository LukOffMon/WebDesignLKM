// node jacobo-grinberg/_tools/construir.mjs
import { writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as D from './datos.mjs';
import { INGLES } from './ingles.mjs';
import { PAPEL } from './papel.mjs';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const { BASE, ESTADOS, FUENTES, SALAS, EXTRAS, GLOSARIO, LIBROS, TEMAS } = D;
const errores = [];
const Carta = createRequire(import.meta.url)('../js/contacto.js');
const pelar = s => s.replace(/<[^>]+>/g, '');
const attr = s => pelar(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const numF = Object.fromEntries(Object.keys(FUENTES).map((k, i) => [k, i + 1]));
const CORTO = { psi: 'Psi Encyclopedia', wes: 'Wikipedia', wen: 'Wikipedia (inglés)', uni: 'El Universal', inf: 'Infobae', jor: 'La Jornada Veracruz', amb: 'Ambach 2008', tha: 'Thaheld 2005', phy: 'Physics Essays 1994', prh: 'Penguin Random House' };
for (const k in FUENTES) CORTO[k] ??= FUENTES[k].s;
// folio: sale del texto, así que solo cambia si cambia la afirmación
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', folios = {}, uso = {};
let idioma = 'es', actual = null;
const abrev = id => slug(id || 'umbral').replace(/-/g, '').slice(0, 3).toUpperCase();
function folio(t) { const h = createHash('sha1').update(t).digest(); let f = abrev(actual) + '-' + [0, 1, 2].map(i => ABC[h[i] % ABC.length]).join(''); return f; }

function citas(fs, r) {
  return fs.map(f => { if (!FUENTES[f]) errores.push('Fuente inexistente: ' + f); return `<a href="${r}fuentes/#${f}">${CORTO[f]}</a>`; }).join(', ');
}
function dicho(x, r, tag = 'div') {
  if (x.estado !== 4 && !x.fuentes.length) errores.push('Sin fuente: ' + pelar(x.texto).slice(0, 80));
  const f = folio(pelar(x.texto)); if (folios[f] && folios[f] !== x.texto) errores.push('Folio repetido: ' + f); const otra = folios[f] === x.texto; folios[f] = x.texto;
  if (idioma === 'es') x.fuentes.forEach(k => { (uso[k] ??= new Map()).set(x.texto, x.fuentes.length === 1); });
  return `<${tag} class="dicho" data-c="${x.estado}"${otra ? '' : ` id="${f}"`} data-f="${f}"><p class="cert"><span>${(idioma === 'en' ? INGLES.estados : ESTADOS)[x.estado]}</span>${x.fuentes.length ? ` <small>${citas(x.fuentes, r)}</small>` : ''}</p><p>${x.texto}</p></${tag}>`;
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
  if (p.desarma) o += `<section class="desarma" aria-labelledby="dt"><h2 id="dt">La frase difícil, desarmada</h2><div>${D.PARTES.map(([a, b], i) => `<details name="frase"${i ? '' : ' open'}><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></section>`;
  if (p.simulador) o += `<section class="simulador" id="sim" hidden aria-labelledby="simt"><h2 id="simt">Arruga la red</h2><p>Arrastra los cerebros. Sube la coherencia y mira cómo sus ondas dejan de estorbarse.</p><canvas id="sim-c" role="img" aria-describedby="sim-d" aria-label="Malla con cerebros que la deforman al acercarse"></canvas><div class="perillas"><label>Cerebros <input type="range" id="s-n" min="1" max="5" value="2"></label><label>Coherencia <input type="range" id="s-c" min="0" max="100" value="60"></label><label>Intensidad <input type="range" id="s-i" min="0" max="100" value="60"></label></div><p id="sim-d" aria-live="polite"></p><p class="ayuda">Es una metáfora visual de su teoría, no una simulación física.</p></section>`;
  if (p.dias) o += `<ol class="dias">${p.dias.map(([d, t]) => `<li><b>${d}</b><span>de diciembre</span><p>${t}</p></li>`).join('')}</ol><p class="ayuda dias-f">Según ${citas(['inf', 'wes', 'psi'], r)}.</p>`;
  if (p.biblioteca) o += biblioteca(r);
  if (p.glosario) o += `<section class="nudos" id="nudos" hidden aria-labelledby="nt"><h2 id="nt">Amarra dos palabras</h2><p>Toca una y luego otra. El hilo dice cómo se relacionan.</p><div class="palabras"><svg aria-hidden="true"><path/></svg>${GLOSARIO.map(([t]) => `<button type="button" aria-pressed="false">${t}</button>`).join('')}</div><div role="status"><ol id="n-txt"></ol></div><script type="application/json" id="n-datos">${JSON.stringify(D.NUDOS)}</script></section>`;
  if (p.pruebas) o += readFileSync(join(RAIZ, '_tools/pruebas.html'), 'utf8');
  if (p.tapiz) o += tapiz(r);
  if (p.encorto) o += encorto(r);
  if (p.imprimir) o += PAPEL;
  if (p.familia) o += D.FAMILIA;
  if (p.partes) o += p.partes.map(([t, xs]) => `<section class="bloque"><h2>${t}</h2><div>${xs.map(x => typeof x === 'string' ? `<div class="nota"><p class="cert"><span>Comment</span> <small>by this site</small></p><p>${x.slice(2)}</p></div>` : dicho({ estado: x[0], texto: x[1], fuentes: x[2] }, r)).join('')}</div></section>`).join('') + `<p class="ayuda cierre">${p.cierre}</p>`;
  if (p.glosario) o += `<dl class="glosario">${GLOSARIO.map(([t, d, e, f]) => `<div id="${slug(t)}"><dt>${t}</dt><dd>${dicho({ estado: e, texto: d, fuentes: f }, r)}</dd></div>`).join('')}</dl>`;
  if (p.experimento) o += readFileSync(join(RAIZ, '_tools/experimento.html'), 'utf8');
  if (p.fuentes) o += fuentes(r);
  if (p.contacto) o += contacto();
  if (p.secciones) o += p.secciones.map(s => seccion(s, r)).join('');
  return o.replace('<!--mapa-->', mapa).replace('<!--contador-->', '<p class="contador" id="contador" hidden></p>');
}
function mapa() {
  const x = l => 60 + (l + 99.13) * 6.4, y = a => 285 - (a - 18) * 9.5, L = D.LUGARES, [cx, il, ny] = L.map(([, a, l]) => [x(l), y(a)]);
  const hilo = (a, b, k) => Array.from({ length: 5 }, (_, i) => `M${a[0].toFixed(0)} ${a[1].toFixed(0)}Q${((a[0] + b[0]) / 2).toFixed(0)} ${(Math.min(a[1], b[1]) - k + (i - 2) * 9).toFixed(0)} ${b[0].toFixed(0)} ${b[1].toFixed(0)}`).join('');
  return `<section class="lugares" aria-labelledby="lt"><h2 id="lt">Sus lugares, en un solo hilo</h2><svg viewBox="0 0 960 330" aria-hidden="true"><path class="h" d="${hilo(cx, il, 190)}${hilo(cx, ny, 70)}"/><path class="a" d="M${cx[0]} ${cx[1]}v44"/>${[cx, ny, il].map(q => `<circle cx="${q[0].toFixed(0)}" cy="${q[1].toFixed(0)}" r="9"/>`).join('')}<circle cx="${cx[0]}" cy="${cx[1] + 44}" r="6"/></svg><ol>${L.map(([n, , , t]) => `<li><strong>${n}.</strong> ${t}</li>`).join('')}</ol><p class="ayuda">Las distancias son proporcionales; Amatlán, en Morelos, está más cerca de lo que cabe dibujar. No publicamos domicilios. Según ${citas(['wes', 'wen', 'inf'], '../')}.</p></section>`;
}
function encorto(r) {
  const min = t => Math.max(1, Math.ceil(pelar(t).split(/\s+/).length / 170)), A = D.PERSONAL.corto[1].map(x => `<p>${x}</p>`).join(''), B = D.PERSONAL.medio[1].map(([h, ...ps]) => `<h3>${h}</h3>${ps.map(x => `<p>${x}</p>`).join('')}`).join('');
  const todo = SALAS.map(s => cuentaSala(s)).join(' ');
  return `<ul class="tiempos"><li><a href="#corta"><b>${min(A)}</b> minutos</a></li><li><a href="#calma"><b>${min(B)}</b> minutos</a></li><li><a href="${r}vida/"><b>${min(todo)}</b> minutos: las ocho salas</a></li></ul><article class="lectura" id="corta"><h2>${D.PERSONAL.corto[0]}</h2>${A}</article><article class="lectura" id="calma"><h2>${D.PERSONAL.medio[0]}</h2>${B}<p class="ayuda">Cada dato de esta página está en su sala, con su fuente y su nivel de certeza. Empieza por <a href="${r}vida/">Vida</a>.</p></article>`;
}
function cuentaSala(s) { return [s.h1, s.intro, ...(s.anios || []).map(a => a[1] + ' ' + a[2].texto), ...(s.niveles || []).flatMap(n => n[1].map(x => x.texto)), ...(s.secciones || []).flatMap(q => q.html ? [q.html] : [q.titulo, ...q.items.map(i => i.texto || i.nota || i.html || '')])].map(pelar).join(' '); }
function tapiz(r) {
  return `<noscript><p>El tapiz se teje con JavaScript y se guarda en tu teléfono. Sin él, las ocho salas se leen igual: <a href="${r}vida/">empieza por Vida</a>.</p></noscript><section class="tapiz" id="tapiz" hidden><figure><div id="tz-v"></div><figcaption id="tz-e" role="status"></figcaption></figure><div><h2 class="oculto">Tus salas</h2><ol id="tz-l"></ol><div class="roles"><a class="boton" id="tz-png" href="#" download="mi-tapiz.png">Bajar imagen</a><a class="boton suave" id="tz-svg" href="#" download="mi-tapiz.svg">Bajar SVG</a></div></div></section>
<section class="bloque" id="hilo49" hidden><h2>El hilo 49</h2><div><p>Tejiste las ocho salas. Queda un hilo sin teñir: el único que este sitio no escribió. Es tuyo.</p><form id="h49"><label class="campo">Tu pregunta sobre la mente <input id="h49-q" maxlength="80" autocomplete="off"></label><button class="boton" type="submit">Atarlo al tapiz</button></form></div></section>
<section class="bloque"><h2>Modo telar</h2><div><p>Las figuras del sitio, a pantalla completa y muy despacio. Para proyectar en un salón o dejarlo encendido.</p><p><button type="button" class="boton" id="b-telar" hidden>Encender el telar</button></p></div></section>
<section class="bloque"><h2>Lo que guarda este sitio</h2><div><p>Solo en este teléfono: tu tela, dónde miraste las figuras, el diario del experimento, tu pregunta y tus preferencias. No se envía a nadie.</p><p><button type="button" class="boton suave" id="b-borra" hidden>Destejer todo</button></p><p id="borra-e" role="status"></p></div></section>`;
}
function biblioteca(r) {
  return `<section class="guia" id="guia" hidden aria-labelledby="gt"><h2 id="gt">¿Por cuál empiezo?</h2><form id="guia-f">
<fieldset><legend>¿Qué te trajo aquí?</legend><label><input type="radio" name="q1" value="historia" checked> La historia de Pachita</label><label><input type="radio" name="q1" value="teoria"> La teoría</label><label><input type="radio" name="q1" value="practica"> La meditación</label><label><input type="radio" name="q1" value="ciencia"> El cerebro</label></fieldset>
<fieldset><legend>¿Cómo prefieres leer?</legend><label><input type="radio" name="q2" value="relato" checked> Que me cuenten</label><label><input type="radio" name="q2" value="denso"> Que me expliquen a fondo</label></fieldset>
<fieldset><legend>¿Lo quieres conseguir ya?</legend><label><input type="radio" name="q3" value="si" checked> Sí, en librería</label><label><input type="radio" name="q3" value="no"> Puedo buscarlo en bibliotecas</label></fieldset>
</form><p id="guia-r" class="recomienda" aria-live="polite"></p></section>
<div class="filtros" id="filtros" hidden role="group" aria-label="Filtrar por tema"><button type="button" aria-pressed="true" data-t="">Todos</button>${Object.entries(TEMAS).map(([k, v]) => `<button type="button" aria-pressed="false" data-t="${k}">${v}</button>`).join('')}</div>
<ol class="libros" id="libros">${LIBROS.map(([t, a, e, k, n, s]) => `<li id="${slug(t)}" data-t="${k}"${D.FICHAS[t]?.[0] ? ` style="--g:${Math.round(34 + D.FICHAS[t][0] * .11)}px"` : ' class="crudo"'}><details><summary><span class="lt">${t}</span><time datetime="${a}">${a}</time></summary><p>${e}, ${a}. ${TEMAS[k]}.${n ? ' ' + n : ''}</p>${donde(t, s)}</details></li>`).join('')}</ol>
<section class="rutas" aria-labelledby="rt"><h2 id="rt">Rutas de tres libros</h2><div>${D.RUTAS.map(([t, ls]) => `<div><h3>${t}</h3><ol>${ls.map(([l, m]) => `<li><a href="#${slug(l)}">${l.replace(/^.*?: /, '')}</a><span>${m}</span></li>`).join('')}</ol></div>`).join('')}</div></section>
<section class="bloque"><h2>Cómo creció una idea</h2><div>${[[1, '<strong>1975.</strong> El primer título ya habla de construir la realidad. La palabra «sintergia» todavía no aparece en ninguno.', ['wes', 'ola']], [1, '<strong>1976.</strong> Publica una teoría de convergencia y divergencia para explicar cómo se recupera lo aprendido. Es neurofisiología, sin red del espacio en el título.', ['ret']], [1, '<strong>1981.</strong> «Teoría sintérgica» aparece en el título de un artículo. El mismo año sale <cite>El espacio y la conciencia</cite>.', ['con', 'wes']], [1, '<strong>1991.</strong> La teoría le da nombre a un libro completo.', ['wes', 'psi']], [4, 'Cómo cambió la definición de <em>lattice</em> de un libro a otro. Haría falta citarlos con página y todavía no los hemos tenido en las manos.', []]].map(([e, t, f]) => dicho({ estado: e, texto: t, fuentes: f }, r)).join('')}</div></section>
<section class="bloque"><h2>Sobre esta lista</h2><div><div class="nota"><p class="cert"><span>Comentario</span> <small>de este sitio</small></p><p>Son ${LIBROS.length} títulos, tomados sobre todo de ${citas(['wes', 'psi'], r)}. Los años pueden variar entre ediciones, el tema lo asignamos nosotros por el título y la reedición la vimos en ${citas(['prh'], r)}. En el librero, el grosor de cada tomo sale de sus páginas según ${citas(['ola'], r)}; los que no tienen el dato van sin teñir. No ofrecemos copias: su obra tiene dueños y se consigue legalmente.</p></div></div></section>`;
}
function donde(t, s) {
  const f = D.FICHAS[t], n = D.REEDICION[t], o = [];
  if (f) o.push(`${f[0] ? f[0] + ' páginas. ' : ''}${f[1] ? 'ISBN ' + f[1] + '. ' : ''}<a href="https://openlibrary.org/works/${f[2]}" rel="noopener">Ficha en Open Library</a>.`);
  if (n) o.push(`<span class="hoy">Se consigue en librerías:</span> Penguin Random House${n[1] ? ', ' + n[1] : ''}, ISBN ${n[0]}.`); else if (s) o.push('<span class="hoy">Reeditado:</span> se consigue en librerías.'); else o.push('Búscalo en bibliotecas universitarias o de segunda mano.');
  return `<p>${o.join('</p><p>')}</p><p class="ayuda">Consultado el 26 de diciembre de 2026.</p>`;
}
function contacto() {
  const K = Object.entries(D.CARTAS), base = Carta.arma({ carta: D.CARTAS.duda, datos: {} });
  return `<script type="application/json" id="cartas">${JSON.stringify({ correo: D.CORREO, cartas: D.CARTAS, salas: publicas.map(t => [t.id || 'umbral', t.nombre]) })}</script>
<noscript><p>Escribe a <a href="${attr(Carta.enlace(D.CORREO, base))}">${D.CORREO}</a>. El enlace abre tu correo con el mensaje empezado.</p></noscript>
<section class="carta" id="carta" hidden><form id="carta-f"><fieldset class="tipos"><legend>¿De qué se trata?</legend>${K.map(([k, c], i) => `<label><input type="radio" name="tipo" value="${k}"${i ? '' : ' checked'}><span>${c[0]}</span></label>`).join('')}</fieldset>
<label class="campo">¿De qué sala? <select name="sala"><option value="">De todo el sitio</option>${publicas.map(t => `<option value="${t.id || 'umbral'}">${t.nombre}</option>`).join('')}</select></label>
<div id="carta-c"></div><label class="campo">Tu nombre, si quieres <input name="nombre" maxlength="80" autocomplete="name"></label>
<div class="roles"><a class="boton" id="carta-m" href="#">Abrir mi correo</a><button type="button" class="boton suave" id="carta-k">Copiar el mensaje</button></div><p class="ayuda" id="carta-e" role="status">Va para ${D.CORREO}.</p></form>
<figure><pre id="carta-v" tabindex="0" aria-label="Así se verá tu correo"></pre><figcaption>Así llega. Los hilos de arriba son 48, y al último siempre le falta un tramo.</figcaption></figure></section>`;
}
function fuentes(r) {
  return `${desacuerdo(r)}<ol class="fuentes">${Object.entries(FUENTES).map(([k, f]) => `<li id="${k}"><p>${f.u ? `<a href="${f.u}" rel="noopener">${f.t}</a>` : f.t}</p><p class="ayuda">${f.p ? '<b>De primera mano.</b> ' : ''}${f.n}</p></li>`).join('')}</ol>
<section class="bloque"><h2>Lo que falta comprobar</h2><div><ul class="falta"><li>El artículo de 1994 en su versión original.</li><li>Los textos completos de May (2001) y Sabell (2001): los conocemos por Ambach.</li><li>Si hubo uno o dos doctorados.</li><li>${D.VOZ}</li><li>Un texto sobre curanderos escrito desde sus pueblos.</li><li>El expediente de la desaparición. Lo que se dice de él viene de prensa y familia.</li><li>Los años y editoriales de los libros contra el catálogo de la Biblioteca Nacional.</li></ul></div></section>
<section class="bloque"><h2>Cómo leer las cuatro certezas</h2><div><ul class="falta"><li><strong>Consta:</strong> lo afirma al menos una de estas fuentes y no encontramos otra que lo contradiga. No es lo mismo que probado en un tribunal o un laboratorio.</li><li><strong>Él lo sostuvo:</strong> es una idea o un resultado suyo, contado por quien lo leyó.</li><li><strong>Se cuenta:</strong> testimonios y rumores.</li><li><strong>No se sabe:</strong> buscamos y no apareció, o las fuentes se contradicen.</li></ul></div></section>
<section class="bloque" id="bitacora"><h2>Qué ha cambiado</h2><div><ol class="cambios">${D.BITACORA.map(([f, t, x]) => `<li><time>${f}</time><strong>${t}</strong><p>${x}</p></li>`).join('')}</ol></div></section>
<section class="bloque" id="correcciones"><h2>Correcciones</h2><div><p>Si eres de su familia, trabajaste con él o encontraste un error, escríbenos a ${D.CORREO}. Lo de la familia se atiende primero.</p><p><a class="boton" href="${r}contacto/?tipo=correccion">Escribir una corrección</a></p><p class="ayuda">No usamos fotografías suyas porque no tenemos permiso de nadie. Este sitio no representa a la familia ni a sus editoriales.</p></div></section>`;
}
// cuántos datos cuelgan de cada fuente y cuántos dependen solo de ella
function desacuerdo(r) {
  const APOYO = { amb: ['phy', 'wac', 'sta'], tha: ['com', 'phy', 'sta', 'wac'], ra2: ['rad'], bil: ['gir'], psi: ['phy', 'con', 'boh'] };
  const xs = Object.keys(FUENTES).map(k => { const m = [...(uso[k] || new Map()).values()]; return [k, m.length, m.filter(Boolean).length]; }).sort((a, b) => b[1] - a[1]);
  xs.filter(x => !x[1]).forEach(x => errores.push('Fuente que nadie cita: ' + x[0]));
  const solos = xs.reduce((a, x) => a + x[2], 0), tot = new Set(Object.values(uso).flatMap(m => [...m.keys()])).size;
  return `<section class="desacuerdo" aria-labelledby="dq"><h2 id="dq">De qué hilo cuelga cada dato</h2><p>${solos} de ${tot} afirmaciones dependen de una sola fuente. Si esa fuente se equivoca, nosotros también. El nudo lleno es un dato que solo ella sostiene; el hueco lo comparte con otra.</p><ul>${xs.map(([k, n, s]) => `<li><a href="#${k}">${CORTO[k]}</a><span class="ns" role="img" aria-label="${n} ${n === 1 ? 'dato' : 'datos'}, ${s} ${s === 1 ? 'depende solo' : 'dependen solo'} de esta fuente">${'<i class="s"></i>'.repeat(s)}${'<i></i>'.repeat(n - s)}</span>${APOYO[k] ? `<small>Se apoya en ${APOYO[k].map(q => CORTO[q]).join(', ')}</small>` : ''}</li>`).join('')}</ul></section>`;
}
function ld(p) {
  const url = BASE + (p.id ? p.id + '/' : '');
  const persona = { '@type': 'Person', '@id': BASE + '#grinberg', name: 'Jacobo Grinberg Zylberbaum', alternateName: ['Jacobo Grinberg', 'Jacobo Grinberg-Zylberbaum'], birthDate: '1946-12-12', birthPlace: { '@type': 'Place', name: 'Ciudad de México, México' }, jobTitle: 'Neurofisiólogo y psicólogo', knowsAbout: ['Teoría sintérgica', 'Psicofisiología', 'Conciencia', 'Chamanismo'], sameAs: [FUENTES.wes.u, FUENTES.wen.u, FUENTES.psi.u] };
  const g = [{ '@type': 'WebPage', '@id': url, url, name: p.title, description: p.desc, inLanguage: p.idioma || 'es-MX', dateModified: D.FECHA, about: { '@id': BASE + '#grinberg' }, isPartOf: { '@type': 'WebSite', '@id': BASE + '#sitio', name: 'Grinberg, 48 hilos', url: BASE } }, persona];
  if (p.id) g.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Jacobo Grinberg', item: BASE }, { '@type': 'ListItem', position: 2, name: p.nombre, item: url }] });
  if (p.biblioteca) g.push({ '@type': 'ItemList', name: 'Libros de Jacobo Grinberg', itemListElement: LIBROS.map((l, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Book', name: l[0], datePublished: String(l[1]), publisher: { '@type': 'Organization', name: l[2] }, author: { '@id': BASE + '#grinberg' } } })) });
  if (p.glosario) g.push({ '@type': 'DefinedTermSet', name: 'Términos de la teoría sintérgica', hasDefinedTerm: GLOSARIO.map(([t, d]) => ({ '@type': 'DefinedTerm', name: t, description: d, url: url + '#' + slug(t) })) });
  if (p.id === 'laboratorio') g.push({ '@type': 'ScholarlyArticle', name: 'The Einstein-Podolsky-Rosen Paradox in the Brain: The Transferred Potential', datePublished: '1994', isPartOf: { '@type': 'Periodical', name: 'Physics Essays' }, pagination: '422-428', author: { '@id': BASE + '#grinberg' } });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}
const publicas = [...SALAS, ...EXTRAS], todas = [...SALAS, ...EXTRAS.filter(e => !e.fuentes), INGLES, ...EXTRAS.filter(e => e.fuentes)];
const FIGURAS = { nombre: 'El nombre Jacobo Grinberg, formado con hilos que se destuercen.', '48': 'El número 48 tejido con hilos.', ojo: 'Un ojo abierto hecho de hilos.', cabezas: 'Dos cabezas de perfil frente a frente, con ondas entre ellas.', mano: 'Una mano abierta con una espiral en la palma.', libro: 'Un libro abierto hecho de hilos.', ondas: 'Círculos que se abren como ondas en el agua.', dos: 'Dos cabezas de perfil frente a frente, con ondas entre ellas.', hueco: 'Cuarenta y ocho hilos grises que rodean un hueco vacío. El último está cortado.' };
function pagina(p) {
  actual = p.id; idioma = p.idioma || 'es'; const en = idioma === 'en', r = p.id ? '../' : './', url = BASE + (p.id ? p.id + '/' : '');
  const i = SALAS.indexOf(p), sig = i >= 0 && i < SALAS.length - 1 ? SALAS[i + 1] : null;
  const contenido = cuerpo(p, r), hayDial = /class="dicho"/.test(contenido) && !en;
  const js = ['red', 'app', ...(/class="dicho"/.test(contenido) || !p.id ? ['revisar'] : []), ...(i >= 0 || p.tapiz ? ['tejido'] : []), ...(p.tapiz ? ['tapiz'] : []), ...(p.pruebas ? ['pruebas'] : []), ...(p.glosario ? ['nudos'] : []), ...(p.imprimir ? ['imprimir'] : []), ...(p.simulador ? ['simulador'] : []), ...(p.biblioteca ? ['biblioteca'] : []), ...(p.experimento ? ['experimento'] : []), ...(p.contacto ? ['contacto'] : [])];
  const nav = `<nav class="salas" aria-label="Salas"><ol>${SALAS.map(s => `<li><a href="${s.id ? r + s.id + '/' : r}" data-sala="${s.id || 'umbral'}"${s === p ? ' aria-current="page"' : ''}>${s.nombre}</a></li>`).join('')}</ol></nav>`;
  const portada = !p.id ? `<section class="silla" id="silla" hidden><svg viewBox="0 0 120 170" aria-hidden="true"><path d="M28 6v158M92 90v74M28 92h64M28 12h0M28 24h34M28 42h34M28 60h34M62 6v86M44 92v60M76 92v60"/></svg><p></p></section><section class="entradas" aria-label="Por dónde seguir"><ul>
<li><a href="teoria/">¿Qué es la teoría sintérgica?</a><p>En tres niveles, desde los diez años.</p></li>
<li><a href="ausencia/">¿Qué le pasó?</a><p>Lo que consta, separado de lo que se cuenta.</p></li>
<li><a href="biblioteca/">¿Qué libro leo primero?</a><p>${LIBROS.length} títulos y tres preguntas.</p></li>
<li><a href="experimento/">¿Y si lo probamos?</a><p>Dos teléfonos, cinco minutos y medio.</p></li>
<li><a href="pruebas/">¿Cómo se engaña a un laboratorio?</a><p>Seis piezas para tocar.</p></li>
<li><a href="en-corto/">¿Tienes dos minutos?</a><p>La historia completa, corta.</p></li></ul></section>
<section class="bloque certezas"><h2>Aquí cada dato dice qué tan seguro es</h2><p>Sobre él circulan hechos, teorías y leyendas en el mismo tono. En este sitio van separados, y puedes elegir hasta dónde creer.</p><ul>${[[1, 'Nació el 12 de diciembre de 1946.', ['psi']], [2, 'El cerebro deforma la red del espacio.', ['psi']], [3, 'Faltaban sus manuscritos y sus discos duros.', ['inf']], [4, 'Dónde está.', []]].map(([e, t, f]) => `<li>${dicho({ estado: e, texto: t, fuentes: f }, r)}</li>`).join('')}</ul></section>` : '';
  const dial = hayDial || !p.id ? `<form class="dial" id="dial" hidden><fieldset><legend>¿Hasta dónde quieres creer?</legend>${[1, 2, 3, 4].map(n => `<label data-c="${n}"><input type="radio" name="certeza" value="${n}"${n === 4 ? ' checked' : ''}><span>${ESTADOS[n]}</span></label>`).join('')}</fieldset><output id="cuantas"></output></form>` : '';
  return `<!DOCTYPE html>
<html lang="${en ? 'en' : 'es-MX'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title}</title>
<meta name="description" content="${attr(p.desc)}">
<link rel="canonical" href="${url}">${!p.id || en ? `
<link rel="alternate" hreflang="es-MX" href="${BASE}">
<link rel="alternate" hreflang="en" href="${BASE}en/">
<link rel="alternate" hreflang="x-default" href="${BASE}">` : ''}
<meta name="theme-color" content="${/ausencia|familia/.test(p.id) ? '#E4E1DE' : '#3A0B22'}">
<meta property="og:type" content="article">
<meta property="og:locale" content="${en ? 'en_US' : 'es_MX'}">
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
<a class="saltar" href="#contenido">${en ? 'Skip to content' : 'Ir al contenido'}</a>
<header class="barra"><a class="marca" href="${r}">Grinberg, 48 hilos</a><div class="mandos">${en ? '' : '<button type="button" id="b-buscar" hidden>Buscar</button>'}${/ausencia|familia/.test(p.id) ? '' : '<button type="button" id="b-sonido" aria-pressed="false" hidden>' + (en ? 'Sound' : 'Sonido') + '</button>'}<button type="button" id="b-simple" aria-pressed="false" hidden>${en ? 'Plain view' : 'Lectura simple'}</button></div>${nav}</header>
<main id="contenido">
<div class="cabeza"><canvas class="telar" data-figura="${p.figura}" role="img" aria-label="${en ? 'The name Jacobo Grinberg woven from 48 threads.' : FIGURAS[p.figura] || `La palabra ${p.figura} tejida con hilos.`}"></canvas><div class="dicta"><h1>${p.h1}</h1><p class="intro">${p.intro}</p></div></div>
<div class="cuerpo">${portada}${contenido}</div>
${sig ? `<p class="sigue"><a href="${r}${sig.id}/"><small>Sigue el hilo</small> ${sig.nombre}</a></p>` : p.id === 'eco' ? `<p class="final" id="final">El hilo 48 no se termina de tejer.</p>` : en ? '' : `<p class="sigue"><a href="${r}"><small>Regresa al</small> Umbral</a></p>`}
</main>
${dial}
<footer class="pie"><ul>${EXTRAS.map(e => `<li><a href="${r}${e.id}/"${e === p ? ' aria-current="page"' : ''}>${e.nombre}</a></li>`).join('')}<li>${en ? `<a href="${r}" hreflang="es" lang="es">Español</a>` : `<a href="${r}en/" hreflang="en" lang="en">English</a>`}</li></ul>${en ? `<p>Independent cultural site. It does not represent Jacobo Grinberg’s family or publishers, and nothing here is medical advice. <a href="mailto:${D.CORREO}?subject=${encodeURIComponent('[48 hilos EN] Question')}">Write to us</a>.</p><p>Made in Aguascalientes, Mexico, by <a href="https://lukoffmon.github.io/LKMLPR/">LKM’r Company</a>. No cookies, no tracking.</p>` : `<p>Sitio cultural independiente. No representa a la familia ni a las editoriales de Jacobo Grinberg, y nada aquí es consejo médico. <a href="${r}contacto/?sala=${p.id || 'umbral'}">Dudas y correcciones</a>.</p><p>Hecho en Aguascalientes por <a href="https://lukoffmon.github.io/LKMLPR/">LKM’r Company</a>. Sin cookies ni rastreo.</p>`}</footer>
${en ? '' : `<dialog id="buscador" aria-labelledby="bt"><form method="dialog"><h2 id="bt">Buscar</h2><button class="cerrar" value="x">Cerrar</button></form><label for="bq">Palabra, libro, año o persona</label><input id="bq" type="search" autocomplete="off" spellcheck="false"><ul id="br"></ul><p id="bn" class="ayuda" aria-live="polite"></p></dialog>`}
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
for (const p of publicas) {
  idx.push([p.id || 'umbral', p.nombre, p.h1 + ' ' + p.intro, p.id ? p.id + '/' : '']);
  for (const [a, t, x] of p.anios || []) idx.push(['vida', `${a}: ${t}`, pelar(x.texto), `vida/#a${a}`]);
  for (const s of p.secciones || []) if (s.titulo) idx.push([p.id, s.titulo, s.items.map(i => pelar(i.texto || i.nota || i.html || '')).join(' '), p.id + '/']);
}
for (const [t, d] of GLOSARIO) idx.push(['glosario', t, d, 'glosario/#' + slug(t)]);
for (const [t, a, e, k, n] of LIBROS) idx.push(['biblioteca', t, `${a} ${e} ${TEMAS[k]} ${n || ''}`, 'biblioteca/#' + slug(t)]);
writeFileSync(join(RAIZ, 'js/indice.json'), JSON.stringify(idx));
writeFileSync(join(RAIZ, 'js/fuentes.json'), JSON.stringify(Object.fromEntries(Object.entries(FUENTES).map(([k, f]) => [k, [CORTO[k], f.t, f.u || '', f.n, f.p || 0]]))));
writeFileSync(join(RAIZ, 'guiones.md'), '# Guiones para grabar\n\nSe generan con construir.mjs. Los lee una persona real, que firma con su nombre. No se clona ninguna voz.\nCuando existan, los audios van en `audio/<sala>.mp3`.\n\n' + SALAS.map(s => `## ${s.nombre}\n\n${s.h1}.\n\n${s.intro}\n\n` + [...(s.anios || []).map(a => `${a[0]}. ${a[1]}. ${pelar(a[2].texto)}`), ...(s.niveles || []).flatMap(n => [n[0] + ':', ...n[1].map(x => pelar(x.texto))]), ...(s.secciones || []).filter(q => !q.html).flatMap(q => [q.titulo + '.', ...q.items.filter(i => i.texto || i.nota).map(i => `(${i.estado ? ESTADOS[i.estado] : 'Comentario'}) ${pelar(i.texto || i.nota)}`)])].join('\n\n')).join('\n\n') + '\n');
writeFileSync(join(RAIZ, 'manifest.webmanifest'), JSON.stringify({ name: 'Jacobo Grinberg, 48 hilos', short_name: 'Grinberg', lang: 'es-MX', start_url: './', scope: './', display: 'standalone', background_color: '#3A0B22', theme_color: '#3A0B22', icons: [{ src: 'img/icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/icono-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
// service worker: la versión sale del contenido, así que siempre cambia cuando debe
const lista = []; (function ve(d) { for (const f of readdirSync(d)) { const q = join(d, f); if (f.startsWith('_') || /\.md$/.test(f) || f === 'sw.js' || f === 'LICENCIAS.txt' || /^og/.test(f)) continue; statSync(q).isDirectory() ? ve(q) : lista.push(relative(RAIZ, q)); } })(RAIZ);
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
