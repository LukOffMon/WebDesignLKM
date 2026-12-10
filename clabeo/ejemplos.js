// Tarjetas de ejemplo (datos ficticios, CLABE con dígito de control válido).
import { estadoInicial, disenoDeTema } from './plantillas.js';

function ejemplo(id, datos, cuentas, tema, plantilla, extra = {}) {
  const e = estadoInicial();
  e.slug = id;
  e.ejemplo = true;
  e.datos = { ...e.datos, ...datos };
  e.cuentas = cuentas;
  e.diseno = { ...disenoDeTema(tema, plantilla), ...extra };
  e.qr = { ...e.qr, frente: e.diseno.colores.texto === '#FFFFFF' ? '#111111' : e.diseno.colores.texto };
  return e;
}

export const EJEMPLOS = [
  ejemplo('taqueria-don-chuy-7k3q',
    { negocio: 'Taquería Don Chuy', titular: 'Jesús Ramírez López', giro: 'Tacos al pastor y de suadero', telefono: '4491234567', concepto: 'Tu nombre + pedido', mensaje: 'Envía tu comprobante por WhatsApp' },
    [{ banco: 'BBVA', clabe: '012180012345678909', tarjeta: '4152313800123452', cuenta: '', alias: '' }],
    'taqueria', 'clasica'),
  ejemplo('barberia-el-filo-m2pd',
    { negocio: 'Barbería El Filo', titular: 'Marco Antonio Delgado', giro: 'Cortes y barba', telefono: '4497654321', red: '@barberiaelfilo', concepto: 'Corte + fecha', mensaje: '' },
    [{ banco: 'Banorte', clabe: '072180009876543213', tarjeta: '', cuenta: '', alias: '' }],
    'barberia', 'vertical'),
  ejemplo('cafe-la-esquina-x8rt',
    { negocio: 'Café La Esquina', titular: 'Laura Méndez Ruiz', giro: 'Café de especialidad', telefono: '', concepto: 'Número de pedido', mensaje: 'Gracias por tu visita' },
    [{ banco: 'Mercado Pago', clabe: '722969001234567892', tarjeta: '', cuenta: '', alias: '' }],
    'cafe', 'placa', { mostrar: { ...disenoDeTema('cafe').mostrar, qr: true } }),
  ejemplo('xv-sofia-c4nz',
    { negocio: 'Mis XV · Sofía', titular: 'Patricia Gómez Torres', giro: 'Cooperación para la fiesta', concepto: 'Tu nombre', mensaje: '¡Gracias por acompañarme!' },
    [{ banco: 'Nu', clabe: '638180004567890122', tarjeta: '', cuenta: '', alias: '' }],
    'fiesta', 'qr'),
  ejemplo('lic-ana-torres-q9vw',
    { negocio: '', titular: 'Lic. Ana Torres', giro: 'Contadora pública', telefono: '4495550199', red: 'ana@ejemplo.mx', concepto: 'Honorarios + mes', mensaje: '' },
    [{ banco: 'BanCoppel', clabe: '137180005556667772', tarjeta: '', cuenta: '', alias: '' }],
    'profesional', 'presentacion'),
  ejemplo('abarrotes-lupita-h6js',
    { negocio: 'Abarrotes Lupita', titular: 'Guadalupe Hernández', giro: 'Tienda de la esquina', telefono: '4491112233', concepto: 'Tu nombre', mensaje: '' },
    [
      { banco: 'BBVA', clabe: '012180012345678909', tarjeta: '', cuenta: '', alias: 'Mostrador' },
      { banco: 'Mercado Pago', clabe: '722969001234567892', tarjeta: '', cuenta: '', alias: 'Pedidos' },
    ],
    'panaderia', 'multicuenta'),
];
