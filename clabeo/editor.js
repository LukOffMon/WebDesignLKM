// Editor / simulador de tarjetas.

import { CONFIG, enlaceWhatsApp } from './config.js';
import { BANCOS, OTROS_BANCOS, bancoDeCLABE, mensajeCLABE, mensajeTarjeta, validarCLABE, validarTarjeta, soloDigitos, avisoDatoSensible, formatearCLABE, formatearTarjeta } from './bancos.js';
import { PLANTILLAS, TEMAS, FUENTES, PATRONES, MOSTRAR_CAMPOS, estadoInicial, disenoDeTema, temaPorId, plantillaPorId, contrasteDiseno, arreglarContraste, sorprendeme, textoSobre } from './plantillas.js';
import { FORMATOS, dibujarTarjeta, prepararRecursos, exportarPNG, nombreArchivo, cargarImagen, limpiar, logoDelQR, opcionesQR } from './render.js';
import { matrizQR, canvasQR, svgQR, leerQR, problemasQR, hacerLegible } from './qr.js';
import { generarSlug, urlPublica, enlaceVistaPrevia, urlParaQR } from './compartir.js';
import { crearZIP } from './zip.js';
import { EJEMPLOS } from './ejemplos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CLAVE_TARJETAS = 'clabeo.tarjetas';
const CLAVE_ACTUAL = 'clabeo.actual';
const CLAVE_DIST = 'clabeo.distribuidor';
const MAX_HISTORIAL = 50;
const MAX_CUENTAS = 4;

let estado;
let historial = [];
let posicion = -1;
let formatoVista = 'horizontal';
let cuentaVista = 0;
let urlQR = null;
let fuenteLogo = null; // imagen original para volver a recortar
let modoDist = false;

// ---------- Utilidades ----------

const leer = (obj, ruta) => ruta.split('.').reduce((o, k) => o?.[k], obj);
function escribirRuta(obj, ruta, valor) {
  const partes = ruta.split('.');
  const ultimo = partes.pop();
  partes.reduce((o, k) => (o[k] ??= {}), obj)[ultimo] = valor;
}

const retrasar = (fn, ms) => {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
};

export function avisar(texto) {
  const t = $('#toast');
  t.textContent = texto;
  t.classList.add('visible');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => t.classList.remove('visible'), 2200);
}

export async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  navigator.vibrate?.(30);
}

async function entregarArchivo(blob, nombre) {
  const archivo = new File([blob], nombre, { type: blob.type });
  const movil = matchMedia('(pointer: coarse)').matches;
  if (movil && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo], title: nombre }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

const nombreTarjeta = (e) => e.datos.negocio || e.datos.titular || 'Tarjeta sin nombre';

function nuevoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function actualizarSlug() {
  if (estado.publicado) return;
  const sufijo = estado.slug?.match(/-([a-z0-9]{4})$/)?.[1];
  const nuevo = generarSlug(estado);
  estado.slug = sufijo ? nuevo.replace(/-[a-z0-9]{4}$/, `-${sufijo}`) : nuevo;
}

// ---------- Modo distribuidor ----------

function detectarModo() {
  const p = new URLSearchParams(location.search);
  if (p.get('modo') === 'distribuidor') localStorage.setItem(CLAVE_DIST, '1');
  if (p.get('modo') === 'cliente') localStorage.removeItem(CLAVE_DIST);
  modoDist = localStorage.getItem(CLAVE_DIST) === '1';
  $('#aviso-dist').hidden = !modoDist;
  $$('.solo-dist').forEach((el) => { el.hidden = !modoDist; });
  $('#ayuda-agua').hidden = modoDist;
  if (!CONFIG.descargaLibre && !modoDist) {
    $('#exp-formatos').hidden = true;
    $('#ayuda-agua').textContent = 'Pide tu tarjeta por WhatsApp y te entregamos las imágenes finales.';
  }
}

// ---------- Borradores ----------

function leerTarjetas() {
  try { return JSON.parse(localStorage.getItem(CLAVE_TARJETAS)) || []; } catch { return []; }
}

function guardarTarjetas(lista) {
  try {
    localStorage.setItem(CLAVE_TARJETAS, JSON.stringify(lista));
    return true;
  } catch {
    avisar('No hay espacio para guardar: borra tarjetas viejas o usa un logo más ligero');
    return false;
  }
}

const autoguardar = retrasar(() => {
  const lista = leerTarjetas().filter((t) => t.id !== estado.id);
  lista.unshift({ id: estado.id, nombre: nombreTarjeta(estado), fecha: Date.now(), estado });
  guardarTarjetas(lista.slice(0, 30));
  localStorage.setItem(CLAVE_ACTUAL, estado.id);
  $('#n-mis').textContent = Math.min(lista.length, 30);
}, 500);

