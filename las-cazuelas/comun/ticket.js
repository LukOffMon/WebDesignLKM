import { negocio, clabeAgrupada } from './negocio.js';

// 28 columnas: lo que cabe en una burbuja de WhatsApp en un teléfono sin que se rompan las líneas.
export const ANCHO = 28;

const repetir = (c, n = ANCHO) => c.repeat(Math.max(0, n));
const centro = (t) => {
  const s = t.slice(0, ANCHO);
  const izq = Math.floor((ANCHO - s.length) / 2);
  return (repetir(' ', izq) + s).trimEnd();
};
const lados = (izq, der) => {
  const espacio = ANCHO - izq.length - der.length;
  return espacio >= 1 ? izq + repetir(' ', espacio) + der : `${izq}\n${repetir(' ', ANCHO - der.length)}${der}`;
};
// Parte un texto en renglones de `ancho`, con sangría en todos.
const envolver = (texto, sangria = 0, ancho = ANCHO) => {
  const util = ancho - sangria;
  const out = [];
  String(texto)
    .replace(/[`]/g, "'")
    .split(/\n+/)
    .forEach((parrafo) => {
      let linea = '';
      parrafo
        .split(/\s+/)
        .filter(Boolean)
        .forEach((palabra) => {
          let p = palabra;
          while (p.length > util) {
            if (linea) {
              out.push(linea);
              linea = '';
            }
            out.push(p.slice(0, util));
            p = p.slice(util);
          }
          if (!linea) linea = p;
          else if (linea.length + 1 + p.length <= util) linea += ` ${p}`;
          else {
            out.push(linea);
            linea = p;
          }
        });
      if (linea) out.push(linea);
    });
  return out.map((l) => repetir(' ', sangria) + l);
};

export const dinero = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const codigoBarras = (folio) => {
  const barras = ['||', '|', '| |', '|||', '|| |', ' |', '| ||', '|||', '| |', '||'];
  let s = '';
  for (const ch of folio.replace(/\D/g, '')) s += barras[Number(ch)] + ' ';
  return s.trim().slice(0, ANCHO - 2);
};

const ARTE = ['  )  )       )  )', ' (  (       (  (', ".-'--'-.  .-'--'-.", "(________)(________)", " '------'  '------'"];

export const crearFolio = (fecha = new Date(), prefijo = 'LC') => {
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  const n = String(Math.floor(1000 + Math.random() * 9000));
  return `${prefijo}-${mm}${dd}-${n}`;
};

/**
 * @param {object} p pedido: folio, fecha, cliente, telefono, entrega ('recoger'|'domicilio'),
 *   direccion, referencias, cuando ('ya'|'programado'), hora, pago ('efectivo'|'transferencia'),
 *   pagaCon, comentarios, origen, lineas [{nombre, opcion, nota, qty, precio}]
 */
export const crearTicket = (p) => {
  const L = [];
  const sep = (c = '-') => L.push(repetir(c));
  const todas = p.personas?.length ? p.personas.flatMap((x) => x.lineas) : p.lineas;
  const total = todas.reduce((s, l) => s + l.qty * l.precio, 0);
  const piezas = todas.reduce((s, l) => s + l.qty, 0);
  const fecha = p.fecha;
  const fechaTxt = `${String(fecha.getDate()).padStart(2, '0')}/${String(fecha.getMonth() + 1).padStart(2, '0')}/${fecha.getFullYear()}`;
  const horaTxt = `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')} hrs`;

  sep('=');
  ARTE.forEach((a) => L.push(centro(a)));
  L.push('');
  L.push(centro('L A S   C A Z U E L A S'));
  L.push(centro(p.subtitulo || 'El Buen Sabor'));
  L.push(centro(negocio.direccion.calle));
  L.push(centro(`${negocio.direccion.ciudad} ${negocio.direccion.cp}`));
  L.push(centro(`Tel. ${negocio.whatsappVisible}`));
  sep('=');
  L.push(centro('* TICKET DE PEDIDO *'));
  L.push('');
  L.push(lados('FOLIO', p.folio));
  L.push(lados('FECHA', fechaTxt));
  L.push(lados('HORA', horaTxt));
  sep();
  const campo = (k, v) => {
    const [primera, ...resto] = envolver(v, 0, ANCHO - 9);
    L.push(`${k.padEnd(9)}${primera ?? ''}`);
    resto.forEach((r) => L.push(repetir(' ', 9) + r));
  };
  campo('CLIENTE', p.cliente);
  if (p.telefono) campo('TEL.', p.telefono);
  campo('ENTREGA', p.entrega === 'domicilio' ? 'A domicilio' : 'Recoger en local');
  campo('CUANDO', p.cuando === 'programado' && p.hora ? `Programado ${p.hora}` : 'Lo antes posible');
  campo('PAGO', p.pago === 'transferencia' ? 'Transferencia' : 'Efectivo');
  if (p.origen) campo('VIA', p.origen);
  if (p.personas?.length) campo('GRUPO', `${p.personas.length} personas`);
  sep();
  L.push(lados('CANT DESCRIPCION', 'IMPORTE'));
  sep('.');
  const pintar = (lineas) =>
    lineas.forEach((l, i) => {
      const importe = dinero(l.qty * l.precio);
      const cant = `${String(l.qty).padStart(2)}x `;
      const anchoNombre = ANCHO - cant.length - importe.length - 1;
      const nombre = envolver(l.nombre, 0, anchoNombre);
      L.push(cant + nombre[0].padEnd(anchoNombre) + ' ' + importe);
      nombre.slice(1).forEach((n) => L.push(repetir(' ', cant.length) + n));
      if (l.opcion) envolver(`> ${l.opcion}`, cant.length).forEach((x) => L.push(x));
      if (l.nota) envolver(`* ${l.nota}`, cant.length).forEach((x) => L.push(x));
      if (l.qty > 1) L.push(`${repetir(' ', cant.length)}@ ${dinero(l.precio)} c/u`);
      if (i < lineas.length - 1) L.push('');
    });
  if (p.personas?.length) {
    // Pedido en grupo: una sección por persona con su subtotal (cuenta dividida).
    p.personas.forEach((per, i) => {
      if (i) L.push('');
      L.push(centro(`[ ${per.nombre.toUpperCase().slice(0, ANCHO - 4)} ]`));
      pintar(per.lineas);
      L.push(lados('', `Subtotal ${dinero(per.lineas.reduce((s, l) => s + l.qty * l.precio, 0))}`));
    });
  } else pintar(p.lineas);
  sep();
  L.push(lados('ARTICULOS', String(piezas)));
  L.push(lados('SUBTOTAL', dinero(total)));
  if (p.entrega === 'domicilio') L.push(lados('ENVIO', 'POR CONFIRMAR'));
  sep('=');
  L.push(lados('TOTAL', dinero(total)));
  sep('=');

  if (p.pago === 'efectivo' && Number(p.pagaCon) > 0) {
    L.push(lados('PAGA CON', dinero(p.pagaCon)));
    if (Number(p.pagaCon) >= total) L.push(lados('CAMBIO', dinero(Number(p.pagaCon) - total)));
    if (p.entrega === 'domicilio') L.push('(+ envio por confirmar)');
    sep();
  }
  if (p.pago === 'transferencia') {
    L.push(centro('PAGO POR TRANSFERENCIA'));
    L.push(lados('BANCO', negocio.transferencia.banco));
    L.push(lados('TITULAR', negocio.transferencia.titular));
    L.push(`CLABE ${clabeAgrupada()}`);
    envolver('Enviaré mi comprobante por este chat.').forEach((x) => L.push(x));
    sep();
  }
  if (p.entrega === 'domicilio') {
    L.push('ENTREGAR EN:');
    envolver(p.direccion, 1).forEach((x) => L.push(x));
    if (p.referencias) {
      L.push('REFERENCIAS:');
      envolver(p.referencias, 1).forEach((x) => L.push(x));
    }
    sep();
  }
  if (p.comentarios) {
    L.push('COMENTARIOS:');
    envolver(p.comentarios, 1).forEach((x) => L.push(x));
    sep();
  }
  L.push('');
  L.push(centro('GRACIAS POR TU PREFERENCIA'));
  L.push(centro('Sabores tradicionales'));
  L.push(centro('Ingredientes frescos'));
  L.push(centro('Preparados con amor'));
  L.push('');
  L.push(centro(codigoBarras(p.folio)));
  L.push(centro(p.folio));
  sep('=');
  return { texto: L.join('\n'), total, piezas };
};

// Mensaje final: el ticket va en bloque monoespaciado; los enlaces fuera, para que se puedan tocar.
export const crearMensaje = (p, ticket) => {
  const partes = [`Hola, quiero hacer este pedido (folio ${p.folio}):`, '```', ticket, '```'];
  if (p.ubicacion) partes.push(`Mi ubicacion: https://maps.google.com/?q=${p.ubicacion.lat},${p.ubicacion.lng}`);
  return partes.join('\n');
};

export const urlWhatsApp = (mensaje) => `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(mensaje)}`;

// Ticket para pedir un sitio a LKM'r desde el crédito del pie de página.
export const crearTicketContacto = (c, fecha = new Date()) => {
  const L = [];
  const sep = (ch = '-') => L.push(repetir(ch));
  sep('=');
  L.push(centro("L K M ' R"));
  L.push(centro('Diseño web · Aguascalientes'));
  sep('=');
  L.push(centro('* SOLICITUD DE SITIO *'));
  L.push('');
  L.push(lados('FECHA', `${String(fecha.getDate()).padStart(2, '0')}/${String(fecha.getMonth() + 1).padStart(2, '0')}/${fecha.getFullYear()}`));
  L.push(lados('VISTO EN', 'Las Cazuelas'));
  sep();
  const campo = (k, v) => {
    if (!v) return;
    L.push(`${k}:`);
    envolver(v, 1).forEach((x) => L.push(x));
  };
  campo('NOMBRE', c.nombre);
  campo('NEGOCIO', c.negocio);
  if (c.necesita?.length) {
    L.push('NECESITO:');
    c.necesita.forEach((n) => envolver(`[x] ${n}`, 1).forEach((x) => L.push(x)));
  }
  campo('MENSAJE', c.mensaje);
  sep();
  L.push(centro('Quiero un sitio como este'));
  sep('=');
  return L.join('\n');
};
