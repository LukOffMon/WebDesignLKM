// Revisa el sitio completo. Uso: servir la raíz del repo en :8123 (python3 -m http.server 8123) y
// node no-se-olvida/_tools/prueba.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const B = process.argv[2] || 'http://localhost:8123/no-se-olvida/';
let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA  ' + m); } else if (process.env.V) console.log('ok  ' + m); };

// 1. estático: enlaces internos, anclas, ids repetidos, imágenes
const pags = ['index.html', 'mundo/index.html', ...fs.readdirSync(path.join(RAIZ, 'casos')).map((d) => `casos/${d}/index.html`)];
const ids = {};
for (const p of pags) { const h = fs.readFileSync(path.join(RAIZ, p), 'utf8'); ids[p] = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); ok(new Set(ids[p]).size === ids[p].length, p + ' ids repetidos'); }
for (const p of pags) {
  const h = fs.readFileSync(path.join(RAIZ, p), 'utf8');
  ok((h.match(/<h1/g) || []).length === 1, p + ' un solo h1');
  ok(!/undefined|\[object|NaN/.test(h), p + ' sin basura de plantilla');
  const og = h.match(/og:image" content="[^"]*?no-se-olvida\/([^"]+)"/)[1]; ok(fs.existsSync(path.join(RAIZ, og)), p + ' imagen ' + og);
  JSON.parse(h.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|tel:|mailto:)/.test(u)) { ok(/^(https:|tel:)/.test(u), p + ' http ' + u); continue; }
    const [ruta, ancla] = u.split('?')[0].split('#');
    let f = ruta ? path.posix.normalize(path.posix.join(path.posix.dirname(p), ruta)) : p;
    if (f === '.' || f === './') f = 'index.html'; if (f.endsWith('/')) f += 'index.html';
    ok(fs.existsSync(path.join(RAIZ, f)), `${p} enlace roto ${u}`);
    if (ancla) ok(ids[f]?.includes(ancla), `${p} ancla rota ${u}`);
  }
}

// 2. navegador
const nav = await chromium.launch();
const errores = (p, n) => { p.on('console', (m) => m.type() === 'error' && ok(false, n + ' consola: ' + m.text())); p.on('pageerror', (e) => ok(false, n + ' error: ' + e.message)); p.on('request', (r) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) ok(false, n + ' pide fuera: ' + r.url()); }); };
const cola = pags.flatMap((p) => (p.startsWith('casos') ? [320] : [320, 360, 768, 1440]).map((w) => [p, w]));
await Promise.all(Array.from({ length: 6 }, async () => {
  const p = await nav.newPage(); errores(p, 'páginas');
  while (cola.length) {
    const [u, w] = cola.pop(); await p.setViewportSize({ width: w, height: 800 }); await p.goto(B + u.replace('index.html', ''));
    if (!u.startsWith('casos')) await p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => { const v = document.documentElement.clientWidth; return { s: document.documentElement.scrollWidth, v, e: [...document.querySelectorAll('main *:not(.cal), footer *')].filter((x) => { const b = x.getBoundingClientRect(); return b.width && b.right > v + 1 && !x.closest('.oculto'); }).slice(0, 3).map((x) => x.tagName + '.' + x.className + ' ' + x.textContent.slice(0, 30)) }; });
    ok(r.s <= r.v && !r.e.length, `${u} a ${w}px se desborda: ${r.s} ${r.e}`);
  }
  await p.close();
}));

