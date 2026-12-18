// QR por lugar (con ?o= para que el ticket diga de dónde llegó) y propuesta en PDF de Las Cazuelas.
// Uso: node las-cazuelas/entrega/src/entrega.mjs   (requiere el paquete qrcode: npm i --no-save qrcode, y Edge o Chrome)
import QRCode from 'qrcode';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crearTicket } from '../../ticket.js';
import { negocio, clabeAgrupada } from '../../config.js';

const src = dirname(fileURLToPath(import.meta.url));
const sitio = resolve(src, '../..');
const salida = resolve(src, '..');
const URL_SITIO = 'https://lukoffmon.github.io/WebDesignLKM/las-cazuelas/';
// Un QR por lugar: el ticket anota «VIA» según ?o= (ver ORIGENES en app.js).
const LUGARES = { cartel: '?o=cartel', mesa: '?o=mesa', mostrador: '?o=mostrador' };

// ---------- QR estilizado ----------
const qrSvg = (texto, { tinta = '#2a1408', ojo = "#8f1d17", fondo = '#fffaf0', logo = true } = {}) => {
  const qr = QRCode.create(texto, { errorCorrectionLevel: 'H' });
  const n = qr.modules.size;
  const q = 4; // zona silenciosa
  const t = n + q * 2;
  const enOjo = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  const hueco = Math.ceil(n * 0.24) | 1; // área libre del centro, en módulos (impar)
  const ini = Math.floor((n - hueco) / 2);
  const enCentro = (r, c) => logo && r >= ini && r < ini + hueco && c >= ini && c < ini + hueco;
  let puntos = '';
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (!qr.modules.get(r, c) || enOjo(r, c) || enCentro(r, c)) continue;
      puntos += `<circle cx="${c + q + 0.5}" cy="${r + q + 0.5}" r="0.46"/>`;
    }
  }
  const ojoSvg = (r, c) =>
    `<rect x="${c + q + 0.5}" y="${r + q + 0.5}" width="6" height="6" rx="1.7" fill="none" stroke="${ojo}" stroke-width="1"/>` +
    `<rect x="${c + q + 2}" y="${r + q + 2}" width="3" height="3" rx="0.9" fill="${tinta}"/>`;
  const cx = q + n / 2;
  const radio = hueco / 2 - 0.2;
  const logoSvg = logo
    ? `<circle cx="${cx}" cy="${cx}" r="${radio}" fill="${fondo}" stroke="${ojo}" stroke-width="0.35"/>
       <g transform="translate(${cx - radio * 0.78} ${cx - radio * 0.6}) scale(${(radio * 1.56) / 120})">
         <ellipse cx="7" cy="40" rx="7" ry="5" fill="#c4621c"/><ellipse cx="113" cy="40" rx="7" ry="5" fill="#c4621c"/>
         <path d="M8 34c2 30 22 44 52 44s50-14 52-44z" fill="#ec8a2f"/>
         <ellipse cx="60" cy="34" rx="54" ry="10" fill="#f4a24a"/><ellipse cx="60" cy="34" rx="46" ry="6.5" fill="#7a2a12"/>
         <g fill="#fff4dc"><circle cx="34" cy="54" r="5"/><circle cx="60" cy="60" r="5"/><circle cx="86" cy="54" r="5"/></g>
         <path d="M44 22c-5-6 5-9 0-16M76 22c-5-6 5-9 0-16" fill="none" stroke="${tinta}" stroke-width="5" stroke-linecap="round"/>
       </g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="geometricPrecision">
  <rect width="${t}" height="${t}" rx="${q * 0.9}" fill="${fondo}"/>
  <g fill="${tinta}">${puntos}</g>
  ${ojoSvg(0, 0)}${ojoSvg(0, n - 7)}${ojoSvg(n - 7, 0)}
  ${logoSvg}
</svg>`;
};

mkdirSync(resolve(salida, 'qr'), { recursive: true });
const qrs = {};
for (const [lugar, q] of Object.entries(LUGARES)) {
  qrs[lugar] = qrSvg(URL_SITIO + q);
  writeFileSync(resolve(salida, 'qr', `${lugar}.svg`), qrs[lugar]);
  console.log(`qr/${lugar}.svg -> ${URL_SITIO + q}`);
}
const qrMenu = qrs.cartel;

