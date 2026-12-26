(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, li = [].slice.call(document.querySelectorAll('#libros li')), fi = $('#filtros'), g = $('#guia'), f = $('#guia-f');
  fi.hidden = g.hidden = false;
  fi.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(fi.children, function (x) { x.setAttribute('aria-pressed', x === b); }); li.forEach(function (l) { l.classList.toggle('fuera', !!b.dataset.t && l.dataset.t !== b.dataset.t); }); });
  function abre(id, foco) { var l = document.getElementById(id); if (!l) return; l.classList.remove('fuera'); li.forEach(function (o) { o.firstChild.open = o === l; }); if (foco) { l.scrollIntoView({ block: 'center' }); l.querySelector('summary').focus({ preventScroll: true }); } }
  var P = ['los-chamanes-de-mexico-iii-pachita', 'Los chamanes de México III: Pachita'], C = ['los-chamanes-de-mexico-v-el-cerebro-y-los-chamanes', 'El cerebro y los chamanes'], T = ['la-teoria-sintergica', 'La teoría sintérgica'], R = ['la-construccion-de-la-realidad', 'La construcción de la realidad'], M = ['meditacion-autoalusiva', 'Meditación autoalusiva'], K = ['el-cerebro-consciente', 'El cerebro consciente'], N = ['nuevos-principios-de-psicologia-fisiologica', 'Nuevos principios de psicología fisiológica'], X = ['la-meditacion', 'La meditación'];
  var S = {
    historia: { relato: [P, 'es el relato de su tiempo junto a la curandera, y se lee como crónica.'], denso: [C, 'es donde intenta explicar con su teoría lo que vio.'] },
    teoria: { relato: [P, 'cuenta la experiencia que alimentó la teoría. Después pasa a La teoría sintérgica.'], denso: [T, 'es la exposición de la teoría en su forma madura.'], b: [R, 'es de 1975: la idea cuando apenas nacía.'] },
    practica: { relato: [X, 'es el título más directo sobre el tema.'], denso: [M, 'es su propuesta propia de meditación.'] },
    ciencia: { relato: [K, 'es su puente entre el laboratorio y la conciencia.'], denso: [N, 'es un libro de texto, del investigador de formación clásica.'] }
  };
  function reco() {
    var q = S[f.q1.value], ya = f.q3.value === 'si', r = !ya && q.b && f.q2.value === 'denso' ? q.b : q[f.q2.value], out = $('#guia-r'), a = document.createElement('a'), hoy = !!document.getElementById(r[0][0]).querySelector('.hoy');
    a.href = '#' + r[0][0]; a.textContent = r[0][1]; a.onclick = function (e) { e.preventDefault(); abre(r[0][0], true); };
    out.textContent = 'Empieza por '; out.append(a, ': ' + r[1] + (ya && !hoy ? ' No vimos que esté reeditado. Si lo quieres hoy, ve por La teoría sintérgica o Pachita, que sí se consiguen.' : ''));
  }
  f.addEventListener('change', reco); f.addEventListener('submit', function (e) { e.preventDefault(); }); reco();
  function ancla() { if (location.hash) abre(decodeURIComponent(location.hash.slice(1)), true); } addEventListener('hashchange', ancla); ancla();
})();
