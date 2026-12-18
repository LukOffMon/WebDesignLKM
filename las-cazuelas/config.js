// Datos del negocio: todo lo que el dueño puede querer cambiar vive aquí.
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
  // Avisos del dueño que salen arriba del menú. Fechas AAAA-MM-DD (opcionales), ej.:
  // { texto: 'Hoy cerramos a las 9 pm', desde: '2026-12-24', hasta: '2026-12-24' }
  avisos: [],
  // Minutos desde la medianoche. Días: 0 = domingo ... 6 = sábado.
  horarios: [
    { id: 'cocina', nombre: 'Cocina', inicio: 11 * 60, fin: 17 * 60 + 30, dias: [0, 1, 2, 3, 4, 5, 6] },
    { id: 'cenaduria', nombre: 'Cenaduría', inicio: 17 * 60 + 30, fin: 23 * 60, dias: [0, 1, 2, 3, 4, 5, 6] },
  ],
};

export const urlMaps = () =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${negocio.direccion.calle}, ${negocio.direccion.cp} ${negocio.direccion.ciudad}, México`,
  )}`;

export const clabeAgrupada = (clabe = negocio.transferencia.clabe) =>
  `${clabe.slice(0, 3)} ${clabe.slice(3, 6)} ${clabe.slice(6, 17)} ${clabe.slice(17)}`;

// Quién hizo el sitio (crédito del pie con ticket de contacto).
export const creador = { nombre: "LKM’r", whatsapp: '524492094034', visible: '449 209 4034' };

// Pedido en grupo en vivo (Supabase). Sin url o sin llave, el grupo funciona por enlace.
// La llave publicable está hecha para ir en sitios públicos: la seguridad está en las funciones de supabase/grupo.sql.
export const grupoEnVivo = { url: 'https://lvsbovozdpfskuwvjxnm.supabase.co', llave: 'sb_publishable_dZcCFN7yx6jLvGqJkNL2Yg_HzLkON4r' };
