// Íconos, portadas para compartir y la tarjeta en imagen: node rubi/_tools/imagenes.cjs (requiere Playwright). Corre construir.mjs antes.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const R = path.resolve(__dirname, ".."), { NEGOCIO: N } = require("../datos.js");
const lee = (f) => fs.readFileSync(path.join(R, f), "utf8"), b64 = (f) => fs.readFileSync(path.join(R, f)).toString("base64");
const TEL = N.whatsapp.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
const qr = /<svg class="qr"[\s\S]*?<\/svg>/.exec(lee("tarjeta/index.html"))[0];
const im = (f) => `data:image/webp;base64,${b64("img/" + f + ".webp")}`;
const base = `<meta charset="utf-8"><style>@font-face{font-family:S;src:url(data:font/woff2;base64,${b64("fonts/sansita-900.woff2")})}@font-face{font-family:F;src:url(data:font/woff2;base64,${b64("fonts/figtree-700.woff2")})}
*{margin:0;box-sizing:border-box}body{position:relative;height:100vh;color:#fff0d2;background:#c10a12 url(${im("muro")}) 0 0/1000px;font:700 34px/1.3 F;overflow:hidden}h1{font:900 100px/.92 S;letter-spacing:-.015em;text-shadow:.035em .045em 0 #4a0911}em{font-style:normal;color:#ffb81c}svg{display:block}.a{position:absolute}</style>`;
const hojas = [
  ["img/og.png", 1200, 630, `<img class="a" src="${im("escena")}" style="right:0;bottom:78px;height:552px;width:760px;object-fit:cover;object-position:45% 100%;-webkit-mask:linear-gradient(90deg,transparent,#000 14%)">
    <h1 class="a" style="left:44px;top:78px;font-size:82px">Surtimos<br>tu tienda,<br>aunque<br>pidas <em>una</em><br><em>sola pieza.</em></h1>
    <p class="a" style="inset:auto 0 0;height:78px;padding-top:12px;background:#ffb81c;color:#4a0911;text-align:center;font:900 38px/1.4 S">Rubí · Distribuidora de abarrotes en Aguascalientes</p>`],
  ["img/og-tarjeta.png", 1200, 630, `<img class="a" src="${im("rubi")}" style="right:-90px;bottom:-60px;width:740px">
    <h1 class="a" style="left:56px;top:70px;font-size:205px">RUBÍ</h1><p class="a" style="left:62px;top:300px;font:900 52px/1 S;color:#ffb81c">Distribuidora<br>de Abarrotes</p><p class="a" style="left:62px;top:450px;font:900 62px/1 S">${TEL}</p>`],
  ["tarjeta/rubi-tarjeta.png", 1080, 1350, `<h1 class="a" style="inset:40px 0 auto;text-align:center;font-size:330px">RUBÍ</h1>
    <p class="a" style="inset:368px 0 auto;text-align:center;font:900 70px/1 S;color:#ffb81c">Distribuidora de Abarrotes</p>
    <img class="a" src="${im("rubi")}" style="left:115px;top:440px;width:850px">
    <div class="a" style="inset:auto 0 0;height:390px;display:flex;align-items:center;gap:48px;padding:0 60px;background:#4a0911;border-top:20px solid #ffb81c">
      <div style="width:310px;flex:none">${qr}</div><div><p style="font:900 84px/1 S">${TEL}</p><p style="margin-top:20px;font-size:35px">Por pieza, sin compra mínima y con envío gratis en Aguascalientes. Escanea y pide.</p></div></div>`],
  ...[180, 192, 512].map((s) => [`img/icono-${s}.png`, s, s, `<div style="width:${s}px">${lee("img/icono.svg")}</div>`])
];
(async () => {
  const nav = await chromium.launch();
  await Promise.all(hojas.map(async ([f, width, height, html]) => {
    const p = await nav.newPage({ viewport: { width, height } });
    await p.setContent(base + html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(R, f) }); console.log("rubi/" + f);
  }));
  await nav.close();
})();
