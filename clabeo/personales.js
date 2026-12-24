// Tarjetas personales: modelo, estilos, dibujo de las dos caras, vCard y enlaces.
// Lo usan el editor (personal/) y la página pública (p/), así que se ven iguales en los dos lados.
import { CONFIG } from './config.js';
import { textoSobre, alfa, mezclar, contraste } from './plantillas.js';
import { cargarImagen, limpiar, formatearTelefono } from './render.js';
import { soloDigitos } from './bancos.js';
import { matrizQR, dibujarQR } from './qr.js';
import { codificarEstado } from './compartir.js';

export const ANCHO = 1800, ALTO = 1000, SANGRE = 60; // 90 × 50 mm, 20 unidades por mm, 3 mm de sangrado

export const ESTRUCTURAS = [
  { id: 'despacho', nombre: 'Despacho', pista: 'Logo al centro' },
  { id: 'editorial', nombre: 'Editorial', pista: 'Tu nombre en grande' },
  { id: 'retrato', nombre: 'Retrato', pista: 'Con tu foto' },
  { id: 'monograma', nombre: 'Monograma', pista: 'Tus iniciales' },
  { id: 'banda', nombre: 'Banda', pista: 'Franja de color' },
  { id: 'letrero', nombre: 'Letrero', pista: 'Como rótulo' },
];

// fondo y texto: frente · papel y tinta: reverso · acento: detalles y botones
const estilo = (id, nombre, fondo, texto, acento, papel, tinta, fuente, patron) => ({ id, nombre, colores: { fondo, texto, acento, papel, tinta }, fuente, patron });
export const ESTILOS = [
  estilo('grafito', 'Grafito', '#262220', '#F1E8DC', '#F1E8DC', '#F1E8DC', '#231F1D', 'Besley', 'rayas'),
  estilo('clinica', 'Clínica', '#F4FAF9', '#0E3B43', '#0F7C80', '#FFFFFF', '#0E3B43', 'Poppins', 'ondas'),
  estilo('obra', 'Obra', '#F5B800', '#1B1B1B', '#1B1B1B', '#F4F2EC', '#1B1B1B', 'Oswald', 'rejilla'),
  estilo('navaja', 'Navaja', '#141A2E', '#F7F3EA', '#D4202C', '#F7F3EA', '#141A2E', 'Bebas Neue', 'rayas'),
  estilo('notaria', 'Notaría', '#12382F', '#EFE9D8', '#C9D8A8', '#F7F5EC', '#12382F', 'Fraunces', 'ondas'),
  estilo('estudio', 'Estudio', '#F3F0EA', '#17171A', '#E5391B', '#FFFFFF', '#17171A', 'Bricolage Grotesque', 'liso'),
  estilo('marino', 'Marino', '#0D2B55', '#FFFFFF', '#7FC4FF', '#F5F9FF', '#0D2B55', 'Montserrat', 'rejilla'),
  estilo('buganvilia', 'Buganvilia', '#B0175F', '#FFF3F8', '#FFD1E4', '#FFF7FA', '#5A0B32', 'League Spartan', 'ondas'),
  estilo('barro', 'Barro', '#A8432A', '#FFF1E4', '#FFD9A8', '#FFF6EC', '#4A1D12', 'Fraunces', 'rayas'),
  estilo('acero', 'Acero', '#2A2F36', '#EEF1F4', '#9FD356', '#EEF1F4', '#22262C', 'Inter', 'rejilla'),
];
export const PATRONES_P = [['liso', 'Liso'], ['rayas', 'Líneas en las esquinas'], ['ondas', 'Ondas finas'], ['rejilla', 'Cuadrícula']];
export const FUENTES_P = { Besley: 700, Fraunces: 700, 'Bricolage Grotesque': 800, Inter: 700, Poppins: 700, Montserrat: 900, 'League Spartan': 800, Oswald: 700, 'Bebas Neue': 400, 'Dancing Script': 700 };
// Letra para los datos chicos: la del título solo si se lee bien en pequeño
const LETRA_DATOS = { Besley: ['Besley', 400, 700], Fraunces: ['Fraunces', 400, 700], Poppins: ['Poppins', 400, 600], 'Bricolage Grotesque': ['Bricolage Grotesque', 400, 700] };
const letraDatos = (f) => LETRA_DATOS[f] || ['Inter', 400, 600];

