// Alumbria · demo y calculadora. Todo corre en el navegador, sin servidor.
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

// ---- Demo: reporte de EJEMPLO (no consulta ninguna IA) ----
(() => {
  const IAS = ['ChatGPT', 'Gemini', 'Claude', 'Perplexity'];
  const FALSOS = ['dice que cierras a las 6 p.m.', 'da un teléfono que ya no es tuyo', 'te ubica en otra colonia', 'dice que no tienes estacionamiento', 'dice que cierras los domingos', 'menciona precios de hace dos años'];
  const semilla = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
  $('#al-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = $('#al-nombre').value.trim() || 'Tu negocio';
    const giro = $('#al-giro').value;
    const r = semilla(nombre.toLowerCase() + giro);
    const pregunta = '«¿Cuál es la mejor ' + giro + ' en Aguascalientes?»';
    let aparece = 0; const falsos = [];
    const filas = IAS.map((ia) => {
      const x = r();
      if (x < 0.35) return '<tr><td>' + ia + '</td><td class="al-no">No apareces</td><td>Menciona a otros 3 negocios de tu giro</td></tr>';
      aparece++;
      const lugar = 1 + Math.floor(r() * 5);
      if (x < 0.7) { const f = FALSOS[Math.floor(r() * FALSOS.length)]; falsos.push(ia + ' ' + f); return '<tr><td>' + ia + '</td><td class="al-falso">Lugar ' + lugar + ' · con dato falso</td><td>' + f.charAt(0).toUpperCase() + f.slice(1) + '</td></tr>'; }
      return '<tr><td>' + ia + '</td><td class="al-si">Lugar ' + lugar + '</td><td>Datos correctos</td></tr>';
    }).join('');
    const mes = new Date().toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
    const rep = $('#al-reporte');
    rep.className = 'al-reporte lleno';
    rep.innerHTML = '<span class="al-marca" aria-hidden="true">EJEMPLO</span>' +
      '<p class="al-rep-t">Reporte Alumbria · ' + escH(nombre) + '</p>' +
      '<p class="al-rep-s">EJEMPLO · ' + escH(giro) + ' · Aguascalientes · ' + mes + '</p>' +
      '<div class="al-score"><b>' + aparece + ' de 4</b><span>IA te mencionan (ejemplo)</span></div>' +
      '<p>Pregunta: ' + escH(pregunta) + '</p>' +
      '<div class="al-tabla"><table><caption class="oculto">Resultados de ejemplo por IA</caption><thead><tr><th scope="col">IA</th><th scope="col">Resultado</th><th scope="col">Detalle</th></tr></thead><tbody>' + filas + '</tbody></table></div>' +
      '<h4>Datos falsos detectados (ejemplo)</h4><ul>' + (falsos.length ? falsos.map((f) => '<li>' + escH(f) + '</li>').join('') : '<li>Ninguno en este ejemplo.</li>') + '</ul>' +
      '<h4>Qué corregiríamos</h4><ul><li>Datos estructurados de schema.org (LocalBusiness) con horario, dirección y teléfono</li><li>Archivo llms.txt con tus datos verificados</li><li>Perfil de Google completo: horario, fotos, servicios y atributos</li><li>Mismo nombre, dirección y teléfono en redes y directorios</li></ul>' +
      '<p class="al-rep-s">Reporte de EJEMPLO generado al azar en tu navegador. No se consultó ninguna IA.</p>';
    rep.focus();
  });
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const perdidos = v.gente * v.pct / 100;
  const mes = perdidos * v.ticket;
  return '<span class="r-etq">Ventas que se podrían ir al mes</span><span class="r-num">' + mxn(mes) + '</span>' +
    '<ul><li>' + num(perdidos) + ' clientes posibles al mes que eligen a otro</li><li>Al año: ' + mxn(mes * 12) + '</li>' +
    '<li>Alumbria: $1,500 una vez + $390 al mes (' + mxn(1500 + 390 * 12) + ' el primer año).</li></ul>';
});
