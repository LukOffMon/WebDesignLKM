/* La segunda mano: rutas, juego, herramientas, contacto. Nada de esto manda datos a ningún lado. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var D = window.NSO, U = window.NSOU, avisa = U.avisa, raiz = document.documentElement;
  function lee(k, si) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? si : v; } catch (e) { return si; } }
  function pon(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } }
  function nodo(t, a, h) {
    var n = document.createElement(t);
    Object.keys(a || {}).forEach(function (k) { if (k === 'text') n.textContent = a[k]; else n.setAttribute(k, a[k]); });
    (h || []).forEach(function (x) { n.append(x); });
    return n;
  }
  function copia(t, dicho) {
    var mal = function () { prompt('Copia el texto:', t); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { avisa(dicho); }, mal); else mal();
  }
  // Desde dónde cuelga el sitio: el propio guion lo sabe.
  var BASE = new URL('..', document.currentScript.src).href;
  var ids = Object.keys(D.casos), mex = ids.filter(function (i) { return D.casos[i][2]; });
  var hoja = $('.hoja'), linea = $('.linea') || $('#linea');

  /* ---- menú, letra, contraste, salir ---- */
  var todo = $('.todo');
  document.addEventListener('click', function (e) { if (todo.open && (!todo.contains(e.target) || e.target.closest('.panel a'))) todo.open = false; });
  todo.addEventListener('keydown', function (e) { if (e.key === 'Escape' && todo.open) { todo.open = false; $('summary', todo).focus(); e.stopPropagation(); } });
  var vista = lee('no-se-olvida-vista', {}) || {};
  function ajusta() {
    raiz.style.fontSize = vista.letra ? vista.letra + '%' : '';
    raiz.classList.toggle('contraste', !!vista.contraste);
    $$('[data-letra]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.letra === (vista.letra || 100))); });
    $$('[data-contraste]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!vista.contraste)); });
  }
  ajusta();
  $$('[data-letra]').forEach(function (b) { b.addEventListener('click', function () { vista.letra = +b.dataset.letra === 100 ? 0 : +b.dataset.letra; pon('no-se-olvida-vista', vista); ajusta(); dispatchEvent(new Event('resize')); }); });
  $$('[data-contraste]').forEach(function (b) { b.addEventListener('click', function () { vista.contraste = !vista.contraste; pon('no-se-olvida-vista', vista); ajusta(); }); });
  $$('[data-salir]').forEach(function (b) { b.addEventListener('click', function () { document.body.style.display = 'none'; location.replace('https://www.google.com/search?q=clima'); }); });

  /* ---- lo que ya leíste ---- */
  var leidos = lee('no-se-olvida-leidos', []); if (!Array.isArray(leidos)) leidos = [];
  function leyo(id) { if (!D.casos[id]) return; leidos = leidos.filter(function (x) { return x !== id; }); leidos.push(id); pon('no-se-olvida-leidos', leidos); }
  if (hoja) leyo(hoja.dataset.id);
  document.addEventListener('toggle', function (e) { if (e.target.classList && e.target.classList.contains('caso') && e.target.open) leyo(e.target.id); }, true);
  $$('[data-leido]').forEach(function (li) { if (leidos.indexOf(li.dataset.leido) > -1) { li.classList.add('ya'); li.append(nodo('small', { text: 'leído' })); } });

  /* ---- portada ---- */
  var sigue = $('.sigue-aqui');
  if (sigue) {
    var yaMex = leidos.filter(function (i) { return mex.indexOf(i) > -1; });
    if (yaMex.length) {
      var ult = yaMex[yaMex.length - 1], sig = mex.slice(mex.indexOf(ult) + 1).concat(mex).filter(function (i) { return yaMex.indexOf(i) < 0; })[0];
      sigue.append('Has abierto ' + yaMex.length + ' de ' + mex.length + '. ');
      if (sig) sigue.append('Sigue con ', nodo('a', { href: '#' + sig, text: D.casos[sig][0] }), '. ');
      var olvida = nodo('button', { type: 'button', text: 'Borrar lo que leí' });
      olvida.addEventListener('click', function () { leidos = []; pon('no-se-olvida-leidos', null); sigue.hidden = true; avisa('Borrado de este aparato.'); });
      sigue.append(olvida); sigue.hidden = false;
    }
  }
  $$('[data-azar]').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = mex.filter(function (i) { return leidos.indexOf(i) < 0; }); if (!l.length) l = mex;
      location.href = BASE + 'casos/' + l[Math.floor(Math.random() * l.length)] + '/';
    });
  });
  var naci = $('.naci'), vida = $('.vida');
  if (naci) naci.addEventListener('submit', function (e) {
    e.preventDefault();
    var hoy = new Date().getFullYear(), a = parseInt($('input', naci).value, 10);
    vida.textContent = ''; vida.hidden = false;
    if (!(a >= hoy - 120 && a <= hoy)) { vida.append(nodo('p', { class: 'bajada', text: 'Escribe tu año con cuatro números, entre ' + (hoy - 120) + ' y ' + hoy + '.' })); return; }
    var l = mex.filter(function (i) { return D.casos[i][1] >= a; });
    var gob = D.eras.filter(function (x, i) { return (D.eras[i + 1] ? D.eras[i + 1][2] : 9999) > a; }).length;
    vida.append(nodo('h3', { text: l.length === 1 ? 'Uno de los ' + mex.length + ' casos pasó en tu vida' : l.length + ' de los ' + mex.length + ' casos pasaron en tu vida' }));
    vida.append(nodo('p', { class: 'bajada', text: l.length ? 'Has vivido ' + gob + (gob === 1 ? ' época' : ' épocas') + ' de esta línea del tiempo. ¿De cuántos te enteraste cuando pasaron?' : 'Todavía. Los demás pasaron antes de que llegaras.' }));
    vida.append(nodo('ol', {}, l.map(function (i) {
      var n = D.casos[i][1] - a;
      return nodo('li', {}, [nodo('span', { text: n === 0 ? 'El año en que naciste' : n === 1 ? 'Cumplías 1 año' : 'Cumplías ' + n }), nodo('a', { href: '#' + i, text: D.casos[i][0] })]);
    })));
    vida.focus({ preventScroll: true }); vida.scrollIntoView({ block: 'start' });
  });
  var mem = $('.memoria');
  if (mem) {
    var h = new Date(), hoy0 = new Date(h.getFullYear(), h.getMonth(), h.getDate()), mejor = null;
    mex.forEach(function (i) {
      var d = D.casos[i][3]; if (!d) return;
      var f = new Date(h.getFullYear(), +d.slice(0, 2) - 1, +d.slice(3));
      if (f < hoy0) f = new Date(h.getFullYear() + 1, +d.slice(0, 2) - 1, +d.slice(3));
      var dias = Math.round((f - hoy0) / 864e5), anios = f.getFullYear() - D.casos[i][1];
      if (anios > 0 && (!mejor || dias < mejor[0])) mejor = [dias, anios, i];
    });
    if (mejor) {
      var an = mejor[1] === 1 ? '1 año' : mejor[1] + ' años', cae = (mejor[1] === 1 ? 'se cumple ' : 'se cumplen ') + an;
      $('span', mem).append((mejor[0] === 0 ? 'Hoy ' : mejor[0] === 1 ? 'Mañana ' : 'En ' + mejor[0] + ' días ') + cae + ': ', nodo('a', { href: '#' + mejor[2], text: D.casos[mejor[2]][0] }));
      mem.hidden = false;
    }
  }
  // el riel solo acompaña a la línea del tiempo
  var riel = $('.riel');
  if (riel && linea && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { riel.classList.toggle('ver', es[es.length - 1].isIntersecting); }, { rootMargin: '-30% 0px -60% 0px' }).observe(linea);

  /* ---- lienzos ---- */
  function letra(p, t) { return p + ' ' + t + 'px Pared, "Arial Narrow", sans-serif'; }
  function renglones(g, texto, ancho) {
    var r = [], f = '';
    texto.split(/\s+/).forEach(function (p) { if (f && g.measureText(f + ' ' + p).width > ancho) { r.push(f); f = p; } else f = f ? f + ' ' + p : p; });
    if (f) r.push(f); return r;
  }
  // Baja el tamaño hasta que cabe; devuelve la altura que ocupó.
  function escribeEn(g, texto, x, y, ancho, alto, peso, max, inter) {
    var t = max, r;
    for (; t > 24; t -= 4) { g.font = letra(peso, t); r = renglones(g, texto, ancho); if (r.length * t * inter <= alto && r.every(function (l) { return g.measureText(l).width <= ancho; })) break; }
    r.forEach(function (l, i) { g.fillText(l, x, y + t * .82 + i * t * inter); });
    return r.length * t * inter;
  }
  function conLetra(fn) { if (document.fonts) Promise.all([document.fonts.load('900 100px Pared'), document.fonts.load('500 30px Texto')]).then(fn, fn); else fn(); }

  var tb = $('.tb');
  if (tb) {
    var tbI = $('input', tb), tbV = $('.tb-vista'), tbT = $('.tb-texto'), tbB = $('.boton', tb), tbC = '#cf1f3a';
    var ve = function () { var t = tbI.value.trim(); tbV.textContent = t; tbV.hidden = !t; tbT.hidden = !!t; tbV.style.color = tbC; tbB.disabled = !t; };
    tbI.addEventListener('input', ve);
    $$('[data-color]', tb).forEach(function (b) { b.addEventListener('click', function () { tbC = b.dataset.color; $$('[data-color]', tb).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); ve(); }); });
    tb.addEventListener('submit', function (e) {
      e.preventDefault(); var t = tbI.value.trim(); if (!t) return;
      conLetra(function () {
        var k = document.createElement('canvas'); k.width = 1080; k.height = 1350; var g = k.getContext('2d');
        g.fillStyle = '#eef1f0'; g.fillRect(0, 0, 1080, 1350);
        for (var i = 0; i < 90; i++) { g.globalAlpha = .03 + Math.random() * .06; g.fillStyle = Math.random() < .55 ? '#fff' : '#aab3bd'; g.fillRect(Math.random() * 1080 - 80, Math.random() * 1150, 120 + Math.random() * 700, 4 + Math.random() * 28); }
        g.globalAlpha = 1; g.fillStyle = tbC; escribeEn(g, t.toUpperCase(), 70, 110, 940, 960, 900, 400, .86);
        g.fillStyle = '#12163a'; g.fillRect(0, 1150, 1080, 200);
        g.fillStyle = '#ffc728'; g.font = letra(900, 96); g.fillText('No se olvida', 70, 1250);
        g.fillStyle = '#eef1f0'; g.font = '500 34px Texto, sans-serif'; g.fillText('lukoffmon.github.io/WebDesignLKM/no-se-olvida', 70, 1308);
        U.guardaImagen(k, 'mi-barda.png');
      });
    });
  }

  /* ---- página de un caso ---- */
  if (hoja) {
    var ruta = $('.ruta'), rq = new URLSearchParams(location.search).get('ruta'), R = D.rutas.filter(function (r) { return r[0] === rq; })[0], id = hoja.dataset.id;
    if (R && R[2].indexOf(id) > -1) {
      var n = R[2].indexOf(id), prox = R[2][n + 1];
      ruta.append(nodo('p', { text: R[1] + ', ' + (n + 1) + ' de ' + R[2].length }));
      ruta.append(prox ? nodo('a', { class: 'boton amarillo', href: '../' + prox + '/?ruta=' + rq, text: 'Sigue: ' + D.casos[prox][0] }) : nodo('a', { class: 'boton amarillo', href: '../../rutas/', text: 'Terminaste. Escoge otra ruta' }));
      ruta.hidden = false;
    }
    var voz = $('[data-voz]'), habla = window.speechSynthesis;
    if (voz && !habla) voz.hidden = true;
    else if (voz) {
      var suena = false, para = function () { suena = false; habla.cancel(); voz.textContent = 'Escuchar'; };
      habla.getVoices(); addEventListener('pagehide', function () { habla.cancel(); });
      voz.addEventListener('click', function () {
        if (suena) { para(); return; }
        // solo voces que viven en el aparato: las otras mandan el texto a un servidor
        var vs = habla.getVoices().filter(function (v) { return /^es/i.test(v.lang) && v.localService; });
        var v = vs.filter(function (x) { return /MX|419|US/i.test(x.lang); })[0] || vs[0];
        if (!v) { avisa('Tu aparato no tiene una voz en español instalada.'); return; }
        var partes = [$('h1', hoja).textContent + '.'].concat($$('.expediente > :not(.acciones):not(.mas-usos):not(.fuentes):not(.espejo):not(.truco) h2, .expediente > :not(.acciones):not(.mas-usos):not(.fuentes):not(.espejo):not(.truco) p', hoja).map(function (x) { return x.textContent; }));
        suena = true; voz.textContent = 'Detener';
        partes.join(' ').match(/[^.!?]+[.!?]*/g).forEach(function (f, i, l) {
          var u = new SpeechSynthesisUtterance(f.trim()); u.voice = v; u.lang = v.lang; u.rate = .96;
          if (i === l.length - 1) u.onend = function () { if (suena) para(); };
          habla.speak(u);
        });
      });
    }
    $('[data-cartel]').addEventListener('click', function () { print(); });
    $('[data-citar]').addEventListener('click', function (e) { copia(e.currentTarget.dataset.citar, 'Cita copiada.'); });
    $('[data-historia]').addEventListener('click', function () {
      conLetra(function () {
        var k = document.createElement('canvas'); k.width = 1080; k.height = 1920; var g = k.getContext('2d'), col = getComputedStyle(hoja).getPropertyValue('--color').trim() || '#1d2c8f';
        g.fillStyle = '#f4f6f5'; g.fillRect(0, 0, 1080, 1920);
        g.fillStyle = '#12163a'; g.font = letra(900, 130); g.fillText(hoja.dataset.anio, 80, 360);
        g.fillStyle = col; var y = 410 + escribeEn(g, $('h1', hoja).textContent.toUpperCase(), 80, 400, 920, 560, 900, 270, .86);
        var cf = hoja.dataset.cifra.split('|');
        if (cf[1]) { g.fillStyle = '#cf1f3a'; y += 30 + escribeEn(g, cf[0], 80, y + 20, 920, 170, 900, 170, .9); g.fillStyle = '#12163a'; y += 20 + escribeEn(g, cf[1], 80, y, 920, 130, 700, 62, 1.05); }
        g.fillStyle = '#12163a'; escribeEn(g, $('.cartel .c-corto').textContent, 80, y + 24, 920, 1500 - y - 24, 600, 66, 1.12);
        g.fillStyle = col; g.fillRect(0, 1540, 1080, 380);
        g.fillStyle = '#ffc728'; g.font = letra(900, 130); g.fillText('No se olvida', 80, 1680);
        g.fillStyle = '#fff'; g.font = '500 33px Texto, sans-serif'; g.fillText('lukoffmon.github.io/WebDesignLKM/no-se-olvida', 80, 1735);
        U.guardaImagen(k, 'no-se-olvida-' + id + '.png');
      });
    });
  }

  /* ---- ¿quién lo dijo? ---- */
  var J = $('.juego');
  if (J) (function () {
    var eraN = {}; D.eras.forEach(function (e) { eraN[e[0]] = e[1]; });
    var mezcla = function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
    var TOTAL = 10, l, n, bien;
    function empieza() { l = mezcla(D.juego).slice(0, TOTAL); n = 0; bien = 0; pregunta(false); }
    function pregunta(enfoca) {
      var q = l[n]; J.textContent = '';
      J.append(nodo('p', { class: 'j-n', text: (n + 1) + ' de ' + TOTAL }), nodo('h2', { class: 'j-q', tabindex: '-1', text: q[0] }));
      var ops = nodo('div', { class: 'j-ops' });
      mezcla(q[2]).forEach(function (o) {
        var b = nodo('button', { type: 'button', class: 'boton claro', text: eraN[o], 'data-o': o });
        b.addEventListener('click', function () { responde(q, o, ops); }); ops.append(b);
      });
      J.append(ops); if (enfoca) $('.j-q', J).focus();
    }
    function responde(q, o, ops) {
      var si = o === q[2][0]; if (si) bien++;
      $$('button', ops).forEach(function (b) { b.disabled = true; if (b.dataset.o === q[2][0]) { b.classList.add('bien'); b.append(' (fue este)'); } else if (b.dataset.o === o) { b.classList.add('mal'); b.append(' (tu respuesta)'); } });
      var c = D.casos[q[1]];
      var s = nodo('button', { type: 'button', class: 'boton', text: n + 1 < TOTAL ? 'Siguiente' : 'Ver mi resultado' });
      s.addEventListener('click', function () { n++; if (n < TOTAL) pregunta(true); else fin(); });
      J.append(nodo('p', { class: 'j-r' }, [si ? 'Sí. ' : 'No. ', 'Fue por ', nodo('a', { href: '../casos/' + q[1] + '/', text: c[0] }), ', ' + c[1] + '.']), s); s.focus();
    }
    function fin() {
      J.textContent = '';
      J.append(nodo('p', { class: 'j-n', text: 'Tu resultado' }), nodo('h2', { class: 'j-q', tabindex: '-1', text: bien + ' de ' + TOTAL }),
        nodo('p', { class: 'bajada', text: bien >= 8 ? 'Tienes memoria. Pásaselo a alguien que no.' : 'Respondiendo al azar salen más o menos tres. Cuesta porque los pretextos se parecen: cambia el partido y la frase se queda.' }));
      var otra = nodo('button', { type: 'button', class: 'boton', text: 'Jugar otra vez' }); otra.addEventListener('click', empieza);
      J.append(nodo('div', { class: 'acciones' }, [otra, nodo('a', { class: 'boton claro', href: 'https://wa.me/?text=' + encodeURIComponent('Le atiné a ' + bien + ' de ' + TOTAL + '. ¿Tú sabes qué gobierno dijo cada excusa?\n' + D.base + 'juego/'), rel: 'noopener', text: 'Retar por WhatsApp' })]));
      $('.j-q', J).focus();
    }
    empieza();
  })();

  /* ---- herramientas ---- */
  $$('[data-copiar]').forEach(function (b) { b.addEventListener('click', function () { copia($(b.dataset.copiar).textContent, 'Copiado. Ya lo puedes pegar.'); }); });
  $$('[data-imprimir]').forEach(function (b) { b.addEventListener('click', function () { document.body.dataset.imprime = b.dataset.imprimir; print(); }); });
  addEventListener('afterprint', function () { delete document.body.dataset.imprime; });
  var horas = $$('[data-hora]'), hechas = lee('no-se-olvida-horas', []); if (!Array.isArray(hechas)) hechas = [];
  horas.forEach(function (c) {
    c.checked = hechas.indexOf(c.dataset.hora) > -1;
    c.addEventListener('change', function () { pon('no-se-olvida-horas', horas.filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.hora; })); });
  });
  var bh = $('[data-borrar-horas]'); if (bh) bh.addEventListener('click', function () { horas.forEach(function (c) { c.checked = false; }); pon('no-se-olvida-horas', null); avisa('Marcas borradas.'); });
  var sol = $('.sol');
  if (sol) {
    var M = {
      contratos: ['copia de los contratos, convenios modificatorios, facturas y comprobantes de pago relacionados con ', 'celebrados por '],
      obra: ['copia del contrato, el catálogo de conceptos, las estimaciones pagadas, la bitácora y el acta de entrega de la obra ', 'a cargo de '],
      sueldos: ['el sueldo bruto y neto, las compensaciones, los viáticos y sus comprobantes de ', 'en '],
      publicidad: ['el gasto en publicidad oficial, con proveedor, medio, monto, fecha y copia del contrato, sobre ', 'realizado por '],
      quejas: ['el número de quejas recibidas, investigaciones abiertas y sanciones aplicadas a policías, por año y tipo de falta, sobre ', 'en ']
    };
    var arma = function () {
      var v = function (k, x) { return sol.elements[k].value.trim() || x; }, m = M[sol.elements.que.value];
      $('.sol-texto').textContent = 'Solicito, en versión electrónica, ' + m[0] + v('tema', '[asunto]') + ', ' + m[1] + v('oficina', '[oficina]') + ', correspondiente a ' + v('anos', '[años]') + '.\n\nSi parte de la información es reservada, solicito la versión pública y el acuerdo del Comité de Transparencia que funde la reserva. Si no es de su competencia, solicito que me indiquen qué autoridad la tiene.';
    };
    sol.addEventListener('input', arma); sol.addEventListener('submit', function (e) { e.preventDefault(); }); arma();
  }
  var gu = $('[data-guardar]');
  if (gu) (function () {
    var dice = $('.guardado');
    if (!('serviceWorker' in navigator) || !window.isSecureContext) { gu.disabled = true; dice.textContent = 'Este navegador no puede guardar páginas.'; return; }
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data.error) { gu.disabled = false; dice.textContent = 'Se cortó la conexión. Vuelve a tocar «Guardar» para terminar.'; return; }
      if (e.data.guardados >= e.data.total) { gu.disabled = false; pon('no-se-olvida-guardado', 1); dice.textContent = 'Listo. Ya lo puedes abrir sin internet, desde esta misma dirección.'; } else dice.textContent = 'Guardando: ' + e.data.guardados + ' de ' + e.data.total + ' casos.';
    });
    gu.addEventListener('click', function () {
      gu.disabled = true; dice.textContent = 'Guardando…';
      navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).then(function (r) {
        var w = r.installing || r.waiting || r.active;
        if (w.state === 'activated') { w.postMessage('guardar'); return; }
        w.addEventListener('statechange', function () { if (w.state === 'activated') w.postMessage('guardar'); if (w.state === 'redundant') falla(); });
      }).catch(falla);
      function falla() { gu.disabled = false; dice.textContent = 'No se pudo guardar. Revisa tu conexión y tu espacio, e inténtalo otra vez.'; }
    });
    $('[data-olvidar]').addEventListener('click', function () {
      Promise.all([caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('nso-') === 0; }).map(function (x) { return caches.delete(x); })); }),
        navigator.serviceWorker.getRegistration(BASE).then(function (r) { if (r && r.scope === BASE) return r.unregister(); })]).then(function () { pon('no-se-olvida-guardado', null); dice.textContent = 'Borrado de este aparato.'; });
    });
  })();

  /* ---- contacto ---- */
  var carta = $('.carta');
  if (carta && window.CORREO) (function () {
    var C = window.CORREO, u = new URLSearchParams(location.search), campos = $('.campos'), escrito = {};
    if (C.TIPOS[u.get('tipo')]) carta.elements.tipo.value = u.get('tipo');
    if (D.casos[u.get('caso')]) carta.elements.caso.value = u.get('caso');
    function pintaCampos() {
      var t = carta.elements.tipo.value; campos.textContent = '';
      C.TIPOS[t].campos.forEach(function (q, i) {
        var a = nodo('textarea', { rows: '3', 'data-i': i }); a.value = (escrito[t] || [])[i] || '';
        campos.append(nodo('label', {}, [q, a]));
      });
      $('.c-caso').hidden = t === 'caso' || t === 'escuela';
    }
    function arma() {
      var t = carta.elements.tipo.value, k = $('.c-caso').hidden ? '' : carta.elements.caso.value, c = D.casos[k];
      escrito[t] = $$('textarea', campos).map(function (a) { return a.value.trim(); });
      var m = C.arma({ tipo: t, caso: c && { t: c[0], a: c[1], u: D.base + 'casos/' + k + '/' }, nombre: carta.elements.nombre.value.trim(), respuestas: escrito[t] });
      $('.carta-texto').textContent = 'Para: ' + m.para + '\nAsunto: ' + m.asunto + '\n\n' + m.cuerpo;
      $('[data-correo]').href = C.mailto(m); $('[data-gmail]').href = C.gmail(m);
    }
    carta.addEventListener('change', function (e) { if (e.target.name === 'tipo') { pintaCampos(); arma(); } });
    carta.addEventListener('input', arma);
    carta.addEventListener('submit', function (e) { e.preventDefault(); });
    pintaCampos(); arma();
  })();

  /* ---- teclado ---- */
  var ayuda, atajos = lee('no-se-olvida-atajos', true);
  function abreAyuda() {
    if (!ayuda) {
      ayuda = nodo('dialog', { class: 'ayuda', 'aria-label': 'Atajos de teclado' });
      var casilla = nodo('input', { type: 'checkbox' }); casilla.checked = atajos;
      casilla.addEventListener('change', function () { atajos = casilla.checked; pon('no-se-olvida-atajos', atajos); });
      var cierra = nodo('button', { type: 'button', class: 'boton', text: 'Cerrar' }); cierra.addEventListener('click', function () { ayuda.close(); });
      ayuda.append(nodo('h2', { text: 'Con el teclado' }), nodo('dl', {}, [['/', 'Buscar un caso'], ['J', 'Caso siguiente'], ['K', 'Caso anterior'], ['?', 'Esta ayuda']].map(function (x) { return nodo('div', {}, [nodo('dt', { text: x[0] }), nodo('dd', { text: x[1] })]); })), nodo('label', {}, [casilla, ' Usar estos atajos']), cierra);
      document.body.append(ayuda);
    }
    ayuda.showModal();
  }
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (ayuda && ayuda.open)) return;
    if (e.key === '?') { e.preventDefault(); abreAyuda(); return; }
    if (!atajos) return;
    if (e.key === '/') { var b = $('.busca input'); e.preventDefault(); if (b) { b.focus(); } else location.href = BASE + '#linea'; }
    var k = e.key.toLowerCase(); if (k !== 'j' && k !== 'k') return;
    if (hoja) { var a = $(k === 'j' ? '[data-sig]' : '[data-antes]'); if (a) a.click(); return; }
    var l = $$('.linea .caso:not([hidden]) summary, #linea .caso:not([hidden]) summary'); if (!l.length) return;
    var i = l.indexOf(document.activeElement);
    if (i < 0) { i = l.findIndex(function (s) { return s.getBoundingClientRect().top > 120; }); if (k === 'k') i--; } else i += k === 'j' ? 1 : -1;
    var s = l[Math.max(0, Math.min(l.length - 1, i))]; s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'start' });
  });
})();