function pintarMisTarjetas() {
  const lista = leerTarjetas();
  const ul = $('#lista-mis');
  ul.replaceChildren();
  if (!lista.length) ul.innerHTML = '<li>Todavía no tienes tarjetas guardadas.</li>';
  for (const t of lista) {
    const li = document.createElement('li');
    li.className = t.id === estado.id ? 'actual' : '';
    li.innerHTML = `<span class="nombre"><b></b><small>${new Date(t.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}</small></span>
      <button type="button" class="enlace" data-accion="abrir">Abrir</button>
      <button type="button" class="enlace" data-accion="renombrar">Renombrar</button>
      <button type="button" class="enlace" data-accion="borrar">Borrar</button>`;
    li.querySelector('b').textContent = t.nombre;
    li.querySelector('[data-accion="abrir"]').onclick = () => { cargarEstado(t.estado, { conservarId: true }); $('#dlg-mis').close(); };
    li.querySelector('[data-accion="renombrar"]').onclick = () => {
      const nombre = prompt('Nuevo nombre del negocio', t.estado.datos.negocio || t.nombre);
      if (nombre == null) return;
      t.estado.datos.negocio = nombre.trim();
      t.nombre = nombreTarjeta(t.estado);
      guardarTarjetas(lista);
      if (t.id === estado.id) cargarEstado(t.estado, { conservarId: true });
      pintarMisTarjetas();
    };
    li.querySelector('[data-accion="borrar"]').onclick = () => {
      if (!confirm(`¿Borrar "${t.nombre}"?`)) return;
      guardarTarjetas(lista.filter((x) => x.id !== t.id));
      $('#n-mis').textContent = leerTarjetas().length;
      pintarMisTarjetas();
    };
    ul.append(li);
  }
}

// ---------- Historial ----------

function registrarHistorial() {
  const foto = JSON.stringify(estado);
  if (historial[posicion] === foto) return;
  historial = historial.slice(0, posicion + 1);
  historial.push(foto);
  if (historial.length > MAX_HISTORIAL) historial.shift();
  posicion = historial.length - 1;
  pintarBotonesHistorial();
}
const registrarHistorialLuego = retrasar(registrarHistorial, 400);

function moverHistorial(paso) {
  registrarHistorial();
  const destino = posicion + paso;
  if (destino < 0 || destino >= historial.length) return;
  posicion = destino;
  estado = JSON.parse(historial[posicion]);
  sincronizarFormulario();
  cambio({ sinHistorial: true });
  pintarBotonesHistorial();
}

function pintarBotonesHistorial() {
  $('#btn-deshacer').disabled = posicion <= 0;
  $('#btn-rehacer').disabled = posicion >= historial.length - 1;
}

// ---------- Cargar estado ----------

export function cargarEstado(nuevo, { conservarId = false } = {}) {
  const base = estadoInicial();
  estado = structuredClone(nuevo);
  estado.datos = { ...base.datos, ...estado.datos };
  estado.qr = { ...base.qr, ...estado.qr };
  estado.diseno = { ...base.diseno, ...estado.diseno, mostrar: { ...base.diseno.mostrar, ...estado.diseno?.mostrar } };
  if (!estado.cuentas?.length) estado.cuentas = base.cuentas;
  // Un banco que coincide con su CLABE se trata como detectado: si cambia la CLABE, cambia el banco.
  for (const k of estado.cuentas) k.bancoAuto ??= !!k.banco && k.banco === bancoDeCLABE(k.clabe);
  if (!conservarId || !estado.id) {
    estado.id = nuevoId();
    estado.publicado = false;
    delete estado.ejemplo;
    estado.slug = '';
  }
  if (!estado.slug) actualizarSlug();
  fuenteLogo = null;
  cuentaVista = 0;
  historial = [];
  posicion = -1;
  sincronizarFormulario();
  cambio();
}

export function cargarEjemplo(ej) {
  cargarEstado(ej);
  document.getElementById('crear').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  avisar('Ejemplo cargado: cámbialo con tus datos');
}

// ---------- Formulario ----------

function sincronizarFormulario() {
  for (const el of $$('[data-k]')) {
    const v = leer(estado, el.dataset.k);
    if (el.type === 'checkbox') el.checked = !!v;
    else if (el.type === 'radio') el.checked = el.value === v;
    else if (v == null && el.dataset.defecto) el.value = el.dataset.defecto === 'marco' ? (opcionesQR(estado).marcoColor || estado.qr.frente) : leer(estado, el.dataset.defecto);
    else el.value = v ?? '';
  }
  pintarCuentas();
  pintarSeleccion();
  pintarLogoMini();
  pintarIconoQRMini();
  $('#logo-quitar').hidden = !estado.datos.logo;
  $('#logoqr-quitar').hidden = !estado.datos.logoQR;
  $('#logo-ajustes').hidden = !fuenteLogo;
  $$('[data-sensible]').forEach(revisarSensible);
}

function alEditarCampo(ev) {
  const el = ev.target;
  if (!el.dataset.k) return;
  let valor = el.type === 'checkbox' ? el.checked : el.value;
  if (el.type === 'radio' && !el.checked) return;
  if ('num' in el.dataset) valor = Number(valor);
  if (el.type === 'color') valor = valor.toUpperCase();
  escribirRuta(estado, el.dataset.k, valor);
  if (el.dataset.k === 'datos.negocio' || el.dataset.k === 'datos.titular') actualizarSlug();
  if ('sensible' in el.dataset) revisarSensible(el);
  cambio();
}

