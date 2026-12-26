/* Tejer leyendo: cada sala guarda 24 pasadas. El dibujo sale del ritmo; el tinte, de lo que se revisó. */
(function (G) {
  'use strict';
  var SALAS = ['umbral', 'vida', 'teoria', 'laboratorio', 'chamanes', 'biblioteca', 'ausencia', 'eco'], F = 24, C = 48;
  function lee() { var o = {}; try { var j = JSON.parse(localStorage.lkmgTela || '{}'); SALAS.forEach(function (s) { if (/^[0-9ab]{1,24}$/.test(j[s])) o[s] = j[s]; }); } catch (e) {} return o; }
  function guarda(o) { try { localStorage.lkmgTela = JSON.stringify(o); } catch (e) {} }
  var M = [
    function (c, r) { return (c + r) % 2 === 0; }, function (c, r) { return (c + r) % 4 < 2; }, function (c, r) { return (Math.abs(c % 12 - 6) + r) % 6 < 2; },
    function (c, r) { return ((c / 3 | 0) + (r / 2 | 0)) % 2 === 0; }, function (c, r) { return c % 8 <= r * 2 % 8; }, function () { return true; }];
  // trazos de una muestra en (x0, y0), con celda k
  function trazos(t, x0, y0, k, corta) {
    var o = { u: '', h: '', a: '' }, c, r;
    for (c = 0; c < C; c++) o.u += 'M' + (x0 + (c + .5) * k) + ' ' + y0 + 'v' + (corta && c === C - 1 ? F * .84 : F) * k;
    for (r = 0; r < F && r < (t || '').length; r++) {
      var d = parseInt(t[r], 12), q = d > 5 ? 'a' : 'h', f = M[d % 6], ini = -1;
      for (c = 0; c <= C; c++) { var on = c < C && f(c, r) && !(corta && c === C - 1 && r > F * .84); if (on && ini < 0) ini = c; if (!on && ini >= 0) { o[q] += 'M' + (x0 + ini * k) + ' ' + (y0 + r * k + k * .1) + 'h' + (c - ini) * k + 'v' + k * .8 + 'h' + (ini - c) * k + 'z'; ini = -1; } }
    }
    return o;
  }
  G.Tejido = { SALAS: SALAS, F: F, C: C, lee: lee, guarda: guarda, trazos: trazos };
  if (typeof document === 'undefined') return;
  var sala = document.body.dataset.sala, cu = document.querySelector('.cuerpo'); if (SALAS.indexOf(sala) < 0 || !cu) return;
  var tela = lee(), yo = tela[sala] || '', t0 = Date.now(), or = document.createElement('div'), is = [], mu, pend = 0;
  or.className = 'orillo'; or.setAttribute('aria-hidden', 'true'); for (var i = 0; i < F; i++) { is.push(document.createElement('i')); or.append(is[i]); } cu.append(or);
  mu = document.createElement('figure'); mu.className = 'muestra'; mu.innerHTML = '<svg viewBox="0 0 192 96" aria-hidden="true"><path class="u"/><path class="h"/><path class="a"/></svg><figcaption></figcaption>';
  var sg = document.querySelector('.sigue,.final'); sg.parentNode.insertBefore(mu, sg);
  function pinta() {
    for (var i = 0; i < yo.length; i++) { var d = parseInt(yo[i], 12); is[i].className = 't' + d % 6 + (d > 5 ? ' at' : ''); }
    var o = trazos(yo, 0, 0, 4, sala === 'eco'); mu.querySelector('.u').setAttribute('d', o.u); mu.querySelector('.h').setAttribute('d', o.h); mu.querySelector('.a').setAttribute('d', o.a);
    var fc = mu.lastChild, a = document.createElement('a'); a.href = document.body.dataset.r + 'tapiz/'; a.textContent = 'Ver tu tapiz'; fc.textContent = (yo.length < F ? 'Llevas ' + yo.length + ' de ' + F + ' pasadas de esta sala. ' : 'Tejiste esta sala completa. Nadie más tiene este dibujo. '); fc.append(a);
  }
  function donde() { var b = cu.getBoundingClientRect(); return Math.max(0, Math.min(F, Math.floor((innerHeight * .8 - b.top) / b.height * F + .02))); }
  function teje() {
    pend = 0; if (document.documentElement.classList.contains('proyecta')) return; var n = donde(); if (scrollY + innerHeight >= document.documentElement.scrollHeight - 80) n = F;
    if (n <= yo.length) return;
    var s = (Date.now() - t0) / 1000 / Math.max(1, n - yo.length); t0 = Date.now();
    while (yo.length < n) yo += s < .6 ? 0 : s < 2 ? 1 : s < 5 ? 2 : s < 10 ? 3 : s < 25 ? 4 : 5;
    tela = lee(); tela[sala] = yo; guarda(tela); pinta();
  }
  addEventListener('scroll', function () { if (!pend) pend = setTimeout(teje, 160); }, { passive: true });
  addEventListener('pagehide', function () { if (pend || scrollY > 0) { clearTimeout(pend); teje(); } });
  // revisar un dato tiñe la pasada donde estabas
  addEventListener('lkmg-revisa', function () { teje(); var k = Math.max(0, Math.min(yo.length, donde()) - 1), d = parseInt(yo[k] || '0', 12); if (d < 6) { yo = yo.slice(0, k) + (d + 6).toString(12) + yo.slice(k + 1); tela = lee(); tela[sala] = yo; guarda(tela); pinta(); } });
  pinta();
})(typeof window === 'undefined' ? globalThis : window);
