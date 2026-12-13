// Sillaviva · demo y calculadora. Todo corre en el navegador, sin servidor.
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

// ---- Demo: agenda con lista de espera (simulada) ----
(() => {
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const HORAS = ['10:00', '12:00', '16:00', '18:00'];
  const INICIAL = {
    'Lunes|10:00': 'Diego · Corte', 'Lunes|16:00': 'Raúl · Barba', 'Martes|12:00': 'Iván · Fade', 'Martes|18:00': 'Toño · Corte + barba',
    'Miércoles|10:00': 'Memo · Corte', 'Miércoles|16:00': 'Sebas · Fade', 'Jueves|12:00': 'Paco · Corte', 'Jueves|18:00': 'Beto · Fade',
    'Viernes|16:00': 'Erick · Corte + barba', 'Viernes|18:00': 'Javi · Fade', 'Sábado|10:00': 'Rodrigo · Corte', 'Sábado|12:00': 'Hugo · Barba',
  };
  const ESPERA0 = [
    { n: 'Ana', quiere: 'Solo sábados', ok: (d) => d === 'Sábado' },
    { n: 'Luis', quiere: 'Cualquier día por la tarde', ok: (d, h) => h >= '16:00' },
    { n: 'Sofía', quiere: 'Cualquier día y hora', ok: () => true },
    { n: 'Carlos', quiere: 'Mañanas entre semana', ok: (d, h) => h < '16:00' && d !== 'Sábado' },
  ];
  let citas, espera, ocupado = false;
  const agenda = $('#sv-agenda'), log = $('#sv-log');
  const decir = (t) => { const li = document.createElement('li'); li.textContent = t; log.appendChild(li); log.scrollTop = log.scrollHeight; };
  const pintarEspera = (ofrecido) => {
    $('#sv-espera').innerHTML = espera.length ? espera.map((p) => '<li' + (p === ofrecido ? ' class="ofrecido"' : '') + '>' + p.n + '<small>' + p.quiere + '</small></li>').join('') : '<li>Lista vacía</li>';
  };
  const pintar = (marcas = {}) => {
    agenda.innerHTML = DIAS.map((d) => '<section class="sv-dia"><h3>' + d + '</h3><ul>' + HORAS.map((h) => {
      const k = d + '|' + h, c = citas[k], m = marcas[k] || '';
      if (c && !ocupado) return '<li><button type="button" class="sv-slot ' + m + '" data-k="' + k + '" aria-label="Cancelar la cita de ' + c.split(' · ')[0] + ', ' + d + ' ' + h + '"><b>' + h + '</b>' + c + '</button></li>';
      if (c) return '<li><span class="sv-slot ' + m + '"><b>' + h + '</b>' + c + '</span></li>';
      return '<li><span class="sv-slot libre ' + m + '"><b>' + h + '</b>' + (m === 'ofreciendo' ? 'Ofreciendo…' : 'Libre') + '</span></li>';
    }).join('') + '</ul></section>').join('');
  };
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  agenda.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-k]'); if (!b || ocupado) return;
    const k = b.dataset.k, [d, h] = k.split('|'), quien = citas[k].split(' · ')[0], servicio = citas[k].split(' · ')[1];
    ocupado = true; delete citas[k];
    log.innerHTML = ''; decir(quien + ' canceló su cita del ' + d.toLowerCase() + ' a las ' + h + '.');
    pintar({ [k]: 'ofreciendo' });
    for (const p of [...espera]) {
      if (!p.ok(d, h)) { decir(p.n + ' no busca ese horario; se salta.'); continue; }
      pintarEspera(p);
      decir('WhatsApp a ' + p.n + ': «Se liberó el ' + d.toLowerCase() + ' a las ' + h + '. ¿Lo quieres?»');
      await esperar(1100);
      citas[k] = p.n + ' · ' + servicio;
      espera = espera.filter((x) => x !== p);
      decir(p.n + ' aceptó y apartó. La silla vuelve a estar ocupada.');
      ocupado = false; pintar({ [k]: 'nueva' }); pintarEspera();
      const btn = $('[data-k="' + k + '"]'); if (btn) btn.focus();
      return;
    }
    decir('Nadie en la lista busca ese horario: queda libre para reservar en línea.');
    ocupado = false; pintar(); pintarEspera();
  });
  const reiniciar = () => { citas = { ...INICIAL }; espera = [...ESPERA0]; ocupado = false; log.innerHTML = '<li>Toca una cita para cancelarla.</li>'; pintar(); pintarEspera(); };
  $('#sv-reiniciar').addEventListener('click', reiniciar);
  reiniciar();
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const faltas = v.citas * 4.3 * v.pct / 100;
  const mes = faltas * v.precio;
  const paga = Math.max(1, Math.ceil(290 / v.precio));
  return '<span class="r-etq">Lo que se te va al mes en sillas vacías</span><span class="r-num">' + mxn(mes) + '</span>' +
    '<ul><li>' + num(faltas) + ' citas al mes que no llegan</li><li>Al año: ' + mxn(mes * 12) + '</li>' +
    '<li>Sillaviva ($290) se paga con ' + paga + (paga === 1 ? ' cita recuperada' : ' citas recuperadas') + ' al mes.</li></ul>';
});