export const estiloPorId = (id) => ESTILOS.find((e) => e.id === id) || ESTILOS[0];
export const disenoDeEstilo = (id, estructura = 'despacho') => {
  const e = estiloPorId(id);
  return { estructura, estilo: e.id, colores: { ...e.colores }, fuente: e.fuente, patron: e.patron, logoForma: 'libre', logoTam: 1, imgX: 0, imgY: 0, imgZoom: 1 };
};

export function personalInicial() {
  return {
    v: 1, tipo: 'personal', id: null, slug: '', publicado: false,
    datos: { prefijo: '', nombre: '', puesto: '', empresa: '', frase: '', whatsapp: '', telefono: '', correo: '', sitio: '', direccion: '', cedula: '', instagram: '', facebook: '', tiktok: '', linkedin: '', cobro: '', logo: null },
    diseno: disenoDeEstilo('grafito'),
    qr: { destino: 'pagina' },
  };
}

const HEX = /^#[0-9a-f]{6}$/i;
// Una tarjeta puede venir de un enlace ajeno: solo pasan los campos y valores que conocemos.
export function normalizar(crudo) {
  const b = personalInicial(), e = crudo && typeof crudo === 'object' ? crudo : {};
  const txt = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  b.id = txt(e.id, 40) || null; b.slug = /^[a-z0-9-]{1,60}$/.test(e.slug) ? e.slug : ''; b.publicado = !!e.publicado; if (e.ejemplo) b.ejemplo = true;
  for (const k of Object.keys(b.datos)) if (k !== 'logo') b.datos[k] = txt(e.datos?.[k], 160);
  if (/^data:image\/(png|jpeg|webp);base64,/.test(e.datos?.logo || '')) b.datos.logo = e.datos.logo;
  const d = e.diseno || {};
  b.diseno = disenoDeEstilo(d.estilo, ESTRUCTURAS.some((x) => x.id === d.estructura) ? d.estructura : 'despacho');
  for (const k of Object.keys(b.diseno.colores)) if (HEX.test(d.colores?.[k])) b.diseno.colores[k] = d.colores[k].toUpperCase();
  if (FUENTES_P[d.fuente]) b.diseno.fuente = d.fuente;
  if (PATRONES_P.some(([p]) => p === d.patron)) b.diseno.patron = d.patron;
  if (['libre', 'circulo'].includes(d.logoForma)) b.diseno.logoForma = d.logoForma;
  for (const [k, a, z] of [['logoTam', .6, 1.4], ['imgX', -1, 1], ['imgY', -1, 1], ['imgZoom', 1, 3]]) if (Number.isFinite(d[k])) b.diseno[k] = Math.min(z, Math.max(a, d[k]));
  if (e.qr?.destino === 'contacto') b.qr.destino = 'contacto';
  return b;
}

// ---------- Contacto y enlaces ----------

export const nombreCompleto = (d) => [d.prefijo, d.nombre].map((s) => s.trim()).filter(Boolean).join(' ');
export const iniciales = (d) => ((d.nombre || d.empresa || 'Tu Nombre').trim().split(/\s+/).filter((p) => !/^(de|del|la|las|los|y)$/i.test(p)).slice(0, 2).map((p) => p[0]).join('') || 'TN').toUpperCase();
export const telMX = (t) => { const n = soloDigitos(t); return n.length === 10 ? `+52${n}` : n.length > 10 ? `+${n}` : ''; };
export const urlPersonal = (slug) => `${CONFIG.baseURL}p/?id=${encodeURIComponent(slug)}`;

