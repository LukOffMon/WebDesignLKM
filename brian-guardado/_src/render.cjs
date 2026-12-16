// Regenera el PDF, la miniatura del CV y la imagen para compartir (og.png).
// Uso: node brian-guardado/_src/render.cjs   (requiere playwright)
const path = require('path');
const { chromium } = require('playwright');
const dir = path.resolve(__dirname, '..');
const url = (f) => 'file://' + path.join(__dirname, f);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(url('cv-pdf.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(dir, 'CV-Brian-Guardado-Melendez.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.emulateMedia({ media: 'print' });
  await p.setViewportSize({ width: 794, height: 1123 });
  const m = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 0.6 });
  await m.goto(url('cv-pdf.html'));
  await m.emulateMedia({ media: 'print' });
  await m.evaluate(() => document.fonts.ready);
  await m.screenshot({ path: path.join(dir, 'img', 'cv-mini.png'), clip: { x: 0, y: 0, width: 794, height: 1123 } });
  const o = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await o.goto(url('og.html'));
  await o.evaluate(() => document.fonts.ready);
  await o.waitForTimeout(300);
  await o.screenshot({ path: path.join(dir, 'img', 'og.png') });
  await b.close();
})();
