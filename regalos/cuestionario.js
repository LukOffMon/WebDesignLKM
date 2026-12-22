// Motor compartido de los regalos (mama/, papa/): guarda las respuestas, muestra las cien
// preguntas y crea la tarjeta con el código. Cada regalo pone su escena, su música y sus textos.
import { Dictado, hayDictado } from './dictado.js';

const POR_CAP = 10;
const $ = (id) => document.getElementById(id);
const crea = (tag, texto, clase) => { const e = document.createElement(tag); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; };

const PANTALLAS = (t) => `
<section id="carta" class="pantalla plana"><div class="columna">
  <h2 id="carta-titulo"></h2><div id="carta-texto"></div><p class="firma" id="firma"></p>
  <button class="boton" id="a-preguntas" type="button">${t.empezar}</button>
</div></section>

<section id="capitulos" class="pantalla plana"><div class="columna">
  <h2>${t.capitulos}</h2><p id="resumen" class="tenue"></p>
  <ol id="lista" class="lista"></ol>
  <button class="enlace" id="a-revisar" type="button">Revisar mis respuestas</button>
  <div class="pie"><button class="boton" id="continuar" type="button"></button>
  <button class="enlace" id="a-final" type="button">${t.aFinal}</button></div>
</div></section>

<section id="pregunta" class="pantalla plana"><div class="columna hoja">
  <header class="cabeza">
    <button class="icono" id="a-capitulos" type="button" aria-label="Ver todas las partes"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button>
    <div class="donde"><strong id="cap-titulo"></strong><span id="cap-numero"></span></div>
    <button class="icono letra" id="letra" type="button" aria-pressed="false" aria-label="Letra más grande"><span aria-hidden="true">A<b>A</b></span></button>
  </header>
  <div class="avance" id="avance" role="img"></div>
  <canvas id="vineta" class="vineta" aria-hidden="true"></canvas>
  <h2 id="texto-pregunta" tabindex="-1"></h2>
  <textarea id="respuesta" aria-labelledby="texto-pregunta" autocapitalize="sentences"></textarea>
  <div class="ayudas">
    <button class="ayuda" id="dictar" type="button" aria-pressed="false" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg><span>Dictar</span></button>
    <button class="ayuda" id="persona" type="button" aria-pressed="false"><span>Mejor en persona</span></button>
  </div>
  <p class="estado" id="guardado" role="status"></p><button class="enlace recuperar" id="recuperar" type="button" hidden>Recuperar lo que borré</button>
  <div class="pasos"><button class="boton suave" id="anterior" type="button">Anterior</button><button class="boton" id="siguiente" type="button"></button></div>
</div></section>

<section id="cierre" class="pantalla plana"><div class="columna centrada">
  <canvas id="vineta-grande" class="vineta-grande" aria-hidden="true"></canvas>
  <h2 id="cierre-texto"></h2><p id="cierre-cuenta" class="tenue"></p>
  <button class="boton" id="cierre-seguir" type="button"></button>
  <button class="enlace" id="cierre-faltan" type="button">Contestar las que me salté</button>
  <button class="enlace" id="cierre-avance" type="button">Mandarte lo que llevo</button>
</div></section>

<section id="revisar" class="pantalla plana"><div class="columna">
  <h2>Mis respuestas</h2>
  <div class="filtros" role="group" aria-label="Qué mostrar"><button type="button" id="f-si" aria-pressed="true"></button><button type="button" id="f-no" aria-pressed="false"></button></div>
  <p class="tenue">Toca una para abrirla. Los cambios se guardan solos.</p>
  <ol id="lista-respuestas" class="respuestas"></ol>
  <div class="pie"><button class="boton suave" id="revisar-volver" type="button">Volver</button></div>
</div></section>

<section id="final" class="pantalla sobre-escena"><div class="abajo">
  <h2 id="final-titulo"></h2><p id="final-texto"></p>
  <button class="boton" id="crear" type="button">Crear mi código</button>
  <button class="enlace" id="final-volver" type="button"></button>
</div></section>

<section id="tarjeta" class="pantalla plana"><div class="columna centrada">
  <h2>Aquí va todo lo que me contaste</h2><p id="tarjeta-texto" class="tenue" role="status"></p>
  <button class="boton" id="enviar" type="button" hidden>Mandártela</button>
  <button class="boton suave" id="guardar" type="button">Guardar en mi celular</button>
  <div id="tarjetas" class="tarjetas"></div>
  <button class="enlace" id="mostrar" type="button">Mostrar el código en grande</button>
  <button class="enlace" id="tarjeta-volver" type="button">Volver</button>
  <p class="tenue chica">Si después escribes algo más, vuelve aquí y crea el código otra vez.</p>
</div></section>`;

