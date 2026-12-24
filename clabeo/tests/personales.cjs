// Pruebas de las tarjetas personales. Uso: con el repo servido en :8765, node clabeo/tests/personales.cjs
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/clabeo/', SALIDA = process.env.SALIDA || path.join(os.tmpdir(), 'clabeo-capturas');
fs.mkdirSync(SALIDA, { recursive: true });
let mal = 0; const errores = [];
const prueba = async (n, fn) => { try { await fn(); console.log('✓', n); } catch (e) { mal++; console.log('✗', n, '\n   ', e.message); } };
const si = (c, m) => { if (!c) throw new Error(m); };
const vigilar = (p) => { p.on('pageerror', (e) => errores.push(e.message)); p.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(new URL(BASE).origin)) errores.push('externa ' + r.url()); }); };
const listo = (p) => p.waitForFunction(() => document.body.dataset.listo);
const pausa = (p) => p.waitForTimeout(900);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true }), p = await ctx.newPage(); vigilar(p);
  await p.goto(`${BASE}personal/?modo=cliente`); await listo(p);
  await prueba('Llenar datos crea un QR que se lee y guarda el contacto con acentos', async () => {
    for (const [k, v] of Object.entries({ nombre: 'Íñigo Muñoz Peña', prefijo: 'Ing.', puesto: 'Diseño eléctrico', whatsapp: '449 123 4567', correo: 'i@ejemplo.mx' })) await p.fill(`[data-k="datos.${k}"]`, v);
    await pausa(p); si(/guarda tu contacto/.test(await p.textContent('#qr-estado')), await p.textContent('#qr-estado'));
    const r = await p.evaluate(async () => {
      const c = document.querySelector('#vReverso'), g = document.createElement('canvas'), k = 1400 / c.width; g.width = 1400; g.height = c.height * k;
      const x = g.getContext('2d'); x.drawImage(c, 0, 0, g.width, g.height); const d = x.getImageData(0, 0, g.width, g.height), l = jsQR(d.data, d.width, d.height);
      return l && new TextDecoder().decode(new Uint8Array(l.binaryData));
    });
    si(r && r.includes('N:Muñoz Peña;Íñigo;;Ing.;') && r.includes('+524491234567'), String(r));
  });
  await prueba('Las 6 estructuras y 10 estilos dibujan con buen contraste', async () => {
    const r = await p.evaluate(async () => { const m = await import('../personales.js'); return m.ESTILOS.filter((e) => m.problemasColor(e.colores).length).map((e) => e.id); }); si(!r.length, r.join());
    await p.click('#tab-diseno'); await pausa(p); si(await p.locator('#op-estructuras button').count() === 6 && await p.locator('#op-estilos button').count() === 10, 'faltan opciones');
  });
  await prueba('Subir un logo lo muestra y no rompe el guardado', async () => {
    await p.click('#tab-datos'); await p.setInputFiles('#imagen', path.join(__dirname, '../img/icono-512.png')); await pausa(p);
    si(await p.isVisible('#btn-quitar'), 'no cargó'); await p.reload(); await listo(p); si(await p.inputValue('[data-k="datos.nombre"]') === 'Íñigo Muñoz Peña', 'no guardó'); si(await p.isVisible('#btn-quitar'), 'perdió el logo');
  });
  await prueba('El enlace de vista previa abre la misma tarjeta', async () => {
    await pausa(p); await p.click('#tab-entregar'); const q = await ctx.newPage(); vigilar(q); await q.goto(await p.getAttribute('#btn-abrir', 'href')); await listo(q);
    si(await q.textContent('#nombre') === 'Ing. Íñigo Muñoz Peña', await q.textContent('#nombre')); si(await q.isVisible('#franja'), 'sin aviso de vista previa');
    const [d] = await Promise.all([q.waitForEvent('download'), q.click('.boton.lleno')]); const v = fs.readFileSync(await d.path(), 'utf8'); si(v.startsWith('BEGIN:VCARD\r\n') && /FN:Íñigo Muñoz Peña/.test(v), v.slice(0, 200)); await q.close();
  });
  await prueba('Datos maliciosos en un enlace no ejecutan ni enlazan nada raro', async () => {
    const r = await p.evaluate(async () => {
      const m = await import('../personales.js');
      const e = m.normalizar({ slug: '../x', datos: { nombre: '<img src=x onerror=alert(1)>', sitio: 'javascript:alert(1)', instagram: 'https://malo.com/x', logo: 'https://malo.com/a.png', cobro: 'javascript:1' }, diseno: { colores: { fondo: 'url(x)' }, fuente: 'x' } });
      return [e.slug, e.datos.logo, m.urlSitio(e.datos.sitio), m.urlRed('instagram', e.datos.instagram), m.slugCobro(e.datos.cobro), e.diseno.colores.fondo, m.urlRed('instagram', 'https://evilinstagram.com/x')];
    }); si(JSON.stringify(r) === JSON.stringify(['', null, '', '', '', '#262220', '']), JSON.stringify(r));
  });
  await prueba('Distribuidor: publicar y ZIP con imprenta de 96 × 56 mm', async () => {
    await p.goto(`${BASE}personal/?modo=distribuidor`); await listo(p); await pausa(p); await p.click('#tab-entregar');
    si(/abre la página/.test(await p.textContent('#qr-estado')), 'QR no apunta a la página');
    const [z] = await Promise.all([p.waitForEvent('download'), p.click('#btn-zip')]); const t = fs.readFileSync(await z.path()).toString('latin1');
    for (const f of ['frente.png', 'reverso.png', 'imprenta/frente-96x56mm.png', 'qr.svg', '.vcf', 'LEEME.txt']) si(t.includes(f), f);
    const [j] = await Promise.all([p.waitForEvent('download'), p.click('#btn-publicar')]); const e = JSON.parse(fs.readFileSync(await j.path(), 'utf8')); si(j.suggestedFilename() === `${e.slug}.json` && e.tipo === 'personal' && !e.id, e.slug);
    await p.goto(`${BASE}personal/?modo=cliente`); await listo(p);
  });
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await prueba('Los 6 ejemplos publicados cargan y su QR abre su propia página', async () => {
    const slugs = await p.evaluate(async () => (await import('../personales.js')).EJEMPLOS_P.map((e) => e.slug));
    for (const s of slugs) { const q = await m.newPage(); vigilar(q); await q.goto(`${BASE}p/?id=${s}`); await listo(q);
      const l = await q.evaluate(() => { const c = document.querySelector('#cQr'), d = c.getContext('2d').getImageData(0, 0, 900, 900); return true && d.data.length; }); si(l, s);
      si(await q.isVisible('.boton.lleno') && await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), s); await q.screenshot({ path: `${SALIDA}/p-${s}.png` }); await q.close(); }
    const q = await m.newPage(); await q.goto(`${BASE}p/?id=no-existe-0000`); await listo(q); si(await q.isVisible('#error'), 'sin mensaje de error'); await q.close();
  });
  await prueba('360 px: editor, página y portada sin scroll horizontal', async () => {
    for (const u of ['personal/', 'p/?id=dra-elena-rios-p4kd', '']) { const q = await m.newPage(); vigilar(q); await q.setViewportSize({ width: 360, height: 740 }); await q.goto(BASE + u); await listo(q); await pausa(q);
      const o = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth); si(o <= 0, `${u} ${o}px`); await q.screenshot({ path: `${SALIDA}/m-${u.split('/')[0] || 'inicio'}.png` }); await q.close(); }
  });
  await prueba('Sin conexión: el editor y una tarjeta vista siguen abriendo', async () => {
    const q = await ctx.newPage(); await q.goto(`${BASE}p/?id=ines-aldama-w3hj`); await listo(q); await q.evaluate(() => navigator.serviceWorker.ready); await q.waitForFunction(() => navigator.serviceWorker.controller); await q.reload(); await listo(q);
    await ctx.setOffline(true); await q.reload(); await listo(q); si(await q.textContent('#nombre') === 'Inés Aldama', 'no cargó'); await q.goto(`${BASE}personal/`); await listo(q); await ctx.setOffline(false); await q.close();
  });
  await prueba('Sin errores ni peticiones externas', async () => si(!errores.length, errores.join('\n')));
  await p.setViewportSize({ width: 1280, height: 900 }); await p.evaluate(() => localStorage.clear()); await p.goto(`${BASE}personal/`); await listo(p); await p.click('#galeria button:nth-child(4)'); await p.click('#tab-diseno'); await pausa(p); await p.screenshot({ path: `${SALIDA}/editor.png`, fullPage: true });
  await p.goto(BASE); await listo(p); await pausa(p); await p.locator('#personales').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${SALIDA}/inicio.png` });
  await b.close(); process.exit(mal ? 1 : 0);
})();
