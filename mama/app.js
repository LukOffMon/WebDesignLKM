import { REGALO } from './regalo.js';
import { CAPITULOS, PREGUNTAS, TOTAL } from './preguntas.js';
import { Ramo } from './ramo.js';
import { Piano } from './piano.js';

const $ = (id) => document.getElementById(id);
const POR_CAP = 10, LLAVE = 'mama-respuestas-v1';

// ---------- Lo que ella escribe se guarda solo, en su celular ----------
const vacio = { r: {}, pos: 0, abierto: false };
let est = vacio;
// mama/?prueba: el regalo ya contestado con textos de ejemplo. No lee ni guarda nada.
const PRUEBA = new URLSearchParams(location.search).has('prueba');
if (PRUEBA) est = { r: (await import('./ejemplo.js')).respuestasDeEjemplo(PREGUNTAS), pos: 0, abierto: true };
else try { est = { ...vacio, ...JSON.parse(localStorage.getItem(LLAVE) || '{}') }; } catch { /* datos dañados: empieza de nuevo */ }
let puedeGuardar = true;
function guardar() {
  if (PRUEBA) return true;
  try { localStorage.setItem(LLAVE, JSON.stringify(est)); puedeGuardar = true; } catch { puedeGuardar = false; }
  return puedeGuardar;
}
const contestada = (i) => !!(est.r[i] && (est.r[i].p || est.r[i].t?.trim()));
const enCapitulo = (c) => { let n = 0; for (let i = c * POR_CAP; i < (c + 1) * POR_CAP; i++) n += contestada(i); return n; };
const contestadas = () => PREGUNTAS.reduce((n, _, i) => n + contestada(i), 0);
// Una flor sin respuestas se queda en botón; con diez abre por completo.
const apertura = (n) => (n ? 0.16 + 0.84 * (n / POR_CAP) : 0.04);

// ---------- Pantallas ----------
const ramo = new Ramo($('lienzo')), piano = new Piano();
let hayRamo = false;
ramo.sube = ramo.subeMeta = -0.07; // en la portada, la estrella completa
ramo.listo.then(() => { hayRamo = true; if (sobreRamo()) ramo.arrancar(); pintarFlorActual(); if (activa === 'capitulos') pintarLista(); })
  .catch(() => { document.body.classList.add('sin-webgl'); });

let activa = 'portada';
const sobreRamo = () => $(activa).classList.contains('sobre-ramo');
function ir(id) {
  if (id !== activa) { $(activa).removeAttribute('data-activa'); activa = id; $(id).setAttribute('data-activa', ''); $(id).scrollTop = 0; }
  if (hayRamo) { if (sobreRamo()) { ramo.medir(); ramo.arrancar(); } else setTimeout(() => { if (!sobreRamo()) { ramo.parar(); } }, 600); }
}
// El botón «atrás» del celular regresa de pantalla en vez de cerrar el regalo.
function navega(id) { if (id !== activa) history.pushState({ id }, ''); ir(id); }
addEventListener('popstate', (e) => {
  const id = e.state?.id || 'portada';
  if (id === 'capitulos') pintarLista();
  if (id === 'final') prepararFinal();
  if (id === 'pregunta') mostrar(est.pos);
  ir(id);
});
addEventListener('resize', () => { if (hayRamo && sobreRamo()) ramo.medir(); });

