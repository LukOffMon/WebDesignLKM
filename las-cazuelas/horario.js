import { negocio } from './config.js';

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

// Estado actual: qué servicio está abierto y cuánto falta para el siguiente cambio.
export const estadoActual = (fecha = new Date()) => {
  const { dia, minutos } = ahoraLocal(fecha);
  const abierto = negocio.horarios.find((h) => h.dias.includes(dia) && minutos >= h.inicio && minutos < h.fin);
  if (abierto) {
    const siguiente = negocio.horarios.find((h) => h.inicio === abierto.fin && h.dias.includes(dia));
    return {
      abierto: true,
      servicio: abierto,
      siguiente,
      faltaCierre: abierto.fin - minutos,
      minutos,
    };
  }
  // Próxima apertura (hoy más tarde o algún día siguiente).
  for (let d = 0; d < 8; d += 1) {
    const diaBusca = (dia + d) % 7;
    const candidatos = negocio.horarios
      .filter((h) => h.dias.includes(diaBusca) && (d > 0 || h.inicio > minutos))
      .sort((a, b) => a.inicio - b.inicio);
    if (candidatos.length) {
      const h = candidatos[0];
      return { abierto: false, proximo: h, faltaApertura: d * 1440 + h.inicio - minutos, minutos };
    }
  }
  return { abierto: false, minutos };
};
