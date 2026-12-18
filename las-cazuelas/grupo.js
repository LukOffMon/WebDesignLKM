import { grupoEnVivo } from './config.js';

// Cliente mínimo de las funciones de supabase/grupo.sql (sin librerías).
export const hayServidor = () => Boolean(grupoEnVivo.url && grupoEnVivo.llave);

const rpc = async (fn, cuerpo) => {
  const r = await fetch(`${grupoEnVivo.url.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: grupoEnVivo.llave, 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  if (!r.ok) throw new Error(`${fn}: ${r.status}`);
  return r.status === 204 ? null : r.json();
};

export const nuevoCodigo = () => {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return [...bytes].map((b) => abc[b % abc.length]).join('');
};
export const nuevoToken = () =>
  crypto.randomUUID?.() ??
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
export const codigoValido = (c) => /^[a-z0-9]{8}$/.test(c || '');

// Solo se mandan id, opción, nota y cantidad: el precio siempre sale de menu.js.
export const guardarMias = (g, lineas) =>
  rpc('lc_guardar', { p_grupo: g.codigo, p_token: g.token, p_nombre: g.nombre, p_lineas: lineas.map((l) => [l.id, l.opcion, l.nota, l.qty]) });
export const leerGrupo = (g) => rpc('lc_leer', { p_grupo: g.codigo, p_token: g.token });
export const salirGrupo = (g) => rpc('lc_salir', { p_grupo: g.codigo, p_token: g.token });