export async function montar({ llave, familia, REGALO, CAPITULOS, escena, musica, textos: t }) {
  const PREGUNTAS = CAPITULOS.flatMap((c) => c.preguntas), TOTAL = PREGUNTAS.length;
  document.querySelector('main').insertAdjacentHTML('beforeend', PANTALLAS(t));
  document.body.insertAdjacentHTML('beforeend', '<dialog id="en-vivo" class="en-vivo" aria-labelledby="en-vivo-texto"><canvas id="qr-vivo" width="1000" height="1000" role="img" aria-label="Código QR"></canvas><p id="en-vivo-texto"></p><form method="dialog"><button class="boton">Listo</button></form></dialog>');

  // ---------- Lo que escribe se guarda solo, en su celular ----------
  const PRUEBA = new URLSearchParams(location.search).has('prueba'); // respuestas de ejemplo; no lee ni guarda nada
  const vacio = { r: {}, pos: 0, abierto: false, grande: false };
  const leer = () => { try { const e = JSON.parse(localStorage.getItem(llave) || '{}'); return { ...vacio, ...e, r: { ...(e.r || {}) } }; } catch { return { ...vacio, r: {} }; } };
  let est = PRUEBA ? { ...vacio, abierto: true, r: (await import('./ejemplo.js')).respuestasDeEjemplo(PREGUNTAS) } : leer();
  if (!(est.pos >= 0 && est.pos < TOTAL)) est.pos = 0;
  const guardar = () => { if (PRUEBA) return true; try { localStorage.setItem(llave, JSON.stringify(est)); return true; } catch { return false; } };
  const puedeGuardar = guardar();

  const contestada = (i) => !!(est.r[i] && (est.r[i].p || est.r[i].t?.trim()));
  const enCapitulo = (c) => { let n = 0; for (let i = c * POR_CAP; i < (c + 1) * POR_CAP; i++) n += contestada(i); return n; };
  const contestadas = () => PREGUNTAS.reduce((n, _, i) => n + contestada(i), 0);
  const valores = () => CAPITULOS.map((_, k) => enCapitulo(k));
  const pendiente = (desde, hasta = TOTAL) => { for (let k = 0; k < hasta; k++) { const i = (desde + k) % TOTAL; if (!contestada(i)) return i; } return -1; };

  // ---------- Pantallas ----------
  let activa = 'portada', hayEscena = false;
  const sobreEscena = () => $(activa).classList.contains('sobre-escena');
  function ir(id) {
    if (id !== activa) { $(activa).removeAttribute('data-activa'); $(activa).inert = true; activa = id; $(id).inert = false; $(id).setAttribute('data-activa', ''); $(id).scrollTop = 0; }
    if (hayEscena) { if (sobreEscena()) { escena.medir(); escena.arrancar(); } else setTimeout(() => { if (!sobreEscena()) escena.parar(); }, 600); }
  }
  const preparar = { capitulos: pintarLista, final: prepararFinal, revisar: pintarRevisar, pregunta: () => { mostrar(est.pos); pintarVineta(); } };
  // El botón «atrás» del celular regresa de pantalla en vez de cerrar el regalo.
  function navega(id) { if (id !== activa) history.pushState({ id }, ''); ir(id); }
  const abre = (id) => { navega(id); preparar[id]?.(); };
  for (const s of document.querySelectorAll('.pantalla')) s.inert = s.id !== activa;
  addEventListener('popstate', (e) => { dejarPregunta(); const id = e.state?.id || 'portada'; ir(id); preparar[id]?.(); });
  addEventListener('resize', () => { if (hayEscena && sobreEscena()) escena.medir(); });

  escena.listo.then(() => {
    hayEscena = true; escena.portada(valores(), !est.abierto); if (sobreEscena()) { escena.medir(); escena.arrancar(); }
    if (activa === 'pregunta') pintarVineta(); if (activa === 'capitulos') pintarLista();
  }).catch(() => document.body.classList.add('sin-escena'));

  $('carta-titulo').textContent = `${REGALO.para}:`;
  $('carta-texto').append(...REGALO.carta.map((x) => crea('p', x)));
  $('firma').textContent = REGALO.firma ? `${REGALO.despedida}, ${REGALO.firma}` : REGALO.despedida;

  if (est.abierto) {
    const n = contestadas();
    $('portada-texto').textContent = n ? `Llevas ${n} de ${TOTAL}. Todo está como lo dejaste.` : 'Qué gusto verte otra vez.';
    $('abrir').textContent = 'Seguir donde me quedé'; $('ver-inicio').hidden = false;
  }
  if (PRUEBA) { $('portada-texto').textContent = 'Modo de prueba: las cien respuestas son de ejemplo y aquí no se guarda nada.'; $('abrir').textContent = 'Ver cómo termina'; $('ver-inicio').textContent = 'Ver el regalo desde el inicio'; }
  if (!puedeGuardar) $('portada-texto').textContent = 'Este navegador no deja guardar respuestas (quizá es una ventana privada). Abre el enlace en Safari o Chrome normal antes de empezar.';

  // ---------- Música ----------
  const botonMusica = $('musica'); let conMusica = false;
  function suena(si) { conMusica = si; if (si) musica.tocar(); else musica.callar(); botonMusica.hidden = false; botonMusica.setAttribute('aria-pressed', si); }
  botonMusica.onclick = () => suena(!conMusica);

  // ---------- Portada e inicio ----------
  function verInicio() {
    $('inicio-texto').hidden = true; $('saltar').hidden = false; navega('inicio');
    if (hayEscena) escena.nacer(textoInicio); else escena.listo.then(() => escena.nacer(textoInicio)).catch(textoInicio);
  }
  function textoInicio() { if (!$('inicio-texto').hidden) return; $('saltar').hidden = true; $('inicio-texto').hidden = false; if (hayEscena) escena.conTexto(); }
  $('abrir').onclick = () => {
    suena(true); navigator.storage?.persist?.().catch(() => {});
    if (PRUEBA) abre('final'); else if (!est.abierto) verInicio(); else { const n = contestadas(); if (n === TOTAL) abre('capitulos'); else abrirPregunta(contestada(est.pos) ? pendiente(est.pos) : est.pos); }
  };
  $('ver-inicio').onclick = () => { suena(true); verInicio(); };
  $('saltar').onclick = () => { if (hayEscena) escena.saltar(); textoInicio(); };
  $('a-carta').onclick = () => navega('carta');
  $('a-preguntas').onclick = () => { est.abierto = true; guardar(); if (contestadas()) abre('capitulos'); else abrirPregunta(est.pos); };

  // ---------- Capítulos ----------
  const filas = CAPITULOS.map((c, k) => {
    const li = crea('li'), b = crea('button'), cv = crea('canvas'), n = crea('span');
    b.type = 'button'; cv.width = cv.height = 204; cv.setAttribute('aria-hidden', 'true'); b.append(cv, crea('b', c.titulo), n); li.append(b); $('lista').append(li);
    b.onclick = () => { const i = pendiente(k * POR_CAP, POR_CAP); abrirPregunta(i < 0 ? k * POR_CAP : i); };
    return { b, cv, n };
  });
  function pintarLista() {
    const n = contestadas();
    $('resumen').textContent = n === 0 ? t.resumenVacio : n === TOTAL ? t.resumenLleno : `Llevas ${n} de ${TOTAL}. Entra donde quieras, no hay orden.`;
    $('continuar').textContent = n === TOTAL ? 'Crear mi código' : n ? 'Continuar' : 'Empezar por la primera';
    $('a-final').hidden = !n || n === TOTAL; $('a-revisar').hidden = !n;
    filas.forEach(({ b, cv, n: e }, k) => {
      const c = enCapitulo(k); e.textContent = c === POR_CAP ? 'Completa' : c ? `${c} de 10` : ''; b.classList.toggle('llena', c === POR_CAP);
      if (hayEscena) escena.vineta(cv.getContext('2d'), k, c);
    });
  }
  $('continuar').onclick = () => { const i = pendiente(est.pos); if (i < 0) abre('final'); else abrirPregunta(i); };

  // ---------- Preguntas ----------
  const area = $('respuesta'), vin = $('vineta'), grande = $('vineta-grande');
  [vin.width, vin.height] = t.vineta; [grande.width, grande.height] = t.vinetaGrande;
  area.placeholder = hayDictado ? 'Escribe aquí, o toca «Dictar» y cuéntamelo' : 'Escribe aquí, o toca el micrófono de tu teclado y cuéntamelo';
  $('avance').append(...Array.from({ length: POR_CAP }, () => crea('i')));
  let anim, valor = 0, espera = 0, respaldo = '', regreso = '';
  const capDe = (i) => Math.floor(i / POR_CAP);
  function pintarVineta() { cancelAnimationFrame(anim); if (!hayEscena) return; const k = capDe(est.pos); valor = enCapitulo(k); escena.vineta(vin.getContext('2d'), k, valor); }
  function animar(ctx, k, de, a, ms) {
    cancelAnimationFrame(anim); if (!hayEscena) return;
    const t0 = performance.now();
    const paso = (ahora) => { const q = Math.min(1, (ahora - t0) / ms), e = 1 - Math.pow(1 - q, 3); valor = de + (a - de) * e; escena.vineta(ctx, k, valor, q); if (q < 1) anim = requestAnimationFrame(paso); };
    anim = requestAnimationFrame(paso);
  }
  function pintarAvance() {
    const c = capDe(est.pos), n = enCapitulo(c);
    [...$('avance').children].forEach((el, k) => { el.className = `${contestada(c * POR_CAP + k) ? 'si' : ''} ${c * POR_CAP + k === est.pos ? 'aqui' : ''}`; });
    $('avance').setAttribute('aria-label', `${n} de ${POR_CAP} contestadas en esta parte`);
    const lista = !!area.value.trim() || $('persona').getAttribute('aria-pressed') === 'true';
    $('siguiente').textContent = regreso ? 'Guardar y volver' : lista ? 'Guardar y seguir' : 'Saltar por ahora';
    $('siguiente').classList.toggle('vacio', !lista && !regreso);
  }
  function mostrar(i) {
    est.pos = i; const c = capDe(i), r = est.r[i] || {};
    $('cap-titulo').textContent = CAPITULOS[c].titulo; $('cap-numero').textContent = t.numero(i + 1, TOTAL);
    $('texto-pregunta').textContent = PREGUNTAS[i]; area.value = respaldo = r.t || ''; $('persona').setAttribute('aria-pressed', !!r.p);
    $('anterior').style.visibility = i && !regreso ? '' : 'hidden'; $('recuperar').hidden = true;
    aviso(puedeGuardar ? (contestada(i) ? 'Guardada. Puedes cambiarla cuando quieras.' : 'Se guarda solo mientras escribes.') : 'Este navegador no está guardando. No cierres la página sin crear tu código.');
    const h = $('pregunta'); h.classList.remove('cambia'); void h.offsetWidth; h.classList.add('cambia'); h.scrollTop = 0; pintarAvance();
  }
  const aviso = (x) => { $('guardado').textContent = x; };
  function abrirPregunta(i, vuelve = '') { regreso = vuelve; mostrar(i); guardar(); navega('pregunta'); pintarVineta(); }

  function anotar() {
    clearTimeout(espera); espera = 0;
    const x = area.value, p = $('persona').getAttribute('aria-pressed') === 'true', antes = contestada(est.pos);
    if (x.trim() || p) est.r[est.pos] = p ? { t: x, p: 1 } : { t: x }; else delete est.r[est.pos];
    const bien = guardar(), k = capDe(est.pos);
    if (antes !== contestada(est.pos)) animar(vin.getContext('2d'), k, valor, enCapitulo(k), 1300);
    aviso(bien ? (contestada(est.pos) ? 'Guardada' : 'Se guarda solo mientras escribes.') : 'No se pudo guardar. No cierres la página y crea tu código.'); pintarAvance();
  }
  area.addEventListener('input', () => {
    // Si borra de golpe algo ya escrito, se puede recuperar
    const v = area.value; if (v.length >= respaldo.length * 0.5) { if (v.length > respaldo.length || v.length > 15) respaldo = v; $('recuperar').hidden = true; } else if (respaldo.trim().length > 15) $('recuperar').hidden = false;
    aviso('Guardando…'); clearTimeout(espera); espera = setTimeout(anotar, 350); pintarAvance();
  });
  $('recuperar').onclick = () => { area.value = respaldo; $('recuperar').hidden = true; anotar(); };
  const yaGuardar = () => { if (espera && activa === 'pregunta') anotar(); };
  const dejarPregunta = () => { yaGuardar(); dictado?.cancelar(); };
  addEventListener('pagehide', yaGuardar); document.addEventListener('visibilitychange', () => { if (document.hidden) dejarPregunta(); });
  $('persona').onclick = () => { const b = $('persona'), si = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', si); anotar(); if (si) aviso('Anotada: esta me la cuentas en persona.'); };

  // Dictado por voz; la música se calla mientras escucha
  let dictado = null;
  if (hayDictado) {
    const b = $('dictar'); b.hidden = false;
    const cierra = () => { b.setAttribute('aria-pressed', 'false'); b.lastElementChild.textContent = 'Dictar'; if (conMusica) musica.tocar(); };
    dictado = new Dictado({
      frase: (x) => { const v = area.value.trimEnd(), nueva = !v || /[.!?…]$/.test(v); area.value = `${v}${v ? ' ' : ''}${nueva ? x[0].toUpperCase() + x.slice(1) : x}`; if (area.value.length > respaldo.length) respaldo = area.value; area.scrollTop = area.scrollHeight; anotar(); if (dictado.activo) aviso('Te escucho…'); },
      oyendo: (x) => aviso(x ? `… ${x.slice(-60)}` : 'Te escucho…'),
      fin: (error) => { cierra(); if (error === 'not-allowed' || error === 'service-not-allowed') aviso('Falta permiso para el micrófono. También puedes usar el micrófono de tu teclado.'); else if (error) aviso('No pude escuchar. Usa el micrófono de tu teclado o escribe.'); else aviso(area.value.trim() ? 'Guardada' : 'Se guarda solo mientras escribes.'); },
    });
    b.onclick = () => {
      if (dictado.activo) { dictado.terminar(); return; }
      yaGuardar(); area.blur(); musica.callar(); b.setAttribute('aria-pressed', 'true'); b.lastElementChild.textContent = 'Terminar'; aviso('Te escucho…');
      try { dictado.empezar(); } catch { dictado.activo = false; cierra(); aviso('No pude escuchar. Usa el micrófono de tu teclado o escribe.'); }
    };
  }

  const ponLetra = () => { document.documentElement.classList.toggle('letra-grande', !!est.grande); $('letra').setAttribute('aria-pressed', !!est.grande); };
  $('letra').onclick = () => { est.grande = !est.grande; guardar(); ponLetra(); }; ponLetra();

  let ultimoPaso = 0;
  function mover(d) {
    // Un doble toque no debe saltarse una pregunta
    const ahora = performance.now(); if (ahora - ultimoPaso < 450) return; ultimoPaso = ahora;
    dejarPregunta(); area.blur();
    if (regreso) { const a = regreso; regreso = ''; return abre(a); }
    const i = est.pos, c = capDe(i), j = i + d;
    if (d > 0 && j % POR_CAP === 0) { if (enCapitulo(c)) return cerrarCapitulo(c); if (j >= TOTAL) return abre('capitulos'); }
    if (j < 0) return;
    mostrar(j); guardar(); if (capDe(j) !== c) pintarVineta();
  }
  $('siguiente').onclick = () => mover(1); $('anterior').onclick = () => mover(-1);
  $('a-capitulos').onclick = () => { dejarPregunta(); regreso = ''; abre('capitulos'); };

  function cerrarCapitulo(c) {
    const n = enCapitulo(c), ultimo = c === CAPITULOS.length - 1;
    $('cierre-texto').textContent = CAPITULOS[c].cierre;
    $('cierre-cuenta').textContent = n === POR_CAP ? t.capLleno : `Contestaste ${n} de 10 en esta parte.`;
    $('cierre-seguir').textContent = ultimo ? t.verFinal : t.siguienteCap;
    $('cierre-seguir').onclick = () => { if (ultimo) abre('final'); else abrirPregunta((c + 1) * POR_CAP); };
    $('cierre-faltan').hidden = n === POR_CAP; $('cierre-faltan').onclick = () => abrirPregunta(pendiente(c * POR_CAP, POR_CAP));
    $('cierre-avance').hidden = ultimo;
    navega('cierre'); animar(grande.getContext('2d'), c, 0, n, 3200);
  }
  $('cierre-avance').onclick = () => abre('final');

  // ---------- Revisar ----------
  let verSi = true;
  function pintarRevisar() {
    const n = contestadas(); if (!n) verSi = false; if (n === TOTAL) verSi = true;
    $('f-si').textContent = `Contestadas (${n})`; $('f-no').textContent = `Me faltan (${TOTAL - n})`; $('f-si').setAttribute('aria-pressed', verSi); $('f-no').setAttribute('aria-pressed', !verSi);
    $('lista-respuestas').replaceChildren(...PREGUNTAS.map((q, i) => i).filter((i) => contestada(i) === verSi).map((i) => {
      const li = crea('li'), b = crea('button'), r = est.r[i]; b.type = 'button'; b.append(crea('strong', `${i + 1}. ${PREGUNTAS[i]}`));
      if (r?.t?.trim()) { const x = r.t.trim(); b.append(crea('span', x.length > 110 ? `${x.slice(0, 110).trimEnd()}…` : x)); }
      if (r?.p) b.append(crea('em', 'Me la cuentas en persona'.replace('Me la cuentas', 'Te la cuento')));
      b.onclick = () => abrirPregunta(i, 'revisar'); li.append(b); return li;
    }));
  }
  $('f-si').onclick = () => { verSi = true; pintarRevisar(); }; $('f-no').onclick = () => { verSi = false; pintarRevisar(); };
  $('a-revisar').onclick = () => { verSi = true; abre('revisar'); }; $('revisar-volver').onclick = () => abre('capitulos');

  // Con el teclado abierto se aprovecha todo el espacio para escribir (iPhone no encoge la página solo).
  const vv = window.visualViewport; let altoMayor = innerHeight;
  function teclado() {
    if (!vv) return; altoMayor = Math.max(altoMayor, vv.height);
    const abierto = document.activeElement === area && vv.height < altoMayor * 0.8;
    document.body.classList.toggle('escribiendo', abierto); document.documentElement.style.setProperty('--alto', abierto ? `${vv.height}px` : '100dvh');
    if (abierto) scrollTo(0, 0);
  }
  vv?.addEventListener('resize', teclado); addEventListener('resize', teclado); area.addEventListener('focus', () => setTimeout(teclado, 350)); area.addEventListener('blur', () => setTimeout(teclado, 60));
  addEventListener('orientationchange', () => { altoMayor = 0; });

  // Si el regalo está abierto en dos pestañas, no se pisan las respuestas.
  addEventListener('storage', (e) => {
    if (PRUEBA || e.key !== llave || e.newValue === null) return;
    const pos = est.pos, grande2 = est.grande; est = { ...leer(), pos, grande: grande2 };
    if (activa === 'pregunta') { if (!espera && document.activeElement !== area) { mostrar(pos); pintarVineta(); } } else preparar[activa]?.();
  });

  // ---------- Final y código ----------
  function prepararFinal() {
    const n = contestadas(), f = t.final(n, TOTAL); if (hayEscena) escena.final(valores(), n);
    $('final-titulo').textContent = f[0]; $('final-texto').textContent = f[1]; $('crear').disabled = !n;
    $('final-volver').textContent = n === TOTAL ? 'Revisar mis respuestas' : `Contestar las ${TOTAL - n} que faltan`;
    $('final-volver').onclick = () => { if (n === TOTAL) { verSi = true; abre('revisar'); } else abrirPregunta(pendiente(est.pos)); };
  }
  $('a-final').onclick = () => abre('final'); $('tarjeta-volver').onclick = () => abre('capitulos');

  let archivos = [], partes = [], base = '', creando = false;
  $('crear').onclick = async () => {
    if (creando) return; creando = true;
    navega('tarjeta'); $('tarjetas').replaceChildren(); $('tarjeta-texto').textContent = 'Preparando tu código…'; $('enviar').hidden = $('guardar').hidden = $('mostrar').hidden = true;
    try {
      const [{ empacar }, { hacerTarjetas }] = await Promise.all([import('./codec.js'), import('./tarjeta.js')]);
      const d = new Date(), fecha = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      partes = empacar({ familia, fecha, respuestas: PREGUNTAS.map((_, i) => est.r[i] || { t: '' }) }).partes;
      base = new URL('leer/', location.href).href.split(/[?#]/)[0];
      const blobs = await hacerTarjetas({ partes, base, contestadas: contestadas(), fecha, estilo: t.tarjeta, arte: hayEscena ? escena.arte(valores()) : null });
      const nombre = `respuestas-de-${t.archivo}`;
      archivos = blobs.map((b, i) => new File([b], blobs.length > 1 ? `${nombre}-${i + 1}.png` : `${nombre}.png`, { type: 'image/png' }));
      $('tarjetas').replaceChildren(...archivos.map((f) => Object.assign(new Image(), { src: URL.createObjectURL(f), alt: 'Tarjeta con el código de tus respuestas' })));
      $('tarjeta-texto').textContent = archivos.length > 1 ? `Me contaste tanto que ocupó ${archivos.length} tarjetas. Mándamelas todas.` : 'Mándame esta tarjeta, o enséñame el código cuando nos veamos. Quien la tenga puede leer tus respuestas.';
      const comparte = !!(navigator.canShare && navigator.canShare({ files: archivos }));
      $('enviar').hidden = !comparte; $('guardar').hidden = $('mostrar').hidden = false;
    } catch (e) { console.error(e); $('tarjeta-texto').textContent = 'No se pudo crear el código. Tus respuestas siguen guardadas: revisa tu conexión, vuelve e inténtalo otra vez.'; }
    creando = false;
  };
  $('enviar').onclick = async () => { try { await navigator.share({ files: archivos }); $('tarjeta-texto').textContent = 'Listo. Si no se mandó, toca el botón otra vez o guarda la tarjeta.'; } catch (e) { if (e.name !== 'AbortError') $('guardar').click(); } };
  $('guardar').onclick = async () => {
    for (const f of archivos) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove(); await new Promise((ok) => setTimeout(ok, 500)); }
    $('tarjeta-texto').textContent = 'Guardada en tu celular, en Descargas o Archivos. También puedes dejar el dedo sobre la imagen para guardarla en tus fotos.';
  };

  // Código en grande: si son varios, van pasando solos para escanearlos de corrido.
  let giroQR;
  $('mostrar').onclick = async () => {
    const { qrDe, pintarQR } = await import('./tarjeta.js'), codigos = await Promise.all(partes.map((p) => qrDe(p, base)));
    const x = $('qr-vivo').getContext('2d'); let i = 0;
    const pinta = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 1000); pintarQR(x, codigos[i], 0, 0, 1000); $('en-vivo-texto').textContent = codigos.length > 1 ? `Código ${i + 1} de ${codigos.length}. Van pasando solos.` : 'Enséñame este código para escanearlo.'; i = (i + 1) % codigos.length; };
    pinta(); $('en-vivo').showModal(); if (codigos.length > 1) giroQR = setInterval(pinta, 1600);
  };
  $('en-vivo').addEventListener('close', () => clearInterval(giroQR));

  // Si llega una versión nueva mientras sigue en la portada, se recarga para usarla.
  if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (activa === 'portada') location.reload(); }, { once: true });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  document.documentElement.dataset.listo = '';
}
