import { iniciar, $, h } from '../comun/app.js';
import { negocio, localConAjustes } from '../comun/negocio.js';
import { cargarPublico } from '../comun/nube.js';
import { limpiarCarta } from '../comun/carta.js';
import { EJEMPLO } from './ejemplo.js';

// El menú cambia cada día: lo publica el dueño desde el panel (admin/) y llega de Supabase.
// Forma del menú del día: { nota, corrida: { activa, precio, incluye, agotado }, categorias: [...] }
// Lo fijo (aguas, refrescos, tortillas...) está en ajustes.cocina.fijos y sale todos los días.
const demo = new URLSearchParams(location.search).has('ejemplo');

export const construirCarta = (menu, fijos) => {
  const delDia = limpiarCarta(menu?.categorias);
  const disponibles = (id) => delDia.find((c) => c.id === id)?.items.filter((i) => !i.agotado).map((i) => i.nombre) ?? [];
  const corrida = [];
  const c = menu?.corrida;
  if (c?.activa && Number(c.precio) > 0) {
    corrida.push({
      id: 'corrida',
      nombre: 'Comida corrida',
      nota: c.incluye || undefined,
      items: [
        {
          id: 'corrida',
          nombre: 'Comida corrida del día',
          precio: Number(c.precio),
          detalle: c.incluye || undefined,
          destacado: true,
          agotado: Boolean(c.agotado),
          opciones: [
            { titulo: 'Sopa', valores: disponibles('sopas') },
            { titulo: 'Guisado', valores: disponibles('guisados') },
          ].filter((o) => o.valores.length),
        },
      ],
    });
  }
  return limpiarCarta([...corrida, ...delDia, ...(fijos ?? [])]);
};

const fechaLarga = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  return t[0].toUpperCase() + t.slice(1);
};

const armar = (d) => {
  const datos = demo ? EJEMPLO : d;
  const ajustes = datos?.ajustes ?? {};
  const local = localConAjustes('cocina', ajustes);
  const categorias = construirCarta(datos?.menu, ajustes.cocina?.fijos);
  return { local, otro: localConAjustes('cenaduria', ajustes), categorias, datos };
};

// Lo que no es la lista de platillos: fecha, nota del día, «aún no se publica» y «mañana habrá».
const pintarExtras = ({ datos }) => {
  const hoy = datos?.hoy ?? new Intl.DateTimeFormat('en-CA', { timeZone: negocio.zonaHoraria }).format(new Date());
  $('#menu-fecha').textContent = fechaLarga(hoy);
  const nota = $('#menu-nota');
  nota.textContent = datos?.menu?.nota ?? '';
  nota.hidden = !datos?.menu?.nota;
  const hayDelDia = Boolean(datos?.menu && (datos.menu.corrida?.activa || limpiarCarta(datos.menu.categorias).some((c) => c.items.length)));
  $('#sin-menu').hidden = hayDelDia;
  $('#ruleta').hidden = !hayDelDia;
  const m = datos?.manana;
  const manana = m ? construirCarta(m, []).flatMap((c) => (c.id === 'corrida' ? [`Comida corrida ${'$'}${c.items[0].precio}`] : c.items.map((i) => i.nombre))) : [];
  $('#manana').hidden = !manana.length;
  $('#manana-lista').replaceChildren(...manana.slice(0, 14).map((t) => h('li', {}, t)));
};

const inicial = armar(await cargarPublico());
$('#preguntar-hoy').href = `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent('Hola, ¿qué hay hoy en la cocina económica?')}`;
if (demo) {
  $('#ejemplo').hidden = false;
  $('#preview')?.remove();
}
pintarExtras(inicial);

iniciar({
  id: 'cocina',
  prefijo: 'lco-',
  ...inicial,
  demo,
  picado: ['#f6c453', '#1f5fa8', '#ffffff', '#2f8a55', '#ec8a2f', '#3f86d1', '#d6336c'],
  ticket: { subtitulo: 'Cocina Economica', prefijo: 'CE' },
  ruletaExcluye: ['corrida', 'bebidas', 'aguas', 'extras', 'tortillas'],
  compartirTexto: 'Checa qué hay hoy en la cocina económica de Las Cazuelas y pide por WhatsApp:',
  textoMenu: (est) =>
    est.abierto ? 'Cocina abierta: pide lo de hoy antes de que se acabe.' : 'Si pides ahora, programa la hora a la que lo quieres.',
  recargar: async () => {
    if (demo) return null;
    const r = armar(await cargarPublico(5000));
    pintarExtras(r);
    return r;
  },
});
