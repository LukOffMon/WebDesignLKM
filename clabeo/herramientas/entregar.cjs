#!/usr/bin/env node
// Arma la entrega impresa de una tarjeta publicada (t/data/<slug>.json):
//   node clabeo/herramientas/entregar.cjs <slug> [carpeta-cliente]
// Deja en clabeo/entregas/<cliente>/ las placas (con y sin sangrado), las imágenes para redes,
// el QR suelto (PNG a 300 dpi y SVG) e imprimir.pdf con medidas reales y marcas de corte.
// Falla si algún QR no lleva exactamente a la página pública. Reglas: clabeo/ESTANDAR.md.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..', '..');
const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) { console.error('Uso: node clabeo/herramientas/entregar.cjs <slug> [cliente]'); process.exit(2); }
const cliente = process.argv[3] || slug.replace(/-[a-z0-9]{4}$/, '');
const SALIDA = path.join(RAIZ, 'clabeo', 'entregas', cliente);
if (!fs.existsSync(path.join(RAIZ, 'clabeo', 't', 'data', `${slug}.json`))) { console.error(`No existe clabeo/t/data/${slug}.json`); process.exit(2); }

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const servidor = http.createServer((req, res) => {
  const ruta = path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!ruta.startsWith(RAIZ) || !fs.existsSync(ruta) || fs.statSync(ruta).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(ruta)] || 'application/octet-stream' });
  fs.createReadStream(ruta).pipe(res);
});

const MM = 300 / 25.4; // px por mm a 300 dpi
const SANGRADO_MM = 3;
const MARGEN_MM = 6; // donde van las marcas de corte

// Página del PDF: la imagen con sangrado centrada y marcas de corte fuera del sangrado.
function paginaConCorte(nombre, archivo, anchoMM, altoMM, titulo) {
  const iw = anchoMM + SANGRADO_MM * 2, ih = altoMM + SANGRADO_MM * 2;
  const pw = iw + MARGEN_MM * 2, ph = ih + MARGEN_MM * 2;
  const x0 = MARGEN_MM + SANGRADO_MM, y0 = MARGEN_MM + SANGRADO_MM;
  const marcas = [];
  for (const x of [x0, x0 + anchoMM]) {
    marcas.push(`<i style="left:${x}mm;top:0;width:0;height:${MARGEN_MM - 0.5}mm"></i>`, `<i style="left:${x}mm;top:${ph - MARGEN_MM + 0.5}mm;width:0;height:${MARGEN_MM - 0.5}mm"></i>`);
  }
  for (const y of [y0, y0 + altoMM]) {
    marcas.push(`<i style="top:${y}mm;left:0;height:0;width:${MARGEN_MM - 0.5}mm"></i>`, `<i style="top:${y}mm;left:${pw - MARGEN_MM + 0.5}mm;height:0;width:${MARGEN_MM - 0.5}mm"></i>`);
  }
  return {
    css: `@page ${nombre} { size: ${pw}mm ${ph}mm; margin: 0; } .${nombre} { page: ${nombre}; width: ${pw}mm; height: ${ph}mm; }`,
    html: `<section class="hoja ${nombre}"><img src="${archivo}" style="left:${MARGEN_MM}mm;top:${MARGEN_MM}mm;width:${iw}mm;height:${ih}mm" alt="">${marcas.join('')}<b>${titulo} · corte ${anchoMM}×${altoMM} mm · sangrado ${SANGRADO_MM} mm</b></section>`,
    medida: [pw, ph],
  };
}

