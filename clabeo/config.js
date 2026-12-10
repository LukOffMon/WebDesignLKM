// Datos del distribuidor y del negocio. Lo que diga null está "por confirmar".
export const CONFIG = {
  marca: 'Clabeo',
  distribuidor: null,          // nombre del distribuidor, por confirmar
  whatsapp: null,              // 10 dígitos, por confirmar; nunca inventar
  ciudad: null,                // por confirmar
  baseURL: 'https://lukoffmon.github.io/WebDesignLKM/clabeo/',
  descargaLibre: true,         // el cliente descarga su PNG (con marca de agua)
  paquetes: [
    { id: 'digital', nombre: 'Solo digital', precio: null,
      incluye: ['Tarjeta en PNG para WhatsApp y estados', 'Enlace público con botones de copiar', 'QR personalizado con tu logo'] },
    { id: 'placa', nombre: 'Digital + placa', precio: null, destacado: true,
      incluye: ['Todo lo de Solo digital', 'Placa de mostrador impresa', 'Ajustes de diseño incluidos'] },
    { id: 'negocio', nombre: 'Negocio multicuenta', precio: null,
      incluye: ['Hasta 4 cuentas en una tarjeta', 'Placas para cada caja o sucursal', 'Cambios cuando cambies de banco'] },
  ],
  placas: [
    { id: 'acrilico', nombre: 'Acrílico', tamanos: ['10 × 15 cm', '15 × 20 cm'] },
    { id: 'pvc', nombre: 'PVC rígido', tamanos: ['10 × 15 cm', '15 × 20 cm'] },
    { id: 'sticker', nombre: 'Sticker', tamanos: ['10 × 15 cm'] },
  ],
};

export function enlaceWhatsApp(texto) {
  if (!CONFIG.whatsapp) return null;
  return `https://wa.me/52${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
}