export function urlSitio(s) {
  const t = s.trim();
  if (!t) return '';
  try { const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : ''; } catch { return ''; }
}
const REDES = {
  instagram: ['Instagram', 'https://www.instagram.com/', 'instagram.com'], facebook: ['Facebook', 'https://www.facebook.com/', 'facebook.com'],
  tiktok: ['TikTok', 'https://www.tiktok.com/@', 'tiktok.com'], linkedin: ['LinkedIn', 'https://www.linkedin.com/in/', 'linkedin.com'],
};
// Acepta "@usuario" o el enlace completo de esa misma red
export function urlRed(red, v) {
  const t = v.trim(), [, base, dominio] = REDES[red];
  if (!t) return '';
  if (/[/.]com|^https?:/i.test(t)) { const u = urlSitio(t); return u && (new URL(u).hostname === dominio || new URL(u).hostname.endsWith(`.${dominio}`)) ? u : ''; }
  const usuario = t.replace(/^@/, '');
  return /^[\w.\-]+$/.test(usuario) ? base + usuario : '';
}
export const redesDe = (d) => Object.keys(REDES).map((k) => ({ id: k, nombre: REDES[k][0], url: urlRed(k, d[k]) })).filter((r) => r.url);
export const slugCobro = (v) => { const t = v.trim(); const s = t.match(/[?&]id=([a-z0-9-]+)/)?.[1] || t; return /^[a-z0-9-]{3,60}$/.test(s) ? s : ''; };

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const doblar = (l) => { // RFC 2426: renglones cortos, sin partir caracteres
  let sal = '', n = 0;
  for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 74) { sal += '\r\n '; n = 1; } sal += c; n += b; }
  return sal;
};
export function vcard(estado, { corta = false, foto = null, url = '' } = {}) {
  const d = estado.datos, partes = d.nombre.trim().split(/\s+/).filter(Boolean);
  // Con tres o más palabras, las dos últimas son los apellidos (uso en México)
  const ap = partes.length > 2 ? partes.splice(-2) : partes.splice(1);
  const l = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(ap.join(' '))};${esc(partes.join(' '))};;${esc(d.prefijo.trim())};`, `FN:${esc(d.nombre.trim() || d.empresa.trim())}`];
  if (d.empresa) l.push(`ORG:${esc(d.empresa.trim())}`);
  if (d.puesto) l.push(`TITLE:${esc(d.puesto.trim())}`);
  const cel = telMX(d.whatsapp), tel = telMX(d.telefono);
  if (cel) l.push(`TEL;TYPE=CELL:${cel}`);
  if (tel && tel !== cel) l.push(`TEL;TYPE=WORK:${tel}`);
  if (d.correo) l.push(`EMAIL:${d.correo.trim()}`);
  const sitio = urlSitio(d.sitio);
  if (sitio) l.push(`URL:${sitio}`);
  if (!corta) {
    if (url) l.push(`URL:${url}`);
    if (d.direccion) l.push(`ADR;TYPE=WORK:;;${esc(d.direccion.trim())};;;;`);
    if (d.cedula) l.push(`NOTE:${esc(`Céd. Prof. ${d.cedula.trim()}`)}`);
    if (foto) l.push(`PHOTO;ENCODING=b;TYPE=JPEG:${foto}`);
  }
  l.push('END:VCARD');
  return l.map(corta ? (x) => x : doblar).join('\r\n') + '\r\n';
}
// Foto para el contacto: JPEG cuadrado y ligero, sin el encabezado data:
export async function fotoVcard(estado) {
  const img = await cargarImagen(estado.datos.logo);
  if (!img) return null;
  const c = document.createElement('canvas'); c.width = c.height = 320;
  const x = c.getContext('2d'), retrato = estado.diseno.estructura === 'retrato';
  x.fillStyle = retrato ? '#FFFFFF' : estado.diseno.colores.fondo; x.fillRect(0, 0, 320, 320);
  const e = retrato ? Math.max(320 / img.width, 320 / img.height) : Math.min(270 / img.width, 270 / img.height);
  x.drawImage(img, (320 - img.width * e) / 2, (320 - img.height * e) * (retrato ? .25 : .5), img.width * e, img.height * e);
  return c.toDataURL('image/jpeg', .86).split(',')[1];
}

export async function enlacePrevio(estado) {
  const limpio = structuredClone(estado); delete limpio.id; delete limpio.publicado;
  for (const k of Object.keys(limpio.datos)) if (!limpio.datos[k]) delete limpio.datos[k];
  return { url: `${CONFIG.baseURL}p/#${await codificarEstado(limpio, { sinLogo: true })}`, sinLogo: !!estado.datos.logo };
}

