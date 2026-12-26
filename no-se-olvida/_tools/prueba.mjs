// Revisa el sitio completo. Uso: servir la raíz del repo en :8123 (python3 -m http.server 8123) y
// node no-se-olvida/_tools/prueba.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const B = process.argv[2] || 'http://localhost:8123/no-se-olvida/';
let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA  ' + m); } else if (process.env.V) console.log('ok  ' + m); };

// 1. estático: enlaces internos, anclas, ids repetidos, imágenes
const pags = ['index.html', ...['documental', 'mundo', 'rutas', 'juego', 'herramientas', 'escuela', 'acerca', 'contacto'].map((d) => d + '/index.html'), ...fs.readdirSync(path.join(RAIZ, 'casos')).map((d) => `casos/${d}/index.html`)];
const ids = {};
for (const p of pags) { const h = fs.readFileSync(path.join(RAIZ, p), 'utf8'); ids[p] = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); ok(new Set(ids[p]).size === ids[p].length, p + ' ids repetidos'); }
for (const p of pags) {
  const h = fs.readFileSync(path.join(RAIZ, p), 'utf8');
  ok((h.match(/<h1/g) || []).length === 1, p + ' un solo h1');
  ok(!/undefined|\[object|NaN/.test(h), p + ' sin basura de plantilla');
  const og = h.match(/og:image" content="[^"]*?no-se-olvida\/([^"]+)"/)[1]; ok(fs.existsSync(path.join(RAIZ, og)), p + ' imagen ' + og);
  JSON.parse(h.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);
  for (const [, u] of h.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(https?:|tel:|mailto:)/.test(u)) { ok(/^(https:|tel:|mailto:tacosdonjorgeavenida112@gmail\.com)/.test(u), p + ' http ' + u); continue; }
    const [ruta, ancla] = u.split('?')[0].split('#');
    let f = ruta ? path.posix.normalize(path.posix.join(path.posix.dirname(p), ruta)) : p;
    if (f === '.' || f === './') f = 'index.html'; if (f.endsWith('/')) f += 'index.html';
    ok(fs.existsSync(path.join(RAIZ, f)), `${p} enlace roto ${u}`);
    if (ancla && !(f.endsWith(".mp4") && /^t=\d+$/.test(ancla))) ok(ids[f]?.includes(ancla), `${p} ancla rota ${u}`);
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

// 3. segunda mano
const q = await (await nav.newContext({ viewport: { width: 1440, height: 850 }, acceptDownloads: true })).newPage(); errores(q, 'segunda mano');
const url = () => new URL(q.url());
await q.goto(B); await q.waitForTimeout(500);
const suma = await q.evaluate(() => { const c = [...document.querySelectorAll('.linea .caso')]; return { mapa: [...document.querySelectorAll('[data-edo]')].every((b) => (+b.querySelector('b').textContent || 0) === c.filter((x) => x.dataset.donde.split(' ').includes(b.dataset.edo)).length), marca: [...document.querySelectorAll('[data-just]')].reduce((a, b) => a + +b.querySelector('b').textContent, 0) === c.length && [...document.querySelectorAll('[data-just]')].every((b) => +b.querySelector('b').textContent === c.filter((x) => x.dataset.justicia === b.dataset.just).length) }; });
ok(suma.mapa, 'el mapa cuadra con los datos'); ok(suma.marca, 'el marcador cuadra con los datos');
await q.click('[data-edo=gro]'); ok(url().searchParams.get('estado') === 'gro' && await q.evaluate(() => [...document.querySelectorAll('.linea .caso:not([hidden])')].every((d) => d.dataset.donde.includes('gro'))), 'el mapa filtra y cambia la dirección');
await q.reload(); await q.waitForTimeout(700); ok(await q.getAttribute('[data-edo=gro]', 'aria-pressed') === 'true' && await q.isVisible('.activos'), 'la búsqueda se puede compartir');
ok(await q.evaluate(() => { const r = document.querySelector('.barra').getBoundingClientRect(); return r.top >= -1 && r.top < 200; }), 'la búsqueda compartida cae en los resultados');
await q.click('[data-limpiar]'); ok(!url().search && await q.locator('.linea .caso:not([hidden])').count() === 68, 'quitar filtros');
await q.click('[data-just=sentencia]'); ok(url().searchParams.get('quedo') === 'sentencia', 'el marcador filtra'); await q.click('[data-limpiar]');
await q.fill('.naci input', '1998'); await q.click('.naci button'); ok(/casos pasaron en tu vida/.test(await q.textContent('.vida h3')) && await q.locator('.vida li').count() > 30, 'nací en');
await q.fill('.naci input', '3000'); await q.evaluate(() => document.querySelector('.naci').requestSubmit()); ok(/cuatro números/.test(await q.textContent('.vida')), 'año imposible se explica');
ok(await q.isVisible('.memoria a'), 'hoy en la memoria');
await q.locator('#linea .caso').nth(12).scrollIntoViewIfNeeded(); await q.waitForTimeout(400); ok(await q.isVisible('.riel') && await q.locator('.riel [aria-current]').count() === 1, 'el riel acompaña');
await q.fill('.tb input', 'Ni perdón ni olvido'); const [db] = await Promise.all([q.waitForEvent('download'), q.click('.tb .boton')]); ok(db.suggestedFilename() === 'mi-barda.png', 'tu barda'); if (process.env.SALIDA) await db.saveAs(process.env.SALIDA + '/barda.png');
await q.locator('body').press('Escape'); await q.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await q.keyboard.press('/'); ok(await q.evaluate(() => document.activeElement === document.querySelector('.busca input')), 'tecla /');
await q.evaluate(() => document.activeElement.blur()); await q.keyboard.press('j'); await q.keyboard.press('j'); ok(await q.evaluate(() => document.activeElement.tagName === 'SUMMARY'), 'tecla J'); await q.keyboard.press('?'); ok(await q.isVisible('.ayuda'), 'ayuda'); await q.keyboard.press('Escape');
await q.evaluate(() => scrollTo(0, 0)); await q.click('.todo summary'); await q.click('[data-letra="136"]'); await q.click('[data-contraste]'); await q.reload(); ok(await q.evaluate(() => document.documentElement.style.fontSize === '136%' && document.documentElement.classList.contains('contraste')), 'letra y contraste se guardan');
for (const k of ['', 'contacto/', 'herramientas/', 'juego/', 'casos/ayotzinapa/']) { await q.setViewportSize({ width: 360, height: 800 }); await q.goto(B + k); ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'letra muy grande cabe en ' + k); }
await q.evaluate(() => localStorage.removeItem('no-se-olvida-vista')); await q.setViewportSize({ width: 1280, height: 850 });
await q.goto(B); await q.waitForTimeout(300); ok(await q.isVisible('.sigue-aqui'), 'sigue donde te quedaste'); await q.click('.sigue-aqui button'); ok(await q.evaluate(() => localStorage.getItem('no-se-olvida-leidos') === null), 'se borra lo leído');
await q.click('[data-azar]'); await q.waitForURL(/casos\//); ok(true, 'azar');
await q.goto(B + 'rutas/'); await q.click('#dinero .boton'); for (let i = 0; i < 6; i++) { await q.click('.ruta a'); await q.waitForLoadState(); } ok(/7 de 7/.test(await q.textContent('.ruta')) && /Terminaste/.test(await q.textContent('.ruta')), 'la ruta llega al final');
await q.goto(B + 'casos/ayotzinapa/'); const [dh] = await Promise.all([q.waitForEvent('download'), q.click('[data-historia]')]); ok(dh.suggestedFilename() === 'no-se-olvida-ayotzinapa.png', 'historia'); if (process.env.SALIDA) await dh.saveAs(process.env.SALIDA + '/historia.png');
await q.click('.mas-usos a'); ok(/ayotzinapa/.test(await q.textContent('.carta-texto')), 'el reporte llega con el caso');
await q.locator('.carta textarea').first().fill('Dice 43 & faltó «ñ» #1\n' + 'palabra '.repeat(20)); const men = await q.evaluate(() => { const a = document.querySelector('[data-correo]').href, u = new URL(a), g = new URL(document.querySelector('[data-gmail]').href); return { para: u.pathname, cuerpo: u.searchParams.get('body'), asunto: u.searchParams.get('subject'), g: g.searchParams.get('body') }; });
ok(men.para === 'tacosdonjorgeavenida112@gmail.com' && men.asunto.startsWith('[No se olvida] Corrección') && men.cuerpo.includes('Dice 43 & faltó «ñ» #1\r\n') && men.g === men.cuerpo.replace(/\r/g, ''), 'el correo conserva todo');
const correoFijo = createRequire(import.meta.url)('../js/correo.js'); for (const k of Object.keys(correoFijo.TIPOS)) ok(correoFijo.arma({ tipo: k }).cuerpo.split('\n').every((l) => l.length <= 40), 'renglones de 40 en ' + k);
await q.goto(B + 'juego/'); for (let i = 0; i < 10; i++) { await q.locator('.j-ops button').first().click(); await q.click('.juego > .boton'); } ok(/^\d+ de 10$/.test(await q.textContent('.j-q')), 'el juego termina');
await q.goto(B + 'herramientas/'); await q.fill('[name=oficina]', 'Ayuntamiento de Toluca'); ok(/Toluca/.test(await q.textContent('.sol-texto')), 'la solicitud se escribe'); await q.check('[data-hora="0"]'); await q.reload(); ok(await q.isChecked('[data-hora="0"]'), 'las marcas se guardan');
await q.click('[data-guardar]'); await q.waitForFunction(() => /Listo/.test(document.querySelector('.guardado').textContent), null, { timeout: 30000 }).catch(() => ok(false, 'guardar sin conexión: ' ));
if (process.env.V) console.log('guardado KB:', await q.evaluate(async () => { let n = 0; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) n += (await (await c.match(r)).blob()).size; } return Math.round(n / 1024); }));
await q.context().setOffline(true); await q.goto(B + 'casos/acteal/?ruta=tierra'); ok(await q.isVisible('.dijeron') && await q.isVisible('.ruta'), 'un caso abre sin internet'); await q.goto(B); ok(await q.locator('.caso').count() === 68, 'la portada abre sin internet'); await q.context().setOffline(false);
await q.goto(B + 'herramientas/'); await q.click('[data-olvidar]'); await q.waitForFunction(() => /Borrado/.test(document.querySelector('.guardado').textContent)); ok(await q.evaluate(async () => (await caches.keys()).length === 0), 'se borra lo guardado');
await q.route('https://www.google.com/**', (r) => r.fulfill({ body: 'clima' })); q.removeAllListeners('request'); await q.click('.salir-fijo'); await q.waitForURL(/google/); ok(true, 'salir rápido');
// el documental: con un servidor que entrega el video por partes, como GitHub Pages
const srv = http.createServer((e, r) => { const f = path.join(RAIZ, decodeURIComponent(new URL(e.url, 'http://x').pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } const n = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(e.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : n - 1; r.writeHead(m ? 206 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m && { 'content-range': `bytes ${a}-${b}/${n}` }) }); fs.createReadStream(f, { start: a, end: b }).on('error', () => r.end()).pipe(r); });
await new Promise((r) => srv.listen(8124, r)); const D = 'http://localhost:8124/documental/';
const v = await nav.newPage({ viewport: { width: 1280, height: 800 } }); errores(v, 'documental'); await v.goto(D);
const est = () => v.evaluate(() => { const x = document.querySelector('.cine video'); return { t: x.currentTime, d: x.duration, w: x.videoWidth, e: x.error?.message, q: x.textTracks[0].cues?.length, k: x.textTracks[0].mode, c: document.querySelector('.caps [aria-current] b')?.textContent }; });
await v.evaluate(() => { document.querySelector('.cine video').muted = true; }); await v.locator('.caps a').nth(8).click(); await v.waitForFunction(() => document.querySelector('.cine video').currentTime > 2134, null, { timeout: 20000 }).catch(() => {});
let z = await est(); ok(Math.abs(z.d - 3600) < .2 && z.w === 1920 && !z.e && z.t > 2134 && z.c === 'La verdad histórica', 'el capítulo salta y corre: ' + JSON.stringify(z)); ok(z.q > 500 && z.k === 'showing', 'subtítulos puestos: ' + z.q);
await v.waitForTimeout(6000); await v.reload(); ok(await v.isVisible('.cine-sigue') && /Seguir en 35:/.test(await v.textContent('.cine-sigue')), 'sigue donde se quedó');
await v.goto('about:blank'); await v.goto(D + '#t=3400'); ok(/56:40/.test(await v.textContent('.cine-sigue')), 'el enlace al minuto'); await v.evaluate(() => { document.querySelector('.cine video').muted = true; }); await v.click('.cine-sigue'); await v.waitForFunction(() => document.querySelector('.cine video').currentTime > 3400, null, { timeout: 20000 }).catch(() => {}); z = await est(); ok(z.t > 3400 && z.c === 'Los que no se dejaron', 'abre en su minuto: ' + JSON.stringify(z)); if (process.env.SALIDA) await v.screenshot({ path: process.env.SALIDA + '/documental.png' });
srv.close(); srv.closeAllConnections();
const dat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos/casos.json'), 'utf8')); ok(dat.casos.length === 88, 'datos abiertos completos');
await nav.close();
console.log(mal ? `${mal} fallas` : `Todo bien: ${pags.length} páginas revisadas`); process.exitCode = mal ? 1 : 0;
