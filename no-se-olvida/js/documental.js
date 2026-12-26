/* Documental: capítulos, seguir donde te quedaste y compartir el minuto. */
(function () {
  'use strict';
  var v = document.querySelector('.cine video'); if (!v) return;
  var L = [].slice.call(document.querySelectorAll('.caps a')), K = 'no-se-olvida-documental', dur = +v.dataset.dur, ult = 0;
  var lee = function () { try { return +localStorage.getItem(K) || 0; } catch (e) { return 0; } };
  var pon = function (t) { try { t ? localStorage.setItem(K, Math.floor(t)) : localStorage.removeItem(K); } catch (e) {} };
  var min = function (s) { return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); };
  function ve(t) {
    var ya = function () { v.currentTime = t; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if (v.readyState > 0) ya(); else { v.addEventListener('loadedmetadata', ya, { once: true }); v.preload = 'metadata'; v.load(); }
    v.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  L.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); ve(+a.dataset.t); }); });
  v.addEventListener('timeupdate', function () {
    var t = v.currentTime, i = -1; L.forEach(function (a, k) { if (t >= +a.dataset.t - .3) i = k; });
    L.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (Math.abs(t - ult) > 5) { ult = t; pon(t > 20 && t < dur - 60 ? t : 0); }
  });
  var s = document.querySelector('.cine-sigue'), g = lee(), h = /^#t=(\d+)$/.exec(location.hash);
  if (h) { g = Math.min(dur - 1, +h[1]); s.textContent = 'Ver desde el minuto ' + min(g); s.hidden = false; }
  else if (g > 20) { s.textContent = 'Seguir en ' + min(g); s.hidden = false; }
  s.addEventListener('click', function () { ve(g); s.hidden = true; });
  addEventListener('hashchange', function () { var m = /^#t=(\d+)$/.exec(location.hash); if (m) ve(Math.min(dur - 1, +m[1])); });
  v.addEventListener('play', function () { s.hidden = true; });
  var c = document.querySelector('.cine-minuto'), dice = document.querySelector('.cine-dice');
  c.addEventListener('click', function () {
    var u = location.origin + location.pathname + '#t=' + Math.floor(v.currentTime), t = 'Mira esto desde el minuto ' + min(v.currentTime);
    if (navigator.share) { navigator.share({ title: 'No se olvida, el documental', text: t, url: u }).catch(function () {}); return; }
    var bien = function () { dice.textContent = 'Enlace copiado: empieza en ' + min(v.currentTime) + '.'; }, mal = function () { dice.textContent = u; };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(bien, mal); else mal();
  });
})();
