/* El Yuca · cocina yucateca (Aguascalientes)
   Carta y precios = fotos de la carta impresa y del tarjetón de promociones (dic. 2026).
   price: número en pesos, o null cuando la carta no se lee ("Precio en sucursal").
   pick:  opciones de las que se elige una (sin costo extra), o tamaños con precio propio (sizes).
   extras: complementos opcionales con precio. */
window.YUCA = {
  version: "2026-12-03",
  branches: [
    { id: "centro", name: "Centro", place: "Larreategui", phone: "4499165015", phoneTxt: "449 916 50 15",
      maps: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("El Yuca cocina yucateca Larreategui Aguascalientes") },
    { id: "norte", name: "Norte", place: "Cuatro Hojas", phone: "4494380280", phoneTxt: "449 438 02 80",
      maps: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("El Yuca cocina yucateca Plaza Cuatro Hojas Aguascalientes") }
  ],
  social: {
    instagram: "https://www.instagram.com/elyuca_ags/",
    igHandle: "@elyuca_ags",
    facebook: "https://www.facebook.com/search/top?q=" + encodeURIComponent("El Yuca Aguascalientes"),
    ubereats: "https://www.ubereats.com/mx/search?q=" + encodeURIComponent("El Yuca")
  },
  cats: [
    { id: "platillos", name: "Platillos", icon: "cochino", items: [
      { id: "yucaquiles", name: "Los Yuca-quiles", price: 115, until1: true, star: true,
        desc: "Chilaquiles con costra de queso, crema y cochinita, con frijoles negros a un lado.",
        pick: { label: "Salsa", options: ["Verdes · pican", "Rojos"] } },
      { id: "bomba", name: "La Bomba", price: 95, until1: true,
        desc: "¡Mezcla yuca-chilanga! Torta con yuca-quiles adentro." },
      { id: "tamal", name: "Tamal yucateco", price: 65,
        desc: "Relleno con carne de puerco (diferente a la cochinita)… bañado en salsa de jitomate.",
        extras: [{ id: "coch", name: "Cochinita arriba", price: 20 }, { id: "frij", name: "Frijoles negros", price: 5 }] },
      { id: "yucakeka", name: "La Yuca-Keka", price: 89, house: true,
        desc: "¡Creación de la casa!… quesadilla de harina con cochinita y frijoles negros." },
      { id: "yucakeka-ahogada", name: "La Yuca-Keka ahogada", price: 94, house: true,
        desc: "La misma, pero ahogada en nuestra salsa de jitomate." },
      { id: "taco", name: "Taco de cochinita", price: 25,
        desc: "Con una embarrada de frijoles negros.",
        extras: [{ id: "queso", name: "Agrega queso", price: 10 }] },
      { id: "torta", name: "Torta de cochinita", price: 79, star: true,
        desc: "Con nuestro típico pan “Sanjuanera”, con una embarrada de frijoles negros.",
        extras: [{ id: "queso", name: "Agrega queso", price: 15 }, { id: "ahogada", name: "Ahógala", price: 5 }] },
      { id: "panucho", name: "Panucho", sub: "la tostadita", price: 43,
        desc: "Tostadita frita rellena de frijol, con cochinita, lechuga y jitomate." },
      { id: "salbut", name: "Salbut", sub: "el infladito", price: 43,
        desc: "Sope infladito frito con cochinita, lechuga y jitomate." }
    ]},
    { id: "kilo", name: "Por kilo", icon: "piramide", note: "Para llevar a la casa, la oficina o la fiesta.", items: [
      { id: "cochinita-kg", name: "Cochinita", desc: "Incluye frijoles, tortillas, cebolla con o sin chile y salsa de habanero.",
        sizes: [{ id: "1", name: "1 kg", price: 490 }, { id: "12", name: "½ kg", price: 245 }, { id: "14", name: "¼ kg", price: 140 }] },
      { id: "frijoles-kg", name: "Frijoles negros", desc: "Los mismos de todos los platillos, para llevar.",
        sizes: [{ id: "1", name: "1 kg", price: 89 }, { id: "12", name: "½ kg", price: 51 }, { id: "14", name: "¼ kg", price: 32 }] }
    ]},
    { id: "bebidas", name: "Bebidas", icon: "naranja", items: [
      { id: "horchata", name: "Agua de horchata", price: 35, star: true, desc: "¡La favorita de todos!" },
      { id: "horchata-olla", name: "La horchata de olla", price: 37, desc: "Horchata y café de olla combinados… con hielo." },
      { id: "pitaya", name: "Agua de pitaya-piña", price: null, season: true, desc: "Agua de temporada. Pregunta si hay hoy." },
      { id: "cafe", name: "Café de olla", sub: "con refil", price: 40, desc: "Calientito y con refil." },
      { id: "refresco", name: "Refresco / Boing", price: 40, desc: "Pregunta por los sabores del día." },
      { id: "agua", name: "Botella de agua", price: 15, desc: "" },
      { id: "corona", name: "Corona", price: 42, beer: true, desc: "Cerveza." },
      { id: "modelo", name: "Modelo Especial / Negra", price: 47, beer: true, desc: "Cerveza.",
        pick: { label: "Cerveza", options: ["Modelo Especial", "Negra Modelo"] } }
    ]},
    { id: "preparados", name: "Preparados", icon: "habanero", note: "Para tu cerveza.", items: [
      { id: "michelado", name: "Vaso michelado", price: 17, desc: "" },
      { id: "gringa", name: "Vaso gringa", price: 22, desc: "" },
      { id: "chelada", name: "Vaso chelada / rusa", price: 12, desc: "",
        pick: { label: "Vaso", options: ["Chelada", "Rusa"] } }
    ]},
    { id: "postres", name: "Postres", icon: "jitomate", items: [
      { id: "pay", name: "Pay de queso con zarzamora", price: null, desc: "100 % casero, con mermelada de zarzamora." },
      { id: "brownie", name: "Brownie de chocolate", price: 47, desc: "100 % casero, con chispas de chocolate." }
    ]}
  ],
  /* 0 = domingo … 6 = sábado. Tarjetón de promociones de la mesa. */
  promos: {
    2: { day: "Martes", title: "3 panuchos / salbutes", price: "$99", items: ["panucho", "salbut"], color: "#2fb35a",
         rule: "Válido únicamente consumiendo en restaurante.", art: "cochino" },
    3: { day: "Miércoles", title: "Yuca-Kekas 3x2", price: "3x2", items: ["yucakeka", "yucakeka-ahogada"], color: "#f0a92e",
         rule: "Válido únicamente consumiendo en restaurante.", art: "piramide" },
    4: { day: "Jueves", title: "Yuca-quiles", price: "$90", items: ["yucaquiles"], color: "#20aebf", until1: true,
         rule: "Hasta la 1:00 pm. Válido en restaurante, para llevar y a domicilio.", art: "habanero" },
    5: { day: "Viernes", title: "2 cervezas (Corona / Victoria)", price: "$50", items: ["corona"], color: "#e0337f",
         rule: "Válido únicamente consumiendo en restaurante.", art: "naranja" }
  },
  glossary: [
    ["Cochinita pibil", "Cerdo marinado en achiote y naranja agria, cocido lento hasta deshacerse. El platillo insignia de Yucatán."],
    ["Panucho", "Tortilla frita rellena de frijol, con cochinita encima. Crujiente por fuera."],
    ["Salbut", "Tortilla que se infla al freírse: suavecita y esponjosa, con cochinita encima."],
    ["Habanero", "El chile de la península: aroma frutal y picor de verdad. Viene en salsa aparte, tú decides."],
    ["Cebolla morada", "Curtida en cítrico, con o sin chile. La que le da el color y el ácido a todo."],
    ["Yuca-chilanga", "Lo nuestro: chilaquiles con cochinita, y si quieres, dentro de una torta (La Bomba)."]
  ]
};