// ---------- material ----------
const indexHtml = readFileSync(resolve(sitio, 'index.html'), 'utf8');
const simbolos = indexHtml.match(/<svg width="0"[\s\S]*?<\/svg>/)[0];
const img = (f) => `data:image/jpeg;base64,${readFileSync(resolve(src, 'img', f)).toString('base64')}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const picado = (n) => {
  const colores = ['#f6c453', '#d6336c', '#1a9c9c', '#ec8a2f', '#7b3fa0', '#2f8a55', '#b3261e'];
  return Array.from({ length: n }, (_, i) => `<svg viewBox="0 0 60 74" style="color:${colores[i % 7]}"><use href="#picado"/></svg>`).join('');
};
const logo = (clase) => `<svg class="${clase}" viewBox="0 0 260 170"><use href="#logo"/></svg>`;
const qrInline = (svg) => svg.replace('<svg ', '<svg class="qr" ');

const fecha = new Date(2026, 11, 17, 20, 15);
const ejemplo = crearTicket({
  folio: 'LC-1217-4821',
  fecha,
  cliente: 'Ana Martínez',
  entrega: 'recoger',
  cuando: 'ya',
  pago: 'efectivo',
  pagaCon: 500,
  lineas: [
    { nombre: 'Pozole Grande', qty: 2, precio: 100 },
    { nombre: 'Quesadilla con Guisado', opcion: 'Huitlacoche', qty: 1, precio: 45 },
    { nombre: 'Tamal de Rajas con Queso', qty: 3, precio: 20 },
    { nombre: 'Agua Fresca', qty: 2, precio: 20 },
  ],
}).texto;

const funciones = [
  ['Intro animada', 'Papel picado, cazuelas con vapor y el nombre en 1.5 segundos. Se ve solo una vez por visita.'],
  ['Abierto o cerrado, en vivo', 'Con la hora de Aguascalientes: qué turno está abierto y cuánto falta para cerrar o abrir.'],
  ['Menú completo interactivo', 'Las 8 secciones del cartel, con precios, guisados a elegir y notas para la cocina.'],
  ['Pedido con ticket', 'Se arma un ticket tipo impresora térmica con folio, totales y cambio, y se envía por WhatsApp.'],
  ['Recoger o domicilio', 'El cliente elige; a domicilio puede adjuntar su ubicación exacta de GPS.'],
  ['Efectivo o transferencia', 'La CLABE se copia con un toque. Con efectivo, el ticket calcula el cambio.'],
  ['¿Estás cerca?', 'Con un toque, el cliente sabe a cuántos minutos está, caminando o en auto.'],
  ['Pedido en grupo', 'Uno arma el pedido y lo comparte por enlace; cada quien suma lo suyo y el último lo envía.'],
  ['¿Qué ceno hoy?', 'Una ruleta elige un platillo al azar cuando no se deciden. Se agrega con un toque.'],
  ['Repetir y sin señal', 'Repite el último pedido con un botón y se instala como app que abre aunque falle la señal.'],
];

const pendientes = [
  ['¿Tienen mesas?', 'Si se come ahí, se puede sumar «Mi orden» para enseñarla al mesero y dividir la cuenta.'],
  ['Número de pedidos', `El cartel dice 449-173-33-34 y el WhatsApp dice ${negocio.whatsappVisible}. El sitio usa el segundo.`],
  ['Días de descanso', 'Hoy el horario se aplica todos los días. Si descansan algún día, se ajusta en un minuto.'],
  ['Costo de envío', 'El ticket dice "por confirmar". Si hay tarifa fija o por zona, se puede calcular solo.'],
  ['Menú de la cocina (11 a 5:30)', 'Comida corrida o guisados del día, si quieren que también se pidan en línea.'],
  ['Fotos de los platillos', 'Con 6 u 8 fotos buenas, el menú se vuelve todavía más antojable.'],
];

const html = `<!doctype html>
<html lang="es-MX"><head><meta charset="utf-8"/>
<title>Las Cazuelas · Propuesta digital</title>
<style>
${['fraunces-latin-700-normal|Fraunces|700|normal', 'fraunces-latin-900-normal|Fraunces|900|normal', 'fraunces-latin-600-italic|Fraunces|600|italic', 'figtree-latin-400-normal|Figtree|400|normal', 'figtree-latin-600-normal|Figtree|600|normal', 'figtree-latin-700-normal|Figtree|700|normal', 'courier-prime-latin-400-normal|Courier Prime|400|normal', 'courier-prime-latin-700-normal|Courier Prime|700|normal']
  .map((l) => { const [f, fam, w, st] = l.split('|'); return `@font-face { font-family: '${fam}'; src: url('${pathToFileURL(resolve(sitio, 'fonts', f + '.woff2')).href}') format('woff2'); font-weight: ${w}; font-style: ${st}; }`; })
  .join('\n')}