function revisarSensible(el) {
  const aviso = el.parentElement.querySelector('.aviso');
  if (aviso) aviso.textContent = avisoDatoSensible(el.value) || '';
}

// ---------- Cuentas ----------

function pintarCuentas() {
  const cont = $('#cuentas');
  cont.replaceChildren();
  estado.cuentas.forEach((k, i) => {
    const div = document.createElement('div');
    div.className = 'cuenta';
    div.dataset.i = i;
    div.innerHTML = `
      <div class="cuenta-cabeza"><b>Cuenta ${i + 1}</b>${estado.cuentas.length > 1 ? '<button type="button" class="enlace" data-quitar>Quitar</button>' : ''}</div>
      <label class="campo"><span>CLABE interbancaria <i>18 dígitos</i></span><input class="numero" data-campo="clabe" inputmode="numeric" autocomplete="off" maxlength="23" placeholder="012 180 01234567890 9"><small class="aviso" aria-live="polite"></small></label>
      <label class="campo"><span>Banco</span><input data-campo="banco" list="lista-bancos" maxlength="30" placeholder="Se detecta con la CLABE"></label>
      <label class="campo"><span>Tarjeta de débito <i>16 dígitos, opcional</i></span><input class="numero" data-campo="tarjeta" inputmode="numeric" autocomplete="off" maxlength="19" placeholder="4152 3138 0000 0000"><small class="aviso" aria-live="polite"></small></label>
      <label class="campo"><span>Número de cuenta <i>opcional</i></span><input class="numero" data-campo="cuenta" inputmode="numeric" autocomplete="off" maxlength="20"><small class="aviso" aria-live="polite"></small></label>
      <label class="campo"><span>Nombre de la cuenta <i>opcional, p. ej. "Mostrador"</i></span><input data-campo="alias" maxlength="24"><small class="aviso" aria-live="polite"></small></label>`;
    div.querySelector('[data-campo="clabe"]').value = formatearCLABE(k.clabe);
    div.querySelector('[data-campo="tarjeta"]').value = formatearTarjeta(k.tarjeta);
    div.querySelector('[data-campo="cuenta"]').value = k.cuenta || '';
    div.querySelector('[data-campo="banco"]').value = k.banco || '';
    div.querySelector('[data-campo="alias"]').value = k.alias || '';
    cont.append(div);
    validarCuenta(div, k);
  });
  $('#btn-cuenta').hidden = estado.cuentas.length >= MAX_CUENTAS;
  pintarCuentasVista();
}

function validarCuenta(div, k) {
  const aviso = (campo, texto, ok = false) => {
    const input = div.querySelector(`[data-campo="${campo}"]`);
    const small = input.parentElement.querySelector('.aviso');
    small.textContent = texto || '';
    small.classList.toggle('ok', ok);
    input.setAttribute('aria-invalid', texto && !ok ? 'true' : 'false');
  };
  const mClabe = mensajeCLABE(k.clabe);
  if (mClabe) aviso('clabe', mClabe);
  else if (validarCLABE(k.clabe)) {
    const detectado = bancoDeCLABE(k.clabe);
    if (detectado && k.banco && k.banco !== detectado) aviso('clabe', `Esta CLABE es de ${detectado}, pero el banco dice "${k.banco}"`);
    else aviso('clabe', `✓ CLABE válida${detectado ? ` · ${detectado}` : ''}`, true);
  }
  else aviso('clabe', '');
  const mTarjeta = mensajeTarjeta(k.tarjeta);
  aviso('tarjeta', mTarjeta || (validarTarjeta(k.tarjeta) ? '✓ Tarjeta válida' : ''), !mTarjeta && validarTarjeta(k.tarjeta));
  aviso('cuenta', avisoDatoSensible(k.cuenta));
  aviso('alias', avisoDatoSensible(k.alias));
}

function alEditarCuenta(ev) {
  const el = ev.target;
  const div = el.closest('.cuenta');
  if (!div || !el.dataset.campo) return;
  const k = estado.cuentas[Number(div.dataset.i)];
  const campo = el.dataset.campo;
  if (campo === 'clabe' || campo === 'tarjeta' || campo === 'cuenta') {
    const max = { clabe: 18, tarjeta: 16, cuenta: 20 }[campo];
    const digitos = soloDigitos(el.value).slice(0, max);
    const bancoAnterior = campo === 'clabe' ? bancoDeCLABE(k.clabe) : null;
    k[campo] = digitos;
    const formato = campo === 'clabe' ? formatearCLABE(digitos) : campo === 'tarjeta' ? formatearTarjeta(digitos) : digitos;
    if (el.value !== formato) {
      const alFinal = el.selectionStart === el.value.length;
      el.value = formato;
      if (alFinal) el.setSelectionRange(formato.length, formato.length);
    }
    if (campo === 'clabe') {
      const detectado = bancoDeCLABE(digitos);
      // se actualiza si el banco estaba vacío, lo detectamos nosotros o correspondía a la CLABE anterior
      if (detectado && (!k.banco || k.bancoAuto || k.banco === bancoAnterior)) {
        k.banco = detectado;
        k.bancoAuto = true;
        div.querySelector('[data-campo="banco"]').value = detectado;
      }
    }
  } else {
    k[campo] = el.value;
    if (campo === 'banco') k.bancoAuto = false;
  }
  validarCuenta(div, k);
  pintarCuentasVista();
  cambio();
}

