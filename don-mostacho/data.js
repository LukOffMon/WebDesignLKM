/* Don Mostacho Barber Shop · todo el contenido del sitio y de la tarjeta digital.
 * Fuentes (15 dic. 2026): tarjeta de presentación, foto de la fachada y ficha de Fresha (dirección).
 * Lo marcado «por confirmar» se cambia aquí y en el JSON-LD de index.html. */
var NEGOCIO = {
  nombre: "Don Mostacho Barber Shop",
  corto: "Don Mostacho",
  whatsapp: "524493112991",            // de la tarjeta de presentación
  telefono: "449 311 29 91",
  url: "https://lukoffmon.github.io/WebDesignLKM/don-mostacho/",
  // Por confirmar: viene de la ficha de Fresha (mismo teléfono). LKM’r lo ubicaba «por Colosio».
  direccion: "Prol. Gral. Ignacio Zaragoza 324",
  colonia: "Valle de las Trojes, 20115 Aguascalientes, Ags.",
  direccionConfirmada: false,
  mapsQuery: "Don Mostacho Barber Shop, Prol. Gral. Ignacio Zaragoza 324, Valle de las Trojes, Aguascalientes",
  referencia: "Fachada gris con letras negras de «Don Mostacho», madera arriba y el poste de barbería girando junto a la puerta.",
  instagram: "",                        // usuario sin @. La tarjeta dice «Don Mostacho Barber Shop»: falta el usuario exacto.
  // Horario de EJEMPLO para armar la agenda. Mientras horarioConfirmado sea false, el sitio lo dice
  // y no muestra «abierto / cerrado». Índice 0 = domingo. null = cerrado.
  horarioConfirmado: false,
  horario: [["10:00", "15:00"], ["10:00", "20:00"], ["10:00", "20:00"], ["10:00", "20:00"], ["10:00", "20:00"], ["10:00", "20:00"], ["10:00", "20:00"]],
  intervalo: 30,                        // minutos entre horarios que se ofrecen
  diasAgenda: 28,
  cupon: "una mascarilla gratis",       // impreso en la tarjeta: «Cupón válido por una mascarilla gratis»
  actualizado: "15 dic. 2026"
};

/* Servicios de la tarjeta de presentación. Sin lista de precios real: «precio en barbería». */
var SERVICIOS = [
  { id: "cabello", nombre: "Corte de cabello", corto: "Corte", icono: "tijeras", desc: "Tu corte de siempre o uno nuevo. Llega con foto si traes una idea." },
  { id: "barba", nombre: "Barba", corto: "Barba", icono: "navaja", desc: "Arreglo de barba y bigote, para que el mostacho quede a la altura del nombre." },
  { id: "mascarilla", nombre: "Mascarilla", corto: "Mascarilla", icono: "mascarilla", desc: "Para cerrar el servicio con la cara fresca. Con la tarjeta de la barbería va gratis una vez." },
  { id: "ninos", nombre: "Corte para niños", corto: "Corte niño", icono: "nino", desc: "También cortamos a los chicos. Si vienen papá e hijo, pide los dos cortes en la misma solicitud." }
];

/* Lo demás que dice la tarjeta. */
var EXTRAS = [
  { icono: "wifi", nombre: "Wifi", desc: "Mientras esperas tu turno." },
  { icono: "producto", nombre: "Venta de productos", desc: "Pregunta qué hay para el cabello y la barba." },
  { icono: "banca", nombre: "Banca afuera", desc: "Para esperar tu turno junto al poste." }
];

if (typeof module === "object" && module.exports) module.exports = { NEGOCIO: NEGOCIO, SERVICIOS: SERVICIOS, EXTRAS: EXTRAS };
