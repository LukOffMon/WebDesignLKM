import { negocio } from './negocio.js';

// Hora local del restaurante (Aguascalientes), sin importar dónde esté el visitante.
export const ahoraLocal = (fecha = new Date()) => {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: negocio.zonaHoraria,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(fecha);
  const val = (t) => partes.find((p) => p.type === t)?.value;
  const dias = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return { dia: dias.indexOf(val('weekday')), minutos: Number(val('hour')) * 60 + Number(val('minute')) };
};

// "2026-12-18" en Aguascalientes.
export const hoyLocal = (fecha = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: negocio.zonaHoraria }).format(fecha);

export const formatoHora = (min) => {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

export const formatoFalta = (min) => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

export const NOMBRES_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

// "Todos los días", "Lunes a sábado", "Lun, Mié y Vie"
export const textoDias = (dias) => {
  const s = [...new Set(dias)].sort((a, b) => a - b);
  if (s.length === 7) return 'Todos los días';
  if (!s.length) return 'Sin días de servicio';
  const lunesPrimero = [1, 2, 3, 4, 5, 6, 0].filter((d) => s.includes(d));
  const orden = [1, 2, 3, 4, 5, 6, 0];
  const corrido = lunesPrimero.every((d, i) => i === 0 || orden.indexOf(d) === orden.indexOf(lunesPrimero[i - 1]) + 1);
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  if (corrido && lunesPrimero.length > 2) return `${cap(NOMBRES_DIA[lunesPrimero[0]])} a ${NOMBRES_DIA[lunesPrimero.at(-1)]}`;
  const nombres = lunesPrimero.map((d) => DIAS_CORTOS[d]);
  return nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`;
};

// Estado de un local ({ horario: {inicio, fin, dias}, cerradoHoy }).
export const estadoDe = (local, fecha = new Date()) => {
  const { dia, minutos } = ahoraLocal(fecha);
  const h = local.horario;
  const cerradoHoy = local.cerradoHoy === hoyLocal(fecha);
  const abreHoy = !cerradoHoy && h.dias.includes(dia);
  if (abreHoy && minutos >= h.inicio && minutos < h.fin) return { abierto: true, faltaCierre: h.fin - minutos, cierra: h.fin, minutos, cerradoHoy };
  for (let d = 0; d < 8; d += 1) {
    const diaBusca = (dia + d) % 7;
    const sirve = d === 0 ? abreHoy && minutos < h.inicio : h.dias.includes(diaBusca);
    if (sirve) return { abierto: false, abre: h.inicio, enDias: d, diaAbre: diaBusca, faltaApertura: d * 1440 + h.inicio - minutos, minutos, cerradoHoy };
  }
  return { abierto: false, minutos, cerradoHoy };
};

// "hoy a las 11:00 am", "mañana a las 11:00 am", "el lunes a las 11:00 am"
export const cuandoAbre = (est) => {
  if (est.abre == null) return '';
  const hora = formatoHora(est.abre);
  if (est.enDias === 0) return `hoy a las ${hora}`;
  if (est.enDias === 1) return `mañana a las ${hora}`;
  return `el ${NOMBRES_DIA[est.diaAbre]} a las ${hora}`;
};
