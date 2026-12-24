// Página pública de una tarjeta personal: ?id=<slug> (publicada) o #<hash> (vista previa).
import { normalizar, prepararPersonal, dibujarCara, contenidoQR, vcard, fotoVcard, nombreCompleto, telMX, urlSitio, redesDe, slugCobro, urlPersonal, FUENTES_P, OP_QR } from '../personales.js';
import { formatearTelefono, limpiar } from '../render.js';
import { decodificarEstado } from '../compartir.js';
import { matrizQR, dibujarQR } from '../qr.js';
import { textoSobre, contraste } from '../plantillas.js';

const $ = (s) => document.querySelector(s);
let estado, vista = false;

function avisar(t) { const el = $('#toast'); el.textContent = t; el.classList.add('visible'); clearTimeout(avisar.t); avisar.t = setTimeout(() => el.classList.remove('visible'), 2400); }

async function cargar() {
  try {
    const id = new URLSearchParams(location.search).get('id');
    if (id) {
      if (!/^[a-z0-9-]{1,60}$/.test(id)) return null;
      const r = await fetch(`data/${id}.json`);
      return r.ok ? normalizar({ ...(await r.json()), slug: id }) : null;
    }
    if (location.hash.length > 10) { vista = true; return normalizar(await decodificarEstado(location.hash)); }
  } catch { /* enlace cortado o sin conexión: cae al mensaje amable */ }
  return null;
}

function boton(texto, href, lleno) {
  const a = document.createElement(href ? 'a' : 'button');
  a.className = `boton${lleno ? ' lleno' : ''}`; a.textContent = texto;
  if (href) { a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } } else a.type = 'button';
  $('#principales').append(a);
  return a;
}
function dato(titulo, texto, href) {
  const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
  dt.textContent = titulo;
  if (href) { const a = document.createElement('a'); a.textContent = texto; a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } dd.append(a); } else dd.textContent = texto;
  div.append(dt, dd); $('#datos').append(div);
}

function pintar() {
  const { datos: d, diseno } = estado, c = diseno.colores, r = document.documentElement.style;
  // Si el acento no se distingue del fondo, el botón principal usa el color del texto
  const acento = contraste(c.acento, c.fondo) >= 1.8 ? c.acento : c.texto;
  r.setProperty('--fondo', c.fondo); r.setProperty('--texto', c.texto); r.setProperty('--acento', acento); r.setProperty('--sobre', textoSobre(acento));
  r.setProperty('--titulo', `"${diseno.fuente}"`); r.setProperty('--peso', FUENTES_P[diseno.fuente]);
  if (['Besley', 'Fraunces', 'Poppins', 'Bricolage Grotesque'].includes(diseno.fuente)) r.setProperty('--letra', `"${diseno.fuente}"`);
  $('meta[name="theme-color"]').content = c.fondo;
  const quien = nombreCompleto(d) || d.empresa || 'Tarjeta personal';
  document.title = [quien, d.empresa].filter((x, i, a) => x && a.indexOf(x) === i).join(' · ');
  $('#nombre').textContent = quien;
  $('#sub').textContent = [d.puesto, d.empresa].filter(Boolean).join(' · ');
  $('#frase').textContent = d.frase;

  const cel = telMX(d.whatsapp), tel = telMX(d.telefono), url = estado.slug && !vista ? urlPersonal(estado.slug) : '';
  boton('Guardar contacto', null, true).onclick = async () => {
    const v = vcard(estado, { foto: await fotoVcard(estado), url });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard;charset=utf-8' })); a.download = `${limpiar(quien)}.vcf`;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    avisar('Abre el archivo para guardar el contacto');
  };
  if (cel) boton('WhatsApp', `https://wa.me/${cel.slice(1)}?text=${encodeURIComponent('Hola, tengo tu tarjeta digital.')}`);
  if (cel || tel) boton('Llamar', `tel:${cel || tel}`);
  const cobro = slugCobro(d.cobro);
  if (cobro) boton('Datos para transferir', new URL(`../t/?id=${cobro}`, location.href).href);

  if (cel) dato('Celular', formatearTelefono(d.whatsapp), `tel:${cel}`);
  if (tel && tel !== cel) dato('Teléfono', formatearTelefono(d.telefono), `tel:${tel}`);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) dato('Correo', d.correo.trim(), `mailto:${encodeURIComponent(d.correo.trim()).replace('%40', '@')}`);
  const sitio = urlSitio(d.sitio); if (sitio) dato('Sitio web', sitio.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), sitio);
  if (d.direccion) dato('Dirección', d.direccion, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.direccion)}`);
  for (const red of redesDe(d)) dato(red.nombre, d[red.id].trim().replace(/\/$/, '').split('/').pop(), red.url);
  if (d.cedula) dato('Cédula', d.cedula);
  const franja = estado.ejemplo ? 'Ejemplo: persona y datos ficticios' : vista ? 'Vista previa: todavía no está publicada' : '';
  $('#franja').textContent = franja; $('#franja').hidden = !franja;
}

async function iniciar() {
  estado = await cargar();
  $('#cargando').hidden = true; $('#pagina').setAttribute('aria-busy', 'false');
  if (!estado) { $('#error').hidden = false; document.title = 'Tarjeta no encontrada · Clabeo'; document.body.dataset.listo = 'error'; return; }
  pintar(); $('#contenido').hidden = false;
  const img = await prepararPersonal(estado), qr = contenidoQR(estado, !vista);
  dibujarCara($('#cFrente'), 'frente', estado, { img, ancho: 1440 }); dibujarCara($('#cReverso'), 'reverso', estado, { qr, ancho: 1440 });
  const t = $('#tarjeta'), voltear = () => t.setAttribute('aria-pressed', String(t.classList.toggle('volteada')));
  t.onclick = voltear; $('#bVoltear').onclick = voltear;
  t.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); voltear(); } };
  const m = qr && matrizQR(qr.texto, false);
  $('#bQr').hidden = !m;
  if (m) dibujarQR($('#cQr').getContext('2d'), 0, 0, 900, m, OP_QR('#111111', '#FFFFFF'));
  const dlg = $('#dQr'); $('#bQr').onclick = () => dlg.showModal(); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
  $('#bCompartir').onclick = async () => {
    try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); avisar('Enlace copiado'); } } catch { /* canceló */ }
  };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});
  document.body.dataset.listo = '1';
}
if (globalThis.qrcode) iniciar(); else window.addEventListener('load', iniciar, { once: true });