function pintarCuentasVista() {
  const cont = $('#vista-cuentas');
  cont.replaceChildren();
  const validas = estado.cuentas.filter((k) => k.banco || k.clabe || k.tarjeta || k.cuenta);
  if (validas.length < 2 || plantillaPorId(estado.diseno.plantilla).multi) { cuentaVista = 0; return; }
  cuentaVista = Math.min(cuentaVista, validas.length - 1);
  validas.forEach((k, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip';
    b.textContent = k.alias || k.banco || `Cuenta ${i + 1}`;
    b.setAttribute('aria-pressed', String(i === cuentaVista));
    b.onclick = () => { cuentaVista = i; pintarCuentasVista(); dibujarVista(); };
    cont.append(b);
  });
}

// ---------- Logo ----------

async function alSubirLogo(ev) {
  const archivo = ev.target.files?.[0];
  ev.target.value = '';
  if (!archivo) return;
  if (archivo.size > 8 * 1024 * 1024) { avisar('El logo pesa más de 8 MB: usa uno más ligero'); return; }
  const url = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(archivo); });
  const img = await cargarImagen(url);
  if (!img) { avisar('No pude abrir esa imagen'); return; }
  fuenteLogo = img;
  $('#logo-zoom').value = 1; $('#logo-x').value = 0; $('#logo-y').value = 0;
  $('#logo-ajustes').hidden = false;
  recortarLogo();
}

function recortarLogo() {
  if (!fuenteLogo) return;
  if (estado.diseno.logoForma === 'libre') { guardarLogo(logoLibre(fuenteLogo, 1024)); return; }
  const lado = 512;
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const ctx = c.getContext('2d');
  if ($('#logo-fondo-blanco').checked) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, lado, lado); }
  const iw = fuenteLogo.naturalWidth || fuenteLogo.width || lado;
  const ih = fuenteLogo.naturalHeight || fuenteLogo.height || lado;
  const zoom = Number($('#logo-zoom').value);
  // "contain" con zoom: a zoom 1 se ve el logo completo
  const escala = Math.min(lado / iw, lado / ih) * zoom * 0.86;
  const w = iw * escala, h = ih * escala;
  const libreX = Math.max(0, (w - lado) / 2 + lado * 0.2), libreY = Math.max(0, (h - lado) / 2 + lado * 0.2);
  const x = (lado - w) / 2 + Number($('#logo-x').value) * libreX;
  const y = (lado - h) / 2 + Number($('#logo-y').value) * libreY;
  ctx.drawImage(fuenteLogo, x, y, w, h);
  guardarLogo(c);
}

const aDataURL = (c) => { const url = c.toDataURL('image/webp', 0.88); return url.startsWith('data:image/webp') ? url : c.toDataURL('image/png'); };

function guardarLogo(c) {
  const url = aDataURL(c);
  estado.datos.logo = url;
  $('#logo-quitar').hidden = false;
  cargarImagen(url).then(() => { pintarLogoMini(); cambio(); });
}

// Logo completo, sin recorte ni fondo: lo ajusta la plantilla (sirve para logos horizontales).
function logoLibre(img, max) {
  const iw = img.naturalWidth || img.width || max, ih = img.naturalHeight || img.height || max;
  const escala = Math.min(1, max / Math.max(iw, ih));
  const c = document.createElement('canvas');
  c.width = Math.round(iw * escala); c.height = Math.round(ih * escala);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// Ícono del QR: cuadrado, fondo blanco, el dibujo completo al centro.
async function alSubirIconoQR(ev) {
  const archivo = ev.target.files?.[0];
  ev.target.value = '';
  if (!archivo) return;
  if (archivo.size > 8 * 1024 * 1024) { avisar('El ícono pesa más de 8 MB: usa uno más ligero'); return; }
  const url = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(archivo); });
  const img = await cargarImagen(url);
  if (!img) { avisar('No pude abrir esa imagen'); return; }
  const lado = 256;
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, lado, lado);
  const iw = img.naturalWidth || img.width || lado, ih = img.naturalHeight || img.height || lado;
  const e = Math.min(lado / iw, lado / ih) * 0.92;
  ctx.drawImage(img, (lado - iw * e) / 2, (lado - ih * e) / 2, iw * e, ih * e);
  estado.datos.logoQR = aDataURL(c);
  await cargarImagen(estado.datos.logoQR);
  pintarIconoQRMini();
  $('#logoqr-quitar').hidden = false;
  cambio();
}

function pintarIconoQRMini() {
  const c = $('#logoqr-mini');
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  if (!estado.datos.logoQR) return;
  cargarImagen(estado.datos.logoQR).then((img) => { if (img) ctx.drawImage(img, 0, 0, c.width, c.height); });
}
const recortarLogoLuego = retrasar(recortarLogo, 120);

function pintarLogoMini() {
  const c = $('#logo-mini');
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  if (!estado.datos.logo) return;
  cargarImagen(estado.datos.logo).then((img) => { if (img) ctx.drawImage(img, 0, 0, c.width, c.height); });
}

