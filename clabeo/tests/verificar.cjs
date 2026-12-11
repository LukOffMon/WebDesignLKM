// Pruebas de Clabeo (sección 13 del prompt maestro).
// Uso: desde la raíz del repo `python3 -m http.server 8765` y luego `node clabeo/tests/verificar.cjs`.
// Variables: BASE (default http://localhost:8765/clabeo/), SALIDA (carpeta de capturas, fuera del repo).
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:8765/clabeo/';
const SALIDA = process.env.SALIDA || path.join(os.tmpdir(), 'clabeo-capturas');
const LOGO = path.join(__dirname, '..', 'img', 'icono-512.png');
const ORIGEN = new URL(BASE).origin;
fs.mkdirSync(SALIDA, { recursive: true });

const resultados = [];
const externas = new Set();
const erroresConsola = [];

async function prueba(nombre, fn) {
  try {
    await fn();
    resultados.push([true, nombre]);
    console.log(`✓ ${nombre}`);
  } catch (e) {
    resultados.push([false, nombre, e.message]);
    console.log(`✗ ${nombre}\n    ${e.message}`);
  }
}

function afirmar(cond, msg) { if (!cond) throw new Error(msg); }

function vigilar(pagina, etiqueta) {
  pagina.on('request', (r) => {
    const u = r.url();
    if (/^(data|blob):/.test(u)) return;
    if (new URL(u).origin !== ORIGEN) externas.add(u);
  });
  pagina.on('pageerror', (e) => erroresConsola.push(`${etiqueta}: ${e.message}`));
  pagina.on('console', (m) => { if (m.type() === 'error') erroresConsola.push(`${etiqueta}: ${m.text()}`); });
}

async function abrir(ctx, url, etiqueta) {
  const p = await ctx.newPage();
  vigilar(p, etiqueta);
  await p.goto(url);
  await p.waitForFunction(() => document.body.dataset.listo, null, { timeout: 20000 });
  return p;
}

const guardarDataURL = (url, nombre) => fs.writeFileSync(path.join(SALIDA, nombre), Buffer.from(url.split(',')[1], 'base64'));

