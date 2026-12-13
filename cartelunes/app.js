// Cartelunes · demo y calculadora. Todo corre en el navegador, sin servidor.
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mxn = (n) => '$' + Math.round(n).toLocaleString('es-MX');
const num = (n) => Math.round(n).toLocaleString('es-MX');
const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
$$('[data-anio]').forEach((el) => { el.textContent = new Date().getFullYear(); });

function iniciarCalc(calc) {
  const form = $('[data-calc]');
  if (!form) return;
  const out = $('[data-calc-out]', form);
  const pintar = () => {
    const v = {};
    $$('input[type=range]', form).forEach((i) => {
      v[i.name] = Number(i.value);
      const o = $('#o-' + i.name);
      if (o) o.textContent = i.dataset.pre + num(i.value) + i.dataset.unit;
    });
    out.innerHTML = calc(v);
  };
  form.addEventListener('input', pintar);
  pintar();
}

// ---- Demo: poster 4:5 e historia 9:16 en canvas ----
(() => {
  const ESTILOS = {
    fucsia: { fondo: '#0B0B0B', acento: '#FF2E63', tinta: '#000000', texto: '#F7F3F4' },
    amarillo: { fondo: '#141414', acento: '#FFD23F', tinta: '#000000', texto: '#FFFFFF' },
    verde: { fondo: '#0E2A1F', acento: '#3DDC97', tinta: '#04140D', texto: '#FFFFFF' },
  };
  const datos = () => ({
    nombre: $('#cl-nombre').value.trim() || 'Tu negocio',
    promo: $('#cl-promo').value.trim() || 'Tu promo',
    precio: Math.max(0, Math.round(Number($('#cl-precio').value) || 0)),
    fecha: $('#cl-fecha').value,
    e: ESTILOS[($('input[name=cl-estilo]:checked') || {}).value || 'fucsia'],
  });
  const lineas = (ctx, texto, ancho) => {
    const pal = texto.toUpperCase().split(/\s+/); const out = []; let l = '';
    pal.forEach((p) => { const t = l ? l + ' ' + p : p; if (ctx.measureText(t).width > ancho && l) { out.push(l); l = p; } else l = t; });
    if (l) out.push(l); return out;
  };
  const ajustar = (ctx, texto, ancho, maxLineas, tam, fam) => {
    let t = tam, ls;
    do { ctx.font = t + 'px ' + fam; ls = lineas(ctx, texto, ancho); t -= 6; } while ((ls.length > maxLineas || ls.some((x) => ctx.measureText(x).width > ancho)) && t > 40);
    return { ls, t: t + 6 };
  };
  const dibujar = (cv, d, alto) => {
    const ctx = cv.getContext('2d'); const W = 1080, H = alto, e = d.e, M = 90;
    ctx.fillStyle = e.fondo; ctx.fillRect(0, 0, W, H);
    // franja diagonal
    ctx.save(); ctx.fillStyle = e.acento; ctx.beginPath(); const k = alto > 1500 ? .1 : 0; ctx.moveTo(0, H * (.62 + k)); ctx.lineTo(W, H * (.48 + k)); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); ctx.restore();
    // rejilla de puntos
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    for (let x = 40; x < W; x += 54) for (let y = 40; y < H * .5; y += 54) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
    let y = alto > 1500 ? 230 : 140;
    ctx.fillStyle = e.texto; ctx.textBaseline = 'alphabetic';
    const n = ajustar(ctx, d.nombre, W - 2 * M, 1, 64, 'Oswald, Impact, sans-serif');
    ctx.fillText(n.ls[0], M, y);
    if (d.fecha) {
      ctx.font = '700 34px Inter, sans-serif'; const tw = ctx.measureText(d.fecha.toUpperCase()).width;
      ctx.fillStyle = e.acento; ctx.fillRect(M, y + 34, tw + 40, 60);
      ctx.fillStyle = e.tinta; ctx.fillText(d.fecha.toUpperCase(), M + 20, y + 76);
    }
    y += (alto > 1500 ? 260 : 190) + (d.fecha ? 70 : 0);
    const p = ajustar(ctx, d.promo, W - 2 * M, alto > 1500 ? 4 : 3, alto > 1500 ? 200 : (d.fecha ? 140 : 160), '"Bebas Neue", Impact, sans-serif');
    ctx.fillStyle = e.texto;
    p.ls.forEach((l, i) => ctx.fillText(l, M, y + i * p.t * .92));
    // precio
    const precio = '$' + d.precio.toLocaleString('es-MX');
    const py = alto > 1500 ? H - 420 : H - 220;
    const pr = ajustar(ctx, precio, W - 2 * M, 1, alto > 1500 ? 330 : 280, '"Bebas Neue", Impact, sans-serif');
    ctx.fillStyle = e.tinta; ctx.fillText(precio, M, py);
    ctx.font = '700 32px Inter, sans-serif'; ctx.fillStyle = e.tinta;
    ctx.fillText(alto > 1500 ? 'Pide por WhatsApp · Desliza ↑' : 'Pide por WhatsApp', M, H - 90);
    ctx.font = '400 24px Inter, sans-serif';
    ctx.fillText('Hecho con Cartelunes · demo', M, H - 50);
    cv.setAttribute('aria-label', (alto > 1500 ? 'Historia 9:16' : 'Poster 4:5') + ' de ' + d.nombre + ': ' + d.promo + ' por ' + precio + (d.fecha ? ', ' + d.fecha : ''));
  };
  const pintar = () => { const d = datos(); dibujar($('#cl-post'), d, 1350); dibujar($('#cl-hist'), d, 1920); };
  $('#cl-form').addEventListener('input', pintar);
  $('#cl-form').addEventListener('change', pintar);
  $$('[data-bajar]').forEach((b) => b.addEventListener('click', () => {
    const cv = $('#' + b.dataset.bajar);
    cv.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'cartelunes-' + (b.dataset.bajar === 'cl-post' ? 'poster-4x5' : 'historia-9x16') + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  }));
  pintar();
  Promise.all([document.fonts.load('400 100px "Bebas Neue"'), document.fonts.load('700 60px Oswald'), document.fonts.load('700 30px Inter')]).then(pintar, pintar);
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const tiempo = v.horas * 4.3 * v.hora;
  const total = tiempo + v.disenador;
  const dif = total - 590;
  return '<span class="r-etq">Lo que te cuestan tus publicaciones al mes</span><span class="r-num">' + mxn(total) + '</span>' +
    '<ul><li>' + num(v.horas * 4.3) + ' horas al mes: ' + mxn(tiempo) + '</li>' +
    (v.disenador ? '<li>Diseñador: ' + mxn(v.disenador) + '</li>' : '') +
    '<li>' + (dif > 0 ? 'Con Cartelunes ($590) ahorrarías ' + mxn(dif) + ' al mes.' : 'Cartelunes cuesta $590 al mes; con tus números hoy gastas menos, pero cuenta también el tiempo que recuperas.') + '</li></ul>';
});
