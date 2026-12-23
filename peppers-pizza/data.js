/* Pepper's Pizza · todos los datos del negocio y precios viven aquí.
   Al cambiar algo corre: node _tools/generar.cjs  (actualiza la carta en HTML y el JSON-LD). */
var NEGOCIO = {
  nombre: "Pepper's Pizza",
  whatsapp: null,            // ej. "524490000000". Con número aparece «Enviar por WhatsApp».
  direccion: null,           // texto; null = «Ubicación por confirmar»
  maps: null,                // enlace de Google Maps
  facebook: null, instagram: null,   // enlaces; null = solo se muestra el nombre
  redes: "Pepper'sPizzaMx",
  zona: "America/Mexico_City",
  abre: 11 * 60, cierra: 21 * 60 + 30,   // minutos desde medianoche, todos los días
  propuesta: true,
  actualizado: "2026-12-22"
};
/* capas: ingredientes que caen en 3D (claves en escena.js, INGREDIENTES) */
var PIZZAS = [
  { id: "queso", n: "Queso", p: 99, d: "", capas: ["extraqueso"] },
  { id: "pepperoni", n: "Pepperoni", p: 109, d: "", capas: ["pepperoni"] },
  { id: "suprema", n: "Suprema", p: 139, d: "Pepperoni y jamón", capas: ["pepperoni", "jamon"] },
  { id: "pepperoni-especial", n: "Pepperoni Especial", p: 139, d: "Extra queso, pepperoni y jalapeños", capas: ["extraqueso", "pepperoni", "jalapeno"] },
  { id: "vegetariana", n: "Vegetariana", p: 149, d: "Jitomate, champiñones, cebolla, jalapeño y pimiento", capas: ["jitomate", "champinon", "cebolla", "jalapeno", "pimiento"] },
  { id: "hawaiiana", n: "Hawaiiana", p: 159, d: "Jamón y piña", capas: ["jamon", "pina"] },
  { id: "mexicana", n: "Mexicana", p: 169, d: "Queso, chorizo, pimientos, cebolla, champiñones y jalapeños", capas: ["chorizo", "pimiento", "cebolla", "champinon", "jalapeno"] },
  { id: "tropical", n: "Tropical", p: 169, d: "Champiñones, jamón, piña, pimientos y pepperoni", capas: ["champinon", "jamon", "pina", "pimiento", "pepperoni"] },
  { id: "3s-carnes", n: "3's Carnes", p: 169, d: "Pepperoni, tocino, salchicha italiana y jalapeños", capas: ["pepperoni", "tocino", "salchicha", "jalapeno"] },
  { id: "peppers", n: "Pepper's Pizza", p: 179, d: "Pepperoni, salchicha italiana, cebolla, pimientos, aceitunas, champiñones y jalapeños", capas: ["pepperoni", "salchicha", "cebolla", "pimiento", "aceituna", "champinon", "jalapeno"] },
  { id: "buffalo", n: "Buffalo", p: 179, d: "Boneless de pollo, salsa búfalo y ranch", capas: ["boneless", "bufalo", "ranch"] },
  { id: "combinada", n: "Combinada", p: 179, d: "Pepperoni, Hawaiiana, 3's Carnes y Pepper's Pizza", cuartos: ["pepperoni", "hawaiiana", "3s-carnes", "peppers"] },
  { id: "chicharron", n: "Chicharrón", p: 179, d: "Queso y chicharrón en salsa verde", capas: ["chicharron", "salsaverde"] },
  { id: "pastor", n: "Pastor", p: 189, d: "Queso, carne al pastor, piña y jalapeños", capas: ["pastor", "pina", "jalapeno"] }
];
var EXTRAS = { orilla: { n: "Orilla de queso", p: 45 }, sarten: { n: "De sartén", p: 20 } };
var COMBO = { id: "combo", n: "Arma tu combo", p: 179, d: "Pizza de pepperoni, mini donuts o crujipapas y refresco grande", op: ["Crujipapas", "Mini donuts"] };
var ANTOJOS = [
  { id: "cheese-bread", n: "Cheese Bread", p: 69, d: "", g: "Para acompañar" },
  { id: "crujipapas", n: "Crujipapas", p: 45, d: "", g: "Para acompañar" },
  { id: "boneless", n: "Boneless", p: 99, d: "Salsa búfalo o BBQ", op: ["Búfalo", "BBQ"], g: "Para acompañar" },
  { id: "alitas", n: "Alitas Hot", p: 115, d: "Salsa búfalo o BBQ", op: ["Búfalo", "BBQ"], g: "Para acompañar" },
  { id: "hotdog", n: "Combo Hotdog", p: 69, d: "Hotdog jumbo, mini donuts y refresco", g: "Para acompañar" },
  { id: "donuts", n: "Mini Donuts", p: 45, d: "Chocolate, lechera y cajeta", op: ["Chocolate", "Lechera", "Cajeta"], g: "Postres" },
  { id: "sundae", n: "Sundae", p: 25, d: "Frutos rojos, piña colada, mango, fresa y kiwi", op: ["Frutos rojos", "Piña colada", "Mango", "Fresa", "Kiwi"], g: "Postres" },
  { id: "malteada", n: "Malteada", p: 39, d: "Chocolate y vainilla", op: ["Chocolate", "Vainilla"], g: "Postres" },
  { id: "helado", n: "Helado", p: 17, par: 30, d: "Chocolate, chocovainilla y vainilla. 2 por $30", op: ["Chocolate", "Chocovainilla", "Vainilla"], g: "Postres" }
];
/* color de cada sabor en los botones */
var TONOS = { "Búfalo": "#f2601f", BBQ: "#7a2a12", Chocolate: "#4b1c0b", Lechera: "#ffedc6", Cajeta: "#b4621b", "Frutos rojos": "#a10f38", "Piña colada": "#ffd84a", Mango: "#ff9212", Fresa: "#e01f35", Kiwi: "#7fa826", Vainilla: "#fff3dc", Chocovainilla: "linear-gradient(100deg,#fff3dc 50%,#6b3416 50%)" };
if (typeof module !== "undefined") module.exports = { NEGOCIO: NEGOCIO, PIZZAS: PIZZAS, EXTRAS: EXTRAS, COMBO: COMBO, ANTOJOS: ANTOJOS };