@page { size: letter; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Figtree, system-ui, sans-serif; color: #2b1a10; }
.pag { position: relative; width: 8.5in; height: 11in; overflow: hidden; page-break-after: always; padding: 0.7in 0.75in; background: #fbf1dc; }
.pag:last-child { page-break-after: auto; }
.oscura { background: radial-gradient(90% 60% at 50% 35%, #5a2d14, #2a1408 60%, #1a0c05); color: #fbf1dc; }
.picado { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: center; }
.picado::before { content: ''; position: absolute; top: 3px; left: 0; right: 0; height: 2px; background: rgba(246,196,83,.6); }
.picado svg { width: 0.62in; height: auto; margin: 0 2px; flex: none; }
.picado svg:nth-child(odd) { transform: rotate(-2deg); } .picado svg:nth-child(even) { transform: rotate(2deg); }
.display { font-family: Fraunces, Georgia, serif; }
h1, h2, h3 { margin: 0; }
.kicker { font-size: 9.5pt; letter-spacing: .22em; text-transform: uppercase; font-weight: 700; color: #b3261e; }
.oscura .kicker { color: #f6c453; }
.h2 { font-family: Fraunces, serif; font-weight: 800; font-size: 34pt; line-height: 1.02; color: #8f1d17; margin: 6pt 0 10pt; }
.lead { font-size: 12pt; color: #6b4f3c; max-width: 5.6in; line-height: 1.45; }
/* Portada */
.portada { display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 1.35in; }
.portada .logo { width: 3.1in; height: auto; color: #fbf1dc; filter: drop-shadow(0 10px 16px rgba(0,0,0,.4)); }
.portada .lema { font-family: Fraunces, serif; font-style: italic; font-size: 14pt; opacity: .85; margin-top: 4pt; }
.portada .titulo { font-family: Fraunces, serif; font-weight: 900; font-size: 76pt; line-height: .95; color: #f6c453; text-shadow: 0 3px 0 #8f1d17, 0 12px 26px rgba(0,0,0,.45); margin-top: 2pt; }
.portada .sub { font-size: 13.5pt; margin-top: 12pt; color: #f4e3c1; max-width: 5in; line-height: 1.4; }
.qr-tarjeta { margin-top: 26pt; display: flex; align-items: center; gap: 18pt; padding: 14pt 20pt 14pt 14pt; border-radius: 22pt; background: #fffaf0; color: #2b1a10; box-shadow: 0 18px 40px -16px rgba(0,0,0,.7); text-align: left; }
.qr-tarjeta .qr { width: 1.9in; height: 1.9in; }
.qr-tarjeta b { display: block; font-family: Fraunces, serif; font-size: 20pt; color: #8f1d17; line-height: 1.05; }
.qr-tarjeta p { margin: 6pt 0 0; font-size: 10.5pt; color: #6b4f3c; max-width: 2.3in; }
.qr-tarjeta .url { font-family: 'Courier Prime', monospace; font-size: 8.5pt; color: #2b1a10; word-break: break-all; }
.pie-portada { position: absolute; left: 0; right: 0; bottom: .55in; text-align: center; font-size: 9.5pt; color: #f4e3c1; opacity: .8; letter-spacing: .05em; }
.pie-portada i { color: #f6c453; font-style: normal; margin: 0 6pt; }
/* Funciones */
.dos { display: grid; grid-template-columns: 2.85in 1fr; gap: 26pt; margin-top: 18pt; }
.telefonos { position: relative; height: 6.9in; }
.tel { position: absolute; width: 2.05in; border-radius: 22pt; border: 7pt solid #1a0c05; overflow: hidden; box-shadow: 0 20px 40px -14px rgba(58,26,8,.6); background: #1a0c05; }
.tel img { display: block; width: 100%; }
.tel.a { top: 0; left: 0; transform: rotate(-4deg); z-index: 2; }
.tel.b { top: 2.35in; left: .78in; transform: rotate(4deg); }
.lista { display: grid; gap: 7pt; }
.f { display: grid; grid-template-columns: 24pt 1fr; gap: 10pt; align-items: start; }
.f span { width: 24pt; height: 24pt; border-radius: 50%; background: #2a1408; color: #f6c453; display: grid; place-items: center; font-family: Fraunces, serif; font-weight: 800; font-size: 11pt; }
.f b { display: block; font-size: 12pt; }
.f p { margin: 1pt 0 0; font-size: 10pt; color: #6b4f3c; line-height: 1.35; }
.nota-tec { margin-top: 18pt; padding: 10pt 14pt; border-radius: 12pt; background: #f4e3c1; font-size: 9.5pt; color: #5a2d14; }
/* Ticket */
.flujo { display: grid; grid-template-columns: 1fr 3.05in; gap: 24pt; margin-top: 16pt; }
.paso { display: grid; grid-template-columns: 34pt 1fr; gap: 10pt; margin-bottom: 14pt; }
.paso b.n { width: 34pt; height: 34pt; border-radius: 50%; background: #b3261e; color: #fff; display: grid; place-items: center; font-family: Fraunces, serif; font-size: 15pt; }
.paso h3 { font-size: 13pt; }
.paso p { margin: 2pt 0 0; font-size: 10pt; color: #6b4f3c; line-height: 1.4; }
.detalles { margin-top: 10pt; padding: 12pt 14pt; border-radius: 14pt; border: 1.5pt dashed #d9b98a; background: #fffaf0; font-size: 9.6pt; color: #5a2d14; line-height: 1.5; }
.detalles b { color: #2b1a10; }
.papel { margin: 0; padding: 14pt 12pt; background: #fffcf3; font-family: 'Courier Prime', monospace; font-size: 7.6pt; line-height: 1.24; white-space: pre; color: #2a2420; box-shadow: 0 14px 30px -14px rgba(58,26,8,.55);
  --d: 8px;
  -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / var(--d) 51% repeat-x, conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top / var(--d) 51% repeat-x; }
.impresora { height: 16pt; border-radius: 10pt 10pt 4pt 4pt; background: linear-gradient(#4a2a18, #1a0c05); margin-bottom: -6pt; position: relative; z-index: 2; }
/* Cartel */
.cartel { background: #2a1408; padding: .45in; }
.marco { height: 100%; border-radius: 26pt; border: 2.5pt solid #f6c453; padding: 1.05in .55in .5in; text-align: center; color: #fbf1dc; position: relative; background: radial-gradient(80% 50% at 50% 38%, rgba(236,138,47,.28), transparent 70%); overflow: hidden; }
.marco .picado { top: 0; } .marco .picado svg { width: .55in; }
.marco .logo { width: 2.2in; height: auto; margin: 0 auto; color: #fbf1dc; }
.marco .grande { font-family: Fraunces, serif; font-weight: 900; font-size: 46pt; line-height: 1; color: #f6c453; margin-top: 6pt; text-shadow: 0 3px 0 #8f1d17; }
.marco .chico { font-size: 13pt; color: #f4e3c1; margin-top: 6pt; }
.marco .qrbox { width: 3.3in; margin: 18pt auto 0; padding: 12pt; background: #fffaf0; border-radius: 22pt; box-shadow: 0 20px 40px -18px rgba(0,0,0,.8); }
.marco .qrbox .qr { width: 100%; height: auto; display: block; }
.marco .tres { display: flex; justify-content: center; gap: 14pt; margin-top: 16pt; font-weight: 700; font-size: 11.5pt; letter-spacing: .04em; }
.marco .tres span { color: #f6c453; }
.marco .datos { display: grid; grid-template-columns: 1fr 1fr; gap: 10pt; margin-top: 18pt; text-align: left; }
.marco .datos div { padding: 10pt 12pt; border-radius: 14pt; background: rgba(255,244,220,.07); border: 1pt solid rgba(246,196,83,.3); font-size: 10pt; line-height: 1.4; }
.marco .datos b { display: block; color: #f6c453; font-size: 8.5pt; letter-spacing: .16em; text-transform: uppercase; margin-bottom: 2pt; }
/* Cierre */
.checks { display: grid; gap: 9pt; margin-top: 14pt; }
.check { display: grid; grid-template-columns: 16pt 1fr; gap: 10pt; padding: 10pt 12pt; border-radius: 12pt; background: #fffaf0; border: 1pt solid #ecd6ad; }
.check i { width: 14pt; height: 14pt; border: 1.6pt solid #b3261e; border-radius: 4pt; margin-top: 2pt; }
.check b { display: block; font-size: 11pt; }
.check p { margin: 1pt 0 0; font-size: 9.6pt; color: #6b4f3c; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 14pt; margin-top: 16pt; }
.caja { padding: 12pt 14pt; border-radius: 14pt; background: #2a1408; color: #f4e3c1; font-size: 9.8pt; line-height: 1.45; }
.caja h3 { font-family: Fraunces, serif; color: #f6c453; font-size: 13pt; margin-bottom: 4pt; }
.caja ol { margin: 0; padding-left: 14pt; }
.firma { position: absolute; left: .75in; right: .75in; bottom: .55in; display: flex; justify-content: space-between; align-items: center; font-size: 9.5pt; color: #6b4f3c; border-top: 1pt solid #ecd6ad; padding-top: 8pt; }
.num { position: absolute; right: .75in; top: .45in; font-size: 9pt; color: #b08a66; letter-spacing: .2em; }
</style></head><body>
${simbolos}

<section class="pag oscura portada">
  <div class="picado">${picado(13)}</div>
  ${logo('logo')}
  <div class="lema">El Buen Sabor</div>
  <div class="titulo">Cenaduría</div>
  <div class="sub">Propuesta de menú digital y pedidos por WhatsApp para <b>Las Cazuelas</b>, sucursal ${negocio.sucursal}.</div>
  <div class="qr-tarjeta">
    ${qrInline(qrMenu)}
    <div>
      <b>Escanea y<br/>míralo en vivo</b>
      <p>Ábrelo en tu celular: así lo verán tus clientes.</p>
      <p class="url">${esc(URL_SITIO)}</p>
    </div>
  </div>
  <div class="pie-portada">Diciembre 2026 <i>&#9670;</i> Un regalo hecho con cariño por LKM’r</div>
</section>

<section class="pag">
  <div class="num">02</div>
  <div class="kicker">Lo que incluye</div>
  <div class="h2">Tu menú, en el<br/>celular de todos</div>
  <p class="lead">Un sitio pensado primero para el teléfono: carga rápido, se ve como tu cartel y lleva al cliente del antojo al pedido en pocos toques.</p>
  <div class="dos">
    <div class="telefonos">
      <div class="tel a"><img src="${img('hero.jpg')}" alt=""/></div>
      <div class="tel b"><img src="${img('menu.jpg')}" alt=""/></div>
    </div>
    <div>
      <div class="lista">
        ${funciones.map(([t, d], i) => `<div class="f"><span>${i + 1}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}
      </div>
      <div class="nota-tec">Sin costos mensuales: se publica gratis en GitHub Pages y se puede instalar como app en el celular. Los datos del cliente no se guardan en ningún servidor.</div>
    </div>
  </div>
</section>

<section class="pag">
  <div class="num">03</div>
  <div class="kicker">Cómo llega cada pedido</div>
  <div class="h2">Un ticket claro,<br/>directo a tu WhatsApp</div>
  <div class="flujo">
    <div>
      <div class="paso"><b class="n">1</b><div><h3>El cliente arma su pedido</h3><p>Elige platillos, tamaños y guisados, y deja notas como "sin cebolla" o "salsa aparte".</p></div></div>
      <div class="paso"><b class="n">2</b><div><h3>Dice cómo lo quiere</h3><p>Recoger o a domicilio, lo antes posible o a una hora, y si paga en efectivo o por transferencia.</p></div></div>
      <div class="paso"><b class="n">3</b><div><h3>Te llega el ticket</h3><p>Se abre WhatsApp con el ticket ya escrito. Llega a ${negocio.whatsappVisible} listo para cocina.</p></div></div>
      <div class="detalles">
        <b>Cada ticket trae:</b> folio único, fecha y hora, nombre del cliente, tipo de entrega, artículos con cantidad y precio, total, con cuánto paga y su cambio, y la dirección con referencias.<br/><br/>
        <b>Si paga por transferencia:</b> el ticket incluye ${negocio.transferencia.banco}, ${negocio.transferencia.titular} y la CLABE ${clabeAgrupada()}, y le recuerda mandar su comprobante.<br/><br/>
        <b>Si es a domicilio:</b> puede adjuntar su ubicación de GPS como enlace de Google Maps.
      </div>
    </div>
    <div>
      <div class="impresora"></div>
      <pre class="papel">${esc(ejemplo)}</pre>
    </div>
  </div>
</section>

<section class="pag cartel">
  <div class="marco">
    <div class="picado">${picado(11)}</div>
    ${logo('logo')}
    <div class="grande">Pide desde<br/>tu celular</div>
    <div class="chico">Escanea el código, arma tu pedido y envíalo por WhatsApp.</div>
    <div class="qrbox">${qrInline(qrMenu)}</div>
    <div class="tres">ESCANEA <span>&#9670;</span> ELIGE <span>&#9670;</span> ENVÍA</div>
    <div class="datos">
      <div><b>Horario</b>Cocina 11:00 am a 5:30 pm<br/>Cenaduría 5:30 pm a 11:00 pm</div>
      <div><b>Pedidos</b>WhatsApp ${negocio.whatsappVisible}<br/>${negocio.direccion.calle}</div>
    </div>
  </div>
</section>

<section class="pag">
  <div class="num">05</div>
  <div class="kicker">Para dejarlo perfecto</div>
  <div class="h2">Lo que falta confirmar</div>
  <p class="lead">El sitio ya funciona con estos supuestos. Con tus respuestas lo ajusto, casi siempre en minutos.</p>
  <div class="checks">
    ${pendientes.map(([t, d]) => `<div class="check"><i></i><div><b>${t}</b><p>${d}</p></div></div>`).join('')}
  </div>
  <div class="cols">
    <div class="caja"><h3>Para darlo a conocer</h3><ol><li>Imprime el cartel de la página 4 para la pared. Para mesas y mostrador hay QR propios en <i>entrega/qr/</i>: el ticket dice de cuál llegó cada pedido.</li><li>Pon el enlace en tu perfil y en tu catálogo de WhatsApp Business.</li><li>Compártelo en tus estados una vez por semana.</li></ol></div>
    <div class="caja"><h3>Para cambiar algo</h3>Precios, platillos, horarios, número y CLABE están en dos archivos sencillos (menu.js y config.js). Si subes un precio, me mandas un mensaje y queda actualizado ese mismo día.</div>
  </div>
  <div class="firma"><span>Las Cazuelas · El Buen Sabor</span><span>Hecho con cariño por LKM’r · Diciembre 2026</span></div>
</section>
</body></html>`;

const rutaHtml = resolve(src, 'propuesta.html');
writeFileSync(rutaHtml, html);

// ---------- PDF con Edge / Chrome sin interfaz ----------
const navegadores = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const nav = navegadores.find((p) => existsSync(p));
if (!nav) {
  console.log('No encontré Edge ni Chrome: abre propuesta.html y usa Imprimir > Guardar como PDF.');
} else {
  const pdf = resolve(salida, 'Las-Cazuelas-Propuesta.pdf');
  execFileSync(nav, [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--virtual-time-budget=15000',
    `--print-to-pdf=${pdf}`,
    pathToFileURL(rutaHtml).href,
  ]);
  console.log(`PDF listo: ${pdf}`);
}
console.log(`QR del menú -> ${URL_SITIO}`);
