(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, T = Tejido, K = 10, NOM = { umbral: 'Umbral', vida: 'Vida', teoria: 'Teoría', laboratorio: 'Laboratorio', chamanes: 'Chamanes', biblioteca: 'Biblioteca', ausencia: 'Ausencia', eco: 'Eco' };
  var AW = T.C * K * 2, AH = T.F * K * 4;
  function preg() { try { return (localStorage.lkmgPregunta || '').slice(0, 80); } catch (e) { return ''; } }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function arma(texto) {
    var t = T.lee(), u = '', h = '', a = '', todo = true, gris = ''; T.SALAS.forEach(function (s, i) { var o = T.trazos(t[s], i % 2 * T.C * K, (i / 2 | 0) * T.F * K, K, s === 'eco'); if (s === 'ausencia') gris = o.h; else h += o.h; u += o.u; a += o.a; if ((t[s] || '').length < T.F) todo = false; });
    var q = preg(), w = AW + (todo && q ? 90 : 0);
    return { todo: todo, q: q, w: w, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + AH + '" width="' + w + '" height="' + AH + '"><rect width="100%" height="100%" fill="#3a0b22"/><path d="' + u + '" stroke="#7d3f55" stroke-width="2" fill="none"/><path d="' + h + '" fill="#c17f92"/><path d="' + gris + '" fill="#a39c97"/><path d="' + a + '" fill="#ffb42b"/>' + (w > AW ? '<path d="M' + (AW + 24) + ' 0V' + AH + '" stroke="#f8e8e1" stroke-width="7"/>' + (texto ? '<text transform="translate(' + (AW + 48) + ' ' + (AH - 14) + ') rotate(-90)" fill="#f8e8e1" font-family="Sofia,Arial Narrow,sans-serif" font-weight="700" font-size="34"' + (q.length > 58 ? ' textLength="' + (AH - 28) + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(q) + '</text>' : '') : '') + '</svg>', tela: t };
  }
  function pinta() {
    var o = arma(true), n = T.SALAS.reduce(function (a, s) { return a + (o.tela[s] || '').length; }, 0); $('tapiz').hidden = false; $('tz-v').innerHTML = o.svg; var sv = $('tz-v').firstChild; sv.removeAttribute('width'); sv.removeAttribute('height'); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', 'Tu tapiz: ' + n + ' de 192 pasadas tejidas' + (o.w > AW ? ', con un hilo sin teñir que dice: ' + o.q : ''));
    $('tz-e').textContent = n ? n + ' de 192 pasadas. Lo amarillo es lo que revisaste.' : 'Todavía no hay nada tejido. Lee cualquier sala y vuelve.';
    $('tz-l').textContent = ''; T.SALAS.forEach(function (s) { var l = document.createElement('li'), a = document.createElement('a'), b = document.createElement('span'); a.href = s === 'umbral' ? '../' : '../' + s + '/'; a.textContent = NOM[s]; b.textContent = (o.tela[s] || '').length + ' de 24'; l.append(a, b); $('tz-l').append(l); });
    $('hilo49').hidden = !o.todo; $('h49-q').value = o.q;
    $('tz-svg').href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg);
    var o2 = arma(false), im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = o2.w; c.height = AH; var x = c.getContext('2d'); x.drawImage(im, 0, 0); if (o2.w > AW) { x.save(); x.translate(AW + 48, AH - 14); x.rotate(-Math.PI / 2); x.font = '700 34px Sofia'; x.fillStyle = '#f8e8e1'; x.fillText(o2.q, 0, 0, AH - 28); x.restore(); } $('tz-png').href = c.toDataURL('image/png'); $('tz-png').dataset.lista = 1; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o2.svg);
  }
  $('h49').onsubmit = function (e) { e.preventDefault(); var v = $('h49-q').value.trim(); if (!v) { $('h49-q').focus(); return; } try { localStorage.lkmgPregunta = v; } catch (x) {} pinta(); $('tapiz').scrollIntoView(); };
  var bb = $('b-borra'), seguro = false; bb.hidden = false;
  bb.onclick = function () {
    if (!seguro) { seguro = true; bb.textContent = 'Sí, borrar todo'; $('borra-e').textContent = 'Se pierden el tapiz, el diario y tu pregunta. No hay copia.'; return; }
    [function () { return localStorage; }, function () { return sessionStorage; }].forEach(function (f) { try { var s = f(); Object.keys(s).forEach(function (k) { if (k.indexOf('lkmg') === 0) s.removeItem(k); }); } catch (e) {} });
    window.lkmgBorrado = true; seguro = false; bb.textContent = 'Destejer todo'; $('borra-e').textContent = 'Listo. Este teléfono ya no guarda nada del sitio.'; pinta();
  };
  // modo telar
  var bt = $('b-telar'), FIG = ['nombre', '48', 'ojo', 'cabezas', 'mano', 'libro', 'LATTICE', 'ondas'], cand; bt.hidden = false;
  function enciende() {
    var dlg = document.createElement('dialog'), c = document.createElement('canvas'), b = document.createElement('button'), k = 0, tel, rel, oc; dlg.className = 'proyector'; dlg.setAttribute('aria-label', 'Modo telar'); c.dataset.figura = FIG[0]; c.className = 'pantalla'; b.className = 'boton suave'; b.textContent = 'Salir'; var caja = document.createElement('div'); caja.append(c); dlg.append(caja, b); document.body.append(dlg); dlg.showModal(); document.documentElement.classList.add('proyecta');
    tel = new Telar(c, { lento: true }); tel.barre(); rel = setInterval(function () { k = (k + 1) % FIG.length; tel.cambia(FIG[k]); }, window.lkmgRitmo || 24000);
    function ve() { b.style.opacity = 1; clearTimeout(oc); oc = setTimeout(function () { if (document.activeElement !== b || !b.matches(':focus-visible')) b.style.opacity = 0; }, 2500); } dlg.addEventListener('pointermove', ve); dlg.addEventListener('focusin', ve); ve();
    if (dlg.requestFullscreen) dlg.requestFullscreen().catch(function () {}); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { cand = w; }).catch(function () {});
    function mide() { setTimeout(function () { tel.medir(); tel.barre(); }, 150); } addEventListener('resize', mide);
    b.onclick = function () { dlg.close(); }; dlg.onclose = function () { clearInterval(rel); clearTimeout(oc); removeEventListener('resize', mide); tel.para(); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); if (cand) { cand.release().catch(function () {}); cand = null; } document.documentElement.classList.remove('proyecta'); dlg.remove(); bt.focus(); };
    document.addEventListener('fullscreenchange', function f() { if (!document.fullscreenElement) { document.removeEventListener('fullscreenchange', f); if (dlg.open) dlg.close(); } });
  }
  bt.onclick = enciende; if (/[?&]telar/.test(location.search)) addEventListener('load', function () { document.fonts.ready.then(enciende); });
  pinta(); if (document.fonts) document.fonts.load('700 34px Sofia').then(pinta);
})();
