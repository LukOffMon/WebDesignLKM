// Forma de un menú (igual en los dos locales y en el panel):
// [{ id, nombre, nota, items: [{ id, nombre, precio, detalle, agotado, destacado, opciones: [{ titulo, valores }] }] }]

const txt = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const ID = /^[a-z0-9-]{1,48}$/;
const esId = (v) => typeof v === 'string' && ID.test(v);

export const slug = (t) =>
  String(t)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'platillo';

// Las opciones de un platillo (acepta el formato viejo `opcion: {titulo, valores}`).
export const opcionesDe = (it) => it.opciones ?? (it.opcion ? [it.opcion] : []);

// Una opción en texto: "Huitlacoche" o "Sopa: Fideo / Guisado: Mole".
export const textoOpcion = (it, elegidas) => {
  const g = opcionesDe(it);
  if (!g.length) return '';
  if (g.length === 1) return elegidas[0] ?? '';
  return g.map((o, i) => `${o.titulo}: ${elegidas[i] ?? ''}`).join(' / ');
};
export const opcionValida = (it, s) => {
  const g = opcionesDe(it);
  if (!g.length) return !s;
  if (g.length === 1) return g[0].valores.includes(s);
  const partes = String(s || '').split(' / ');
  return partes.length === g.length && partes.every((p, i) => g[i].valores.some((v) => p === `${g[i].titulo}: ${v}`));
};

// Limpia lo que llega del servidor o del panel: nunca se pinta algo con forma rara.
export const limpiarCarta = (cats) => {
  if (!Array.isArray(cats)) return [];
  const usados = new Set();
  return cats
    .slice(0, 30)
    .map((c) => {
      const nombre = txt(c?.nombre, 60);
      if (!nombre) return null;
      let id = esId(c.id) ? c.id : slug(nombre);
      while (usados.has(`c:${id}`)) id = `${id}-x`;
      usados.add(`c:${id}`);
      const items = (Array.isArray(c.items) ? c.items : [])
        .slice(0, 80)
        .map((it) => {
          const n = txt(it?.nombre, 80);
          const precio = Math.round(Number(it?.precio) * 100) / 100;
          if (!n || !(precio >= 0 && precio <= 100000)) return null;
          let iid = esId(it.id) ? it.id : `${id}-${slug(n)}`;
          while (usados.has(iid)) iid = `${iid}-x`;
          usados.add(iid);
          const opciones = opcionesDe(it)
            .slice(0, 4)
            .map((o) => ({ titulo: txt(o?.titulo, 40), valores: (Array.isArray(o?.valores) ? o.valores : []).map((v) => txt(v, 60)).filter(Boolean).slice(0, 30) }))
            .filter((o) => o.titulo && o.valores.length);
          return {
            id: iid,
            nombre: n,
            precio,
            detalle: txt(it.detalle, 140) || undefined,
            agotado: Boolean(it.agotado) || undefined,
            destacado: Boolean(it.destacado) || undefined,
            opciones: opciones.length ? opciones : undefined,
          };
        })
        .filter(Boolean);
      return { id, nombre, nota: txt(c.nota, 140) || undefined, items };
    })
    .filter(Boolean);
};

export const indexar = (cats) => new Map(cats.flatMap((c) => c.items.map((it) => [it.id, it])));
