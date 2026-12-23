/* Crispy Club: menú, orden, horario y arranque del 3D. Todo funciona igual sin 3D. */
(function () {
  var N = CRISPY.negocio, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var H = document.documentElement, pesos = function (n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('es-MX', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  var param = new URLSearchParams(location.search), mundo = null, estado3d = {};
  var guarda = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, lee = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  /* Horario con la hora del local. Para probar: ?ahora=21:30 */
  function minutos(s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; }
  function ahora() { var q = param.get('ahora'); if (q && /^\d{1,2}:\d\d$/.test(q)) return minutos(q); return minutos(new Intl.DateTimeFormat('en-GB', { timeZone: N.huso, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date())); }
  function horario() {
    var m = ahora(), a = minutos(N.abre), c = minutos(N.cierra), ab = m >= a && m < c, e = $('[data-estado]');
    e.textContent = ab ? (c - m <= 40 ? 'Cierra pronto, 9:50 p. m.' : 'Abierto hasta 9:50 p. m.') : 'Cerrado, abre 11:00 a. m.';
    e.className = 'estado ' + (ab ? 'si' : 'no'); $('[data-estado-corto]').textContent = ab ? 'Abierto ahora.' : 'Cerrado en este momento.';
  }
  horario(); setInterval(horario, 30000);

  /* Datos que se activan cuando el negocio los confirme */
  if (N.direccion) $('#donde').textContent = N.direccion;
  if (N.maps) { var am = $('#contacto a'); am.href = N.maps; am.textContent = 'Cómo llegar'; }
  $('#fecha').textContent = N.precios;

  /* Orden: { clave: cantidad }, clave = id o id|salsa */
  var orden = {}; try { orden = JSON.parse(lee('cc-orden')) || {}; } catch (e) { }
  Object.keys(orden).forEach(function (k) { if (!CRISPY.item[k.split('|')[0]] || !(orden[k] > 0)) delete orden[k]; });
  var origen = { mo: 'mostrador', me: 'mesa', bo: 'bolsa', st: 'sticker', ig: 'Instagram' }[param.get('q')] || '';
  var nombre = function (k) { var p = k.split('|'); return CRISPY.item[p[0]].nombre + (p[1] ? ' (' + p[1] + ')' : ''); }, precio = function (k) { return CRISPY.item[k.split('|')[0]].precio; };
  var total = function () { return Object.keys(orden).reduce(function (s, k) { return s + orden[k] * precio(k); }, 0); }, piezas = function () { return Object.keys(orden).reduce(function (s, k) { return s + orden[k]; }, 0); };
  var img = function (id, k) { var i = el('img'); i.src = 'img/menu/' + id + '.webp'; i.alt = ''; i.width = i.height = k; return i; }, ide = function (k) { return k.split('|')[0]; }, dib = function (k) { return k === 'boneless|BBQ' || k === 'alitas|Hot' ? k.replace('|', '-') : ide(k); };
  var ic = function (n) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + n); s.append(u); return s; };
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Lo que agregas vuela a tu orden */
  function vuela(k, de) {
    var v = $('#ver-orden'); if (quieto || !de || !v.animate) return; var c = de.closest('.prod,.res,#algo li'), im = c && $('img', c), a = (im || de).getBoundingClientRect(), b = v.getBoundingClientRect(), x = img(dib(k), 96); x.className = 'vuela';
    var x0 = a.left + a.width / 2 - 48, y0 = a.top + a.height / 2 - 48, x1 = b.left - 14, y1 = b.top - 22; x.style.transform = 'translate(' + x0 + 'px,' + y0 + 'px)'; document.body.append(x);
    x.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1)' }, { transform: 'translate(' + (x0 + x1) / 2 + 'px,' + (Math.min(y0, y1) - 70) + 'px) scale(1.15) rotate(-14deg)', offset: .45 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.36) rotate(8deg)' }], { duration: 560, easing: 'cubic-bezier(.4,.1,.5,1)' }).onfinish = function () { x.remove(); v.classList.remove('late'); void v.offsetWidth; v.classList.add('late'); };
  }
  var tAviso; function avisa(t, mudo) { var a = $('#aviso'); a.textContent = t; a.classList.toggle('mudo', !!mudo); a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(function () { a.classList.remove('on'); }, 1900); }
  function suma(k, n) { orden[k] = Math.min(99, (orden[k] || 0) + n); if (orden[k] <= 0) delete orden[k]; guarda('cc-orden', JSON.stringify(orden)); pinta(); }
  var entre = 1, snack = { tipo: 'boneless', salsa: 'Hot' }, clave = function (k) { return k === 'snack' ? snack.tipo + '|' + snack.salsa : k; };
  function pasoBtn(d, etq, fn) { var b = el('button'); b.append(ic(d > 0 ? 'mas' : 'menos')); b.type = 'button'; b.setAttribute('aria-label', etq); b.onclick = fn; return b; }
  function pinta(foco) {
    var n = piezas(), v = $('#ver-orden'), u = $('#lineas'); v.hidden = !n; v.textContent = ''; var pl = el('span', 'pila'); Object.keys(orden).map(dib).filter(function (x, i, l) { return l.indexOf(x) === i; }).slice(-3).forEach(function (x) { var o = el('i'); o.append(img(x, 42)); pl.append(o); }); v.append(pl, el('span', '', 'Mi orden (' + n + ')'), el('span', '', pesos(total())));
    $$('.suma').forEach(function (e) { var q = orden[e.dataset.k] || 0; e.classList.toggle('on', q > 0); $('output', e).textContent = q || ''; });
    $$('.btn[data-mas]').forEach(function (e) { var k = clave(e.dataset.mas), t = $('span', e); if (t) t.textContent = orden[k] ? 'Agregar otro (llevas ' + orden[k] + ')' : 'Agregar a mi orden'; });
    u.textContent = ''; Object.keys(orden).forEach(function (k) {
      var li = el('li'), p = el('span', 'paso'), cambia = function (d) { return function () { suma(k, d); if (!piezas()) $('#orden').close(); else { var q = $('[data-k="' + k + (d > 0 ? '+' : '-') + '"]'); (q || $('#orden .cerrar')).focus(); } }; };
      var a = pasoBtn(-1, 'Quitar uno: ' + nombre(k), cambia(-1)), b = pasoBtn(1, 'Agregar uno: ' + nombre(k), cambia(1)); a.dataset.k = k + '-'; b.dataset.k = k + '+';
      p.append(a, el('output', '', orden[k]), b); var nn = el('span', 'n', nombre(k)); nn.append(el('small', '', pesos(orden[k] * precio(k)))); li.append(img(dib(k), 56), nn, p); u.append(li);
    });
    /* ¿Algo más?: solo lo que la orden todavía no trae */
    var trae = Object.keys(orden).map(function (k) { var i = CRISPY.item[ide(k)]; return i.cat + ' ' + i.nombre + ' ' + (i.incluye || []).join(' '); }).join(' ').toLowerCase(), S = [['ref355', /refresco|bebidas/], ['papai', /papa|h3/], ['helado', /helados|frost/], ['dip', /dip/], ['bisquet', /bisquet/]].filter(function (x) { return !x[1].test(trae); }).slice(0, 3), al = $('#algo ul'); al.textContent = ''; $('#algo').hidden = !S.length;
    S.forEach(function (x) { var l = el('li'), b = el('button'); b.type = 'button'; b.dataset.mas = x[0]; b.setAttribute('aria-label', 'Agregar ' + nombre(x[0]) + ', ' + pesos(precio(x[0]))); b.append(img(x[0], 58), el('span', '', nombre(x[0])), el('b', '', pesos(precio(x[0])))); l.append(b); al.append(l); });
    $('#total').textContent = pesos(total()); $('#entre').textContent = entre; $('#porpersona').textContent = entre > 1 ? pesos(Math.ceil(total() / entre * 100) / 100) + ' cada quien' : '';
    var w = $('#wa'); w.hidden = !N.whatsapp; if (N.whatsapp) w.href = 'https://wa.me/52' + N.whatsapp + '?text=' + encodeURIComponent('Hola, Crispy Club. Mi orden:\n' + Object.keys(orden).map(function (k) { return orden[k] + ' x ' + nombre(k) + ' ' + pesos(orden[k] * precio(k)); }).join('\n') + '\nTotal: ' + pesos(total()) + (origen ? '\nLlegué por: ' + origen : ''));
  }
  pinta();
  document.addEventListener('click', function (e) {
    var m = e.target.closest('[data-mas]'); if (m) { var k = clave(m.dataset.mas), enOrden = m.closest('#orden'); suma(k, 1); vuela(k, enOrden ? null : m); if (enOrden) $('[data-k="' + k + '+"]').focus(); avisa('Listo: ' + nombre(k), true); return; }
    var q = e.target.closest('[data-menos]'); if (q) { suma(q.dataset.menos, -1); if (!orden[q.dataset.menos]) $('.mas', q.parentNode).focus(); return; }
    if (e.target.closest('[data-cerrar]')) e.target.closest('dialog').close(); else if (e.target.nodeName === 'DIALOG') e.target.close();
    var d = e.target.closest('[data-de]'); if (d) { var o = $('#' + d.dataset.de), lim = { gente: [1, 40], cada: [1, 5], entre: [1, 20] }[d.dataset.de], x = Math.max(lim[0], Math.min(lim[1], +o.textContent + +d.dataset.d)); o.textContent = x; if (d.dataset.de === 'entre') { entre = x; pinta(); } else calcula(); }
  });
  $('#ver-orden').onclick = function () { $('#orden').showModal(); }; $('#vaciar').onclick = function () { orden = {}; guarda('cc-orden', '{}'); pinta(); $('#orden').close(); };
  $('#mostrar').onclick = function () {
    var t = $('#tk'), u = el('ul'); t.textContent = ''; Object.keys(orden).forEach(function (k) { var l = el('li'); l.append(el('b', '', orden[k] + ' x'), el('span', '', nombre(k)), el('span', '', pesos(orden[k] * precio(k)))); u.append(l); });
    var p = el('p', 'total'); p.append(el('span', '', 'Total'), el('b', '', pesos(total()))); t.append(u, p); if (entre > 1) t.append(el('p', '', 'Entre ' + entre + ': ' + $('#porpersona').textContent)); if (origen) t.append(el('p', '', 'Llegué por: ' + origen)); $('#orden').close(); $('#ticket').showModal();
  };

  /* Escenas: lo que se elige aquí se mueve en el 3D */
  var FIJAS = { combos: 'pz4', bebidas: 'ref355', postres: 'helado', snacks: 'boneless-Hot' }; // imagen por opción para la versión sin 3D
  function foto(n) { if (H.classList.contains('con3d') || !estado3d[n]) return; var a = estado3d[n], k = n === 'combos' ? a[0].id : a.join('-'), i = $('[data-toma=' + n + '] picture img'); i.src = 'img/escenas/' + n + (k === FIJAS[n] ? '' : '-' + k) + '.webp'; i.alt = 'Ilustración: ' + (n === 'combos' ? a[0].nombre : CRISPY.item[a[0]].nombre + (a[1] ? ', salsa ' + a[1] : '')); }
  function pon(n) { var a = [].slice.call(arguments, 1); estado3d[n] = a; foto(n); if (mundo) mundo.poner.apply(mundo, [n].concat(a)); }
  function marca(g, b) { $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (g.scrollWidth > g.clientWidth + 2) g.scrollTo({ left: b.offsetLeft - g.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); }
  function grupo(sel, fn) { $$(sel + ' button').forEach(function (b) { b.addEventListener('click', function () { marca(b.parentNode, b); fn(b.dataset.v, b); }); }); }
  function ver(sec, id) { $$(sec + ' .det').forEach(function (d) { d.classList.toggle('on', d.dataset.id === id); }); }
  grupo('#combos .nums', function (v) { ver('#combos', v); pon('combos', CRISPY.item[v]); }); pon('combos', CRISPY.item.pz4);
  grupo('#bebidas .vitrina', function (v) { ver('#bebidas', v); pon('bebidas', v); }); pon('bebidas', 'ref355');
  grupo('#postres .platos', function (v) { ver('#postres', v); pon('postres', v); }); pon('postres', 'helado');
  grupo('#snacks [data-g]', function (v, b) { snack[b.parentNode.dataset.g] = v; $('#snack-n').textContent = CRISPY.item[snack.tipo].nombre; pinta(); pon('snacks', snack.tipo, snack.salsa); });

  /* ¿Cuánto pollo pedimos?: menor costo que cubre las piezas, solo con combos */
  function calcula() {
    var n = +$('#gente').textContent * +$('#cada').textContent, C = CRISPY.menu[0].items.slice(1), f = [[0, null]], i;
    for (i = 1; i <= n; i++) { f[i] = [Infinity, null]; C.forEach(function (c) { var j = Math.max(0, i - c.pz), v = f[j][0] + c.precio; if (v < f[i][0]) f[i] = [v, c.id, j]; }); }
    var r = {}, pz = 0; for (i = n; i > 0; i = f[i][2]) { r[f[i][1]] = (r[f[i][1]] || 0) + 1; pz += CRISPY.item[f[i][1]].pz; }
    var ids = Object.keys(r).sort(function (a, b) { return CRISPY.item[b].pz - CRISPY.item[a].pz; }), b = el('button', 'btn', 'Agregar a mi orden'), c = el('div', 'res'); b.type = 'button';
    b.onclick = function () { ids.forEach(function (k) { suma(k, r[k]); }); avisa('Listo, agregamos ' + pz + ' piezas'); };
    var p = el('p'); p.append(el('strong', '', ids.map(function (k) { return r[k] + ' x ' + CRISPY.item[k].nombre; }).join(' + ')), pz + ' piezas con sus complementos por ' + pesos(f[n][0]) + '. Solo el pollo, por pieza: ' + pesos(n * CRISPY.item.pz1.precio) + ' (' + n + ' pz).');
    c.append(img(ids[0], 92), p, b); $('#calc-r').replaceChildren(c);
  }
  calcula(); $('#calc').onsubmit = function (e) { e.preventDefault(); };
  var cm = $('#menu'), enCarta = function () { var r = cm.getBoundingClientRect(); document.body.classList.toggle('en-carta', r.top < 60 && r.bottom > 60); document.body.classList.toggle('viendo-carta', r.top < innerHeight * .6 && r.bottom > innerHeight * .5); }; addEventListener('scroll', enCarta, { passive: true }); enCarta();
  /* En qué categoría vas */
  var cats = $$('.cats a'), riel = $$('.riel a'), aqui = function (L, id) { L.forEach(function (a) { var s = a.hash === '#' + id; if (s !== a.classList.contains('aqui')) { a.classList.toggle('aqui', s); if (s && L === cats) { var c = a.parentNode; c.scrollTo({ left: a.offsetLeft - c.offsetWidth / 2 + a.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); } } }); };
  var ob = new IntersectionObserver(function (E) { E.forEach(function (x) { if (x.isIntersecting) aqui(x.target.classList.contains('grupo') ? cats : riel, x.target.id); }); }, { rootMargin: '-22% 0px -73% 0px' }); $$('.grupo,.toma').forEach(function (g) { ob.observe(g); });
  var pistaYa = function () { $('#pista').classList.add('ya'); };
  var ultimo; $('#azar').onclick = function () {
    var L = ['pz2', 'pz3', 'h1', 'h2', 'boneless|Hot', 'boneless|BBQ', 'alitas|Hot', 'alitas|BBQ', 'foreo', 'flimon', 'fplatano', 'sundae'].filter(function (x) { return x !== ultimo; }), k = ultimo = L[Math.random() * L.length | 0], c = el('div', 'res'), p = el('p'), b = el('button', 'btn', 'Agregar a mi orden'); b.type = 'button'; b.dataset.mas = k;
    p.append(el('strong', '', nombre(k)), pesos(precio(k))); c.append(img(dib(k), 92), p, b); $('#azar-r').replaceChildren(c); $('span', this).textContent = 'Otra idea'; this.classList.remove('gira'); void this.offsetWidth; this.classList.add('gira');
  };
  $('#compartir').onclick = function () { var u = $('link[rel=canonical]').href, d = { title: 'Crispy Club', text: 'Vamos por pollo frito al Crispy Club', url: u }; if (navigator.share) navigator.share(d).catch(function () { }); else navigator.clipboard.writeText(u).then(function () { avisa('Enlace copiado'); }, function () { avisa(u); }); };

  /* 3D */
  var b3 = $('#modo3d'), con = H.classList.contains('con3d'); b3.textContent = con ? 'Ver sin 3D' : 'Ver en 3D';
  b3.onclick = function () { guarda('cc-3d', con ? '0' : '1'); location.href = location.pathname; };
  function sin3d() { mundo = null; H.classList.remove('con3d', 'listo3d'); H.classList.add('sin3d'); $$('.txt').forEach(function (e) { e.style.opacity = e.style.visibility = ''; }); Object.keys(estado3d).forEach(foto); con = false; b3.textContent = 'Ver en 3D'; }
  if (con) {
    var pines = ['Pan', 'Pollo crispy', 'Aderezo', 'Verdura', 'Pan'].map(function (t) { var s = el('span', '', t); $('#pines').append(s); return s; });
    var fijos = $$('.toma').map(function (s) { return { t: s.dataset.toma, e: $('.txt', s) }; });
    var carta = $('#menu'), fotos = $('.fotos');
    var tapa = function () { if (!mundo) return; var a = carta.getBoundingClientRect(), f = fotos.getBoundingClientRect(); mundo.tapar((a.top <= 0 && a.bottom >= innerHeight) || f.top <= 0); };
    Promise.all([import('./mundo/mundo.js'), document.fonts.load('italic 900 40px Montserrat').catch(function () { }), document.fonts.load('40px Knewave').catch(function () { }), document.fonts.load('700 20px Figtree').catch(function () { })]).then(function (r) {
      return r[0].iniciar({
        lienzo: $('#mundo'), secciones: $$('[data-toma]'), sinMovimiento: matchMedia('(prefers-reduced-motion: reduce)').matches,
        foto: param.has('foto'), alGirar: pistaYa,
        alFallar: function () { sin3d(); },
        alCuadro: function (i) {
          if (!H.classList.contains('listo3d')) H.classList.add('listo3d');
          fijos.forEach(function (f) { var o = f.t === i.act ? 1 - i.paso * 2.6 : f.t === i.sig ? (i.paso - .58) * 2.6 : 0; o = Math.max(0, Math.min(1, o)).toFixed(2); if (f.o !== o) { f.o = o; f.e.style.opacity = o; f.e.style.visibility = o > 0 ? '' : 'hidden'; } });
          var bu = i.burger; pines.forEach(function (s, k) { if (!bu || bu.apertura < .5) { s.style.opacity = 0; return; } var p = bu.punto(k); s.style.opacity = Math.min(1, (bu.apertura - .5) * 3); s.style.transform = 'translate(' + Math.min(p[0], innerWidth - s.offsetWidth - 6).toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; });
        }
      });
    }).then(function (m) { mundo = m; window.__mundo = m; Object.keys(estado3d).forEach(function (k) { m.poner.apply(m, [k].concat(estado3d[k])); }); addEventListener('scroll', tapa, { passive: true }); tapa(); }).catch(function (e) { console.error(e); sin3d(); });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
})();
