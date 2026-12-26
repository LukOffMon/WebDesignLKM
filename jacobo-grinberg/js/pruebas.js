(function (G) {
  'use strict';
  function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283185 * Math.random()); }
  // un estudio de puro ruido: 100 trozos con estímulo y 300 sin él; se compara la media
  function estudio(bien) { var a = gauss() / 10, b = gauss() / Math.sqrt(300), e = bien ? Math.sqrt(1 / 100 + 1 / 300) : Math.sqrt((1 - 1 / 3) / 100); return Math.abs((a - b) / e) > 1.96; }
  function lab() { var k = 0, u = crypto.getRandomValues(new Uint8Array(5)); u.forEach(function (b) { while (b) { k += b & 1; b >>= 1; } }); return k; }
  G.Pruebas = { estudio: estudio, lab: lab };
  if (typeof document === 'undefined') return;
  var $ = function (i) { return document.getElementById(i); }, el = function (t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }, col = function (n) { return getComputedStyle(document.body).getPropertyValue(n); };
  function lienzo(c, H) { var W = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d'); c.style.height = H + 'px'; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); return [x, W, H]; }
  [].forEach.call(document.querySelectorAll('.prueba'), function (s) { s.classList.add('lista'); });

  // 1. Faraday
  var CAPAS = [['Cortina negra', 'luz'], ['Malla de cobre', 'radio'], ['Espuma y muro doble', 'sonido'], ['Filtro en los cables', 'cable'], ['Piso flotante', 'piso'], ['Blindaje magnético', 'iman']], SEN = [['luz', 'Luz'], ['radio', 'Ondas de radio'], ['sonido', 'Voces'], ['cable', 'Zumbido de la corriente'], ['piso', 'Pasos en el piso'], ['iman', 'Campo magnético lento']], puestas = {};
  CAPAS.forEach(function (c) { var b = el('button', c[0]); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { puestas[c[1]] = !puestas[c[1]]; b.setAttribute('aria-pressed', puestas[c[1]]); faraday(); }; $('f-capas').append(b); });
  function faraday() {
    var n = 0; $('f-sen').textContent = ''; SEN.forEach(function (s) { var l = el('li', '', puestas[s[0]] ? 'corta' : ''); l.append(el('span', s[1]), el('i'), el('b', puestas[s[0]] ? 'no llega' : 'llega')); if (!puestas[s[0]]) n++; $('f-sen').append(l); });
    $('f-txt').textContent = n === 6 ? 'Todo pasa. Cualquier parecido entre los dos cuartos puede venir de aquí.' : n === 0 ? 'Nada de esta lista pasa. Queda lo que no pusimos en la lista, y por eso también se registra con los cuartos vacíos.' : (puestas.radio && n === 5 ? 'Esto es una jaula de Faraday sola: detiene la radio. ' : '') + (n === 1 ? 'Sigue pasando una señal' : 'Siguen pasando ' + n + ' señales') + ' que podrían explicar un parecido.';
  } faraday();

  // 2. Encuentra el error
  var CASOS = [
    ['Un destello cada cinco segundos exactos. En el otro cuarto, la persona aprieta un botón cuando siente la luz. Acierta mucho.', ['Hay muy pocas personas', 'El ritmo se puede adivinar', 'La luz es muy tenue'], 1, 'Quien cuenta hasta cinco acierta sin sentir nada. Por eso los estímulos deben caer al azar.'],
    ['Se miden 40 parejas. El informe describe a las tres mejores: aciertan muy por encima del azar.', ['Faltan las otras 37', 'Las parejas se conocían', 'Cuarenta son demasiadas'], 0, 'Entre 40 parejas siempre hay tres mejores. El resultado son las 40.'],
    ['Una investigadora revisa a ojo los trazos y marca «respuesta» o «nada». Sabe cuáles tuvieron estímulo.', ['Revisar a ojo es lento', 'Debía usar otra máquina', 'Ella sabe qué espera encontrar'], 2, 'Sin querer, ve más donde espera ver. Quien califica no debe saber cuál es cuál.'],
    ['El análisis planeado no da nada. Prueban once formas más de calcular y una sale positiva. Esa se publica.', ['Una de doce sale por suerte', 'La computadora se equivocó', 'Debían probar veinte'], 0, 'Con doce intentos y un umbral de 5 %, la probabilidad de que al menos uno salga positivo por azar llega a 46 % si son independientes.']
  ];
  CASOS.forEach(function (c, i) {
    var f = el('fieldset'), r = el('p'); r.setAttribute('role', 'status'); f.append(el('legend', c[0])); var g = el('div', '', 'pestanas');
    c[1].forEach(function (o, j) { var b = el('button', o); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { [].forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', x === b); }); r.textContent = (j === c[2] ? 'Esa es. ' : 'No es lo principal. ') + (j === c[2] ? c[3] : 'Piensa cómo saldría positivo aunque no pasara nada.'); f.dataset.bien = j === c[2] ? 1 : ''; }; g.append(b); });
    f.append(g, r); $('e-casos').append(f);
  });

  // puntos: mil en una retícula
  function mil(c, vs, solo) {
    var n = c.clientWidth < 600 ? 40 : 50, W = c.clientWidth, k = W / n, q = lienzo(c, Math.ceil(1000 / n) * k), x = q[0];
    vs.forEach(function (v, i) { if (solo && !v) return; x.fillStyle = col(v ? '--atencion' : '--hilo'); x.globalAlpha = v ? 1 : .55; x.beginPath(); x.arc((i % n + .5) * k, ((i / n | 0) + .5) * k, k * (v ? .36 : .2), 0, 7); x.fill(); }); x.globalAlpha = 1;
  }
  var bien = 0, est = [], labs = [], solo = false;
  function hazE() { est = []; for (var i = 0; i < 1000; i++) est.push(estudio(bien)); pintaE(); }
  function pintaE() { mil($('m-c'), est); var n = est.filter(Boolean).length; $('m-txt').textContent = n + ' de mil estudios «encontraron» algo en puro ruido. ' + (bien ? 'Lo prometido es cerca de 50: el 5 % que se acepta por suerte.' : 'Se aceptan 50. El método trata un montón de datos como si fuera el mundo entero, y por eso se le hacen raras diferencias normales.'); }
  [].forEach.call(document.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { bien = +b.dataset.m; [].forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b); }); hazE(); }; });
  $('m-b').onclick = hazE;
  function hazL() { labs = []; for (var i = 0; i < 1000; i++) labs.push(lab()); pintaL(); }
  function pintaL() {
    mil($('l-c'), labs.map(function (k) { return k >= 26; }), solo); var p = labs.filter(function (k) { return k >= 26; }), m = function (a) { return (a.reduce(function (x, y) { return x + y; }, 0) / a.length / 40 * 100).toFixed(0); };
    $('l-v').setAttribute('aria-pressed', solo); $('l-v').textContent = solo ? 'Abrir el cajón' : 'Leer solo lo publicado';
    $('l-txt').textContent = solo ? (p.length ? 'Lees ' + p.length + ' artículos y todos aciertan. En promedio, ' + m(p) + ' %. Parece un efecto sólido.' : 'Esta vez nadie publicó.') : 'Publican ' + p.length + '. Los otros ' + (1000 - p.length) + ' guardan su resultado en un cajón. El promedio de los mil es ' + m(labs) + ' %: puro azar.';
  }
  $('l-v').onclick = function () { solo = !solo; pintaL(); }; $('l-b').onclick = hazL;

  // 5. Punto ciego
  var hs = ''; for (var i = 0; i < 48; i++) hs += 'M' + (i * 10 + 5) + ' 0V200'; document.querySelector('#c-svg .h').setAttribute('d', hs); $('c-s').oninput = function () { $('c-p').setAttribute('cx', this.value); };

  // 6. Trazos
  var TR = ['Un parpadeo', 'La corriente eléctrica', 'Una respuesta a la luz', 'Los ojos cerrados'], EX = ['Los músculos del ojo dan un golpe enorme y lento, mucho más grande que cualquier respuesta del cerebro.', 'Un zumbido parejo y muy rápido: los 60 ciclos por segundo del enchufe. No viene de nadie.', 'Pequeña y siempre a la misma distancia de la marca de luz. Aquí ya se promediaron muchos intentos; en uno solo no se vería.', 'Ondas de unos diez ciclos por segundo que crecen y se apagan. Es el ritmo alfa, y no necesita estímulo.'], ES = ['Hay dos golpes que se salen de la escala.', 'Fíjate en lo regular que es.', 'Las líneas verticales marcan los destellos.', 'Crece, se apaga y vuelve a crecer.'], cu = -1;
  function traza() {
    var q = lienzo($('t-c'), 200), x = q[0], W = q[1], s = 11 + cu * 7, az = function () { s = s * 16807 % 2147483647; return s / 2147483647 - .5; }, y; x.lineWidth = 1.6;
    if (cu === 2) { x.strokeStyle = col('--hilo'); x.beginPath(); [.12, .42, .72].forEach(function (f) { x.moveTo(W * f, 8); x.lineTo(W * f, 192); }); x.stroke(); }
    x.strokeStyle = col('--texto'); x.beginPath(); for (var i = 0; i <= 1200; i++) { var t = i / 1200, r = az() * 7; y = 110 + r; if (cu === 0) [.3, .74].forEach(function (f) { y -= 88 * Math.exp(-Math.pow((t - f) / .028, 2)); }); if (cu === 1) y = 100 + Math.sin(t * 377) * 26 + r * .3; if (cu === 2) { y = 110 + r * .35; [.12, .42, .72].forEach(function (f) { var u = (t - f) / .05; if (u > 0) y -= 34 * Math.sin(u * 2.2) * Math.exp(-u * .7); }); } if (cu === 3) y += Math.sin(t * 188) * 34 * Math.pow(Math.sin(t * 9.4), 2); i ? x.lineTo(t * W, y) : x.moveTo(0, y); } x.stroke();
  }
  function otro() { cu = (cu + 1) % 4; $('t-p').textContent = '¿Qué es? ' + ES[cu]; $('t-txt').textContent = ''; $('t-o').textContent = ''; TR.forEach(function (t, j) { var b = el('button', t); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { [].forEach.call($('t-o').children, function (z) { z.setAttribute('aria-pressed', z === b); }); $('t-txt').textContent = j === cu ? 'Sí. ' + EX[cu] : 'No. ' + ES[cu]; }; $('t-o').append(b); }); traza(); }
  $('t-n').onclick = otro;
  function todo() { pintaE(); pintaL(); traza(); } hazE(); hazL(); otro(); var an = innerWidth; addEventListener('resize', function () { if (an !== innerWidth) { an = innerWidth; todo(); } }); addEventListener('lkmg-tema', todo);
})(typeof window === 'undefined' ? globalThis : window);
