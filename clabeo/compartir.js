// Slugs, enlaces públicos y enlace de vista previa comprimido en el #hash.
import { CONFIG } from './config.js';
import { limpiar } from './render.js';
import { matrizQR } from './qr.js';

const BASE32 = 'abcdefghjkmnpqrstuvwxyz23456789';
const LIMITE_HASH = 6 * 1024;
const VERSION_QR_MAXIMA = 12; // más denso que esto ya no se lee bien impreso

export function generarSlug(estado) {
  const base = limpiar(estado.datos.negocio || estado.datos.titular || 'tarjeta').slice(0, 28).replace(/-+$/, '');
  const azar = crypto.getRandomValues(new Uint8Array(4));
  return `${base}-${[...azar].map((n) => BASE32[n % BASE32.length]).join('')}`;
}

export const urlPublica = (slug) => `${CONFIG.baseURL}t/?id=${encodeURIComponent(slug)}`;

const deBase64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function transformar(bytes, flujo) {
  const res = new Response(new Blob([bytes]).stream().pipeThrough(flujo));
  return new Uint8Array(await res.arrayBuffer());
}

function aBase64url(bytes) {
  // se arma por partes: String.fromCharCode(...x) falla con arreglos grandes
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function codificarEstado(estado, { sinLogo = false } = {}) {
  const copia = structuredClone(estado);
  if (sinLogo) copia.datos.logo = null;
  delete copia.publicado;
  const json = new TextEncoder().encode(JSON.stringify(copia));
  const comprimido = await transformar(json, new CompressionStream('deflate-raw'));
  return aBase64url(comprimido);
}

export async function decodificarEstado(hash) {
  const bytes = deBase64url(hash.replace(/^#/, ''));
  const json = await transformar(bytes, new DecompressionStream('deflate-raw'));
  return JSON.parse(new TextDecoder().decode(json));
}

// Enlace de vista previa: con logo si cabe en 6 KB; si no, sin logo.
export async function enlaceVistaPrevia(estado) {
  let hash = await codificarEstado(estado);
  let sinLogo = false;
  if (hash.length > LIMITE_HASH && estado.datos.logo) { hash = await codificarEstado(estado, { sinLogo: true }); sinLogo = true; }
  return { url: `${CONFIG.baseURL}t/#${hash}`, sinLogo, largo: hash.length };
}

// A dónde apunta el QR: al enlace público (publicado o modo distribuidor)
// o a la vista previa si cabe en un QR razonable; si no, null.
export async function urlParaQR(estado, modoDistribuidor) {
  if (!estado.slug) return null;
  if (estado.publicado || modoDistribuidor) return urlPublica(estado.slug);
  const hash = await codificarEstado(estado, { sinLogo: true });
  const url = `${CONFIG.baseURL}t/#${hash}`;
  const m = matrizQR(url, estado.qr.logo);
  return m && m.version <= VERSION_QR_MAXIMA ? url : null;
}
