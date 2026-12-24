// Pruebas del sitio. Uso: con el repo servido en :8765, node mk-abogados/_tools/probar.cjs
const { chromium } = require('playwright');
const U = 'http://localhost:8765/mk-abogados/', GUIAS = ['detencion', 'citatorio', 'orden-de-aprehension', 'cateo', 'empresa', 'sentencia'];
let mal = 0; const ok = (c, t) => { console.log(c ? 'ok ' : 'MAL', t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch(), paginas = ['', ...GUIAS.map((g) => `guias/${g}/`), 'avisos/'];
  await Promise.all(paginas.map(async (r) => {
    const p = await b.newPage(), fallas = []; let bytes = 0;
    p.on('console', (m) => m.type() === 'error' && fallas.push(m.text())); p.on('pageerror', (e) => fallas.push(e.message));
    p.on('request', (q) => !q.url().startsWith('http://localhost:8765') && !q.url().startsWith('data:') && fallas.push('externa ' + q.url()));
    p.on('response', async (q) => { if (q.status() > 399) fallas.push(q.status() + q.url()); bytes += (await q.body().catch(() => '')).length; });
    for (const w of [320, 360, 390, 768, 900, 1024, 1440]) {
      await p.setViewportSize({ width: w, height: 800 }); await p.goto(U + r); await p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.removeAttribute('name'); d.open = true; }));
      const x = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('main *')].filter((n) => !n.closest('svg') && n.getBoundingClientRect().right > innerWidth + 1).map((n) => n.className || n.tagName)]);
      if (x[0] > 0 || x.length > 1) fallas.push(w + ' px: ' + x.slice(0, 4));
    }
    // contraste AA de todo el texto visible sobre fondos planos
    const c = await p.evaluate(() => {
      const lum = (r) => { const [a, b, c] = r.map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * c; }, num = (s) => s.match(/[\d.]+/g).map(Number), malos = new Set();
      for (const n of document.querySelectorAll('body *')) {
        if (n.closest('svg') || !n.offsetParent || ![...n.childNodes].some((t) => t.nodeType === 3 && t.data.trim())) continue;
        let f = n, bg; while (f && (bg = num(getComputedStyle(f).backgroundColor))[3] === 0) f = f.parentElement; if (!f) continue;
        const s = getComputedStyle(n), A = lum(num(s.color)), B = lum(bg), k = (Math.max(A, B) + .05) / (Math.min(A, B) + .05), g = parseFloat(s.fontSize);
        if (k < (g >= 24 || (g >= 18.6 && s.fontWeight >= 700) ? 3 : 4.5)) malos.add(n.className + '|' + n.textContent.slice(0, 30) + '|' + k.toFixed(2));
      } return [...malos];
    });
    fallas.push(...c);
    const ld = await p.evaluate(() => JSON.parse(document.querySelector('[type="application/ld+json"]').textContent)['@graph'].map((x) => x['@type']).join(' '));
    const h = await p.evaluate(() => [document.querySelectorAll('h1').length, new Set([...document.querySelectorAll('[id]')].map((n) => n.id)).size === document.querySelectorAll('[id]').length]);
    ok(!fallas.length && h[0] === 1 && h[1], `/${r} · ${ld} ${[...new Set(fallas)].join(' ; ')}`); await p.close();
  }));
  // peso de la portada, como la recibe un celular
  { const p = await b.newPage({ viewport: { width: 390, height: 800 } }); let raw = 0; const z = require('zlib'); p.on('response', async (q) => { const x = await q.body().catch(() => Buffer.alloc(0)); raw += /woff2|jpg|png/.test(q.url()) ? x.length : z.gzipSync(x).length; }); await p.goto(U, { waitUntil: 'networkidle' }); ok(raw < 200e3, `portada ${(raw / 1024).toFixed(0)} KB comprimida`); await p.close(); }
  { // de la portada a la respuesta en dos toques, y el reloj
    const x = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'America/Mexico_City' }), p = await x.newPage(); await p.clock.setFixedTime(new Date('2027-01-15T18:00:00-06:00')); await p.goto(U);
    await p.click('.contorno'); await p.click('#caso-detencion summary'); ok(await p.isVisible('#caso-detencion .ahora'), 'detención: dos toques');
    await p.selectOption('[name=dia]', '1'); await p.fill('.reloj [name=hora]', '20:30');
    const t = await p.textContent('.sale'); ok(/Quedan 26 h 30 min/.test(t) && /sábado, 16 de enero/.test(t) || (console.log(t), 0), 'reloj: ' + t);
    ok(decodeURIComponent(await p.getAttribute('.mandar', 'href')).includes('guias/detencion/'), 'reloj: aviso para la familia');
    await p.selectOption('[name=dia]', '2'); await p.fill('.reloj [name=hora]', '10:00'); ok(/venció/.test(await p.textContent('.sale')), 'reloj: vencido');
    await p.selectOption('[name=dia]', '0'); await p.fill('.reloj [name=hora]', '23:00'); ok(/todavía no llega/.test(await p.textContent('.sale')), 'reloj: hora futura');
    await p.click('#caso-cateo summary'); ok(!(await p.isVisible('#caso-detencion .ahora')), 'solo una hoja abierta');
    await p.click('#cita button'); ok(/nombre/.test(await p.textContent('.error')), 'cita: pide el nombre');
    await p.evaluate(() => { window.open = (u) => { window.__u = u; }; }); await p.fill('[name=nombre]', 'Ana Prueba'); await p.click('.dias label:nth-child(1)'); await p.click('#cita button');
    const m = decodeURIComponent(await p.evaluate(() => window.__u)); ok(m.startsWith('https://wa.me/524494159466?text=Buen día, soy Ana Prueba') && /sábado, 16 de enero, 10:00/.test(m), 'cita: ' + m.replace(/\n/g, ' / '));
    await p.click('#bAlternar'); ok(await p.textContent('#bAlternar') === 'Poner la defensa', 'balanza: se quita la defensa'); await x.close(); }
  { const x = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } }), p = await x.newPage(); await p.goto(U); await p.click('#caso-citatorio summary'); ok(await p.isVisible('#caso-citatorio .ahora') && !(await p.isVisible('.reloj')) && await p.isVisible('.fija a'), 'sin JavaScript se lee todo'); await x.close(); }
  { const p = await b.newPage(); await p.goto(U + '#urgencias'); ok(await p.isVisible('#caso-detencion .ahora'), 'desde la tarjeta (#urgencias) abre la detención'); for (const l of await p.$$eval('a[href]', (a) => [...new Set(a.map((n) => n.href.split('#')[0]).filter((h) => h.startsWith('http://localhost')))])) { const r = await p.request.get(l); if (!r.ok()) ok(0, 'enlace roto ' + l); } }
  await b.close(); console.log(mal ? mal + ' fallas' : 'Todo bien'); process.exit(mal ? 1 : 0);
})();
