(function (G) {
  'use strict';
  var N = 40, ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  function mul(a, b) { var r = 0; while (b) { if (b & 1) r ^= a; a <<= 1; if (a & 32) a ^= 37; b >>= 1; } return r; }
  // dígito de control en GF(32): detecta cualquier carácter cambiado y cualquier par intercambiado
  function control(v) { var s = 0, w = 1; v.forEach(function (d) { w = mul(w, 2); s ^= mul(d, w); }); return s; }
  function codifica(bits) { var v = []; for (var i = 0; i < N; i += 5) v.push(parseInt(bits.slice(i, i + 5).join(''), 2)); v.push(control(v)); return v.map(function (d) { return ABC[d]; }).join('').replace(/(...)(?=.)/g, '$1-'); }
  function descifra(t) { t = t.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); if (t.length !== 9) return { error: 'Son nueve letras y números; aquí hay ' + t.length + '.' }; var v = t.split('').map(function (c) { return ABC.indexOf(c); }); if (v.indexOf(-1) >= 0) return { error: 'Hay un signo que no existe en el código. La U y la Ñ no se usan.' }; if (control(v.slice(0, 8)) !== v[8]) return { error: 'El código no cuadra. Pide que te lo dicten otra vez, letra por letra.' }; return { bits: v.slice(0, 8).map(function (d) { return ('0000' + d.toString(2)).slice(-5); }).join('').split('').map(Number) }; }
  function cola(k) { var c = 1, s = 0; for (var i = 0; i <= N; i++) { if (i >= k) s += c; c = c * (N - i) / (i + 1); } return s / Math.pow(2, N); }
  function volados(n) { var u = new Uint8Array(n); for (var i = 0; i < n; i += 65536) crypto.getRandomValues(u.subarray(i, i + 65536)); return Array.from(u, function (x) { return x & 1; }); }
  // cola binomial para n grande, con logaritmos
  function colaN(k, n) { if (k <= 0) return 1; var l = -n * Math.LN2, s = 0, i; for (i = 1; i <= k; i++) l += Math.log((n - i + 1) / i); for (i = k; i <= n; i++) { s += Math.exp(l); l += Math.log((n - i) / (i + 1)); } return Math.min(1, s); }
  G.Experimento = { colaN: colaN, codifica: codifica, descifra: descifra, cola: cola, volados: volados };
  var sec = document.getElementById('exp'); if (!sec) return; sec.hidden = false;
  var $ = function (i) { return document.getElementById(i); }, pasos = [].slice.call(sec.querySelectorAll('[data-paso]')), rol, sec1, res, ini, raf, cand, ult;
  var V = /[?&]rapido/.test(location.search) ? 60 : 1; // solo para probar
  var FIG = ['<circle r="70"/>', '<path d="M0-78 74 52H-74z"/>', '<path d="M-62-62H62V62H-62z"/>', '<path d="M-80 0Q-40-70 0 0T80 0M-80 40Q-40-30 0 40T80 40"/>', '<path d="M0 0a10 10 0 0 1 20 0a25 25 0 0 1-50 0a42 42 0 0 1 84 0a60 60 0 0 1-120 0"/>', '<path d="M0-80V80M-80 0H80"/>', '<path d="M0-80 20-24 78-24 32 12 48 70 0 36-48 70-32 12-78-24-20-24z"/>'];
  function ve(p) { pasos.forEach(function (x) { x.hidden = x.dataset.paso !== p; }); }
  function para() { cancelAnimationFrame(raf); raf = 0; if (cand) { cand.release().catch(function () {}); cand = null; } }
  function vela() { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (w) { if (raf) cand = w; else w.release(); }).catch(function () {}); }
  sec.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rol) { rol = b.dataset.rol; ve('listo'); $('e-pre').value = ''; $('listo-t').textContent = rol === 'solo' ? 'Tú contra el azar' : rol === 'emite' ? 'Tú emites' : 'Tú recibes'; $('listo-p').textContent = rol === 'solo' ? 'El teléfono decide al azar 40 veces y tú adivinas. Dura lo que tardes en contestar.' : rol === 'emite' ? 'Cuando aparezca una figura, mírala y piensa en la otra persona. Cuando no haya nada, descansa la mente. No hagas ruido ni avises.' : 'En cada intervalo, si sientes que la otra persona está viendo una figura, toca «Sí». Si no tocas, cuenta como «no». Cambia de opinión las veces que quieras antes de que termine.'; $('e-empezar').focus(); }
    if ('volver' in b.dataset) { para(); diario(); ve('inicio'); sec.scrollIntoView(); }
  });
  $('e-empezar').onclick = function () { if (rol === 'solo') return solo(); sec1 = rol === 'emite' ? volados(N) : []; res = []; for (var i = 0; i < N; i++) res.push(0); ult = -1; ini = performance.now(); ve('corre'); raf = requestAnimationFrame(tic); vela(); };
  document.addEventListener('visibilitychange', function () { if (raf && !cand) vela(); });
  $('e-si').onclick = function () { if (ult >= 0 && ult < N) { res[ult] ^= 1; pinta(); } };
  function pinta() { var s = !!res[ult]; $('e-si').setAttribute('aria-pressed', s); $('e-si').textContent = s ? 'Dijiste sí. Toca para quitarlo' : 'Sí, hay una figura'; }
  function tic() {
    var t = (performance.now() - ini) / 1000 * V, k = Math.floor((t - 120) / 5), fig = $('e-fig');
    if (t < 120) {
      var a = t < 60; $('e-reloj').textContent = Math.ceil((a ? 60 : 120) - t); $('e-si').hidden = true; fig.classList.remove('ve');
      var f = a ? 'Un minuto juntos, en silencio' : 'Váyanse a cuartos distintos'; if ($('e-fase').textContent !== f) { $('e-fase').textContent = f; $('e-nota').textContent = a ? 'Respiren. No hace falta hacer nada más.' : 'Cierren las puertas. Desde aquí ya no se hablan.'; }
    } else if (k < N) {
      $('e-reloj').textContent = '';
      if (k !== ult) { ult = k; $('e-fase').textContent = 'Intervalo ' + (k + 1) + ' de ' + N; if (rol === 'emite') { fig.innerHTML = sec1[k] ? FIG[k % FIG.length] : ''; fig.classList.toggle('ve', !!sec1[k]); $('e-nota').textContent = sec1[k] ? 'Mírala.' : 'Nada. Descansa.'; } else { $('e-si').hidden = false; $('e-nota').textContent = 'Si no tocas, cuenta como «no».'; pinta(); } }
      if (rol === 'emite' && (t - 120) % 5 > 4.2) fig.classList.remove('ve');
    } else { para(); if (rol === 'emite') { ve('escribe'); $('e-in').value = ''; $('e-in').focus(); } else { $('e-codigo').textContent = codifica(res); ve('codigo'); } return; }
    raf = requestAnimationFrame(tic);
  }
  $('e-form').onsubmit = function (e) { e.preventDefault(); var r = descifra($('e-in').value); $('e-err').textContent = r.error || ''; if (r.bits) fin(r.bits, sec1); };
  function solo() { sec1 = volados(N); res = []; ve('solo'); $('s-r').textContent = ''; $('s-n').textContent = 'Intento 1 de ' + N; }
  sec.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { var g = +b.dataset.g, k = res.length; res.push(g); $('s-r').textContent = (g === sec1[k] ? 'Acertaste: ' : 'No: ') + (sec1[k] ? 'había figura.' : 'no había nada.'); if (res.length === N) fin(res, sec1); else $('s-n').textContent = 'Intento ' + (res.length + 1) + ' de ' + N; }; });
  function fin(r, s) {
    var ok = 0, i; for (i = 0; i < N; i++) if (r[i] === s[i]) ok++;
    var p = cola(ok), u = Math.round(1 / p), que = rol === 'solo' ? 'personas' : 'parejas', una = rol === 'solo' ? 'persona' : 'pareja'; ve('fin');
    $('f-t').textContent = ok + ' aciertos de ' + N; $('f-t').focus();
    var pre = $('e-pre').value.trim(), np = /^\d+$/.test(pre) && +pre <= N ? +pre : null; if (V === 1) apunta(ok, np); diario();
    $('f-pre').textContent = np === null ? 'No escribiste cuántos esperabas. La próxima hazlo antes: es lo que distingue una predicción de una casualidad.' : np === ok ? 'Dijiste ' + np + ' y salieron ' + ok + '. Atinarle una vez no basta: predice otra.' : 'Dijiste ' + np + ' y salieron ' + ok + '. ' + (ok > np ? 'Salieron más de los que esperabas.' : 'Salieron menos de los que esperabas.');
    var pct = p < .001 ? 'menos de 0.1' : (p * 100).toFixed(p < .1 ? 1 : 0);
    $('f-p').textContent = 'Por puro azar se esperan 20. Quien adivina logra ' + ok + ' o más el ' + pct + ' % de las veces. ' + (p <= .05 ? 'Es un resultado raro: le pasa a una de cada ' + u.toLocaleString('es-MX') + ' ' + que + ' que solo adivinan. Si ' + u.toLocaleString('es-MX') + ' ' + que + ' lo intentan, se espera que una lo consiga sin nada especial. Por eso se repite.' : ok >= 20 ? 'Es lo que hace el azar. Un solo intento tampoco descarta nada: por eso se repite.' : 'Quedaste debajo de lo esperado, y eso también lo hace el azar. Repítelo y verás cómo se mueve.');
    $('f-s').innerHTML = s.map(function (v, i) { return '<i class="' + (v === r[i] ? 'ac' : '') + '"><b class="' + (v ? 's' : '') + '"></b><b class="' + (r[i] ? 's' : '') + '"></b></i>'; }).join('');
    var z = volados(N * 1000), h = [], mas = 0; for (i = 0; i <= N; i++) h.push(0); for (i = 0; i < 1000; i++) { for (var q = 0, j = 0; j < N; j++) q += z[i * N + j]; h[q]++; if (q >= ok) mas++; }
    hist(h, ok); $('f-m').textContent = mas === 1 ? 'De mil, una sacó ' + ok + ' o más sin ningún don.' : 'De mil, ' + mas + ' sacaron ' + ok + ' o más sin ningún don.';
    $('f-h').setAttribute('aria-label', 'Gráfica: aciertos de mil parejas al azar, agrupados alrededor de 20. Tu resultado, ' + ok + '. ' + $('f-m').textContent);
  }
  // diario: todas las sesiones, también las malas; solo se borra entero, desde el tapiz
  function leeD() { try { var j = JSON.parse(localStorage.lkmgDiario || '[]'); return Array.isArray(j) ? j.filter(function (x) { return x && x.k >= 0 && x.k <= N && (x.s === 0 || x.s === 1); }) : []; } catch (e) { return []; } }
  function apunta(k, pre) { var j = leeD(); j.push({ d: new Date().toISOString().slice(0, 10), s: rol === 'solo' ? 1 : 0, k: k, p: pre }); try { localStorage.lkmgDiario = JSON.stringify(j.slice(-200)); } catch (e) {} }
  function diario() {
    var j = leeD(), z = $('diario'); z.hidden = !j.length; z.querySelector('div').textContent = '';
    [[0, 'En pareja'], [1, 'Contra el azar']].forEach(function (q) {
      var m = j.filter(function (x) { return x.s === q[0]; }); if (!m.length) return; var t = m.reduce(function (a, x) { return a + x.k; }, 0), n = m.length * N, p = colaN(t, n), h = document.createElement('h3'), s = document.createElement('p'), b = document.createElement('p');
      h.textContent = q[1] + ': ' + m.length + (m.length === 1 ? ' sesión' : ' sesiones'); b.className = 'barras'; b.setAttribute('aria-hidden', 'true'); m.slice(-40).forEach(function (x) { var i = document.createElement('i'); i.style.height = x.k / N * 100 + '%'; i.title = x.k; b.append(i); });
      s.textContent = 'Juntas suman ' + t.toLocaleString('es-MX') + ' aciertos de ' + n.toLocaleString('es-MX') + '; el azar espera ' + n / 2 + '. Quien solo adivina llega a eso o más el ' + (p < .001 ? 'menos de 0.1' : (p * 100).toFixed(p < .1 ? 1 : 0)) + ' % de las veces. ' + (m.length < 5 ? 'Con tan pocas sesiones el número todavía brinca mucho.' : p <= .05 ? 'Si lo miras después de cada sesión, tarde o temprano el azar cruza el 5 %. Decidan antes cuántas van a hacer.' : 'Entre más sesiones, más cerca del azar si no hay nada.');
      z.querySelector('div').append(h, b, s);
    });
  }
  diario();
  function hist(h, ok) {
    var c = $('f-h'), W = c.clientWidth, H = 220, d = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d'), cs = getComputedStyle(document.body), a = Math.min(8, ok), b = Math.max(32, ok), w = (W - 24) / (b - a + 1), m = Math.max.apply(0, h); c.width = W * d; c.height = H * d; x.scale(d, d); x.textAlign = 'center'; x.font = '16px Literata';
    for (var i = a; i <= b; i++) { var l = 12 + (i - a) * w, t = h[i] / m * 145; x.fillStyle = cs.getPropertyValue(i === ok ? '--atencion' : '--hilo'); x.fillRect(l + 1, 185 - Math.max(t, i === ok ? 3 : 0), w - 2, Math.max(t, i === ok ? 3 : 0)); if (i === ok) { x.fillRect(l + w / 2 - 1, 28, 2, 157 - t); x.fillText('Tú: ' + ok, Math.max(34, Math.min(W - 34, l + w / 2)), 20); } x.fillStyle = cs.getPropertyValue('--texto'); if (i % 5 === 0) x.fillText(i, l + w / 2, 207); }
  }
})(typeof window === 'undefined' ? globalThis : window);
