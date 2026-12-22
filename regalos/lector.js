// Reúne los códigos (enlace, cámara o imagen), los arma y muestra el libro de respuestas.
// Todo ocurre en este teléfono: nada se envía a ningún lado.
import { leerParte, desempacar } from './codec.js';

const $ = (id) => document.getElementById(id);
const OTROS = { 1: ['mamá', '../../mama/leer/'], 2: ['papá', '../../papa/leer/'] };
const crea = (tag, texto, clase) => { const e = document.createElement(tag); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; };

export async function montarLector({ llave: LLAVE, llaveRespuestas, familia, archivo, REGALO, CAPITULOS }) {
const TOTAL = CAPITULOS.reduce((n, c) => n + c.preguntas.length, 0);
document.body.innerHTML = `<main class="columna"><section id="entrada"><h1>Lo que me contó</h1><p id="estado" role="status"></p><progress id="avance" hidden></progress>
<div class="acciones"><button class="boton" id="camara" type="button">Escanear con la cámara</button><label class="boton suave" for="imagen">Abrir la tarjeta que me mandó</label><input class="oculto" id="imagen" type="file" accept="image/*" multiple></div>
<div id="visor" hidden><video id="video" playsinline muted></video><button class="enlace" id="cerrar-camara" type="button">Cerrar la cámara</button></div>
<button class="enlace" id="ver-anterior" type="button" hidden>Ver las respuestas que ya tengo</button></section><article id="libro" hidden></article></main>`;
let juegos = {}; // id → { total, partes: {n: dígitos}, cuando }
const cargar = () => { try { return JSON.parse(localStorage.getItem(LLAVE) || '{}'); } catch { return {}; } };
const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(juegos)); } catch { /* sin espacio: se lee igual en esta visita */ } };
juegos = cargar();
const llevan = (j) => Object.keys(j.partes).length;
const reciente = (filtro) => Object.entries(juegos).filter(([, j]) => filtro(j)).sort((a, b) => b[1].cuando - a[1].cuando)[0];

let ultimo = null;
// Devuelve 'nueva', 'repetida' o null si el código no es de este regalo.
function recibir(texto) {
  const p = leerParte(texto); if (!p) return null;
  if (p.familia !== familia) { const [quien, donde] = OTROS[p.familia]; $('estado').replaceChildren(`Ese código es de tu ${quien}. `, Object.assign(document.createElement('a'), { href: `${donde}#${texto.split('#').pop()}`, textContent: 'Abrirlo en su lector' })); return 'ajeno'; }
  juegos = { ...cargar(), ...juegos };
  const j = (juegos[p.id] ??= { total: p.total, partes: {}, cuando: 0 });
  if (j.total !== p.total) return null;
  const nueva = !j.partes[p.parte];
  j.partes[p.parte] = p.digitos; j.cuando = Date.now(); ultimo = p.id; guardar();
  if (nueva && navigator.vibrate) navigator.vibrate(40);
  estado(); return nueva ? 'nueva' : 'repetida';
}

function estado() {
  const j = ultimo && juegos[ultimo];
  $('avance').hidden = !j;
  if (!j) { $('estado').textContent = `Escanea el código que te dio ${REGALO.para}, o abre la imagen de la tarjeta.`; $('ver-anterior').hidden = !reciente((x) => llevan(x) === x.total); return; }
  $('avance').max = j.total; $('avance').value = llevan(j);
  if (llevan(j) === j.total) abrirLibro(ultimo);
  else { const f = j.total - llevan(j); $('estado').textContent = `Ya tienes ${llevan(j)} de ${j.total} códigos. ${f === 1 ? 'Falta uno' : `Faltan ${f}`}: sigue escaneando, el orden no importa.`; }
}

