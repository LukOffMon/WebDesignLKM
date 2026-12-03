/* El Yuca · genera capturas, PDFs y PNG del kit.
   Uso (desde la raíz del repo):
     python3 -m http.server 8765 &
     node el-yuca/entrega/src/render.js   (luego: python3 el-yuca/entrega/src/check.py) */
const { chromium } = require('playwright');
const path = require('path');
const HOST = 'http://localhost:8765/el-yuca/';
const E = path.resolve(__dirname, '..');
const PREVIEW = process.env.PREVIEW_DIR || '';

(async () => {
  const b = await chromium.launch();

  // 1 · capturas del sitio en celular, para la propuesta
  const m = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  await m.addInitScript(() => sessionStorage.setItem('yuca-intro', '1'));
  const shot = (n) => m.screenshot({ path: `${E}/src/shots/${n}.png` });
  const go = async (sel) => {
    await m.evaluate((s) => {
      const el = document.querySelector(s);
      window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 64);
      document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'));
    }, sel);
    await m.waitForTimeout(900);
  };
  await m.goto(HOST + '?dia=4&hora=11', { waitUntil: 'networkidle' });
  await m.waitForTimeout(700);
  await shot('hero');
  await go('#promoNow'); await shot('promos');
  await go('#cat-platillos'); await shot('carta');
  await m.click('[data-add="yucakeka"]');
  await m.click('[data-add="torta"]'); await m.waitForTimeout(400);
  await m.check('input[value="queso"]'); await m.click('#go'); await m.waitForTimeout(300);
  await m.click('[data-add="horchata"]'); await m.click('[data-add="horchata"]');
  await m.evaluate(() => document.getElementById('toast').classList.remove('on'));
  await m.click('#fab'); await m.waitForTimeout(500);
  await m.click('[data-b="centro"]'); await m.waitForTimeout(200);
  await shot('orden');

  // 2 · PNG de cada QR (1500 px) para imprenta
  const q = await b.newPage({ viewport: { width: 1500, height: 1500 } });
  for (const n of ['mesa-centro', 'mesa-norte', 'mostrador', 'llevar', 'sticker', 'ig']) {
    const svg = require('fs').readFileSync(`${E}/qr/${n}.svg`, 'utf8').replace('<svg ', '<svg width="1500" height="1500" style="display:block" ');
    await q.setContent(`<style>body{margin:0}</style>${svg}`);
    await q.waitForTimeout(150);
    await q.screenshot({ path: `${E}/qr/${n}.png` });
  }

  // 3 · imprimibles
  const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await p.goto(HOST + 'entrega/src/imprimibles.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
  await p.pdf({ path: `${E}/imprimibles.pdf`, width: '8.5in', height: '11in', printBackground: true });
  let pages = await p.$$('.page');
  await pages[0].screenshot({ path: `${E}/src/shots/p1.png` });
  await pages[1].screenshot({ path: `${E}/src/shots/p2.png` });
  if (PREVIEW) for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${PREVIEW}/imp${i}.png` });

  // 300 dpi: tarjetas de mesa (1200 × 1800) y póster
  const hi = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 3.125 });
  await hi.goto(HOST + 'entrega/src/imprimibles.html', { waitUntil: 'networkidle' }); await hi.waitForTimeout(600);
  const tents = await hi.$$('.tent');
  await tents[0].screenshot({ path: `${E}/tarjeta-mesa-centro.png` });
  await tents[1].screenshot({ path: `${E}/tarjeta-mesa-norte.png` });
  await (await hi.$$('.page'))[1].screenshot({ path: `${E}/poster-mostrador.png` });

  // 4 · historia de Instagram 1080 × 1920
  const s = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await s.goto(HOST + 'entrega/src/story.html', { waitUntil: 'networkidle' }); await s.waitForTimeout(600);
  await s.screenshot({ path: `${E}/historia-instagram.png` });
  await s.screenshot({ path: `${E}/src/shots/story.png` });

  // 5 · propuesta
  await p.goto(HOST + 'entrega/src/propuesta.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  await p.pdf({ path: `${E}/propuesta.pdf`, width: '8.5in', height: '11in', printBackground: true });
  if (PREVIEW) { pages = await p.$$('.page'); for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${PREVIEW}/prop${i}.png` }); }

  await b.close();
  console.log('listo');
})();
