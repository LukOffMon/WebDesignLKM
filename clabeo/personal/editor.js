// Editor de tarjetas personales.
import { CONFIG, enlaceWhatsApp } from '../config.js';
import { ESTRUCTURAS, ESTILOS, PATRONES_P, FUENTES_P, EJEMPLOS_P, personalInicial, normalizar, disenoDeEstilo, prepararPersonal, dibujarCara, contenidoQR, enlacePrevio, vcard, fotoVcard, slugPersonal, urlPersonal, urlSitio, urlRed, slugCobro, telMX, nombreCompleto, problemasColor, OP_QR } from '../personales.js';
import { cargarImagen, limpiar } from '../render.js';
import { matrizQR, canvasQR, svgQR, leerQR } from '../qr.js';
import { crearZIP } from '../zip.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const CLAVE = 'clabeo.personales', ACTUAL = 'clabeo.personal.actual', DIST = 'clabeo.distribuidor';
let estado, dist = false, turno = 0;
const luego = (fn, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };
const leer = (r) => r.split('.').reduce((o, k) => o?.[k], estado);
function poner(r, v) { const p = r.split('.'), u = p.pop(); p.reduce((o, k) => o[k], estado)[u] = v; }
function avisar(t) { const el = $('#toast'); el.textContent = t; el.classList.add('visible'); clearTimeout(avisar.t); avisar.t = setTimeout(() => el.classList.remove('visible'), 2400); }

// ---------- Guardado ----------
const lista = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; } };
function escribir(l) { try { localStorage.setItem(CLAVE, JSON.stringify(l)); return true; } catch { avisar('No hay espacio: borra una tarjeta vieja o usa una imagen más ligera'); return false; } }
const vacia = (e) => !Object.values(e.datos).some(Boolean);
const guardar = () => {
  if (vacia(estado)) return;
  if (escribir([{ id: estado.id, fecha: Date.now(), estado }, ...lista().filter((t) => t.id !== estado.id)].slice(0, 20))) { localStorage.setItem(ACTUAL, estado.id); $('#guardado').textContent = 'Guardada en este dispositivo.'; }
  $('#n-mis').textContent = lista().length;
};
const guardarLuego = luego(guardar, 500);
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function abrir(e, { copia = false } = {}) {
  estado = normalizar(e);
  if (copia || !estado.id) { estado.id = nuevoId(); estado.slug = ''; estado.publicado = false; delete estado.ejemplo; }
  sincronizar(); cambio();
}

function pintarMis() {
  const ul = $('#lista-mis'); ul.replaceChildren();
  const l = lista();
  if (!l.length) { const li = document.createElement('li'); li.textContent = 'Todavía no tienes tarjetas guardadas.'; ul.append(li); }
  for (const t of l) {
    const li = document.createElement('li'), n = document.createElement('span'), nombre = t.estado.datos.nombre || t.estado.datos.empresa || 'Sin nombre';
    n.className = 'nombre'; const b = document.createElement('b'); b.textContent = nombre; n.append(b); li.append(n);
    if (t.id === estado.id) li.className = 'actual';
    const boton = (txt, fn) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'enlace'; x.textContent = txt; x.onclick = fn; li.append(x); };
    boton('Abrir', () => { abrir(t.estado); $('#dlg-mis').close(); });
    boton('Duplicar', () => { abrir(t.estado, { copia: true }); $('#dlg-mis').close(); avisar('Copia lista'); });
    boton('Borrar', () => { if (!confirm(`¿Borrar la tarjeta de ${nombre}?`)) return; escribir(lista().filter((x) => x.id !== t.id)); if (t.id === estado.id) abrir(personalInicial()); $('#n-mis').textContent = lista().length; pintarMis(); });
    ul.append(li);
  }
}

