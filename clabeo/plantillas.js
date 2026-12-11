// Plantillas (estructura), temáticas (estilo) y utilidades de color.

export const FUENTES = [
  { id: 'Bricolage Grotesque', nombre: 'Bricolage', peso: 800 },
  { id: 'Inter', nombre: 'Inter', peso: 700 },
  { id: 'JetBrains Mono', nombre: 'Mono', peso: 700 },
  { id: 'Fraunces', nombre: 'Fraunces', peso: 700 },
  { id: 'Pacifico', nombre: 'Pacifico', peso: 400 },
  { id: 'Bebas Neue', nombre: 'Bebas', peso: 400 },
  { id: 'League Spartan', nombre: 'Spartan', peso: 800 },
  { id: 'Montserrat', nombre: 'Montserrat', peso: 900 },
  { id: 'Oswald', nombre: 'Oswald', peso: 700 },
];

export const PATRONES = [
  { id: 'ninguno', nombre: 'Ninguno' },
  { id: 'puntos', nombre: 'Puntos' },
  { id: 'lineas', nombre: 'Líneas' },
  { id: 'papel', nombre: 'Papel picado' },
  { id: 'cuadros', nombre: 'Cuadros' },
  { id: 'ondas', nombre: 'Ondas' },
];

// Cada plantilla es una combinación de reglas que el motor sabe dibujar.
// encabezado: banda | simple | logoArriba | nombre
// numeros: plano | caja | ticket | pastilla
// marco: ninguno | grueso | ticket | panel | linea
export const PLANTILLAS = [
  // Estándar Clabeo: composición fija para placas impresas (ver ESTANDAR.md).
  { id: 'estandar', nombre: 'Estándar Clabeo (placa)', alinear: 'centro', encabezado: 'banda', numeros: 'caja', marco: 'ninguno', qr: true, estandar: true },
  { id: 'clasica', nombre: 'Clásica', alinear: 'izq', encabezado: 'banda', numeros: 'plano', marco: 'ninguno', qr: false },
  { id: 'vertical', nombre: 'Vertical', alinear: 'centro', encabezado: 'logoArriba', numeros: 'caja', marco: 'ninguno', qr: false },
  { id: 'minimal', nombre: 'Minimal', alinear: 'izq', encabezado: 'simple', numeros: 'plano', marco: 'linea', qr: false, sinPatron: true },
  { id: 'ticket-placa', nombre: 'Ticket (placa)', alinear: 'centro', encabezado: 'simple', numeros: 'ticket', marco: 'ticket', qr: true, ticketPlaca: true },
  { id: 'ticket', nombre: 'Ticket', alinear: 'centro', encabezado: 'simple', numeros: 'ticket', marco: 'ticket', qr: false, todoMono: true },
  { id: 'placa', nombre: 'Placa de mostrador', alinear: 'centro', encabezado: 'logoArriba', numeros: 'caja', marco: 'grueso', qr: true, titular: 'PAGA AQUÍ CON TRANSFERENCIA' },
  { id: 'fondo', nombre: 'Fondo con patrón', alinear: 'izq', encabezado: 'simple', numeros: 'plano', marco: 'panel', qr: false, patronFuerte: true },
  { id: 'qr', nombre: 'QR protagonista', alinear: 'centro', encabezado: 'simple', numeros: 'pastilla', marco: 'ninguno', qr: true, qrGrande: true },
  { id: 'multicuenta', nombre: 'Multicuenta', alinear: 'izq', encabezado: 'banda', numeros: 'caja', marco: 'ninguno', qr: false, multi: true },
  { id: 'presentacion', nombre: 'Tarjeta de presentación', alinear: 'izq', encabezado: 'nombre', numeros: 'plano', marco: 'linea', qr: false, contactoArriba: true },
  { id: 'banner', nombre: 'Banner WhatsApp', alinear: 'izq', encabezado: 'simple', numeros: 'pastilla', marco: 'ninguno', qr: false, banner: true },
];

const tema = (id, nombre, colores, extra) => ({ id, nombre, colores, ...extra });

