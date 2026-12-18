import { nube } from './negocio.js';

// Cliente mínimo de las funciones de supabase/*.sql (sin librerías).
export const hayServidor = () => Boolean(nube.url && nube.llave);

export class ErrorNube extends Error {}

export const rpc = async (fn, cuerpo = {}, { timeout = 8000 } = {}) => {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(`${nube.url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: nube.llave, 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
      signal: ctl.signal,
      cache: 'no-store',
    });
    if (!r.ok) {
      let msg = `${r.status}`;
      try {
        msg = (await r.json()).message || msg;
      } catch {
        /* sin cuerpo */
      }
      throw new ErrorNube(msg);
    }
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  } finally {
    clearTimeout(t);
  }
};

// Datos públicos (ajustes de los dos locales y menú de hoy/mañana). Se guarda la última
// copia en el teléfono para que el sitio funcione aunque falle la señal.
const CLAVE = 'lc-publico';
export const datosGuardados = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) || 'null');
  } catch {
    return null;
  }
};
export const cargarPublico = async (timeout = 3500) => {
  if (!hayServidor()) return datosGuardados();
  try {
    const d = await rpc('lc_publico', {}, { timeout });
    try {
      localStorage.setItem(CLAVE, JSON.stringify(d));
    } catch {
      /* sin espacio */
    }
    return d;
  } catch {
    return datosGuardados();
  }
};

// ---------- pedido en grupo ----------
export const nuevoCodigo = () => {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((b) => abc[b % abc.length]).join('');
};
export const nuevoToken = () =>
  crypto.randomUUID?.() ??
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
export const codigoValido = (c) => /^[a-z0-9]{8}$/.test(c || '');

// Solo se mandan id, opción, nota y cantidad: el precio siempre sale del menú.
export const guardarMias = (g, lineas, listo = false) =>
  rpc('lc_grupo_guardar', { p_grupo: g.codigo, p_token: g.token, p_nombre: g.nombre, p_lineas: lineas.map((l) => [l.id, l.opcion, l.nota, l.qty]), p_listo: listo });
export const leerGrupo = (g) => rpc('lc_grupo_leer', { p_grupo: g.codigo, p_token: g.token });
export const salirGrupo = (g) => rpc('lc_salir', { p_grupo: g.codigo, p_token: g.token });
export const marcarEnviado = (g, folio) => rpc('lc_grupo_enviar', { p_grupo: g.codigo, p_token: g.token, p_folio: folio });
