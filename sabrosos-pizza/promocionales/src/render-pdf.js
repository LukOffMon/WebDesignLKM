// Arma promocionales/imprimir.pdf (carta, listo para imprenta).
// Uso, desde la raíz del repo:  python3 -m http.server 8765  y en otra terminal:
//   node sabrosos-pizza/promocionales/src/render-pdf.js
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://localhost:8765/sabrosos-pizza/promocionales/src/imprimir.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.resolve(__dirname, '..', 'imprimir.pdf'), width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });
  await b.close();
  console.log('imprimir.pdf listo');
})();
