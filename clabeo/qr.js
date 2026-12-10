// QR personalizado: geometría única para canvas y SVG, más verificación de lectura.
// Usa los globales `qrcode` (qrcode-generator) y `jsQR`, cargados desde vendor/.

import { contraste, luminancia, mezclar, textoSobre } from './plantillas.js';

const ZONA = 4; // zona silenciosa en módulos

export function matrizQR(texto, conLogo = true) {
  const nivel = conLogo ? 'H' : 'M';
  try {
    const qr = globalThis.qrcode(0, nivel);
    qr.addData(texto, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    return { n, version: (n - 17) / 4, oscuro: (f, c) => qr.isDark(f, c) };
  } catch {
    return null;
  }
}

const esOjo = (f, c, n) => (f < 7 && c < 7) || (f < 7 && c >= n - 7) || (f >= n - 7 && c < 7);

// Fracción del ancho del QR (sin zona silenciosa) que ocupa el logo.
export const fraccionLogo = (op) => (op.logo ? Math.min(0.22, op.logoTam ?? 0.22) : 0);

// Devuelve figuras en unidades de módulo (incluida la zona silenciosa).
export function figurasQR(m, op) {
  const { n } = m;
  const total = n + ZONA * 2;
  const figuras = [];
  const hueco = fraccionLogo(op) * n;
  const h0 = (n - hueco) / 2 - 0.5;
  const h1 = (n + hueco) / 2 + 0.5;
  for (let f = 0; f < n; f++) {
    for (let c = 0; c < n; c++) {
      if (!m.oscuro(f, c) || esOjo(f, c, n)) continue;
      if (hueco && f > h0 && f < h1 - 1 && c > h0 && c < h1 - 1) continue;
      const x = c + ZONA, y = f + ZONA;
      if (op.modulos === 'puntos') figuras.push({ t: 'circulo', x: x + 0.5, y: y + 0.5, r: 0.44 });
      else if (op.modulos === 'redondeado') figuras.push({ t: 'rect', x: x + 0.04, y: y + 0.04, w: 0.92, h: 0.92, r: [0.36, 0.36, 0.36, 0.36] });
      else figuras.push({ t: 'rect', x, y, w: 1.02, h: 1.02, r: [0, 0, 0, 0] });
    }
  }
  for (const [f, c] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    const x = c + ZONA, y = f + ZONA;
    const radios = radiosOjo(op.ojos, f, c, n);
    figuras.push({ t: 'anillo', x, y, w: 7, h: 7, r: radios.fuera, grosor: 1 });
    figuras.push({ t: 'rect', x: x + 2, y: y + 2, w: 3, h: 3, r: radios.dentro });
  }
  return { total, figuras };
}

function radiosOjo(estilo, f, c, n) {
  if (estilo === 'redondeado') return { fuera: [2.2, 2.2, 2.2, 2.2], dentro: [1, 1, 1, 1] };
  if (estilo === 'hoja') {
    // La esquina que apunta al centro del QR queda recta.
    const derecha = c > n / 2, abajo = f > n / 2;
    const base = [3, 3, 3, 3], basedentro = [1.4, 1.4, 1.4, 1.4];
    const idx = abajo ? (derecha ? 0 : 1) : (derecha ? 3 : 2); // [si, sd, id, ii]
    base[idx] = 0; basedentro[idx] = 0;
    return { fuera: base, dentro: basedentro };
  }
  return { fuera: [0, 0, 0, 0], dentro: [0, 0, 0, 0] };
}

function trazarRect(ctx, x, y, w, h, r) {
  const [a, b, c, d] = r.map((v) => Math.min(v, w / 2, h / 2));
  ctx.moveTo(x + a, y);
  ctx.lineTo(x + w - b, y); b ? ctx.arcTo(x + w, y, x + w, y + b, b) : ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - c); c ? ctx.arcTo(x + w, y + h, x + w - c, y + h, c) : ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + d, y + h); d ? ctx.arcTo(x, y + h, x, y + h - d, d) : ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + a); a ? ctx.arcTo(x, y, x + a, y, a) : ctx.lineTo(x, y);
  ctx.closePath();
}

