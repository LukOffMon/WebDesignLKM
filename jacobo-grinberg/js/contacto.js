/* Arma el correo en ASCII. Sin acentos en el marco y sin bordes a la derecha: así se ve bien en cualquier letra. */
(function (G) {
  'use strict';
  var A = 48, rep = function (c, n) { return new Array(n + 1).join(c); };
  var limpia = function (s) { return String(s || '').replace(/\r\n?/g, '\n').trim(); };
  function parte(t, ancho) {
    return limpia(t).split('\n').map(function (p) {
      var o = [], l = ''; p.split(/ +/).forEach(function (w) { if (l && (l + ' ' + w).length > ancho) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; }); o.push(l); return o.join('\n');
    }).join('\n');
  }
  function arma(o) {
    var c = o.carta, L = [];
    L.push(rep('|', A), rep('|', A), rep('|', A - 1), '', '   J A C O B O   G R I N B E R G', '   48 hilos', '', rep('=', A));
    L.push(' FOLIO   ' + (o.folio || 'GENERAL'), ' ASUNTO  ' + c[1], ' SALA    ' + (o.sala || 'Todo el sitio'), ' DE      ' + (limpia(o.nombre) || '(sin nombre)'), rep('=', A), '');
    c[2].forEach(function (f) { var v = limpia(o.datos[f[0]]); L.push('+-- ' + f[0] + ' ' + rep('-', A - 5 - f[0].length), parte(v || '(escribe aqui)', A - 4).split('\n').map(function (x) { return '|  ' + x; }).join('\n'), '+' + rep('-', 11), ''); });
    L.push(rep('~', A), ' Puedes borrar o cambiar lo que quieras', ' antes de enviarlo.', rep('~', A));
    return { asunto: '[48 hilos ' + (o.folio || 'GENERAL') + '] ' + c[1] + (o.sala ? ' / ' + o.sala : ''), cuerpo: L.join('\n') };
  }
  function enlace(correo, m) { return 'mailto:' + correo + '?subject=' + encodeURIComponent(m.asunto) + '&body=' + encodeURIComponent(m.cuerpo.replace(/\n/g, '\r\n')); }
  var API = { arma: arma, enlace: enlace };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  G.Carta = API;
  var $ = function (i) { return document.getElementById(i); }, sec = $('carta'); if (!sec) return; sec.hidden = false;
  var D = JSON.parse($('cartas').textContent), f = $('carta-f'), caja = $('carta-c'), guarda = {}, q = new URLSearchParams(location.search), aviso = $('carta-e'), fijo = aviso.textContent, m;
  if (D.cartas[q.get('tipo')]) f.tipo.value = q.get('tipo');
  if (D.salas.some(function (s) { return s[0] === q.get('sala'); }) && q.get('sala') !== 'contacto') f.sala.value = q.get('sala');
  // folio de una afirmación si viene del botón «¿Está mal esto?»; si no, tipo y sala
  var ff = (q.get('folio') || '').toUpperCase(), dato = (q.get('dato') || '').slice(0, 300); if (!/^[A-Z]{2,3}-[2-9A-Z]{3}$/.test(ff)) ff = ''; if (ff && dato) guarda.DICE = dato;
  var tres = function (t) { return t.normalize('NFD').replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase(); };
  function campos() {
    caja.textContent = ''; D.cartas[f.tipo.value][2].forEach(function (c) { var l = document.createElement('label'), t = document.createElement('textarea'); l.className = 'campo'; l.append(c[1] + ' '); t.rows = c[2]; t.maxLength = 500; t.dataset.k = c[0]; t.value = guarda[c[0]] || ''; l.append(t); caja.append(l); });
  }
  function pinta() {
    [].forEach.call(caja.querySelectorAll('textarea'), function (t) { guarda[t.dataset.k] = t.value; });
    var s = D.salas.filter(function (x) { return x[0] === f.sala.value; })[0];
    m = arma({ folio: f.tipo.value === 'correccion' && ff && f.sala.value === q.get('sala') ? ff : tres(f.tipo.value) + '-' + (tres(f.sala.value) || 'TODO'), carta: D.cartas[f.tipo.value], sala: s && s[1], nombre: f.nombre.value, datos: guarda });
    $('carta-v').textContent = m.cuerpo; $('carta-m').href = enlace(D.correo, m); aviso.textContent = fijo;
  }
  f.addEventListener('change', function (e) { if (e.target.name === 'tipo') campos(); pinta(); });
  f.addEventListener('input', function (e) { if (e.target.name !== 'tipo') pinta(); });
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  $('carta-m').addEventListener('click', function () { aviso.textContent = 'Si no se abrió tu correo, copia el mensaje y mándalo a ' + D.correo + '.'; });
  $('carta-k').addEventListener('click', function () {
    var t = 'Para: ' + D.correo + '\nAsunto: ' + m.asunto + '\n\n' + m.cuerpo;
    var mal = function () { var r = document.createRange(); r.selectNodeContents($('carta-v')); var s = getSelection(); s.removeAllRanges(); s.addRange(r); aviso.textContent = 'No se pudo copiar solo. Ya está seleccionado: cópialo tú y mándalo a ' + D.correo + '.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { aviso.textContent = 'Copiado. Pégalo en un correo para ' + D.correo + '.'; }, mal); else mal();
  });
  campos(); pinta();
})(typeof window === 'undefined' ? globalThis : window);
