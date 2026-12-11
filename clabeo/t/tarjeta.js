// Página pública de una tarjeta: ?id=<slug> (publicada) o #<hash> (vista previa).
import { estadoInicial, textoSobre, contraste, mezclar } from '../plantillas.js';
import { formatearCLABE, formatearTarjeta, formatearCuenta, soloDigitos } from '../bancos.js';
import { dibujarTarjeta, prepararRecursos, exportarPNG, nombreArchivo, formatearTelefono } from '../render.js';
import { decodificarEstado, urlPublica } from '../compartir.js';
import { icono } from './iconos.js';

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

// ---------- Menú digital (estado.carta): vista propia en #menu
const precio = (n) => (typeof n === 'number' ? `$${n.toLocaleString('es-MX')}` : String(n || ''));
const HEX = /^#[0-9a-f]{6}$/i;

function el(tag, clase, texto) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto != null) n.textContent = texto;
  return n;
}
function conIcono(tag, clase, nombreIcono, texto) {
  const n = el(tag, clase);
  const i = icono(nombreIcono, 'ico');
  if (i) n.append(i);
  n.append(texto);
  return n;
}
const enlaceWA = (tel, msg) => `https://wa.me/52${tel}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
const telCorto = (t) => `${t.slice(0, 3)}-${t.slice(3, 6)}-${t.slice(6)}`;

function filaItem(it) {
  const fila = el('div', 'irow');
  if (it.nota || it.detalle) {
    const caja = el('div', 'icaja');
    caja.append(el('p', 'iname', it.nombre));
    if (it.nota) caja.append(el('p', 'inote', it.nota));
    if (it.detalle) caja.append(el('p', 'idetalle', it.detalle));
    fila.append(caja);
  } else fila.append(el('span', 'iname', it.nombre));
  fila.append(el('span', 'leader'), el('span', 'iprice', precio(it.precio)));
  return fila;
}

function bloqueMenu(b) {
  if (b.tipo === 'etiquetas') {
    const c = el('div', 'mcard mcard-etiquetas');
    c.append(conIcono('p', 'elige', b.icono, b.titulo));
    const w = el('div', 'pills');
    b.lista.forEach((x) => w.append(el('span', 'pill', x)));
    c.append(w);
    return c;
  }
  if (b.tipo === 'llaves') {
    const w = el('div', 'llaves');
    for (const it of b.items) {
      const c = el('div', 'mcard brace-wrap');
      const izq = el('div', 'brace-left');
      izq.append(el('p', 'brace-nombre', it.nombre));
      if (it.etiquetas?.length) {
        const pw = el('div', 'pills');
        it.etiquetas.forEach((x) => pw.append(el('span', 'pill', x)));
        izq.append(pw);
      }
      const der = el('div', 'brace-right');
      if (it.rotulo) der.append(el('span', 'brace-lbl', it.rotulo));
      der.append(el('span', 'brace-amt', precio(it.precio)));
      if (it.extra) {
        const [a, ...resto] = it.extra.split(' $');
        const ex = el('span', 'brace-extra', a);
        if (resto.length) ex.append(el('br'), `$${resto.join(' $')}`);
        der.append(ex);
      }
      c.append(izq, der);
      w.append(c);
    }
    return w;
  }
  // lista
  const c = el('div', 'mcard mcard-lista');
  if (b.titulo) {
    const cab = el('div', 'subhd-fila');
    cab.append(conIcono('p', 'subhd', b.icono, b.titulo));
    if (b.insignia) cab.append(el('span', 'insignia-dia', b.insignia));
    c.append(cab);
  }
  (b.items || []).forEach((it) => c.append(filaItem(it)));
  return c;
}

function pintarMenu() {
  const carta = estado.carta;
  if (!carta || !Array.isArray(carta.secciones) || !carta.secciones.length) return;
  const vista = $('#menu');
  vista.replaceChildren();
  const pal = carta.paleta || {};
  for (const [k, v] of Object.entries({ acento: pal.acento || estado.diseno.colores?.primario, rojo: pal.rojo, cafe: pal.cafe, oscuro: pal.oscuro || estado.diseno.colores?.texto, crema: pal.crema })) {
    if (HEX.test(v || '')) vista.style.setProperty(`--m-${k}`, v);
  }
  const nombre = estado.datos.negocio || carta.titulo || 'Menú';
  const tel = soloDigitos(carta.whatsapp || estado.datos.telefono || '').slice(-10);

  // Barra superior fija: volver a pagar · marca · WhatsApp
  const barra = el('header', 'm-barra');
  const volver = conIcono('a', 'm-volver', 'atras', 'Pagar');
  volver.href = '#pagar';
  volver.setAttribute('aria-label', 'Volver a los datos para pagar');
  const marca = el('div', 'm-marca');
  if (estado.datos.logo) { const img = el('img'); img.src = estado.datos.logo; img.alt = ''; marca.append(img); }
  marca.append(el('span', 'milpas-title', nombre));
  barra.append(volver, marca);
  if (tel.length === 10) {
    const wa = el('a', 'm-wa');
    wa.href = enlaceWA(tel, carta.mensajeWhatsApp);
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.setAttribute('aria-label', 'Pedir por WhatsApp');
    wa.append(icono('whatsapp', 'ico'));
    barra.append(wa);
  }
  const nav = el('nav', 'm-nav');
  nav.setAttribute('aria-label', 'Secciones del menú');
  const cabecera = el('div', 'm-cabecera');
  cabecera.append(barra, nav);
  vista.append(cabecera);

  const cont = el('div', 'm-cont');
  const intro = el('div', 'm-intro');
  intro.append(el('p', 'm-intro-script', 'Sabor que une familias'), el('h1', 'milpas-title m-intro-titulo', 'Nuestro menú'));
  if (carta.sub) intro.append(el('p', 'm-intro-sub', carta.sub));
  cont.append(intro);

  let n = 0;
  const enlaces = [];
  for (const s of carta.secciones) {
    if (s.tipo === 'imagen') {
      if (!/^data\/[a-z0-9/_-]+\.(webp|jpg|png)$/i.test(s.src || '')) continue;
      const d = el('div', 'img-divider');
      const img = el('img');
      img.src = s.src; img.alt = s.alt || ''; img.loading = 'lazy'; img.width = 1000; img.height = 750;
      d.append(img);
      cont.append(d);
      continue;
    }
    n++;
    const num = String(n).padStart(2, '0');
    const id = `sec-${String(s.id || n).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const sec = el('section', 'menu-seccion');
    sec.id = id;
    const banda = el('div', 'sec-band');
    const [g1, g2] = (s.degradado || []).filter((c) => HEX.test(c));
    if (g1) banda.style.background = `linear-gradient(135deg, ${g1} 0%, ${g2 || g1} 100%)`;
    const ic = icono(s.icono, 'sec-icon');
    if (ic) banda.append(ic);
    banda.append(el('span', 'section-num', num), el('h2', 'menu-section-header', s.titulo));
    if (s.lema) banda.append(el('p', 'sec-tagline', s.lema));
    sec.append(banda);
    const cuerpo = el('div', 'sec-cuerpo');
    (s.bloques || []).forEach((b) => cuerpo.append(bloqueMenu(b)));
    sec.append(cuerpo);
    cont.append(sec);

    const a = el('a', '');
    a.href = `#${id}`;
    a.append(el('b', '', num), ` ${s.titulo}`);
    a.onclick = (ev) => { ev.preventDefault(); sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    if (g1) a.style.setProperty('--chip', g1);
    nav.append(a);
    enlaces.push([sec, a]);
  }
  vista.append(cont);

  // Contacto, como el pie del sitio original
  const k = carta.contacto || {};
  const pie = el('footer', 'foot-dark');
  const pc = el('div', 'm-cont');
  const marcaPie = el('div', 'f-marca');
  if (estado.datos.logo) { const img = el('img'); img.src = estado.datos.logo; img.alt = ''; marcaPie.append(img); }
  marcaPie.append(el('p', 'milpas-title f-nombre', nombre));
  if (carta.sub) marcaPie.append(el('p', 'f-sub', carta.sub));
  pc.append(marcaPie);
  if (k.evento && tel.length === 10) {
    const ev = el('div', 'f-evento');
    ev.append(el('div', 'f-emoji', '🎉'), el('p', 'f-evento-titulo', k.evento.titulo), el('p', 'f-evento-texto', k.evento.texto));
    const bs = el('div', 'f-botones');
    const a1 = conIcono('a', 'f-btn f-btn-wa', 'whatsapp', 'Cotizar por WhatsApp');
    a1.href = enlaceWA(tel, k.evento.mensaje); a1.target = '_blank'; a1.rel = 'noopener';
    const a2 = conIcono('a', 'f-btn f-btn-tel', 'telefono', telCorto(tel));
    a2.href = `tel:${tel}`;
    bs.append(a1, a2);
    ev.append(bs);
    pc.append(ev);
  }
  if (k.domicilio) {
    const dm = el('div', 'f-caja f-fila');
    const ic2 = el('div', 'f-ico'); ic2.append(icono('moto', 'ico'));
    const tx = el('div');
    tx.append(el('p', 'f-caja-titulo', k.domicilio.titulo), el('p', 'f-caja-texto', k.domicilio.texto));
    (k.domicilio.telefonos || []).forEach((t) => { const d = soloDigitos(t); const a = el('a', 'f-tel', telCorto(d)); a.href = `tel:${d}`; tx.append(a); });
    dm.append(ic2, tx);
    pc.append(dm);
  }
  if (k.pagos?.length) {
    const pg = el('div', 'f-caja');
    pg.append(conIcono('p', 'f-etiqueta', 'tarjeta', 'Métodos de pago'));
    const w = el('div', 'f-pagos');
    for (const m of k.pagos) {
      if (/transfer/i.test(m)) { const a = conIcono('a', 'pay-badge pay-transfer', 'banco', m); a.href = '#pagar'; w.append(a); }
      else w.append(conIcono('span', 'pay-badge', /efectivo/i.test(m) ? 'efectivo' : 'tarjeta', m));
    }
    pg.append(w);
    pc.append(pg);
  }
  if (k.direccion?.length) {
    const ub = el('div', 'f-ubicacion');
    ub.append(conIcono('p', 'f-etiqueta', 'ubicacion', 'Ubicación'));
    const caja = el('div', 'f-caja f-fila');
    const ic3 = el('div', 'f-ico'); ic3.append(icono('ubicacion', 'ico'));
    const tx = el('div');
    tx.append(el('p', 'f-caja-titulo', k.direccion[0]));
    if (k.direccion[1]) tx.append(el('p', 'f-caja-texto', k.direccion[1]));
    if (/^https:\/\//.test(k.mapa || '')) { const a = conIcono('a', 'f-mapa', 'mapa', 'Cómo llegar'); a.href = k.mapa; a.target = '_blank'; a.rel = 'noopener'; tx.append(a); }
    caja.append(ic3, tx);
    ub.append(caja);
    pc.append(ub);
  }
  if (carta.fuente) pc.append(el('p', 'f-fuente', carta.fuente));
  if (k.lema) pc.append(el('p', 'f-creditos', `${nombre} · ${k.lema}`));
  pie.append(pc);
  vista.append(pie);

  // Barra inferior: pagar o pedir, siempre a la mano
  const fondo = el('div', 'm-acciones');
  const pagar = conIcono('a', 'm-accion m-pagar', 'banco', 'Pagar con transferencia');
  pagar.href = '#pagar';
  fondo.append(pagar);
  if (tel.length === 10) {
    const pedir = conIcono('a', 'm-accion m-pedir', 'whatsapp', 'Pedir');
    pedir.href = enlaceWA(tel, carta.mensajeWhatsApp); pedir.target = '_blank'; pedir.rel = 'noopener'; pedir.id = 'btn-pedir';
    fondo.append(pedir);
  }
  vista.append(fondo);

  // Sección activa en la barra de categorías
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        for (const [sec, a] of enlaces) {
          const activo = sec === e.target;
          a.classList.toggle('activo', activo);
          if (activo) a.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    enlaces.forEach(([sec]) => io.observe(sec));
  }

  $('#btn-menu').hidden = false;
  window.addEventListener('hashchange', mostrarVista);
}

function mostrarVista() {
  const enMenu = location.hash === '#menu' && !!estado.carta;
  $('#menu').hidden = !enMenu;
  $('#pagina').hidden = enMenu;
  document.querySelector('.pie').hidden = enMenu;
  document.body.classList.toggle('en-menu', enMenu);
  if (enMenu) document.title = `Menú · ${estado.datos.negocio || 'Menú'}`;
  else document.title = `${estado.datos.negocio || estado.datos.titular || 'Tarjeta de transferencia'} · Datos para transferir`;
  scrollTo(0, 0);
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
  if (estado.carta) mostrarVista();
  document.body.dataset.listo = '1';
}

if (globalThis.qrcode) iniciar();
else window.addEventListener('load', iniciar, { once: true });
