(function () {
  'use strict';
  var s = document.getElementById('sim'); if (!s) return; s.hidden = false;
  var c = document.getElementById('sim-c'), x = c.getContext('2d'), n = document.getElementById('s-n'), co = document.getElementById('s-c'), it = document.getElementById('s-i'), txt = document.getElementById('sim-d');
  var W, H, m = [[.3, .5], [.68, .44], [.5, .78], [.17, .22], [.84, .74]], ag = -1, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, ve = false, corre = false;
  var fases = m.map(function (_, i) { return [0, 1, 2, 3].map(function (k) { return ((i * 7 + k * 13) % 11) / 11 * 6.28; }); });
  function mide() { W = c.clientWidth; H = c.clientHeight; var p = Math.min(devicePixelRatio || 1, 2); c.width = W * p; c.height = H * p; x.setTransform(p, 0, 0, p, 0, 0); pinta(0); }
  // cada cerebro emite cuatro ondas; con poca coherencia sus fases y tamaños no coinciden
  function campo(px, py, t) {
    var N = +n.value, coh = co.value / 100, z = 0;
    for (var i = 0; i < N; i++) { var dx = px - m[i][0] * W, dy = py - m[i][1] * H, r = Math.sqrt(dx * dx + dy * dy), a = 0; for (var k = 0; k < 4; k++) a += Math.sin(r * (.055 + (1 - coh) * (k - 1.5) * .024) - t * .0016 + fases[i][k] * (1 - coh)); z += a / 4 * Math.exp(-r / (110 + 170 * coh)); }
    return z;
  }
  function pinta(t) {
    var cs = getComputedStyle(document.body), g = W < 600 ? 13 : 17, amp = it.value / 100 * 38; x.clearRect(0, 0, W, H);
    var cols = Math.ceil(W / g) + 1, fil = Math.ceil(H / g) + 1, P = [], i, j;
    for (j = 0; j < fil; j++) for (i = 0; i < cols; i++) { var z = campo(i * g, j * g, t); P.push([i * g + z * amp * .25, j * g - z * amp, z]); }
    x.lineWidth = 1; x.strokeStyle = cs.getPropertyValue('--hilo'); x.beginPath();
    for (j = 0; j < fil; j++) for (i = 0; i < cols; i++) { var p = P[j * cols + i]; i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }
    for (i = 0; i < cols; i++) for (j = 0; j < fil; j++) { p = P[j * cols + i]; j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }
    x.stroke(); x.fillStyle = cs.getPropertyValue('--atencion'); x.beginPath();
    P.forEach(function (p) { var r = Math.max(0, p[2] - .16) * 6 * it.value / 60; if (r > .3) { x.moveTo(p[0] + r, p[1]); x.arc(p[0], p[1], Math.min(r, 5), 0, 7); } }); x.fill();
    for (i = 0; i < +n.value; i++) { x.beginPath(); x.arc(m[i][0] * W, m[i][1] * H, 13, 0, 7); x.fillStyle = cs.getPropertyValue('--texto'); x.fill(); }
  }
  function dice() { var N = +n.value, k = +co.value, q = ['Un cerebro', 'Dos cerebros', 'Tres cerebros', 'Cuatro cerebros', 'Cinco cerebros'][N - 1]; txt.textContent = q + (N > 1 ? ' comparten la red. ' : ' en la red. ') + (+it.value < 5 ? 'Sin intensidad, la red queda lisa: nada que ver.' : k < 34 ? 'Coherencia baja: las ondas se estorban y la forma apenas sale de cerca.' : k < 72 ? 'Coherencia media: aparecen anillos, y donde se cruzan nace un dibujo que no es de nadie.' : 'Coherencia alta: las ondas van juntas y llegan lejos. Grinberg diría que hay mucha sintergia.'); if (quieto) pinta(900); }
  function cuadro(t) { if (!ve || quieto) { corre = false; return; } pinta(t); requestAnimationFrame(cuadro); }
  function busca(e) { var b = c.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top, mej = -1, d = 44; for (var i = 0; i < +n.value; i++) { var r = Math.hypot(px - m[i][0] * W, py - m[i][1] * H); if (r < d) { d = r; mej = i; } } return [mej, px, py]; }
  c.addEventListener('touchstart', function (e) { if (busca(e.touches[0])[0] >= 0) e.preventDefault(); }, { passive: false });
  c.addEventListener('pointerdown', function (e) { ag = busca(e)[0]; if (ag >= 0) c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', function (e) { if (ag < 0) return; var q = busca(e); m[ag] = [Math.max(.03, Math.min(.97, q[1] / W)), Math.max(.05, Math.min(.95, q[2] / H))]; if (quieto) pinta(900); });
  ['pointerup', 'pointercancel'].forEach(function (v) { c.addEventListener(v, function () { ag = -1; }); });
  [n, co, it].forEach(function (e) { e.addEventListener('input', dice); });
  addEventListener('resize', mide); mide(); dice();
  new IntersectionObserver(function (e) { ve = e[0].isIntersecting; if (ve && !corre) { corre = true; requestAnimationFrame(cuadro); } }).observe(c);
})();
