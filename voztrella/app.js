// Voztrella · demo y calculadora. Todo corre en el navegador, sin servidor.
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

// ---- Demo: flujo del cliente ----
(() => {
  const pasos = [$('#vz-p1'), $('#vz-p2'), $('#vz-p3')];
  const guia = $$('.vz-guia li');
  const texto = $('#vz-texto'), estado = $('#vz-estado'), revisar = $('#vz-revisar'), mic = $('#vz-mic');
  const EJEMPLO = 'Muy buenos tacos de pastor y la salsa verde está increíble. Nos atendieron rápido y con mucha amabilidad. Volvemos seguro.';
  const ir = (n) => {
    pasos.forEach((p, i) => { p.hidden = i !== n - 1; });
    guia.forEach((g) => g.toggleAttribute('aria-current', g.dataset.g == n));
    guia.forEach((g) => { if (g.dataset.g == n) g.setAttribute('aria-current', 'step'); });
    $('.vz-tit', pasos[n - 1]).focus();
  };
  const actualizar = () => { revisar.disabled = texto.value.trim().length < 3; };
  texto.addEventListener('input', actualizar);
  $('#vz-tocar').addEventListener('click', () => ir(2));

  let tecleo = null;
  const escribir = (s) => {
    clearInterval(tecleo); texto.value = ''; let i = 0;
    tecleo = setInterval(() => { texto.value = s.slice(0, ++i); actualizar(); if (i >= s.length) clearInterval(tecleo); }, 18);
  };
  $('#vz-ejemplo').addEventListener('click', () => { estado.textContent = 'Texto de ejemplo escrito. Puedes corregirlo.'; escribir(EJEMPLO); });

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, escuchando = false, base = '';
  const parar = () => { escuchando = false; mic.setAttribute('aria-pressed', 'false'); $('#vz-mic-t').textContent = 'Dictar mi reseña'; };
  mic.addEventListener('click', () => {
    if (!SR) { estado.textContent = 'Tu navegador no tiene dictado por voz. Te escribimos un ejemplo.'; escribir(EJEMPLO); return; }
    if (escuchando) { rec && rec.stop(); return; }
    rec = new SR(); rec.lang = 'es-MX'; rec.interimResults = true; rec.continuous = true;
    base = texto.value ? texto.value.trim() + ' ' : '';
    rec.onresult = (e) => {
      let t = '';
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      texto.value = base + t; actualizar();
    };
    rec.onerror = (e) => {
      parar();
      estado.textContent = e.error === 'not-allowed' ? 'No hay permiso para el micrófono. Te escribimos un ejemplo.' : 'No se pudo usar el dictado. Te escribimos un ejemplo.';
      if (!texto.value.trim()) escribir(EJEMPLO);
    };
    rec.onend = () => { if (escuchando) { parar(); estado.textContent = 'Listo. Revisa y corrige tu texto.'; } };
    try { rec.start(); escuchando = true; mic.setAttribute('aria-pressed', 'true'); $('#vz-mic-t').textContent = 'Escuchando… toca para terminar'; estado.textContent = 'Habla ahora.'; }
    catch { parar(); escribir(EJEMPLO); }
  });

  revisar.addEventListener('click', () => {
    if (escuchando && rec) rec.stop();
    $('#vz-final').textContent = texto.value.trim();
    $('#vz-resultado').textContent = '';
    ir(3);
  });
  $('#vz-publicar').addEventListener('click', () => {
    $('#vz-resultado').textContent = 'En la demo no se publica nada. En Voztrella real se copia tu texto y se abre la ficha de Google del negocio para que lo pegues y lo publiques con tu cuenta.';
  });
  $('#vz-dueno').addEventListener('click', () => {
    $('#vz-resultado').textContent = 'En Voztrella real se abre un mensaje privado para el dueño. Es un canal aparte: no reemplaza ni esconde el botón de Google.';
  });
  $('#vz-editar').addEventListener('click', () => ir(2));
  $('#vz-reiniciar').addEventListener('click', () => { texto.value = ''; estado.textContent = ''; actualizar(); ir(1); });
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const perdidos = v.vistas * v.pct / 100;
  const mes = perdidos * v.ticket;
  const paga = Math.max(1, Math.ceil(190 / v.ticket));
  return '<span class="r-etq">Ventas que se te podrían ir al mes</span><span class="r-num">' + mxn(mes) + '</span>' +
    '<ul><li>' + num(perdidos) + ' clientes al mes que eligen a otro negocio</li>' +
    '<li>Al año: ' + mxn(mes * 12) + '</li>' +
    '<li>La mensualidad de Voztrella ($190) se cubre con ' + paga + (paga === 1 ? ' cliente' : ' clientes') + ' al mes.</li></ul>';
});
