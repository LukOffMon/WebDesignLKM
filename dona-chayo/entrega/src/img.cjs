// Miniaturas para compartir (og), íconos PNG. Uso: node entrega/src/img.cjs   (requiere playwright)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "../.."), f = n => "data:font/woff2;base64," + fs.readFileSync(R + "/fonts/" + n).toString("base64");
(async () => {
  const { sprite } = await import(R + "/_tools/platos.mjs"), L = JSON.parse(fs.readFileSync(R + "/_tools/logo-trazos.json"));
  const b = await chromium.launch(), LZ = [["#C3DE45", "#A5C326"], ["#fff", "#DCE6E8"], ["#FF7F70", "#E25645"], ["#FFD54A", "#E9B416"], ["#38AFC4", "#198CA1"]];
  const pl = (id, x, y, w, c, r = 0) => `<svg viewBox="0 0 120 120" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px;--loza:${LZ[c][0]};--borde:${LZ[c][1]};transform:rotate(${r}deg);filter:drop-shadow(0 9px 0 #0003)"><use href="#p-${id}"/></svg>`;
  const og = async (out, hule, tinta, cuadro, texto, y) => {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    await p.setContent(`<style>@font-face{font-family:A;font-weight:700;src:url(${f("asap-700.woff2")})}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;color:${tinta};background:repeating-linear-gradient(0deg,${cuadro} 0 45px,transparent 45px 90px),repeating-linear-gradient(90deg,${cuadro} 0 45px,transparent 45px 90px),${hule};font:700 43px/1.2 A}</style>${sprite()}
      <svg viewBox="0 0 ${L.w} ${L.h}" style="position:absolute;left:58px;top:52px;width:560px"><path fill="${tinta}" d="${L.letras}"/>${L.flauta}</svg><div style="position:absolute;left:64px;top:428px;width:560px">${texto}</div>
      ${pl("hamburguesa", 842, 330, 330, 2)}${pl("torta", 640, 290, 250, y ? 0 : 0, -8)}${pl("flautas", 670, -20, 300, 1, 6)}${pl("agua", 990, 110, 210, 1)}${pl("chilaquiles", 985, -110, 230, y ? 4 : 3)}`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: R + "/img/" + out, type: "jpeg", quality: 84 }); await p.close();
  };
  await og("og.jpg", "#0B7C92", "#fff", "#ffffff1c", "Menú y pedidos por WhatsApp<br>Centro, Jesús María, Ags.", 0);
  await og("og-aqui.jpg", "#FFC423", "#14283A", "#ffffff4d", "Pide desde tu mesa<br>y paga al final", 1);
  for (const [n, s] of [["icono-lleno.svg", 180], ["icono-lleno.svg", 192], ["icono-lleno.svg", 512]]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<body style="margin:0">${fs.readFileSync(R + "/img/" + n, "utf8").replace("<svg", `<svg width="${s}" height="${s}" style="display:block"`)}`); await p.screenshot({ path: `${R}/img/icono-${s}.png` }); await p.close();
  }
  await b.close();
})();