const utf8 = (s) => String.fromCharCode(...new TextEncoder().encode(s)); // el generador toma un byte por carácter
// Qué guarda el QR. Mientras la página no exista, lleva el contacto completo: sirve desde el primer minuto.
export function contenidoQR(estado, publica) {
  if (publica && estado.qr.destino === 'pagina' && estado.slug) return { tipo: 'pagina', texto: urlPersonal(estado.slug) };
  if (!estado.datos.nombre.trim() || !(telMX(estado.datos.whatsapp) || telMX(estado.datos.telefono) || estado.datos.correo)) return null;
  return { tipo: 'contacto', texto: utf8(vcard(estado, { corta: true })) };
}

// ---------- Dibujo ----------

const fuenteCSS = (f, peso, tam) => `${peso} ${tam}px "${f}", system-ui, sans-serif`;
export async function prepararPersonal(estado) {
  const f = estado.diseno.fuente, [g, a, b] = letraDatos(f);
  await Promise.all([[f, FUENTES_P[f]], [g, a], [g, b]].map(([n, p]) => document.fonts.load(fuenteCSS(n, p, 40), 'Áñ1').catch(() => {})));
  return cargarImagen(estado.datos.logo);
}

function ajustar(ctx, texto, max, tam, familia, peso, min = 20) {
  ctx.font = fuenteCSS(familia, peso, tam);
  while (ctx.measureText(texto).width > max && tam > min) { tam *= .96; ctx.font = fuenteCSS(familia, peso, tam); }
  return tam;
}
// Parte un nombre en dos renglones parejos
function enDos(ctx, texto) {
  const p = texto.split(/\s+/); let mejor = [texto], dif = Infinity;
  for (let i = 1; i < p.length; i++) {
    const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
    if (m < dif) { dif = m; mejor = [a, b]; }
  }
  return mejor;
}
function renglones(ctx, texto, max, tope) {
  const sal = []; let r = '';
  for (const p of texto.split(/\s+/)) {
    if (r && ctx.measureText(`${r} ${p}`).width > max) { sal.push(r); r = p; } else r = r ? `${r} ${p}` : p;
  }
  if (r) sal.push(r);
  if (sal.length > tope) { sal.length = tope; sal[tope - 1] = `${sal[tope - 1].replace(/[\s,.]+$/, '')}…`; }
  return sal;
}

function patron(ctx, tipo, color, op, x0 = -SANGRE, x1 = ANCHO + SANGRE) {
  if (tipo === 'liso') return;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, -SANGRE, x1 - x0, ALTO + SANGRE * 2); ctx.clip();
  ctx.strokeStyle = alfa(color, op); ctx.lineWidth = 2; ctx.beginPath();
  if (tipo === 'rayas') {
    const esquina = () => {
      for (let i = 0; i < 26; i++) {
        const y = 24 + i * 20, w = Math.min((y + 60) / .62 - 60, (760 - 13 * Math.abs(i - 14) ** 1.25 - i * 9) * (y + 60) / 560 + 40);
        ctx.moveTo(-60, y); ctx.lineTo(w, y - (w + 60) * .62);
      }
    };
    esquina(); ctx.stroke(); ctx.translate(ANCHO, ALTO); ctx.rotate(Math.PI); ctx.beginPath(); esquina();
  } else if (tipo === 'ondas') {
    for (let c = -900; c < ALTO + 100; c += 24) for (let x = -SANGRE; x <= ANCHO + SANGRE; x += 40) {
      const y = c + x * .42 + 34 * Math.sin(x / 330 + c / 210);
      x === -SANGRE ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
  } else {
    for (let x = -50; x <= ANCHO + SANGRE; x += 50) { ctx.moveTo(x, -SANGRE); ctx.lineTo(x, ALTO + SANGRE); }
    for (let y = -50; y <= ALTO + SANGRE; y += 50) { ctx.moveTo(-SANGRE, y); ctx.lineTo(ANCHO + SANGRE, y); }
  }
  ctx.stroke(); ctx.restore();
}

