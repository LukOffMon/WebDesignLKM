// Cuadrín · demo y calculadora. Todo corre en el navegador, sin servidor.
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

// ---- Demo: cuadra de ejemplo ----
(() => {
  const META = 4;
  const N = [
    { id: 'pan', n: 'Panadería La Espiga', ico: '🥖', t: '#E4572E', al: 'cafe', ben: 'Café americano de bienvenida' },
    { id: 'cafe', n: 'Café Esquina', ico: '☕', t: '#2F6F4E', al: 'flor', ben: '10 % en tu primer ramo' },
    { id: 'flor', n: 'Florería Azahar', ico: '💐', t: '#B23A6B', al: 'pan', ben: 'Concha de bienvenida' },
    { id: 'est', n: 'Estética Lupita', ico: '✂️', t: '#2B4C7E', al: 'lav', ben: 'Planchado de 1 prenda gratis' },
    { id: 'lav', n: 'Lavandería Burbuja', ico: '🫧', t: '#1F7A8C', al: 'pap', ben: 'Impresión a color de bienvenida' },
    { id: 'pap', n: 'Papelería El Lápiz', ico: '✏️', t: '#8A5A00', al: 'est', ben: 'Lavado de cabello de bienvenida' },
  ];
  const nom = (id) => N.find((x) => x.id === id).n;
  let sellos, beneficios, envios, visitados;
  const pintarMapa = () => {
    const html = (x) => '<button type="button" class="cq-neg' + (sellos[x.id] >= META ? ' lleno' : '') + '" data-id="' + x.id + '" style="--t:' + x.t + '" aria-label="Sellar visita en ' + x.n + ', ' + sellos[x.id] + ' de ' + META + ' sellos">' +
      '<span class="cq-toldo" aria-hidden="true"></span><span class="cq-ico" aria-hidden="true">' + x.ico + '</span><span class="cq-nombre">' + x.n + '</span>' +
      '<span class="cq-puntos" aria-hidden="true">' + Array.from({ length: META }, (_, i) => '<i' + (i < sellos[x.id] ? ' class="on"' : '') + '></i>').join('') + '</span></button>';
    $('#cq-norte').innerHTML = N.slice(0, 3).map(html).join('');
    $('#cq-sur').innerHTML = N.slice(3).map(html).join('');
  };
  const pintarPanel = () => {
    const v = visitados.size;
    $('#cq-reto i').style.width = Math.min(100, v / 4 * 100) + '%';
    $('#cq-reto').setAttribute('aria-valuenow', Math.min(4, v));
    $('#cq-reto-t').textContent = v >= 4 ? '¡Reto cumplido! Entras al premio del mes de la cuadra.' : v + ' de 4 negocios distintos';
    $('#cq-beneficios').innerHTML = beneficios.length ? beneficios.map((b, i) => '<li><b>' + b.ben + '</b> en ' + nom(b.en) + ' (por llenar en ' + nom(b.de) + ')' +
      (b.canjeado ? ' · <span>Canjeado ✓</span>' : '<br><button type="button" class="boton boton-chico" data-canjear="' + i + '">Canjear en ' + nom(b.en) + '</button>') + '</li>').join('') : '<li>Todavía ninguno.</li>';
    const pares = Object.entries(envios);
    $('#cq-envios').innerHTML = pares.length ? pares.map(([k, n]) => { const [de, a] = k.split('>'); return '<li>' + nom(de) + ' → ' + nom(a) + ': <b>' + n + (n === 1 ? ' cliente' : ' clientes') + '</b></li>'; }).join('') : '<li>Aún no hay envíos entre vecinos.</li>';
  };
  const avisar = (t) => { $('#cq-aviso').textContent = t; };
  $('.cq-mapa').addEventListener('click', (e) => {
    const b = e.target.closest('[data-id]'); if (!b) return;
    const x = N.find((n) => n.id === b.dataset.id);
    visitados.add(x.id);
    if (sellos[x.id] >= META) { sellos[x.id] = 0; }
    sellos[x.id]++;
    if (sellos[x.id] === META) {
      beneficios.push({ de: x.id, en: x.al, ben: x.ben });
      avisar('¡Llenaste tu tarjeta en ' + x.n + '! Se desbloqueó: ' + x.ben + ' en ' + nom(x.al) + ', el negocio de al lado.');
    } else avisar('Sello ' + sellos[x.id] + ' de ' + META + ' en ' + x.n + '.');
    pintarMapa(); pintarPanel();
    const nb = $('[data-id="' + x.id + '"]'); if (nb) nb.focus();
  });
  $('#cq-beneficios').addEventListener('click', (e) => {
    const b = e.target.closest('[data-canjear]'); if (!b) return;
    const ben = beneficios[Number(b.dataset.canjear)];
    ben.canjeado = true;
    const k = ben.de + '>' + ben.en; envios[k] = (envios[k] || 0) + 1;
    visitados.add(ben.en);
    avisar('Canjeado en ' + nom(ben.en) + '. El panel cuenta un cliente enviado por ' + nom(ben.de) + '.');
    pintarPanel();
    $('#cq-envios').scrollIntoView({ block: 'nearest' });
  });
  const reiniciar = () => { sellos = Object.fromEntries(N.map((x) => [x.id, 0])); beneficios = []; envios = {}; visitados = new Set(); avisar(''); pintarMapa(); pintarPanel(); };
  $('#cq-reiniciar').addEventListener('click', reiniciar);
  reiniciar();
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const primera = v.nuevos * v.ticket;
  const anio = v.nuevos * 12 * (v.quedan / 10) * v.ticket * v.visitas;
  return '<span class="r-etq">Lo que dejas pasar al año</span><span class="r-num">' + mxn(anio) + '</span>' +
    '<ul><li>Primeras visitas: ' + mxn(primera) + ' al mes</li>' +
    '<li>' + num(v.nuevos * 12 * v.quedan / 10) + ' clientes nuevos al año que se quedan</li>' +
    '<li>Cuadrín cuesta $190 al mes (' + mxn(190 * 12) + ' al año) más tu parte del alta de la cuadra.</li></ul>';
});
