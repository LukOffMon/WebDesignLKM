/* Station Car Wash · datos reales de la «Lista de precios 2026» en la pared del local (foto del 15 dic. 2026).
   Precios en MXN, sin IVA: con tarjeta o transferencia se suma IVA (lo dice la lista).
   Orden de cada arreglo de precios: [Auto, SUV chica, SUV mediana, Grande, XL] (las columnas de la lista). */
(function () {
  "use strict";
  var SIZES = [
    { id: "auto", label: "Auto", long: "Auto", sign: "AUTO", car: "sedan" },
    { id: "suvch", label: "SUV chica", long: "SUV chica", sign: "SUV CH", car: "suv" },
    { id: "suvm", label: "SUV mediana", long: "SUV mediana", sign: "SUV M", car: "suv" },
    { id: "g", label: "Grande", long: "Camioneta grande", sign: "G", car: "pickup" },
    { id: "xl", label: "XL", long: "Camioneta XL", sign: "XL", car: "pickup" }
  ];

  // Lo que incluye cada servicio, con el nombre que usa Station
  var ITEMS = {
    ext: "Lavado exterior",
    asp: "Aspirado",
    aspp: "Aspirado profundo",
    intb: "Limpieza interior básica",
    int: "Limpieza interior",
    cera1: "Cera líquida",
    cera2: "Cera básica",
    cera3: "Cera premium",
    cera4: "Sellador cerámico",
    plas: "Hidratación en plásticos",
    piel: "Hidratación en piel"
  };

  // Tablero «Paquetes» + «Lista de precios 2026»
  var PACKS = [
    { n: 1, name: "Paquete 1", items: ["ext"], price: [90, 100, 110, 120, 140] },
    { n: 2, name: "Paquete 2", items: ["ext", "cera1"], price: [140, 145, 165, 180, 200] },
    { n: 3, name: "Paquete 3", items: ["asp", "ext", "intb"], price: [120, 140, 150, 180, 220] },
    { n: 4, name: "Paquete 4", items: ["asp", "cera1", "ext", "intb"], price: [165, 180, 200, 240, 300] },
    { n: 5, name: "Plus Exterior", items: ["cera2", "ext", "intb"], price: [605, 690, 750, 840, 945] },
    { n: 6, name: "Premium Exterior", items: ["cera3", "ext", "intb"], price: [1090, 1165, 1240, 1390, 1550] },
    { n: 7, name: "Plus Interior", items: ["cera1", "ext", "int", "aspp", "plas"], price: [460, 490, 585, 695, 825] },
    { n: 8, name: "Premium Interior", items: ["cera1", "ext", "int", "aspp", "plas", "piel"], price: [640, 670, 825, 990, 1190] }
  ];

  // Servicios sueltos («arma tu paquete con nuestros servicios especiales»)
  var EXTRAS = [
    { id: "lodo", name: "Lodo", price: [55, 55, 65, 65, 65] },
    { id: "xlodo", name: "Extra lodo", price: [110, 110, 130, 130, 130] },
    { id: "aspp", name: "Aspirado profundo", price: [55, 65, 80, 95, 100] },
    { id: "motor", name: "Lavado de motor", price: [220, 220, 250, 250, 250] },
    { id: "faro", name: "Pulido de faros", each: 130, unit: "c/u" },
    { id: "lateral", name: "Descontaminación de cristales · laterales", each: 65, unit: "c/u" },
    { id: "parabrisas", name: "Descontaminación de cristales · parabrisas y medallón", each: 130, unit: "c/u" },
    { id: "piel", name: "Hidratación en piel", price: [180, 180, 240, 300, 360] },
    { id: "plas", name: "Hidratación en plásticos", price: [240, 240, 300, 360, 425] },
    { id: "cera2", name: "Cera exprés", price: [485, 550, 605, 660, 725] },
    { id: "cera3", name: "Cera premium", price: [970, 1030, 1090, 1210, 1330] },
    { id: "cera4", name: "Sellador cerámico", price: [1452, 1570, 1700, 1815, 1940] }
  ];
  var QUOTE = ["Descontaminación de pintura", "Pulido, abrillantado y encerado", "Lavado interior a profundidad"];

  // Cuadro «Servicios especializados · Tecnología de punta»
  var SPECIAL = [
    "Lavado de carrocería", "Pulido de faros", "Lavado de motor", "Lavado de tapicería",
    "Descontaminación de cristales y pintura", "Pulido, abrillantado y encerado", "Aplicación de sellador cerámico",
    "Lavado de interiores a profundidad (inyección-succión a alta temperatura y vapor a alta presión)"
  ];

  window.SCW = { SIZES: SIZES, ITEMS: ITEMS, PACKS: PACKS, EXTRAS: EXTRAS, QUOTE: QUOTE, SPECIAL: SPECIAL, IVA: 0.16 };
})();
