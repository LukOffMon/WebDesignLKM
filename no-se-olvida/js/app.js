/* No se olvida. Sin dependencias, sin red, sin rastreo. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var aviso = $('.aviso'), tAviso;
  function avisa(t) {
    aviso.textContent = t; aviso.classList.add('ver');
    clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove('ver'); }, 3200);
  }

  // lo que comparte con extra.js
  function guardaImagen(k, nombre) {
    k.toBlob(function (blob) {
      var file; try { file = new File([blob], nombre, { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      avisa('Imagen descargada.');
    }, 'image/png');
  }
  window.NSOU = { avisa: avisa, guardaImagen: guardaImagen, quieto: quieto };

  /* ---- la barda que se rasca ---- */
  (function () {
    var barda = $('.barda'), lienzo = $('.cal');
    if (!barda || !lienzo) return;
    var c = lienzo.getContext('2d'), W, H, ancho, brocha, tocado, celdas, cols, filas, listo = false, terminado = false, demo = 0;
    var boton = $('.quitar');

    function azar(a, b) { return a + Math.random() * (b - a); }

    function pinta() {
      var r = barda.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; ancho = innerWidth;
      lienzo.width = W * d; lienzo.height = H * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#eef1f0'; c.fillRect(0, 0, W, H);
      // pasadas de brocha: la cal nunca queda pareja
      for (var i = 0; i < 90; i++) {
        c.globalAlpha = azar(.03, .1);
        c.fillStyle = Math.random() < .55 ? '#ffffff' : '#aab3bd';
        c.fillRect(azar(-80, W), azar(0, H), azar(120, W * .7), azar(3, 26));
      }
      c.globalAlpha = 1;
      var angosto = W < 640;
      var lineas = angosto ? ['AQUÍ', 'NO PASÓ', 'NADA'] : ['AQUÍ NO', 'PASÓ NADA'];
      var fuente = function (t) { return '900 ' + t + 'px Pared, "Arial Narrow", Impact, sans-serif'; };
      c.font = fuente(100);
      var m = Math.max.apply(null, lineas.map(function (l) { return c.measureText(l).width; }));
      var t = Math.min((W * (angosto ? .88 : .9)) / m * 100, (H * .9) / (lineas.length * .78 + .16));
      c.font = fuente(t); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      var paso = t * .78, y0 = H / 2 - paso * lineas.length / 2 + t * .82;
      c.fillStyle = '#cf1f3a';
      lineas.forEach(function (l, i) { c.fillText(l, W / 2, y0 + i * paso); });
      // poros y arrastres de brocha sobre la letra
      c.fillStyle = '#eef1f0';
      for (i = 0; i < W * H / 420; i++) {
        c.globalAlpha = azar(.25, .8);
        c.fillRect(azar(0, W), azar(0, H), azar(1, 9), azar(.6, 2));
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'destination-out';
      brocha = Math.max(26, Math.min(W, 1100) * .052);
      cols = 32; filas = 18; celdas = new Uint8Array(cols * filas); tocado = 0;
      barda.classList.add('lista'); listo = true;
    }

    function mancha(x, y) {
      c.beginPath();
      for (var i = 0; i < 11; i++) {
        var a = i / 11 * Math.PI * 2, r = brocha * azar(.62, 1.12);
        c.lineTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * .85);
      }
      c.closePath(); c.fill();
      for (i = 0; i < 3; i++) c.fillRect(x + azar(-2, 2) * brocha, y + azar(-1.5, 1.5) * brocha, azar(2, 8), azar(1, 5));
      var rx = Math.ceil(brocha / (W / cols)), ry = Math.ceil(brocha * .7 / (H / filas));
      var cx = Math.floor(x / W * cols), cy = Math.floor(y / H * filas);
      for (var u = cx - rx + 1; u < cx + rx; u++) for (var v = cy - ry + 1; v < cy + ry; v++) {
        if (u >= 0 && v >= 0 && u < cols && v < filas && !celdas[v * cols + u]) { celdas[v * cols + u] = 1; tocado++; }
      }
    }
    function trazo(x0, y0, x1, y1) {
      var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / (brocha * .45)));
      for (var i = 1; i <= n; i++) mancha(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n);
    }
    function termina() {
      if (terminado) return;
      terminado = true; cancelAnimationFrame(demo);
      lienzo.classList.add('fuera');
      if (boton) { boton.textContent = 'Volver a encalar'; }
    }
    function encala() {
      terminado = false; lienzo.style.display = ''; pinta(); lienzo.classList.remove('fuera');
      boton.textContent = 'Quitar la pintura';
    }

    // Unos raspones al entrar, para que se entienda que hay algo abajo.
    function raspones() {
      var ruta = [[.03, .3, .42, .2], [.44, .38, .06, .47], [.1, .8, .62, .7], [.95, .62, .7, .78]];
      if (quieto) { ruta.forEach(function (r) { trazo(r[0] * W, r[1] * H, r[2] * W, r[3] * H); }); return; }
      var i = 0, p = 0, x, y;
      (function sigue() {
        if (terminado || i >= ruta.length) return;
        var r = ruta[i]; if (p === 0) { x = r[0] * W; y = r[1] * H; }
        p = Math.min(1, p + .06);
        var nx = (r[0] + (r[2] - r[0]) * p) * W, ny = (r[1] + (r[3] - r[1]) * p) * H + Math.sin(p * 9) * brocha * .3;
        trazo(x, y, nx, ny); x = nx; y = ny;
        if (p >= 1) { i++; p = 0; }
        demo = requestAnimationFrame(sigue);
      })();
    }

    var ux = null, uy = null;
    function mueve(e) {
      if (!listo || terminado) return;
      var r = lienzo.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (ux === null) { mancha(x, y); } else { trazo(ux, uy, x, y); }
      ux = x; uy = y;
      if (tocado > cols * filas * .5) termina();
    }
    lienzo.addEventListener('pointerdown', function (e) { ux = uy = null; mueve(e); });
    lienzo.addEventListener('pointermove', mueve);
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { lienzo.addEventListener(n, function () { ux = uy = null; }); });
    if (boton) boton.addEventListener('click', function () { if (terminado) encala(); else termina(); });
    $('.muro-abajo').addEventListener('focusin', termina);
    addEventListener('resize', function () { if (!terminado && innerWidth !== ancho) pinta(); });

    var ya = false;
    function empieza() { if (ya) return; ya = true; pinta(); setTimeout(raspones, quieto ? 0 : 700); }
    if (document.fonts && document.fonts.load) {
      document.fonts.load('900 100px Pared').then(empieza, empieza);
      setTimeout(empieza, 2500);
    } else empieza();
  })();

  /* ---- un punto, una persona ---- */
  (function () {
    var campo = $('.campo'); if (!campo) return;
    var dentro = $('.campo-in'), num = $('.contador b'), bloques = $$('.puntos', campo), pend = false;
    function mide() {
      var w = dentro.clientWidth, paso = w > 700 ? 5 : 4, cols = Math.floor(w / paso);
      dentro.style.setProperty('--paso', paso + 'px');
      bloques.forEach(function (b) {
        var n = +b.dataset.n;
        b.style.setProperty('--cols', cols);
        b.style.setProperty('--filas', Math.floor(n / cols));
        b.style.setProperty('--sobra', n % cols);
      });
      cuenta();
    }
    function cuenta() {
      pend = false;
      var linea = innerHeight * .8, total = 0;
      bloques.forEach(function (b) {
        var r = b.getBoundingClientRect();
        total += +b.dataset.n * Math.max(0, Math.min(1, (linea - r.top) / r.height));
      });
      num.textContent = fmt(total);
    }
    addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(cuenta); } }, { passive: true });
    addEventListener('resize', mide);
    mide();
  })();

  /* ---- casos: enlaces directos, filtros y cuenta personal ---- */
  function abre(id, sinFiltro) {
    var d = id && document.getElementById(id);
    if (!d || !d.classList.contains('caso')) return false;
    if (d.hidden && !sinFiltro && limpia) limpia();
    d.open = true;
    return d;
  }
  function porHash() {
    var id = decodeURIComponent(location.hash.slice(1)), d = abre(id);
    if (d) requestAnimationFrame(function () { d.scrollIntoView({ block: 'start' }); });
  }
  var limpia = null;

  (function () {
    var barra = $('.barra'); if (!barra) return;
    var busca = $('.busca input'), tema = $('.tema select'), ir = $('.ir select'), cuantos = $('.cuantos'), vacio = $('.vacio');
    var casos = $$('.linea .caso'), eras = $$('.linea .era'), t;
    var plano = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };
    var edos = $$('[data-edo]'), justs = $$('[data-just]'), activos = $('.activos'), edo = '', just = '';
    function deUrl() {
      var u = new URLSearchParams(location.search);
      busca.value = u.get('q') || '';
      tema.value = u.get('tema') || ''; if (tema.selectedIndex < 0) tema.value = '';
      edo = edos.some(function (b) { return b.dataset.edo === u.get('estado'); }) ? u.get('estado') : '';
      just = justs.some(function (b) { return b.dataset.just === u.get('quedo'); }) ? u.get('quedo') : '';
    }
    function aUrl() {
      var u = new URLSearchParams();
      if (busca.value.trim()) u.set('q', busca.value.trim());
      if (tema.value) u.set('tema', tema.value);
      if (edo) u.set('estado', edo);
      if (just) u.set('quedo', just);
      var s = u.toString();
      try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) { /* sin historial */ }
      activos.hidden = !s;
      var p = [];
      edos.forEach(function (b) { var si = b.dataset.edo === edo; b.setAttribute('aria-pressed', si); if (si) p.push(b.title); });
      justs.forEach(function (b) { var si = b.dataset.just === just; b.setAttribute('aria-pressed', si); if (si) p.push($('.estado', b).textContent); });
      if (tema.value) p.unshift(tema.options[tema.selectedIndex].text);
      if (busca.value.trim()) p.unshift('«' + busca.value.trim() + '»');
      $('span', activos).textContent = p.join(', ') + ': ' + cuantos.textContent;
    }
    function filtra() {
      var q = plano(busca.value).split(/\s+/).filter(Boolean), k = tema.value, n = 0;
      casos.forEach(function (c) {
        var si = (!edo || (' ' + c.dataset.donde + ' ').indexOf(' ' + edo + ' ') > -1) && (!just || c.dataset.justicia === just) && (!k || (' ' + c.dataset.temas + ' ').indexOf(' ' + k + ' ') > -1) && q.every(function (p) { return c.dataset.buscar.indexOf(p) > -1; });
        c.hidden = !si; if (si) n++;
      });
      eras.forEach(function (e) { e.hidden = !$('.caso:not([hidden])', e); });
      $('.lema.blanca').hidden = n < casos.length;
      vacio.hidden = n > 0;
      cuantos.textContent = n === 1 ? '1 caso' : n + ' casos';
      aUrl();
    }
    function alInicio() {
      var y = $('#linea').getBoundingClientRect().top + scrollY + $('.linea-cab').offsetHeight;
      if (scrollY > y) scrollTo({ top: y, behavior: 'instant' });
    }
    function aResultados() { scrollTo({ top: $('#linea').getBoundingClientRect().top + scrollY + $('.linea-cab').offsetHeight, behavior: 'instant' }); }
    limpia = function () { busca.value = ''; tema.value = ''; edo = just = ''; filtra(); };
    edos.forEach(function (b) { b.addEventListener('click', function () { var ya = edo === b.dataset.edo; limpia(); if (!ya) { edo = b.dataset.edo; filtra(); aResultados(); } }); });
    justs.forEach(function (b) { b.addEventListener('click', function () { var ya = just === b.dataset.just; limpia(); if (!ya) { just = b.dataset.just; filtra(); aResultados(); } }); });
    $('[data-limpiar]').addEventListener('click', function () { limpia(); aResultados(); busca.focus({ preventScroll: true }); });
    $('[data-copiar-busqueda]').addEventListener('click', function () { comparte({ title: 'No se olvida', text: '', url: location.href.split('#')[0] }); });
    if (location.search) { deUrl(); filtra(); if (!activos.hidden && !location.hash) { aResultados(); if (document.fonts) document.fonts.ready.then(aResultados); } }
    busca.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { filtra(); alInicio(); }, 140); });
    tema.addEventListener('change', function () { filtra(); alInicio(); });
    ir.addEventListener('change', function () {
      var e = $('#era-' + ir.value); if (!e) return;
      if (e.hidden) limpia();
      e.scrollIntoView();
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && document.activeElement !== ir) ir.value = e.target.dataset.era; if (e.isIntersecting) $$('[data-riel]').forEach(function (a) { if (a.dataset.riel === e.target.dataset.era) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
      }, { rootMargin: '-20% 0px -75% 0px' });
      eras.forEach(function (e) { io.observe(e); });
    }
  })();

  addEventListener('hashchange', porHash);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === location.hash) porHash();
  });
  if (location.hash) {
    porHash();
    // las letras llegan después y mueven la página: se corrige una vez, si la persona no se ha movido
    var yHash = null; setTimeout(function () { yHash = scrollY; }, 60);
    if (document.fonts) document.fonts.ready.then(function () { if (yHash === null || Math.abs(scrollY - yHash) < 200) porHash(); });
  }

  var LLAVE = 'no-se-olvida';
  var marcados = {};
  try { (JSON.parse(localStorage.getItem(LLAVE)) || []).forEach(function (i) { marcados[i] = 1; }); } catch (e) { marcados = {}; }
  var cN = $('.cuenta-n b'), bT = $('.tarjeta');
  function deMexico() { return $$('.linea .caso').filter(function (c) { return marcados[c.id]; }).length; }
  function refresca() {
    $$('.marcar').forEach(function (b) { b.setAttribute('aria-pressed', marcados[b.dataset.id] ? 'true' : 'false'); });
    if (cN) { var n = deMexico(); cN.textContent = n; bT.disabled = !n; }
  }
  refresca();

  function comparte(d) {
    if (navigator.share) { navigator.share(d).catch(function () {}); return; }
    var texto = (d.text ? d.text + ' ' : '') + d.url;
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(function () { avisa('Enlace copiado. Pégalo donde quieras.'); }, function () { prompt('Copia el enlace:', texto); });
    else prompt('Copia el enlace:', texto);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.classList.contains('marcar')) {
      var id = b.dataset.id;
      if (marcados[id]) delete marcados[id]; else marcados[id] = 1;
      try { localStorage.setItem(LLAVE, JSON.stringify(Object.keys(marcados))); } catch (x) { /* modo privado: solo dura esta visita */ }
      refresca();
      if (marcados[id]) avisa(cN ? 'Anotado. No te habían contado ' + deMexico() + '.' : 'Anotado.');
    }
    if (b.classList.contains('compartir')) comparte({ title: b.dataset.t, text: b.dataset.t + '. No se olvida.', url: b.dataset.u });
  });

  /* ---- imagen para compartir ---- */
  if (bT) bT.addEventListener('click', function () {
    var n = deMexico(), total = $$('.linea .caso').length;
    var k = document.createElement('canvas'); k.width = 1080; k.height = 1350;
    var g = k.getContext('2d');
    var f = function (p, t) { return p + ' ' + t + 'px Pared, "Arial Narrow", sans-serif'; };
    g.fillStyle = '#1d2c8f'; g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = '#eef1f0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(1080, 0);
    for (var x = 1080, i = 0; x >= 0; x -= 27, i++) g.lineTo(x, 235 + Math.sin(i * 1.7) * 26 + Math.sin(i * .6) * 34);
    g.closePath(); g.fill();
    g.fillStyle = '#cf1f3a'; g.font = f(900, 150); g.fillText('AQUÍ NO PASÓ NADA', 70, 165, 940);
    g.fillStyle = '#eef1f0'; g.font = f(800, 92); g.fillText('No me habían contado', 70, 430);
    g.fillStyle = '#ffc728'; g.font = f(900, 560); g.fillText(String(n), 58, 850);
    g.fillStyle = '#eef1f0'; g.font = f(800, 92); g.fillText('de ' + total + ' abusos de poder', 70, 970); g.fillText('en México.', 70, 1058);
    g.fillStyle = '#12163a'; g.fillRect(0, 1150, 1080, 200);
    g.fillStyle = '#ffc728'; g.font = f(900, 96); g.fillText('No se olvida', 70, 1250);
    g.fillStyle = '#eef1f0'; g.font = '500 34px Texto, sans-serif'; g.fillText('lukoffmon.github.io/WebDesignLKM/no-se-olvida', 70, 1308);
    guardaImagen(k, 'no-se-olvida.png');
  });
})();
