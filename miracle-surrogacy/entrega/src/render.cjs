// Genera img/og.jpg, img/og-es.jpg y entrega/redes/*.jpg. Uso: node miracle-surrogacy/entrega/src/render.cjs (requiere Playwright)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 } }), R = path.join(__dirname, '../..');
  await p.goto('file://' + path.join(__dirname, 'imagenes.html')); await p.evaluate(() => document.fonts.ready);
  for (const id of ['og', 'og-es', 'post-1', 'post-2', 'post-3', 'story-1']) await p.locator('#' + id).screenshot({ path: path.join(R, id.startsWith('og') ? 'img' : 'entrega/redes', id + '.jpg'), type: 'jpeg', quality: 86 });
  await b.close();
})();
