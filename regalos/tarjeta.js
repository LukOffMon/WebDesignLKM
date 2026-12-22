// Dibuja los QR y la tarjeta que se descarga al final. Cada regalo pone colores, título y arte.

let lib;
const cargarQR = () => (lib ??= new Promise((ok, mal) => {
  const s = document.createElement('script'); s.src = new URL('vendor/qrcode-generator.js', import.meta.url); s.onload = ok; s.onerror = mal; document.head.append(s);
}));

// Un QR con el enlace en modo byte y los datos en modo numérico (cabe 20 % más así).
export async function qrDe(parte, base) {
  await cargarQR();
  const corte = parte.lastIndexOf('.') + 1;
  const hacer = (version) => { const qr = globalThis.qrcode(version, 'L'); qr.addData(`${base}#${parte.slice(0, corte)}`, 'Byte'); qr.addData(parte.slice(corte), 'Numeric'); qr.make(); return qr; };
  // jsQR (el lector que usa iPhone) no sabe leer la versión 23, de 109 módulos: se salta a la 24.
  const qr = hacer(0);
  return qr.getModuleCount() === 109 ? hacer(24) : qr;
}

export function pintarQR(ctx, qr, x, y, lado, tinta = '#10201e') {
  const n = qr.getModuleCount(), m = Math.floor(lado / (n + 8)), o = Math.round((lado - m * n) / 2);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, lado, lado, 14) : ctx.rect(x, y, lado, lado); ctx.fill();
  ctx.fillStyle = tinta; ctx.beginPath();
  for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (qr.isDark(f, c)) ctx.rect(x + o + c * m, y + o + f * m, m, m);
  ctx.fill();
}

export const POR_TARJETA = 4; // con más, la compresión de WhatsApp deja algún código ilegible

// Devuelve una o más tarjetas PNG. Con respuestas de largo normal salen una o dos.
// estilo: { titulo, pie(n, año), papel, tinta, acento, filo, letraTitulo, letraTexto }; arte(ctx, W, alto)
export async function hacerTarjetas({ partes, base, contestadas, fecha, estilo: e, arte }) {
  await Promise.all([document.fonts.load(e.letraTitulo, 'á'), document.fonts.load(`500 40px ${e.letraTexto}`, 'á')]).catch(() => {});
  const hojas = [];
  for (let i = 0; i < partes.length; i += POR_TARJETA) hojas.push(partes.slice(i, i + POR_TARJETA));
  const blobs = [];
  for (const [h, hoja] of hojas.entries()) {
    const W = 1500, cols = hoja.length === 1 ? 1 : 2, filas = Math.ceil(hoja.length / cols);
    const lado = cols === 1 ? 1000 : 650, hueco = 40, arriba = 560;
    const H = arriba + filas * lado + (filas - 1) * hueco + 250;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    x.fillStyle = e.papel; x.fillRect(0, 0, W, H);
    if (arte) { x.save(); arte(x, W, 400); x.restore(); }
    x.strokeStyle = e.filo; x.lineWidth = 3; x.strokeRect(36, 36, W - 72, H - 72);
    x.textAlign = 'center'; x.fillStyle = e.acento; x.font = e.letraTitulo; x.fillText(e.titulo, W / 2, 500, W - 160);
    for (const [i, parte] of hoja.entries()) {
      const f = Math.floor(i / cols), sola = hoja.length - f * cols === 1 && cols === 2;
      const px = cols === 1 || sola ? (W - lado) / 2 : W / 2 + (i % 2 ? hueco / 2 : -lado - hueco / 2);
      pintarQR(x, await qrDe(parte, base), px, arriba + f * (lado + hueco), lado, e.tinta);
    }
    x.fillStyle = e.tinta; x.font = `500 44px ${e.letraTexto}`; x.fillText(e.pie(contestadas, fecha.slice(0, 4)), W / 2, H - 150, W - 160);
    x.font = `500 34px ${e.letraTexto}`; x.globalAlpha = 0.8;
    x.fillText(partes.length === 1 ? 'Escanea el código para leer' : hojas.length === 1 ? `Escanea los ${partes.length} códigos, en cualquier orden` : `Tarjeta ${h + 1} de ${hojas.length} · escanea todos los códigos`, W / 2, H - 94, W - 160);
    x.globalAlpha = 1;
    blobs.push(await new Promise((ok, mal) => cv.toBlob((b) => (b ? ok(b) : mal(new Error('sin imagen'))), 'image/png')));
  }
  return blobs;
}
