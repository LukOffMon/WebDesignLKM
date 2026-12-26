// node aajonus/_tools/imagenes.cjs → og.jpg e íconos (después corre construir.mjs)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const I = path.join(__dirname, '../img'), n = JSON.parse(fs.readFileSync(path.join(__dirname, '../js/recetas.json'))).recetas.length;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(I, 'tmp.html');
  fs.writeFileSync(tmp, `<style>@font-face{font-family:C;src:url(../fonts/caprasimo.woff2)}@font-face{font-family:H;src:url(../fonts/hanken.woff2);font-weight:100 900}body{margin:0;background:url(portada.webp) center/cover;height:630px;display:grid;place-items:center}div{background:#fff;border-radius:18px;padding:44px 56px;width:860px;color:#24110F}h1{font:400 112px/.95 C;margin:0;border-bottom:6px solid;padding-bottom:26px}p{font:600 36px/1.3 H;margin:24px 0 0}</style><div><h1>Aajonus en crudo</h1><p>Vida, enseñanzas y ${n} recetas de Aajonus Vonderplanitz</p></div>`);
  await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(I, 'og.jpg'), type: 'jpeg', quality: 80 }); fs.unlinkSync(tmp);
  const svg = fs.readFileSync(path.join(I, 'icono.svg'), 'utf8');
  for (const s of [180, 192, 512]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>body{margin:0;background:#8E0E24}svg{display:block;width:${s}px}</style>${svg}`); await p.screenshot({ path: path.join(I, `icono-${s}.png`) }); }
  await b.close();
})();