const p = await nav.newPage({ viewport: { width: 1280, height: 800 } }); errores(p, 'portada');
await p.goto(B); await p.waitForTimeout(2600);
ok(await p.evaluate(() => { const s = [...document.querySelectorAll('.puntos')]; return s.reduce((a, b) => a + (+b.dataset.n), 0) === 130008 && s.every((b) => +b.style.getPropertyValue('--cols') * +b.style.getPropertyValue('--filas') + +b.style.getPropertyValue('--sobra') === +b.dataset.n); }), 'los puntos suman 130,008');
ok(await p.evaluate(() => { const c = document.querySelector('.cal'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 400) if (d[i] < 20) n++; const f = n / (d.length / 400); return f > .08 && f < .5; }), 'los raspones iniciales dejan ver algo');
const c = await p.locator('.cal').boundingBox();
for (let y = 0; y < 12; y++) { await p.mouse.move(c.x + 5, c.y + (y + .5) * c.height / 12); await p.mouse.move(c.x + c.width - 5, c.y + (y + .5) * c.height / 12, { steps: 6 }); }
ok(await p.locator('.cal').evaluate((e) => e.classList.contains('fuera')), 'rascar con el mouse descubre la barda');
await p.waitForTimeout(800); await p.click('.nombres a[href="#ayotzinapa"]'); await p.waitForTimeout(1500);
ok(await p.evaluate(() => { const d = document.getElementById('ayotzinapa'), r = d.getBoundingClientRect(); return d.open && r.top > 0 && r.top < 400; }), 'un nombre de la barda abre su caso');
await p.fill('.busca input', 'coahuila'); await p.waitForTimeout(400);
ok(/^\d casos$/.test(await p.textContent('.cuantos')), 'buscar coahuila: ' + await p.textContent('.cuantos'));
await p.fill('.busca input', 'zzzz'); await p.waitForTimeout(400); ok(await p.isVisible('.vacio'), 'búsqueda vacía se explica');
await p.fill('.busca input', ''); await p.selectOption('.tema select', 'mujeres'); await p.waitForTimeout(200);
ok(await p.evaluate(() => [...document.querySelectorAll('.caso:not([hidden])')].every((d) => d.dataset.temas.includes('mujeres'))), 'filtro por tema');
await p.locator('.manual a[href="#fobaproa"]').click(); await p.waitForTimeout(900);
ok(await p.locator('#fobaproa').evaluate((d) => d.open && !d.hidden && d.getBoundingClientRect().top < 400 && d.getBoundingClientRect().top > 0), 'el manual abre un caso aunque haya filtro');
await p.click('#fobaproa .marcar'); ok(await p.textContent('.cuenta-n b') === '1', 'la cuenta sube');
await p.reload(); ok(await p.textContent('.cuenta-n b') === '1', 'la cuenta se guarda');
const [d] = await Promise.all([p.waitForEvent('download'), p.click('.tarjeta')]); await d.saveAs(process.env.TARJETA || '/dev/null').catch(() => {}); ok(d.suggestedFilename() === 'no-se-olvida.png', 'imagen para compartir');
await p.goto(B + '#acteal'); await p.reload(); await p.waitForTimeout(900);
ok(await p.locator('#acteal').evaluate((x) => x.open && Math.abs(x.getBoundingClientRect().top) < 400), 'enlace directo a un caso');

const sj = await (await nav.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } })).newPage();
await sj.goto(B); ok(await sj.isVisible('.nombres a') && !(await sj.isVisible('.cal')) && !(await sj.isVisible('.barra')), 'sin JavaScript se lee');
await sj.click('#tlatelolco summary'); ok(await sj.isVisible('#tlatelolco .dijeron'), 'sin JavaScript los casos abren');

const t = await (await nav.newContext({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 800 }, reducedMotion: 'reduce' })).newPage(); errores(t, 'móvil');
await t.goto(B); await t.waitForTimeout(600);
const cdp = await t.context().newCDPSession(t);
await cdp.send('Input.synthesizeScrollGesture', { x: 180, y: 400, yDistance: -500, speed: 1500 }); ok(await t.evaluate(() => scrollY) > 300, 'la barda no atrapa el desplazamiento en el celular');
await t.evaluate(() => scrollTo(0, 0)); await t.locator('.nombres a').first().focus(); ok(await t.locator('.cal').evaluate((e) => e.classList.contains('fuera')), 'con teclado se quita la pintura');
await nav.close();
console.log(mal ? `${mal} fallas` : `Todo bien: ${pags.length} páginas revisadas`); process.exitCode = mal ? 1 : 0;