function cubrir(ctx, img, x, y, w, h, d) { // imagen que llena el hueco, con encuadre
  const e = Math.max(w / img.width, h / img.height) * d.imgZoom, iw = img.width * e, ih = img.height * e;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(img, x + (w - iw) / 2 * (1 + d.imgX), y + (h - ih) / 2 * (1 + d.imgY), iw, ih); ctx.restore();
}

// Logo dentro de una caja; sin logo, las iniciales en un aro
function logo(ctx, estado, img, cx, cy, w, h, color, ancla = 'm') {
  const { diseno: d, datos } = estado; w *= d.logoTam; h *= d.logoTam;
  if (img && d.logoForma === 'libre') {
    const e = Math.min(w / img.width, h / img.height), iw = img.width * e, ih = img.height * e;
    ctx.drawImage(img, ancla === 'i' ? cx : ancla === 'f' ? cx - iw : cx - iw / 2, cy - ih / 2, iw, ih); return;
  }
  const r = Math.min(w, h) / 2, x = ancla === 'i' ? cx + r : ancla === 'f' ? cx - r : cx;
  ctx.save(); ctx.beginPath(); ctx.arc(x, cy, r, 0, 7);
  if (img) { ctx.clip(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); cubrir(ctx, img, x - r, cy - r, r * 2, r * 2, d); } else {
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = r * .035; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, cy, r * .9, 0, 7); ctx.lineWidth = r * .012; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const t = iniciales(datos); ajustar(ctx, t, r * 1.25, r * .95, d.fuente, FUENTES_P[d.fuente]);
    const m = ctx.measureText(t); ctx.fillText(t, x, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }
  ctx.restore();
}

