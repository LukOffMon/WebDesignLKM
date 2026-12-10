// Genera img/og.png e íconos PWA: node tests/generar-imagenes.cjs (con el repo servido en :8765)
const { chromium } = require('playwright');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/clabeo/';
const img = (n) => path.join(__dirname, '..', 'img', n);

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1300, height: 1300 }, deviceScaleFactor: 1 });
  await pagina.goto(BASE + 'tests/imagenes.html');
  await pagina.waitForFunction(() => document.body.dataset.listo === '1');
  await pagina.locator('#og').screenshot({ path: img('og.png') });
  await pagina.locator('#icono').screenshot({ path: img('icono-512.png') });
  const chica = await navegador.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 0.375 });
  await chica.goto(BASE + 'tests/imagenes.html');
  await chica.waitForFunction(() => document.body.dataset.listo === '1');
  await chica.locator('#icono').screenshot({ path: img('icono-192.png') });
  await navegador.close();
  console.log('img/og.png, img/icono-512.png, img/icono-192.png');
})();
