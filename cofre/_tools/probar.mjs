// Recorrido completo de Cofre en el navegador. Uso: node cofre/_tools/probar.mjs [carpeta de capturas]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(path.join(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), 'playwright')); }
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = process.argv[2];
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png' };
const s = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; if (!f.startsWith(R) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }).end(fs.readFileSync(f)); });
await new Promise((o) => s.listen(0, o)); const U = `http://localhost:${s.address().port}/`;
const b = await pw.chromium.launch(), errores = [];
const nueva = async (o = {}) => { const c = await b.newContext({ locale: 'es-MX', timezoneId: 'America/Mexico_City', viewport: { width: 390, height: 844 }, serviceWorkers: 'block', acceptDownloads: true, ...o }); const p = await c.newPage(); p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && errores.push(m.text())); await p.goto(U); return p; };
const foto = (p, n, full = true) => OUT && p.screenshot({ path: path.join(OUT, n + '.png'), fullPage: full });
const est = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('cofre.v1')));
const prueba = async (n, f) => { try { await f(); console.log('ok   ', n); } catch (e) { console.log('FALLA', n, '\n', e.message.slice(0, 900)); process.exitCode = 1; } };

await Promise.all([
prueba('alta desde el índice: «i118 sportline 2016»', async () => {
  const p = await nueva(); await foto(p, '1-entrada');
  await p.getByLabel('¿Qué carro traes?').fill('i118 sportline 2016');
  const o = p.locator('.sugiere button').first(); await o.waitFor(); await foto(p, '2-busca', false);
  assert.match(await o.innerText(), /BMW 118i[\s\S]*2015 a 2019[\s\S]*B38/); assert.equal(await p.locator('.sugiere button').count(), 1);
  await o.click(); assert.equal(await p.getByLabel('Versión').inputValue(), 'Sport Line'); assert.equal(await p.locator('dialog').getByLabel('Año').inputValue(), '2016');
  await p.getByLabel('Kilometraje').fill('87,450'); await foto(p, '3-alta', false); await p.getByRole('button', { name: 'Agregar a mi cochera' }).click();
  let e = await est(p); assert.equal(e.carros[0].kms[0].km, 87450); assert.equal(e.carros[0].ficha.litros, '4.25'); assert.match(await p.locator('#carro').innerText(), /Motor B38 de 3 cilindros/);
  // Niveles: arrastrar con el puntero, teclado y guardar.
  await p.getByRole('button', { name: 'Medir niveles' }).click(); await p.locator('#niveles').scrollIntoViewIfNeeded();
  const r = p.locator('[data-k="r-aceite"]'), c = await r.boundingBox();
  await p.mouse.move(c.x + c.width / 2, c.y + c.height * .5); await p.mouse.down(); await p.mouse.move(c.x + c.width / 2, c.y + c.height * .9, { steps: 5 }); await p.mouse.up();
  const v = +(await r.inputValue()); assert.ok(v >= 9 && v <= 11, `arrastre: ${v}`);
  await p.locator('[data-k="r-frenos"]').focus(); await p.keyboard.press('ArrowUp'); assert.equal(await p.locator('[data-k="r-frenos"]').inputValue(), '51');
  await foto(p, '4-medir'); await p.getByRole('button', { name: 'Guardar lectura' }).click();
  e = await est(p); assert.deepEqual(Object.keys(e.carros[0].lecturas[0].v).sort(), ['aceite', 'frenos'], 'lo no tocado no se inventa');
  assert.match(await p.locator('.pendientes').innerText(), /Bajo\s*Aceite/); await p.getByRole('button', { name: 'Deshacer' }).click(); assert.equal((await est(p)).carros[0].lecturas.length, 0);
  // Servicio de hace 11 meses: por fecha queda pronto.
  await p.getByRole('button', { name: 'Anotar Aceite de motor y filtro' }).click(); const f = new Date(); f.setMonth(f.getMonth() - 11);
  await p.getByLabel('Fecha').fill(f.toISOString().slice(0, 10)); await p.getByLabel('Kilometraje').fill('90000'); await p.getByRole('button', { name: 'Guardar servicio' }).click();
  assert.match(await p.locator('dialog .error').innerText(), /Después de esa fecha/); await p.getByLabel('Kilometraje').fill('80000'); await p.getByLabel('Costo en pesos').fill('$2,450.50'); await p.getByRole('button', { name: 'Guardar servicio' }).click();
  const t = p.locator('.tarea', { hasText: 'Aceite de motor' }); assert.match(await t.innerText(), /Falta/); assert.match(await t.innerText(), /90,000 km/); assert.match(await p.locator('#historial').innerText(), /2,450\.5/);
  await p.reload(); assert.equal((await est(p)).carros[0].servicios.length, 1); await foto(p, '5-carro');
}),
prueba('respaldo, varios carros y archivo dañado', async () => {
  const p = await nueva(); await p.getByRole('button', { name: 'Ver un carro de ejemplo' }).click(); await foto(p, '6-ejemplo');
  assert.match(await p.locator('.pendientes').innerText(), /Rellena\s*Limpiaparabrisas/);
  await p.getByRole('button', { name: 'Agregar carro' }).click(); await p.locator('dialog').getByRole('button', { name: 'Agregar a mano' }).click();
  await p.getByRole('button', { name: 'Agregar a mi cochera' }).click(); assert.match(await p.locator('dialog .error').innerText(), /modelo/);
  await p.getByLabel('Modelo').fill('<img src=x onerror=alert(1)>'); await p.getByLabel('Combustible').selectOption('electrico'); await p.getByRole('button', { name: 'Agregar a mi cochera' }).click();
  assert.equal(await p.locator('#carro img').count(), 0); assert.equal(await p.locator('#carro .dep').count(), 3); assert.ok(!(await p.locator('#mantenimiento').innerText()).includes('Bujías'));
  await p.locator('.menu a', { hasText: 'Respaldo' }).click(); const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Descargar respaldo' }).click()]); const ruta = await d.path(), j = fs.readFileSync(ruta, 'utf8');
  const q = await nueva(); await q.goto(U + '#respaldo'); await q.setInputFiles('#d-subir', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); assert.match(await q.locator('#tosta').innerText(), /no es un respaldo/);
  await q.setInputFiles('#d-subir', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(j) }); await q.locator('.auto h2').waitFor(); assert.equal((await est(q)).carros.length, 2);
  await q.setInputFiles('#d-subir', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(j) }); await q.waitForTimeout(150); assert.equal((await est(q)).carros.length, 2, 'cargar dos veces no duplica');
  await q.locator('.carros button', { hasText: '118i' }).click(); const [i] = await Promise.all([q.waitForEvent('download'), q.getByRole('button', { name: 'Llevar a mi calendario' }).click()]); const ics = fs.readFileSync(await i.path(), 'utf8');
  assert.match(ics, /SUMMARY:Aceite de motor y filtro: 118i/); assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  await q.getByRole('button', { name: 'Editar datos' }).click(); await q.getByRole('button', { name: 'Borrar carro' }).click(); assert.equal((await est(q)).carros.length, 1); await q.getByRole('button', { name: 'Deshacer' }).click(); assert.equal((await est(q)).carros.length, 2);
}),
prueba('datos guardados dañados no tumban la página', async () => { const p = await nueva(); await p.evaluate(() => localStorage.setItem('cofre.v1', '{roto')); await p.reload(); assert.ok(await p.locator('#datos-danados').isVisible()); assert.ok(await p.locator('h1').isVisible()); }),
prueba('índice y guías', async () => {
  const p = await nueva({ viewport: { width: 1280, height: 900 } }); await foto(p, '7-entrada-pc'); await p.locator('.menu a', { hasText: 'Índice' }).click(); await p.locator('#i-res li').first().waitFor();
  await p.getByLabel('Buscar').fill('tsuru'); await p.locator('#i-cuenta', { hasText: '1 modelo.' }).waitFor(); await p.getByLabel('Buscar').fill('jetta'); await p.getByLabel('Año').fill('2012'); await p.locator('#i-cuenta', { hasText: 'de 2012' }).waitFor(); await p.locator('#i-res summary').first().click(); await foto(p, '8-indice', false);
  assert.match(await p.locator('.config').first().innerText(), /km\/l/); await p.getByLabel('Buscar').fill('zzzz'); await p.locator('#i-cuenta', { hasText: 'Nada con esos datos' }).waitFor();
  await p.goto(U + '#g-aceite'); assert.ok(await p.locator('#g-aceite .cuerpo').isVisible()); await foto(p, '9-guias');
}),
prueba('carro completo en escritorio, claro y oscuro', async () => { for (const c of ['light', 'dark']) { const p = await nueva({ viewport: { width: 1280, height: 900 }, colorScheme: c }); await p.getByRole('button', { name: 'Ver un carro de ejemplo' }).click(); await p.waitForTimeout(600); await foto(p, '10-pc-' + c); } }),
]);
if (errores.length) { console.log('Errores de consola:', errores); process.exitCode = 1; }
await b.close(); s.close();