// ---------- Diseño: plantillas, temas, opciones ----------

function construirOpciones() {
  $('#lista-bancos').innerHTML = [...BANCOS.map((b) => b.nombre), ...OTROS_BANCOS].map((n) => `<option value="${n}">`).join('');
  $('#op-patron').innerHTML = PATRONES.map((p) => `<option value="${p.id}">${p.nombre}</option>`).join('');
  $$('.op-fuentes').forEach((s) => { s.innerHTML = FUENTES.map((f) => `<option value="${f.id}">${f.nombre}</option>`).join(''); });
  $('#op-mostrar').innerHTML = MOSTRAR_CAMPOS.map(([k, n]) => `<label class="campo-check"><input type="checkbox" data-k="diseno.mostrar.${k}"> ${n}</label>`).join('');

  $('#op-plantillas').innerHTML = PLANTILLAS.map((p) => `<button type="button" data-plantilla="${p.id}" aria-pressed="false"><canvas width="240" height="150" aria-hidden="true"></canvas>${p.nombre}</button>`).join('');
  $('#op-plantillas').onclick = (ev) => {
    const b = ev.target.closest('[data-plantilla]');
    if (!b) return;
    const P = plantillaPorId(b.dataset.plantilla);
    estado.diseno.plantilla = P.id;
    if (P.qr) estado.diseno.mostrar.qr = true;
    sincronizarFormulario();
    cambio();
  };

  $('#op-temas').innerHTML = TEMAS.map((t) => `<button type="button" data-tema="${t.id}" aria-pressed="false"><span class="muestra" aria-hidden="true"><i style="background:${t.colores.fondo}"></i><i style="background:${t.colores.primario}"></i><i style="background:${t.colores.secundario}"></i><i style="background:${t.colores.texto}"></i></span>${t.nombre}</button>`).join('');
  $('#op-temas').onclick = (ev) => {
    const b = ev.target.closest('[data-tema]');
    if (!b) return;
    const anterior = estado.diseno;
    estado.diseno = { ...disenoDeTema(b.dataset.tema, anterior.plantilla), mostrar: anterior.mostrar, logoTam: anterior.logoTam, logoPos: anterior.logoPos, logoForma: anterior.logoForma };
    usarColoresTemaEnQR();
    sincronizarFormulario();
    cambio();
  };

  const formatosVista = ['horizontal', 'historia', 'cuadrado', ...(modoDist ? ['placa10x15'] : [])];
  $('#vista-formatos').innerHTML = formatosVista.map((f) => `<button type="button" class="chip" role="radio" data-formato="${f}" aria-checked="${f === formatoVista}">${{ horizontal: 'Tarjeta', historia: 'Historia', cuadrado: 'Cuadrado', placa10x15: 'Placa' }[f]}</button>`).join('');
  $('#vista-formatos').onclick = (ev) => {
    const b = ev.target.closest('[data-formato]');
    if (!b) return;
    formatoVista = b.dataset.formato;
    $$('#vista-formatos .chip').forEach((c) => c.setAttribute('aria-checked', String(c === b)));
    dibujarVista();
  };

  const exportables = ['historia', 'cuadrado', 'horizontal', ...(modoDist ? ['placa10x15', 'placa15x20'] : [])];
  $('#exp-formatos').innerHTML = exportables.map((f) => `<button type="button" class="boton boton-claro boton-chico" data-exportar="${f}">${FORMATOS[f].nombre}<small>${FORMATOS[f].w} × ${FORMATOS[f].h} px</small></button>`).join('');
  $('#exp-formatos').onclick = (ev) => {
    const b = ev.target.closest('[data-exportar]');
    if (b) descargarPNG(b.dataset.exportar);
  };
}

function usarColoresTemaEnQR() {
  const c = estado.diseno.colores;
  const oscuro = textoSobre(c.fondo) === '#FFFFFF';
  estado.qr.frente = oscuro ? '#111111' : c.texto;
  estado.qr.fondo = '#FFFFFF';
  if (problemasQR(estado.qr).length) estado.qr = hacerLegible(estado.qr);
}

