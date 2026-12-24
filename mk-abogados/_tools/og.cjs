// Imagen para compartir (img/og.jpg, 1200×630) a partir de la portada. Uso: con el repo servido en :8765, node mk-abogados/_tools/og.cjs
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await p.goto('http://localhost:8765/mk-abogados/');
  await p.addStyleTag({ content: '.barra,.alternar,.dicho p,.acciones,main>:not(.portada){display:none!important}.portada{min-height:630px!important;height:630px;padding:0 56px;grid-template-columns:1fr 1.05fr!important}.portada h1{font-size:68px}.dicho::after{content:"MK Firma de Abogados · Aguascalientes";display:block;margin-top:30px;font-size:25px;color:#d9cec0}' });
  await p.screenshot({ path: __dirname + '/../img/og.jpg', type: 'jpeg', quality: 86 });
  await b.close();
})();