// ---------- Formulario ----------
function sincronizar() {
  for (const el of $$('[data-k]')) el.value = leer(el.dataset.k) ?? '';
  const img = !!estado.datos.logo; $('#btn-quitar').hidden = !img; $('#ajustes-imagen').hidden = !img;
  revisar(); seleccion(); pintarMini();
}
function revisar() {
  const d = estado.datos, av = (k, t) => { $(`#av-${k}`).textContent = t || ''; };
  for (const k of ['whatsapp', 'telefono']) av(k, d[k] && telMX(d[k]).length < 13 ? 'Faltan dígitos: son 10.' : '');
  av('sitio', d.sitio && !urlSitio(d.sitio) ? 'No parece un sitio web. Ejemplo: tusitio.mx' : '');
  for (const r of ['instagram', 'facebook', 'tiktok', 'linkedin']) av(r, d[r].trim() && !urlRed(r, d[r]) ? 'Pon tu usuario o el enlace de esa misma red.' : '');
  av('cobro', d.cobro.trim() && !slugCobro(d.cobro) ? 'Pega el enlace de tu tarjeta de cobro de Clabeo.' : '');
}
function seleccion() {
  $$('#op-estructuras button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === estado.diseno.estructura)));
  $$('#op-estilos button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === estado.diseno.estilo)));
}
async function pintarMini() {
  const c = $('#mini'), x = c.getContext('2d'); x.clearRect(0, 0, 144, 144);
  const img = await cargarImagen(estado.datos.logo); if (!img) return;
  const e = Math.min(132 / img.width, 132 / img.height); x.fillStyle = estado.diseno.colores.fondo; x.fillRect(0, 0, 144, 144);
  x.drawImage(img, (144 - img.width * e) / 2, (144 - img.height * e) / 2, img.width * e, img.height * e);
}
async function subir(ev) {
  const f = ev.target.files?.[0]; ev.target.value = ''; if (!f) return;
  if (f.size > 12e6) return avisar('La imagen pesa más de 12 MB: usa una más ligera');
  const url = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); });
  const img = await cargarImagen(url); if (!img) return avisar('No pude abrir esa imagen');
  const w = img.naturalWidth || 1000, h = img.naturalHeight || 1000, e = Math.min(1, 1000 / Math.max(w, h)) , c = document.createElement('canvas');
  c.width = Math.round(w * e); c.height = Math.round(h * e); const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
  // Las fotos y los logos con fondo se acomodan solos: solo un PNG con transparencia va suelto sobre el color
  const px = x.getImageData(0, 0, c.width, c.height).data; let hueco = false;
  for (let i = 3; i < px.length; i += 4 * 97) if (px[i] < 200) { hueco = true; break; }
  const webp = c.toDataURL('image/webp', .86);
  estado.datos.logo = webp.startsWith('data:image/webp') ? webp : c.toDataURL(hueco ? 'image/png' : 'image/jpeg', .86);
  Object.assign(estado.diseno, { logoForma: hueco ? 'libre' : 'circulo', logoTam: 1, imgX: 0, imgY: 0, imgZoom: 1 });
  sincronizar(); cambio();
}

// ---------- Vista previa ----------
const qrActual = () => contenidoQR(estado, dist || estado.publicado);
async function dibujar() {
  const mio = ++turno, img = await prepararPersonal(estado); if (mio !== turno) return;
  const qr = qrActual(), ancho = Math.min(1440, Math.max(720, Math.round($('#vFrente').clientWidth * devicePixelRatio)));
  dibujarCara($('#vFrente'), 'frente', estado, { img, ancho }); dibujarCara($('#vReverso'), 'reverso', estado, { qr, ancho });
  const p = problemasColor(estado.diseno.colores); $('#alerta').hidden = !p.length; $('#alerta').textContent = p.join(' ');
  const s = $('#qr-estado'), m = qr && matrizQR(qr.texto, false);
  const ok = m && leerQR(canvasQR(m, OP_QR('#1A1A1A', '#FFFFFF'), null, 700), null).ok;
  s.className = `qr-estado ${ok ? 'bien' : 'mal'}`;
  s.textContent = !qr ? 'Pon tu nombre y un teléfono o correo para crear tu QR.' : !ok ? 'El QR trae demasiados datos: acorta el sitio o el correo.' : qr.tipo === 'pagina' ? 'Comprobado: se lee y abre la página de la tarjeta.' : 'Comprobado: se lee y guarda tu contacto, hasta sin internet.';
  document.body.dataset.dibujo = String(mio);
}
const miniaturas = luego(async () => {
  if ($('#panel-diseno').hidden) return;
  const img = await prepararPersonal(estado);
  for (const b of $$('#op-estructuras button')) dibujarCara($('canvas', b), 'frente', { ...estado, diseno: { ...estado.diseno, estructura: b.dataset.id } }, { img, ancho: 360 });
}, 200);
function cambio() {
  if (!estado.slug && estado.datos.nombre) estado.slug = slugPersonal(estado);
  else if (!estado.publicado && estado.datos.nombre) estado.slug = slugPersonal(estado).replace(/-[a-z0-9]{4}$/, estado.slug.slice(-5)); // conserva el final para que el enlace no baile
  $('#url-publica').textContent = estado.slug ? urlPersonal(estado.slug) : 'pon tu nombre';
  dibujar(); miniaturas(); guardarLuego(); enlazar();
}
const enlazar = luego(async () => {
  const { url, sinLogo } = await enlacePrevio(estado);
  $('#btn-abrir').href = url.replace(CONFIG.baseURL, new URL('../', location.href).href);
  $('#btn-copiar').dataset.url = url;
  $('#nota-vista').textContent = `Es un enlace de prueba${sinLogo ? ' y va sin tu imagen, para que no sea larguísimo' : ''}. El definitivo es corto y te lo entrega LKM’r.`;
  const d = estado.datos;
  $('#btn-pedir').href = enlaceWhatsApp(`Hola, quiero mi tarjeta personal de Clabeo.\n\nNombre: ${nombreCompleto(d) || '(pendiente)'}\nDiseño: ${ESTRUCTURAS.find((x) => x.id === estado.diseno.estructura).nombre}, ${ESTILOS.find((x) => x.id === estado.diseno.estilo).nombre}${d.logo ? '\nTe mando mi logo o foto por aquí.' : ''}\n\n${url}`);
}, 350);