function abrirLibro(id) {
  const j = juegos[id]; let d;
  try { d = desempacar(id, Array.from({ length: j.total }, (_, i) => j.partes[i + 1])); }
  catch { delete juegos[id]; guardar(); ultimo = null; estado(); $('estado').textContent = 'Un código se leyó mal. Escanéalos otra vez, con buena luz y sin reflejos.'; return; }
  cerrarCamara();
  const r = d.respuestas, hay = (x) => x && (x.p || x.t), n = r.filter(hay).length, libro = $('libro');
  const fecha = new Date(`${d.fecha}T12:00:00`), cuando = isNaN(fecha) ? '' : ` el ${fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  libro.replaceChildren(crea('h1', `Lo que ${REGALO.para} me contó`), crea('p', `Contestó ${n} de ${TOTAL} preguntas${cuando}.`, 'tenue'));
  const plano = [`Lo que ${REGALO.para} me contó`, `${n} de ${TOTAL} preguntas${cuando}`, ''];
  const persona = [];
  CAPITULOS.forEach((c, k) => {
    const estas = c.preguntas.map((q, i) => [q, r[k * 10 + i]]).filter(([, x]) => hay(x)); if (!estas.length) return;
    libro.append(crea('h2', c.titulo)); plano.push('', c.titulo.toUpperCase(), '');
    for (const [q, x] of estas) {
      const s = crea('section'); s.append(crea('h3', q)); if (x.t) s.append(crea('p', x.t, 'dice'));
      if (x.p) { s.append(crea('p', 'Prefiere contártela en persona.', 'dice pers')); persona.push(q); }
      libro.append(s); plano.push(q, x.t, x.p ? '(Prefiere contártela en persona)' : '', '');
    }
  });
  if (persona.length) { const ul = crea('ul'); ul.append(...persona.map((q) => crea('li', q))); const s = crea('section'); s.append(crea('h2', 'Pregúntale en persona'), crea('p', persona.length === 1 ? 'Esta la quiere platicar contigo:' : 'Estas las quiere platicar contigo:'), ul); libro.append(s); }
  const acc = crea('div', '', 'acciones'), boton = (t, clase, f) => { const b = crea('button', t, clase); b.type = 'button'; b.onclick = f; acc.append(b); return b; };
  boton('Guardar como PDF o imprimir', 'boton', () => print());
  boton('Descargar como texto', 'boton suave', () => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([plano.join('\n')], { type: 'text/plain;charset=utf-8' })), download: `respuestas-de-${archivo}.txt` }); a.click(); });
  boton('Leer otro código', 'enlace', () => { libro.hidden = true; $('entrada').hidden = false; ultimo = null; estado(); });
  boton(`Pasar estas respuestas a este celular para seguir contestando`, 'enlace', () => {
    let ya = false; try { ya = Object.keys(JSON.parse(localStorage.getItem(llaveRespuestas) || '{}').r || {}).length; } catch { /* no hay nada útil */ }
    if (ya && !confirm(`Este celular ya tiene ${ya} respuestas. ¿Cambiarlas por las de este código?`)) return;
    const o = {}; r.forEach((x, i) => { if (hay(x)) o[i] = x.p ? { t: x.t, p: 1 } : { t: x.t }; });
    try { localStorage.setItem(llaveRespuestas, JSON.stringify({ r: o, pos: Math.max(0, r.findIndex((x) => !hay(x))), abierto: true })); location.href = '../'; } catch { alert('Este navegador no deja guardar.'); }
  });
  boton('Borrar las respuestas de este teléfono', 'enlace', () => { if (confirm('¿Borrar las respuestas de este teléfono? Podrás leerlas otra vez con el código.')) { delete juegos[id]; try { localStorage.setItem(LLAVE, JSON.stringify(juegos)); } catch { /* nada */ } location.reload(); } });
  libro.append(acc);
  $('entrada').hidden = true; libro.hidden = false; scrollTo(0, 0);
}
$('ver-anterior').onclick = () => { const j = reciente((x) => llevan(x) === x.total); if (j) abrirLibro(j[0]); };

// ---------- Lectura de QR ----------
let detector, jsqr;
try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) detector = new BarcodeDetector({ formats: ['qr_code'] }); } catch { /* se usa jsQR */ }
const cargarJsQR = () => (jsqr ??= new Promise((ok, mal) => { const s = document.createElement('script'); s.src = new URL('vendor/jsQR.js', import.meta.url); s.onload = () => ok(window.jsQR); s.onerror = mal; document.head.append(s); }));
const falta = () => !ultimo || (juegos[ultimo] && llevan(juegos[ultimo]) < juegos[ultimo].total);

async function leerImagen(archivo) {
  const img = await createImageBitmap(archivo); let hallados = 0, otro = false;
  const anota = (t) => { const v = recibir(t); if (v) hallados++; if (v === 'ajeno') otro = true; return v; };
  if (detector) try { for (const c of await detector.detect(img)) anota(c.rawValue); } catch { /* sigue con jsQR */ }
  if (otro || (hallados && !falta())) return hallados;
  const jsQR = await cargarJsQR(), cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
  const prueba = async (sx, sy, l, lado) => {
    cv.width = cv.height = lado; x.fillStyle = '#fff'; x.fillRect(0, 0, lado, lado); x.imageSmoothingQuality = 'high'; x.drawImage(img, sx, sy, l, l, 0, 0, lado, lado);
    const c = jsQR(x.getImageData(0, 0, lado, lado).data, lado, lado, { inversionAttempts: 'dontInvert' });
    await new Promise((ok) => setTimeout(ok)); return c && anota(c.data);
  };
  const W = img.width, H = img.height;
  // Ventanas que recorren la tarjeta: un código grande, o dos columnas de códigos.
  for (const f of [0.72, 0.5, 1]) {
    const l = W * f, xs = f === 0.5 ? [0, W * 0.5, W * 0.25] : [(W - l) / 2];
    for (let y = Math.max(0, H * 0.12); y < H - l * 0.6; y += l * 0.14) for (const sx of xs) {
      await prueba(sx, y, l, 900);
      if (otro || (hallados && !falta())) return hallados;
    }
  }
  return hallados;
}
$('imagen').onchange = async (e) => {
  const archivos = [...e.target.files]; e.target.value = ''; if (!archivos.length) return;
  $('estado').textContent = 'Leyendo la tarjeta…'; let n = 0;
  for (const a of archivos) try { n += await leerImagen(a); } catch { /* se avisa abajo */ }
  if (!n) $('estado').textContent = 'No encontré el código en esa imagen. Pide la tarjeta original, sin recortar; en WhatsApp ayuda mandarla en HD o como documento.';
};

let flujo;
$('camara').onclick = async () => {
  try { flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1920 } } }); }
  catch { $('estado').textContent = 'No pude usar la cámara. Dale permiso en tu navegador, usa la cámara normal del teléfono o abre la imagen de la tarjeta.'; return; }
  const v = $('video'), cv = document.createElement('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
  v.srcObject = flujo; await v.play(); $('visor').hidden = false; $('camara').hidden = true;
  const jsQR = detector ? null : await cargarJsQR();
  while (flujo) {
    if (v.videoWidth) try {
      if (detector) for (const c of await detector.detect(v)) recibir(c.rawValue);
      else { const l = Math.min(v.videoWidth, v.videoHeight), s = Math.min(1000, l); cv.width = cv.height = s; x.drawImage(v, (v.videoWidth - l) / 2, (v.videoHeight - l) / 2, l, l, 0, 0, s, s); const c = jsQR(x.getImageData(0, 0, s, s).data, s, s, { inversionAttempts: 'dontInvert' }); if (c) recibir(c.data); }
    } catch { /* cuadro ilegible: se intenta el siguiente */ }
    await new Promise((ok) => setTimeout(ok, 90));
  }
};
function cerrarCamara() { flujo?.getTracks().forEach((t) => t.stop()); flujo = null; $('visor').hidden = true; $('camara').hidden = false; }
$('cerrar-camara').onclick = cerrarCamara;

// ---------- Llegó desde la cámara del teléfono (enlace con los datos) ----------
function deEnlace() { if (location.hash.length < 2) return false; const v = recibir(location.href); history.replaceState(null, '', location.pathname); return !!v; }
addEventListener('hashchange', deEnlace);
// Si otra pestaña leyó otra parte, esta se entera.
addEventListener('storage', (e) => { if (e.key === LLAVE && ultimo) { juegos = { ...juegos, ...cargar() }; if ($('libro').hidden) estado(); } });
if (!deEnlace()) { const j = reciente((x) => llevan(x) < x.total); if (j) ultimo = j[0]; const c = reciente((x) => llevan(x) === x.total); if (c && (!j || c[1].cuando > j[1].cuando)) { ultimo = c[0]; } estado(); }
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js').catch(() => {});
}
