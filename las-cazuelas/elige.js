import { localConAjustes } from './comun/negocio.js';
import { estadoDe, cuandoAbre, formatoHora, formatoFalta, textoDias, ahoraLocal } from './comun/horario.js';
import { cargarPublico, datosGuardados } from './comun/nube.js';
import { limpiarCarta } from './comun/carta.js';

// Papel picado
const COLORES = ['#f6c453', '#d6336c', '#1a9c9c', '#ec8a2f', '#1f5fa8', '#2f8a55', '#b3261e'];
document.querySelectorAll('[data-picado]').forEach((cont) => {
  for (let i = 0; i < Number(cont.dataset.picado); i += 1) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 60 74');
    s.setAttribute('aria-hidden', 'true');
    s.style.color = COLORES[i % COLORES.length];
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#picado');
    s.append(u);
    cont.append(s);
  }
});

// El QR trae ?o=cartel (o mesa, volante...): se pasa al sitio que elijan.
const o = new URLSearchParams(location.search).get('o');
if (o) document.querySelectorAll('.local').forEach((a) => (a.href = `${a.getAttribute('href')}?o=${encodeURIComponent(o)}`));

const pintar = (d) => {
  const ajustes = d?.ajustes ?? {};
  const locales = ['cocina', 'cenaduria'].map((id) => {
    const l = localConAjustes(id, ajustes);
    return { ...l, est: estadoDe(l) };
  });
  locales.forEach((l) => {
    const card = document.querySelector(`.local[data-local="${l.id}"]`);
    const estado = card.querySelector('.local-estado');
    estado.dataset.abierto = l.est.abierto ? 'si' : 'no';
    estado.querySelector('span').textContent = l.est.abierto
      ? `Abierta · quedan ${formatoFalta(l.est.faltaCierre)}`
      : l.est.abre != null
        ? `Abre ${cuandoAbre(l.est)}`
        : 'Cerrada';
    card.querySelector('.local-horas').textContent = `${formatoHora(l.horario.inicio)} a ${formatoHora(l.horario.fin)} · ${textoDias(l.horario.dias)}`;
  });
  // Lo que hay hoy en la cocina, para antojar.
  const hoy = d?.menu ? limpiarCarta(d.menu.categorias).filter((c) => c.id !== 'bebidas').flatMap((c) => c.items.filter((i) => !i.agotado).map((i) => i.nombre)) : [];
  document.querySelector('.local[data-local="cocina"] .local-hoy').textContent = hoy.length
    ? `Hoy: ${hoy.slice(0, 4).join(', ')}${hoy.length > 4 ? ` y ${hoy.length - 4} más` : ''}.`
    : '';

  // Recomendación: la que está abierta; si ninguna, la que abre primero.
  const abierta = locales.find((l) => l.est.abierto);
  const siguiente = [...locales].filter((l) => l.est.abre != null).sort((a, b) => a.est.faltaApertura - b.est.faltaApertura)[0];
  const rec = abierta ?? siguiente;
  document.querySelectorAll('.local').forEach((c) => c.classList.toggle('recomendado', c.dataset.local === rec?.id));
  const { minutos } = ahoraLocal();
  const hora = formatoHora(minutos);
  document.getElementById('razon').textContent = abierta
    ? `Son las ${hora}: ahora está abierta la ${abierta.nombre}.`
    : rec
      ? `Son las ${hora} y ahorita está todo cerrado. La próxima en abrir es la ${rec.nombre}, ${cuandoAbre(rec.est)}. Puedes pedir y programar tu hora.`
      : 'Elige qué quieres ver.';
};

pintar(datosGuardados());
pintar(await cargarPublico());
setInterval(async () => pintar(await cargarPublico()), 60000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
