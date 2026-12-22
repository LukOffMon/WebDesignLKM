/* Crispy Club: todo el contenido del sitio. Cambia aquí un precio y corre: node crispy-club/_tools/generar.cjs
   Precios leídos de las 3 pantallas del local (fotos del 22 dic. 2026). */
var CRISPY = {
  negocio: {
    nombre: 'Crispy Club', giro: 'Pollo Frito',
    zona: 'Centro de Jesús María, Aguascalientes',
    direccion: '',   // por confirmar: al ponerla aparece en «Visítanos»
    maps: '',        // enlace de Google Maps: al ponerlo aparece «Cómo llegar»
    whatsapp: '',    // 10 dígitos: al ponerlo aparece «Enviar por WhatsApp»
    instagram: '', facebook: '',
    abre: '11:00', cierra: '21:50', huso: 'America/Mexico_City',
    precios: '22 de diciembre de 2026'
  },
  menu: [
    { id: 'combos', nombre: 'Combos de pollo', lema: 'Pollo que siempre da gusto', items: [
      { id: 'pz1', nombre: 'Pieza individual', precio: 35, pz: 1, incluye: ['1 pieza de pollo'] },
      { id: 'pz2', nombre: 'Combo 2 pz', precio: 109, pz: 2, incluye: ['Papas individual', '1 bisquet', '1 refresco 355 ml', '1 dip'], pon: { papaI: 1, bisquet: 1, chico: 1, dip: 1 } },
      { id: 'pz3', nombre: 'Combo 3 pz', precio: 139, pz: 3, incluye: ['Papas individual', '1 bisquet', '1 refresco 355 ml', '1 dip'], pon: { papaI: 1, bisquet: 1, chico: 1, dip: 1 } },
      { id: 'pz4', nombre: 'Combo 4 pz', precio: 199, pz: 4, incluye: ['1 ensalada o puré mediano', '2 bisquets', '1 papa individual', '1 refresco 350 ml', '2 dips'], pon: { pureM: 1, bisquet: 2, papaI: 1, chico: 1, dip: 2 } },
      { id: 'pz8', nombre: 'Combo 8 pz', precio: 289, pz: 8, incluye: ['Ensalada o puré grande', 'Papa familiar', '3 bisquets', '1 refresco 1.5 litros', '2 dips'], pon: { pureG: 1, papaF: 1, bisquet: 3, grande: 1, dip: 2 } },
      { id: 'pz12', nombre: 'Combo 12 pz', precio: 389, pz: 12, incluye: ['Ensalada y puré grande', 'Papa familiar', '4 bisquets', '1 refresco 1.5 litros', '3 dips'], pon: { pureG: 1, ensG: 1, papaF: 1, bisquet: 4, grande: 1, dip: 3 } }
    ] },
    { id: 'hamburguesas', nombre: 'Hamburguesas', lema: 'El mismo sabor que te encanta', items: [
      { id: 'h1', nombre: 'Hamburguesa sencilla', precio: 99 },
      { id: 'h2', nombre: 'Hamburguesa combo', precio: 139, incluye: ['Hamburguesa', 'Papa individual', 'Refresco 350 ml'] },
      { id: 'h3', nombre: 'Hamburguesas 3x2', precio: 198, incluye: ['3 hamburguesas sencillas'], promo: true }
    ] },
    { id: 'snacks', nombre: 'Snacks', lema: 'Más crunch, más sabor', items: [
      { id: 'boneless', nombre: 'Boneless con papas', precio: 139, salsas: ['Hot', 'BBQ'] },
      { id: 'alitas', nombre: 'Alitas con papas', precio: 139, salsas: ['Hot', 'BBQ'] }
    ] },
    { id: 'guarniciones', nombre: 'Guarniciones y complementos', items: [
      { id: 'papai', nombre: 'Papas individual', precio: 45 },
      { id: 'papaf', nombre: 'Papa familiar', precio: 70 },
      { id: 'purem', nombre: 'Puré mediano', precio: 35 },
      { id: 'pureg', nombre: 'Puré grande', precio: 59 },
      { id: 'macm', nombre: 'Macarrón mediano', precio: 35 },
      { id: 'macg', nombre: 'Macarrón grande', precio: 59 },
      { id: 'bisquet', nombre: 'Bisquet', precio: 12 },
      { id: 'dip', nombre: 'Dip individual', precio: 15 }
    ] },
    { id: 'bebidas', nombre: 'Bebidas', items: [
      { id: 'malteada', nombre: 'Malteada', precio: 39 },
      { id: 'ref15', nombre: 'Refresco 1.5 litros', precio: 39 },
      { id: 'ref355', nombre: 'Refresco 355 ml', precio: 25 },
      { id: 'valle', nombre: 'Jugo Valle', precio: 20 },
      { id: 'ciel', nombre: 'Agua Ciel', precio: 18 },
      { id: 'pulpy', nombre: 'Jugo Pulpy', precio: 22 }
    ] },
    { id: 'helados', nombre: 'Helados', lema: 'El final perfecto siempre sabe mejor', items: [
      { id: 'helado', nombre: 'Helado sencillo', precio: 17 },
      { id: 'helado2', nombre: '2 helados', precio: 30 },
      { id: 'sundae', nombre: 'Sundae', precio: 25 }
    ] },
    { id: 'frost', nombre: 'Frost', items: [
      { id: 'foreo', nombre: 'Frost de Oreo', precio: 59 },
      { id: 'flimon', nombre: 'Frost de pay de limón', precio: 59 },
      { id: 'fplatano', nombre: 'Frost de plátano', precio: 59 }
    ] }
  ]
};
CRISPY.item = {}; CRISPY.menu.forEach(function (c) { c.items.forEach(function (i) { i.cat = c.id; CRISPY.item[i.id] = i; }); });
if (typeof module !== 'undefined') module.exports = CRISPY;
