// Recorrido completo del panel contra Supabase. PUBLICA de verdad y al final deja todo como estaba.
// Uso: STAYFIT_CLAVE='...' node stay-fit/_tools/recorrido.cjs
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const RAIZ = path.join(__dirname, '../..'), TIPO = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || '' }); r.end(b); }); });
const bien = (t) => console.log('  bien:', t);
(async () => {
  await new Promise((k) => srv.listen(0, k)); const U = `http://127.0.0.1:${srv.address().port}/stay-fit/`;
  const nav = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1' } } : {});
  const abre = async (url) => { const c = await nav.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', (e) => { throw e; }); await p.goto(url); return p; };
  const entra = async (p, k = process.env.STAYFIT_CLAVE) => { await p.getByLabel('Tu clave').fill(k); await p.getByRole('button', { name: 'Entrar' }).click(); };
  const publica = async (p) => { await p.click('#revisar'); await p.locator('dialog .btn.oro').click(); await p.getByText('Listo, ya está en tu sitio.').waitFor(); };
  const [p, q, s] = await Promise.all([abre(U + 'panel/'), abre(U + 'panel/'), abre(U)]);
  await entra(p, 'no es la clave'); await p.getByText('Esa no es la clave').waitFor(); bien('rechaza una clave equivocada');
  await Promise.all([entra(p), entra(q)]); await Promise.all([p, q].map((x) => x.getByText('¿Qué quieres cambiar?').waitFor())); bien('entran dos teléfonos');
  await s.waitForFunction(() => localStorage.getItem('stayfit-datos')); const antes = await s.evaluate(() => localStorage.getItem('stayfit-datos'));

  await p.goto(U + 'panel/#precios'); await p.getByLabel('Subir 10 pesos Mensualidad').click();
  await p.goto(U + 'panel/#especiales'); await p.getByText('Agregar un día especial').click(); await p.getByLabel('Evento').check(); await p.getByLabel('Mañana').check();
  await p.getByRole('button', { name: 'Listo' }).click(); await p.getByText('Falta ponerle nombre').waitFor(); bien('no deja un evento sin nombre');
  await p.getByLabel('3. ¿Cómo se llama?').fill('Torneo <b>de prueba</b>'); await p.getByRole('button', { name: 'Listo' }).click();
  await p.reload(); await p.getByText('2 cambios sin publicar').waitFor(); bien('recargar no pierde lo que estaba a medias');
  await publica(p); await s.reload(); await s.getByText('$460', { exact: true }).first().waitFor();
  await s.locator('#especiales h4', { hasText: 'Torneo <b>de prueba</b>' }).waitFor(); assert(await s.locator('#cinta').isVisible()); assert((await s.locator('#ld').textContent()).includes('"price":460')); bien('el sitio enseña precio y evento nuevos, y el texto no se vuelve HTML');

  await q.goto(U + 'panel/#aviso'); await q.getByLabel('¿Qué quieres decir?').fill('Aviso de prueba'); await q.click('#revisar'); await q.locator('dialog .btn.oro').click();
  await q.getByText('Alguien más publicó').waitFor(); assert.equal(await q.locator('.cambios li').count(), 1); bien('dos editando: junta los cambios y avisa');
  await q.locator('dialog .btn.oro').click(); await q.getByText('Listo, ya está en tu sitio.').waitFor(); await s.reload(); await s.locator('#cinta', { hasText: 'Aviso de prueba' }).waitFor();
  await q.getByRole('button', { name: 'Deshacer' }).click(); await q.getByText('quedó como antes').waitFor(); await s.reload(); await s.locator('#cinta', { hasText: 'Torneo' }).waitFor(); bien('deshacer quita el aviso y respeta lo demás');

  await q.goto(U + 'panel/#anteriores'); await q.waitForTimeout(300); const v = q.getByRole('button', { name: 'Volver a esta versión' }); await v.nth(2).click(); await q.locator('dialog .btn.oro').click(); await q.getByText('Listo, ya está en tu sitio.').waitFor();
  await s.reload(); await s.waitForFunction((a) => localStorage.getItem('stayfit-datos') === a, antes); bien('cambios anteriores: todo volvió al inicio');
  await p.goto(U + 'panel/#contacto'); await p.evaluate(() => localStorage.setItem('stayfit-token', 'vencido')); await p.reload(); await p.getByText('Entra a tu panel').waitFor(); bien('una sesión vencida vuelve a pedir la clave');
  await q.goto(U + 'panel/#contacto'); await q.getByRole('button', { name: 'Salir en este teléfono' }).click(); await q.getByText('Entra a tu panel').waitFor(); bien('salir');
  await nav.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