for (const el of document.querySelectorAll('[data-para]')) el.textContent = `Para ti, ${REGALO.para}`;
for (const el of document.querySelectorAll('[data-nombre]')) el.textContent = REGALO.para;
for (const el of document.querySelectorAll('[data-nombre-coma]')) el.textContent = `${REGALO.para}:`;
$('carta-texto').append(...REGALO.carta.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
$('firma').textContent = REGALO.firma ? `Con todo mi amor, ${REGALO.firma}` : 'Con todo mi amor';

if (est.abierto) {
  $('portada-texto').textContent = contestadas() ? `Llevas ${contestadas()} de ${TOTAL} preguntas. Aquí está todo como lo dejaste.` : 'Qué gusto verte otra vez.';
  $('abrir').textContent = 'Seguir'; $('ver-ramo').hidden = false;
}

if (PRUEBA) { $('portada-texto').textContent = 'Modo de prueba: las cien respuestas son de ejemplo y aquí no se guarda nada.'; $('abrir').textContent = 'Ver cómo termina'; $('ver-ramo').textContent = 'Ver el ramo desde el inicio'; }

// ---------- Música ----------
const botonMusica = $('musica');
function musica(si) { if (si) piano.tocar(); else piano.callar(); botonMusica.hidden = false; botonMusica.setAttribute('aria-pressed', si); }
botonMusica.onclick = () => musica(!piano.activo);

// ---------- Portada, ramo y carta ----------
let espera;
function verNacer() {
  $('ramo-texto').hidden = true; $('saltar').hidden = false; ramo.subeMeta = 0;
  ramo.abrir(Array(10).fill(1), true); navega('ramo');
  clearInterval(espera);
  const empieza = () => {
    ramo.nacer();
    espera = setInterval(() => { if (ramo.t > 18.6) textoRamo(); }, 200);
  };
  // Si el celular no puede con el 3D, el regalo sigue adelante.
  ramo.listo.then(empieza).catch(textoRamo);
}
function textoRamo() { clearInterval(espera); $('saltar').hidden = true; $('ramo-texto').hidden = false; ramo.subeMeta = 0.2; }
$('abrir').onclick = () => {
  musica(true);
  navigator.storage?.persist?.().catch(() => {});
  if (PRUEBA) irAlFinal(); else if (est.abierto) { pintarLista(); navega('capitulos'); } else verNacer();
};
$('ver-ramo').onclick = () => { musica(true); verNacer(); };
$('saltar').onclick = () => { ramo.t = Math.max(ramo.t, 20.6); textoRamo(); };
$('a-carta').onclick = () => navega('carta');
$('a-preguntas').onclick = () => { est.abierto = true; guardar(); if (contestadas()) { pintarLista(); navega('capitulos'); } else abrirPregunta(est.pos); };

// ---------- Capítulos ----------
const filas = CAPITULOS.map((c, k) => {
  const li = document.createElement('li'), b = document.createElement('button'), cv = document.createElement('canvas'), t = document.createElement('b'), s = document.createElement('span');
  b.type = 'button'; cv.width = cv.height = 204; cv.setAttribute('aria-hidden', 'true'); t.textContent = c.titulo; b.append(cv, t, s); li.append(b); $('lista').append(li);
  b.onclick = () => { const ini = k * POR_CAP; let i = ini; while (i < ini + POR_CAP - 1 && contestada(i)) i++; abrirPregunta(contestada(i) ? ini : i); };
  return { b, cv, s };
});
function pintarLista() {
  const n = contestadas();
  $('resumen').textContent = n === 0 ? 'Cada capítulo abre una flor. Empieza por la que quieras.' : n === TOTAL ? 'Las diez flores están abiertas. Contestaste las cien.' : `Has contestado ${n} de ${TOTAL}. Entra a la flor que quieras, no hay orden.`;
  $('continuar').textContent = n === TOTAL ? 'Crear mi código' : n ? 'Continuar' : 'Empezar por la primera';
  $('a-final').hidden = !n || n === TOTAL;
  filas.forEach(({ b, cv, s }, k) => {
    const c = enCapitulo(k); s.textContent = c ? `${c} de 10` : ''; b.classList.toggle('llena', c === POR_CAP);
    if (hayRamo) ramo.retrato(cv.getContext('2d'), k, apertura(c), k * 0.7);
  });
}
function pendiente(desde) { for (let k = 0; k < TOTAL; k++) { const i = (desde + k) % TOTAL; if (!contestada(i)) return i; } return -1; }
$('continuar').onclick = () => { const i = pendiente(est.pos); if (i < 0) irAlFinal(); else abrirPregunta(i); };

// ---------- Preguntas ----------
const area = $('respuesta');
let florAhora = 0, florAnim, aviso;
function pintarFlorActual() { if (hayRamo && activa === 'pregunta') { const k = Math.floor(est.pos / POR_CAP); florAhora = apertura(enCapitulo(k)); ramo.retrato($('flor').getContext('2d'), k, florAhora, k * 0.7); } }
function crecerFlor(lienzo, k, de, a, ms = 1100) {
  cancelAnimationFrame(florAnim); if (!hayRamo) return;
  const ctx = lienzo.getContext('2d'), t0 = performance.now();
  const paso = (t) => { const q = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - q, 3); florAhora = de + (a - de) * e; ramo.retrato(ctx, k, florAhora, k * 0.7 + (ms > 2000 ? (1 - e) * -1.2 : 0)); if (q < 1) florAnim = requestAnimationFrame(paso); };
  florAnim = requestAnimationFrame(paso);
}
function mostrar(i) {
  est.pos = i;
  const c = Math.floor(i / POR_CAP), r = est.r[i] || {};
  $('cap-titulo').textContent = CAPITULOS[c].titulo; $('cap-numero').textContent = `Pregunta ${i + 1} de ${TOTAL}`;
  $('texto-pregunta').textContent = PREGUNTAS[i]; area.value = r.t || ''; $('persona').setAttribute('aria-pressed', !!r.p);
  $('anterior').disabled = i === 0; $('anterior').style.visibility = i ? '' : 'hidden'; $('guardado').textContent = '';
  const h = $('pregunta'); h.classList.remove('cambia'); void h.offsetWidth; h.classList.add('cambia'); h.scrollTop = 0;
}
function abrirPregunta(i) { mostrar(i); guardar(); navega('pregunta'); cancelAnimationFrame(florAnim); pintarFlorActual(); }
function anotar() {
  const t = area.value, p = $('persona').getAttribute('aria-pressed') === 'true';
  const antes = contestada(est.pos);
  if (t.trim() || p) est.r[est.pos] = p ? { t, p: 1 } : { t }; else delete est.r[est.pos];
  const bien = guardar();
  if (antes !== contestada(est.pos)) { const k = Math.floor(est.pos / POR_CAP); crecerFlor($('flor'), k, florAhora, apertura(enCapitulo(k))); }
  $('guardado').textContent = bien ? 'Guardado' : 'No se pudo guardar. No cierres esta página y crea tu código.';
}
area.addEventListener('input', () => { clearTimeout(aviso); aviso = setTimeout(anotar, 350); });
const yaGuardar = () => { if (aviso && activa === 'pregunta') { clearTimeout(aviso); aviso = 0; anotar(); } };
addEventListener('pagehide', yaGuardar); document.addEventListener('visibilitychange', () => { if (document.hidden) yaGuardar(); });
$('persona').onclick = (e) => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); clearTimeout(aviso); aviso = 0; anotar(); };

