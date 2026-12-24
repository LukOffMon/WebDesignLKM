// Arma lo que sale de la tarjeta: img/og.jpg y entrega/ (PDF de imprenta, PNG para WhatsApp y QR suelto).
// Uso: node mk-abogados/tarjeta/_tools/entrega.cjs   (requiere Playwright con Chromium)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), url = (f) => 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(R, f)).toString('base64');
const crudo = (f, id) => fs.readFileSync(path.join(R, f), 'utf8').replace(/(id="|url\(#)(\w+)/g, `$1${id}$2`); // ids únicos por cara
(async () => {
  const b = await chromium.launch();
  const foto = async (html, w, h, e, salida) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: e });
    await p.setContent(`<style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}img{display:block}</style>${html}`);
    await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
    await p.screenshot({ path: path.join(R, salida), ...(/jpg$/.test(salida) ? { type: 'jpeg', quality: 86 } : {}) }); await p.close();
  };
  await foto(`<div style="height:630px;background:radial-gradient(70% 90% at 50% 30%,#4a423b,#1c1917);display:grid;place-items:center"><img src="${url('img/frente.svg')}" style="width:900px;height:500px;border-radius:16px;box-shadow:0 34px 70px #000b,0 0 0 1px #fff2e026"></div>`, 1200, 630, 1, 'img/og.jpg');
  await foto(`<img src="${url('img/frente.svg')}" width="900" height="500">`, 900, 500, 2, 'entrega/frente.png');
  await foto(`<img src="${url('img/reverso.svg')}" width="900" height="500">`, 900, 500, 2, 'entrega/reverso.png');
  await foto(`<img src="${url('img/qr.svg')}" width="1000" height="1000">`, 1000, 1000, 1, 'entrega/qr.png');
  // Página de 106 x 66 mm: tarjeta de 90 x 50, 3 mm de sangrado y marcas de corte
  const p = await b.newPage();
  const marcas = [[8, 0, 8, 4], [98, 0, 98, 4], [8, 62, 8, 66], [98, 62, 98, 66], [0, 8, 4, 8], [0, 58, 4, 58], [102, 8, 106, 8], [102, 58, 106, 58]].map((m) => `<line x1="${m[0]}" y1="${m[1]}" x2="${m[2]}" y2="${m[3]}"/>`).join('');
  const hoja = (f, id) => `<section>${crudo(f, id)}<svg class="m" viewBox="0 0 106 66" stroke="#000" stroke-width=".1">${marcas}</svg></section>`;
  await p.setContent(`<title>Tarjeta Markos T. Macías Ponce, 90 x 50 mm</title><style>@page{size:106mm 66mm;margin:0}*{margin:0}section{position:relative;width:106mm;height:66mm;overflow:hidden;break-after:page}section:last-child{break-after:auto}section>svg{position:absolute;left:5mm;top:5mm}section>.m{left:0;top:0;width:106mm;height:66mm}</style>${hoja('entrega/frente-sangrado.svg', 'a')}${hoja('entrega/reverso-sangrado.svg', 'b')}`);
  await p.pdf({ path: path.join(R, 'entrega/imprimir.pdf'), preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
