/*
 * Lonchería Doña Chayo · todo el contenido del sitio.
 * Fuente de precios: menú de pared (foto recibida el 24 dic. 2026).
 * Al cambiar algo aquí: node _tools/generar.mjs  y sube VERSION en sw.js.
 *
 * p: precio · v: [[opción, precio], …] · p null = «precio en la lonchería»
 * op: elecciones { t, de, max } · pregunta: true = se pide «si tienen» (no se da por hecho)
 * img: dibujo del plato (ver _tools/platos.mjs) · c: papel en las sugerencias (fuerte, lado, bebida)
 */
(function (r) {
  "use strict";
  var GUISOS = ["Trocito", "Costilla", "Arroz", "Frijol", "Papas", "Chicharrón duro", "Chicharrón prensado", "Huevo", "Nopales"];
  var ANTOJOS = ["Flautas", "Enchiladas verdes", "Tacos dorados", "Quesadilla frita"];
  var tys = function (id, n, t, s) { return { id: id, n: n, v: [["Torta", t], ["Sándwich", s]], c: "fuerte" }; };
  var refresco = function (id, n) { return { id: id, n: n, d: "600 ml", p: 30, img: "refresco", c: "bebida", pregunta: true }; };

  r.NEGOCIO = {
    nombre: "Lonchería Doña Chayo",
    url: "https://lukoffmon.github.io/WebDesignLKM/dona-chayo/",
    whatsapp: "524499639198",
    tel: "449 963 9198",
    calle: "Ignacio López Rayón 204",
    zona: "Centro, Jesús María, Aguascalientes",
    lat: 21.964384, lng: -102.341461,
    radio: 60,          // metros alrededor del pin que cuentan como «estoy aquí»
    clave: "comal",     // respaldo sin GPS: va impresa en el cartel de la mesa. Cámbiala y vuelve a imprimir los QR.
    horario: "",        // por confirmar con la lonchería; al escribirlo aparece en el sitio
    precios: "2026-12-24"
  };

  r.CARTA = [
    { id: "favoritos", n: "Los favoritos", img: "enchiladas", items: [
      { id: "flautas", n: "Flautas", p: 65, img: "flautas", c: "fuerte" },
      { id: "enchiladas", n: "Enchiladas verdes de pollo", p: 65, img: "enchiladas", c: "fuerte" },
      { id: "dorados", n: "Tacos dorados", p: 65, img: "dorados", c: "fuerte" },
      { id: "quesadilla-frita", n: "Quesadilla frita", p: 65, img: "dorados", c: "fuerte" },
      { id: "mixta", n: "Orden mixta", d: "De dos antojos", p: 75, img: "enchiladas", c: "fuerte", op: { t: "¿De cuáles la quieres?", de: ANTOJOS, max: 2 } },
      { id: "orden-media", n: "Orden y media", d: "Para más hambre", p: 90, img: "flautas", c: "fuerte", op: { t: "¿De qué la quieres?", de: ANTOJOS, max: 1 } }
    ] },
    { id: "tortas", n: "Tortas y sándwiches", img: "torta", items: [
      tys("carnitas", "Carnitas", 60, 45), tys("jamon", "Jamón", 40, 35), tys("chorizo", "Chorizo", 60, 45),
      tys("queso-puerco", "Queso de puerco", 40, 35), tys("queso-fresco", "Queso fresco", 50, 40), tys("salchicha", "Salchicha", 45, 40),
      tys("adobada", "Adobada", 60, 45), tys("pollo", "Pollo", 60, 45), tys("cubana", "Cubana", 85, 65)
    ] },
    { id: "guisados", n: "Guisados y desayuno", img: "guisados", nota: "Trocito, costilla, arroz, frijol, papas, chicharrón duro y prensado, huevo y nopales.", items: [
      { id: "taco", n: "Taco de guisado", p: 20, img: "taco", c: "fuerte", op: { t: "¿De qué guisado?", de: GUISOS, max: 1 } },
      { id: "quesadilla", n: "Quesadilla de comal", p: 25, img: "taco", c: "fuerte", op: { t: "¿Con qué guisado?", de: GUISOS, max: 1 } },
      { id: "bolillo", n: "Bolillo con guisado", p: 40, img: "torta", c: "fuerte", op: { t: "¿De qué guisado?", de: GUISOS, max: 1 } },
      { id: "plato", n: "Plato de 4 guisados", p: 75, img: "guisados", c: "fuerte", op: { t: "Elige hasta 4 guisados", de: GUISOS, max: 4 } },
      { id: "desayuno", n: "Desayuno", d: "Chilaquiles y complementos", p: 100, img: "chilaquiles", c: "fuerte" }
    ] },
    { id: "hamburguesas", n: "Hamburguesas y sincronizadas", img: "hamburguesa", items: [
      { id: "burger-res", n: "Hamburguesa de res", v: [["Sola", 70], ["Con papas", 100]], img: "hamburguesa", c: "fuerte" },
      { id: "burger-pollo", n: "Hamburguesa de pollo", v: [["Sola", 70], ["Con papas", 100]], img: "hamburguesa", c: "fuerte" },
      { id: "hotdog", n: "Hot dog", d: "Cada uno", p: 22, img: "hotdog", c: "fuerte" },
      { id: "sinc-jamon", n: "Sincronizadas de jamón", p: 40, img: "sincronizada", c: "fuerte" },
      { id: "sinc-carne", n: "Sincronizadas de carne", d: "Carnitas, adobada o chorizo", p: 50, img: "sincronizada", c: "fuerte", op: { t: "¿De qué carne?", de: ["Carnitas", "Adobada", "Chorizo"], max: 1 } },
      { id: "papas", n: "Orden de papas", p: 50, img: "papas", c: "lado" },
      { id: "salchipapas", n: "Salchipapas", p: 60, img: "papas", c: "lado" },
      { id: "nuggets", n: "Nuggets con papas", p: 60, img: "papas", c: "fuerte" }
    ] },
    { id: "platillos", n: "Ensaladas y filetes", img: "ensalada", items: [
      { id: "ens-pollo", n: "Ensalada de pollo", p: 75, img: "ensalada", c: "fuerte" },
      { id: "ens-jamon", n: "Ensalada de jamón o atún", p: 60, img: "ensalada", c: "fuerte", op: { t: "¿De cuál?", de: ["Jamón", "Atún"], max: 1 } },
      { id: "filete-plancha", n: "Filete de pollo a la plancha", p: 110, img: "filete", c: "fuerte" },
      { id: "filete-emp", n: "Filete de pollo empanizado", p: 120, img: "filete", c: "fuerte" }
    ] },
    { id: "bebidas", n: "Bebidas", img: "agua", items: [
      { id: "agua-fresca", n: "Agua fresca del día", v: [["Medio litro", 30], ["Litro", 40]], img: "agua", c: "bebida" },
      { id: "chocos", n: "Chocos", d: "Fresa, chocolate o vainilla", p: 35, img: "licuado", c: "bebida", op: { t: "¿De qué sabor?", de: ["Fresa", "Chocolate", "Vainilla"], max: 1 } },
      { id: "licuado", n: "Licuado", d: "Fresa, plátano o guayaba", p: null, img: "licuado", c: "bebida", op: { t: "¿De qué fruta?", de: ["Fresa", "Plátano", "Guayaba"], max: 1 } }
    ] },
    { id: "refrescos", n: "Refrescos, si hay", img: "refresco", pregunta: true,
      nota: "Cambian según lo que haya en el refri. Tú lo preguntas en tu pedido: si tienen, te lo ponen; si no, no te lo cobran.", items: [
      refresco("coca", "Coca-Cola"), refresco("coca-sin", "Coca-Cola sin azúcar"), refresco("fanta", "Fanta"),
      refresco("sidral", "Sidral Mundet"), refresco("sprite", "Sprite"), refresco("fresca", "Fresca"),
      { id: "agua-natural", n: "Agua natural", d: "Botella", p: null, img: "agua-natural", c: "bebida", pregunta: true }
    ] }
  ];

  r.CARTA.forEach(function (c) { c.items.forEach(function (i) { i.cat = c.id; i.img = i.img || c.img; }); });
  if (typeof module !== "undefined") module.exports = { NEGOCIO: r.NEGOCIO, CARTA: r.CARTA };
})(typeof window !== "undefined" ? window : globalThis);
