// Genera img/og-personal.jpg (1200×630) con dos tarjetas de ejemplo: node clabeo/tests/og-personal.cjs (con el repo servido en :8765)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('http://localhost:8765/clabeo/'); await p.waitForTimeout(1800);
  await p.addStyleTag({ content: 'body>*:not(main){display:none!important}main>*:not(#personales):not(:has(#personales)){display:none!important}#personales{min-height:630px;display:grid;align-content:center;padding:0 40px!important;margin:0!important}#personales .btn,#personales a{display:none!important}' });
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
  await p.screenshot({ path: __dirname + '/../img/og-personal.jpg', type: 'jpeg', quality: 86 }); await b.close();
})();