function pintarSeleccion() {
  $$('#op-plantillas [data-plantilla]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plantilla === estado.diseno.plantilla)));
  $$('#op-temas [data-tema]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tema === estado.diseno.tema)));
}

const pintarMiniaturas = retrasar(async () => {
  if ($('#panel-diseno').hidden) return;
  await prepararRecursos(estado);
  for (const b of $$('#op-plantillas [data-plantilla]')) {
    const prueba = structuredClone(estado);
    prueba.diseno.plantilla = b.dataset.plantilla;
    const c = b.querySelector('canvas');
    dibujarTarjeta(c, prueba, { formato: 'horizontal', w: 480, h: 300, urlQR });
  }
}, 450);

function pintarContraste() {
  const r = contrasteDiseno(estado.diseno);
  const bien = r >= 4.5;
  const m = $('#medidor-contraste');
  m.textContent = `Contraste ${r.toFixed(1)}:1 · ${bien ? '✓ se lee bien' : 'se lee mal, súbelo a 4.5:1 o más'}`;
  m.className = `contraste-medidor ${bien ? 'bien' : 'mal'}`;
  const alerta = $('#alerta-contraste');
  alerta.hidden = bien;
  alerta.querySelector('span').textContent = `El texto casi no se distingue del fondo (${r.toFixed(1)}:1).`;
}

// ---------- QR ----------

const actualizarQR = retrasar(async () => {
  urlQR = await urlParaQR(estado, modoDist);
  dibujarVista();
  pintarPanelQR();
}, 250);

async function pintarPanelQR() {
  const estadoTxt = $('#qr-estado');
  const destino = $('#qr-destino');
  const boton = $('#btn-legible');
  const c = $('#qr-canvas');
  const ctx = c.getContext('2d');
  if (!urlQR) {
    ctx.clearRect(0, 0, c.width, c.height);
    estadoTxt.textContent = 'Publica la tarjeta para generar el QR definitivo';
    estadoTxt.className = 'qr-estado';
    destino.textContent = 'El QR apunta al enlace público de tu tarjeta, que crea tu distribuidor al publicarla.';
    boton.hidden = true;
    $('#btn-qr-png').disabled = $('#btn-qr-svg').disabled = $('#btn-qr-png-imp').disabled = true;
    return;
  }
  $('#btn-qr-png').disabled = $('#btn-qr-svg').disabled = $('#btn-qr-png-imp').disabled = false;
  const m = matrizQR(urlQR, estado.qr.logo);
  const logo = logoDelQR(estado) ? await cargarImagen(logoDelQR(estado)) : null;
  const render = canvasQR(m, opcionesQR(estado), logo, 600, estado.diseno.fuenteTitulo);
  c.width = render.width; c.height = render.height;
  ctx.drawImage(render, 0, 0);
  const lectura = leerQR(render, urlQR);
  const problemas = problemasQR(estado.qr);
  if (lectura.ok && !problemas.length) {
    estadoTxt.textContent = '✓ Se lee bien';
    estadoTxt.className = 'qr-estado bien';
  } else {
    estadoTxt.textContent = `Este QR puede fallar. ${problemas.join(' ') || 'No se pudo leer con este diseño.'}`;
    estadoTxt.className = 'qr-estado mal';
  }
  estadoTxt.dataset.leido = lectura.leido || '';
  boton.hidden = lectura.ok && !problemas.length;
  destino.textContent = `Apunta a: ${urlQR.length > 70 ? urlQR.slice(0, 70) + '…' : urlQR}`;
}

async function descargarQR(tipo) {
  if (!urlQR) return;
  const m = matrizQR(urlQR, estado.qr.logo);
  const base = `qr-${limpiar(nombreTarjeta(estado))}`;
  if (tipo === 'svg') {
    const svg = svgQR(m, opcionesQR(estado), logoDelQR(estado), estado.diseno.fuenteTitulo);
    await entregarArchivo(new Blob([svg], { type: 'image/svg+xml' }), `${base}.svg`);
    return;
  }
  const logo = logoDelQR(estado) ? await cargarImagen(logoDelQR(estado)) : null;
  const lado = tipo === 'imprimir' ? 1772 : 1024;
  const c = canvasQR(m, opcionesQR(estado), logo, lado, estado.diseno.fuenteTitulo);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  await entregarArchivo(blob, `${base}${tipo === 'imprimir' ? '-300dpi' : ''}.png`);
}

// ---------- Vista previa ----------

let dibujoPendiente = false;
export function dibujarVista() {
  if (dibujoPendiente) return;
  dibujoPendiente = true;
  requestAnimationFrame(() => {
    dibujoPendiente = false;
    dibujarTarjeta($('#vista'), estado, { formato: formatoVista, cuenta: cuentaVista, urlQR, marcaAgua: !modoDist });
  });
}

const actualizarEnlaces = retrasar(async () => {
  const v = await enlaceVistaPrevia(estado);
  const enlace = v.url.replace(CONFIG.baseURL, new URL('./', location.href).href);
  $('#btn-abrir-vista').href = enlace;
  $('#btn-abrir-vista').dataset.url = v.url;
  $('#vista-nota').textContent = v.sinLogo ? 'El logo es muy pesado para el enlace de vista previa: se muestra sin logo. En el enlace público sí aparece.' : '';
  $('#url-publica').textContent = urlPublica(estado.slug);
}, 300);

// Punto único de cambio: dibuja, valida, guarda.
function cambio({ sinHistorial = false } = {}) {
  dibujarVista();
  prepararRecursos(estado).then(dibujarVista);
  pintarContraste();
  pintarSeleccion();
  pintarMiniaturas();
  actualizarQR();
  actualizarEnlaces();
  autoguardar();
  if (!sinHistorial) registrarHistorialLuego();
}

// ---------- Exportar ----------

async function descargarPNG(formato) {
  avisar('Preparando imagen…');
  const placa = FORMATOS[formato].placa;
  const sangrado = placa && $('#exp-sangrado').checked;
  const blob = await exportarPNG(estado, formato, { cuenta: cuentaVista, urlQR, marcaAgua: !modoDist, sangrado, marcasCorte: sangrado });
  await entregarArchivo(blob, nombreArchivo(estado, formato));
}

function datosPublicos() {
  const e = structuredClone(estado);
  e.publicado = true;
  e.sinMarca = true;
  delete e.id;
  e.cuentas = e.cuentas.filter((k) => k.banco || k.clabe || k.tarjeta || k.cuenta).map(({ bancoAuto, ...k }) => k);
  return e;
}

async function publicar() {
  estado.publicado = true;
  estado.sinMarca = true;
  const json = JSON.stringify(datosPublicos(), null, 2);
  await entregarArchivo(new Blob([json], { type: 'application/json' }), `${estado.slug}.json`);
  avisar('Listo: sube el JSON a clabeo/t/data/');
  cambio();
}

async function zipEntrega() {
  avisar('Preparando el ZIP de entrega…');
  estado.publicado = true;
  estado.sinMarca = true;
  const url = urlPublica(estado.slug);
  const publico = datosPublicos();
  const archivos = [{ nombre: `${estado.slug}.json`, datos: JSON.stringify(publico, null, 2) }];
  for (const f of ['historia', 'cuadrado', 'horizontal', 'placa10x15', 'placa15x20']) {
    const blob = await exportarPNG(publico, f, { urlQR: url, marcaAgua: false });
    archivos.push({ nombre: nombreArchivo(publico, f), datos: new Uint8Array(await blob.arrayBuffer()) });
  }
  const m = matrizQR(url, publico.qr.logo);
  const logo = logoDelQR(publico) ? await cargarImagen(logoDelQR(publico)) : null;
  const qrBlob = await new Promise((ok) => canvasQR(m, opcionesQR(publico), logo, 1772, publico.diseno.fuenteTitulo).toBlob(ok, 'image/png'));
  archivos.push({ nombre: 'qr.png', datos: new Uint8Array(await qrBlob.arrayBuffer()) });
  archivos.push({ nombre: 'qr.svg', datos: svgQR(m, opcionesQR(publico), logoDelQR(publico), publico.diseno.fuenteTitulo) });
  archivos.push({
    nombre: 'LEEME.txt',
    datos: [
      `${nombreTarjeta(publico)} · Tarjeta de transferencia ${CONFIG.marca}`,
      '',
      `Enlace público: ${url}`,
      '',
      'Qué hay en este ZIP:',
      '- Imágenes PNG: historia (estados), cuadrado, tarjeta y placas a 300 dpi para imprimir.',
      '- qr.png y qr.svg: el QR que abre tu enlace público.',
      `- ${estado.slug}.json: los datos de tu tarjeta (para el distribuidor).`,
      '',
      'Para publicar (distribuidor):',
      `1. Sube ${estado.slug}.json a clabeo/t/data/ en el repositorio.`,
      '2. Haz commit; GitHub Pages lo publica en uno o dos minutos.',
      '3. Abre el enlace público y escanea el QR para comprobarlo.',
    ].join('\r\n'),
  });
  await entregarArchivo(crearZIP(archivos), `entrega-${estado.slug}.zip`);
  cambio();
}

function mensajePedido() {
  const k = estado.cuentas.find((x) => x.clabe) || estado.cuentas[0] || {};
  const term = soloDigitos(k.clabe).slice(-4);
  return [
    `Hola, quiero mi tarjeta de transferencia de ${CONFIG.marca}.`,
    `Nombre: ${nombreTarjeta(estado)}`,
    `Diseño: ${plantillaPorId(estado.diseno.plantilla).nombre} · Temática: ${temaPorId(estado.diseno.tema).nombre}`,
    k.banco && `Banco: ${k.banco}`,
    term && `CLABE con terminación ${term}`,
    estado.cuentas.length > 1 && `Cuentas: ${estado.cuentas.length}`,
  ].filter(Boolean).join('\n');
}

export function pintarBotonPedido(boton) {
  const url = enlaceWhatsApp(mensajePedido());
  if (url) { boton.href = url; boton.target = '_blank'; boton.rel = 'noopener'; boton.removeAttribute('aria-disabled'); }
  else { boton.removeAttribute('href'); boton.setAttribute('aria-disabled', 'true'); boton.textContent = 'WhatsApp: número por confirmar'; }
}

// ---------- Pestañas ----------

function iniciarPestanas() {
  const tabs = $$('.pestanas [role="tab"]');
  const activar = (tab) => {
    tabs.forEach((t) => {
      const sel = t === tab;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
    });
    if (tab.id === 'tab-diseno') pintarMiniaturas();
    if (tab.id === 'tab-qr') pintarPanelQR();
    if (tab.id === 'tab-exportar') pintarBotonPedido($('#btn-pedir'));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activar(t));
    t.addEventListener('keydown', (ev) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!d) return;
      const sig = tabs[(i + d + tabs.length) % tabs.length];
      sig.focus(); activar(sig);
    });
  });
}

