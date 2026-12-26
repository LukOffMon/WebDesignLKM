/* Un botón por dato: su fuente completa, una tarjeta que no la suelta y la carta para corregirla. */
(function () {
  'use strict';
  var d = document, R = d.body.dataset.r, sala = d.body.dataset.sala, en = d.documentElement.lang === 'en', F, abierto;
  var T = en ? ['Check', 'Close', 'Our own wording. No source: this is what we could not find out.', 'First-hand. ', 'Make a card', 'Is this wrong?', 'Download', 'Share', 'Reference '] : ['Revisar', 'Cerrar', 'Lo decimos nosotros: buscamos y no apareció, o las fuentes se contradicen.', 'De primera mano. ', 'Hacer tarjeta', '¿Está mal esto?', 'Bajar', 'Compartir', 'Folio '];
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function cierra() { if (!abierto) return; abierto.p.remove(); abierto.b.setAttribute('aria-expanded', 'false'); abierto.b.textContent = T[0]; abierto = null; }
  [].forEach.call(d.querySelectorAll('main .dicho'), function (x) {
    var b = el('button', 'rev', T[0]); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', T[0] + ': ' + x.lastElementChild.textContent.slice(0, 60)); x.firstElementChild.append(b);
    b.onclick = function () { var ya = abierto && abierto.b === b; cierra(); if (ya) return; abre(x, b); };
  });
  function abre(x, b) {
    var p = el('div', 'panel'), ks = [].map.call(x.querySelectorAll('.cert small a'), function (a) { return a.hash.slice(1); }), tx = x.lastElementChild.textContent;
    b.setAttribute('aria-expanded', 'true'); b.textContent = T[1]; b.removeAttribute('aria-label'); x.append(p); abierto = { p: p, b: b };
    var ul = el('ul'); p.append(ul); if (!ks.length) ul.append(el('li', '', T[2]));
    (F ? Promise.resolve(F) : fetch(R + 'js/fuentes.json').then(function (r) { return r.json(); })).then(function (j) { F = j; ks.forEach(function (k) { var f = F[k], li = el('li'), a = el(f[2] ? 'a' : 'span', '', f[1]); if (f[2]) { a.href = f[2]; a.rel = 'noopener'; } li.append(a, el('small', '', (f[4] ? T[3] : '') + f[3])); ul.append(li); }); }).catch(function () { ks.forEach(function (k) { var a = el('a', '', k); a.href = R + 'fuentes/#' + k; ul.append(a); }); });
    var f = el('p', 'acc'), t = el('button', 'liga', T[4]), m = el('a', '', T[5]), fo = el('small', '', T[8] + x.dataset.f); t.type = 'button';
    m.href = R + 'contacto/?' + new URLSearchParams({ tipo: 'correccion', sala: sala, folio: x.dataset.f, dato: tx.slice(0, 300) }); f.append(t, m, fo); p.append(f);
    t.onclick = function () { tarjeta(x, tx, p); }; dispatchEvent(new Event('lkmg-revisa'));
  }
  function tarjeta(x, tx, p) {
    var v = p.querySelector('.tj'); if (v) v.remove(); v = el('div', 'tj'); p.append(v);
    var W = 1080, H = 1350, c = el('canvas'), g = c.getContext('2d'), e = +x.dataset.c, cert = x.querySelector('.cert span').textContent, fs = [].map.call(x.querySelectorAll('.cert small a'), function (a) { return a.textContent; }).join(', ');
    c.width = W; c.height = H; c.setAttribute('role', 'img'); c.setAttribute('aria-label', cert + ': ' + tx + (fs ? ' (' + fs + ')' : ''));
    g.fillStyle = '#3a0b22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c17f92'; g.lineWidth = 2;
    for (var i = 0; i < 48; i++) { g.beginPath(); var px = (i + .5) * W / 48; g.moveTo(px, 0); g.lineTo(px, i === 47 ? 118 : 140); g.stroke(); }
    g.strokeStyle = g.fillStyle = '#ffb42b'; g.lineWidth = 16; var y0 = 250, y1 = 1060; g.beginPath();
    if (e === 1) { g.moveTo(90, y0); g.lineTo(90, y1); } else if (e === 2) for (var y = y0; y < y1; y += 4) g.lineTo(90 + Math.sin(y * .09) * 12, y); else if (e === 3) for (y = y0; y < y1; y += 46) { g.moveTo(90, y); g.lineTo(90, y + 24); } else { g.moveTo(90, y0); g.lineTo(90, y0 + 60); g.moveTo(90, y1 - 60); g.lineTo(90, y1); } g.stroke();
    g.font = '800 74px Sofia'; g.textBaseline = 'top'; g.fillText(cert, 150, y0 - 8);
    var tam = 84, L; do { tam -= 2; g.font = '400 ' + tam + 'px Literata'; L = []; var l = ''; tx.split(/\s+/).forEach(function (w) { var u = l ? l + ' ' + w : w; if (l && g.measureText(u).width > 830) { L.push(l); l = w; } else l = u; }); L.push(l); } while (tam > 26 && L.length * tam * 1.3 > y1 - y0 - 110);
    g.fillStyle = '#f8e8e1'; L.forEach(function (s, i) { g.fillText(s, 150, y0 + 110 + i * tam * 1.3); });
    g.font = '400 32px Literata'; g.fillStyle = '#e0b9bd'; g.fillText((en ? 'Source: ' : 'Fuente: ') + (fs || (en ? 'none found' : 'no la encontramos')), 90, 1130, 900); g.fillText('Jacobo Grinberg, 48 hilos · ' + x.dataset.f, 90, 1184, 900); g.fillText('lukoffmon.github.io/WebDesignLKM/jacobo-grinberg', 90, 1238, 900);
    v.append(c); var a = el('a', 'boton', T[6]); a.download = 'dato-' + x.dataset.f + '.png'; a.href = c.toDataURL('image/png'); v.append(a);
    c.toBlob(function (bl) { var f = new File([bl], a.download, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { var s = el('button', 'boton suave', T[7]); s.type = 'button'; s.onclick = function () { navigator.share({ files: [f], url: location.href.split(/[?#]/)[0] + '#' + x.dataset.f }).catch(function () {}); }; v.append(s); } });
    v.scrollIntoView({ block: 'nearest' });
  }
})();