export const TEMAS = [
  tema('taqueria', 'Taquería', { primario: '#D7263D', secundario: '#F4A300', fondo: '#FFF4E0', fondo2: '#FFE3B8', texto: '#2B1B0E' },
    { degradado: 'lineal', angulo: 160, patron: 'papel', patronOpacidad: 0.9, fuenteTitulo: 'Bebas Neue', fuenteDatos: 'Inter', radio: 28 }),
  tema('cafe', 'Café', { primario: '#6F4E37', secundario: '#C8A27C', fondo: '#F3EAE0', fondo2: '#E7D6C3', texto: '#3B2A20' },
    { degradado: 'lineal', angulo: 135, patron: 'ondas', patronOpacidad: 0.12, fuenteTitulo: 'Fraunces', fuenteDatos: 'Inter', radio: 24 }),
  tema('panaderia', 'Panadería', { primario: '#C25E16', secundario: '#F2C14E', fondo: '#FFF8EE', fondo2: '#FCE9CC', texto: '#4A2C17' },
    { degradado: 'radial', angulo: 0, patron: 'puntos', patronOpacidad: 0.14, fuenteTitulo: 'Fraunces', fuenteDatos: 'Inter', radio: 32 }),
  tema('barberia', 'Barbería', { primario: '#C1121F', secundario: '#1D4E89', fondo: '#13161C', fondo2: '#1E2430', texto: '#F2F2F2' },
    { degradado: 'lineal', angulo: 180, patron: 'lineas', patronOpacidad: 0.1, fuenteTitulo: 'Bebas Neue', fuenteDatos: 'JetBrains Mono', radio: 12 }),
  tema('estetica', 'Estética y uñas', { primario: '#C2185B', secundario: '#F7B2C8', fondo: '#FFF0F5', fondo2: '#FBD9E6', texto: '#4A1D35' },
    { degradado: 'lineal', angulo: 120, patron: 'puntos', patronOpacidad: 0.16, fuenteTitulo: 'Pacifico', fuenteDatos: 'Inter', radio: 36 }),
  tema('boutique', 'Boutique', { primario: '#7A5A4D', secundario: '#D9C5B2', fondo: '#F7F3EF', fondo2: '#F7F3EF', texto: '#1E1E1E' },
    { degradado: 'ninguno', angulo: 0, patron: 'ninguno', patronOpacidad: 0.1, fuenteTitulo: 'Fraunces', fuenteDatos: 'Inter', radio: 8 }),
  tema('profesional', 'Profesional', { primario: '#1D4ED8', secundario: '#93C5FD', fondo: '#FFFFFF', fondo2: '#EEF3FF', texto: '#0F1E36' },
    { degradado: 'lineal', angulo: 200, patron: 'lineas', patronOpacidad: 0.05, fuenteTitulo: 'Inter', fuenteDatos: 'JetBrains Mono', radio: 18 }),
  tema('fiesta', 'Fiesta / XV años', { primario: '#FF4FA3', secundario: '#FFD23F', fondo: '#2A0F4F', fondo2: '#5B23A8', texto: '#FFFFFF' },
    { degradado: 'radial', angulo: 0, patron: 'papel', patronOpacidad: 0.95, fuenteTitulo: 'Pacifico', fuenteDatos: 'Inter', radio: 30 }),
  tema('boda', 'Boda', { primario: '#8C6E3F', secundario: '#E8DCC8', fondo: '#FFFDF8', fondo2: '#F6EFE2', texto: '#3A3530' },
    { degradado: 'lineal', angulo: 180, patron: 'ondas', patronOpacidad: 0.08, fuenteTitulo: 'Fraunces', fuenteDatos: 'Fraunces', radio: 4 }),
  tema('navidena', 'Navideña', { primario: '#C8102E', secundario: '#E7B75F', fondo: '#0F3D2E', fondo2: '#165741', texto: '#FDF6EC' },
    { degradado: 'lineal', angulo: 170, patron: 'puntos', patronOpacidad: 0.22, fuenteTitulo: 'Fraunces', fuenteDatos: 'Inter', radio: 22 }),
  tema('neon', 'Neón nocturno', { primario: '#00E5FF', secundario: '#FF2BD6', fondo: '#0A0A14', fondo2: '#1A0B2E', texto: '#E8F7FF' },
    { degradado: 'radial', angulo: 0, patron: 'cuadros', patronOpacidad: 0.07, fuenteTitulo: 'Bricolage Grotesque', fuenteDatos: 'JetBrains Mono', radio: 20 }),
  tema('negro-oro', 'Negro y oro', { primario: '#C9A54C', secundario: '#6B5420', fondo: '#0C0C0C', fondo2: '#1C170C', texto: '#F5E9C9' },
    { degradado: 'lineal', angulo: 145, patron: 'lineas', patronOpacidad: 0.08, fuenteTitulo: 'Fraunces', fuenteDatos: 'Inter', radio: 14 }),
];

export const temaPorId = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];
export const plantillaPorId = (id) => PLANTILLAS.find((p) => p.id === id) || PLANTILLAS[0];

// ---------- Estado ----------

export const MOSTRAR_CAMPOS = [
  ['negocio', 'Nombre del negocio'], ['titular', 'Titular'], ['banco', 'Banco'], ['clabe', 'CLABE'],
  ['tarjeta', 'Tarjeta'], ['cuenta', 'Número de cuenta'], ['concepto', 'Concepto'], ['mensaje', 'Mensaje'],
  ['contacto', 'Teléfono y redes'], ['logo', 'Logo'], ['qr', 'QR'],
];

