// Menú de la cenaduría, tal como aparece en el cartel.
const GUISADOS = ['Deshebrada', 'Chicharrón duro', 'Prensado verde', 'Patas curtidas', 'Huitlacoche', 'Cueritos'];

export const categorias = [
  {
    id: 'pozole',
    nombre: 'Pozole Rojo',
    nota: 'El de la casa, en cuatro tamaños.',
    items: [
      { id: 'pozole-mini', nombre: 'Pozole Mini', precio: 50 },
      { id: 'pozole-chico', nombre: 'Pozole Chico', precio: 70 },
      { id: 'pozole-mediano', nombre: 'Pozole Mediano', precio: 85 },
      { id: 'pozole-grande', nombre: 'Pozole Grande', precio: 100, destacado: true },
    ],
  },
  {
    id: 'enchiladas',
    nombre: 'Enchiladas',
    nota: 'Orden de 5 piezas.',
    items: [
      { id: 'ench-rojas', nombre: 'Enchiladas Rojas', detalle: 'Orden de 5 piezas', precio: 70 },
      { id: 'ench-verdes', nombre: 'Enchiladas Verdes', detalle: 'Orden de 5 piezas', precio: 70 },
    ],
  },
  {
    id: 'dorados',
    nombre: 'Tacos y Flautas',
    nota: 'Orden de 5 piezas, bien doraditos.',
    items: [
      { id: 'tacos-dorados', nombre: 'Tacos Dorados', detalle: 'Orden de 5 piezas', precio: 70 },
      { id: 'flautas', nombre: 'Flautas Doradas', detalle: 'Orden de 5 piezas', precio: 70 },
    ],
  },
  {
    id: 'sopes',
    nombre: 'Sopes y Tostadas',
    nota: 'Elige tu guisado.',
    items: [
      {
        id: 'sopes',
        nombre: 'Orden de Sopes',
        detalle: '3 piezas',
        precio: 75,
        opcion: { titulo: 'Estilo', valores: ['Tradicional', 'De cueritos'] },
      },
      {
        id: 'tostada',
        nombre: 'Tostada',
        detalle: 'Deshebrada, cueritos o pata',
        precio: 40,
        opcion: { titulo: 'Guisado', valores: ['Deshebrada', 'Cueritos', 'Pata'] },
      },
    ],
  },
  {
    id: 'quesadillas',
    nombre: 'Quesadillas',
    nota: 'Sencilla o con el guisado que más te guste.',
    items: [
      { id: 'quesa-sencilla', nombre: 'Quesadilla Sencilla', precio: 40 },
      {
        id: 'quesa-guisado',
        nombre: 'Quesadilla con Guisado',
        precio: 45,
        opcion: { titulo: 'Guisado', valores: GUISADOS },
        destacado: true,
      },
    ],
  },
  {
    id: 'tamales',
    nombre: 'Tamales',
    nota: 'Por pieza. Pide los que quieras.',
    items: [
      { id: 'tamal-rojo', nombre: 'Tamal Rojo', precio: 20 },
      { id: 'tamal-verde', nombre: 'Tamal Verde', precio: 20 },
      { id: 'tamal-molcajete', nombre: 'Tamal de Molcajete', precio: 20 },
      { id: 'tamal-rajas', nombre: 'Tamal de Rajas con Queso', precio: 20 },
      { id: 'tamal-frito', nombre: 'Tamal Frito', precio: 20 },
    ],
  },
  {
    id: 'extras',
    nombre: 'Guisados Extra',
    nota: 'Agrégale más sabor a tu platillo.',
    items: GUISADOS.map((g, i) => ({ id: `extra-${i}`, nombre: `Extra de ${g.toLowerCase()}`, precio: 15 })),
  },
  {
    id: 'bebidas',
    nombre: 'Bebidas',
    nota: 'Para acompañar.',
    items: [
      { id: 'agua', nombre: 'Agua Fresca', detalle: 'Con refill', precio: 20 },
      { id: 'refresco', nombre: 'Refresco', precio: 28 },
    ],
  },
];

export const itemsPorId = new Map(categorias.flatMap((c) => c.items.map((it) => [it.id, it])));
