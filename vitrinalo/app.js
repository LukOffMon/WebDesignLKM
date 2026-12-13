// Vitrinalo · demo y calculadora. Todo corre en el navegador, sin servidor.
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

// ---- Demo: catálogo ficticio ----
(() => {
  const P = [
    { id: 1, n: 'Nébula X1', p: 4299, c: '#0F62FE', s: '128 GB · 6.5" · doble cámara', hay: true },
    { id: 2, n: 'Nébula X1 Pro', p: 6499, c: '#6C4CF5', s: '256 GB · 6.7" · triple cámara', hay: true },
    { id: 3, n: 'Orbe 9', p: 7990, c: '#FF8A3D', s: '256 GB · 6.6" · carga rápida', hay: false },
    { id: 4, n: 'Orbe 9 Lite', p: 3499, c: '#00A3A3', s: '64 GB · 6.4" · batería grande', hay: true },
    { id: 5, n: 'Kappa Fold', p: 14500, c: '#0B1B33', s: '512 GB · plegable · 5G', hay: false },
    { id: 6, n: 'Kappa M', p: 9800, c: '#E0457B', s: '256 GB · 6.7" · 5G', hay: true },
  ];
  const avisos = new Set(), cmp = new Set();
  const lista = $('#vt-lista'), pres = $('#vt-pres');
  const dibujo = (c) => '<svg viewBox="0 0 220 120" width="220" height="120" aria-hidden="true"><rect width="220" height="120" fill="#F3F7FF"/><rect x="80" y="10" width="60" height="100" rx="10" fill="' + c + '"/><rect x="86" y="18" width="48" height="80" rx="5" fill="#fff" opacity=".85"/><circle cx="110" cy="104" r="3" fill="#fff"/></svg>';
  const pintar = () => {
    const tope = Number(pres.value);
    $('#vt-pres-o').textContent = mxn(tope);
    const vis = P.filter((x) => x.p <= tope).sort((a, b) => b.p - a.p);
    $('#vt-cuenta').textContent = vis.length + (vis.length === 1 ? ' producto' : ' productos') + ' dentro de tu presupuesto';
    lista.innerHTML = vis.map((x) => '<li><article class="vt-prod">' + dibujo(x.c) +
      '<span class="vt-estado' + (x.hay ? '' : ' agotado') + '">' + (x.hay ? 'Disponible' : 'Agotado') + '</span>' +
      '<h3>' + x.n + '</h3><p class="vt-precio">' + mxn(x.p) + '</p><p class="vt-specs">' + x.s + '</p>' +
      '<div class="vt-acc">' + (x.hay
        ? '<button type="button" class="boton" data-apartar="' + x.id + '">Apartar por WhatsApp</button>'
        : '<button type="button" class="boton boton-claro" data-avisar="' + x.id + '" aria-pressed="' + avisos.has(x.id) + '">' + (avisos.has(x.id) ? 'Te avisaremos ✓' : 'Avísame cuando llegue') + '</button>') +
      '<label class="vt-cmp"><input type="checkbox" data-cmp="' + x.id + '"' + (cmp.has(x.id) ? ' checked' : '') + '> Comparar</label></div></article></li>').join('') ||
      '<li>Nada dentro de ese presupuesto. Sube un poco la barra.</li>';
  };
  const comparar = () => {
    const sel = P.filter((x) => cmp.has(x.id));
    $('#vt-comparar').innerHTML = sel.length < 2 ? (sel.length ? '<p>Elige otro producto para comparar.</p>' : '') :
      '<table><caption class="oculto">Comparación</caption><thead><tr><th scope="col">Modelo</th><th scope="col">Precio</th><th scope="col">Características</th><th scope="col">Estado</th></tr></thead><tbody>' +
      sel.map((x) => '<tr><th scope="row">' + x.n + '</th><td>' + mxn(x.p) + '</td><td>' + x.s + '</td><td>' + (x.hay ? 'Disponible' : 'Agotado') + '</td></tr>').join('') + '</tbody></table>';
  };
  pres.addEventListener('input', pintar);
  lista.addEventListener('click', (e) => {
    const a = e.target.closest('[data-apartar]'), v = e.target.closest('[data-avisar]');
    if (a) {
      const x = P.find((p) => p.id == a.dataset.apartar);
      const anticipo = Math.round(x.p * 0.1 / 50) * 50;
      $('#vt-msg').innerHTML = '<p><b>Mensaje que se enviaría al WhatsApp de la tienda:</b></p><div class="vt-burbuja">Hola, quiero apartar el <b>' + x.n + '</b> de ' + mxn(x.p) + '. Ya transferí el anticipo de ' + mxn(anticipo) + ' (verificado con Veraspei ✓).</div><p class="vt-specs">En la demo no se abre WhatsApp. En tu catálogo, este botón abre el chat de tu negocio con el mensaje listo.</p>';
    }
    if (v) {
      const id = Number(v.dataset.avisar);
      avisos.has(id) ? avisos.delete(id) : avisos.add(id);
      pintar();
      const x = P.find((p) => p.id === id);
      $('#vt-msg').innerHTML = avisos.has(id) ? '<p>Listo: cuando vuelva a haber <b>' + x.n + '</b>, en la versión real te llega un WhatsApp. (Demo: no guardamos nada.)</p>' : '<p>Quitaste el aviso de ' + x.n + '.</p>';
      const b = $('[data-avisar="' + id + '"]'); if (b) b.focus();
    }
  });
  lista.addEventListener('change', (e) => {
    const c = e.target.closest('[data-cmp]'); if (!c) return;
    const id = Number(c.dataset.cmp);
    if (c.checked) { if (cmp.size >= 3) { c.checked = false; $('#vt-comparar').innerHTML = '<p>Puedes comparar hasta 3 productos.</p>'; return; } cmp.add(id); } else cmp.delete(id);
    comparar();
  });
  pintar();
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const ventas = v.msgs * 30 * v.pct / 100;
  const mes = ventas * v.ganancia;
  return '<span class="r-etq">Ganancia que se te podría ir al mes</span><span class="r-num">' + mxn(mes) + '</span>' +
    '<ul><li>' + num(ventas) + ' ventas al mes que no se cierran</li><li>Al año: ' + mxn(mes * 12) + '</li>' +
    '<li>La mensualidad de Vitrinalo es de $290 ($490 en lotes de autos).</li></ul>';
});