// ---------- Salidas ----------
function bajar(blob, nombre) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const base = () => limpiar(estado.datos.nombre || estado.datos.empresa || 'tarjeta');
const png = (c) => new Promise((ok) => c.toBlob(ok, 'image/png'));
async function cara(cual, op = {}) {
  const img = await prepararPersonal(estado);
  return png(dibujarCara(document.createElement('canvas'), cual, estado, { img, qr: qrActual(), ancho: 1800, marca: !dist, ...op }));
}
const tarjetaVcf = async () => vcard(estado, { foto: await fotoVcard(estado), url: dist || estado.publicado ? urlPersonal(estado.slug) : '' });
const completa = () => { if (estado.datos.nombre.trim() && qrActual()) return true; avisar('Primero pon tu nombre y un teléfono o correo'); return false; };
const publicable = () => { const e = structuredClone(estado); delete e.id; e.publicado = true; return JSON.stringify(e, null, 1); };
async function zip() {
  if (!completa()) return;
  const bytes = async (b) => new Uint8Array(await b.arrayBuffer()), n = base(), m = matrizQR(qrActual().texto, false), op = OP_QR('#111111', '#FFFFFF'), url = urlPersonal(estado.slug);
  const imp = { sangrado: true, ancho: 2268 }; // 96 × 56 mm a 600 dpi
  bajar(crearZIP([
    { nombre: `${n}/${estado.slug}.json`, datos: publicable() },
    { nombre: `${n}/frente.png`, datos: await bytes(await cara('frente')) }, { nombre: `${n}/reverso.png`, datos: await bytes(await cara('reverso')) },
    { nombre: `${n}/imprenta/frente-96x56mm.png`, datos: await bytes(await cara('frente', imp)) }, { nombre: `${n}/imprenta/reverso-96x56mm.png`, datos: await bytes(await cara('reverso', imp)) },
    { nombre: `${n}/qr.png`, datos: await bytes(await png(canvasQR(m, op, null, 1200))) }, { nombre: `${n}/qr.svg`, datos: svgQR(m, op) },
    { nombre: `${n}/${n}.vcf`, datos: await tarjetaVcf() },
    { nombre: `${n}/LEEME.txt`, datos: `Tarjeta personal de ${nombreCompleto(estado.datos)}\r\n\r\nEnlace: ${url}\r\n\r\nImprenta: tarjeta final de 90 x 50 mm. Los archivos de la carpeta "imprenta" miden 96 x 56 mm porque llevan 3 mm de sangrado por lado (600 dpi).\r\nAntes de imprimir, escanea el QR con dos teléfonos.\r\n\r\nClabeo · LKM'r Company · WhatsApp 449 209 4034\r\n` },
  ]), `${n}-clabeo.zip`);
}

