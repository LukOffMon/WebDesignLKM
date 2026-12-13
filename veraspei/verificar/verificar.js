// Veraspei · verificador asistido. Valida lo que se puede validar en el teléfono y guía la consulta del CEP.
// No consulta a Banxico por su cuenta: el CEP no permite consultas desde otra página.
import { BANCOS, OTROS_BANCOS, validarCLABE, bancoDeCLABE, soloDigitos, formatearCLABE } from './bancos.js';

const $ = (id) => document.getElementById(id);
const CLAVE_CFG = 'veraspei-cuenta', CLAVE_REG = 'veraspei-registro';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };
const pesos = (n) => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const diaLocal = (d) => { d = new Date(d); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const hoyISO = () => diaLocal(new Date());

$('emisor').innerHTML = '<option value="">Elige el banco</option>' +
  BANCOS.map((b) => `<option>${b.nombre}</option>`).join('') + OTROS_BANCOS.map((b) => `<option>${b}</option>`).join('');
$('fecha').value = hoyISO();
$('fecha').max = hoyISO();

const cfg = leer(CLAVE_CFG, {});
$('mi-clabe').value = cfg.clabe ? formatearCLABE(cfg.clabe) : '';
$('mi-nombre').value = cfg.nombre || '';

function cuenta() {
  const d = soloDigitos($('mi-clabe').value), msg = $('mi-clabe-msg');
  if (!d) { msg.textContent = 'Escríbela para revisar que el pago llegó a tu cuenta.'; msg.className = 'v-msg'; return null; }
  if (!validarCLABE(d)) { msg.textContent = d.length < 18 ? `Faltan ${18 - d.length} dígitos.` : 'Esta CLABE no es válida: revisa los dígitos.'; msg.className = 'v-msg v-mal'; return null; }
  const banco = bancoDeCLABE(d);
  msg.textContent = '✓ CLABE válida' + (banco ? ` · ${banco}` : '');
  msg.className = 'v-msg v-ok';
  guardar(CLAVE_CFG, { clabe: d, nombre: $('mi-nombre').value.trim() });
  return { clabe: d, banco };
}

function pago() {
  return {
    monto: Number(String($('monto').value).replace(/[^\d.]/g, '')) || 0,
    fecha: $('fecha').value,
    rastreo: $('rastreo').value.trim().toUpperCase(),
    emisor: $('emisor').value,
  };
}

function revisar() {
  const c = cuenta(), p = pago(), a = [];
  if (!c) a.push(['mal', 'Escribe tu CLABE válida arriba.']);
  if (!(p.monto > 0)) a.push(['mal', 'Falta el monto.']);
  if (!p.rastreo) a.push(['mal', 'Falta la clave de rastreo.']);
  else if (!/^[A-Z0-9]{6,30}$/.test(p.rastreo)) a.push(['mal', 'La clave de rastreo solo lleva letras y números (sin espacios ni guiones): revisa que esté completa.']);
  if (!p.emisor) a.push(['mal', 'Elige el banco desde el que te pagaron.']);
  if (p.fecha && p.fecha > hoyISO()) a.push(['mal', 'La fecha está en el futuro: el comprobante no es de hoy.']);
  if (p.fecha && p.fecha < hoyISO()) a.push(['mal', 'El comprobante no es de hoy. Pregunta por qué antes de entregar.']);
  const marcadas = ['c1', 'c2', 'c3', 'c4'].filter((id) => $(id).checked).length;
  if (marcadas < 4) a.push(['mal', `Te faltan ${4 - marcadas} puntos por revisar en el comprobante.`]);
  if (!a.length) a.push(['ok', 'Los datos se ven completos. Ahora confírmalo en el CEP: un comprobante se puede editar, el CEP no.']);
  $('alertas').innerHTML = a.map(([t, m]) => `<p class="a-${t}">${m}</p>`).join('');
  $('receptor').textContent = c?.banco || 'tu banco';
  $('datos').textContent = [
    `Fecha: ${p.fecha ? p.fecha.split('-').reverse().join('/') : '—'}`,
    `Criterio: Clave de rastreo`,
    `Clave de rastreo: ${p.rastreo || '—'}`,
    `Banco emisor: ${p.emisor || '—'}`,
    `Banco receptor: ${c?.banco || '—'}`,
    `Cuenta beneficiaria: ${c?.clabe || '—'}`,
    `Monto: ${p.monto ? p.monto.toFixed(2) : '—'}`,
  ].join('\n');
  return { ok: a.length === 1 && a[0][0] === 'ok', c, p };
}

document.querySelector('main').addEventListener('input', revisar);
document.querySelector('main').addEventListener('change', revisar);

$('copiar').addEventListener('click', () => {
  revisar();
  const t = $('datos').textContent;
  const fin = (m) => { $('estado').textContent = m; };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(() => fin('Datos copiados. Ábrelos junto al CEP.'), () => fin('Copia los datos a mano.'));
  else fin('Copia los datos a mano.');
});

function registrar(resultado) {
  const { c, p } = revisar();
  if (!p.monto || !p.rastreo) { $('estado').textContent = 'Primero llena el monto y la clave de rastreo.'; return; }
  const reg = leer(CLAVE_REG, []);
  reg.unshift({ hora: new Date().toISOString(), rastreo: p.rastreo, monto: p.monto, emisor: p.emisor, receptor: c?.banco || '', resultado });
  guardar(CLAVE_REG, reg.slice(0, 500));
  $('estado').textContent = resultado === 'si'
    ? `✓ Registrado: ${pesos(p.monto)} verificado. Puedes entregar.`
    : 'Registrado como no encontrado. No entregues. Si el pago es de hace menos de 10 minutos, vuelve a consultar en un rato.';
  if (resultado === 'si') { ['monto', 'rastreo'].forEach((id) => { $(id).value = ''; }); ['c1', 'c2', 'c3', 'c4'].forEach((id) => { $(id).checked = false; }); revisar(); }
  pintar();
}
$('si').addEventListener('click', () => registrar('si'));
$('no').addEventListener('click', () => registrar('no'));

function pintar() {
  const reg = leer(CLAVE_REG, []);
  const hoy = reg.filter((r) => diaLocal(r.hora) === hoyISO());
  $('filas').innerHTML = reg.length ? reg.slice(0, 50).map((r) => `<tr><td>${new Date(r.hora).toLocaleString('es-MX', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td><td>${r.rastreo}</td><td>${pesos(r.monto)}</td><td class="r-${r.resultado}">${r.resultado === 'si' ? 'Verificado' : 'No encontrado'}</td></tr>`).join('')
    : '<tr><td colspan="4">Sin pagos revisados todavía.</td></tr>';
  const tot = hoy.filter((r) => r.resultado === 'si').reduce((s, r) => s + r.monto, 0);
  $('total').textContent = `Hoy: ${hoy.filter((r) => r.resultado === 'si').length} verificados por ${pesos(tot)} · ${hoy.filter((r) => r.resultado === 'no').length} no encontrados.`;
}

$('csv').addEventListener('click', () => {
  const reg = leer(CLAVE_REG, []);
  const filas = [['fecha_hora', 'clave_rastreo', 'monto', 'banco_emisor', 'banco_receptor', 'resultado']].concat(reg.map((r) => [r.hora, r.rastreo, r.monto.toFixed(2), r.emisor, r.receptor, r.resultado === 'si' ? 'verificado' : 'no_encontrado']));
  const csv = filas.map((f) => f.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = `veraspei-corte-${hoyISO()}.csv`; document.body.appendChild(a); a.click(); a.remove();
});
$('borrar').addEventListener('click', () => {
  if (confirm('¿Borrar todo el registro de este dispositivo? Descarga el CSV antes si lo necesitas.')) { guardar(CLAVE_REG, []); pintar(); }
});

revisar();
pintar();
