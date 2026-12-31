// Revisión de entrega: reglas de la casa y adversidades (sin señal, sin JavaScript, pantallas chicas, letra grande…).
// Uso: node desarrollo-web/_tools/revisar.mjs <carpeta> [más páginas, p. ej. dona-chayo/aqui]
// ERROR = no se entrega así (sale con código 1). AVISO = se corrige o se explica en LEEME.md.
// Capturas en SALIDA (por omisión, la carpeta temporal del sistema). Requiere Playwright; con axe-core también revisa accesibilidad.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PUBLICO = 'https://lukoffmon.github.io/WebDesignLKM/';
const SALIDA = process.env.SALIDA || path.join(os.tmpdir(), 'revision-lkmr');
const ANCHOS = [320, 390, 768, 1440];
// Fuentes ajenas, CDN y analítica van contra las reglas de la casa; otros terceros (p. ej. la base de datos del cliente) solo se avisan.
const PROHIBIDOS = /fonts\.|cdn|unpkg|jsdelivr|cloudflare|bootstrap|fontawesome|typekit|analytics|googletagmanager|doubleclick|facebook|hotjar|clarity/;
const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2', mp4: 'video/mp4', pdf: 'application/pdf', txt: 'text/plain; charset=utf-8', vcf: 'text/vcard' };

const paginas = process.argv.slice(2).map((p) => p.replace(/\/?(index\.html)?$/, ''));
if (!paginas.length) { console.error('Uso: node desarrollo-web/_tools/revisar.mjs <carpeta> [más páginas]'); process.exit(2); }
for (const p of paginas) if (!fs.existsSync(path.join(RAIZ, p, 'index.html'))) { console.error(`No existe ${p}/index.html`); process.exit(2); }

const require = createRequire(import.meta.url);
function cargar(nombre) {
  try { return require(nombre); } catch { /* puede estar instalado en global */ }
  try { return require(path.join(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), nombre)); } catch { return null; }
}
const playwright = cargar('playwright');
if (!playwright) { console.error('Falta Playwright.'); process.exit(2); }
const axe = cargar('axe-core');
if (!axe) console.log('(sin axe-core: no se revisa accesibilidad; npm i -g axe-core)');

const servidor = http.createServer((req, res) => {
  let f = path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (f !== RAIZ && !f.startsWith(RAIZ + path.sep)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404).end('404'); return; }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(f).slice(1)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const ORIGEN = `http://localhost:${servidor.address().port}`;
fs.mkdirSync(SALIDA, { recursive: true });
const navegador = await playwright.chromium.launch();

// Se ejecuta en la página: texto o controles que se salen del ancho sin que nada los recorte ni los deslice.
// Con overflow-x:hidden en body no aparece barra, pero lo que se sale queda cortado: también cuenta.
const desborde = () => {
  const ancho = document.documentElement.clientWidth;
  const util = (e) => /^(A|BUTTON|INPUT|SELECT|TEXTAREA|IMG|VIDEO)$/.test(e.tagName) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const suelto = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return false; return true; };
  const nombre = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList[0] ? '.' + e.classList[0] : '');
  const raiz = [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowX));
  const sobra = raiz ? 0 : document.documentElement.scrollWidth - ancho;
  const fuera = [...document.body.querySelectorAll('*')].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.left < ancho && r.right > ancho + 1 && !e.closest('[aria-hidden=true]') && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && util(e) && suelto(e);
  });
  if (sobra <= 1 && !fuera.length) return null;
  const px = Math.round(Math.max(sobra, ...fuera.map((e) => e.getBoundingClientRect().right - ancho)));
  return `${px}px` + (fuera[0] ? ` (${nombre(fuera[0])})` : '');
};

