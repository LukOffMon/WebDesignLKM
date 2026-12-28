// Íconos, portadas para compartir y la tarjeta en imagen: node rubi/_tools/imagenes.cjs (requiere Playwright). Corre construir.mjs antes.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const R = path.resolve(__dirname, ".."), { NEGOCIO: N } = require("../datos.js");
const lee = (f) => fs.readFileSync(path.join(R, f), "utf8"), b64 = (f) => fs.readFileSync(path.join(R, f)).toString("base64");
const TEL = N.whatsapp.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3");
const qr = /<svg class="qr"[\s\S]*?<\/svg>/.exec(lee("tarjeta/index.html"))[0], gema = lee("img/gema.svg");
const base = `<meta charset="utf-8"><style>@font-face{font-family:B;src:url(data:font/woff2;base64,${b64("fonts/besley-700.woff2")})}@font-face{font-family:F;src:url(data:font/woff2;base64,${b64("fonts/figtree-700.woff2")})}
*{margin:0;box-sizing:border-box}body{color:#132458;background:#fff;font:700 34px/1.3 F;overflow:hidden}h1{font:700 80px/1.05 B;letter-spacing:-.02em}svg{display:block}.z{position:absolute;inset:auto 0 0;background:linear-gradient(90deg,#132458 30%,#C22E2A 30%);color:#fff}</style>`;
const hojas = [
  ["img/og.png", 1200, 630, `<div style="padding:64px 70px;display:flex;gap:50px;align-items:center;height:510px"><h1 style="width:600px">Surtimos tu tienda, aunque pidas una pieza.</h1><div style="flex:1">${gema}<p style="font:700 74px/1 B;text-align:center;margin-top:28px">RUBÍ</p></div></div><div class="z" style="height:120px;display:flex;align-items:center;justify-content:space-between;padding:0 70px"><span style="width:360px">Por pieza</span><span>Sin compra mínima</span><span>Envío gratis en Ags.</span></div>`],
  ["img/og-tarjeta.png", 1200, 630, `<div style="padding:0 80px;display:flex;gap:70px;align-items:center;height:560px"><div style="width:480px">${gema}</div><div><p style="font:700 130px/1 B">RUBÍ</p><p style="color:#C22E2A;font-size:40px;margin-top:14px">Distribuidora de Abarrotes</p><p style="font-size:52px;margin-top:34px">${TEL}</p></div></div><div class="z" style="height:70px"></div>`],
  ["tarjeta/rubi-tarjeta.png", 1080, 1350, `<div style="padding:80px 80px 0;text-align:center"><div style="width:560px;margin:auto">${gema}</div><p style="font:700 130px/1 B;margin-top:36px">RUBÍ</p><p style="color:#C22E2A;font-size:44px;margin-top:10px">Distribuidora de Abarrotes</p><p style="margin-top:22px;font-size:38px;text-wrap:balance">Por pieza, sin compra mínima y con envío gratis en Aguascalientes</p></div><div class="z" style="height:460px;display:flex;align-items:center;gap:60px;padding:0 80px;background:#132458"><div style="width:330px;flex:none">${qr}</div><div><p style="font:700 62px/1.1 B">${TEL}</p><p style="margin-top:18px;font-size:36px">Escanea para guardar el contacto y ver el catálogo.</p></div></div>`],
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
