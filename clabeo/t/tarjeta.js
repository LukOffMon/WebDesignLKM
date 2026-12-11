// Página pública de una tarjeta: ?id=<slug> (publicada) o #<hash> (vista previa).
import { estadoInicial, textoSobre, contraste, mezclar } from '../plantillas.js';
import { formatearCLABE, formatearTarjeta, formatearCuenta, soloDigitos } from '../bancos.js';
import { dibujarTarjeta, prepararRecursos, exportarPNG, nombreArchivo, formatearTelefono } from '../render.js';
import { decodificarEstado, urlPublica } from '../compartir.js';

const $ = (s) => document.querySelector(s);
const SLUG_VALIDO = /^[a-z0-9-]{3,64}$/;

let estado;
let cuenta = 0;
let urlQR = null;

function avisar(texto) {
  const t = $('#toast');
  t.textContent = texto;
  t.classList.add('visible');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => t.classList.remove('visible'), 2000);
}

async function copiar(texto, boton) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  navigator.vibrate?.(30);
  avisar('¡Copiado!');
  if (boton) {
    const original = boton.textContent;
    boton.classList.add('copiado');
    boton.textContent = '¡Copiado!';
    setTimeout(() => { boton.classList.remove('copiado'); boton.textContent = original; }, 1500);
  }
}

function completar(e) {
  const base = estadoInicial();
  return {
    ...base, ...e,
    datos: { ...base.datos, ...e.datos },
    diseno: { ...base.diseno, ...e.diseno, mostrar: { ...base.diseno.mostrar, ...e.diseno?.mostrar } },
    qr: { ...base.qr, ...e.qr },
    cuentas: (e.cuentas || []).filter((k) => k.banco || k.clabe || k.tarjeta || k.cuenta || k.celular),
  };
}

async function cargar() {
  const id = new URLSearchParams(location.search).get('id');
  const hash = location.hash.slice(1);
  if (id) {
    if (!SLUG_VALIDO.test(id)) return null;
    try {
      const res = await fetch(`data/${id}.json`);
      if (!res.ok) return null;
      const e = completar(await res.json());
      urlQR = urlPublica(e.slug || id);
      if (e.ejemplo) { $('#franja').textContent = 'Ejemplo: datos ficticios'; $('#franja').hidden = false; }
      return e;
    } catch { return null; }
  }
  if (hash) {
    try {
      const e = completar(await decodificarEstado(hash));
      e.sinMarca = false;
      $('#franja').hidden = false;
      return e;
    } catch { return null; }
  }
  return null;
}

function dibujar() {
  dibujarTarjeta($('#tarjeta'), estado, { formato: 'horizontal', cuenta, urlQR, marcaAgua: !estado.sinMarca });
}

function textoTodo(k) {
  return [
    estado.datos.titular && `Titular: ${estado.datos.titular}`,
    k.banco && `Banco: ${k.banco}`,
    k.clabe && `CLABE: ${soloDigitos(k.clabe)}`,
    k.tarjeta && `Tarjeta: ${soloDigitos(k.tarjeta)}`,
    k.cuenta && `Cuenta: ${soloDigitos(k.cuenta)}`,
    k.celular && `Celular para transferir: ${soloDigitos(k.celular)}`,
    estado.datos.concepto && `Concepto: ${estado.datos.concepto}`,
  ].filter(Boolean).join('\n');
}

