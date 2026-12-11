// Motor de render: única fuente de verdad para vista previa, PNG, ejemplos y página pública.

import { plantillaPorId, textoSobre, alfa, mezclar, contraste, FUENTES } from './plantillas.js';
import { formatearCLABE, formatearTarjeta, formatearCuenta, soloDigitos } from './bancos.js';
import { matrizQR, dibujarQRConMarco, dibujarQR, PROPORCION_MARCO, altoConMarco } from './qr.js';
import { CONFIG } from './config.js';

export const FORMATOS = {
  historia: { w: 1080, h: 1920, nombre: 'Historia / estado', sufijo: 'historia' },
  cuadrado: { w: 1080, h: 1080, nombre: 'Cuadrado', sufijo: 'cuadrado' },
  horizontal: { w: 1600, h: 1000, nombre: 'Tarjeta horizontal', sufijo: 'horizontal' },
  placa10x15: { w: 1181, h: 1772, nombre: 'Placa 10 × 15 cm (300 dpi)', sufijo: 'placa-10x15', placa: true },
  placa15x20: { w: 1772, h: 2362, nombre: 'Placa 15 × 20 cm (300 dpi)', sufijo: 'placa-15x20', placa: true },
  og: { w: 1200, h: 630, nombre: 'Open Graph', sufijo: 'og' },
};

export const SANGRADO = 35; // 3 mm a 300 dpi

// ---------- Recursos (fuentes y logo) ----------

const imagenes = new Map();

export function cargarImagen(src) {
  if (!src) return Promise.resolve(null);
  if (imagenes.has(src)) return imagenes.get(src);
  const p = new Promise((ok) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });
  imagenes.set(src, p);
  p.then((img) => { p.listo = img; });
  return p;
}

const imagenLista = (src) => (src ? imagenes.get(src)?.listo ?? null : null);

// El centro del QR usa su propio ícono cuadrado si existe; si no, el logo.
export const logoDelQR = (estado) => estado.datos.logoQR || estado.datos.logo;

// Opciones del QR tal como se imprimen: en la plantilla Estándar el marco siempre va, en el color principal si no se eligió otro.
export function opcionesQR(estado) {
  const qr = { ...estado.qr };
  if (plantillaPorId(estado.diseno.plantilla).estandar) { qr.marco = true; qr.marcoColor ||= estado.diseno.colores.primario; }
  return qr;
}

// Dibuja una imagen completa (sin recortar) centrada dentro de una caja.
function dibujarContenido(ctx, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const k = Math.min(w / iw, h / ih);
  ctx.drawImage(img, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k);
}

const pesoDe = (familia) => FUENTES.find((f) => f.id === familia)?.peso ?? 700;

export async function prepararRecursos(estado) {
  const d = estado.diseno;
  const familias = new Set([d.fuenteTitulo, d.fuenteDatos, 'Inter', 'JetBrains Mono', 'Bricolage Grotesque']);
  if (plantillaPorId(d.plantilla).ticketPlaca) familias.add('Oswald');
  const cargas = [];
  for (const f of familias) {
    cargas.push(document.fonts.load(`${pesoDe(f)} 40px "${f}"`), document.fonts.load(`400 40px "${f}"`));
    if (f === 'Inter') cargas.push(document.fonts.load('600 40px "Inter"'));
  }
  cargas.push(cargarImagen(estado.datos.logo), cargarImagen(estado.datos.logoQR));
  await Promise.all(cargas);
  await document.fonts.ready;
}

// ---------- Utilidades de dibujo ----------

