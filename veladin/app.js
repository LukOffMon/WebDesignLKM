// Veladín · demo y calculadora. Todo corre en el navegador, sin servidor.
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

// ---- Demo: chat simulado de WhatsApp a las 23:40 ----
(() => {
  const chat = $('#vd-chat'), opc = $('#vd-opciones');
  let hora, stats, ocupado = false;
  const MSGS = {
    limpieza: { t: 'Hola, ¿tienen cita para limpieza esta semana?', r: [{ t: '¡Hola! Soy Veladín, el asistente del consultorio. Para limpieza tengo el jueves a las 10:00 o el viernes a las 17:30. ¿Cuál te aparto?' }], sig: ['jueves', 'viernes'] },
    jueves: { t: 'El jueves a las 10 porfa', r: [{ t: 'Listo, te aparté el jueves a las 10:00 en la agenda (Sillaviva). Para confirmar, el apartado de $200 se paga por transferencia a la tarjeta Clabeo del consultorio: te mando el enlace. Te recuerdo un día antes. 🦷' }], cita: true },
    viernes: { t: 'Mejor el viernes', r: [{ t: 'Hecho: viernes a las 17:30 (Sillaviva). El apartado de $200 se paga a la tarjeta Clabeo del consultorio; aquí va el enlace. Te recuerdo un día antes.' }], cita: true },
    urgencia: { t: 'Se me rompió un diente y me duele muchísimo 😣', r: [{ t: '⚠ Marcado como URGENCIA. Ya avisé a la doctora de guardia y te va a escribir en cuanto pueda.', urg: true }, { t: 'Mientras tanto no puedo darte indicaciones médicas. Si tienes sangrado que no para, fiebre alta o hinchazón que te dificulte respirar o tragar, llama al 911.' }], urgencia: true },
    precio: { t: '¿Cuánto cuesta una limpieza?', r: [{ t: 'La limpieza dental cuesta $600 (precio de ejemplo). ¿Quieres que te aparte una cita?' }], sig: ['limpieza'] },
    voz: { t: '🎤 Nota de voz · 0:14', r: [{ t: 'Escuché tu nota de voz: «quería saber si atienden los sábados y si aceptan tarjeta». (Transcripción simulada.)' }, { t: 'Sí: los sábados de 9:00 a 14:00, y aceptamos tarjeta y transferencia. ¿Te aparto un lugar?' }], voz: true },
  };
  const INICIO = ['limpieza', 'urgencia', 'precio', 'voz'];
  const ahora = () => { const h = hora; hora += 1; return '23:' + String(h).padStart(2, '0'); };
  const burbuja = (cls, html) => { const li = document.createElement('li'); li.className = cls; li.innerHTML = html; chat.appendChild(li); chat.scrollTop = chat.scrollHeight; return li; };
  const opciones = (ids) => {
    opc.innerHTML = ids.map((id) => '<button type="button" data-m="' + id + '">' + MSGS[id].t + '</button>').join('') +
      (ids === INICIO ? '' : '<button type="button" data-m="__inicio">Otro paciente escribe…</button>');
  };
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  opc.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-m]'); if (!b || ocupado) return;
    const id = b.dataset.m;
    if (id === '__inicio') { burbuja('sis', 'Nuevo chat'); opciones(INICIO); opc.querySelector('button').focus(); return; }
    const m = MSGS[id]; ocupado = true; $$('button', opc).forEach((x) => { x.disabled = true; });
    const t = ahora();
    burbuja('yo', escH(m.t) + '<time>' + t + '</time>');
    stats.mensajes++;
    if (m.cita) stats.citas++;
    if (m.urgencia) { stats.urgencias++; stats.pend.push('Urgencia de las ' + t + ': diente roto con dolor (ya se avisó a tu guardia).'); }
    if (m.voz) stats.voz++;
    for (const r of m.r) {
      const esc = burbuja('bot vd-escribiendo', 'Veladín está escribiendo…');
      await esperar(700);
      esc.className = 'bot' + (r.urg ? ' urg' : '');
      esc.innerHTML = escH(r.t) + '<time>' + t + ' ✓✓</time>';
      chat.scrollTop = chat.scrollHeight;
    }
    ocupado = false;
    opciones(m.sig || INICIO);
    opc.querySelector('button').focus();
  });
  $('#vd-manana').addEventListener('click', () => {
    const rep = $('#vd-reporte');
    rep.className = 'vd-rep lleno';
    rep.innerHTML = '<h3>☀ Buenos días. Esto pasó anoche</h3><p class="vd-cifras">Anoche: ' + stats.mensajes + (stats.mensajes === 1 ? ' mensaje' : ' mensajes') + ', ' + stats.citas + (stats.citas === 1 ? ' cita' : ' citas') + ', ' + stats.urgencias + (stats.urgencias === 1 ? ' urgencia' : ' urgencias') + '</p>' +
      '<ul>' + (stats.voz ? '<li>' + stats.voz + ' nota(s) de voz entendidas</li>' : '') + (stats.pend.length ? stats.pend.map((p) => '<li>' + escH(p) + '</li>').join('') : '<li>Nada urgente pendiente.</li>') +
      '<li>Contestadas sin ti: ' + stats.mensajes + '</li></ul><p><small>Reporte de la demo, con lo que hiciste en este chat.</small></p>';
    rep.focus();
  });
  const reiniciar = () => {
    hora = 40; stats = { mensajes: 0, citas: 0, urgencias: 0, voz: 0, pend: [] };
    chat.innerHTML = ''; burbuja('sis', 'Hoy · El consultorio cerró a las 20:00');
    opciones(INICIO);
    $('#vd-reporte').className = 'vd-rep'; $('#vd-reporte').innerHTML = '<p>El reporte de la mañana aparece aquí.</p>';
  };
  $('#vd-reiniciar').addEventListener('click', reiniciar);
  reiniciar();
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const perdidas = v.msgs * 4.3 * v.citas / 100 * v.se_van / 100;
  const mes = perdidas * v.valor;
  return '<span class="r-etq">Citas que se te podrían ir al mes</span><span class="r-num">' + mxn(mes) + '</span>' +
    '<ul><li>' + num(perdidas) + ' citas al mes que se van con otro</li><li>Al año: ' + mxn(mes * 12) + '</li>' +
    '<li>Veladín cuesta $990 al mes en básico o $1,990 con IA.</li></ul>';
});