function pintarDatos() {
  const k = estado.cuentas[cuenta] || {};
  const filas = [
    ['Titular', estado.datos.titular],
    ['Banco', [k.banco, k.alias].filter(Boolean).join(' · ')],
    ['CLABE interbancaria', k.clabe && formatearCLABE(k.clabe), true],
    ['Tarjeta de débito', k.tarjeta && formatearTarjeta(k.tarjeta), true],
    ['Número de cuenta', k.cuenta && formatearCuenta(k.cuenta), true],
    ['Celular para transferir', k.celular && formatearTelefono(soloDigitos(k.celular)), true],
    ['Concepto', estado.datos.concepto],
  ].filter(([, v]) => v);
  const dl = $('#datos');
  dl.replaceChildren();
  for (const [et, val, num] of filas) {
    const div = document.createElement('div');
    div.innerHTML = `<dt></dt><dd${num ? ' class="numero"' : ''}></dd>`;
    div.querySelector('dt').textContent = et;
    div.querySelector('dd').textContent = val;
    dl.append(div);
  }

  const botones = [
    k.clabe && ['Copiar CLABE', soloDigitos(k.clabe), 'clabe'],
    k.tarjeta && ['Copiar tarjeta', soloDigitos(k.tarjeta), 'tarjeta'],
    k.cuenta && ['Copiar cuenta', soloDigitos(k.cuenta), 'cuenta'],
    k.celular && ['Copiar celular', soloDigitos(k.celular).slice(-10), 'celular'],
    estado.datos.titular && ['Copiar titular', estado.datos.titular, 'titular'],
    ['Copiar todo', textoTodo(k), 'todo'],
  ].filter(Boolean);
  const cont = $('#copiar');
  cont.replaceChildren();
  botones.forEach(([texto, valor, id], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = i === 0 ? 'boton' : 'boton boton-claro';
    b.dataset.copiar = id;
    b.textContent = texto;
    b.onclick = () => copiar(valor, b);
    cont.append(b);
  });
}

// ---------- Tema de marca (opcional): la página toma los colores de la tarjeta
function aplicarTema() {
  if (estado.pagina?.tema !== 'marca') return;
  const c = estado.diseno.colores || {};
  if (!/^#[0-9a-f]{6}$/i.test(c.primario || '')) return;
  const raiz = document.documentElement.style;
  const fondo = /^#[0-9a-f]{6}$/i.test(c.fondo || '') ? c.fondo : '#FFF7EE';
  raiz.setProperty('--coral', c.primario);
  raiz.setProperty('--sobre-coral', textoSobre(c.primario));
  raiz.setProperty('--crema', fondo);
  if (/^#[0-9a-f]{6}$/i.test(c.texto || '')) raiz.setProperty('--tinta', c.texto);
  // acento legible sobre blanco para títulos y precios
  let acento = c.primario;
  for (let i = 0; i < 12 && contraste(acento, '#FFFFFF') < 4.5; i++) acento = mezclar(acento, '#000000', 0.12);
  raiz.setProperty('--acento', acento);
  document.body.classList.add('tema-marca');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.primario);
}

// ---------- Menú digital (estado.carta)
const precio = (n) => (typeof n === 'number' ? `$${n.toLocaleString('es-MX')}` : String(n || ''));

function el(tag, clase, texto) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto != null) n.textContent = texto;
  return n;
}

function pintarMenu() {
  const carta = estado.carta;
  if (!carta || !Array.isArray(carta.secciones) || !carta.secciones.length) return;
  const sec = $('#menu');
  sec.replaceChildren();
  const cab = el('header', 'menu-cab');
  cab.append(el('p', 'menu-antetitulo', 'Menú digital'), el('h2', '', carta.titulo || 'Menú'));
  if (carta.sub) cab.append(el('p', 'menu-sub', carta.sub));
  sec.append(cab);

  const nav = el('nav', 'menu-chips');
  nav.setAttribute('aria-label', 'Categorías del menú');
  sec.append(nav);

  for (const s of carta.secciones) {
    const id = `menu-${String(s.id || s.titulo).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const a = el('a', '', s.titulo);
    a.href = `#${id}`;
    a.onclick = (ev) => { ev.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    nav.append(a);

    const bloque = el('section', 'menu-seccion');
    bloque.id = id;
    bloque.append(el('h3', '', s.titulo));
    if (s.sub) bloque.append(el('p', 'menu-sub', s.sub));
    if (s.opciones?.lista?.length) {
      const op = el('div', 'menu-opciones');
      op.append(el('span', 'menu-opciones-titulo', s.opciones.titulo || 'Opciones'));
      const ul = el('ul', '');
      s.opciones.lista.forEach((o) => ul.append(el('li', '', o)));
      op.append(ul);
      bloque.append(op);
    }
    const lista = el('ul', 'menu-items');
    for (const it of s.items || []) {
      const li = el('li', '');
      const fila = el('div', 'menu-fila');
      const nombre = el('span', 'menu-nombre', it.nombre);
      if (it.detalle) nombre.append(' ', el('small', '', it.detalle));
      fila.append(nombre, el('span', 'menu-puntos'), el('span', 'menu-precio', precio(it.precio)));
      li.append(fila);
      if (it.extra) li.append(el('p', 'menu-extra', it.extra));
      lista.append(li);
    }
    bloque.append(lista);
    sec.append(bloque);
  }

  if (Array.isArray(carta.info) && carta.info.length) {
    const info = el('div', 'menu-info');
    for (const i of carta.info) {
      const card = el('div', 'menu-info-card');
      card.append(el('h4', '', i.titulo), el('p', '', i.texto));
      if (i.enlace && /^https:\/\//.test(i.enlace)) {
        const a = el('a', '', 'Abrir en mapas');
        a.href = i.enlace; a.target = '_blank'; a.rel = 'noopener';
        card.append(a);
      }
      info.append(card);
    }
    sec.append(info);
  }

  const tel = soloDigitos(carta.whatsapp || '').slice(-10);
  if (tel.length === 10) {
    const a = el('a', 'boton', `Pedir por WhatsApp · ${formatearTelefono(tel)}`);
    a.href = `https://wa.me/52${tel}?text=${encodeURIComponent(carta.mensajeWhatsApp || 'Hola, quisiera hacer un pedido.')}`;
    a.target = '_blank'; a.rel = 'noopener'; a.id = 'btn-pedir';
    sec.append(a);
  }
  if (carta.fuente) sec.append(el('p', 'nota', carta.fuente));
  const subir = el('a', 'menu-subir', '↑ Volver a los datos para pagar');
  subir.href = '#pagina';
  sec.append(subir);

  sec.hidden = false;
  $('#btn-menu').hidden = false;
}

function pintarCuentas() {
  const cont = $('#cuentas');
  cont.hidden = estado.cuentas.length < 2;
  cont.replaceChildren();
  estado.cuentas.forEach((k, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(i === cuenta));
    b.textContent = k.alias || k.banco || `Cuenta ${i + 1}`;
    b.onclick = () => { cuenta = i; pintarCuentas(); pintarDatos(); dibujar(); };
    cont.append(b);
  });
}