function mover(d) {
  yaGuardar(); area.blur();
  const i = est.pos, c = Math.floor(i / POR_CAP), j = i + d;
  if (d > 0 && j % POR_CAP === 0) { if (enCapitulo(c)) return cerrarCapitulo(c); if (j >= TOTAL) return contestadas() ? irAlFinal() : (pintarLista(), navega('capitulos')); }
  if (j < 0 || j >= TOTAL) return;
  mostrar(j); guardar();
  if (Math.floor(j / POR_CAP) !== c) pintarFlorActual();
}
$('siguiente').onclick = () => mover(1); $('anterior').onclick = () => mover(-1);
$('a-capitulos').onclick = () => { yaGuardar(); pintarLista(); navega('capitulos'); };

function cerrarCapitulo(c) {
  const n = enCapitulo(c), ultimo = c === CAPITULOS.length - 1;
  $('cierre-texto').textContent = CAPITULOS[c].cierre;
  $('cierre-cuenta').textContent = n === POR_CAP ? 'Esta flor ya abrió por completo.' : `Contestaste ${n} de 10. Puedes volver por las demás cuando quieras.`;
  $('cierre-seguir').textContent = ultimo ? 'Ver mi ramo' : 'Siguiente flor';
  $('cierre-seguir').onclick = () => (ultimo ? irAlFinal() : abrirPregunta((c + 1) * POR_CAP));
  navega('cierre'); crecerFlor($('flor-grande'), c, 0.05, apertura(n), 3200);
}
$('cierre-ver').onclick = () => { pintarLista(); navega('capitulos'); };

// Con el teclado abierto se aprovecha todo el espacio para escribir (iPhone no encoge la página solo).
const vv = window.visualViewport; let altoMayor = innerHeight;
function teclado() {
  if (!vv) return; altoMayor = Math.max(altoMayor, vv.height);
  const abierto = document.activeElement === area && vv.height < altoMayor * 0.8;
  document.body.classList.toggle('escribiendo', abierto);
  document.documentElement.style.setProperty('--alto', abierto ? `${vv.height}px` : '100dvh');
  if (abierto) scrollTo(0, 0);
}
vv?.addEventListener('resize', teclado); addEventListener('resize', teclado); area.addEventListener('focus', () => setTimeout(teclado, 350)); area.addEventListener('blur', () => setTimeout(teclado, 60));
addEventListener('orientationchange', () => { altoMayor = 0; });

