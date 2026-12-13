// Catálogo de bancos y validaciones de datos bancarios (México).
// Clave = primeros 3 dígitos de la CLABE (catálogo de participantes SPEI de Banxico).
// Solo se incluyen claves confirmadas; los bancos sin clave se eligen a mano.

export const BANCOS = [
  { clave: '002', nombre: 'Banamex' },
  { clave: '012', nombre: 'BBVA' },
  { clave: '014', nombre: 'Santander' },
  { clave: '021', nombre: 'HSBC' },
  { clave: '030', nombre: 'BanBajío' },
  { clave: '036', nombre: 'Inbursa' },
  { clave: '042', nombre: 'Mifel' },
  { clave: '044', nombre: 'Scotiabank' },
  { clave: '058', nombre: 'Banregio / Hey Banco' },
  { clave: '059', nombre: 'Invex' },
  { clave: '062', nombre: 'Afirme' },
  { clave: '072', nombre: 'Banorte' },
  { clave: '127', nombre: 'Banco Azteca' },
  { clave: '130', nombre: 'Compartamos' },
  { clave: '137', nombre: 'BanCoppel' },
  { clave: '166', nombre: 'Banco del Bienestar' },
  { clave: '638', nombre: 'Nu' },
  { clave: '646', nombre: 'STP' },
  { clave: '722', nombre: 'Mercado Pago' },
  { clave: '728', nombre: 'Spin by OXXO' },
];

// Instituciones frecuentes cuya clave no se incluye: se eligen a mano.
export const OTROS_BANCOS = ['Klar', 'Stori', 'Albo', 'Ualá', 'Otro'];

export const soloDigitos = (texto = '') => String(texto).replace(/\D/g, '');

export function digitoControlCLABE(primeros17) {
  const pesos = [3, 7, 1];
  let suma = 0;
  for (let i = 0; i < 17; i++) suma += (Number(primeros17[i]) * pesos[i % 3]) % 10;
  return (10 - (suma % 10)) % 10;
}

export function validarCLABE(valor) {
  const d = soloDigitos(valor);
  if (d.length !== 18) return false;
  return digitoControlCLABE(d.slice(0, 17)) === Number(d[17]);
}

export function bancoDeCLABE(valor) {
  const d = soloDigitos(valor);
  if (d.length < 3) return null;
  return BANCOS.find((b) => b.clave === d.slice(0, 3))?.nombre ?? null;
}

export function luhn(valor) {
  const d = soloDigitos(valor);
  if (d.length < 12) return false;
  let suma = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9; }
    suma += n;
  }
  return suma % 10 === 0;
}

export const validarTarjeta = (valor) => soloDigitos(valor).length === 16 && luhn(valor);

// 002 010 07777777777 1  (banco · plaza · cuenta · control)
export function formatearCLABE(valor) {
  const d = soloDigitos(valor);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 17), d.slice(17, 18)].filter(Boolean).join(' ');
}

export const formatearTarjeta = (valor) => (soloDigitos(valor).match(/.{1,4}/g) || []).join(' ');

export function formatearCuenta(valor) {
  const d = soloDigitos(valor);
  return d.length > 4 ? (d.match(/.{1,4}/g) || []).join(' ') : d;
}

// Avisos para datos que nunca se comparten (CVV, vencimiento, NIP).
export function avisoDatoSensible(valor = '') {
  const t = String(valor).trim();
  if (!t) return null;
  if (/^\d{3,4}$/.test(t)) return 'Parece un CVV o NIP. Este dato no se comparte nunca.';
  if (/\b(0[1-9]|1[0-2])\s*\/\s*\d{2}\b/.test(t)) return 'Parece una fecha de vencimiento. Este dato no se comparte nunca.';
  if (/\b(nip|cvv|cvc|contraseña|password|token)\b/i.test(t)) return 'Este dato no se comparte nunca.';
  return null;
}

export function mensajeCLABE(valor) {
  const d = soloDigitos(valor);
  if (!d) return null;
  if (d.length < 18) return `Faltan ${18 - d.length} dígitos`;
  if (d.length > 18) return 'La CLABE tiene 18 dígitos exactos';
  return validarCLABE(d) ? null : 'Revisa la CLABE: el último dígito no coincide';
}

export function mensajeTarjeta(valor) {
  const d = soloDigitos(valor);
  if (!d) return null;
  if (d.length !== 16) return `La tarjeta tiene 16 dígitos (llevas ${d.length})`;
  return luhn(d) ? null : 'Revisa el número de tarjeta: no es válido';
}
