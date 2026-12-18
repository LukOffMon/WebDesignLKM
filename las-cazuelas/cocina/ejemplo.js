// Menú de MUESTRA para presentar la idea (cocina/?ejemplo). Platillos y precios inventados:
// la página lo marca como ejemplo y no deja enviar pedidos. El menú real lo publica el dueño.
const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());

export const EJEMPLO = {
  hoy,
  ajustes: {
    cocina: {
      fijos: [
        {
          id: 'bebidas',
          nombre: 'Bebidas',
          items: [
            { id: 'agua-dia', nombre: 'Agua del día', precio: 20, detalle: 'Litro' },
            { id: 'refresco', nombre: 'Refresco', precio: 28 },
          ],
        },
        { id: 'extras', nombre: 'Extras', items: [{ id: 'tortillas', nombre: 'Tortillas extra', precio: 10, detalle: 'Medio kilo' }] },
      ],
    },
  },
  menu: {
    nota: 'Hoy hay mole de olla con su tortilla hecha a mano.',
    corrida: { activa: true, precio: 85, incluye: 'Sopa, guisado con arroz y frijoles, tortillas y agua del día' },
    categorias: [
      {
        id: 'sopas',
        nombre: 'Sopas y caldos',
        items: [
          { id: 'sopas-fideo', nombre: 'Sopa de fideo', precio: 35 },
          { id: 'sopas-arroz', nombre: 'Arroz rojo', precio: 30 },
          { id: 'sopas-consome', nombre: 'Consomé de pollo', precio: 40, agotado: true },
        ],
      },
      {
        id: 'guisados',
        nombre: 'Guisados',
        nota: 'La orden lleva arroz, frijoles y tortillas.',
        items: [
          { id: 'guisados-mole', nombre: 'Pollo en mole', precio: 75 },
          { id: 'guisados-chile', nombre: 'Chile relleno de queso', precio: 70 },
          { id: 'guisados-bistec', nombre: 'Bistec a la mexicana', precio: 80 },
          { id: 'guisados-tinga', nombre: 'Tinga de pollo', precio: 70 },
        ],
      },
      { id: 'postres', nombre: 'Postres', items: [{ id: 'postres-arroz', nombre: 'Arroz con leche', precio: 25 }] },
    ],
  },
  manana: {
    corrida: { activa: true, precio: 85 },
    categorias: [
      { id: 'sopas', nombre: 'Sopas y caldos', items: [{ id: 'sopas-verduras', nombre: 'Sopa de verduras', precio: 35 }] },
      { id: 'guisados', nombre: 'Guisados', items: [{ id: 'guisados-pipian', nombre: 'Pipián verde', precio: 75 }, { id: 'guisados-albondigas', nombre: 'Albóndigas en chipotle', precio: 75 }] },
    ],
  },
};
