// Genera imprimibles.pdf, tarjeta-mesa.png y vistas previas desde src/imprimibles.html.
// Uso (desde la raíz del repo):
//   python3 nozomi-sushi/entrega/src/qr.py     # QR (solo si cambia la URL)
//   node nozomi-sushi/entrega/src/render.js    # PDF y PNG
const path = require('path');
const { chromium } = require('playwright');
const SRC = __dirname, OUT = path.resolve(SRC, '..');
const url = 'file://' + path.join(SRC, 'imprimibles.html');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const ok = await p.evaluate(async () => (await document.fonts.load('900 20px "Zen Old Mincho"', 'Nuestra carta')).length > 0);
  if (!ok) throw new Error('no cargó Zen Old Mincho');
  await p.pdf({ path: path.join(OUT, 'imprimibles.pdf'), preferCSSPageSize: true, printBackground: true });
  console.log('ok imprimibles.pdf');
  // Tarjeta de mesa sola a 300 dpi (4 x 6 in = 1200 x 1800 px).
  const hi = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 3.125 });
  await hi.goto(url, { waitUntil: 'networkidle' });
  await hi.evaluate(() => document.fonts.ready);
  await hi.locator('[data-card]').screenshot({ path: path.join(OUT, 'tarjeta-mesa.png') });
  console.log('ok tarjeta-mesa.png');
  // Vista previa de cada hoja (para revisar o mandar por WhatsApp).
  const pv = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 1.25 });
  await pv.goto(url, { waitUntil: 'networkidle' });
  await pv.evaluate(() => document.fonts.ready);
  const pages = await pv.locator('.page').all();
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(OUT, `vista-${i + 1}.jpg`), type: 'jpeg', quality: 82 });
  console.log('ok vistas', pages.length);
  await b.close();
})();
