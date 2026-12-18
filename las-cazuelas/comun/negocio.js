// Datos fijos del negocio. Lo que cambia día a día (menú, horario, avisos, agotados)
// lo edita el dueño en el panel (admin/) y llega de Supabase; esto es el respaldo.
export const negocio = {
  nombre: 'Las Cazuelas',
  lema: 'El Buen Sabor',
  sucursal: 'Bosques Sereno',
  // Número de pedidos del perfil de WhatsApp (el cartel impreso trae 449-173-33-34).
  whatsapp: '524492610742',
  whatsappVisible: '449 261 0742',
  direccion: {
    calle: 'C. Aquiles Elorduy 1107',
    ciudad: 'Aguascalientes, Ags.',
    cp: '20064',
  },
  // Coordenadas aproximadas (la calle en OpenStreetMap, no el número exacto).
  coords: { lat: 21.88065, lng: -102.3167 },
  transferencia: {
    banco: 'BBVA',
    titular: 'Mario Robles López',
    clabe: '012010015045016161',
  },
  zonaHoraria: 'America/Mexico_City',
};

// Los dos locales. Minutos desde medianoche; días 0 = domingo ... 6 = sábado.
export const LOCALES = {
  cocina: {
    id: 'cocina',
    nombre: 'Cocina Económica',
    corto: 'Cocina',
    ruta: 'cocina/',
    horario: { inicio: 11 * 60, fin: 17 * 60 + 30, dias: [0, 1, 2, 3, 4, 5, 6] },
  },
  cenaduria: {
    id: 'cenaduria',
    nombre: 'Cenaduría',
    corto: 'Cenaduría',
    ruta: 'cenaduria/',
    horario: { inicio: 17 * 60 + 30, fin: 23 * 60, dias: [0, 1, 2, 3, 4, 5, 6] },
  },
};

export const urlMaps = () =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${negocio.direccion.calle}, ${negocio.direccion.cp} ${negocio.direccion.ciudad}, México`,
  )}`;

export const clabeAgrupada = (clabe = negocio.transferencia.clabe) =>
  `${clabe.slice(0, 3)} ${clabe.slice(3, 6)} ${clabe.slice(6, 17)} ${clabe.slice(17)}`;

// Quién hizo el sitio (crédito del pie con ticket de contacto).
export const creador = { nombre: "LKM’r", whatsapp: '524492094034', visible: '449 209 4034' };

// Supabase. La llave publicable está hecha para ir en sitios públicos:
// la seguridad está en las funciones de supabase/*.sql (las tablas no se exponen).
export const nube = { url: 'https://lvsbovozdpfskuwvjxnm.supabase.co', llave: 'sb_publishable_dZcCFN7yx6jLvGqJkNL2Yg_HzLkON4r' };

// "17:30" -> 1050
export const aMinutos = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
export const aHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Mezcla los ajustes del panel sobre los valores de respaldo de un local.
export const localConAjustes = (id, ajustes) => {
  const base = LOCALES[id];
  const a = ajustes?.[id] ?? {};
  const inicio = aMinutos(a.horario?.abre);
  const fin = aMinutos(a.horario?.cierra);
  const dias = Array.isArray(a.horario?.dias) ? a.horario.dias.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : null;
  const ini = inicio ?? base.horario.inicio;
  return {
    ...base,
    horario: {
      inicio: ini,
      fin: fin != null && fin > ini ? fin : base.horario.fin,
      dias: dias ?? base.horario.dias,
    },
    cerradoHoy: typeof a.cerradoHoy === 'string' ? a.cerradoHoy : null,
    motivoCierre: typeof a.motivoCierre === 'string' ? a.motivoCierre.slice(0, 120) : '',
    aviso: a.aviso && typeof a.aviso.texto === 'string' && a.aviso.texto.trim() ? { texto: a.aviso.texto.slice(0, 200), hasta: a.aviso.hasta || null } : null,
    agotados: Array.isArray(a.agotados) ? a.agotados : [],
    precios: a.precios && typeof a.precios === 'object' ? a.precios : {},
  };
};