function rectSVG(x, y, w, h, r) {
  const [a, b, c, d] = r.map((v) => Math.min(v, w / 2, h / 2));
  const f = (v) => +v.toFixed(3);
  return `M${f(x + a)} ${f(y)}H${f(x + w - b)}${b ? `A${b} ${b} 0 0 1 ${f(x + w)} ${f(y + b)}` : ''}` +
    `V${f(y + h - c)}${c ? `A${c} ${c} 0 0 1 ${f(x + w - c)} ${f(y + h)}` : ''}` +
    `H${f(x + d)}${d ? `A${d} ${d} 0 0 1 ${f(x)} ${f(y + h - d)}` : ''}` +
    `V${f(y + a)}${a ? `A${a} ${a} 0 0 1 ${f(x + a)} ${f(y)}` : ''}Z`;
}

const escalarRadios = (r, k) => r.map((v) => v * k);

// Dibuja el QR (con zona silenciosa) en un cuadrado de lado `lado`.
export function dibujarQR(ctx, x, y, lado, m, op, logo) {
  const { total, figuras } = figurasQR(m, op);
  const u = lado / total;
  ctx.save();
  ctx.fillStyle = op.fondo;
  ctx.fillRect(x, y, lado, lado);
  ctx.fillStyle = op.frente;
  ctx.beginPath();
  for (const g of figuras) {
    if (g.t === 'circulo') { ctx.moveTo(x + (g.x + g.r) * u, y + g.y * u); ctx.arc(x + g.x * u, y + g.y * u, g.r * u, 0, Math.PI * 2); }
    else if (g.t === 'rect') trazarRect(ctx, x + g.x * u, y + g.y * u, g.w * u, g.h * u, escalarRadios(g.r, u));
  }
  ctx.fill();
  for (const g of figuras.filter((f) => f.t === 'anillo')) {
    ctx.beginPath();
    trazarRect(ctx, x + g.x * u, y + g.y * u, g.w * u, g.h * u, escalarRadios(g.r, u));
    const gi = g.grosor;
    const rIn = g.r.map((v) => Math.max(0, v - gi));
    // agujero en sentido inverso: se dibuja como trazo aparte con evenodd
    trazarRect(ctx, x + (g.x + gi) * u, y + (g.y + gi) * u, (g.w - 2 * gi) * u, (g.h - 2 * gi) * u, escalarRadios(rIn, u));
    ctx.fill('evenodd');
  }
  if (logo && op.logo) {
    const fr = fraccionLogo(op) * (m.n / total);
    const ll = lado * fr;
    const lx = x + (lado - ll) / 2, ly = y + (lado - ll) / 2;
    ctx.fillStyle = op.fondo;
    ctx.beginPath(); trazarRect(ctx, lx - u * 0.6, ly - u * 0.6, ll + u * 1.2, ll + u * 1.2, [u * 1.2, u * 1.2, u * 1.2, u * 1.2]); ctx.fill();
    ctx.save();
    ctx.beginPath(); trazarRect(ctx, lx, ly, ll, ll, [ll * 0.22, ll * 0.22, ll * 0.22, ll * 0.22]); ctx.clip();
    ctx.drawImage(logo, lx, ly, ll, ll);
    ctx.restore();
  }
  ctx.restore();
}

// Alto total del QR con marco de texto (proporción respecto al lado).
export const PROPORCION_MARCO = 0.2;

// Alto que ocupa un QR con marco cuyo ancho total (borde incluido) es `ancho`.
export const altoConMarco = (ancho) => { const borde = ancho * 0.035; const lado = ancho - borde * 2; return borde + lado * (1 + PROPORCION_MARCO); };

export function dibujarQRConMarco(ctx, x, y, lado, m, op, logo, fuente = 'Bricolage Grotesque') {
  if (!op.marco) { dibujarQR(ctx, x, y, lado, m, op, logo); return lado; }
  const banda = lado * PROPORCION_MARCO;
  const borde = lado * 0.035;
  const alto = lado + banda;
  const colorMarco = op.marcoColor || op.frente;
  ctx.save();
  ctx.fillStyle = colorMarco;
  ctx.beginPath(); trazarRect(ctx, x - borde, y - borde, lado + borde * 2, alto + borde, Array(4).fill(lado * 0.07)); ctx.fill();
  dibujarQR(ctx, x, y, lado, m, op, logo);
  ctx.fillStyle = op.marcoColor ? textoSobre(colorMarco) : op.fondo;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let tam = banda * 0.42;
  ctx.font = `800 ${tam}px "${fuente}", system-ui, sans-serif`;
  while (ctx.measureText(op.textoMarco).width > lado * 0.92 && tam > 8) { tam *= 0.94; ctx.font = `800 ${tam}px "${fuente}", system-ui, sans-serif`; }
  ctx.fillText(op.textoMarco || '', x + lado / 2, y + lado + banda / 2 - borde * 0.2);
  ctx.restore();
  return alto;
}

