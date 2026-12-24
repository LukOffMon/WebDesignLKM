// Genera img/og.jpg, card/miracle-qr.png, entrega/redes/*.jpg y entrega/tarjeta-impresa.pdf. Uso: node miracle-surrogacy/entrega/src/render.cjs (requiere Playwright)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 } }), R = path.join(__dirname, '../..');
  await p.goto('file://' + path.join(__dirname, 'imagenes.html')); await p.evaluate(() => document.fonts.ready);
  for (const id of ['og', 'post-1', 'post-2', 'post-3', 'story-1']) await p.locator('#' + id).screenshot({ path: path.join(R, id.startsWith('og') ? 'img' : 'entrega/redes', id + '.jpg'), type: 'jpeg', quality: 86 });
  await p.locator('#qr').screenshot({ path: path.join(R, 'card/miracle-qr.png') });
  await p.goto('file://' + path.join(__dirname, 'tarjeta.html')); await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(R, 'entrega/tarjeta-impresa.pdf'), preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
