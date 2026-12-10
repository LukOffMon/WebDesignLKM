// Motor de render: única fuente de verdad para vista previa, PNG, ejemplos y página pública.

import { plantillaPorId, textoSobre, alfa, mezclar, contraste, FUENTES } from './plantillas.js';
import { formatearCLABE, formatearTarjeta, formatearCuenta, soloDigitos } from './bancos.js';
import { matrizQR, dibujarQRConMarco, dibujarQR, PROPORCION_MARCO } from './qr.js';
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

const pesoDe = (familia) => FUENTES.find((f) => f.id === familia)?.peso ?? 700;

export async function prepararRecursos(estado) {
  const d = estado.diseno;
  const familias = new Set([d.fuenteTitulo, d.fuenteDatos, 'Inter', 'JetBrains Mono', 'Bricolage Grotesque']);
  const cargas = [];
  for (const f of familias) {
    cargas.push(document.fonts.load(`${pesoDe(f)} 40px "${f}"`), document.fonts.load(`400 40px "${f}"`));
    if (f === 'Inter') cargas.push(document.fonts.load('600 40px "Inter"'));
  }
  cargas.push(cargarImagen(estado.datos.logo));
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
    ctx.save();
    const forma = d.logoForma || 'circulo';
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
  const logo = imagenLista(estado.datos.logo);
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

  if (op.marcaAgua) {
    const tam = 2.4 * U;
    ctx.save();
    ctx.globalAlpha = 0.6;
    escribir(ctx, `Hecho con ${CONFIG.marca} · vista de prueba`, w - 62 * U, h - tam - 1.8 * U, 60 * U, tam, { peso: 700, familia: 'Inter', color: d.colores.texto, alinear: 'der' });
    ctx.restore();
  }
  ctx.restore();
  if (b && op.marcasCorte) pintarMarcasCorte(ctx, w, h, b);
  return canvas;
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