(async () => {
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${servidor.address().port}/clabeo/`;
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  const errores = [];
  pagina.on('pageerror', (e) => errores.push(e.message));
  pagina.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await pagina.goto(`${base}herramientas/renderizar.html?id=${slug}`);
  await pagina.waitForSelector('body[data-listo]', { state: 'attached', timeout: 60000 });
  const r = await pagina.evaluate(() => window.resultado);
  if (r.error) throw new Error(r.error);

  fs.mkdirSync(SALIDA, { recursive: true });
  const fallos = [];
  const lista = [];
  for (const [nombre, v] of Object.entries(r)) {
    if (!v || !v.png) continue;
    if (!v.qr.ok) fallos.push(`${nombre}: se leyó en ${v.qr.aciertos} de ${v.qr.de} escalas (${v.qr.leido ?? 'nada'})`);
    const archivo = `${nombre}.png`;
    fs.writeFileSync(path.join(SALIDA, archivo), Buffer.from(v.png.split(',')[1], 'base64'));
    lista.push(`${archivo} ${v.w}×${v.h} px · QR ${v.qr.ok ? 'ok' : 'FALLA'} (${v.qr.aciertos}/${v.qr.de} escalas)`);
  }
  fs.writeFileSync(path.join(SALIDA, 'qr.svg'), r.svg);
  if (fallos.length) throw new Error('QR que no llevan a ' + r.url + ':\n' + fallos.join('\n'));

  // PDF de impresión
  const datos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'clabeo', 't', 'data', `${slug}.json`), 'utf8'));
  const placa1 = paginaConCorte('p1', 'placa-10x15-corte.png', 100, 150, 'Placa 10×15 cm');
  const placa2 = paginaConCorte('p2', 'placa-15x20-corte.png', 150, 200, 'Placa 15×20 cm');
  const ladoQR = 70, altoQR = +(ladoQR * r.qr.h / r.qr.w).toFixed(2);
  const pqr = { css: `@page pq { size: ${ladoQR + 30}mm ${altoQR + 30}mm; margin: 0; } .pq { page: pq; width: ${ladoQR + 30}mm; height: ${altoQR + 30}mm; }`, medida: [ladoQR + 30, altoQR + 30] };
  pqr.html = `<section class="hoja pq"><img src="qr.png" style="left:15mm;top:15mm;width:${ladoQR}mm;height:${altoQR}mm" alt=""><b>Calcomanía del QR · ${ladoQR} mm de ancho · corte en el borde naranja</b></section>`;
  const ficha = `<section class="hoja ficha"><h1>${datos.datos.negocio || datos.datos.titular} · ficha de impresión</h1>
    <table>
      <tr><th>Placa 10×15 cm</th><td>Página 1. Corte 100×150 mm; el archivo trae 3 mm de sangrado por lado (106×156 mm). Imprimir al 100 % («tamaño real», sin «ajustar a la página»).</td></tr>
      <tr><th>Placa 15×20 cm</th><td>Página 2. Corte 150×200 mm, con 3 mm de sangrado.</td></tr>
      <tr><th>Calcomanía del QR</th><td>Página 3. ${ladoQR} mm de ancho; para pegar en caja, vitrina o terminal.</td></tr>
      <tr><th>Material sugerido</th><td>Couché de 300 g con laminado mate (no brillante: el brillo refleja la luz y estorba al escanear). Para mostrador: foamboard de 5 mm o acrílico con la impresión detrás. Exterior: vinil impreso con laminado UV.</td></tr>
      <tr><th>Color</th><td>Los archivos están en RGB. Pide prueba de color: la banda y el marco del QR deben verse del mismo tono que el logo.</td></tr>
      <tr><th>Antes de entregar</th><td>Escanea la pieza impresa con dos teléfonos distintos (iPhone y Android). Debe abrir:<br><code>${r.url}</code></td></tr>
      <tr><th>Sin laboratorio</th><td>placa-10x15.png (1181×1772 px) se imprime como foto 10×15 en cualquier laboratorio, sin recorte.</td></tr>
    </table>
    <p class="pie">Generado con clabeo/herramientas/entregar.cjs · QR versión ${r.version}, corrección de errores H.</p></section>`;
  const html = `<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><link rel="stylesheet" href="${base}fuentes.css"><style>
    ${placa1.css} ${placa2.css} ${pqr.css}
    @page ficha { size: letter; margin: 18mm; }
    * { margin: 0; box-sizing: border-box; }
    body { font-family: Inter, sans-serif; color: #222; }
    .hoja { position: relative; overflow: hidden; break-after: page; }
    .hoja:last-child { break-after: auto; }
    .hoja img { position: absolute; display: block; }
    .hoja i { position: absolute; border-left: 0.2mm solid #000; border-top: 0.2mm solid #000; }
    .hoja b { position: absolute; left: 0; right: 0; bottom: 1mm; text-align: center; font: 600 2.2mm Inter, sans-serif; color: #555; }
    .ficha { page: ficha; } .ficha h1 { font: 800 7mm "League Spartan", sans-serif; margin-bottom: 6mm; }
    .ficha table { border-collapse: collapse; width: 100%; font-size: 3.6mm; line-height: 1.45; }
    .ficha th { text-align: left; vertical-align: top; width: 45mm; padding: 2.5mm 4mm 2.5mm 0; }
    .ficha td { padding: 2.5mm 0; border-bottom: 0.2mm solid #ddd; } .ficha code { font-size: 3.2mm; }
    .ficha .pie { margin-top: 8mm; font-size: 3mm; color: #777; }
  </style></head><body>${placa1.html}${placa2.html}${pqr.html}${ficha}</body></html>`;
  fs.writeFileSync(path.join(SALIDA, '_imprimir.html'), html);
  const hoja = await navegador.newPage();
  await hoja.goto(`${base}entregas/${cliente}/_imprimir.html`);
  await hoja.evaluate(() => document.fonts.ready);
  await hoja.pdf({ path: path.join(SALIDA, 'imprimir.pdf'), preferCSSPageSize: true, printBackground: true });
  fs.unlinkSync(path.join(SALIDA, '_imprimir.html'));

  // Comprueba las medidas reales de cada página del PDF
  const pdf = fs.readFileSync(path.join(SALIDA, 'imprimir.pdf'), 'latin1');
  const cajas = [...pdf.matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)].map((m) => [m[1], m[2]].map((v) => +(v / 72 * 25.4).toFixed(1)));
  const esperadas = [placa1.medida, placa2.medida, pqr.medida, [215.9, 279.4]];
  const medidasOk = cajas.length === esperadas.length && cajas.every(([w, h], i) => Math.abs(w - esperadas[i][0]) < 0.6 && Math.abs(h - esperadas[i][1]) < 0.6);

  await navegador.close();
  servidor.close();
  if (errores.length) throw new Error('Errores en la página:\n' + errores.join('\n'));
  if (!medidasOk) throw new Error(`Medidas del PDF inesperadas: ${JSON.stringify(cajas)} (esperadas ${JSON.stringify(esperadas)})`);
  console.log(`Entrega en clabeo/entregas/${cliente}/ → ${r.url}`);
  lista.forEach((l) => console.log('  ' + l));
  console.log('  qr.svg (vectorial)');
  console.log(`  imprimir.pdf · páginas en mm: ${cajas.map(([w, h]) => `${w}×${h}`).join(', ')}`);
  console.log(`  QR de ${(r['placa-10x15'] && 'placa 10×15') || ''}: versión ${r.version}; todos llevan a la página pública.`);
  console.log(`  Placa 10×15 a 300 dpi: ${Math.round(100 * MM)}×${Math.round(150 * MM)} px de corte.`);
})().catch((e) => { console.error(e.message || e); servidor.close(); process.exit(1); });
