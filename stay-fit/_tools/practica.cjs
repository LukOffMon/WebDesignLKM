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
  await p.goto(U + 'panel/?demo#inicio'); await p.reload(); await p.goto(U + 'panel/?demo#precios');
  if (await p.getByText('Ver los precios nuevos').isVisible()) { await p.getByText('Ver los precios nuevos').click(); await p.getByText('Cancelar los precios nuevos').click(); }
  await p.getByText('Programar precios nuevos').click(); await p.getByLabel('Subir 10 pesos Mensualidad').click(); await p.getByText('Agregar otro plan').click(); await p.getByLabel('¿Cómo se llama?').last().fill('Trimestre');
  await p.getByLabel('¿Qué día empiezan?').fill(''); await p.click('#revisar'); await p.getByText('les falta el día').waitFor(); await p.getByLabel('¿Qué día empiezan?').fill(dia(3)); await p.evaluate(() => scrollTo(0, 0)); await foto('nuevos');
  await p.click('#revisar'); await p.locator('.cambios', { hasText: 'Trimestre $1,000' }).waitFor(); await foto('nuevos-revisar'); await p.locator('dialog .btn.oro').click(); await p.getByText('Listo, ya está en tu sitio.').waitFor(); await p.getByText(/Cambian el/).waitFor(); bien('programar precios nuevos con día de inicio');
  const s = await c.newPage(); await s.goto(U + '?s=135#semana'); await s.waitForTimeout(3500); await foto('semana', s); bien('abre un enlace compartido');
  for (const [cuando, mes, ver] of [['2027-01-02T05:59:00Z', '$450', true], ['2027-01-02T06:01:00Z', '$500', false]]) { // 11:59 pm y 12:01 am en Aguascalientes
    const x = await c.newPage(); await x.clock.setFixedTime(new Date(cuando)); await x.goto(U); await x.waitForTimeout(3500);
    if (require('../datos.js').datos.proximo?.desde === '2027-01-02') { assert((await x.locator('#lista-planes li', { hasText: 'Mensualidad' }).first().textContent()).includes(mes)); assert.equal(await x.locator('#cambio').isVisible(), ver); assert.equal((await x.locator('#lista-planes').textContent()).includes('$5,400'), !ver); }
    await x.locator('#planes').scrollIntoViewIfNeeded(); if (FOTOS) await x.locator('#planes').screenshot({ path: path.join(FOTOS, `planes-${ver ? 'antes' : 'despues'}.png`) }); if (ver) { await x.evaluate(() => scrollTo(0, 0)); await foto('portada', x); } await x.close();
  } bien('los precios nuevos entran solos a la medianoche');
  assert.deepEqual(malos, []); await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
