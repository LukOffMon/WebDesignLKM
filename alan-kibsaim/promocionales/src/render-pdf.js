// Arma promocionales/imprimir.pdf (carta) y las vistas previas PNG.
// Uso, desde la raíz del repo:  python3 -m http.server 8765  y en otra terminal:
//   node alan-kibsaim/promocionales/src/render-pdf.js
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://localhost:8765/alan-kibsaim/promocionales/src/imprimir.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.resolve(__dirname, '..', 'imprimir.pdf'), width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });
  // OG del sitio (1200x630) hecho con la misma silueta
  const og = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await og.goto('http://localhost:8765/alan-kibsaim/promocionales/src/og.html', { waitUntil: 'networkidle' });
  await og.evaluate(() => document.fonts.ready);
  await og.screenshot({ path: path.resolve(__dirname, '..', '..', 'img', 'og.png') });
  await b.close();
  console.log('imprimir.pdf y img/og.png listos');
})();
