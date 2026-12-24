// Sitio de venta: hero, galería de ejemplos, paquetes, WhatsApp y PWA.
import { CONFIG, enlaceWhatsApp } from './config.js';
import { EJEMPLOS } from './ejemplos.js';
import { dibujarTarjeta, prepararRecursos, formatearTelefono } from './render.js';
import { plantillaPorId, temaPorId } from './plantillas.js';
import { urlPublica } from './compartir.js';
import { EJEMPLOS_P, prepararPersonal, dibujarCara, contenidoQR } from './personales.js';
import { iniciarEditor, cargarEjemplo, pintarBotonPedido } from './editor.js';

const $ = (s) => document.querySelector(s);

async function pintarEjemplo(canvas, ej, w, h) {
  await prepararRecursos(ej);
  dibujarTarjeta(canvas, ej, { formato: 'horizontal', w, h, urlQR: urlPublica(ej.slug) });
}

function pintarGaleria() {
  const cont = $('#galeria');
  for (const ej of EJEMPLOS) {
    const nombre = ej.datos.negocio || ej.datos.titular;
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<canvas width="800" height="500" aria-hidden="true"></canvas><span></span><small></small>';
    b.querySelector('span').textContent = nombre;
    b.querySelector('small').textContent = `${plantillaPorId(ej.diseno.plantilla).nombre} · ${temaPorId(ej.diseno.tema).nombre}`;
    b.setAttribute('aria-label', `Editar el ejemplo ${nombre}`);
    b.onclick = () => cargarEjemplo(ej);
    cont.append(b);
    pintarEjemplo(b.querySelector('canvas'), ej, 800, 500);
  }
}

function pintarPaquetes() {
  $('#lista-paquetes').innerHTML = CONFIG.paquetes.map((p) => `
    <article class="paquete${p.destacado ? ' destacado' : ''}">
      ${p.destacado ? '<span class="etiqueta">El más pedido</span>' : ''}
      <h3>${p.nombre}</h3>
      <p class="precio">${p.precio != null ? `$${p.precio.toLocaleString('es-MX')}` : 'Cotiza por WhatsApp'}</p>
      <ul>${p.incluye.map((i) => `<li>${i}</li>`).join('')}</ul>
    </article>`).join('');
  const materiales = CONFIG.placas.map((p) => p.nombre.toLowerCase());
  const lista = materiales.length > 1 ? `${materiales.slice(0, -1).join(', ')} o ${materiales.at(-1)}` : materiales[0];
  const tamanos = [...new Set(CONFIG.placas.flatMap((p) => p.tamanos))].join(' y ');
  $('#placas-texto').textContent = `Impresa en ${lista} para tu caja, tu mostrador o tu puesto. Tamaños: ${tamanos}.`;
}

function pintarWhatsApp() {
  const principal = $('#btn-whatsapp');
  pintarBotonPedido(principal);
  // el mensaje resume la tarjeta actual: se rehace justo antes de usarlo
  principal.addEventListener('pointerenter', () => pintarBotonPedido(principal));
  principal.addEventListener('focus', () => pintarBotonPedido(principal));
  $('#wa-nota').textContent = CONFIG.whatsapp
    ? `WhatsApp ${formatearTelefono(CONFIG.whatsapp)}${CONFIG.distribuidor ? ` · ${CONFIG.distribuidor}` : ''}`
    : 'El número de WhatsApp está por confirmar.';
  const placa = document.querySelector('[data-wa="placa"]');
  const url = enlaceWhatsApp(`Hola, quiero una placa de transferencia de ${CONFIG.marca} para mi negocio.`);
  if (url) { placa.href = url; placa.target = '_blank'; placa.rel = 'noopener'; }
}

async function pintarHermanas() {
  const [a, b] = [EJEMPLOS_P[3], EJEMPLOS_P[2]];
  dibujarCara($('#hermana-1'), 'frente', a, { img: await prepararPersonal(a), ancho: 1000 });
  await prepararPersonal(b);
  dibujarCara($('#hermana-2'), 'reverso', b, { qr: contenidoQR(b, true), ancho: 1000 });
}

function registrarSW() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

function arrancar() {
  iniciarEditor();
  pintarEjemplo($('#hero-canvas'), EJEMPLOS[0], 800, 500);
  pintarGaleria();
  pintarHermanas();
  pintarPaquetes();
  pintarWhatsApp();
  registrarSW();
  document.body.dataset.listo = '1';
}

// qrcode-generator y jsQR se cargan con defer, antes que este módulo.
if (globalThis.qrcode && globalThis.jsQR) arrancar();
else window.addEventListener('load', arrancar, { once: true });
