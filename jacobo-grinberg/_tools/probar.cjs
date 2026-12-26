// node jacobo-grinberg/_tools/probar.cjs (con el servidor en 8765)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert');
const R = path.join(__dirname, '..'), U = process.env.URL || 'http://localhost:8765/jacobo-grinberg/';
let ok = 0, mal = 0; const di = (n, c, x) => { c ? ok++ : (mal++, console.log('FALLA', n, x === undefined ? '' : JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), ps = ['', ...fs.readdirSync(R).filter(d => fs.existsSync(path.join(R, d, 'index.html'))).map(d => d + '/')];
  const abre = async (p, o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 850 }, ...o }), g = await c.newPage(); g.err = []; g.fuera = []; g.peso = 0; g.on('pageerror', e => g.err.push(e.message)); g.on('console', m => m.type() === 'error' && g.err.push(m.text())); g.on('response', async r => { if (!r.url().startsWith('http://localhost')) g.fuera.push(r.url()); if (r.status() >= 400) g.err.push(r.status() + ' ' + r.url()); try { g.peso += (await r.body()).length; } catch {} }); await g.goto(U + p); return g; };

  const paginas = ps.map(async p => {
    const g = await abre(p); await g.waitForTimeout(400);
    di(p + ' sin errores', !g.err.length, g.err); di(p + ' sin terceros', !g.fuera.length, g.fuera); di(p + ' peso < 250 KB', g.peso < 250e3, g.peso);
    const s = await g.evaluate(async () => {
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id), malos = [];
      for (const a of document.querySelectorAll('a[href]')) { const u = new URL(a.href); if (u.origin !== location.origin) continue; const r = await fetch(u.pathname); if (!r.ok) { malos.push(a.href); continue; } if (u.hash) { const h = new DOMParser().parseFromString(await r.text(), 'text/html'); if (!h.getElementById(decodeURIComponent(u.hash.slice(1)))) malos.push(a.href); } }
      return { h1: document.querySelectorAll('h1').length, dup: ids.filter((x, i) => ids.indexOf(x) !== i), malos, ld: JSON.parse(document.querySelector('[type="application/ld+json"]').textContent)['@graph'].length, muerte: document.documentElement.innerHTML.includes('deathDate'), canon: document.querySelector('[rel=canonical]').href };
    });
    di(p + ' h1 único', s.h1 === 1); di(p + ' ids', !s.dup.length, s.dup); di(p + ' enlaces', !s.malos.length, s.malos); di(p + ' sin deathDate', !s.muerte); di(p + ' canonical', s.canon.endsWith('/jacobo-grinberg/' + p), s.canon); di(p + ' og', fs.existsSync(path.join(R, 'img', 'og' + (p && '-' + p.slice(0, -1)) + '.jpg')));
    for (const w of [320, 390, 768, 1440]) { await g.setViewportSize({ width: w, height: 800 }); await g.waitForTimeout(60); const x = await g.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); di(`${p} sin scroll horizontal a ${w}`, x[0] <= x[1], x); }
    await g.context().close();
    // contraste de todo el texto visible, normal y en lectura simple
    for (const simple of [0, 1]) {
      const k = await abre(p, { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); if (simple) await k.click('#b-simple');
      const c = await k.evaluate(() => { const n = s => { const m = s.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; }, l = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, r = []; const w = document.createTreeWalker(document.body, 4); let t; while (t = w.nextNode()) { const e = t.parentElement; if (!t.data.trim() || !e.checkVisibility() || /SCRIPT|STYLE/.test(e.tagName)) continue; let q = e, f; while (q && (f = n(getComputedStyle(q).backgroundColor))[3] === 0) q = q.parentElement; const a = l(n(getComputedStyle(e).color)), z = l(f), s = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (s < 4.5) r.push([t.data.trim().slice(0, 30), +s.toFixed(2)]); } return r; });
      di(`${p} contraste AA simple=${simple}`, !c.length, c.slice(0, 5));
      const chicos = await k.evaluate(() => [...document.querySelectorAll('button,.boton,.salas a,summary,.dial label')].filter(e => e.checkVisibility()).map(e => [e.textContent.trim().slice(0, 20), e.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 40).map(([t, r]) => [t, r.width | 0, r.height | 0])); di(p + ' toques de 44 px', !chicos.length, chicos.slice(0, 4)); await k.context().close();
    }
    const nj = await abre(p, { javaScriptEnabled: false }); const tx = await nj.locator('main').innerText(); di(p + ' contenido sin JS', tx.length > (/^(experimento|contacto|tapiz|pruebas)/.test(p) ? 150 : 500), tx.length); await nj.context().close();
  });

  const dial = (async () => {
    const g = await abre('laboratorio/?certeza=1'); const v = () => g.evaluate(() => [...document.querySelectorAll('.dicho')].filter(e => e.checkVisibility()).map(e => e.dataset.c));
    di('dial: solo Consta', (await v()).every(x => x === '1') && (await v()).length > 3); di('dial: toda «Consta» cita fuente', await g.evaluate(() => [...document.querySelectorAll('.dicho[data-c="1"]')].every(e => e.querySelector('.cert a'))));
    await g.focus('#dial input:checked'); await g.keyboard.press('ArrowRight'); di('dial: teclado y URL', g.url().includes('certeza=2') && (await v()).includes('2'));
    await g.goto(U + 'chamanes/'); di('dial: se conserva entre salas', !(await v()).includes('3'));
    await g.goto(U + 'teoria/?certeza=1'); di('dial: aviso cuando no queda nada', await g.locator('.nivel:not([hidden]) .vacio').isVisible()); await g.context().close();
  })();
  const varios = (async () => {
    const g = await abre(''); await g.keyboard.press('/'); await g.fill('#bq', 'Jacobo Gringberg'); await g.waitForFunction(() => document.querySelectorAll('#br li').length); di('buscador entiende Gringberg', true);
    await g.fill('#bq', 'sinergica'); di('buscador entiende sinérgica', (await g.locator('#br li').count()) > 0); await g.fill('#bq', 'teoria sintergica'); await g.locator('#br a[href*="biblioteca/#la-teoria"]').click(); await g.waitForSelector('#la-teoria-sintergica details[open]'); di('buscador lleva al libro', true);
    await g.goto(U + 'biblioteca/'); let n = 0; for (const a of ['historia', 'teoria', 'practica', 'ciencia']) for (const q of ['relato', 'denso']) for (const z of ['si', 'no']) { await g.check(`[name=q1][value=${a}]`); await g.check(`[name=q2][value=${q}]`); await g.check(`[name=q3][value=${z}]`); if (await g.locator('#guia-r a').count()) n++; } di('guía: 16 combinaciones', n === 16, n);
    await g.click('#filtros [data-t=chamanes]'); di('filtro', await g.evaluate(() => [...document.querySelectorAll('#libros li')].filter(e => e.checkVisibility()).every(e => e.dataset.t === 'chamanes')));
    await g.goto(U + 'eco/'); await g.fill('#preg', '¿Quién sueña cuando yo sueño?'); await g.click('#pregunta button'); di('tarjeta', (await g.getAttribute('#tarjeta a', 'href')).startsWith('data:image/png')); await g.locator('#tarjeta canvas').screenshot({ path: '/tmp/tarjeta.png' }).catch(() => {}); await g.context().close();
  })();
  const exp = (async () => {
    const e = await abre('experimento/?rapido'), r = await abre('experimento/?rapido');
    const t = await e.evaluate(() => { const E = Experimento, m = {}; m.p26 = E.cola(26); m.p27 = E.cola(27); m.p0 = E.cola(0); let s = 0, idas = 0, un = 0, inter = 0, tot = 0, ti = 0; const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; for (let i = 0; i < 2000; i++) { const a = E.volados(40), z = E.volados(40); s += a.filter((v, j) => v === z[j]).length; const c = E.codifica(a); if (E.descifra(c.toLowerCase()).bits.join() === a.join()) idas++; const p = c.replace(/-/g, '').split(''), k = i % 9, o = A[(A.indexOf(p[k]) + 1 + i % 31) % 32], q = p.slice(); q[k] = o; tot++; if (E.descifra(q.join('')).error) un++; const h = i % 8; if (p[h] !== p[h + 1]) { ti++; const w = p.slice(); [w[h], w[h + 1]] = [w[h + 1], w[h]]; if (E.descifra(w.join('')).error) inter++; } } m.media = s / 2000; m.idas = idas; m.un = un === tot; m.inter = inter === ti; return m; });
    di('binomial 26 y 27', Math.abs(t.p26 - .0403452338759962) < 1e-12 && Math.abs(t.p27 - .01923865414210013) < 1e-12 && Math.abs(t.p0 - 1) < 1e-12, t); di('azar cerca de 20', Math.abs(t.media - 20) < .4, t.media); di('código ida y vuelta', t.idas === 2000); di('detecta un signo cambiado', t.un); di('detecta dos signos invertidos', t.inter);
    await e.click('[data-rol=emite]'); await r.click('[data-rol=recibe]'); await e.context().setOffline(true); await r.context().setOffline(true);
    await e.click('#e-empezar'); await r.click('#e-empezar'); await r.waitForSelector('#e-codigo:visible', { timeout: 15000 }); const c = await r.textContent('#e-codigo'); await e.waitForSelector('#e-in:visible');
    await e.fill('#e-in', 'ABC'); await e.click('#e-form button'); di('código corto avisa', (await e.textContent('#e-err')).includes('nueve')); await e.fill('#e-in', c); await e.click('#e-form button'); di('dos teléfonos sin red', /^\d+ aciertos de 40$/.test(await e.textContent('#f-t'))); 
    await r.click('[data-paso=codigo] [data-volver]'); await r.click('[data-rol=solo]'); await r.fill('#e-pre', '22'); await r.click('#e-empezar'); for (let i = 0; i < 40; i++) await r.click(`[data-g="${i % 2}"]`); di('modo solo', /aciertos/.test(await r.textContent('#f-t'))); await e.context().close(); await r.context().close();
  })();
  const carta = (async () => {
    const z = await abre('contacto/', { javaScriptEnabled: false }); di('carta: sin JS hay enlace de correo', await z.locator('main a[href^="mailto:"]').isVisible()); await z.context().close();
    const g = await abre('contacto/?tipo=familia&sala=ausencia'), lee = async () => { const u = new URL(await g.getAttribute('#carta-m', 'href')); return { para: u.pathname, asunto: u.searchParams.get('subject'), cuerpo: u.searchParams.get('body') }; };
    let m = await lee(); di('carta: destinatario', m.para === 'tacosdonjorgeavenida112@gmail.com', m.para); di('carta: tipo y sala desde el enlace', m.asunto === '[48 hilos FAM-AUS] PRIORIDAD: familia o cercanos / Ausencia', m.asunto);
    const h = m.cuerpo.split('\r\n'); di('carta: 48 hilos y el último cortado', h[0] === '|'.repeat(48) && h[2] === '|'.repeat(47), h.slice(0, 3)); di('carta: marco ASCII', /^[\x00-\x7f]*$/.test(m.cuerpo), m.cuerpo);
    await g.check('[name=tipo][value=correccion]'); const raro = 'Ñandú & café = 100% ¿sí? #1 + "x"\nsegunda línea'; await g.fill('[data-k=DICE]', raro); await g.fill('[name=nombre]', 'Ana'); m = await lee(); di('carta: signos raros llegan enteros', raro.split('\n').every(l => m.cuerpo.includes(l)) && m.cuerpo.includes('Ana'));
    for (const t of await g.locator('#carta-c textarea').all()) await t.fill('ñ '.repeat(250)); const n = (await g.getAttribute('#carta-m', 'href')).length; di('carta: enlace largo manejable', n < 9000, n);
    await g.check('[name=tipo][value=duda]'); await g.check('[name=tipo][value=correccion]'); di('carta: no se pierde lo escrito', (await g.inputValue('[data-k=DICE]')).startsWith('ñ')); await g.context().close();
  })();
  await Promise.all([...paginas, carta, dial, varios, exp]); await b.close(); console.log(`${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
