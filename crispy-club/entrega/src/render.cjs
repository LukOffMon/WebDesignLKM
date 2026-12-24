// PDF de imprenta. Uso: sirve el repo en http://localhost:8000 y corre: node crispy-club/entrega/src/render.cjs [url base]
// Requiere: npm i playwright (usa Google Chrome instalado)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage();
  await p.goto((process.argv[2] || 'http://localhost:8000/') + 'crispy-club/entrega/src/imprimibles.html', { waitUntil: 'networkidle' });
  await p.pdf({ path: path.join(__dirname, '..', 'imprimibles.pdf'), printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
