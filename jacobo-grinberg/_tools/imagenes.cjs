// node jacobo-grinberg/_tools/imagenes.cjs (con el servidor en 8765): imágenes para compartir e íconos
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), U = process.env.URL || 'http://localhost:8765/jacobo-grinberg/';
(async () => {
  const b = await chromium.launch();
  const ps = ['', ...fs.readdirSync(R).filter(d => fs.existsSync(path.join(R, d, 'index.html')))];
  await Promise.all(ps.map(async p => {
    const g = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await g.goto(U + (p && p + '/') + '?hora=13'); await g.evaluate(() => document.fonts.ready);
    await g.addStyleTag({ content: '.barra,.silla,.muestra,.intro,.cuerpo,.dial,.sigue,.final,.pie{display:none!important}.telar{height:370px!important}.dicta{padding:34px 56px!important;height:260px}h1{font-size:92px!important;max-width:none}' });
    await g.waitForTimeout(500); await g.evaluate(() => Telares.forEach(t => t.medir()));
    await g.screenshot({ path: path.join(R, 'img', 'og' + (p && '-' + p) + '.jpg'), type: 'jpeg', quality: 84 }); await g.close();
  }));
  const svg = fs.readFileSync(path.join(R, 'img/icono.svg'), 'utf8');
  for (const n of [180, 192, 512]) { const g = await b.newPage({ viewport: { width: n, height: n } }); await g.setContent('<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + svg); await g.screenshot({ path: path.join(R, 'img', `icono-${n}.png`) }); await g.close(); }
  await b.close();
})();
