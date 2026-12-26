(function () {
  'use strict';
  var d = document, raiz = d.documentElement, b = d.body, R = b.dataset.r, sala = b.dataset.sala;
  var $ = function (s) { return d.querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  function lee(k) { try { return localStorage['lkmg' + k]; } catch (e) {} }
  function pon(k, v) { try { localStorage['lkmg' + k] = v; } catch (e) {} }

  // salas visitadas: su hilo queda teñido
  var vistas = (lee('Vistas') || '').split(',').filter(Boolean);
  if (vistas.indexOf(sala) < 0) { vistas.push(sala); pon('Vistas', vistas.join(',')); }
  var ligas = $$('.salas a'), n = 0;
  ligas.forEach(function (a) { if (vistas.indexOf(a.dataset.sala) >= 0) { a.classList.add('tejida'); n++; } });
  var act = $('.salas [aria-current]'), cont = $('.salas'); if (act && cont) cont.scrollLeft = act.offsetLeft - 60;
  var fin = $('#final'); if (fin && n === ligas.length) fin.textContent = 'Recorriste las ocho salas y todos los hilos quedaron teñidos. El 48 sigue sin terminarse de tejer.';

  // dial de certeza
  var dial = $('#dial'), en = raiz.lang === 'en';
  if (dial) {
    dial.hidden = false;
    var todos = $$('main .dicho'), out = $('#cuantas'), fl = d.createElement('span'), q = new URLSearchParams(location.search).get('certeza');
    fl.className = 'fleco'; fl.setAttribute('aria-hidden', 'true'); todos.forEach(function (x) { fl.append(d.createElement('i')); }); dial.append(fl);
    var pone = function (v, url) {
      raiz.dataset.certeza = v; var k = 0;
      todos.forEach(function (x, i) { var si = +x.dataset.c <= v; if (si) k++; fl.children[i].className = si ? '' : 'suelto'; });
      out.textContent = 'Ves ' + k + ' de ' + todos.length + (todos.length === 1 ? ' afirmación' : ' afirmaciones');
      $$('label', dial).forEach(function (l) { l.classList.toggle('dentro', +l.dataset.c <= v); });
      $$('.vacio').forEach(function (e) { var p = e.parentNode; p.classList.toggle('nada', !$$('.dicho', p).some(function (x) { return +x.dataset.c <= v; })); });
      if (url) { try { sessionStorage.lkmgCerteza = v; } catch (e) {} var u = new URL(location); v < 4 ? u.searchParams.set('certeza', v) : u.searchParams.delete('certeza'); history.replaceState(null, '', u); }
    };
    if (!/^[1-4]$/.test(q || '')) { try { q = sessionStorage.lkmgCerteza; } catch (e) {} }
    q = /^[1-4]$/.test(q || '') ? +q : 4; dial.certeza.value = q; pone(q);
    dial.addEventListener('change', function () {
      var v = +dial.certeza.value;
      // que el párrafo que se está leyendo no salte de lugar
      var ancla = $$('main h1,main h2,main h3').filter(function (h) { return h.offsetParent && h.getBoundingClientRect().top < innerHeight * .6; }).pop(), y = ancla && ancla.getBoundingClientRect().top;
      pone(v, true); if (ancla) scrollBy(0, ancla.getBoundingClientRect().top - y);
    });
    // un enlace a una afirmación siempre la muestra
    var hash = function () { var h; try { h = d.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {} if (h && h.classList.contains('dicho')) { if (+h.dataset.c > +dial.certeza.value) { dial.certeza.value = h.dataset.c; pone(+h.dataset.c, true); } h.scrollIntoView({ block: 'center' }); } }; addEventListener('hashchange', hash); hash();
    dial.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  // lectura simple
  var bs = $('#b-simple'); bs.hidden = false;
  var estado = function () { bs.setAttribute('aria-pressed', raiz.classList.contains('simple')); }; estado();
  bs.addEventListener('click', function () { var s = raiz.classList.toggle('simple'); pon('Simple', s ? '1' : ''); estado(); if (!s) (window.Telares || []).forEach(function (t) { t.medir(); t.barre(); }); dispatchEvent(new Event('lkmg-tema')); });

  // sonido: un hilo que zumba más agudo hacia la derecha
  var so = $('#b-sonido'), ac, osc, gan, AC = window.AudioContext || window.webkitAudioContext;
  if (so && AC) {
    so.hidden = false;
    so.addEventListener('click', function () {
      var on = so.getAttribute('aria-pressed') !== 'true'; so.setAttribute('aria-pressed', on);
      if (on && !ac) { ac = new AC(); gan = ac.createGain(); gan.gain.value = 0; gan.connect(ac.destination); osc = [1, 1.5, 2.01].map(function (m, i) { var o = ac.createOscillator(), g = ac.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = 98 * m; g.gain.value = [.5, .25, .12][i]; o.connect(g); g.connect(gan); o.start(); o.m = m; return o; }); }
      if (ac) { ac.resume(); gan.gain.setTargetAtTime(on ? .05 : 0, ac.currentTime, .4); }
    });
    // cada hilo que se toca suena y, donde el teléfono puede, vibra
    var ulti = 0; addEventListener('lkmg-pulsa', function (e) {
      if (!ac || so.getAttribute('aria-pressed') !== 'true' || ac.currentTime - ulti < .045) return; ulti = ac.currentTime; var i = e.detail[0], fu = e.detail[1], o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = 196 * Math.pow(2, [0, 3, 5, 7, 10][i % 5] / 12 + Math.floor(i / 5) / 5); g.gain.setValueAtTime(.09 * fu, ulti); g.gain.exponentialRampToValueAtTime(.0001, ulti + (i === 47 ? .12 : .9)); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ulti + 1);
      if (navigator.vibrate) navigator.vibrate(fu === 1 ? 14 : 5);
    });
    addEventListener('pointermove', function (e) { if (!ac || so.getAttribute('aria-pressed') !== 'true') return; var h = Math.floor(e.clientX / innerWidth * 48), f = 98 * Math.pow(2, [0, 3, 5, 7, 10][h % 5] / 12 + Math.floor(h / 5) / 6); osc.forEach(function (o) { o.frequency.setTargetAtTime(f * o.m, ac.currentTime, .09); }); });
    d.addEventListener('visibilitychange', function () { if (ac) d.hidden ? ac.suspend() : ac.resume(); });
  }

  // el calendario de su ausencia, en hora de México
  var hoy = (/[?&]fecha=(\d{4}-\d\d-\d\d)/.exec(location.search) || [])[1]; try { hoy = hoy || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' }); } catch (e) { hoy = new Date().toISOString().slice(0, 10); }
  var silla = $('#silla'); if (silla && hoy.slice(5) === '12-12') { silla.hidden = false; silla.lastChild.textContent = 'Hoy es su cumpleaños ' + (hoy.slice(0, 4) - 1946) + '. En 1994 la fiesta estaba lista y él no llegó. Este lugar es suyo.'; }
  var cd = $('#contador'); if (cd) { cd.hidden = false; cd.textContent = Math.round((Date.parse(hoy) - Date.parse('1994-12-08')) / 864e5).toLocaleString('es-MX') + ' días sin respuesta, contados desde el 8 de diciembre de 1994.'; }

  // línea de años
  var an = $('#anios');
  if (an) for (var a = 1946; a < 1994; a++) { // 48 hilos; 1994 comparte el último
    var li = $('#a' + a) || (a === 1993 ? $('#a1994') : null), e = d.createElement(li ? 'a' : 'i');
    if (li) { e.href = '#' + li.id; e.tabIndex = -1; e.innerHTML = '<span>' + li.id.slice(1) + '</span>'; } an.appendChild(e);
  }

  // teoría: una profundidad a la vez
  var niv = $('#niveles');
  if (niv) {
    var ns = $$('.nivel', niv), bar = d.createElement('div'); bar.className = 'pestanas'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Nivel de la explicación');
    var elige = function (i) { ns.forEach(function (x, j) { x.hidden = i !== j; bar.children[j].setAttribute('aria-pressed', i === j); }); };
    ns.forEach(function (x, i) { var t = d.createElement('button'); t.type = 'button'; t.textContent = x.querySelector('h3').textContent; t.onclick = function () { elige(i); }; bar.appendChild(t); x.querySelector('h3').className = 'oculto'; });
    niv.insertBefore(bar, ns[0]); elige(1);
  }

  // trazo ilustrativo del laboratorio
  var tz = $('#traza');
  if (tz) {
    var dib = function () {
      var W = tz.clientWidth, H = 220, p = Math.min(devicePixelRatio || 1, 2), x = tz.getContext('2d'), cs = getComputedStyle(b); tz.width = W * p; tz.height = H * p; x.scale(p, p);
      var s = 7, az = function () { s = (s * 16807) % 2147483647; return s / 2147483647 - .5; }, fl = [.12, .33, .52, .71, .9], pasa = [0, 0, 1, 0, 0];
      x.strokeStyle = cs.getPropertyValue('--hilo'); fl.forEach(function (f) { x.beginPath(); x.moveTo(f * W, 10); x.lineTo(f * W, 100); x.stroke(); });
      [62, 168].forEach(function (y0, k) { x.beginPath(); x.lineWidth = 2; x.strokeStyle = cs.getPropertyValue(k ? '--texto' : '--atencion'); for (var i = 0; i < W; i += 1.5) { var y = y0 + az() * 9 + Math.sin(i * .16 + k * 2) * 4; fl.forEach(function (f, j) { var u = (i - f * W) / Math.max(5, W * .009); if (u > 0 && (!k || pasa[j])) y -= Math.sin(u) * Math.exp(-u * .42) * (k ? 34 : 62); }); i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke(); });
    }; dib(); addEventListener('resize', dib); addEventListener('lkmg-tema', dib);
  }

  // pregunta heredada
  var fp = $('#pregunta');
  if (fp) {
    var ta = $('#preg'); ta.value = lee('Pregunta') || '';
    fp.addEventListener('submit', function (ev) {
      ev.preventDefault(); var t = ta.value.trim(); if (!t) { ta.focus(); $('#cuenta').textContent = 'Escribe tu pregunta y la tejemos.'; return; }
      pon('Pregunta', t); $('#cuenta').textContent = 'Se queda en tu teléfono. Nadie más la ve.';
      var c = $('#tarjeta canvas'), x = c.getContext('2d'), W = 1080, H = 1350; x.fillStyle = '#3a0b22'; x.fillRect(0, 0, W, H);
      var tam = 190, lin; do { tam -= 6; x.font = '800 ' + tam + 'px Sofia'; lin = []; t.split(/\s+/).forEach(function (w) { var u = lin.length ? lin[lin.length - 1] + ' ' + w : w; if (lin.length && x.measureText(u).width > 900) lin.push(w); else lin.length ? lin[lin.length - 1] = u : lin.push(u); }); } while (tam > 50 && (lin.length * tam * .95 > 860 || lin.some(function (l) { return x.measureText(l).width > 900; })));
      x.lineWidth = 2; var alto = lin.length * tam * .95, y0 = (H - alto) / 2;
      for (var i = 0; i < 48; i++) for (var s = 0; s < 3; s++) { x.strokeStyle = '#c17f92'; x.beginPath(); for (var y = 0; y < (i === 47 ? H * .84 : H); y += 6) { var px = (i + .5) * W / 48, l = W / 2 - px, k = Math.max(0, 1 - Math.pow((y - H / 2) / (alto / 2 + 150), 2)), lim = 480 * Math.sqrt(k); if (Math.abs(l) < lim) px = W / 2 - (l < 0 ? -1 : 1) * (lim + Math.abs(l) * (1 - lim / 540)); px += Math.sin(y * .03 + i + s * 2.1) * 3; y ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke(); }
      x.fillStyle = '#ffb42b'; x.textAlign = 'center'; lin.forEach(function (l, i) { x.fillText(l, W / 2, y0 + tam * .8 + i * tam * .95); });
      x.font = '400 30px Literata'; x.fillStyle = '#f8e8e1'; var pie = 'Una pregunta para Jacobo Grinberg'; x.fillStyle = '#3a0b22'; x.fillRect(W / 2 - 290, H - 104, 580, 60); x.fillStyle = '#f8e8e1'; x.fillText(pie, W / 2, H - 64);
      $('#tarjeta').hidden = false; $('#tarjeta a').href = c.toDataURL('image/png'); $('#tarjeta').scrollIntoView({ block: 'nearest' });
    });
  }

  // buscador
  var bb = $('#b-buscar'), dg = $('#buscador'), inp = $('#bq'), ul = $('#br'), idx;
  var norma = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/gri[mn]g?berg|greenberg/g, 'grinberg').replace(/sinergic/g, 'sintergic').replace(/latice|lattis/g, 'lattice'); };
  if (dg && dg.showModal) {
    bb.hidden = false;
    var abre = function () { dg.showModal(); inp.focus(); if (!idx) fetch(R + 'js/indice.json').then(function (r) { return r.json(); }).then(function (j) { idx = j.map(function (x) { return { s: x[0], t: x[1], d: x[2], u: x[3], n: norma(x[1]), m: norma(x[2]) }; }); busca(); }).catch(function () { $('#bn').textContent = 'No se pudo cargar el buscador. Revisa tu conexión.'; }); };
    var busca = function () {
      var q = norma(inp.value.trim()); ul.textContent = ''; if (!idx || q.length < 2) { $('#bn').textContent = ''; return; }
      var ps = q.split(/\s+/), r = idx.map(function (x) { var p = 0; for (var i = 0; i < ps.length; i++) { if (x.n.indexOf(ps[i]) >= 0) p += 5; else if (x.m.indexOf(ps[i]) >= 0) p += 1; else return null; } return [p, x]; }).filter(Boolean).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 12);
      $('#bn').textContent = r.length ? '' : 'Nada con esa palabra. Prueba con «Pachita», «lattice» o «1994».';
      r.forEach(function (z) { var x = z[1], l = d.createElement('li'), a = d.createElement('a'), s = d.createElement('strong'), p = d.createElement('span'); a.href = R + x.u; s.textContent = x.t; p.textContent = x.d.length > 120 ? x.d.slice(0, 118) + '…' : x.d; a.append(s, p); l.append(a); ul.append(l); a.onclick = function () { dg.close(); }; });
    };
    bb.onclick = abre; inp.oninput = busca; dg.addEventListener('click', function (e) { if (e.target === dg) dg.close(); });
    addEventListener('keydown', function (e) { if (e.key === '/' && !/INPUT|TEXTAREA/.test(d.activeElement.tagName) && !dg.open) { e.preventDefault(); abre(); } });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(R + 'sw.js');
})();