async function revisar(pag) {
  const url = `${ORIGEN}/${pag}/`;
  const errores = new Set();
  const avisos = new Set();
  const error = (m) => errores.add(m);
  const aviso = (m) => avisos.add(m);

  async function conPagina(opciones, fn, preparar) {
    const ctx = await navegador.newContext({ bypassCSP: true, locale: 'es-MX', timezoneId: 'America/Mexico_City', viewport: { width: 390, height: 844 }, ...opciones });
    try {
      const p = await ctx.newPage();
      if (preparar) await preparar(p, ctx);
      await p.goto(url, { waitUntil: 'load', timeout: 20000 });
      await p.waitForTimeout(500);
      await fn(p, ctx);
    } finally { await ctx.close(); }
  }

  const pruebas = {
    // Carga normal: reglas de la casa, consola, terceros, peso, enlaces y accesibilidad.
    'carga normal': () => {
      let peso = 0;
      const pesos = [];
      return conPagina({ serviceWorkers: 'block' }, async (p) => {
        await Promise.all(pesos);
        if (peso > 2.5e6) aviso(`pesa ${(peso / 1e6).toFixed(1)} MB al abrir (meta: 2.5 MB)`);
        const d = await p.evaluate(() => {
          const c = (s, a) => document.querySelector(s)?.getAttribute(a) || '';
          return {
            lang: document.documentElement.lang, titulo: document.title,
            desc: c('meta[name=description]', 'content'), vista: c('meta[name=viewport]', 'content'),
            canon: c('link[rel=canonical]', 'href'), robots: c('meta[name=robots]', 'content'),
            og: ['title', 'description', 'image', 'url'].filter((k) => !c(`meta[property="og:${k}"]`, 'content')),
            ogImg: c('meta[property="og:image"]', 'content'),
            ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
            h1: document.querySelectorAll('h1').length,
            sinAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
            enlaces: [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href.baseVal === undefined ? a.href : new URL(a.href.baseVal, document.baseURI).href))],
            anclas: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)).filter((i) => i && i !== 'top' && !/^[/!]/.test(i) && !document.getElementById(decodeURIComponent(i))),
          };
        });
        const traducida = d.lang === 'en' && await p.locator('link[rel=alternate][hreflang=es-MX]').count(); // traducción declarada con hreflang
        if (d.lang !== 'es-MX' && !traducida) error(`lang="${d.lang}" (debe ser es-MX)`);
        if (!d.titulo) error('falta <title>');
        if (!d.desc) error('falta meta description');
        if (!/width=device-width/.test(d.vista)) error('falta viewport');
        if (/user-scalable=(no|0)|maximum-scale=1(\.0)?(\D|$)/.test(d.vista)) error('el viewport impide hacer zoom');
        if (!d.canon.startsWith('https://')) error('falta canonical absoluto');
        if (d.og.length) error(`falta Open Graph: ${d.og.join(', ')}`);
        if (d.ogImg && !d.ogImg.startsWith('https://')) error('og:image debe ser absoluta');
        if (d.ogImg.startsWith(PUBLICO) && !fs.existsSync(path.join(RAIZ, decodeURIComponent(d.ogImg.slice(PUBLICO.length).split('?')[0])))) error('og:image no existe en el repo');
        if (!d.ld.length) aviso('sin JSON-LD');
        for (const t of d.ld) { try { JSON.parse(t); } catch { error('JSON-LD inválido'); } }
        if (d.h1 !== 1) aviso(`${d.h1} encabezados h1 (debe haber uno)`);
        if (d.sinAlt) error(`${d.sinAlt} imágenes sin alt`);
        const enMapa = fs.readFileSync(path.join(RAIZ, 'sitemap.xml'), 'utf8').includes(`<loc>${PUBLICO}${pag}/</loc>`);
        const oculto = /noindex/.test(d.robots);
        if (oculto && enMapa) error('es noindex pero está en sitemap.xml');
        if (!oculto && !enMapa) aviso('es indexable pero no está en sitemap.xml');
        for (const a of d.anclas) error(`ancla rota: #${a}`);
        for (const e of d.enlaces) {
          if (!e.startsWith(ORIGEN + '/')) continue;
          const f = path.join(RAIZ, decodeURIComponent(new URL(e).pathname));
          const ok = fs.existsSync(f) && (!fs.statSync(f).isDirectory() || fs.existsSync(path.join(f, 'index.html')));
          if (!ok) error(`enlace roto: ${new URL(e).pathname}`);
        }
        if (axe) {
          await p.emulateMedia({ reducedMotion: 'reduce' });
          await p.addScriptTag({ content: axe.source });
          const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'], resultTypes: ['violations'] })).violations.map((x) => ({ id: x.id, impacto: x.impact, n: x.nodes.length, donde: x.nodes[0].target.join(' ') })));
          for (const x of v) (x.impacto === 'critical' ? error : aviso)(`accesibilidad: ${x.id} ×${x.n}, p. ej. ${x.donde}`);
        }
      }, (p) => {
        p.on('pageerror', (e) => error(`error de JavaScript: ${e.message}`));
        p.on('request', (r) => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(ORIGEN)) (PROHIBIDOS.test(new URL(u).host) ? error : aviso)(`pide algo a un tercero al abrir: ${new URL(u).host}`); });
        p.on('response', (r) => {
          if (r.status() >= 400) error(`archivo faltante: ${new URL(r.url()).pathname}`);
          else if (r.url().startsWith(ORIGEN)) pesos.push(r.body().then((b) => { peso += b.length; }, () => {}));
        });
      });
    },
    'anchos de pantalla': () => Promise.all(ANCHOS.map((w) => conPagina({ viewport: { width: w, height: 844 }, serviceWorkers: 'block' }, async (p) => {
      const s = await p.evaluate(desborde);
      if (s) error(`a ${w}px se sale de la pantalla ${s}`);
      await p.screenshot({ path: path.join(SALIDA, `${pag.replaceAll('/', '-')}-${w}.png`) });
    }))),
    'letra al 200 %': () => conPagina({ serviceWorkers: 'block' }, async (p) => {
      await p.addStyleTag({ content: 'html{font-size:200% !important}' });
      const s = await p.evaluate(desborde);
      if (s) aviso(`con letra al 200 % se sale de la pantalla ${s}`);
    }),
    'sin JavaScript': () => conPagina({ javaScriptEnabled: false }, async (p) => {
      const texto = (await p.locator('body').innerText()).trim();
      if (texto.length < 200) error(`sin JavaScript casi no se lee nada (${texto.length} caracteres)`);
      if (!(await p.locator('a[href*="wa.me"], a[href^="tel:"], a[href*="api.whatsapp.com"]').count())) aviso('sin JavaScript no hay enlace de WhatsApp ni teléfono');
    }),
    'almacenamiento bloqueado': () => conPagina({ serviceWorkers: 'block' }, async () => {}, async (p) => {
      p.on('pageerror', (e) => error(`con almacenamiento bloqueado falla: ${e.message}`));
      await p.addInitScript(() => {
        for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('bloqueado', 'SecurityError'); } });
      });
    }),
    'movimiento reducido': () => conPagina({ reducedMotion: 'reduce', serviceWorkers: 'block' }, async (p) => {
      const n = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && a.effect.getTiming().duration > 1).length);
      if (n) aviso(`${n} animaciones infinitas siguen con «reducir movimiento»`);
    }),
    'sin señal': () => conPagina({}, async (p, ctx) => {
      if (!(await p.evaluate(() => window.__sw))) return;
      const listo = await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 10000))]));
      if (!listo) { error('el service worker no termina de instalarse (¿un archivo de su lista no existe?)'); return; }
      await p.waitForTimeout(500);
      await ctx.setOffline(true);
      try {
        await p.reload({ waitUntil: 'load', timeout: 10000 });
        if ((await p.locator('body').innerText()).trim().length < 200) error('sin señal abre casi vacío');
      } catch { error('tiene service worker pero no abre sin señal'); }
    }, (p) => p.addInitScript(() => {
      const c = navigator.serviceWorker;
      if (!c) return;
      const registrar = c.register.bind(c);
      c.register = (...a) => { window.__sw = true; return registrar(...a); };
    })),
  };
  await Promise.all(Object.entries(pruebas).map(async ([nombre, fn]) => {
    try { await fn(); } catch (e) { error(`no se pudo probar «${nombre}»: ${e.message.split('\n')[0]}`); }
  }));
  return { pag, errores, avisos };
}

let total = 0;
try {
  const resultados = [];
  const cola = [...paginas.entries()];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let t; (t = cola.shift());) resultados[t[0]] = await revisar(t[1]);
  }));
  for (const { pag, errores, avisos } of resultados) {
    total += errores.size;
    console.log(`\n${pag}: ${errores.size} errores, ${avisos.size} avisos`);
    for (const m of errores) console.log(`  ERROR  ${m}`);
    for (const m of avisos) console.log(`  AVISO  ${m}`);
  }
} finally {
  await navegador.close();
  servidor.closeAllConnections();
  servidor.close();
}
console.log(`\nCapturas: ${SALIDA}`);
process.exitCode = total ? 1 : 0;