function frente(ctx, estado, img) {
  const { diseno: d, datos } = estado, c = d.colores, F = d.fuente, P = FUENTES_P[F], [G, g4, g7] = letraDatos(F);
  const nombre = datos.nombre.trim() || 'Tu nombre completo', quien = nombreCompleto({ ...datos, nombre });
  const puesto = datos.puesto.trim(), empresa = datos.empresa.trim(), sub = [puesto, empresa].filter(Boolean).join(' · ');
  const M = 110;
  ctx.fillStyle = c.fondo; ctx.fillRect(-SANGRE, -SANGRE, ANCHO + 2 * SANGRE, ALTO + 2 * SANGRE);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const nombreEnDos = (x, base, ancho, tope) => { // último renglón apoyado en `base`; devuelve el borde de arriba
    ctx.font = fuenteCSS(F, P, 100); const r = enDos(ctx, nombre);
    let t = tope; for (const l of r) t = Math.min(t, ajustar(ctx, l, ancho, tope, F, P, 48));
    ctx.font = fuenteCSS(F, P, t); const alto = t * (F === 'Bebas Neue' ? .92 : 1.02);
    r.forEach((l, i) => ctx.fillText(l, x, base - (r.length - 1 - i) * alto));
    return base - (r.length - 1) * alto - t * .8;
  };
  const chico = (t, x, y, max, tam = 46, peso = g4) => { if (t) { ajustar(ctx, t, max, tam, G, peso); ctx.fillText(t, x, y); } };

  if (d.estructura === 'despacho') {
    patron(ctx, d.patron, c.texto, .2);
    logo(ctx, estado, img, ANCHO / 2, 370, 980, 470, c.acento);
    ctx.fillStyle = c.texto; ctx.textAlign = 'center';
    ajustar(ctx, quien, 1300, 92, F, P); ctx.fillText(quien, ANCHO / 2, 764);
    chico(sub, ANCHO / 2, 842, 1250, 50);
  } else if (d.estructura === 'editorial') {
    patron(ctx, d.patron, c.texto, .13);
    ctx.fillStyle = c.texto; const y = nombreEnDos(M, 740, 1580, 270);
    chico(datos.prefijo.trim(), M + 6, y - 36, 700, 46);
    ctx.fillStyle = c.acento; ctx.fillRect(M, 812, 130, 10);
    ctx.fillStyle = c.texto; chico(sub, M, 892, 1500, 46);
    if (img) logo(ctx, estado, img, ANCHO - M, 190, 420, 190, c.acento, 'f');
  } else if (d.estructura === 'retrato') {
    const x = 1060;
    patron(ctx, d.patron, c.texto, .14, -SANGRE, x);
    if (img) cubrir(ctx, img, x, -SANGRE, ANCHO + SANGRE - x, ALTO + SANGRE * 2, d); else {
      ctx.fillStyle = mezclar(c.fondo, c.texto, .12); ctx.fillRect(x, -SANGRE, ANCHO + SANGRE - x, ALTO + 2 * SANGRE);
      logo(ctx, { ...estado, diseno: { ...d, logoTam: 1 } }, null, (x + ANCHO) / 2, 500, 420, 420, c.texto);
    }
    ctx.fillStyle = c.texto; const y = nombreEnDos(M, 660, 860, 170);
    chico(datos.prefijo.trim(), M + 4, y - 30, 700, 44);
    ctx.fillStyle = c.acento; ctx.fillRect(M, 716, 110, 9);
    ctx.fillStyle = c.texto; chico(puesto, M, 794, 860, 46, g7); chico(empresa, M, 854, 860);
  } else if (d.estructura === 'monograma') {
    patron(ctx, d.patron, c.texto, .13);
    const t = iniciales(datos); ctx.save(); ctx.fillStyle = mezclar(c.fondo, c.acento, contraste(c.fondo, c.acento) < 1.6 ? .5 : .85);
    ctx.font = fuenteCSS(F, P, 1000); const m = ctx.measureText(t), e = 1040 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    const w = (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) * e, k = w > 1150 ? 1150 / w : 1;
    ctx.translate(ANCHO + 70 - w * k + m.actualBoundingBoxLeft * e * k, -90 + m.actualBoundingBoxAscent * e * k); ctx.scale(e * k, e * k); ctx.fillText(t, 0, 0); ctx.restore();
    ctx.fillStyle = c.texto;
    const libre = Math.max(560, ANCHO + 10 - w * k - M); const y = nombreEnDos(M, 740, libre, 150);
    chico(datos.prefijo.trim(), M + 4, y - 28, libre, 44); chico(puesto, M, 826, libre, 44, g7); chico(empresa, M, 886, libre, 42);
  } else if (d.estructura === 'banda') {
    patron(ctx, d.patron, c.texto, .13, 640);
    ctx.fillStyle = c.acento; ctx.fillRect(-SANGRE, -SANGRE, 640 + SANGRE, ALTO + 2 * SANGRE);
    logo(ctx, estado, img, 320, 500, 430, 430, textoSobre(c.acento));
    ctx.fillStyle = c.texto; const y = nombreEnDos(750, 560, 940, 165);
    chico(datos.prefijo.trim(), 754, y - 30, 900, 44);
    chico(puesto, 750, 652, 940, 48, g7); chico(empresa, 750, 716, 940, 44);
  } else {
    patron(ctx, d.patron, c.texto, .12);
    ctx.fillStyle = c.acento; ctx.fillRect(-SANGRE, 760, ANCHO + 2 * SANGRE, 240 + SANGRE);
    ctx.fillStyle = textoSobre(c.acento); chico(sub, M, 896, ANCHO - 2 * M, 58, g7);
    ctx.fillStyle = c.texto; const y = nombreEnDos(M, 670, ANCHO - 2 * M, 330);
    if (img) logo(ctx, estado, img, ANCHO - M, Math.max(110, y - 70), 300, 130, c.acento, 'f');
    chico(datos.prefijo.trim(), M + 4, Math.max(96, y - 36), 700, 46);
  }
}

export const OP_QR = (tinta, papel) => ({ modulos: 'cuadrado', ojos: 'cuadrado', frente: tinta, fondo: papel, logo: false });

