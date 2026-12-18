import { iniciar } from '../comun/app.js';
import { localConAjustes } from '../comun/negocio.js';
import { cargarPublico } from '../comun/nube.js';
import { limpiarCarta } from '../comun/carta.js';
import { categorias as cartaBase } from './menu.js';

// La carta vive en el panel (ajustes.cenaduria.carta); menu.js es el respaldo si nunca se ha editado.
const armar = (d) => {
  const ajustes = d?.ajustes ?? {};
  const local = localConAjustes('cenaduria', ajustes);
  const editada = limpiarCarta(ajustes.cenaduria?.carta);
  const categorias = editada.length ? editada : limpiarCarta(cartaBase);
  return { local, otro: localConAjustes('cocina', ajustes), categorias };
};

const inicial = armar(await cargarPublico());

iniciar({
  id: 'cenaduria',
  prefijo: 'lc-',
  ...inicial,
  ticket: { subtitulo: 'Cenaduria - El Buen Sabor', prefijo: 'LC' },
  ruletaExcluye: ['extras', 'bebidas'],
  compartirTexto: 'Checa el menú de la cenaduría Las Cazuelas y pide por WhatsApp:',
  textoMenu: (est) => (est.abierto ? 'Cenaduría abierta: haz tu pedido.' : 'Si pides ahora, programa la hora a la que lo quieres.'),
  recargar: async () => armar(await cargarPublico(5000)),
});