// ---------- Inicio ----------

export function iniciarEditor() {
  detectarModo();
  construirOpciones();
  iniciarPestanas();

  const panel = $('.ed-panel');
  panel.addEventListener('input', alEditarCampo);
  panel.addEventListener('change', alEditarCampo);
  $('#cuentas').addEventListener('input', alEditarCuenta);
  $('#cuentas').addEventListener('click', (ev) => {
    if (!ev.target.matches('[data-quitar]')) return;
    estado.cuentas.splice(Number(ev.target.closest('.cuenta').dataset.i), 1);
    pintarCuentas();
    cambio();
  });
  $('#btn-cuenta').onclick = () => {
    if (estado.cuentas.length >= MAX_CUENTAS) return;
    estado.cuentas.push({ banco: '', clabe: '', tarjeta: '', cuenta: '', alias: '' });
    pintarCuentas();
    $$('#cuentas .cuenta').at(-1).querySelector('input').focus();
    cambio();
  };

  $('#logo-archivo').addEventListener('change', alSubirLogo);
  ['#logo-zoom', '#logo-x', '#logo-y'].forEach((s) => $(s).addEventListener('input', recortarLogoLuego));
  $('#logo-fondo-blanco').addEventListener('change', recortarLogo);
  $('#logo-quitar').onclick = () => { estado.datos.logo = null; fuenteLogo = null; sincronizarFormulario(); cambio(); };
  $('#logoqr-archivo').addEventListener('change', alSubirIconoQR);
  $('#logoqr-quitar').onclick = () => { estado.datos.logoQR = null; sincronizarFormulario(); cambio(); };
  // al cambiar a forma libre (o salir de ella) se vuelve a preparar el logo desde la imagen original
  $('[data-k="diseno.logoForma"]').addEventListener('change', () => setTimeout(recortarLogo));

  $('#btn-deshacer').onclick = () => moverHistorial(-1);
  $('#btn-rehacer').onclick = () => moverHistorial(1);
  document.addEventListener('keydown', (ev) => {
    if (!(ev.ctrlKey || ev.metaKey) || ev.target.matches('input[type="text"], input:not([type]), textarea')) return;
    if (ev.key === 'z') { ev.preventDefault(); moverHistorial(ev.shiftKey ? 1 : -1); }
    if (ev.key === 'y') { ev.preventDefault(); moverHistorial(1); }
  });
  $('#btn-sorpresa').onclick = () => { estado.diseno = sorprendeme(estado.diseno); estado.diseno.tema = ''; usarColoresTemaEnQR(); sincronizarFormulario(); cambio(); };
  $('#btn-contraste').onclick = () => { estado.diseno = arreglarContraste(estado.diseno); sincronizarFormulario(); cambio(); };
  $('#btn-duplicar').onclick = () => { const copia = structuredClone(estado); copia.datos.negocio = `${copia.datos.negocio || copia.datos.titular} (copia)`; cargarEstado(copia); avisar('Tarjeta duplicada'); };
  $('#btn-reiniciar').onclick = () => { if (confirm('¿Empezar una tarjeta en blanco? La actual queda guardada en "Mis tarjetas".')) cargarEstado(estadoInicial()); };
  $('#btn-mis').onclick = () => { pintarMisTarjetas(); $('#dlg-mis').showModal(); };
  $('#btn-nueva').onclick = () => { cargarEstado(estadoInicial()); $('#dlg-mis').close(); };
  $('#btn-reducir').onclick = (ev) => {
    const reducida = $('#ed-vista').classList.toggle('reducida');
    ev.target.textContent = reducida ? 'Agrandar vista' : 'Reducir vista';
    ev.target.setAttribute('aria-expanded', String(!reducida));
  };
  $('#btn-salir-dist').onclick = () => { localStorage.removeItem(CLAVE_DIST); location.href = location.pathname + '#crear'; location.reload(); };

  $('#btn-legible').onclick = () => { estado.qr = hacerLegible(estado.qr); sincronizarFormulario(); cambio(); };
  $('#btn-qr-tema').onclick = () => { usarColoresTemaEnQR(); sincronizarFormulario(); cambio(); };
  $('#btn-qr-png').onclick = () => descargarQR('png');
  $('#btn-qr-png-imp').onclick = () => descargarQR('imprimir');
  $('#btn-qr-svg').onclick = () => descargarQR('svg');
  $('#btn-copiar-vista').onclick = async () => { await copiarTexto($('#btn-abrir-vista').dataset.url || ''); avisar('¡Enlace copiado!'); };
  $('#btn-copiar-publica').onclick = async () => { await copiarTexto(urlPublica(estado.slug)); avisar('¡Enlace público copiado!'); };
  $('#btn-publicar').onclick = publicar;
  $('#btn-zip').onclick = zipEntrega;

  // Estado inicial: la última tarjeta o un ejemplo listo para editar
  const lista = leerTarjetas();
  const actual = lista.find((t) => t.id === localStorage.getItem(CLAVE_ACTUAL)) || lista[0];
  $('#n-mis').textContent = lista.length;
  if (actual) cargarEstado(actual.estado, { conservarId: true });
  else cargarEstado(EJEMPLOS[0]);

  // Para pruebas y depuración
  window.Clabeo = {
    estado: () => estado,
    cargar: (e) => cargarEstado(e),
    urlQR: () => urlQR,
    modoDist: () => modoDist,
    listo: () => prepararRecursos(estado),
  };
}
