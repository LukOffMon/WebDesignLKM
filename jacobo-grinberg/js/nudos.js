(function () {
  'use strict';
  var s = document.getElementById('nudos'), N = JSON.parse(document.getElementById('n-datos').textContent), bs = [].slice.call(s.querySelectorAll('button')), sv = s.querySelector('svg'), ol = document.getElementById('n-txt'), sel = [], G = {}; s.hidden = false;
  N.forEach(function (n) { [[0, 1], [1, 0]].forEach(function (p) { (G[n[p[0]]] = G[n[p[0]]] || []).push([n[p[1]], n[2]]); }); });
  function ruta(a, b) { var q = [[a, []]], v = {}; v[a] = 1; while (q.length) { var x = q.shift(); if (x[0] === b) return x[1]; (G[x[0]] || []).forEach(function (y) { if (!v[y[0]]) { v[y[0]] = 1; q.push([y[0], x[1].concat([[x[0], y[0], y[1]]])]); } }); } return null; }
  function centro(t) { var b = bs.filter(function (x) { return x.textContent === t; })[0], r = b.getBoundingClientRect(), c = sv.getBoundingClientRect(); return [r.left - c.left + r.width / 2, r.top - c.top + r.height / 2]; }
  function pinta() {
    bs.forEach(function (b) { b.setAttribute('aria-pressed', sel.indexOf(b.textContent) >= 0); b.classList.remove('paso'); }); ol.textContent = ''; var d = '';
    if (sel.length === 2) { var r = ruta(sel[0], sel[1]); if (r) r.forEach(function (p) { var a = centro(p[0]), b = centro(p[1]), li = document.createElement('li'), st = document.createElement('strong'); st.textContent = p[0] + ' y ' + p[1].toLowerCase().replace(/^eeg|inpec|epr|faraday/g, function (m) { return m.length < 6 ? m.toUpperCase() : 'Faraday'; }) + '. '; li.append(st, p[2]); ol.append(li); bs.forEach(function (x) { if (x.textContent === p[1] && p[1] !== sel[1]) x.classList.add('paso'); }); d += 'M' + a + 'Q' + [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 34] + ' ' + b; }); }
    sv.firstElementChild.setAttribute('d', d);
  }
  bs.forEach(function (b) { b.onclick = function () { var t = b.textContent, i = sel.indexOf(t); if (i >= 0) sel.splice(i, 1); else { if (sel.length > 1) sel = []; sel.push(t); } pinta(); }; });
  addEventListener('resize', pinta); sel = ['Potencial evocado', 'Paradoja EPR']; pinta(); if (document.fonts) document.fonts.ready.then(pinta);
})();
