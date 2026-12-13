// Escribe la caja de herramientas dentro de index.html (entre <!-- catalogo:inicio --> y <!-- catalogo:fin -->)
// desde herramientas.js, para que se vea sin JavaScript y la indexen buscadores e IA.
// Uso: node desarrollo-web/_tools/catalogo.mjs   (correrlo cada vez que cambie herramientas.js)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const dir = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const L = createRequire(import.meta.url)(path.join(dir, 'herramientas.js'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const grupos = [
  ['base', 'Base: va en todo sitio', 'Sin costo extra y sin excepción.'],
  ['sitio', 'Del sitio: se construyen adentro', 'Se incluyen en el desarrollo cuando aplican. Sin mensualidad.'],
  ['servicio', 'Servicios LKM’r: con mensualidad', 'Productos propios que se conectan al sitio.'],
];
let h = '\n';
for (const [tipo, titulo, nota] of grupos) {
  h += `  <h3 class="caja-t">${esc(titulo)}</h3>\n  <p class="caja-n">${esc(nota)}</p>\n  <div class="caja caja-${tipo}">\n`;
  for (const x of L.HERRAMIENTAS.filter((x) => x.tipo === tipo)) {
    h += `    <article class="hta" id="h-${x.id}">\n      <h4>${esc(x.nombre)}</h4>\n      <p>${esc(x.que)}</p>\n`;
    if (x.sirve) h += `      <dl><dt>Sirve</dt><dd>${esc(x.sirve)}</dd><dt>No sirve</dt><dd>${esc(x.noSirve)}</dd></dl>\n`;
    if (x.precio) h += `      <p class="hta-precio">${esc(x.precio)}</p>\n`;
    if (x.estadoReal) h += `      <p class="hta-estado"><span class="er er-${x.estadoReal}">${esc(L.ESTADO_TXT[x.estadoReal])}</span> <b>Hoy:</b> ${esc(x.hoy)} <b>Falta:</b> ${esc(x.falta)}</p>\n`;
    if (x.href) h += `      <a class="hta-link" href="${esc(x.href)}">Ver ${esc(x.nombre)}</a>\n`;
    if (x.visto) h += `      <p class="hta-visto">Visto en: ${x.visto.map(([n, u]) => (u ? `<a href="${esc(u)}">${esc(n)}</a>` : esc(n))).join(' · ')}</p>\n`;
    h += '    </article>\n';
  }
  h += '  </div>\n';
}
const f = path.join(dir, 'index.html');
const s = fs.readFileSync(f, 'utf8');
const a = '<!-- catalogo:inicio -->', b = '<!-- catalogo:fin -->';
if (!s.includes(a) || !s.includes(b)) throw new Error('Faltan los marcadores del catálogo en index.html');
fs.writeFileSync(f, s.slice(0, s.indexOf(a) + a.length) + h + '  ' + s.slice(s.indexOf(b)));
console.log('Catálogo escrito: ' + L.HERRAMIENTAS.length + ' herramientas (versión ' + L.VERSION + ')');