function rutaRedondeada(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

const fuente = (peso, tam, familia, italica = false) =>
  `${italica ? 'italic ' : ''}${peso} ${Math.max(1, tam).toFixed(1)}px "${familia}", system-ui, -apple-system, "Segoe UI", sans-serif`;

// Ajusta el tamaño para que el texto quepa; si no cabe con el mínimo, recorta con "…".
function ajustarTexto(ctx, texto, anchoMax, tam, peso, familia, minimo = tam * 0.55) {
  let t = tam;
  ctx.font = fuente(peso, t, familia);
  while (ctx.measureText(texto).width > anchoMax && t > minimo) { t *= 0.95; ctx.font = fuente(peso, t, familia); }
  let s = texto;
  if (ctx.measureText(s).width > anchoMax) {
    while (s.length > 1 && ctx.measureText(s + '…').width > anchoMax) s = s.slice(0, -1);
    s = s.trimEnd() + '…';
  }
  return { texto: s, tam: t };
}

function escribir(ctx, texto, x, y, anchoMax, tam, { peso = 400, familia = 'Inter', color = '#000', alinear = 'izq', minimo, italica = false, espaciado = 0 } = {}) {
  const a = ajustarTexto(ctx, texto, anchoMax, tam, peso, familia, minimo);
  ctx.font = fuente(peso, a.tam, familia, italica);
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.textAlign = alinear === 'centro' ? 'center' : alinear === 'der' ? 'right' : 'left';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${espaciado}px`;
  const px = alinear === 'centro' ? x + anchoMax / 2 : alinear === 'der' ? x + anchoMax : x;
  ctx.fillText(a.texto, px, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  return a.tam;
}

// Divide en hasta `maxLineas` renglones.
function partirLineas(ctx, texto, anchoMax, tam, peso, familia, maxLineas = 2, italica = false) {
  ctx.font = fuente(peso, tam, familia, italica);
  const palabras = String(texto).split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (ctx.measureText(prueba).width <= anchoMax || !actual) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  if (actual) lineas.push(actual);
  if (lineas.length > maxLineas) {
    const resto = lineas.slice(maxLineas - 1).join(' ');
    lineas.length = maxLineas - 1;
    lineas.push(resto);
  }
  return lineas;
}

const VACIAS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'mi', 'mis', 'lic.', 'lic', 'dr.', 'dra.', 'ing.']);
function iniciales(s) {
  const palabras = String(s || '').split(/[\s·\-–—]+/).filter((p) => /\p{L}|\d/u.test(p));
  const utiles = palabras.filter((p) => !VACIAS.has(p.toLowerCase()));
  const fuente = utiles.length ? utiles : palabras;
  return (fuente.slice(0, 2).map((p) => [...p.match(/[\p{L}\d]/u)?.[0] || ''][0]).join('') || '$').toUpperCase();
}

// ---------- Fondo, patrones y marcos ----------

function pintarFondo(ctx, w, h, d) {
  const c = d.colores;
  if (d.degradado === 'lineal') {
    const ang = ((d.angulo ?? 180) - 90) * Math.PI / 180;
    const r = Math.hypot(w, h) / 2;
    const cx = w / 2, cy = h / 2;
    const g = ctx.createLinearGradient(cx - Math.cos(ang) * r, cy - Math.sin(ang) * r, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
    g.addColorStop(0, c.fondo); g.addColorStop(1, c.fondo2);
    ctx.fillStyle = g;
  } else if (d.degradado === 'radial') {
    const g = ctx.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.65);
    g.addColorStop(0, c.fondo2); g.addColorStop(1, c.fondo);
    ctx.fillStyle = g;
  } else ctx.fillStyle = c.fondo;
  ctx.fillRect(0, 0, w, h);
}

function pintarPatron(ctx, w, h, d, U, fuerte = false) {
  const tipo = d.patron;
  if (!tipo || tipo === 'ninguno') return;
  const c = d.colores;
  const op = Math.min(1, (d.patronOpacidad ?? 0.1) * (fuerte && tipo !== 'papel' ? 2.6 : 1));
  ctx.save();
  if (tipo === 'puntos') {
    ctx.fillStyle = alfa(c.texto, op);
    const paso = 5 * U;
    for (let y = paso / 2; y < h; y += paso) for (let x = ((y / paso) % 2 ? paso : paso / 2); x < w; x += paso) {
      ctx.beginPath(); ctx.arc(x, y, U * 0.55, 0, Math.PI * 2); ctx.fill();
    }
  } else if (tipo === 'lineas') {
    ctx.strokeStyle = alfa(c.texto, op); ctx.lineWidth = U * 0.35;
    const paso = 4 * U;
    for (let x = -h; x < w; x += paso) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke(); }
  } else if (tipo === 'cuadros') {
    ctx.fillStyle = alfa(c.primario, op);
    const paso = 6 * U;
    for (let y = 0; y < h; y += paso) for (let x = ((y / paso) % 2) * paso; x < w; x += paso * 2) ctx.fillRect(x, y, paso, paso);
  } else if (tipo === 'ondas') {
    ctx.strokeStyle = alfa(c.texto, op); ctx.lineWidth = U * 0.45;
    const paso = 5 * U;
    for (let y = paso; y < h + paso; y += paso) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += U) ctx.lineTo(x, y + Math.sin(x / (6 * U)) * U * 1.4);
      ctx.stroke();
    }
  } else if (tipo === 'papel') {
    pintarPapelPicado(ctx, w, U, [c.primario, c.secundario, mezclar(c.primario, c.secundario, 0.5)], op);
  }
  ctx.restore();
}

// Banderines de papel picado colgando de un hilo en la parte superior.
function pintarPapelPicado(ctx, w, U, colores, op) {
  const ancho = 9 * U, alto = 10 * U, y0 = 1.6 * U;
  ctx.strokeStyle = alfa('#000000', 0.25 * op); ctx.lineWidth = U * 0.25;
  ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(w, y0); ctx.stroke();
  const n = Math.ceil(w / (ancho * 1.08));
  const sep = w / n;
  for (let i = 0; i < n; i++) {
    const x = i * sep + (sep - ancho) / 2;
    ctx.save();
    ctx.globalAlpha = op;
    ctx.fillStyle = colores[i % colores.length];
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + ancho, y0);
    ctx.lineTo(x + ancho, y0 + alto);
    const picos = 4;
    for (let k = picos; k >= 0; k--) ctx.lineTo(x + (ancho / picos) * k, y0 + alto - (k % 2 ? U * 1.4 : 0));
    ctx.closePath();
    ctx.fill();
    // recortes: flor y rombos
    ctx.globalCompositeOperation = 'destination-out';
    const cx = x + ancho / 2, cy = y0 + alto * 0.45;
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * U * 1.5, cy + Math.sin(a) * U * 1.5, U * 0.75, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, U * 0.7, 0, Math.PI * 2); ctx.fill();
    for (const dx of [-0.32, 0.32]) {
      const rx = cx + dx * ancho, ry = y0 + alto * 0.82;
      ctx.beginPath(); ctx.moveTo(rx, ry - U * 0.8); ctx.lineTo(rx + U * 0.6, ry); ctx.lineTo(rx, ry + U * 0.8); ctx.lineTo(rx - U * 0.6, ry); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

// Devuelve el rectángulo útil para el contenido.
function pintarMarco(ctx, w, h, d, P, U) {
  const c = d.colores;
  const pad = 7 * U;
  const r = (d.radio ?? 20) * U / 10;
  if (P.marco === 'grueso') {
    const g = 2.6 * U, m = 3 * U;
    ctx.save();
    ctx.lineWidth = g; ctx.strokeStyle = c.primario;
    rutaRedondeada(ctx, m + g / 2, m + g / 2, w - 2 * m - g, h - 2 * m - g, r * 1.4); ctx.stroke();
    ctx.lineWidth = U * 0.4; ctx.strokeStyle = alfa(c.primario, 0.5);
    rutaRedondeada(ctx, m + g * 1.9, m + g * 1.9, w - 2 * m - g * 3.8, h - 2 * m - g * 3.8, r); ctx.stroke();
    ctx.restore();
    return { x: pad + 3 * U, y: pad + 3 * U, w: w - 2 * (pad + 3 * U), h: h - 2 * (pad + 3 * U) };
  }
  if (P.marco === 'linea') {
    ctx.save();
    ctx.lineWidth = U * 0.3; ctx.strokeStyle = alfa(c.texto, 0.35);
    rutaRedondeada(ctx, 3.5 * U, 3.5 * U, w - 7 * U, h - 7 * U, r); ctx.stroke();
    ctx.restore();
    return { x: pad + U, y: pad + U, w: w - 2 * (pad + U), h: h - 2 * (pad + U) };
  }
  if (P.marco === 'panel') {
    const m = 5 * U;
    ctx.save();
    if (d.sombra) { ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 4 * U; ctx.shadowOffsetY = U; }
    ctx.fillStyle = alfa(c.fondo, 0.93);
    rutaRedondeada(ctx, m, m, w - 2 * m, h - 2 * m, r * 1.2); ctx.fill();
    ctx.restore();
    return { x: m + 5 * U, y: m + 5 * U, w: w - 2 * (m + 5 * U), h: h - 2 * (m + 5 * U) };
  }
  if (P.marco === 'ticket') {
    const m = 5 * U;
    const x = m, y = m, ww = w - 2 * m, hh = h - 2 * m;
    ctx.save();
    if (d.sombra) { ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 3 * U; ctx.shadowOffsetY = U * 0.8; }
    ctx.fillStyle = papelTicket(c);
    ctx.beginPath();
    const diente = 2 * U;
    const n = Math.max(6, Math.round(ww / (diente * 2)));
    const paso = ww / n;
    ctx.moveTo(x, y + diente);
    for (let i = 0; i < n; i++) { ctx.lineTo(x + paso * (i + 0.5), y); ctx.lineTo(x + paso * (i + 1), y + diente); }
    ctx.lineTo(x + ww, y + hh * 0.5 - 2.5 * U);
    ctx.arc(x + ww, y + hh * 0.5, 2.5 * U, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(x + ww, y + hh - diente);
    for (let i = n; i > 0; i--) { ctx.lineTo(x + paso * (i - 0.5), y + hh); ctx.lineTo(x + paso * (i - 1), y + hh - diente); }
    ctx.lineTo(x, y + hh * 0.5 + 2.5 * U);
    ctx.arc(x, y + hh * 0.5, 2.5 * U, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return { x: x + 6 * U, y: y + 6 * U, w: ww - 12 * U, h: hh - 12 * U, colorTexto: textoTicket(c) };
  }
  return { x: pad, y: pad, w: w - 2 * pad, h: h - 2 * pad };
}

const luminanciaClara = (hex) => textoSobre(hex) === '#111111';
const papelTicket = (c) => (luminanciaClara(c.fondo) ? mezclar(c.fondo, '#FFFFFF', 0.6) : '#F7F3EA');
const textoTicket = (c) => (luminanciaClara(c.fondo) ? c.texto : '#1A1A1A');

// ---------- Bloques de contenido ----------
// Cada bloque: { alto(ancho, s), dibujar(x, y, ancho, s), lleno?: bool }

function construirBloques(ctx, estado, P, op, U, colorTexto) {
  const d = estado.diseno;
  const c = d.colores;
  const datos = estado.datos;
  const ver = d.mostrar || {};
  const mono = P.todoMono ? 'JetBrains Mono' : d.fuenteDatos;
  const ft = P.todoMono ? 'JetBrains Mono' : d.fuenteTitulo;
  const pesoT = pesoDe(ft);
  const tx = colorTexto || c.texto;
  const suave = alfa(tx, 0.72);
  const alinear = d.logoPos === 'centro' ? 'centro' : d.logoPos === 'izq' ? 'izq' : (P.alinear === 'centro' ? 'centro' : 'izq');
  const titulo = (ver.negocio && datos.negocio) || datos.titular || 'Tu negocio';
  const sub = datos.giro || '';
  const logo = imagenLista(datos.logo);
  const tamTitulo = (ft === 'Bebas Neue' ? 12.5 : ft === 'Pacifico' ? 8 : 9) * U;
  const bloques = [];

  const dibujarLogo = (x, y, lado, enBanda = false) => {
    const forma = d.logoForma || 'circulo';
    if (forma === 'libre' && logo) { dibujarContenido(ctx, logo, x, y, lado, lado); return; }
    ctx.save();
    const ruta = () => (forma === 'circulo'
      ? (ctx.beginPath(), ctx.arc(x + lado / 2, y + lado / 2, lado / 2, 0, Math.PI * 2))
      : rutaRedondeada(ctx, x, y, lado, lado, forma === 'redondeado' ? lado * 0.24 : lado * 0.04));
    ruta();
    const fondoLogo = enBanda ? c.fondo : c.primario;
    ctx.fillStyle = logo ? '#FFFFFF' : fondoLogo;
    ctx.fill();
    ctx.clip();
    if (logo) ctx.drawImage(logo, x, y, lado, lado);
    else {
      ctx.fillStyle = enBanda ? c.primario : textoSobre(c.primario);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = fuente(800, lado * 0.42, 'Bricolage Grotesque');
      ctx.fillText(iniciales(titulo), x + lado / 2, y + lado / 2 + lado * 0.03);
    }
    ctx.restore();
  };
  const hayLogo = ver.logo !== false;
  const lt = d.logoTam ?? 1;

  // Encabezado
  if (P.titular) {
    bloques.push({
      alto: (a, s) => 7.5 * U * s,
      dibujar: (x, y, a, s) => {
        const hh = 7.5 * U * s;
        ctx.fillStyle = c.primario;
        rutaRedondeada(ctx, x, y, a, hh, hh / 2); ctx.fill();
        escribir(ctx, P.titular, x + hh * 0.4, y + hh * 0.24, a - hh * 0.8, hh * 0.5, { peso: 800, familia: 'Bricolage Grotesque', color: textoSobre(c.primario), alinear: 'centro', espaciado: U * 0.15 });
      },
    });
  }

  if (P.encabezado === 'banda') {
    const tamB = (ss) => tamTitulo * 0.85 * ss;
    const altoBanda = (ss) => Math.max(19 * U * ss * lt, tamB(ss) * 1.12 + (sub ? 4.4 * U * ss : 0) + 7 * U * ss);
    bloques.push({
      lleno: true,
      alto: (a, s) => altoBanda(s),
      dibujar: (x, y, a, s, total) => {
        const hh = altoBanda(s);
        ctx.save();
        ctx.fillStyle = c.primario;
        ctx.fillRect(total.x0, y - total.pad, total.w, hh + total.pad);
        ctx.fillStyle = alfa(c.secundario, 0.9);
        ctx.fillRect(total.x0, y + hh - U * 0.9 * s, total.w, U * 0.9 * s);
        ctx.restore();
        const lado = 11 * U * s * lt;
        const medio = y + (hh - U * 0.9 * s) / 2;
        let tx0 = x;
        if (hayLogo) { dibujarLogo(x, medio - lado / 2, lado, true); tx0 = x + lado + 3 * U * s; }
        const colorB = textoSobre(c.primario);
        const altoTxt = tamB(s) * 1.12 + (sub ? 4.4 * U * s : 0);
        const yT = medio - altoTxt / 2;
        const tt = escribir(ctx, titulo, tx0, yT, a - (tx0 - x), tamB(s), { minimo: tamB(s) * 0.32, peso: pesoT, familia: ft, color: colorB });
        if (sub) escribir(ctx, sub, tx0, yT + tt * 1.12, a - (tx0 - x), 3.2 * U * s, { peso: 600, familia: 'Inter', color: alfa(colorB, 0.85) });
      },
    });
  } else if (P.encabezado === 'logoArriba') {
    bloques.push({
      alto: (a, s) => (hayLogo ? 22 * U * s * lt + 3 * U * s : 0) + tamTitulo * 1.15 * s + (sub ? 4.5 * U * s : 0),
      dibujar: (x, y, a, s) => {
        let yy = y;
        if (hayLogo) { const lado = 22 * U * s * lt; dibujarLogo(alinear === 'centro' ? x + (a - lado) / 2 : x, yy, lado); yy += lado + 3 * U * s; }
        const t = escribir(ctx, titulo, x, yy, a, tamTitulo * s, { minimo: tamTitulo * 0.32 * s, peso: pesoT, familia: ft, color: tx, alinear });
        yy += t * 1.15;
        if (sub) escribir(ctx, sub, x, yy, a, 3.4 * U * s, { peso: 600, familia: 'Inter', color: suave, alinear });
      },
    });
  } else if (P.encabezado === 'nombre') {
    bloques.push({
      alto: (a, s) => tamTitulo * 1.25 * s + (sub ? 4.5 * U * s : 0) + 2 * U * s,
      dibujar: (x, y, a, s) => {
        const lado = 13 * U * s * lt;
        let ancho = a;
        if (hayLogo) { dibujarLogo(x + a - lado, y, lado); ancho = a - lado - 3 * U * s; }
        const t = escribir(ctx, titulo, x, y, ancho, tamTitulo * 1.15 * s, { minimo: tamTitulo * 0.32 * s, peso: pesoT, familia: ft, color: tx });
        if (sub) escribir(ctx, sub, x, y + t * 1.15, ancho, 3.6 * U * s, { peso: 600, familia: 'Inter', color: colorLegible(c.primario, c.fondo, suave) });
        ctx.fillStyle = c.primario;
        ctx.fillRect(x, y + tamTitulo * 1.25 * s + (sub ? 4.5 * U * s : 0), 14 * U * s, U * 0.8 * s);
      },
    });
  } else {
    // simple: logo a un lado o, si va centrado, encima del nombre
    const centro = alinear === 'centro';
    const conLogo = hayLogo && P.id !== 'qr';
    const altoTexto = (s) => tamTitulo * 1.1 * s + (sub ? 4.4 * U * s : 0);
    bloques.push({
      alto: (a, s) => (centro
        ? (conLogo ? 12 * U * s * lt + 2.4 * U * s : 0) + altoTexto(s)
        : Math.max(conLogo ? 12 * U * s * lt : 0, altoTexto(s))),
      dibujar: (x, y, a, s) => {
        const lado = 12 * U * s * lt;
        if (centro) {
          let yy = y;
          if (conLogo) { dibujarLogo(x + (a - lado) / 2, yy, lado); yy += lado + 2.4 * U * s; }
          const t = escribir(ctx, titulo, x, yy, a, tamTitulo * s, { minimo: tamTitulo * 0.32 * s, peso: pesoT, familia: ft, color: tx, alinear: 'centro' });
          if (sub) escribir(ctx, sub, x, yy + t * 1.1, a, 3.4 * U * s, { peso: 600, familia: 'Inter', color: suave, alinear: 'centro' });
          return;
        }
        const altoTot = Math.max(conLogo ? lado : 0, altoTexto(s));
        let tx0 = x;
        if (conLogo) { dibujarLogo(x, y + (altoTot - lado) / 2, lado); tx0 = x + lado + 3 * U * s; }
        const yT = y + (altoTot - altoTexto(s)) / 2;
        const t = escribir(ctx, titulo, tx0, yT, a - (tx0 - x), tamTitulo * s, { minimo: tamTitulo * 0.32 * s, peso: pesoT, familia: ft, color: tx });
        if (sub) escribir(ctx, sub, tx0, yT + t * 1.1, a - (tx0 - x), 3.4 * U * s, { peso: 600, familia: 'Inter', color: suave });
      },
    });
  }

  // Contacto arriba (presentación)
  const contacto = [datos.telefono && `WhatsApp ${formatearTelefono(datos.telefono)}`, datos.red].filter(Boolean).join('  ·  ');
  const bloqueContacto = () => ({
    alto: (a, s) => 4.4 * U * s,
    dibujar: (x, y, a, s) => escribir(ctx, contacto, x, y, a, 3.4 * U * s, { peso: 600, familia: 'Inter', color: suave, alinear }),
  });
  if (P.contactoArriba && ver.contacto && contacto) bloques.push(bloqueContacto());

  // Titular
  if (ver.titular && datos.titular && (datos.negocio || P.encabezado !== 'nombre')) {
    bloques.push(bloqueDato('Titular', datos.titular, { tam: 5 * U, familia: d.fuenteDatos === 'JetBrains Mono' ? 'Inter' : (P.todoMono ? mono : d.fuenteDatos), peso: 700 }));
  }

  // Cuentas
  const cuentas = (estado.cuentas || []).filter((k) => k.banco || k.clabe || k.tarjeta || k.cuenta);
  const lista = P.multi ? cuentas : [cuentas[Math.min(op.cuenta || 0, cuentas.length - 1)]].filter(Boolean);
  for (const k of lista) {
    if (P.multi) bloques.push(bloqueCuentaCompacta(k));
    else {
      if (ver.banco && (k.banco || k.alias)) bloques.push(bloqueBanco(k));
      if (ver.clabe && k.clabe) bloques.push(bloqueNumero('CLABE interbancaria', formatearCLABE(k.clabe), 1));
      if (ver.tarjeta && k.tarjeta) bloques.push(bloqueNumero('Tarjeta de débito', formatearTarjeta(k.tarjeta), 0.92));
      if (ver.cuenta && k.cuenta) bloques.push(bloqueNumero('Número de cuenta', formatearCuenta(k.cuenta), 0.82));
    }
  }
  if (!lista.length) bloques.push(bloqueNumero('CLABE interbancaria', '000 000 00000000000 0', 1, true));

  if (ver.concepto && datos.concepto) bloques.push(bloqueDato('Concepto', datos.concepto, { tam: 4 * U, familia: P.todoMono ? mono : 'Inter', peso: 600 }));

  if (ver.mensaje && datos.mensaje) {
    bloques.push({
      alto: (a, s) => partirLineas(ctx, datos.mensaje, a, 3.4 * U * s, 500, 'Inter', 2, true).length * 4.3 * U * s,
      dibujar: (x, y, a, s) => {
        const lineas = partirLineas(ctx, datos.mensaje, a, 3.4 * U * s, 500, 'Inter', 2, true);
        lineas.forEach((l, i) => escribir(ctx, l, x, y + i * 4.3 * U * s, a, 3.4 * U * s, { peso: 500, familia: 'Inter', color: suave, alinear, italica: true }));
      },
    });
  }

  if (!P.contactoArriba && ver.contacto && contacto) bloques.push(bloqueContacto());

  return { bloques, alinear };

  // ---- fábricas de bloques ----
  function colorLegible(color, fondo, respaldo) {
    return contraste(color, fondo) >= 4.5 ? color : respaldo;
  }

  function bloqueDato(etiqueta, valor, { tam, familia, peso }) {
    return {
      alto: (a, s) => 3.2 * U * s + tam * 1.2 * s,
      dibujar: (x, y, a, s) => {
        escribir(ctx, etiqueta.toUpperCase(), x, y, a, 2.5 * U * s, { peso: 700, familia: 'Inter', color: suave, alinear, espaciado: U * 0.25 * s });
        escribir(ctx, valor, x, y + 3.2 * U * s, a, tam * s, { peso, familia, color: tx, alinear });
      },
    };
  }

  function bloqueBanco(k) {
    return {
      tipo: 'cuenta',
      alto: (a, s) => 6.6 * U * s,
      dibujar: (x, y, a, s) => {
        const hh = 6.6 * U * s;
        const texto = [k.banco, k.alias].filter(Boolean).join('  ·  ');
        const tam = 3.3 * U * s;
        const a2 = ajustarTexto(ctx, texto, a - hh, tam, 700, 'Inter');
        ctx.font = fuente(700, a2.tam, 'Inter');
        const wChip = Math.min(a, ctx.measureText(a2.texto).width + hh * 1.0);
        const xc = alinear === 'centro' ? x + (a - wChip) / 2 : x;
        ctx.fillStyle = c.primario;
        rutaRedondeada(ctx, xc, y, wChip, hh, hh / 2); ctx.fill();
        escribir(ctx, a2.texto, xc + hh * 0.5, y + (hh - a2.tam) / 2 - a2.tam * 0.02, wChip - hh, a2.tam, { peso: 700, familia: 'Inter', color: textoSobre(c.primario) });
      },
    };
  }

  function bloqueNumero(etiqueta, numero, escala, vacio = false) {
    const estilo = P.numeros;
    const tamBase = 7 * U * escala;
    const colorNum = vacio ? alfa(tx, 0.35) : tx;
    return {
      tipo: 'cuenta',
      alto: (a, s) => {
        const base = 3.3 * U * s + tamBase * 1.15 * s;
        if (estilo === 'caja' || estilo === 'pastilla') return base + 4.6 * U * s;
        if (estilo === 'ticket') return base + 3 * U * s;
        return base;
      },
      dibujar: (x, y, a, s) => {
        const famNum = P.todoMono ? 'JetBrains Mono' : (d.fuenteDatos === 'Inter' ? 'JetBrains Mono' : d.fuenteDatos);
        const pesoNum = 700;
        if (estilo === 'caja' || estilo === 'pastilla') {
          const hh = 3.3 * U * s + tamBase * 1.15 * s + 4.6 * U * s;
          const pastilla = estilo === 'pastilla';
          ctx.fillStyle = pastilla ? c.primario : alfa(c.primario, 0.12);
          rutaRedondeada(ctx, x, y, a, hh, pastilla ? hh * 0.32 : (d.radio ?? 20) * U / 14); ctx.fill();
          if (!pastilla) { ctx.lineWidth = U * 0.25; ctx.strokeStyle = alfa(c.primario, 0.45); ctx.stroke(); }
          const colTexto = pastilla ? textoSobre(c.primario) : tx;
          const pad = 3 * U * s;
          escribir(ctx, etiqueta.toUpperCase(), x + pad, y + 2.3 * U * s, a - 2 * pad, 2.5 * U * s, { peso: 700, familia: 'Inter', color: alfa(colTexto, 0.78), alinear, espaciado: U * 0.25 * s });
          escribir(ctx, numero, x + pad, y + 5.6 * U * s, a - 2 * pad, tamBase * s, { minimo: 4, peso: pesoNum, familia: famNum, color: pastilla ? colTexto : colorNum, alinear });
          return;
        }
        let yy = y;
        if (estilo === 'ticket') {
          ctx.save();
          ctx.strokeStyle = alfa(tx, 0.45); ctx.lineWidth = U * 0.3; ctx.setLineDash([U * 1.2, U * 0.9]);
          ctx.beginPath(); ctx.moveTo(x, yy + U * s); ctx.lineTo(x + a, yy + U * s); ctx.stroke();
          ctx.restore();
          yy += 3 * U * s;
        }
        escribir(ctx, etiqueta.toUpperCase(), x, yy, a, 2.5 * U * s, { peso: 700, familia: 'Inter', color: suave, alinear, espaciado: U * 0.25 * s });
        escribir(ctx, numero, x, yy + 3.3 * U * s, a, tamBase * s, { minimo: 4, peso: pesoNum, familia: famNum, color: colorNum, alinear });
      },
    };
  }

  function bloqueCuentaCompacta(k) {
    const filas = [
      k.clabe && ['CLABE', formatearCLABE(k.clabe)],
      k.tarjeta && ['Tarjeta', formatearTarjeta(k.tarjeta)],
      k.cuenta && ['Cuenta', formatearCuenta(k.cuenta)],
    ].filter(Boolean);
    const altoFila = 6.4 * U;
    return {
      tipo: 'cuenta',
      alto: (a, s) => (7.5 * U + filas.length * altoFila + 3 * U) * s,
      dibujar: (x, y, a, s) => {
        const hh = (7.5 * U + filas.length * altoFila + 3 * U) * s;
        ctx.fillStyle = alfa(c.primario, 0.1);
        rutaRedondeada(ctx, x, y, a, hh, (d.radio ?? 20) * U / 14); ctx.fill();
        ctx.fillStyle = c.primario;
        rutaRedondeada(ctx, x, y, U * 1.1 * s, hh, U * 0.55 * s); ctx.fill();
        const pad = 3.4 * U * s;
        const titulo = [k.banco || 'Banco', k.alias].filter(Boolean).join('  ·  ');
        escribir(ctx, titulo, x + pad, y + 2.4 * U * s, a - 2 * pad, 3.8 * U * s, { peso: 800, familia: 'Inter', color: tx });
        filas.forEach(([et, val], i) => {
          const yy = y + (7.5 * U + i * altoFila) * s;
          escribir(ctx, et.toUpperCase(), x + pad, yy + 1.4 * U * s, 13 * U * s, 2.3 * U * s, { peso: 700, familia: 'Inter', color: suave, espaciado: U * 0.2 * s });
          escribir(ctx, val, x + pad + 14 * U * s, yy, a - 2 * pad - 14 * U * s, 4.6 * U * s, { minimo: 4, peso: 700, familia: 'JetBrains Mono', color: tx });
        });
      },
    };
  }
}

export function formatearTelefono(t) {
  const d = soloDigitos(t).slice(-10);
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : t;
}

// ---------- QR dentro de la tarjeta ----------

function bloqueQR(ctx, estado, op, U, P) {
  const url = op.urlQR;
  const m = url ? matrizQR(url, estado.qr.logo) : null;
  const logo = imagenLista(logoDelQR(estado));
  const qrOp = estado.qr;
  return {
    esQR: true,
    lado: (a, s, alto) => {
      const base = P.qrGrande ? 62 * U : 40 * U;
      return Math.min(a * (P.qrGrande ? 0.86 : 0.62), base * s, alto ?? Infinity);
    },
    alto(a, s) { const l = this.lado(a, s); return l * (qrOp.marco ? 1 + PROPORCION_MARCO + 0.07 : 1); },
    dibujar(x, y, a, s, _t, ladoForzado) {
      const l = ladoForzado ?? this.lado(a, s);
      const xx = x + (a - l) / 2;
      if (!m) {
        ctx.save();
        ctx.setLineDash([U, U * 0.8]); ctx.lineWidth = U * 0.35; ctx.strokeStyle = alfa(estado.diseno.colores.texto, 0.5);
        rutaRedondeada(ctx, xx, y, l, l, U * 2); ctx.stroke();
        ctx.restore();
        const msg = ['El QR se genera', 'al publicar'];
        msg.forEach((t, i) => escribir(ctx, t, xx, y + l / 2 - 4 * U * s + i * 4.6 * U * s, l, 3.4 * U * s, { peso: 700, familia: 'Inter', color: alfa(estado.diseno.colores.texto, 0.7), alinear: 'centro' }));
        return;
      }
      const borde = qrOp.marco ? l * 0.035 : 0;
      const lq = l - borde * 2;
      if (qrOp.marco) dibujarQRConMarco(ctx, xx + borde, y + borde, lq, m, qrOp, logo, 'Bricolage Grotesque');
      else dibujarQR(ctx, xx, y, l, m, qrOp, logo);
    },
  };
}

// ---------- Estándar Clabeo (placa impresa) ----------
// Composición fija pensada para imprimir. Las reglas están en ESTANDAR.md.

const PASOS = ['Escanea', 'Copia el número', 'Transfiere'];

function cuentaActiva(estado, i = 0) {
  const lista = (estado.cuentas || []).filter((k) => k.banco || k.clabe || k.tarjeta || k.cuenta || k.celular);
  return lista[Math.min(i, lista.length - 1)] || {};
}

function numerosDe(k) {
  return [
    k.clabe && ['CLABE interbancaria', formatearCLABE(k.clabe)],
    k.tarjeta && ['Tarjeta de débito', formatearTarjeta(k.tarjeta)],
    k.cuenta && ['Número de cuenta', formatearCuenta(k.cuenta)],
    k.celular && ['Celular para transferir', formatearTelefono(k.celular)],
  ].filter(Boolean);
}

function dibujarEstandar(ctx, w, h, sangrado, estado, op) {
  const d = estado.diseno;
  const c = d.colores;
  const datos = estado.datos;
  const banda = c.banda || c.texto;
  const sobreBanda = textoSobre(banda);
  const vertical = h / w >= 1.25;
  const U = (vertical ? w : Math.min(w, h * 1.2)) / 100;
  const ft = d.fuenteTitulo;
  const acento = contraste(c.primario, c.fondo) >= 3 ? c.primario : c.texto;
  const k = cuentaActiva(estado, op.cuenta);
  const numeros = numerosDe(k);
  const b = sangrado;

  // Fondo, banda superior con festón y pie (la banda y el pie cubren el sangrado)
  ctx.fillStyle = c.fondo;
  ctx.fillRect(-b, -b, w + b * 2, h + b * 2);
  const altoBanda = vertical ? h * 0.165 : h * 0.25;
  const altoPie = 6.5 * U;
  ctx.fillStyle = banda;
  ctx.fillRect(-b, -b, w + b * 2, altoBanda + b);
  const r = 2.1 * U;
  const n = Math.ceil((w + b * 2) / (r * 2));
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const cx = -b + r + i * r * 2; ctx.moveTo(cx + r, altoBanda); ctx.arc(cx, altoBanda, r, 0, Math.PI); }
  ctx.fill();
  ctx.fillRect(-b, h - altoPie, w + b * 2, altoPie + b);

  // Logo (o el nombre) dentro de la banda
  const logo = imagenLista(datos.logo);
  const nombre = datos.negocio || datos.titular || 'Tu negocio';
  if (logo) dibujarContenido(ctx, logo, w * 0.12, altoBanda * 0.14, w * 0.76, altoBanda * 0.72);
  else escribir(ctx, nombre, w * 0.08, altoBanda * 0.3, w * 0.84, altoBanda * 0.38, { peso: pesoDe(ft), familia: ft, color: sobreBanda, alinear: 'centro', minimo: 8 });

  // Pie: redes o sitio a la izquierda, marca de Clabeo a la derecha
  const yPie = h - altoPie + altoPie * 0.3;
  escribir(ctx, datos.red || datos.giro || '', 5 * U, yPie, w * 0.62, 2.9 * U, { peso: 700, familia: 'Inter', color: sobreBanda, minimo: 6 });
  escribir(ctx, `Hecho con ${CONFIG.marca.toLowerCase()}`, w * 0.62, yPie + 0.3 * U, w * 0.38 - 5 * U, 2.4 * U, { peso: 600, familia: 'Inter', color: alfa(sobreBanda, 0.7), alinear: 'der', minimo: 6 });

  // Piezas del cuerpo
  const cta = (datos.cta || 'Paga con transferencia').toUpperCase();
  const pieza = {
    cta: { alto: 7.8 * U, dibujar: (x, y, a) => escribir(ctx, cta, x, y, a, 7.6 * U, { peso: 800, familia: ft, color: acento, alinear: 'centro', minimo: 10, espaciado: U * 0.1 }) },
    pasos: {
      alto: 8 * U,
      dibujar: (x, y, a) => {
        const col = a / PASOS.length;
        // mismo tamaño para los tres pasos: el que quepa en el más largo
        ctx.font = fuente(700, 2.8 * U, 'Inter');
        const largo = Math.max(...PASOS.map((t) => ctx.measureText(t).width));
        const tamPaso = 2.8 * U * Math.min(1, (col - 2 * U) / largo);
        PASOS.forEach((t, i) => {
          const cx = x + col * (i + 0.5);
          ctx.fillStyle = acento;
          ctx.beginPath(); ctx.arc(cx, y + 2.6 * U, 2.6 * U, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = textoSobre(acento); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = fuente(800, 3.2 * U, 'Inter');
          ctx.fillText(String(i + 1), cx, y + 2.7 * U);
          escribir(ctx, t, cx - col / 2 + U, y + 6 * U, col - 2 * U, tamPaso, { peso: 700, familia: 'Inter', color: c.texto, alinear: 'centro', minimo: 6 });
        });
      },
    },
    datos: {
      alto: 7 * U + 6.2 * U + numeros.length * 11 * U + (datos.titular ? 6.5 * U : 0) + (datos.concepto ? 5.5 * U : 0),
      dibujar: (x, y, a) => {
        const alto = pieza.datos.alto;
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        if (d.sombra) { ctx.shadowColor = 'rgba(0,0,0,.12)'; ctx.shadowBlur = 2.5 * U; ctx.shadowOffsetY = 0.6 * U; }
        rutaRedondeada(ctx, x, y, a, alto, 3 * U); ctx.fill();
        ctx.restore();
        ctx.lineWidth = 0.35 * U; ctx.strokeStyle = alfa(c.primario, 0.55);
        rutaRedondeada(ctx, x, y, a, alto, 3 * U); ctx.stroke();
        const pad = 4 * U;
        let yy = y + 3.5 * U;
        // Banco
        const chip = [k.banco, k.alias].filter(Boolean).join(' · ') || 'Banco';
        const tamChip = 3.2 * U;
        ctx.font = fuente(800, tamChip, 'Inter');
        const wChip = Math.min(a - pad * 2, ctx.measureText(chip).width + 4 * U);
        ctx.fillStyle = banda;
        rutaRedondeada(ctx, x + (a - wChip) / 2, yy, wChip, 6.2 * U, 3.1 * U); ctx.fill();
        escribir(ctx, chip, x + (a - wChip) / 2 + 2 * U, yy + 1.4 * U, wChip - 4 * U, tamChip, { peso: 800, familia: 'Inter', color: sobreBanda, alinear: 'centro', minimo: 6 });
        yy += 9.4 * U;
        for (const [etiqueta, valor] of numeros) {
          escribir(ctx, etiqueta.toUpperCase(), x + pad, yy, a - pad * 2, 2.5 * U, { peso: 700, familia: 'Inter', color: alfa(c.texto, 0.75), alinear: 'centro', espaciado: U * 0.25 });
          escribir(ctx, valor, x + pad, yy + 3.2 * U, a - pad * 2, 6.6 * U, { peso: 700, familia: 'JetBrains Mono', color: c.texto, alinear: 'centro', minimo: 4 });
          yy += 11 * U;
        }
        if (datos.titular) {
          escribir(ctx, `A nombre de ${datos.titular}`, x + pad, yy, a - pad * 2, 3.4 * U, { peso: 700, familia: 'Inter', color: c.texto, alinear: 'centro', minimo: 6 });
          yy += 6.5 * U;
        }
        if (datos.concepto) escribir(ctx, `Concepto: ${datos.concepto}`, x + pad, yy, a - pad * 2, 3 * U, { peso: 600, familia: 'Inter', color: alfa(c.texto, 0.8), alinear: 'centro', minimo: 6 });
      },
    },
  };

  // Menú opcional («Hay de»): ocupa el lugar de los pasos; el CTA, el marco del QR y el número ya explican cómo pagar
  const menu = (Array.isArray(datos.menu) ? datos.menu : String(datos.menu || '').split(/\s*[,·]\s*/)).map((t) => String(t).trim()).filter(Boolean);
  const filasChips = (a) => {
    // si en una fila casi caben (hasta 35 % más ancho), se achican para no gastar otra fila
    const base = 2.6 * U, sep = 1.1 * U;
    ctx.font = fuente(700, base, 'Inter');
    const anchos = menu.map((t) => ctx.measureText(t).width);
    const total = anchos.reduce((suma, v) => suma + v + 3 * U, 0) + sep * (menu.length - 1);
    const esc = total > a * 0.96 && total < a * 1.35 ? (a * 0.96) / total : 1;
    const tam = base * esc, pad = 1.5 * U * esc, alto = 4.9 * U * Math.max(esc, 0.85);
    const filas = [[]];
    let ancho = 0;
    menu.forEach((t, i) => {
      const wc = Math.min(a, anchos[i] * esc + pad * 2);
      if (filas.at(-1).length && ancho + sep + wc > a + 0.5) { filas.push([]); ancho = 0; }
      ancho += (filas.at(-1).length ? sep : 0) + wc;
      filas.at(-1).push([t, wc]);
    });
    return { filas, tam, pad, alto, sep };
  };
  const piezaMenu = (a) => {
    const f = filasChips(a);
    return {
      alto: 3.8 * U + f.filas.length * (f.alto + f.sep) - f.sep,
      dibujar: (x, y, ancho) => {
        const { filas, tam, pad, alto, sep } = filasChips(ancho);
        escribir(ctx, 'HAY DE', x, y, ancho, 2.4 * U, { peso: 800, familia: 'Inter', color: acento, alinear: 'centro', espaciado: U * 0.3 });
        let yy = y + 3.8 * U;
        for (const fila of filas) {
          const total = fila.reduce((suma, [, wc]) => suma + wc, 0) + sep * (fila.length - 1);
          let xx = x + (ancho - total) / 2;
          for (const [t, wc] of fila) {
            ctx.fillStyle = '#FFFFFF';
            rutaRedondeada(ctx, xx, yy, wc, alto, alto / 2); ctx.fill();
            ctx.lineWidth = 0.3 * U; ctx.strokeStyle = acento; ctx.stroke();
            escribir(ctx, t, xx + pad, yy + (alto - tam) / 2 - 0.1 * U, wc - pad * 2, tam, { peso: 700, familia: 'Inter', color: c.texto, alinear: 'centro', minimo: 6 });
            xx += wc + sep;
          }
          yy += alto + sep;
        }
      },
    };
  };
  const pasosO = (a) => (menu.length ? piezaMenu(a) : pieza.pasos);

  // QR con marco en el color de la marca
  const url = op.urlQR;
  const m = url ? matrizQR(url, estado.qr.logo) : null;
  const logoQR = imagenLista(logoDelQR(estado));
  const dibujarElQR = (x, y, ancho) => {
    if (!m) {
      ctx.save();
      ctx.setLineDash([U, U * 0.8]); ctx.lineWidth = U * 0.35; ctx.strokeStyle = alfa(c.texto, 0.5);
      rutaRedondeada(ctx, x, y, ancho, ancho, U * 2); ctx.stroke();
      ctx.restore();
      escribir(ctx, 'El QR se genera al publicar', x, y + ancho / 2 - 2 * U, ancho, 3.4 * U, { peso: 700, familia: 'Inter', color: alfa(c.texto, 0.7), alinear: 'centro' });
      return;
    }
    const borde = ancho * 0.035;
    const qrOp = opcionesQR(estado);
    dibujarQRConMarco(ctx, x + borde, y + borde, ancho - borde * 2, m, qrOp, logoQR, ft);
  };

  const y0 = altoBanda + r + 3.5 * U;
  const y1 = h - altoPie - 3.5 * U;
  // Placa 3:4 (15×20): falta alto para apilar todo, así que los pasos van a un lado del QR
  if (vertical && h / w < 1.45) {
    const x = 7 * U, a = w - 14 * U;
    const gap0 = 3 * U;
    const fijos = pieza.cta.alto + pieza.datos.alto;
    const anchoQR = Math.min(a * 0.6, (y1 - y0 - fijos - gap0 * 3) / altoConMarco(1));
    const altoQR = altoConMarco(anchoQR);
    const gap = Math.max(gap0, (y1 - y0 - fijos - altoQR) / 3);
    let y = y0 + (gap - gap0) / 2;
    pieza.cta.dibujar(x, y, a); y += pieza.cta.alto + gap;
    const xQR = x + (a - anchoQR - a * 0.34) / 2;
    dibujarElQR(xQR, y, anchoQR);
    // pasos (o menú) en columna, a la derecha del QR
    const xp = xQR + anchoQR + 4 * U, ap = x + a - xp;
    const paso = altoQR / PASOS.length;
    if (menu.length) { const pm = piezaMenu(ap); pm.dibujar(xp, y + (altoQR - pm.alto) / 2, ap); }
    ctx.font = fuente(700, 3.4 * U, 'Inter');
    const largo = Math.max(...PASOS.map((t) => ctx.measureText(t).width));
    const tam = 3.4 * U * Math.min(1, (ap - 8 * U) / largo);
    PASOS.forEach((t, i) => {
      if (menu.length) return;
      const cy = y + paso * (i + 0.5);
      ctx.fillStyle = acento;
      ctx.beginPath(); ctx.arc(xp + 3 * U, cy, 3 * U, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = textoSobre(acento); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = fuente(800, 3.6 * U, 'Inter');
      ctx.fillText(String(i + 1), xp + 3 * U, cy + 0.15 * U);
      escribir(ctx, t, xp + 7.5 * U, cy - tam * 0.62, ap - 7.5 * U, tam, { peso: 700, familia: 'Inter', color: c.texto, minimo: 6 });
    });
    y += altoQR + gap;
    pieza.datos.dibujar(x + a * 0.04, y, a * 0.92);
    return;
  }
  if (vertical) {
    const x = 7 * U, a = w - 14 * U;
    const pp = pasosO(a);
    const fijos = pieza.cta.alto + pp.alto + pieza.datos.alto;
    const huecos = 4;
    const gap0 = 2.8 * U;
    const anchoQR = Math.min(w * 0.66, (y1 - y0 - fijos - gap0 * huecos) / (altoConMarco(1)));
    const altoQR = altoConMarco(anchoQR);
    const gap = Math.max(gap0, (y1 - y0 - fijos - altoQR) / huecos);
    let y = y0 + (gap - gap0) / 2;
    pieza.cta.dibujar(x, y, a); y += pieza.cta.alto + gap;
    dibujarElQR((w - anchoQR) / 2, y, anchoQR); y += altoQR + gap;
    pp.dibujar(x, y, a); y += pp.alto + gap;
    pieza.datos.dibujar(x + a * 0.04, y, a * 0.92);
    return;
  }
  // Apaisado o cuadrado: datos a la izquierda, QR a la derecha
  const sep = 5 * U;
  const xIzq = 6 * U;
  const anchoQR = Math.min(w * 0.4, (y1 - y0) / altoConMarco(1));
  const anchoIzq = w - anchoQR - sep - 12 * U;
  const pp = pasosO(anchoIzq);
  const alturaIzq = pieza.cta.alto + pp.alto + pieza.datos.alto + 2 * 3.2 * U;
  const escala = Math.min(1, (y1 - y0) / alturaIzq);
  ctx.save();
  let y = y0 + Math.max(0, (y1 - y0 - alturaIzq * escala) / 2);
  ctx.translate(xIzq, y); ctx.scale(escala, escala);
  let yy = 0;
  const a = anchoIzq / escala;
  pieza.cta.dibujar(0, yy, a); yy += pieza.cta.alto + 3.2 * U;
  pieza.datos.dibujar(0, yy, a); yy += pieza.datos.alto + 3.2 * U;
  pp.dibujar(0, yy, a);
  ctx.restore();
  dibujarElQR(w - 6 * U - anchoQR, y0 + (y1 - y0 - altoConMarco(anchoQR)) / 2, anchoQR);
}

// ---------- Ticket (placa) ----------
// La estructura Ticket llevada a placa impresa: un recibo de papel sobre el color de la marca,
// con la insignia arriba, los datos de pago como renglones de ticket, el QR (paga y abre el menú),
// «lo más pedido» con precios y un cierre. Lo que no cabe se quita antes de achicar el QR.

function dibujarTicketPlaca(ctx, w, h, sangrado, estado, op) {
  const d = estado.diseno;
  const c = d.colores;
  const datos = estado.datos;
  const t = datos.ticket || {};
  const b = sangrado;
  const vertical = h / w >= 1.2;
  const U = vertical ? Math.min(w / 100, h / 150) : Math.min(h / 62, w / 100);
  const papel = mezclar(c.fondo, '#FFFFFF', 0.35);
  const tinta = c.texto;
  // el color de la marca, oscurecido lo justo para leerse sobre el papel
  let acento = c.primario;
  for (let i = 0; i < 12 && contraste(acento, papel) < 3.6; i++) acento = mezclar(acento, '#000000', 0.08);
  const mono = 'JetBrains Mono';
  const titulo = d.fuenteTitulo || 'Oswald';
  const k = cuentaActiva(estado, op.cuenta);
  const numeros = numerosDe(k);
  const pendiente = !numeros.length;

  // Fondo de la marca con rayas diagonales muy suaves (cubre el sangrado)
  ctx.fillStyle = c.primario;
  ctx.fillRect(-b, -b, w + b * 2, h + b * 2);
  ctx.save();
  ctx.strokeStyle = alfa('#FFFFFF', 0.07); ctx.lineWidth = 2.2 * U;
  for (let x = -h - b; x < w + b; x += 6 * U) { ctx.beginPath(); ctx.moveTo(x, -b); ctx.lineTo(x + h + 2 * b, h + b); ctx.stroke(); }
  ctx.restore();

  // Papel del ticket: dientes arriba y abajo, muescas a los lados
  const insignia = imagenLista(datos.logo);
  const radioIns = (vertical ? 12.5 : 10) * U;
  const px = (vertical ? 6 : 4) * U;
  const py0 = vertical ? 4 * U + radioIns : 5 * U;
  const py1 = h - (vertical ? 7 * U : 6.5 * U);
  const pw = w - px * 2, ph = py1 - py0;
  const diente = 1.6 * U;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 3 * U; ctx.shadowOffsetY = U;
  ctx.fillStyle = papel;
  ctx.beginPath();
  const n = Math.max(8, Math.round(pw / (diente * 2.4)));
  const paso = pw / n;
  ctx.moveTo(px, py0 + diente);
  for (let i = 0; i < n; i++) { ctx.lineTo(px + paso * (i + 0.5), py0); ctx.lineTo(px + paso * (i + 1), py0 + diente); }
  const yMuesca = vertical ? py0 + ph * 0.5 : py0 + ph * 0.5;
  ctx.lineTo(px + pw, yMuesca - 2.4 * U);
  ctx.arc(px + pw, yMuesca, 2.4 * U, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(px + pw, py1 - diente);
  for (let i = n; i > 0; i--) { ctx.lineTo(px + paso * (i - 0.5), py1); ctx.lineTo(px + paso * (i - 1), py1 - diente); }
  ctx.lineTo(px, yMuesca + 2.4 * U);
  ctx.arc(px, yMuesca, 2.4 * U, Math.PI / 2, -Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Pie fuera del papel
  const sobreFondo = textoSobre(c.primario);
  escribir(ctx, `Hecho con ${CONFIG.marca.toLowerCase()}`, 0, h - (vertical ? 4.6 : 4.4) * U, w, 2.3 * U, { peso: 600, familia: 'Inter', color: alfa(sobreFondo, 0.8), alinear: 'centro' });

  // Utilidades de recibo
  const raya = (x, y, a, doble = false) => {
    ctx.save();
    ctx.strokeStyle = alfa(tinta, 0.55); ctx.lineWidth = 0.28 * U; ctx.setLineDash([1.1 * U, 0.8 * U]);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + a, y); ctx.stroke();
    if (doble) { ctx.beginPath(); ctx.moveTo(x, y + 0.9 * U); ctx.lineTo(x + a, y + 0.9 * U); ctx.stroke(); }
    ctx.restore();
  };
  // renglón «ETIQUETA ........ VALOR»
  const renglon = (x, y, a, izq, der, tam, { peso = 500, color = tinta, colorDer = color, pesoDer = 700 } = {}) => {
    ctx.textBaseline = 'top';
    ctx.font = fuente(pesoDer, tam, mono);
    let wDer = ctx.measureText(der).width;
    let tamDer = tam;
    if (wDer > a * 0.62) { tamDer = tam * (a * 0.62) / wDer; ctx.font = fuente(pesoDer, tamDer, mono); wDer = ctx.measureText(der).width; }
    ctx.fillStyle = colorDer; ctx.textAlign = 'right';
    ctx.fillText(der, x + a, y + (tam - tamDer) * 0.8);
    ctx.font = fuente(peso, tam, mono);
    ctx.fillStyle = color; ctx.textAlign = 'left';
    let txt = izq;
    while (ctx.measureText(txt).width > a - wDer - tam && txt.length > 3) txt = txt.slice(0, -2) + '…';
    ctx.fillText(txt, x, y);
    const wIzq = ctx.measureText(txt).width;
    const punto = ctx.measureText('.').width;
    const hueco = a - wIzq - wDer - tam * 0.8;
    if (hueco > punto * 2) {
      ctx.fillStyle = alfa(color, 0.45);
      ctx.fillText('.'.repeat(Math.floor(hueco / punto)), x + wIzq + tam * 0.4, y);
    }
  };

  // Piezas (alto en px; `fija` = no se quita aunque falte espacio)
  const pzas = [];
  const agregar = (alto, dibujar, prioridad = 0, grupo = '') => pzas.push({ alto, dibujar, prioridad, grupo });
  const lema = (t.lema || datos.giro || '').toUpperCase();
  if (lema) agregar(6 * U, (x, y, a) => escribir(ctx, lema, x, y, a, 4.4 * U, { peso: 700, familia: titulo, color: tinta, alinear: 'centro', espaciado: U * 0.25, minimo: 8 }), 9);
  if (t.lugar) agregar(4 * U, (x, y, a) => escribir(ctx, t.lugar.toUpperCase(), x, y, a, 2.35 * U, { peso: 500, familia: mono, color: alfa(tinta, 0.75), alinear: 'centro', minimo: 6 }), 3);
  agregar(4 * U, (x, y, a) => raya(x, y + 1.4 * U, a, true), 9);
  agregar(6.6 * U, (x, y, a) => escribir(ctx, (datos.cta || 'Paga con transferencia').toUpperCase(), x, y, a, 4.8 * U, { peso: 700, familia: titulo, color: acento, alinear: 'centro', espaciado: U * 0.15, minimo: 8 }), 9);
  const tamR = 2.75 * U;
  if (k.banco || !k.celular) agregar(4.6 * U, (x, y, a) => renglon(x, y, a, 'BANCO', (k.banco || 'POR CONFIRMAR').toUpperCase(), tamR, { colorDer: k.banco ? tinta : alfa(tinta, 0.4) }), 9);
  else agregar(4.6 * U, (x, y, a) => renglon(x, y, a, 'ENVÍO', 'TRANSFERENCIA A CELULAR', tamR), 9);
  if (pendiente) {
    agregar(4.6 * U, (x, y, a) => renglon(x, y, a, 'CLABE / TARJETA', 'POR CONFIRMAR', tamR, { colorDer: alfa(tinta, 0.4) }), 9);
  } else {
    for (const [etiqueta, valor] of numeros) {
      agregar(11.5 * U, (x, y, a) => {
        escribir(ctx, etiqueta.toUpperCase(), x, y, a, 2.3 * U, { peso: 700, familia: 'Inter', color: alfa(tinta, 0.7), alinear: 'centro', espaciado: U * 0.25 });
        ctx.fillStyle = alfa(c.primario, 0.1);
        rutaRedondeada(ctx, x, y + 3.4 * U, a, 7.4 * U, 1.4 * U); ctx.fill();
        escribir(ctx, valor, x + 2 * U, y + 4.5 * U, a - 4 * U, 5.4 * U, { peso: 700, familia: mono, color: tinta, alinear: 'centro', minimo: 4 });
      }, 9);
    }
  }
  agregar(4.6 * U, (x, y, a) => renglon(x, y, a, 'TITULAR', (datos.titular || 'POR CONFIRMAR').toUpperCase(), tamR, { colorDer: datos.titular ? tinta : alfa(tinta, 0.4) }), 9);
  if (datos.concepto) agregar(4.6 * U, (x, y, a) => renglon(x, y, a, 'CONCEPTO', datos.concepto.toUpperCase(), tamR), 8);
  agregar(4 * U, (x, y, a) => raya(x, y + 1.6 * U, a), 9);
  const iQR = pzas.length;
  agregar(0, null, 10); // el QR, de alto variable
  if (t.menu !== false) agregar(4.6 * U, (x, y, a) => escribir(ctx, t.menuTexto || 'MENÚ DIGITAL: ESCANEA Y TOCA «VER MENÚ»', x, y + 0.6 * U, a, 2.5 * U, { peso: 700, familia: mono, color: acento, alinear: 'centro', minimo: 6 }), 7);
  const destacados = (t.destacados || []).filter((p) => p && p[0]);
  if (destacados.length) {
    agregar(5.4 * U, (x, y, a) => escribir(ctx, (t.tituloDestacados || 'Lo más pedido').toUpperCase(), x, y, a, 3.3 * U, { peso: 700, familia: titulo, color: tinta, alinear: 'centro', espaciado: U * 0.3 }), 5, 'lado');
    destacados.forEach(([nombre, precio], i) => agregar(4.3 * U, (x, y, a) => renglon(x, y, a, nombre.toUpperCase(), String(precio || ''), 2.45 * U, { peso: 500, pesoDer: 700 }), 4 - i * 0.1, 'lado'));
  }
  if (t.cierre) {
    agregar(1.8 * U, (x, y, a) => raya(x, y + 0.6 * U, a, true), 4.5, 'lado');
    agregar(5 * U, (x, y, a) => {
      escribir(ctx, 'TOTAL', x, y + 0.4 * U, a, 2.6 * U, { peso: 800, familia: mono, color: tinta, alinear: 'centro', espaciado: U * 0.3 });
      escribir(ctx, t.cierre.toUpperCase(), x, y + 3.4 * U, a, 3.3 * U, { peso: 700, familia: titulo, color: acento, alinear: 'centro', minimo: 6 });
    }, 4.5, 'lado');
  }
  if (t.pie) {
    agregar(9.5 * U, (x, y, a) => {
      // código de barras decorativo, siempre el mismo para el mismo texto
      const bw = Math.min(a * 0.7, 46 * U), bx = x + (a - bw) / 2, alto = 4.6 * U;
      let semilla = [...t.pie].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) >>> 0, 7);
      ctx.fillStyle = tinta;
      for (let xx = 0; xx < bw;) {
        semilla = (semilla * 1103515245 + 12345) >>> 0;
        const g = (0.25 + (semilla % 4) * 0.22) * U;
        if ((semilla >> 3) % 3) ctx.fillRect(bx + xx, y + 0.8 * U, g, alto);
        xx += g + 0.32 * U;
      }
      escribir(ctx, t.pie.toUpperCase(), x, y + 6.2 * U, a, 2.3 * U, { peso: 600, familia: mono, color: alfa(tinta, 0.8), alinear: 'centro', minimo: 6, espaciado: U * 0.12 });
    }, 2);
  }

  // QR
  const url = op.urlQR;
  const m = url ? matrizQR(url, estado.qr.logo) : null;
  const logoQR = imagenLista(logoDelQR(estado));
  const qrOp = { ...opcionesQR(estado), marco: true, marcoColor: estado.qr.marcoColor || c.primario };
  const dibujarElQR = (x, y, ancho) => {
    if (!m) {
      ctx.save(); ctx.setLineDash([U, U * 0.8]); ctx.lineWidth = U * 0.35; ctx.strokeStyle = alfa(tinta, 0.5);
      rutaRedondeada(ctx, x, y, ancho, ancho, U * 2); ctx.stroke(); ctx.restore();
      escribir(ctx, 'El QR se genera al publicar', x, y + ancho / 2 - 2 * U, ancho, 3 * U, { peso: 700, familia: 'Inter', color: alfa(tinta, 0.7), alinear: 'centro' });
      return;
    }
    const borde = ancho * 0.035;
    dibujarQRConMarco(ctx, x + borde, y + borde, ancho - borde * 2, m, qrOp, logoQR, titulo);
  };

  // Insignia montada sobre el borde superior del papel
  const dibujarInsignia = (cx, cy, r) => {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 2.4 * U; ctx.shadowOffsetY = 0.8 * U;
    ctx.fillStyle = papel; ctx.beginPath(); ctx.arc(cx, cy, r + 1.1 * U, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (insignia) dibujarContenido(ctx, insignia, cx - r, cy - r, r * 2, r * 2);
    else escribir(ctx, datos.negocio || 'Tu negocio', cx - r, cy - 2 * U, r * 2, 4 * U, { peso: 800, familia: titulo, color: tinta, alinear: 'centro' });
  };

  const sep = 0.8 * U;
  const ajustar = (lista, disponible, qrMin, qrMax) => {
    // quita piezas de menor prioridad hasta que el QR llegue a su mínimo
    let vivas = lista.slice();
    const altoFijo = () => vivas.reduce((s, p) => s + p.alto + sep, 0);
    while (disponible - altoFijo() < altoConMarco(qrMin)) {
      const quitables = vivas.filter((p) => p.prioridad < 9);
      if (!quitables.length) break;
      const menor = quitables.reduce((a, p) => (p.prioridad < a.prioridad ? p : a));
      vivas = vivas.filter((p) => p !== menor);
    }
    let anchoQR = Math.min(qrMax, (disponible - altoFijo()) / altoConMarco(1));
    anchoQR = Math.max(anchoQR, qrMin * 0.8);
    return { vivas, anchoQR };
  };

  if (vertical) {
    const cx = w / 2;
    dibujarInsignia(cx, py0 + 1.5 * U, radioIns);
    const x = px + 6 * U, a = pw - 12 * U;
    const yIni = py0 + radioIns + 3.4 * U, yFin = py1 - 3.6 * U;
    const arriba = pzas.slice(0, iQR);
    const lado = pzas.slice(iQR + 1).filter((p) => p.grupo === 'lado');
    let abajo = pzas.slice(iQR + 1).filter((p) => p.grupo !== 'lado');
    const suma = (lista) => lista.reduce((s2, p) => s2 + p.alto + sep, 0);
    const altoLado = suma(lado);
    // fila central: QR a la izquierda y «lo más pedido» a la derecha (o el QR solo, centrado)
    const conLado = lado.length > 0;
    const maxQR = conLado ? a * 0.56 : a * 0.62;
    let anchoQR;
    for (;;) {
      const libre = yFin - yIni - suma(arriba) - suma(abajo);
      anchoQR = Math.min(maxQR, libre / altoConMarco(1));
      if (anchoQR >= a * 0.42 || !abajo.length) break;
      const menor = abajo.reduce((m2, p) => (p.prioridad < m2.prioridad ? p : m2));
      abajo = abajo.filter((p) => p !== menor);
    }
    const altoFila = Math.max(altoConMarco(anchoQR), conLado ? altoLado : 0);
    const total = suma(arriba) + altoFila + sep + suma(abajo) - sep;
    const holgura = Math.max(0, yFin - yIni - total);
    const hueco = holgura / (arriba.length + abajo.length + 2);
    let y = yIni + hueco;
    for (const p of arriba) { p.dibujar(x, y, a); y += p.alto + sep + hueco; }
    if (conLado) {
      const xL = x + anchoQR + 4 * U, aL = a - anchoQR - 4 * U;
      dibujarElQR(x, y + (altoFila - altoConMarco(anchoQR)) / 2, anchoQR);
      // línea punteada vertical entre el QR y la lista
      ctx.save(); ctx.strokeStyle = alfa(tinta, 0.35); ctx.lineWidth = 0.28 * U; ctx.setLineDash([1.1 * U, 0.8 * U]);
      ctx.beginPath(); ctx.moveTo(xL - 2 * U, y + U); ctx.lineTo(xL - 2 * U, y + altoFila - U); ctx.stroke(); ctx.restore();
      let yy = y + (altoFila - altoLado) / 2;
      for (const p of lado) { p.dibujar(xL, yy, aL); yy += p.alto + sep; }
    } else {
      dibujarElQR(cx - anchoQR / 2, y, anchoQR);
    }
    y += altoFila + sep + hueco;
    for (const p of abajo) { p.dibujar(x, y, a); y += p.alto + sep + hueco; }
  } else {
    // Apaisado: insignia y datos a la izquierda, QR a la derecha
    const x = px + 5 * U, aTot = pw - 10 * U;
    const anchoQR = Math.min(aTot * 0.36, (ph - 8 * U) / altoConMarco(1));
    const xQR = px + pw - 5 * U - anchoQR;
    const a = xQR - x - 5 * U;
    const yIni = py0 + 4 * U, yFin = py1 - 4 * U;
    const r = Math.min(radioIns, 7.5 * U);
    const izquierda = pzas.filter((p, i) => i !== iQR && p.prioridad >= 7);
    const altoIzq = 2 * r + 2 * U + izquierda.reduce((s, p) => s + p.alto + sep, 0);
    const esc = Math.min(1, (yFin - yIni) / altoIzq);
    ctx.save();
    const y0 = yIni + Math.max(0, (yFin - yIni - altoIzq * esc) / 2);
    ctx.translate(x, y0); ctx.scale(esc, esc);
    const aa = a / esc;
    dibujarInsignia(aa / 2, r, r);
    let y = 2 * r + 2 * U;
    for (const p of izquierda) { p.dibujar(0, y, aa); y += p.alto + sep; }
    ctx.restore();
    dibujarElQR(xQR, py0 + (ph - altoConMarco(anchoQR)) / 2, anchoQR);
  }

  // Mientras falten los datos bancarios, la pieza dice que es una vista previa
  if (pendiente) {
    ctx.save();
    ctx.translate(w / 2, h * 0.5); ctx.rotate(-0.32);
    const texto = 'VISTA PREVIA · FALTAN DATOS BANCARIOS';
    ctx.font = fuente(800, 4.4 * U, 'Inter');
    const tw = ctx.measureText(texto).width + 6 * U;
    ctx.fillStyle = alfa('#C62828', 0.86);
    rutaRedondeada(ctx, -tw / 2, -4.2 * U, tw, 8.4 * U, 1.2 * U); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(texto, 0, 0.2 * U);
    ctx.restore();
  }
}

// ---------- Dibujo principal ----------

export function dibujarTarjeta(canvas, estado, op = {}) {
  const fmt = FORMATOS[op.formato] || FORMATOS.horizontal;
  const w = op.w ?? fmt.w, h = op.h ?? fmt.h;
  const b = op.sangrado ? SANGRADO : 0;
  canvas.width = w + b * 2;
  canvas.height = h + b * 2;
  const ctx = canvas.getContext('2d');
  const d = estado.diseno;
  const P = plantillaPorId(d.plantilla);
  const U = Math.min(w, h) / 100 * (w / h > 1.25 ? 1.12 : 1);

  ctx.save();
  if (b) {
    // el fondo cubre también el sangrado
    pintarFondo(ctx, w + b * 2, h + b * 2, d);
    ctx.translate(b, b);
  }
  if (P.estandar || P.ticketPlaca) {
    (P.ticketPlaca ? dibujarTicketPlaca : dibujarEstandar)(ctx, w, h, b, estado, op);
    if (op.marcaAgua) pintarMarcaAgua(ctx, w, h, Math.min(w, h) / 100, d.colores.fondo);
    ctx.restore();
    if (b && op.marcasCorte) pintarMarcasCorte(ctx, w, h, b);
    return canvas;
  }
  // Sin esquinas transparentes: WhatsApp las pinta de negro. En pantalla las redondea el CSS.
  if (!b) pintarFondo(ctx, w, h, d);
  if (!P.sinPatron) pintarPatron(ctx, w, h, d, U, P.patronFuerte);
  const caja = pintarMarco(ctx, w, h, d, P, U);
  if (d.patron === 'papel' && !P.sinPatron && P.marco !== 'panel') caja.y += 8 * U, caja.h -= 8 * U;

  const { bloques, alinear } = construirBloques(ctx, estado, P, op, U, caja.colorTexto);
  const conQR = P.qr || d.mostrar?.qr;
  const qr = conQR ? bloqueQR(ctx, estado, op, U, P) : null;
  const apaisado = w / h > 1.25;

  const total = { x0: 0, w, pad: caja.y };
  if (apaisado) distribuirApaisado(ctx, bloques, qr, caja, U, total);
  else distribuirColumna(bloques, qr, caja, U, total, P);

  if (op.marcaAgua) pintarMarcaAgua(ctx, w, h, U, d.colores.texto);
  ctx.restore();
  if (b && op.marcasCorte) pintarMarcasCorte(ctx, w, h, b);
  return canvas;
}

function pintarMarcaAgua(ctx, w, h, U, color) {
  const tam = 2.4 * U;
  ctx.save();
  ctx.globalAlpha = 0.6;
  escribir(ctx, `Hecho con ${CONFIG.marca} · vista de prueba`, w - 62 * U, h - tam - 1.8 * U, 60 * U, tam, { peso: 700, familia: 'Inter', color, alinear: 'der' });
  ctx.restore();
}

function sumaAltos(bloques, a, s, gap) {
  return bloques.reduce((t, bl) => t + bl.alto(a, s), 0) + gap * Math.max(0, bloques.length - 1);
}

function distribuirColumna(bloques, qr, caja, U, total, P) {
  const lista = qr ? (P.qrGrande ? [bloques[0], qr, ...bloques.slice(1)] : [...bloques, qr]) : bloques;
  const gap = 3.4 * U;
  const cabe = (ss) => sumaAltos(lista, caja.w, ss, gap * ss) <= caja.h;
  let s = 1;
  while (s > 0.42 && !cabe(s)) s *= 0.95;
  while (s < 1.75 && cabe(s * 1.04)) s *= 1.04;
  const alto = sumaAltos(lista, caja.w, s, gap * s);
  // Si sobra mucho espacio, abre un poco los espacios (máximo el doble)
  const libre = caja.h - alto;
  const extra = lista.length > 1 ? Math.min(libre * 0.5, gap * s * 1.2 * (lista.length - 1)) / (lista.length - 1) : 0;
  let y = caja.y + (caja.h - (alto + extra * (lista.length - 1))) / 2;
  if (lista[0]?.lleno) y = caja.y;
  for (const bl of lista) {
    bl.dibujar(caja.x, y, caja.w, s, total);
    y += bl.alto(caja.w, s) + gap * s + extra;
  }
}

function distribuirApaisado(ctx, bloques, qr, caja, U, total) {
  const sep = 5 * U;
  let izq, der;
  const encabezado = bloques[0];
  const resto = bloques.slice(1);
  if (qr) {
    izq = bloques;
    der = null;
  } else {
    const numeros = resto.filter((b) => b.tipo === 'cuenta');
    izq = [encabezado, ...resto.filter((b) => !numeros.includes(b))];
    der = numeros.length ? numeros : null;
    if (!der) { izq = bloques; }
  }
  const anchoDer = qr ? Math.min(caja.h, caja.w * 0.36) : caja.w * 0.52;
  const anchoIzq = der || qr ? caja.w - anchoDer - sep : caja.w;
  let s = 1;
  const gap = 3 * U;
  const altoQR = (ss) => (qr ? qr.alto(anchoDer, ss) : 0);
  const cabe = (ss) => !(sumaAltos(izq, anchoIzq, ss, gap * ss) > caja.h || (der && sumaAltos(der, anchoDer, ss, gap * ss) > caja.h) || altoQR(ss) > caja.h);
  while (s > 0.4 && !cabe(s)) s *= 0.95;
  while (s < 1.3 && cabe(s * 1.04)) s *= 1.04;
  const pintar = (lista, x, ancho) => {
    const alto = sumaAltos(lista, ancho, s, gap * s);
    let y = lista[0]?.lleno ? caja.y : caja.y + (caja.h - alto) / 2;
    for (const bl of lista) { bl.dibujar(x, y, ancho, s, total); y += bl.alto(ancho, s) + gap * s; }
  };
  if (izq[0]?.lleno) {
    // la banda ocupa todo el ancho; el resto se reparte debajo
    const banda = izq[0];
    banda.dibujar(caja.x, caja.y, caja.w, s, total);
    const yb = caja.y + banda.alto(caja.w, s) + gap * s * 1.4;
    const sub = { ...caja, y: yb, h: caja.h - (yb - caja.y) };
    const pintarSub = (lista, x, ancho) => {
      const alto = sumaAltos(lista, ancho, s, gap * s);
      let y = sub.y + (sub.h - alto) / 2;
      for (const bl of lista) { bl.dibujar(x, y, ancho, s, total); y += bl.alto(ancho, s) + gap * s; }
    };
    pintarSub(izq.slice(1), caja.x, anchoIzq);
    if (der) pintarSub(der, caja.x + anchoIzq + sep, anchoDer);
    if (qr) { const l = Math.min(anchoDer, sub.h / (1 + PROPORCION_MARCO + 0.07)); qr.dibujar(caja.x + anchoIzq + sep, sub.y + (sub.h - l * (1 + PROPORCION_MARCO + 0.07)) / 2, anchoDer, s, total, l); }
    return;
  }
  pintar(izq, caja.x, anchoIzq);
  if (der) pintar(der, caja.x + anchoIzq + sep, anchoDer);
  if (qr) {
    const factor = estadoMarco(qr);
    const l = Math.min(anchoDer, caja.h / factor);
    qr.dibujar(caja.x + anchoIzq + sep, caja.y + (caja.h - l * factor) / 2, anchoDer, s, total, l);
  }
}

const estadoMarco = (qr) => qr.alto(100, 1) / qr.lado(100, 1);

function pintarMarcasCorte(ctx, w, h, b) {
  ctx.save();
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  const l = b * 0.8;
  for (const [x, y] of [[b, b], [b + w, b], [b, b + h], [b + w, b + h]]) {
    const dx = x === b ? -1 : 1, dy = y === b ? -1 : 1;
    ctx.beginPath(); ctx.moveTo(x, y + dy * 4); ctx.lineTo(x, y + dy * l); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dx * 4, y); ctx.lineTo(x + dx * l, y); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Exportación ----------

export async function exportarPNG(estado, formato, op = {}) {
  await prepararRecursos(estado);
  const canvas = document.createElement('canvas');
  dibujarTarjeta(canvas, estado, { ...op, formato });
  return new Promise((ok) => canvas.toBlob(ok, 'image/png'));
}

export function nombreArchivo(estado, formato) {
  const base = [estado.datos.negocio || estado.datos.titular || 'tarjeta', estado.cuentas?.[0]?.banco]
    .filter(Boolean).join('-');
  return `tarjeta-${limpiar(base)}-${FORMATOS[formato]?.sufijo || formato}.png`;
}

export const limpiar = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'tarjeta';
