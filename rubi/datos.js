/* Rubí · Distribuidora de Abarrotes. Lo único que se edita para cambiar contenido.
   Después de cualquier cambio: node rubi/_tools/construir.mjs y sube VERSION en sw.js.
   Producto: "Nombre | opción; opción | cómo se vende" (sin lo tercero, se pide por pieza). */
(function (raiz) {
  "use strict";
  var NEGOCIO = {
    nombre: "Rubí",
    giro: "Distribuidora de Abarrotes",
    whatsapp: "4495105144",
    ciudad: "Aguascalientes, Ags.",
    url: "https://lukoffmon.github.io/WebDesignLKM/rubi/",
    pago: "abarrotes-rubi-r7b1",
    pagoMuestra: true
  };

  var CATALOGO = [
    { id: "despensa", nombre: "Despensa básica, granos y harinas", corto: "Despensa", grupos: [
      { nombre: "Aceites y manteca", items: [
        "Aceite 1-2-3 | 1 L; 500 ml", "Aceite Cristal vegetal | 1 L; 500 ml", "Aceite Nutrioli | 800 ml; 400 ml",
        "Aceite Kartamus | 900 ml", "Aceite Mennen | 50 ml", "Manteca La Fina | 16 kg | cubeta"] },
      { nombre: "Arroz, azúcar y sal", items: [
        "Arroz Morelos | 1 kg", "Arroz Verde Valle | 1 kg; 500 g; 250 g", "Arroz Ole | 1 kg; 500 g; 250 g; granel 25 kg",
        "Arroz Mexicano | 1 kg; 500 g", "Azúcar estándar | 25 kg | bulto", "Sal La Fina de bote | 1 kg; 250 g", "Sal Bakara | 1 kg"] },
      { nombre: "Especias y condimentos", items: [
        "Knorr Suiza | | tira", "Consomate | | tira", "Riko Pollo | | exhibidor", "Riko Mate | | exhibidor", "Mi Arroz | Blanco; Rojo",
        "Jamaica Premier | | kilo", "Canela empaquetada | | kilo", "Soya chica | | kilo"] },
      { nombre: "Harinas y repostería", items: [
        "Harina de maíz Maseca | 1 kg", "Harina de trigo Selecta | 1 kg", "Harina de arroz Tres Estrellas | 250 g",
        "Harina para hot cakes Gamesa | 800 g; Chica", "Harina para hot cakes Pronto | 500 g", "Maizena | 160 g; 95 g; Sabores surtidos",
        "Levadura Tradi-Pan", "Polvo para hornear | Royal; Rexal", "Vainilla Tropical | 60 ml"] }
    ] },
    { id: "enlatados", nombre: "Enlatados, salsas y sopas", corto: "Enlatados y salsas", grupos: [
      { nombre: "Atún, sardina y enlatados", items: [
        "Atún Dolores 133 g | En aceite; En agua", "Atún Herdez 130 g | En aceite; En agua", "Sardina Guaymex | 425 g",
        "Frijol La Costeña | Entero; Refrito", "Frijoles refritos La Sierra", "Frijol bayo Isadora", "Puré de tomate La Costeña Tetra | 350 ml; 220 g",
        "Chícharo La Costeña | Solo; Con zanahoria", "Elote dorado La Costeña", "Ensalada de verduras La Costeña", "Ensalada Campesina",
        "Chiles La Costeña | Jalapeños; Rajas; Serrano", "Chipotle La Costeña", "Nachos jalapeños", "Mi Latota", "Maíz pozolero | Blanco 3 kg; Mexicano 822 g",
        "Vinagre blanco Clemente Jacques | 1 L; 500 ml", "Vinagre de manzana Clemente Jacques | 1 L; 500 ml"] },
      { nombre: "Mayonesas, catsup y mermeladas", items: [
        "Mayonesa McCormick limón | 3.4 kg; 390 g; 190 g; 105 g", "Mayonesa aderezo tapa verde McCormick", "Mostaza McCormick | 210 g; 115 g",
        "Catsup Embasa | 1 L; 380 g", "Catsup Del Monte", "Catsup Clemente Jacques", "Mermelada de fresa 270 g | McCormick; Clemente Jacques"] },
      { nombre: "Salsas y sopas", items: [
        "Salsa Valentina etiqueta amarilla | 1 L; 370 ml; Sobre", "Salsa Valentina etiqueta negra | 1 L; 370 ml; Sobre", "Salsa Costa Brava | Galón; 1 L; 370 ml",
        "Salsa Don Vasco | 1 L; 500 ml", "Salsa Sabrosita | 4 L; 1 L; 500 ml", "Chamoy Chilerito | 1 L; 355 ml", "Salsa Búfalo", "Salsa Porfis",
        "Salsa habanera Loltún | Roja; Verde", "Mole rojo Doña María | 235 g", "Tajín | Polvo; Sobres",
        "Maruchan vaso | Camarón; Pollo; Res; Habanero; Chile piquín", "Ramen Maruchan | Camarón; Pollo; Res; Habanero; Chile", "Pasta Yemina variedad | 200 g"] }
    ] },
    { id: "bebidas", nombre: "Bebidas, cafetería, lácteos y dulcería", corto: "Bebidas y dulces", grupos: [
      { nombre: "Agua, jugos y energizantes", items: [
        "Agua natural Bonafont | 1.5 L; 1 L; 600 ml", "Jugo Jumex | Cartón 1 L; Lata 355 ml; Jugosa; Minibrick", "Jugo Boing | Grande 500 ml; Chico 250 ml",
        "Té Arizona, todos los sabores | 460 ml", "Suero Electrolit | 625 ml", "Gatorade | 1 L; 600 ml", "Clamato | 946 ml; 473 ml; 296 ml", "Jugo V8 Campbell's",
        "Energizante | Volt; Amper; Vive 100; Boost", "Agua en polvo Tang, todos los sabores", "Té McCormick | Manzanilla; Limón; 7 Azahares; Yerbabuena; Verde; Negro"] },
      { nombre: "Café, lácteos y cereales", items: [
        "Nescafé Clásico | 200 g; 120 g; 42 g; Sobres", "Nescafé Café de Olla", "Nescafé Capuchino", "Nescafé Mokaccino", "Nescafé Vainilla", "Café Marino Verde", "Choco Milk | 350 g; 160 g; Exhibidor",
        "Chocolate Abuelita", "Chocolate Dos Hermanos", "Leche evaporada Carnation Clavel", "Media crema", "Leche condensada La Lechera | 375 g; Bolsa 209 ml; Lecherita",
        "Sustituto de crema Coffee Mate | 311 g; 160 g; Tira", "Huevo San Juan | | media caja", "Cereal Kellogg's | Zucaritas; Choco Krispis; Corn Flakes; Froot Loops",
        "Cereal a granel | Zucaritas; Corn Flakes; Choco arroz; Aritos", "Avena Quaker | Bote; Instantánea", "Avena 3 Minutos"] },
      { nombre: "Galletas, botanas, gelatinas y dulces", items: [
        "Galletas Gamesa | Populares; Saladas", "Tostadas Charras", "Palomitas Act II | Mantequilla; Extra mantequilla; Natural", "Gelatina D'Gari", "Gelatina Pronto", "Flan Pronto",
        "Alimento Gerber", "Dulces y chicles | Halls; Trident; Orbit; Clorets; Bubbaloo; Pastillas Canel's"] }
    ] },
    { id: "limpieza", nombre: "Limpieza del hogar, papel y desechables", corto: "Limpieza y papel", grupos: [
      { nombre: "Detergentes y suavizantes", items: [
        "Detergente en polvo | Ace; Ariel; Roma; Blanca Nieves; Foca; Carisma", "Detergente líquido | Ariel; Roma; Blanca Nieves; Foca; Más Color",
        "Detergente líquido Zote | Azul; Rosa; Blanco", "Suavizante | Suavitel; Downy; Ensueño; Carisma; Vel Rosita", "Jabón de lavandería Zote | 400 g; 200 g", "Jabón de lavandería Lirio | 400 g; 200 g"] },
      { nombre: "Cloro, limpiadores y jarciería", items: [
        "Cloro Cloralex | Normal; Gel", "Cloro | Clorox; Chinito", "Limpiador multiusos | Fabuloso; Pinol; Poett; Flash", "Lavatrastes líquido | Salvo; Axion", "Polvo Ajax Bicarbonato",
        "Fibra Scotch-Brite", "Fibra de alambre", "Pastilla sanitaria Flash", "Escoba | Abanico; Cepillo; Veneciana", "Trapeador | Hilaza; Pabilo; Magitel", "Pinzas para ropa", "Tendedero plástico"] },
      { nombre: "Papel higiénico, servilletas y desechables", items: [
        "Papel higiénico | Pétalo; Regio; Vogue; Premier; Big Roll", "Servilletas | Pétalo; Lys; Marli", "Servilletas taqueras", "Pañuelos Kleenex | Caja; Bolsillo", "Servitoalla Elite", "Papel aluminio | 50 m; 10.5 m; 7.5 m",
        "Vasos Reyma, del #4 al #16", "Vasos térmicos, del #6 al #32", "Charolas térmicas", "Platos pozoleros", "Cucharas desechables", "Tenedores desechables", "Bolsa camiseta | Negra; De color", "Bolsa Poliseda en rollo | 1 kg; 2 kg; 3 kg"] }
    ] },
    { id: "higiene", nombre: "Higiene personal, botiquín y varios", corto: "Higiene y botiquín", grupos: [
      { nombre: "Cuidado personal y bebé", items: [
        "Shampoo | Pantene; Head & Shoulders; Sedal; Savile; Caprice; Palmolive", "Enjuague Vanart", "Crema para peinar | Pantene; Sedal", "Gel para el cabello | Xtreme; Ego; Super Wet",
        "Jabón de tocador | Palmolive; Escudo; Dove; Camay; Lirio; Zest", "Jabón líquido para manos | Blumen; Murano", "Pasta dental Colgate", "Cepillo dental Colgate", "Crema corporal | Hinds; Real",
        "Desodorante | Axe; Dove; Rexona; Old Spice; Speed Stick; Obao", "Rastrillo | Gillette Prestobarba; Bic Confort; Lord", "Toallas femeninas | Saba; Kotex; Naturella", "Pañales | BB Tips; Soft Tails", "Toallas húmedas | Bebin; Baby Sky"] },
      { nombre: "Botiquín", items: [
        "Analgésicos | Tempra; Paracetamol; Ibuprofeno; Naproxeno; Aspirina; Cafiaspirina; Mejoral; Alliviax; Buscapina; Sedalmerck",
        "Antigripales y garganta | XL-3; Tabcin; Desenfriol; Next; Contac; Graneodin; Vick VapoRub; Vick Pyrena", "Estomacales | Pepto-Bismol; Alka-Seltzer; Sal de Uvas; Omeprazol",
        "Curación | Alcohol; Agua oxigenada; Curitas; Gasas; Algodón; Jeringas", "Aceites Jaloma", "Talco Mennen", "Preservativos Sico"] },
      { nombre: "Mascotas y varios", items: [
        "Croquetas para perro | Pedigree adulto; Pedigree cachorro; Woow; Guff; Che Perro", "Croquetas para gato | Whiskas; Felicat", "Insecticida Raid | Aerosol; Laminillas; Raidolitos", "Laminillas Vape contra mosquitos",
        "Pilas Duracell | AA; AAA", "Pilas Eveready | AA; AAA", "Encendedor BIC", "Cerillos", "Veladora | Luz Eterna; De vaso", "Focos Alfelco", "Carbón", "Kola Loka"] }
    ] }
  ];

  var n = 0;
  CATALOGO.forEach(function (s) { s.grupos.forEach(function (g) { g.items = g.items.map(function (t) {
    var p = t.split("|").map(function (x) { return x.trim(); });
    return { id: "p" + (++n), nombre: p[0], opciones: p[1] ? p[1].split(";").map(function (x) { return x.trim(); }) : [], unidad: p[2] || "pieza", grupo: g.nombre };
  }); }); });

  var api = { NEGOCIO: NEGOCIO, CATALOGO: CATALOGO, total: n };
  if (typeof module === "object" && module.exports) module.exports = api; else raiz.RUBI = api;
})(typeof self !== "undefined" ? self : this);
