// Arma promocionales/imprimir.pdf (carta) y las vistas previas PNG.
// Uso, desde la raíz del repo:  python3 -m http.server 8765  y en otra terminal:
//   node alan-kibsaim/promocionales/src/render-pdf.js
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://localhost:8765/alan-kibsaim/promocionales/src/imprimir.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.resolve(__dirname, '..', 'imprimir.pdf'), width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });
  // OG del sitio (1200x630) hecho con la misma silueta
  const og = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await og.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap" rel="stylesheet"><style>body{margin:0;width:1200px;height:630px;background:radial-gradient(70% 70% at 75% 80%,rgba(242,181,68,.25),transparent 60%),#0b0c0e;color:#f5f3ee;font-family:Archivo;overflow:hidden;position:relative}h1{position:absolute;left:70px;top:120px;margin:0;font-stretch:125%;font-weight:900;font-size:92px;line-height:.9;text-transform:uppercase}h1 span{color:#f2b544}p{position:absolute;left:70px;top:60px;margin:0;font-weight:800;letter-spacing:.24em;color:#f2b544;font-size:22px}.c{position:absolute;right:-60px;bottom:10px;width:720px}small{position:absolute;left:70px;bottom:60px;font-size:28px;font-weight:800}</style></head><body><p>AUTOSDELUXE · AGUASCALIENTES</p><h1>Autos con<br>la verdad<br><span>por delante.</span></h1><div class="c" id="c"></div><small>WhatsApp 449 203 5530</small><script src="http://localhost:8765/alan-kibsaim/art.js"></script><script>document.getElementById('c').innerHTML=ART.car('suv','#eceef0',{glow:true})</script></body></html>`, { waitUntil: 'networkidle' });
  await og.evaluate(() => document.fonts.ready);
  await og.screenshot({ path: path.resolve(__dirname, '..', '..', 'img', 'og.png') });
  await b.close();
  console.log('imprimir.pdf y img/og.png listos');
})();