export function disenoDeTema(idTema, plantilla = 'clasica') {
  const t = temaPorId(idTema);
  return {
    plantilla, tema: t.id,
    colores: { ...t.colores },
    degradado: t.degradado, angulo: t.angulo,
    patron: t.patron, patronOpacidad: t.patronOpacidad,
    fuenteTitulo: t.fuenteTitulo, fuenteDatos: t.fuenteDatos,
    radio: t.radio, sombra: true,
    logoTam: 1, logoPos: 'auto', logoForma: 'circulo',
    mostrar: Object.fromEntries(MOSTRAR_CAMPOS.map(([k]) => [k, k !== 'qr'])),
  };
}

export function estadoInicial() {
  return {
    version: 1,
    slug: '',
    publicado: false,
    sinMarca: false,
    datos: {
      titular: '', negocio: '', tipo: 'negocio', giro: '', logo: null, logoQR: null, cta: 'Paga con transferencia',
      telefono: '', red: '', concepto: '', mensaje: 'Envía tu comprobante por WhatsApp',
    },
    cuentas: [{ banco: '', clabe: '', tarjeta: '', cuenta: '', alias: '' }],
    diseno: disenoDeTema('taqueria', 'clasica'),
    qr: { modulos: 'redondeado', ojos: 'redondeado', frente: '#2B1B0E', fondo: '#FFFFFF', logo: true, logoTam: 0.2, marco: true, marcoColor: null, textoMarco: 'Escanea para pagarme' },
  };
}

// ---------- Color ----------

export function hexARgb(hex) {
  let h = String(hex || '#000').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const rgbAHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();

export function luminancia(hex) {
  const [r, g, b] = hexARgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

export const textoSobre = (fondo) => (contraste(fondo, '#111111') >= contraste(fondo, '#FFFFFF') ? '#111111' : '#FFFFFF');

export function mezclar(a, b, t) {
  const [r1, g1, b1] = hexARgb(a);
  const [r2, g2, b2] = hexARgb(b);
  return rgbAHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export function alfa(hex, a) {
  const [r, g, b] = hexARgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

// Peor contraste del texto contra los fondos que puede pisar.
export function contrasteDiseno(diseno) {
  const { colores, degradado } = diseno;
  const fondos = degradado === 'ninguno' ? [colores.fondo] : [colores.fondo, colores.fondo2];
  return Math.min(...fondos.map((f) => contraste(colores.texto, f)));
}

export function arreglarContraste(diseno) {
  const c = { ...diseno.colores };
  const base = diseno.degradado === 'ninguno' ? c.fondo : mezclar(c.fondo, c.fondo2, 0.5);
  c.texto = luminancia(base) > 0.18 ? '#111111' : '#FFFFFF';
  let paso = 0;
  while (contrasteDiseno({ ...diseno, colores: c }) < 4.5 && paso++ < 20) {
    const objetivo = c.texto === '#111111' ? '#FFFFFF' : '#000000';
    c.fondo = mezclar(c.fondo, objetivo, 0.15);
    c.fondo2 = mezclar(c.fondo2, objetivo, 0.15);
  }
  return { ...diseno, colores: c };
}

function hslAHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbAHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

// Combinación aleatoria armónica que siempre pasa el contraste AA.
export function sorprendeme(disenoActual, azar = Math.random) {
  const h = Math.floor(azar() * 360);
  const oscuro = azar() < 0.4;
  const armonia = [150, 30, 180, 210][Math.floor(azar() * 4)];
  const fondo = oscuro ? hslAHex(h, 35, 9) : hslAHex(h, 60, 96);
  const fondo2 = oscuro ? hslAHex((h + 20) % 360, 40, 16) : hslAHex((h + 20) % 360, 65, 89);
  const colores = {
    primario: hslAHex(h, 72, oscuro ? 58 : 42),
    secundario: hslAHex((h + armonia) % 360, 70, oscuro ? 62 : 55),
    fondo, fondo2,
    texto: oscuro ? hslAHex(h, 30, 95) : hslAHex(h, 45, 14),
  };
  const elegir = (lista) => lista[Math.floor(azar() * lista.length)];
  const plantillasSimples = PLANTILLAS.filter((p) => !p.multi && !p.estandar && !p.ticketPlaca).map((p) => p.id);
  const nuevo = {
    ...disenoActual,
    plantilla: elegir(plantillasSimples),
    colores,
    degradado: elegir(['lineal', 'radial', 'ninguno']),
    angulo: Math.floor(azar() * 360),
    patron: elegir(PATRONES.map((p) => p.id)),
    patronOpacidad: 0.08 + azar() * 0.12,
    fuenteTitulo: elegir(FUENTES).id,
    fuenteDatos: elegir(['Inter', 'JetBrains Mono', 'Bricolage Grotesque']),
    radio: Math.floor(azar() * 40),
  };
  return contrasteDiseno(nuevo) < 4.5 ? arreglarContraste(nuevo) : nuevo;
}
