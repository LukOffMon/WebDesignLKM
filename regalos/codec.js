// Empaca las 100 respuestas en uno o varios QR y las vuelve a armar.
//
// Un QR guarda unos 3 KB como máximo y cien respuestas pesan mucho más. Por eso:
//   texto → deflate con diccionario en español → partes → dígitos → QR (modo numérico).
// Cada parte es un enlace a la página lectora con los datos después de «#»; esa sección
// del enlace nunca se envía al servidor, así que nadie más la recibe.

import { deflateSync, inflateSync, strToU8, strFromU8 } from './vendor/fflate.js';

// NO CAMBIAR: los QR ya entregados dependen de este texto exacto.
const DICCIONARIO = strToU8(' cuando era niña vivíamos en una casa muy bonita con mis hermanos y mis abuelos porque no teníamos dinero pero éramos felices tu abuela me decía que tu abuelo siempre trabajaba mucho para que no nos faltara nada recuerdo que en Navidad nos juntábamos todos la familia hacía de comer me gustaba me hubiera gustado me hizo sentir me enseñó que lo más importante es el amor de mi vida cuando naciste cuando llegaste tú sentí mucho miedo y mucha alegría al mismo tiempo estoy muy orgullosa de ti te quiero mucho te amo con todo mi corazón gracias a Dios nunca se lo dije a nadie todavía me duele pero aprendí que hay que seguir adelante quiero que seas feliz y que sepas que siempre voy a estar contigo hijo hija mi mamá mi papá . No sé . Yo creo que . Me acuerdo que . Sí, ');
const SEP = '\u001e', PERSONA = '\u0001';
const GRUPO = 22, DIG = 53; // 22 bytes caben exactos en 53 dígitos
const digitos = (bytes) => Math.ceil(bytes * 8 * Math.LOG10E * Math.LN2);
export const BYTES_POR_QR = 1144; // 52 grupos: QR versión 25, todavía fácil de leer

function crc32(d) {
  let c = ~0;
  for (const b of d) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
}
const hex = (x) => x.toString(16).padStart(8, '0');

function aDigitos(d) {
  let s = '';
  for (let i = 0; i < d.length; i += GRUPO) {
    const g = d.subarray(i, i + GRUPO); let x = 0n;
    for (const b of g) x = (x << 8n) | BigInt(b);
    s += x.toString().padStart(g.length === GRUPO ? DIG : digitos(g.length), '0');
  }
  return s;
}
function aBytes(s) {
  const sal = [];
  for (let i = 0; i < s.length; i += DIG) {
    const g = s.slice(i, i + DIG); let n = GRUPO;
    if (g.length < DIG) { n = 1; while (n < GRUPO && digitos(n) !== g.length) n++; if (n === GRUPO) throw new Error('parte incompleta'); }
    let x = BigInt(g); const b = new Uint8Array(n);
    for (let k = n - 1; k >= 0; k--) { b[k] = Number(x & 255n); x >>= 8n; }
    if (x) throw new Error('parte dañada');
    sal.push(...b);
  }
  return new Uint8Array(sal);
}

// respuestas: arreglo de { t: texto, p: contar en persona }
// familia: '1' = mama/, '2' = papa/ (así ningún lector muestra respuestas con las preguntas del otro)
export function empacar({ respuestas, fecha, familia = '1' }) {
  const limpio = (t) => (t || '').replace(/[\u0001\u001e]/g, '').trim();
  const texto = ['1', fecha, ...respuestas.map((r) => (r?.p ? PERSONA : '') + limpio(r?.t))].join(SEP);
  const plano = strToU8(texto), id = hex(crc32(plano));
  const datos = deflateSync(plano, { level: 9, mem: 9, dictionary: DICCIONARIO });
  const total = Math.max(1, Math.ceil(datos.length / BYTES_POR_QR));
  return { id, total, partes: Array.from({ length: total }, (_, i) => `${familia}.${id}.${i + 1}.${total}.${aDigitos(datos.subarray(i * BYTES_POR_QR, (i + 1) * BYTES_POR_QR))}`) };
}

// Lee «familia.id.parte.total.dígitos» de un enlace o texto; null si no es de estos regalos.
export function leerParte(texto) {
  const m = /(?:^|#)([12])\.([0-9a-f]{8})\.(\d{1,3})\.(\d{1,3})\.(\d+)$/.exec(String(texto).trim());
  if (!m) return null;
  const parte = +m[3], total = +m[4];
  if (parte < 1 || parte > total) return null;
  return { familia: m[1], id: m[2], parte, total, digitos: m[5] };
}

// partes: arreglo de cadenas de dígitos, en orden y completo.
export function desempacar(id, partes) {
  const trozos = partes.map(aBytes), datos = new Uint8Array(trozos.reduce((a, t) => a + t.length, 0));
  let i = 0; for (const t of trozos) { datos.set(t, i); i += t.length; }
  const plano = inflateSync(datos, { dictionary: DICCIONARIO });
  if (hex(crc32(plano)) !== id) throw new Error('los datos no coinciden');
  const [, fecha, ...r] = strFromU8(plano).split(SEP);
  return { id, fecha, respuestas: r.map((t) => (t[0] === PERSONA ? { t: t.slice(1), p: true } : { t, p: false })) };
}
