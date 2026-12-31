// Recorrido del panel en modo de práctica (?demo): no publica nada. Uso: node stay-fit/_tools/practica.cjs [carpeta para capturas]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const RAIZ = path.join(__dirname, '../..'), FOTOS = process.argv[2], TIPO = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || '' }); r.end(b); }); });
const bien = (t) => console.log('  bien:', t), dia = (n) => new Date(Date.now() - 6 * 36e5 + n * 864e5).toISOString().slice(0, 10);
(async () => {
  await new Promise((k) => srv.listen(0, k)); const U = `http://127.0.0.1:${srv.address().port}/stay-fit/`;
  const nav = await chromium.launch(), c = await nav.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', acceptDownloads: true });
  await c.route(/supabase\.co/, (r) => r.abort()); // nada sale de aquí
  const malos = []; c.on('page', (p) => p.on('pageerror', (e) => malos.push(e.message)));
  const p = await c.newPage(); p.setDefaultTimeout(6000); const foto = (n, x = p) => FOTOS && x.screenshot({ path: path.join(FOTOS, n + '.png') });
  await p.goto(U + 'panel/?demo#precios'); if (await p.getByLabel('Tu clave').isVisible()) { await p.getByLabel('Tu clave').fill('x'); await p.getByRole('button', { name: 'Entrar' }).click(); await p.goto(U + 'panel/?demo#precios'); }
  const mes = p.locator('section.caja', { has: p.getByRole('heading', { name: 'Mensualidad' }) });
  await mes.getByText('Ponerle promoción').click(); assert.equal(await p.getByLabel('Precio de la promoción de Mensualidad').inputValue(), '410'); bien('la promoción nace más barata y con fecha'); await mes.scrollIntoViewIfNeeded(); await foto('promo');
  await p.getByLabel('Precio de la promoción de Mensualidad').fill('500'); await p.click('#revisar'); await p.getByText('debe costar menos que $450').waitFor(); bien('no deja publicar una promoción más cara que el precio');
  await p.getByLabel('Precio de la promoción de Mensualidad').fill('399'); await mes.getByLabel('Último día de la promoción').fill(''); await p.click('#revisar'); await p.getByText('le falta su último día').waitFor(); bien('no deja una promoción sin fecha');
  await mes.getByLabel('Último día de la promoción').fill(dia(5)); await p.click('#revisar'); await p.locator('dialog[open]').waitFor(); await foto('revisar');
  const [v] = await Promise.all([c.waitForEvent('page'), p.getByText('Ver cómo quedaría').click()]); await v.getByText('Todavía no está publicado').waitFor();
  assert((await v.locator('#lista-planes').textContent()).includes('$399')); assert((await v.locator('#lista-planes s').textContent()).includes('$450')); await v.locator('#lista-planes').scrollIntoViewIfNeeded(); await v.waitForTimeout(700); await foto('previa', v); bien('la vista previa enseña la promoción y el precio normal tachado');
  assert.equal(await v.evaluate(() => localStorage.getItem('stayfit-datos')), null); await v.close(); bien('la vista previa no ensucia los datos del sitio');
  await p.locator('dialog .btn.oro').click(); await p.getByText('Listo, ya está en tu sitio.').waitFor();
  await p.goto(U + 'panel/?demo#precios'); await p.getByText('Imagen de precios para historias').click();
  const baja = p.getByRole('button', { name: 'Guardar imagen' }); await p.waitForFunction(() => ![...document.querySelectorAll('dialog button')].some((b) => b.disabled));
  const [d] = await Promise.all([p.waitForEvent('download'), baja.click()]); const f = await d.path(), b = fs.readFileSync(f); assert.equal(b.readUInt32BE(16), 1080); assert.equal(b.readUInt32BE(20), 1920); if (FOTOS) fs.copyFileSync(f, path.join(FOTOS, 'historia-precios.png')); bien('la imagen para historias sale de 1080 × 1920');
  await p.goto(U + 'panel/?demo#aviso'); await p.getByLabel('¿Qué quieres decir?').fill('Este sábado hay competencia de peso muerto, ven a echar porra y trae a tu compañero de entrenamiento'); await p.goto(U + 'panel/?demo#inicio'); await p.goto(U + 'panel/?demo#aviso');
  await p.getByText('Imagen para historias').click(); await p.waitForFunction(() => ![...document.querySelectorAll('dialog button')].some((x) => x.disabled)); await foto('aviso-dialogo');
  const [e] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Guardar imagen' }).click()]); if (FOTOS) fs.copyFileSync(await e.path(), path.join(FOTOS, 'historia-aviso.png')); bien('imagen de aviso largo');
  const s = await c.newPage(); await s.goto(U + '?s=135#semana'); await s.waitForTimeout(3500); await foto('semana', s); bien('abre un enlace compartido');
  assert.deepEqual(malos, []); await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
