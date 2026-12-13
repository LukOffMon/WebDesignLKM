// Veraspei · demo y calculadora. Todo corre en el navegador, sin servidor.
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

// ---- Demo simulada: no consulta a ningún servidor ----
(() => {
  const CASOS = {
    a: { fecha: '2026-12-12', clave: 'MBAN01002612120000483921', emisor: 'BBVA México', receptor: 'Banorte', cuenta: '999180000000004321', monto: '1250.00' },
    b: { fecha: '2026-12-12', clave: 'BNET01002612129917740266', emisor: 'Santander', receptor: 'Banorte', cuenta: '999180000000004321', monto: '3850.00' },
  };
  const REAL = CASOS.a; // el único pago que "existe" en el CEP simulado
  const campos = ['fecha', 'clave', 'emisor', 'receptor', 'cuenta', 'monto'];
  const res = $('#vs-res'), filas = $('#vs-filas');
  let total = 0, registro = [];
  $$('[data-caso]').forEach((b) => b.addEventListener('click', () => {
    const c = CASOS[b.dataset.caso];
    campos.forEach((k) => { $('#vs-' + k).value = c[k]; });
    res.className = 'vs-res'; res.innerHTML = '<p class="vs-vacio">Caso cargado. Toca «Verificar».</p>';
  }));
  const pintarRegistro = () => {
    filas.innerHTML = registro.length ? registro.map((r) => '<tr><td>' + r.hora + '</td><td>…' + escH(r.clave.slice(-6)) + '</td><td>' + r.monto + '</td><td class="' + (r.ok ? 'vs-ok">✓ Verificado' : 'vs-no">✕ No encontrado') + '</td></tr>').join('') : '<tr><td colspan="4">Sin pagos todavía.</td></tr>';
    $('#vs-total').textContent = '$' + total.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  $('#vs-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = {}; campos.forEach((k) => { d[k] = $('#vs-' + k).value.trim(); });
    if (campos.some((k) => !d[k])) {
      res.className = 'vs-res mal';
      res.innerHTML = '<div><div class="vs-icono" aria-hidden="true">!</div><h3>Faltan datos</h3><p>Llena todos los campos o carga uno de los casos de ejemplo.</p></div>';
      return;
    }
    res.className = 'vs-res cargando';
    res.innerHTML = '<div><div class="vs-spin" aria-hidden="true"></div><p>Consultando el CEP (simulado)…</p></div>';
    setTimeout(() => {
      const monto = Number(d.monto);
      const mismaClave = d.clave.toUpperCase() === REAL.clave;
      const coincide = mismaClave && d.fecha === REAL.fecha && d.emisor === REAL.emisor && d.receptor === REAL.receptor && d.cuenta === REAL.cuenta && Math.abs(monto - Number(REAL.monto)) < 0.005;
      const montoTxt = '$' + monto.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const hora = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
      if (coincide) {
        res.className = 'vs-res ok';
        res.innerHTML = '<div><div class="vs-icono" aria-hidden="true">✓</div><h3>Verde: transferencia encontrada</h3><p>' + montoTxt + ' de ' + escH(d.emisor) + ' a ' + escH(d.receptor) + '. Puedes entregar.</p></div>';
        total += monto;
      } else {
        let porque = 'No hay registro de esa clave de rastreo. No entregues todavía: pide la clave correcta, espera unos minutos y vuelve a verificar.';
        if (mismaClave) porque = 'La clave de rastreo existe, pero otro dato no coincide (monto, fecha, bancos o cuenta). Revisa el comprobante con calma.';
        res.className = 'vs-res mal';
        res.innerHTML = '<div><div class="vs-icono" aria-hidden="true">✕</div><h3>Rojo: no la encontramos</h3><p>' + porque + '</p></div>';
      }
      registro.unshift({ hora, clave: d.clave, monto: montoTxt, ok: coincide });
      registro = registro.slice(0, 8);
      pintarRegistro();
    }, 900);
  });
})();

// ---- Calculadora ----
iniciarCalc((v) => {
  const fraude = v.falsos * v.ticket;
  const horas = v.pagos * 12 * v.min / 60;
  const tiempo = horas * v.hora;
  return '<span class="r-etq">Lo que te cuesta al año revisar a mano</span><span class="r-num">' + mxn(fraude + tiempo) + '</span>' +
    '<ul><li>Comprobantes falsos: ' + mxn(fraude) + '</li>' +
    '<li>' + num(horas) + ' horas revisando tu banca: ' + mxn(tiempo) + '</li>' +
    '<li>Veraspei sobre Clabeo cuesta ' + mxn(149 * 12) + ' al año.</li></ul>';
});