// ---------- Arranque ----------
function modo() {
  const p = new URLSearchParams(location.search).get('modo');
  if (p === 'distribuidor') localStorage.setItem(DIST, '1'); if (p === 'cliente') localStorage.removeItem(DIST);
  dist = localStorage.getItem(DIST) === '1';
  $('#aviso-dist').hidden = !dist; $$('.solo-dist').forEach((e) => { e.hidden = !dist; }); $('#ayuda-agua').hidden = dist;
}
function construir() {
  $('#op-fuente').innerHTML = Object.keys(FUENTES_P).map((f) => `<option>${f}</option>`).join('');
  $('#op-patron').innerHTML = PATRONES_P.map(([i, n]) => `<option value="${i}">${n}</option>`).join('');
  $('#op-estructuras').innerHTML = ESTRUCTURAS.map((e) => `<button type="button" data-id="${e.id}"><canvas width="360" height="200" aria-hidden="true"></canvas>${e.nombre}</button>`).join('');
  $('#op-estilos').innerHTML = ESTILOS.map((e) => `<button type="button" data-id="${e.id}"><span class="muestra" aria-hidden="true">${['fondo', 'texto', 'acento', 'papel'].map((k) => `<i style="background:${e.colores[k]}"></i>`).join('')}</span>${e.nombre}</button>`).join('');
  $('#op-estructuras').onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; estado.diseno.estructura = b.dataset.id; sincronizar(); cambio(); };
  $('#op-estilos').onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; const { logoForma, logoTam, imgX, imgY, imgZoom, estructura } = estado.diseno; estado.diseno = { ...disenoDeEstilo(b.dataset.id, estructura), logoForma, logoTam, imgX, imgY, imgZoom }; sincronizar(); cambio(); };
  const tabs = $$('[role="tab"]'), ir = (t) => { tabs.forEach((x) => { const s = x === t; x.setAttribute('aria-selected', String(s)); x.tabIndex = s ? 0 : -1; $(`#${x.getAttribute('aria-controls')}`).hidden = !s; }); miniaturas(); };
  tabs.forEach((t, i) => { t.onclick = () => ir(t); t.onkeydown = (e) => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (p) { const n = tabs[(i + p + tabs.length) % tabs.length]; n.focus(); ir(n); } }; });
  for (const ej of EJEMPLOS_P) {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<canvas width="900" height="500" aria-hidden="true"></canvas><span></span><small></small>';
    $('span', b).textContent = ESTRUCTURAS.find((x) => x.id === ej.diseno.estructura).nombre; $('small', b).textContent = `Estilo ${ESTILOS.find((x) => x.id === ej.diseno.estilo).nombre}`;
    b.onclick = () => { if (!vacia(estado)) guardar(); abrir(ej, { copia: true }); $('#crear').scrollIntoView(); avisar('Lista para cambiarle los datos'); };
    $('#galeria').append(b); prepararPersonal(ej).then((img) => dibujarCara($('canvas', b), 'frente', ej, { img, ancho: 900 }));
  }
}
function arrancar() {
  modo(); construir();
  document.addEventListener('input', (e) => { const k = e.target.dataset?.k; if (!k) return; poner(k, 'num' in e.target.dataset ? Number(e.target.value) : e.target.type === 'color' ? e.target.value.toUpperCase() : e.target.value); revisar(); cambio(); });
  $('#imagen').onchange = subir;
  $('#btn-quitar').onclick = () => { estado.datos.logo = null; estado.diseno.logoForma = 'libre'; sincronizar(); cambio(); };
  $('#btn-mis').onclick = () => { guardar(); pintarMis(); $('#dlg-mis').showModal(); };
  $('#btn-nueva').onclick = () => { guardar(); abrir(personalInicial()); avisar('Tarjeta nueva'); };
  $('#btn-salir-dist').onclick = () => { localStorage.removeItem(DIST); location.search = '?modo=cliente'; };
  $('#btn-copiar').onclick = async () => { try { await navigator.clipboard.writeText($('#btn-copiar').dataset.url); avisar('Enlace copiado'); } catch { avisar('No pude copiar: ábrelo y copia la dirección'); } };
  $$('[data-bajar]').forEach((b) => { b.onclick = async () => { if (!completa()) return; if (b.dataset.bajar === 'contacto') bajar(new Blob([await tarjetaVcf()], { type: 'text/vcard;charset=utf-8' }), `${base()}.vcf`); else bajar(await cara(b.dataset.bajar), `${base()}-${b.dataset.bajar}.png`); }; });
  $('#btn-publicar').onclick = () => { if (!completa()) return; estado.publicado = true; guardar(); bajar(new Blob([publicable()], { type: 'application/json' }), `${estado.slug}.json`); };
  $('#btn-zip').onclick = zip;
  const l = lista(), act = l.find((t) => t.id === localStorage.getItem(ACTUAL)) || l[0];
  $('#n-mis').textContent = l.length; abrir(act?.estado || personalInicial());
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});
  document.body.dataset.listo = '1';
}
if (globalThis.qrcode && globalThis.jsQR) arrancar(); else window.addEventListener('load', arrancar, { once: true });
