// PDF de imprenta, PNG de cada QR, imagen para compartir, íconos y verificación de que cada QR abre la URL correcta.
// Uso: node don-mostacho/entrega/src/render.cjs   (requiere playwright y python3 con opencv-python-headless)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const E = path.join(__dirname, '..'), IMG = path.join(__dirname, '..', '..', 'img');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'imprimibles.html')); await p.waitForTimeout(800);
  await p.pdf({ path: path.join(E, 'imprimibles.pdf'), format: 'Letter', printBackground: true, preferCSSPageSize: true });
  for (const f of fs.readdirSync(path.join(E, 'qr')).filter((f) => f.endsWith('.svg'))) {
    const q = await b.newPage({ viewport: { width: 1200, height: 1200 } });
    await q.goto('file://' + path.join(E, 'qr', f)); await q.waitForTimeout(200);
    await q.screenshot({ path: path.join(E, 'qr', f.replace('.svg', '.png')) }); await q.close();
  }
  const og = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await og.goto('file://' + path.join(__dirname, 'og.html')); await og.waitForTimeout(600);
  await og.screenshot({ path: path.join(IMG, 'og.jpg'), type: 'jpeg', quality: 82 });
  for (const s of [180, 192, 512]) {
    const i = await b.newPage({ viewport: { width: s, height: s } });
    await i.goto('file://' + path.join(IMG, 'icon.svg'));
    await i.evaluate((s) => { const v = document.documentElement; v.setAttribute('width', s); v.setAttribute('height', s); }, s);
    await i.waitForTimeout(150); await i.screenshot({ path: path.join(IMG, `icon-${s}.png`) }); await i.close();
  }
  await b.close();
  console.log(execFileSync('python3', ['-I', path.join(__dirname, 'verificar.py'), path.join(E, 'qr')]).toString());
})();