export function svgQR(m, op, logoURL, fuente = 'Bricolage Grotesque') {
  const { total, figuras } = figurasQR(m, op);
  const banda = op.marco ? total * PROPORCION_MARCO : 0;
  const borde = op.marco ? total * 0.035 : 0;
  const ancho = total + borde * 2;
  const alto = total + banda + borde * 2;
  const desp = (v) => +(v + borde).toFixed(3);
  let d = '';
  for (const g of figuras) {
    if (g.t === 'circulo') d += `M${desp(g.x - g.r)} ${desp(g.y)}a${g.r} ${g.r} 0 1 0 ${g.r * 2} 0a${g.r} ${g.r} 0 1 0 ${-g.r * 2} 0Z`;
    else if (g.t === 'rect') d += rectSVG(g.x + borde, g.y + borde, g.w, g.h, g.r);
    else {
      const rIn = g.r.map((v) => Math.max(0, v - g.grosor));
      d += rectSVG(g.x + borde, g.y + borde, g.w, g.h, g.r) + rectSVG(g.x + borde + g.grosor, g.y + borde + g.grosor, g.w - 2 * g.grosor, g.h - 2 * g.grosor, rIn);
    }
  }
  let extra = '';
  if (op.logo && logoURL) {
    const ll = fraccionLogo(op) * m.n;
    const lx = borde + (total - ll) / 2;
    extra += `<rect x="${lx - 0.6}" y="${lx - 0.6}" width="${ll + 1.2}" height="${ll + 1.2}" rx="1.2" fill="${op.fondo}"/>` +
      `<clipPath id="l"><rect x="${lx}" y="${lx}" width="${ll}" height="${ll}" rx="${ll * 0.22}"/></clipPath>` +
      `<image href="${logoURL}" x="${lx}" y="${lx}" width="${ll}" height="${ll}" clip-path="url(#l)" preserveAspectRatio="xMidYMid slice"/>`;
  }
  const colorMarco = op.marcoColor || op.frente;
  const marco = op.marco
    ? `<rect width="${ancho}" height="${alto}" rx="${total * 0.07}" fill="${colorMarco}"/>` +
      `<text x="${ancho / 2}" y="${borde + total + banda / 2}" fill="${op.marcoColor ? textoSobre(colorMarco) : op.fondo}" font-family="${fuente}, system-ui, sans-serif" font-weight="800" font-size="${banda * 0.42}" text-anchor="middle" dominant-baseline="middle">${escaparXML(op.textoMarco || '')}</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" width="1024" height="${Math.round(1024 * alto / ancho)}">` +
    marco + `<rect x="${borde}" y="${borde}" width="${total}" height="${total}" fill="${op.fondo}"/>` +
    `<path fill="${op.frente}" fill-rule="evenodd" d="${d}"/>` + extra + '</svg>';
}

const escaparXML = (s) => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

// ---------- Legibilidad ----------

export function problemasQR(op) {
  const avisos = [];
  if (luminancia(op.frente) > luminancia(op.fondo)) avisos.push('Los módulos son más claros que el fondo: muchos lectores no lo leen.');
  if (contraste(op.frente, op.fondo) < 4.5) avisos.push('Falta contraste entre los módulos y el fondo.');
  return avisos;
}

export function hacerLegible(op) {
  let frente = op.frente;
  let paso = 0;
  while (contraste(frente, '#FFFFFF') < 7 && paso++ < 20) frente = mezclar(frente, '#000000', 0.18);
  return { ...op, frente, fondo: '#FFFFFF', logoTam: 0.16 };
}

// Lee el QR desde un canvas y compara con la URL esperada.
export function leerQR(canvas, esperado) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const res = globalThis.jsQR?.(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
  const leido = res?.data ?? null;
  return { ok: leido !== null && (esperado == null || leido === esperado), leido };
}

// Renderiza el QR solo (para verificar y exportar PNG).
export function canvasQR(m, op, logo, lado = 1024, fuente) {
  const c = document.createElement('canvas');
  const banda = op.marco ? lado * PROPORCION_MARCO : 0;
  const borde = op.marco ? lado * 0.035 : 0;
  c.width = Math.round(lado + borde * 2);
  c.height = Math.round(lado + banda + borde); // el marco empieza en y = 0 y la franja del texto lo cierra abajo
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (op.marco) dibujarQRConMarco(ctx, borde, borde, lado, m, op, logo, fuente);
  else dibujarQR(ctx, 0, 0, lado, m, op, logo);
  return c;
}