function pintarAcciones() {
  const tel = soloDigitos(estado.datos.telefono).slice(-10);
  const comp = $('#btn-comprobante');
  if (tel.length === 10) {
    const negocio = estado.datos.negocio || estado.datos.titular;
    comp.href = `https://wa.me/52${tel}?text=${encodeURIComponent(`Hola, te envío el comprobante de mi transferencia a ${negocio}.`)}`;
    comp.hidden = false;
    comp.textContent = `Enviar comprobante a ${formatearTelefono(tel)}`;
  }
  $('#btn-descargar').onclick = async () => {
    avisar('Preparando imagen…');
    const blob = await exportarPNG(estado, 'historia', { cuenta, urlQR, marcaAgua: !estado.sinMarca });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombreArchivo(estado, 'historia');
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  let instalar = null;
  window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); instalar = ev; });
  $('#btn-inicio').onclick = async () => {
    if (instalar) { instalar.prompt(); instalar = null; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    avisar(ios ? 'Toca Compartir y luego "Agregar a inicio"' : 'Abre el menú del navegador y elige "Agregar a la pantalla principal"');
  };
}

async function iniciar() {
  estado = await cargar();
  $('#cargando').hidden = true;
  $('#pagina').setAttribute('aria-busy', 'false');
  if (!estado) {
    $('#error').hidden = false;
    document.title = 'Tarjeta no encontrada · Clabeo';
    document.body.dataset.listo = 'error';
    return;
  }
  const nombre = estado.datos.negocio || estado.datos.titular || 'Tarjeta de transferencia';
  document.title = `${nombre} · Datos para transferir`;
  $('#titulo').textContent = nombre;
  $('#sub').textContent = estado.datos.mensaje || estado.datos.giro || 'Toca un botón para copiar los datos.';
  $('#tarjeta').setAttribute('aria-label', `Tarjeta de transferencia de ${nombre}`);
  $('#contenido').hidden = false;
  pintarCuentas();
  pintarDatos();
  pintarAcciones();
  aplicarTema();
  pintarMenu();
  dibujar();
  await prepararRecursos(estado);
  dibujar();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});
  if (location.hash === '#menu' && !$('#menu').hidden) requestAnimationFrame(() => $('#menu').scrollIntoView());
  document.body.dataset.listo = '1';
}

if (globalThis.qrcode) iniciar();
else window.addEventListener('load', iniciar, { once: true });