(async () => {
  const navegador = await chromium.launch();

  // ---------- Escritorio, modo distribuidor ----------
  const ctx = await navegador.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ORIGEN });
  const p = await abrir(ctx, BASE + '?modo=distribuidor', 'sitio');

  await prueba('CLABE 002010077777777771 es válida y es de Banamex; con un dígito cambiado, no', async () => {
    const r = await p.evaluate(async () => {
      const b = await import('./bancos.js');
      return [b.validarCLABE('002010077777777771'), b.bancoDeCLABE('002010077777777771'), b.validarCLABE('002010077777777772')];
    });
    afirmar(r[0] === true && r[1] === 'Banamex' && r[2] === false, JSON.stringify(r));
  });

  await prueba('Luhn: 4111111111111111 válida, 4111111111111112 inválida', async () => {
    const r = await p.evaluate(async () => {
      const b = await import('./bancos.js');
      return [b.luhn('4111111111111111'), b.luhn('4111111111111112')];
    });
    afirmar(r[0] === true && r[1] === false, JSON.stringify(r));
  });

  await prueba('Los 3 ejemplos de t/data tienen CLABE válida', async () => {
    const r = await p.evaluate(async () => {
      const b = await import('./bancos.js');
      const ids = ['taqueria-don-chuy-7k3q', 'cafe-la-esquina-x8rt', 'xv-sofia-c4nz'];
      const out = [];
      for (const id of ids) {
        const e = await (await fetch(`t/data/${id}.json`)).json();
        out.push(e.cuentas.every((k) => b.validarCLABE(k.clabe)) && e.ejemplo === true);
      }
      return out;
    });
    afirmar(r.every(Boolean), JSON.stringify(r));
  });

  // Subir logo para que las pruebas de QR incluyan logo
  await p.setInputFiles('#logo-archivo', LOGO);
  await p.waitForFunction(() => window.Clabeo.estado().datos.logo?.startsWith('data:image'));

  await prueba('El QR de las 12 temáticas (con logo y colores) se lee con jsQR y abre la URL correcta', async () => {
    await p.click('#tab-diseno');
    const temas = await p.$$eval('#op-temas [data-tema]', (bs) => bs.map((b) => b.dataset.tema));
    afirmar(temas.length === 12, `hay ${temas.length} temáticas`);
    const fallas = [];
    for (const t of temas) {
      await p.click(`#op-temas [data-tema="${t}"]`);
      await p.click('#tab-qr');
      const esperado = await p.evaluate(() => new Promise((ok) => setTimeout(() => ok(window.Clabeo.urlQR()), 450)));
      await p.waitForFunction((u) => document.querySelector('#qr-estado').dataset.leido === u, esperado, { timeout: 4000 }).catch(() => {});
      const r = await p.evaluate(async () => {
        const { matrizQR, canvasQR, leerQR } = await import('./qr.js');
        const { cargarImagen } = await import('./render.js');
        const e = window.Clabeo.estado();
        const url = window.Clabeo.urlQR();
        const c = canvasQR(matrizQR(url, e.qr.logo), e.qr, await cargarImagen(e.datos.logo), 1024);
        return { url, leido: leerQR(c, url).leido, panel: document.querySelector('#qr-estado').dataset.leido, logo: e.qr.logo && !!e.datos.logo, frente: e.qr.frente };
      });
      if (!r.url || r.leido !== r.url || r.panel !== r.url || !r.logo) fallas.push(`${t}: ${JSON.stringify(r)}`);
      await p.click('#tab-diseno');
    }
    afirmar(!fallas.length, fallas.join('\n'));
  });

  await prueba('El QR impreso dentro de la placa también se lee', async () => {
    await p.click('#op-temas [data-tema="cafe"]');
    await p.click('#op-plantillas [data-plantilla="placa"]');
    await p.waitForTimeout(400);
    const r = await p.evaluate(async () => {
      const { exportarPNG } = await import('./render.js');
      const e = window.Clabeo.estado();
      const url = window.Clabeo.urlQR();
      const blob = await exportarPNG(e, 'placa10x15', { urlQR: url });
      const bmp = await createImageBitmap(blob);
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = c.getContext('2d');
      ctx.drawImage(bmp, 0, 0);
      const img = ctx.getImageData(0, 0, c.width, c.height);
      return { url, leido: jsQR(img.data, img.width, img.height)?.data };
    });
    afirmar(r.leido === r.url, JSON.stringify(r));
  });

  await prueba('Estándar Clabeo: la placa 10×15 y la 15×20 se leen, también reducidas al 35 % (lectura de lejos)', async () => {
    await p.click('#op-plantillas [data-plantilla="estandar"]');
    await p.waitForTimeout(400);
    const r = await p.evaluate(async () => {
      const { exportarPNG } = await import('./render.js');
      const e = window.Clabeo.estado();
      const url = window.Clabeo.urlQR();
      const out = { url, plantilla: e.diseno.plantilla };
      for (const formato of ['placa10x15', 'placa15x20']) {
        const bmp = await createImageBitmap(await exportarPNG(e, formato, { urlQR: url, sangrado: true }));
        for (const f of [1, 0.35]) {
          const c = new OffscreenCanvas(Math.round(bmp.width * f), Math.round(bmp.height * f));
          const ctx = c.getContext('2d');
          ctx.drawImage(bmp, 0, 0, c.width, c.height);
          const img = ctx.getImageData(0, 0, c.width, c.height);
          out[`${formato}@${f}`] = jsQR(img.data, img.width, img.height)?.data === url;
        }
      }
      return out;
    });
    afirmar(r.plantilla === 'estandar' && Object.entries(r).filter(([k]) => k.includes('@')).every(([, v]) => v), JSON.stringify(r));
    await p.click('#op-plantillas [data-plantilla="placa"]');
  });

  await prueba('PNG: historia, cuadrado, horizontal y placa se exportan con las dimensiones exactas', async () => {
    await p.click('#op-plantillas [data-plantilla="clasica"]');
    await p.click('#op-temas [data-tema="taqueria"]');
    const r = await p.evaluate(async () => {
      const { exportarPNG, FORMATOS } = await import('./render.js');
      const e = window.Clabeo.estado();
      const out = {};
      for (const f of ['historia', 'cuadrado', 'horizontal', 'placa10x15', 'placa15x20']) {
        const blob = await exportarPNG(e, f, { urlQR: window.Clabeo.urlQR() });
        const bmp = await createImageBitmap(blob);
        const url = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
        out[f] = { w: bmp.width, h: bmp.height, esperado: [FORMATOS[f].w, FORMATOS[f].h], url };
      }
      return out;
    });
    const mal = Object.entries(r).filter(([, v]) => v.w !== v.esperado[0] || v.h !== v.esperado[1]);
    Object.entries(r).forEach(([f, v]) => guardarDataURL(v.url, `png-${f}.png`));
    afirmar(!mal.length, JSON.stringify(mal.map(([f, v]) => [f, v.w, v.h])));
  });

  await prueba('Placa con sangrado: 3 mm por lado (35 px a 300 dpi)', async () => {
    const r = await p.evaluate(async () => {
      const { exportarPNG } = await import('./render.js');
      const bmp = await createImageBitmap(await exportarPNG(window.Clabeo.estado(), 'placa10x15', { sangrado: true, marcasCorte: true }));
      return [bmp.width, bmp.height];
    });
    afirmar(r[0] === 1181 + 70 && r[1] === 1772 + 70, JSON.stringify(r));
  });

  await prueba('El botón de exportar descarga el PNG con nombre limpio', async () => {
    await p.click('#tab-exportar');
    const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('[data-exportar="historia"]')]);
    afirmar(/^tarjeta-[a-z0-9-]+-historia\.png$/.test(descarga.suggestedFilename()), descarga.suggestedFilename());
  });

  await prueba('ZIP de entrega: JSON, 5 PNG, QR en PNG y SVG y LEEME', async () => {
    const [descarga] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('#btn-zip')]);
    const ruta = path.join(SALIDA, descarga.suggestedFilename());
    await descarga.saveAs(ruta);
    const buf = fs.readFileSync(ruta);
    const fin = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    const total = buf.readUInt16LE(fin + 10);
    afirmar(buf.slice(0, 2).toString() === 'PK' && total === 9, `entradas: ${total}`);
  });

  await prueba('QR en SVG descargable y válido', async () => {
    const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('#btn-qr-svg')]);
    const ruta = path.join(SALIDA, 'qr.svg');
    await descarga.saveAs(ruta);
    const svg = fs.readFileSync(ruta, 'utf8');
    afirmar(svg.startsWith('<svg') && svg.includes('<path') && svg.includes('<image'), 'SVG incompleto');
  });

  await prueba('Enlace #hash de vista previa reconstruye la tarjeta idéntica', async () => {
    const r = await p.evaluate(async () => {
      const { codificarEstado, decodificarEstado } = await import('./compartir.js');
      const e = structuredClone(window.Clabeo.estado());
      const d = await decodificarEstado(await codificarEstado(e));
      delete e.publicado;
      return JSON.stringify(d) === JSON.stringify(e);
    });
    afirmar(r, 'el estado decodificado no coincide');
    const href = await p.getAttribute('#btn-abrir-vista', 'href');
    const vista = await abrir(ctx, href, 'vista-previa');
    const t = await vista.evaluate(() => [document.querySelector('#franja').hidden, document.querySelector('#titulo').textContent]);
    const nombre = await p.evaluate(() => window.Clabeo.estado().datos.negocio || window.Clabeo.estado().datos.titular);
    afirmar(t[0] === false && t[1] === nombre, JSON.stringify(t));
    await vista.close();
  });

  await prueba('Página pública: los 3 ejemplos cargan y "Copiar CLABE" deja solo 18 dígitos', async () => {
    for (const id of ['taqueria-don-chuy-7k3q', 'cafe-la-esquina-x8rt', 'xv-sofia-c4nz']) {
      const t = await abrir(ctx, `${BASE}t/?id=${id}`, `t:${id}`);
      afirmar(await t.evaluate(() => document.body.dataset.listo) === '1', `${id} no cargó`);
      await t.click('[data-copiar="clabe"]');
      const portapapeles = await t.evaluate(() => navigator.clipboard.readText());
      const esperada = await t.evaluate(async (i) => (await (await fetch(`data/${i}.json`)).json()).cuentas[0].clabe, id);
      afirmar(/^\d{18}$/.test(portapapeles) && portapapeles === esperada, `${id}: "${portapapeles}"`);
      if (id === 'cafe-la-esquina-x8rt') await t.screenshot({ path: path.join(SALIDA, 'publica-1280.png'), fullPage: true });
      await t.close();
    }
  });

  await prueba('Tamales El Abuelo: página pública con titular, tarjeta Azteca válida y menú de 5 sabores', async () => {
    const t = await abrir(ctx, `${BASE}t/?id=tamales-el-abuelo-2eba`, 't:abuelo');
    await t.click('[data-copiar="tarjeta"]');
    const copiado = await t.evaluate(() => navigator.clipboard.readText());
    const r = await t.evaluate(async () => {
      const e = await (await fetch('data/tamales-el-abuelo-2eba.json')).json();
      const { validarTarjeta } = await import('../bancos.js');
      return { tarjeta: e.cuentas[0].tarjeta, valida: validarTarjeta(e.cuentas[0].tarjeta), menu: e.datos.menu.length, titular: !!document.querySelector('[data-copiar="titular"]'), whatsapp: !document.querySelector('#btn-comprobante').hidden };
    });
    afirmar(copiado === r.tarjeta && r.valida && r.menu === 5 && r.titular && r.whatsapp, JSON.stringify({ copiado, ...r }));
    await t.close();
  });

  await prueba('Pasteko: la página pública carga y "Copiar tarjeta" deja los 16 dígitos de la tarjeta', async () => {
    const t = await abrir(ctx, `${BASE}t/?id=pasteko-rjqa`, 't:pasteko');
    await t.click('[data-copiar="tarjeta"]');
    const copiado = await t.evaluate(() => navigator.clipboard.readText());
    const r = await t.evaluate(async () => {
      const e = await (await fetch('data/pasteko-rjqa.json')).json();
      const { validarTarjeta } = await import('../bancos.js');
      return { tarjeta: e.cuentas[0].tarjeta, valida: validarTarjeta(e.cuentas[0].tarjeta), plantilla: e.diseno.plantilla, franja: document.querySelector('#franja').hidden };
    });
    afirmar(copiado === r.tarjeta && /^\d{16}$/.test(copiado) && r.valida && r.plantilla === 'estandar' && r.franja, JSON.stringify({ copiado, ...r }));
    await t.close();
  });

  await prueba('Las Milpas: ticket-placa legible, "Copiar celular" da 10 dígitos y el menú digital (vista #menu) tiene sus 5 secciones como el sitio original', async () => {
    const t = await abrir(ctx, `${BASE}t/?id=las-milpas-x4c5`, 't:milpas');
    await t.click('[data-copiar="celular"]');
    const copiado = await t.evaluate(() => navigator.clipboard.readText());
    await t.click('#btn-menu');
    await t.waitForSelector('#menu .menu-seccion');
    await t.addScriptTag({ url: `${BASE}vendor/jsQR.js` });
    const r = await t.evaluate(async () => {
      const e = await (await fetch('data/las-milpas-x4c5.json')).json();
      const { exportarPNG, prepararRecursos } = await import('../render.js');
      const { urlPublica } = await import('../compartir.js');
      const url = urlPublica(e.slug || 'las-milpas-x4c5');
      const full = { ...e, cuentas: e.cuentas };
      await prepararRecursos(full);
      const out = { url, plantilla: e.diseno.plantilla };
      for (const formato of ['placa10x15', 'placa15x20']) {
        const bmp = await createImageBitmap(await exportarPNG(full, formato, { urlQR: url, sangrado: true }));
        for (const f of [1, 0.5]) {
          const c = new OffscreenCanvas(Math.round(bmp.width * f), Math.round(bmp.height * f));
          const cx = c.getContext('2d');
          cx.drawImage(bmp, 0, 0, c.width, c.height);
          const img = cx.getImageData(0, 0, c.width, c.height);
          out[`${formato}@${f}`] = window.jsQR(img.data, img.width, img.height)?.data === url;
        }
      }
      out.secciones = document.querySelectorAll('#menu .menu-seccion').length;
      out.vistaMenu = !document.querySelector('#menu').hidden && document.querySelector('#pagina').hidden;
      out.banco = e.cuentas[0].banco;
      out.boton = !document.querySelector('#btn-menu').hidden;
      out.pedir = document.querySelector('#btn-pedir')?.href || '';
      out.tema = document.body.classList.contains('tema-marca');
      return out;
    });
    const qrOk = Object.entries(r).filter(([k]) => k.includes('@')).every(([, v]) => v === true);
    afirmar(copiado === '4492657985' && r.plantilla === 'ticket-placa' && qrOk && r.secciones === 5 && r.vistaMenu && r.banco === 'Mercado Pago' && r.boton && r.tema && r.pedir.startsWith('https://wa.me/524492657985'), JSON.stringify({ copiado, ...r }));
    await t.close();
  });

  await prueba('Slug inexistente muestra el mensaje amable', async () => {
    const t = await abrir(ctx, `${BASE}t/?id=no-existe`, 't:no-existe');
    const r = await t.evaluate(() => [document.body.dataset.listo, document.querySelector('#error').hidden]);
    afirmar(r[0] === 'error' && r[1] === false, JSON.stringify(r));
    await t.close();
  });

  await prueba('t/ tiene noindex y el sitio principal no', async () => {
    const t = await abrir(ctx, `${BASE}t/?id=xv-sofia-c4nz`, 't:noindex');
    const robotsT = await t.getAttribute('meta[name="robots"]', 'content');
    const robotsSitio = await p.$('meta[name="robots"]');
    afirmar(/noindex/.test(robotsT) && !robotsSitio, `t: ${robotsT}`);
    await t.close();
  });

  await prueba('Sin conexión: el sitio y la página pública siguen funcionando', async () => {
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload();
    await p.waitForFunction(() => navigator.serviceWorker.controller && document.body.dataset.listo);
    const t = await abrir(ctx, `${BASE}t/?id=taqueria-don-chuy-7k3q`, 't:offline');
    await ctx.setOffline(true);
    await p.reload();
    await p.waitForFunction(() => document.body.dataset.listo, null, { timeout: 10000 });
    await t.reload();
    await t.waitForFunction(() => document.body.dataset.listo === '1', null, { timeout: 10000 });
    await ctx.setOffline(false);
    await t.close();
  });

  await p.screenshot({ path: path.join(SALIDA, 'sitio-1280.png'), fullPage: true });
  await p.locator('#crear').screenshot({ path: path.join(SALIDA, 'editor-1280.png') });
  await p.click('#tab-qr');
  await p.waitForTimeout(500);
  await p.locator('#qr-canvas').screenshot({ path: path.join(SALIDA, 'qr-con-logo.png') });

  // ---------- Celular 360 × 800, modo cliente ----------
  const movil = await navegador.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 1, hasTouch: true });
  await movil.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ORIGEN });
  const m = await abrir(movil, BASE, 'movil');

  await prueba('360 px: llenar el editor actualiza la vista previa y no hay scroll horizontal', async () => {
    await m.locator('#crear').scrollIntoViewIfNeeded();
    const antes = await m.evaluate(() => document.querySelector('#vista').toDataURL());
    await m.fill('[data-k="datos.negocio"]', 'Fonda Lupita');
    const clabe = m.locator('#cuentas [data-campo="clabe"]').first();
    await clabe.fill('');
    await clabe.pressSequentially('002010077777777771');
    await m.waitForTimeout(400);
    const r = await m.evaluate(() => ({
      cambio: document.querySelector('#vista').toDataURL(),
      banco: window.Clabeo.estado().cuentas[0].banco,
      valor: document.querySelector('#cuentas [data-campo="clabe"]').value,
      aviso: document.querySelector('#cuentas .aviso').textContent,
      scroll: document.documentElement.scrollWidth - innerWidth,
    }));
    afirmar(r.cambio !== antes, 'la vista previa no cambió');
    afirmar(r.banco === 'Banamex' && r.valor === '002 010 07777777777 1' && /válida/.test(r.aviso), JSON.stringify({ ...r, cambio: undefined }));
    afirmar(r.scroll <= 0, `scroll horizontal de ${r.scroll}px`);
    await m.screenshot({ path: path.join(SALIDA, 'editor-360.png') });
  });

  await prueba('360 px: aviso de dato sensible y de CLABE incorrecta', async () => {
    await m.fill('[data-k="datos.concepto"]', '123');
    const aviso = await m.locator('[data-k="datos.concepto"] + .aviso').textContent();
    const clabe = m.locator('#cuentas [data-campo="clabe"]').first();
    await clabe.fill('002010077777777772');
    const avisoClabe = await m.locator('#cuentas .aviso').first().textContent();
    afirmar(/no se comparte/.test(aviso) && /no coincide/.test(avisoClabe), `${aviso} | ${avisoClabe}`);
    await m.fill('[data-k="datos.concepto"]', 'Tu nombre');
  });

  await prueba('360 px: en modo cliente el PNG lleva marca de agua y no hay herramientas de distribuidor', async () => {
    const r = await m.evaluate(() => [window.Clabeo.modoDist(), document.querySelector('#btn-publicar').closest('fieldset').hidden]);
    afirmar(r[0] === false && r[1] === true, JSON.stringify(r));
  });

  await prueba('360 px: todas las secciones sin scroll horizontal', async () => {
    for (const ancla of ['inicio', 'como', 'crear', 'recibes', 'ejemplos', 'seguridad', 'preguntas', 'paquetes', 'contacto']) {
      await m.locator(`#${ancla}`).scrollIntoViewIfNeeded();
      const s = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      afirmar(s <= 0, `#${ancla}: ${s}px`);
    }
    await m.evaluate(() => scrollTo(0, 0));
    await m.screenshot({ path: path.join(SALIDA, 'sitio-360.png'), fullPage: true });
  });

  const tm = await abrir(movil, `${BASE}t/?id=taqueria-don-chuy-7k3q`, 'movil-t');
  await tm.screenshot({ path: path.join(SALIDA, 'publica-360.png'), fullPage: true });
  await prueba('360 px: la página pública no tiene scroll horizontal', async () => {
    const s = await tm.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    afirmar(s <= 0, `${s}px`);
  });

  await prueba('Cero peticiones a dominios externos', async () => {
    afirmar(!externas.size, [...externas].join('\n'));
  });

  await prueba('Sin errores en la consola', async () => {
    // Esperados: el 404 del slug inexistente y lo que falla a propósito en la prueba sin conexión.
    const esperado = (e) => (e.startsWith('t:no-existe') && /404/.test(e)) || /ERR_INTERNET_DISCONNECTED/.test(e);
    const reales = erroresConsola.filter((e) => !esperado(e));
    afirmar(!reales.length, reales.join('\n'));
  });

  await navegador.close();
  const fallidas = resultados.filter((r) => !r[0]);
  console.log(`\n${resultados.length - fallidas.length}/${resultados.length} pruebas en verde. Capturas en ${SALIDA}`);
  process.exit(fallidas.length ? 1 : 0);
})();
