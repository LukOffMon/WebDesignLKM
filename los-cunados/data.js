/* Taquería Los Cuñados · todo el contenido del sitio vive aquí.
   Precios = carta de pared del local (fotos del 15 dic. 2026). price: null = no se lee en la foto: el sitio dice «precio en barra».
   Si el dueño da su WhatsApp, ponlo en NEGOCIO.whatsapp (10 dígitos) y el pedido sale como ticket de WhatsApp. */
var NEGOCIO = {
  nombre: "Taquería Los Cuñados",
  ciudad: "Aguascalientes",
  whatsapp: "",            /* por confirmar con el dueño */
  actualizado: "diciembre de 2026",
  /* Sucursales que aparecen en Uber Eats y directorios; sin dirección confirmada por el dueño, se enlazan como búsqueda de Maps. */
  sucursales: [
    { id: "constitucion", nombre: "Constitución", maps: "https://www.google.com/maps/search/?api=1&query=Taquer%C3%ADa+Los+Cu%C3%B1ados+Constituci%C3%B3n+Aguascalientes" },
    { id: "zaragoza", nombre: "Zaragoza", maps: "https://www.google.com/maps/search/?api=1&query=Taquer%C3%ADa+Los+Cu%C3%B1ados+Zaragoza+Aguascalientes" }
  ],
  feria: "En la Feria Nacional de San Marcos 2025 estuvimos en la zona El Encierro, de 17:00 a 07:00, con su propia carta y precios de feria."
};

/* Los 10 guisos de la carta, en su orden. */
var GUISOS = ["Pastor", "Suadero", "Chorizo", "Cabeza", "Maciza", "Cachete", "Bistec", "Tripa", "Lengua", "Asada"];
var slug = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
var porGuiso = function (pre, precios) { return GUISOS.map(function (g, i) { return { id: pre + "-" + slug(g), name: g, price: precios[i] }; }); };

var CARTA = [
  { id: "tacos", name: "Tacos", note: "Precio por taco.", items: porGuiso("ta", [20, 20, 20, 20, 20, 20, 22, 28, 28, 39]) },
  { id: "tortas", name: "Tortas", note: "Sin queso o con queso.", tortas: true,
    items: GUISOS.map(function (g, i) { return { id: "to-" + slug(g), name: g, sq: [56, 56, 56, 56, 56, 56, 56, 64, 64, 64][i], cq: [66, 66, 66, 66, 66, 66, 66, 74, 74, 74][i] }; }) },
  { id: "quesadillas", name: "Quesadillas", items: [
    { id: "qu-gringa", name: "Gringa", price: 52 }, { id: "qu-lechera", name: "Lechera", price: 52 }, { id: "qu-vaquera", name: "Vaquera", price: 52 },
    { id: "qu-g-asada", name: "Gringa de asada", price: 55 }, { id: "qu-g-tripa", name: "Gringa de tripa", price: 55 } ] },
  { id: "sincronizadas", name: "Sincronizadas", items: [
    { id: "si-pastor", name: "Pastor", price: 60 }, { id: "si-bistec", name: "Bistec", price: 60 },
    { id: "si-asada", name: "Asada", price: 65 }, { id: "si-tripa", name: "Tripa", price: 65 } ] },
  { id: "burritos", name: "Burritos", items: [ { id: "bu-pastor", name: "Pastor", price: 150 }, { id: "bu-especial", name: "Especial", price: 170 } ] },
  { id: "platos", name: "Platos", note: "Pregunta en barra qué lleva cada tamaño.", items: [
    { id: "pl-chico", name: "Chico", price: 80 }, { id: "pl-mediano", name: "Mediano", price: 95 }, { id: "pl-grande", name: "Grande", price: null } ] },
  { id: "postres", name: "Postres", items: [ { id: "po-postre", name: "Postre", price: 38, note: "Pregunta cuáles hay hoy." } ] },
  { id: "bebidas", name: "Bebidas", note: "Y más en los refrigeradores: aguas, jugos y refrescos.", items: [
    { id: "be-pepsi", name: "Refresco Pepsi 600 ml", price: 33 }, { id: "be-coca", name: "Refresco Coca 600 ml", price: 33 },
    { id: "be-hao", name: "Agua Hao Tea 500 ml", price: null } ] }
];

/* Origen del QR (?q=): se anota en el pedido. */
var ORIGENES = { mo: "QR del mostrador", bo: "QR de la bolsa", st: "Sticker", ig: "Instagram", fb: "Facebook" };