function reverso(ctx, estado, qr) {
  const { diseno: d, datos } = estado, c = d.colores, F = d.fuente, P = FUENTES_P[F], [G, g4, g7] = letraDatos(F), M = 110;
  ctx.fillStyle = c.papel; ctx.fillRect(-SANGRE, -SANGRE, ANCHO + 2 * SANGRE, ALTO + 2 * SANGRE);
  patron(ctx, d.patron === 'rayas' ? 'ondas' : d.patron, c.tinta, .1);
  // Panel del QR: curvo o recto, según el frente
  ctx.fillStyle = c.fondo; ctx.beginPath();
  if (['despacho', 'retrato'].includes(d.estructura)) { ctx.moveTo(1860, -60); ctx.lineTo(1860, 1060); ctx.lineTo(1330, 1060); ctx.bezierCurveTo(1180, 760, 1150, 330, 1262, -60); } else ctx.rect(1240, -60, 640, 1120);
  ctx.fill();
  const claro = { tinta: '#1A1A1A', papel: '#FFFFFF' };
  ctx.fillStyle = claro.papel; ctx.beginPath(); ctx.roundRect(1290, 230, 440, 440, 22); ctx.fill();
  const m = qr && matrizQR(qr.texto, false);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  if (m) dibujarQR(ctx, 1296, 236, 428, m, OP_QR(claro.tinta, claro.papel));
  else { ctx.fillStyle = '#6A6E82'; ctx.font = fuenteCSS('Inter', 400, 32); ['Aquí va tu QR:', 'pon tu nombre', 'y tu teléfono'].forEach((t, i) => ctx.fillText(t, 1510, 412 + i * 46)); }
  ctx.fillStyle = c.texto; ctx.font = fuenteCSS(G, g7, 34);
  (qr?.tipo === 'pagina' ? ['Escanéame: contacto,', 'ubicación y más'] : ['Escanéame y guarda', 'mi contacto']).forEach((t, i) => ctx.fillText(t, 1510, 742 + i * 46));

  ctx.textAlign = 'left'; ctx.fillStyle = c.tinta;
  const nombre = datos.nombre.trim() || 'Tu nombre completo', max = 1040;
  if (datos.prefijo.trim()) { ctx.font = fuenteCSS(G, g4, 36); ctx.fillText(datos.prefijo.trim(), M, 150); }
  ajustar(ctx, nombre, max, 84, F, P); ctx.fillText(nombre, M, 232);
  const sub = [datos.puesto, datos.empresa].map((s) => s.trim()).filter(Boolean).join(' · ');
  if (sub) { ajustar(ctx, sub, max, 38, G, g4); ctx.fillText(sub, M, 294); }
  ctx.fillRect(M, 340, 96, 6);
  const filas = [];
  const cel = datos.whatsapp && formatearTelefono(datos.whatsapp), tel = datos.telefono && formatearTelefono(datos.telefono);
  if (cel) filas.push([cel, 42, g7]);
  if (tel && tel !== cel) filas.push([tel, 42, cel ? g4 : g7]);
  if (datos.correo.trim()) filas.push([datos.correo.trim(), 38, g4]);
  const sitio = urlSitio(datos.sitio); if (sitio) filas.push([sitio.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), 38, g4]);
  for (const r of redesDe(datos).slice(0, 1)) filas.push([`${r.nombre}: ${datos[r.id].trim().replace(/\/$/, '').split('/').pop()}`, 38, g4]);
  if (datos.direccion.trim()) { ctx.font = fuenteCSS(G, g4, 36); renglones(ctx, datos.direccion.trim(), 1000, 3).forEach((l) => filas.push([l, 36, g4])); }
  if (datos.cedula.trim()) filas.push([`Céd. Prof. ${datos.cedula.trim()}`, 36, g7]);
  const paso = Math.min(66, 500 / Math.max(1, filas.length));
  filas.forEach(([t, tam, peso], i) => { ajustar(ctx, t, 1030, Math.min(tam, paso * .8), G, peso); ctx.fillText(t, M, 424 + i * paso); });
}