// ---------- Final: el ramo que ella abrió y su código ----------
function prepararFinal() {
  const n = contestadas();
  ramo.t = Math.max(ramo.t, 30); ramo.subeMeta = 0.25;
  ramo.abrir(Array(10).fill(0.04), true); ramo.abrir(CAPITULOS.map((_, k) => apertura(enCapitulo(k))));
  $('final-titulo').textContent = n === TOTAL ? `Gracias, ${REGALO.para}` : 'Así va tu ramo';
  $('final-texto').textContent = n === TOTAL ? 'Contestaste las cien. Este ramo lo abriste tú, palabra por palabra.' : `Llevas ${n} de ${TOTAL}. Puedes darme tu código hoy y seguir después.`;
  $('final-volver').textContent = n === TOTAL ? 'Volver a mis flores' : 'Seguir contestando';
}
function irAlFinal() { prepararFinal(); navega('final'); }
$('a-final').onclick = irAlFinal;
$('final-volver').onclick = $('tarjeta-volver').onclick = () => { pintarLista(); navega('capitulos'); };

let archivos = [], partes = [], base = '';
$('crear').onclick = async () => {
  navega('tarjeta'); $('tarjetas').replaceChildren(); $('tarjeta-texto').textContent = 'Preparando tu código…'; $('enviar').hidden = $('guardar').hidden = $('mostrar').hidden = true;
  try {
    const [{ empacar }, { hacerTarjetas }] = await Promise.all([import('./codec.js'), import('./tarjeta.js')]);
    const d = new Date(), fecha = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    partes = empacar({ fecha, respuestas: PREGUNTAS.map((_, i) => est.r[i] || { t: '' }) }).partes;
    base = new URL('leer/', location.href).href.split(/[?#]/)[0];
    const conFlor = CAPITULOS.map((_, k) => k).sort((a, b) => enCapitulo(b) - enCapitulo(a) || a - b).slice(0, 5);
    const flores = hayRamo ? conFlor.map((k) => { const c = document.createElement('canvas'); c.width = c.height = 420; ramo.retrato(c.getContext('2d'), k, apertura(enCapitulo(k)), k * 0.7); return c; }) : [];
    const blobs = await hacerTarjetas({ partes, base, contestadas: contestadas(), fecha, flores });
    archivos = blobs.map((b, i) => new File([b], blobs.length > 1 ? `respuestas-de-mama-${i + 1}.png` : 'respuestas-de-mama.png', { type: 'image/png' }));
    $('tarjetas').replaceChildren(...archivos.map((f) => Object.assign(new Image(), { src: URL.createObjectURL(f), alt: 'Tarjeta con el código de tus respuestas' })));
    $('tarjeta-texto').textContent = archivos.length > 1 ? `Me contaste tanto que ocupó ${archivos.length} tarjetas. Mándamelas todas.` : 'Mándame esta tarjeta o enséñame el código. Solo quien lo tenga puede leer tus respuestas.';
    $('enviar').hidden = !(navigator.canShare && navigator.canShare({ files: archivos })); $('guardar').hidden = $('mostrar').hidden = false;
  } catch (e) {
    console.error(e); $('tarjeta-texto').textContent = 'No se pudo crear el código. Tus respuestas siguen guardadas: revisa tu conexión, vuelve a tus flores e inténtalo otra vez.';
  }
};
$('enviar').onclick = async () => { try { await navigator.share({ files: archivos }); } catch (e) { if (e.name !== 'AbortError') $('guardar').click(); } };
$('guardar').onclick = async () => {
  for (const f of archivos) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove(); await new Promise((ok) => setTimeout(ok, 500)); }
};

// Código en grande: si son varios, van pasando solos para escanearlos de corrido.
let giroQR;
$('mostrar').onclick = async () => {
  const { qrDe, pintarQR } = await import('./tarjeta.js'), codigos = await Promise.all(partes.map((p) => qrDe(p, base)));
  const cv = $('qr-vivo'), x = cv.getContext('2d'); let i = 0;
  const pinta = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 1000); pintarQR(x, codigos[i], 0, 0, 1000); $('en-vivo-texto').textContent = codigos.length > 1 ? `Código ${i + 1} de ${codigos.length}. Van pasando solos.` : 'Enséñame este código para escanearlo.'; i = (i + 1) % codigos.length; };
  pinta(); $('en-vivo').showModal(); if (codigos.length > 1) giroQR = setInterval(pinta, 1600);
};
$('en-vivo').addEventListener('close', () => clearInterval(giroQR));

// Si llega una versión nueva mientras sigue en la portada, se recarga para usarla.
if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (activa === 'portada') location.reload(); }, { once: true });
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
