// Dibuja las imágenes para compartir (img/og/*.jpg, 1200x630). Necesita Playwright instalado en la máquina.
// Uso: node no-se-olvida/_tools/og.mjs
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ERAS, CASOS } from './datos/mexico.mjs';
import { MUNDO } from './datos/mundo.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const COLOR = { gris: '#4b5170', pri: '#0b6a3f', pan: '#1b4fc0', morena: '#84203f' };
const fuente = fs.readFileSync(path.join(RAIZ, 'fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2')).toString('base64');
const base = `<style>@font-face{font-family:P;src:url(data:font/woff2;base64,${fuente});font-weight:1 1000}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;font-family:P;overflow:hidden;display:flex;flex-direction:column;background:#f8faf9}
.a{flex:1;padding:44px 60px 0;display:flex;flex-direction:column;justify-content:center;color:var(--c)}
.y{font-size:76px;font-weight:900;color:#12163a;line-height:1}h1{font-weight:900;line-height:.84;text-transform:uppercase;letter-spacing:-.01em;text-wrap:balance;filter:url(#b)}
.k{font-size:44px;font-weight:700;color:#12163a;margin-top:20px;line-height:1}.k b{font-weight:900;color:#cf1f3a}
.b{background:var(--c);color:#fff;height:104px;padding:0 60px;display:flex;align-items:center;justify-content:space-between;font-size:44px;font-weight:700}.b b{font-weight:900;font-size:62px;color:#ffc728}</style>
<svg width="0" height="0" style="position:absolute"><filter id="b"><feTurbulence type="fractalNoise" baseFrequency=".035 .09" numOctaves="3" seed="4" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="7"/></filter></svg>`;
const eras = Object.fromEntries(ERAS.map((e) => [e.id, e]));
const nav = await chromium.launch();
const p = await nav.newPage({ viewport: { width: 1200, height: 630 } });
fs.mkdirSync(path.join(RAIZ, 'img/og'), { recursive: true });
async function hace(id, html) {
  await p.setContent(base + html);
  await p.evaluate(async () => {
    await document.fonts.load('900 50px P'); await document.fonts.ready;
    const h = document.querySelector('h1[data-max]'); if (!h) return;
    let t = +h.dataset.max; const lim = +h.dataset.alto;
    do { h.style.fontSize = t + 'px'; t -= 4; } while (t > 40 && (h.offsetHeight > lim || h.scrollWidth > h.clientWidth));
  });
  await p.screenshot({ path: path.join(RAIZ, `img/og/${id}.jpg`), type: 'jpeg', quality: 78 });
}
await hace('portada', `<style>body{background:#1d2c8f}.r{position:absolute;inset:0 0 auto;height:285px;background:#eef1f0;clip-path:polygon(0 0,100% 0,100% 78%,93% 90%,85% 80%,76% 99%,67% 84%,58% 93%,47% 79%,39% 96%,28% 85%,19% 98%,9% 82%,0 94%)}</style><div class="r"></div>
<div style="position:absolute;left:58px;top:30px;font-size:172px;font-weight:900;color:#cf1f3a;white-space:nowrap;transform-origin:0 0;transform:scaleX(.98);filter:url(#b)">AQUÍ NO PASÓ NADA</div>
<div style="position:absolute;left:52px;top:282px;font-size:284px;line-height:.85;font-weight:900;color:#ffc728">No se olvida</div>
<div style="position:absolute;left:60px;bottom:22px;font-size:46px;font-weight:700;color:#eef1f0">${CASOS.length} abusos de poder en México. Lo que dijeron y lo que pasó.</div>`);
await hace('mundo', `<body style="--c:#1d2c8f"><div class="a"><h1 data-max="200" data-alto="420">El poder sin límites no tiene ideología</h1></div><div class="b"><span>${MUNDO.length} casos del mundo</span><b>No se olvida</b></div>`);
for (const c of [...CASOS, ...MUNDO]) {
  const e = eras[c.era], col = e ? COLOR[e.partido] : '#1d2c8f';
  await hace(c.id, `<body style="--c:${col}"><div class="a"><p class="y">${c.f.slice(0, 4)}</p><h1 data-max="290" data-alto="${c.cifra ? 300 : 360}">${c.t}</h1>${c.cifra ? `<p class="k"><b>${c.cifra[0]}</b> ${c.cifra[1]}</p>` : ''}</div><div class="b"><span>${c.lugar.length > 44 ? c.lugar.split(',').pop().trim() : c.lugar}</span><b>No se olvida</b></div>`);
}
await nav.close();
console.log('Imágenes listas');
