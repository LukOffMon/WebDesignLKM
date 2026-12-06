// Genera íconos de la app (img/icon.svg, icon-192/512.png), la imagen para compartir (img/og.jpg)
// y las vistas previas del kit (kit/prev/*.jpg).
// Uso (desde la raíz del repo): node sabrosos-pizza/promocionales/src/render-web.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const ART = require(path.join(ROOT, 'art.js'));
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'fonts', f)).toString('base64');
const FONTS = `@font-face{font-family:Rye;src:url(${font('rye-latin-400-normal.woff2')})}@font-face{font-family:Graduate;src:url(${font('graduate-latin-400-normal.woff2')})}@font-face{font-family:DM;src:url(${font('dm-sans-latin-700-normal.woff2')})}`;

// Ícono vectorial: plato rojo con pizza de pepperoni (sin texto, para que se vea igual en todos lados).
const pz = ART.pizza({ toppings: ['pep'], seed: 11, basil: true, size: 360 })
  .replace('<svg ', '<svg x="76" y="76" width="360" height="360" ');
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#c8102e"/><circle cx="256" cy="256" r="214" fill="#8e0b20"/>${pz}</svg>`;
fs.mkdirSync(path.join(ROOT, 'img'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'img', 'icon.svg'), iconSvg);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const n of [192, 512]) {
    await p.setViewportSize({ width: n, height: n });
    await p.setContent(`<style>*{margin:0}svg{width:${n}px;height:${n}px;display:block}</style>${iconSvg.replace('rx="112"', 'rx="0"')}`);
    await p.screenshot({ path: path.join(ROOT, 'img', `icon-${n}.png`) });
  }
  // Imagen para compartir en WhatsApp / Facebook (1200x630)
  await p.setViewportSize({ width: 1200, height: 630 });
  const big = ART.pizza({ toppings: ['pep', 'mush', 'olive'], seed: 7, basil: true, size: 620 });
  await p.setContent(`<style>${FONTS}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:repeating-conic-gradient(from 0deg at 78% 50%,#c8102e 0 6deg,#cf1f3b 6deg 12deg);position:relative;font-family:DM}
  .t{position:absolute;left:70px;top:120px;color:#fff}.l{font:132px/0.9 Rye;-webkit-text-stroke:3px #8e0b20;paint-order:stroke fill;text-shadow:6px 6px 0 #8e0b20}.s{font:62px Graduate;color:#0e6b3a;text-shadow:3px 3px 0 #fff,-2px -2px 0 #fff,2px -2px 0 #fff,-2px 2px 0 #fff;letter-spacing:6px;margin-top:10px}
  .k{margin-top:40px;font-size:34px;color:#ffe1dc}.k b{color:#ffc531}.pz{position:absolute;right:-90px;top:-5px}.bar{position:absolute;left:0;right:0;top:0;height:16px;background:linear-gradient(90deg,#0e6b3a 0 33.3%,#fff 33.3% 66.6%,#8e0b20 66.6%)}</style>
  <div class="bar"></div><div class="pz">${big}</div><div class="t"><div class="l">Sabrosos</div><div class="s">PIZZA</div><div class="k">Arma tu pizza y <b>pide por WhatsApp</b></div></div>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(ROOT, 'img', 'og.jpg'), type: 'jpeg', quality: 86 });
  // Vistas previas del kit
  fs.mkdirSync(path.join(ROOT, 'kit', 'prev'), { recursive: true });
  for (const f of fs.readdirSync(path.join(ROOT, 'kit', 'assets')).filter(f => f.endsWith('.png'))) {
    const src = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'kit', 'assets', f)).toString('base64');
    await p.setViewportSize({ width: 600, height: 600 });
    await p.setContent(`<style>*{margin:0}body{background:#fff}img{display:block;width:600px}</style><img src="${src}">`);
    const h = await p.evaluate(() => document.querySelector('img').getBoundingClientRect().height);
    await p.setViewportSize({ width: 600, height: Math.ceil(h) });
    await p.screenshot({ path: path.join(ROOT, 'kit', 'prev', f.replace('.png', '.jpg')), type: 'jpeg', quality: 78 });
  }
  await b.close();
  console.log('listo');
})();