// Dibuja una cara. `sangrado` agrega los 3 mm por lado que pide la imprenta.
export function dibujarCara(canvas, cara, estado, { img = null, qr = null, ancho = 1080, sangrado = false, marca = false } = {}) {
  const extra = sangrado ? SANGRE : 0, k = ancho / (ANCHO + 2 * extra);
  canvas.width = Math.round(ancho); canvas.height = Math.round((ALTO + 2 * extra) * k);
  const ctx = canvas.getContext('2d');
  ctx.save(); ctx.scale(k, k); ctx.translate(extra, extra); ctx.imageSmoothingQuality = 'high';
  if (cara === 'frente') frente(ctx, estado, img); else reverso(ctx, estado, qr);
  if (marca) {
    ctx.fillStyle = alfa(cara === 'frente' ? estado.diseno.colores.texto : estado.diseno.colores.tinta, .55);
    if (cara === 'frente' && estado.diseno.estructura === 'letrero') ctx.fillStyle = alfa(textoSobre(estado.diseno.colores.acento), .6);
    ctx.font = fuenteCSS('Inter', 400, 24); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Hecha en Clabeo', 40, 972);
  }
  ctx.restore();
  return canvas;
}

export const problemasColor = (c) => [
  contraste(c.fondo, c.texto) < 4.5 && 'El texto del frente casi no se distingue del fondo.',
  contraste(c.papel, c.tinta) < 4.5 && 'El texto del reverso casi no se distingue del papel.',
].filter(Boolean);

export function slugPersonal(estado) {
  const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
  return `${limpiar(estado.datos.nombre || estado.datos.empresa || 'tarjeta').slice(0, 28).replace(/-+$/, '')}-${[...crypto.getRandomValues(new Uint8Array(4))].map((n) => letras[n % letras.length]).join('')}`;
}

// ---------- Ejemplos (personas y datos ficticios) ----------

const ej = (slug, estilo, estructura, datos, extra = {}) => {
  const e = personalInicial();
  return { ...e, slug, ejemplo: true, publicado: true, datos: { ...e.datos, ...datos }, diseno: { ...disenoDeEstilo(estilo, estructura), ...extra } };
};
export const EJEMPLOS_P = [
  ej('dra-elena-rios-p4kd', 'clinica', 'banda', { prefijo: 'Dra.', nombre: 'Elena Ríos Cervantes', puesto: 'Pediatra', empresa: 'Consultorio Arándano', whatsapp: '4490000101', correo: 'elena@ejemplo.mx', direccion: 'Av. de Ejemplo 120, Aguascalientes', cedula: '0000000' }),
  ej('arq-tomas-villa-m7sn', 'obra', 'letrero', { prefijo: 'Arq.', nombre: 'Tomás Villa', puesto: 'Obra y remodelación', empresa: 'Villa Taller', whatsapp: '4490000102', correo: 'tomas@ejemplo.mx', sitio: 'ejemplo.mx' }),
  ej('ines-aldama-w3hj', 'estudio', 'editorial', { nombre: 'Inés Aldama', puesto: 'Fotógrafa', empresa: 'bodas y retrato', whatsapp: '4490000103', correo: 'ines@ejemplo.mx' }),
  ej('lic-raul-esparza-n8cv', 'notaria', 'despacho', { prefijo: 'Lic.', nombre: 'Raúl Esparza Durán', puesto: 'Contador público', empresa: 'Esparza y Asociados', whatsapp: '4490000104', telefono: '4490000105', correo: 'raul@ejemplo.mx', direccion: 'Calle Muestra 45, Centro, Aguascalientes', cedula: '0000000' }),
  ej('mariana-lozano-t6xb', 'buganvilia', 'monograma', { nombre: 'Mariana Lozano', puesto: 'Asesora inmobiliaria', empresa: 'Casa y Raíz', whatsapp: '4490000106', correo: 'mariana@ejemplo.mx' }),
  ej('beto-salas-k5rg', 'navaja', 'retrato', { nombre: 'Beto Salas', puesto: 'Barbero', empresa: 'Corte y navaja', whatsapp: '4490000107' }),
];
