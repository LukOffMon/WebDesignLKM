import { negocio, urlMaps, clabeAgrupada, creador } from './config.js';
import { categorias, itemsPorId } from './menu.js';
import { estadoActual, formatoHora, formatoFalta } from './horario.js';
import { crearTicket, crearMensaje, crearFolio, urlWhatsApp, crearTicketContacto } from './ticket.js';
import { hayServidor, nuevoCodigo, nuevoToken, codigoValido, guardarMias, leerGrupo, salirGrupo } from './grupo.js';

// ---------- utilidades ----------
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
const SVG = 'http://www.w3.org/2000/svg';

// Crea elementos sin innerHTML (todo el texto del usuario pasa por textContent).
const h = (tag, attrs = {}, ...hijos) => {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v === false || v == null) return;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach((c) => c != null && el.append(c));
  return el;
};
const usarSvg = (id, clase) => {
  const s = document.createElementNS(SVG, 'svg');
  if (clase) s.setAttribute('class', clase);
  s.setAttribute('aria-hidden', 'true');
  const u = document.createElementNS(SVG, 'use');
  u.setAttribute('href', `#${id}`);
  s.append(u);
  return s;
};
const guardar = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* almacenamiento lleno o bloqueado: la página sigue funcionando sin persistencia */
  }
};
const leer = (k, def) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : def;
  } catch {
    return def;
  }
};
const vibrar = (ms = 12) => navigator.vibrate?.(ms);
const pesos = (n) => `$${Number(n).toLocaleString('es-MX')}`;

let tToast;
const toast = (msg) => {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('visible');
  clearTimeout(tToast);
  tToast = setTimeout(() => t.classList.remove('visible'), 2200);
};

const copiar = async (texto, msg) => {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const ta = h('textarea', { style: 'position:fixed;opacity:0' }, texto);
    document.body.append(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  vibrar(20);
  toast(msg);
};

// Compartir: menú nativo del teléfono; si el navegador no lo tiene, abre WhatsApp directo.
const compartir = async ({ titulo, texto, url }) => {
  if (navigator.share) {
    try {
      await navigator.share({ title: titulo, text: texto, url });
      return;
    } catch (e) {
      if (e?.name === 'AbortError') return;
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, '_blank', 'noopener');
};

// ---------- intro ----------
const intro = $('#intro');
if (!document.documentElement.classList.contains('sin-intro')) {
  try {
    sessionStorage.setItem('lc-intro', '1');
  } catch {
    /* sin sessionStorage la intro se ve en cada visita */
  }
  const quitar = () => intro?.remove();
  intro?.addEventListener('animationend', (e) => e.target === intro && quitar());
  setTimeout(quitar, 1700);
} else {
  intro?.remove();
}

// ---------- franja de vista previa ----------
const preview = $('#preview');
if (leer('lc-preview-off', false)) preview?.remove();
else
  $('[data-close-preview]')?.addEventListener('click', () => {
    guardar('lc-preview-off', true);
    preview.remove();
  });

// ---------- de dónde llegó (QR del cartel, mesa, volante...) ----------
const ORIGENES = { cartel: 'QR del cartel', mesa: 'QR de mesa', mostrador: 'QR del mostrador', volante: 'Volante', grupo: 'Pedido en grupo' };
const params = new URLSearchParams(location.search);
if (ORIGENES[params.get('o')]) {
  try {
    sessionStorage.setItem('lc-origen', params.get('o'));
  } catch {
    /* sin sessionStorage no se anota el origen */
  }
}
const origenActual = () => {
  try {
    return ORIGENES[sessionStorage.getItem('lc-origen')] ?? '';
  } catch {
    return '';
  }
};

// ---------- papel picado ----------
const COLORES = ['#f6c453', '#d6336c', '#1a9c9c', '#ec8a2f', '#7b3fa0', '#2f8a55', '#b3261e'];
$$('[data-picado]').forEach((cont) => {
  const n = Number(cont.dataset.picado);
  for (let i = 0; i < n; i += 1) {
    const s = usarSvg('picado');
    s.setAttribute('viewBox', '0 0 60 74');
    s.style.color = COLORES[i % COLORES.length];
    if (cont.classList.contains('intro-picado')) s.style.animationDelay = `${i * 0.03}s`;
    cont.append(s);
  }
});

// ---------- datos del negocio ----------
$$('[data-banco]').forEach((e) => (e.textContent = negocio.transferencia.banco));
$$('[data-titular]').forEach((e) => (e.textContent = negocio.transferencia.titular));
$$('[data-clabe]').forEach((e) => (e.textContent = clabeAgrupada()));
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copiar]');
  if (!b) return;
  const t = negocio.transferencia;
  if (b.dataset.copiar === 'clabe') copiar(t.clabe, 'CLABE copiada');
  else copiar(`${t.banco}\nCLABE: ${t.clabe}\nTitular: ${t.titular}`, 'Datos de transferencia copiados');
});
$('#btn-llegar').href = urlMaps();
const linkWa = `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent('Hola, quiero información sobre su menú.')}`;
$('#pie-wa').href = linkWa;

// ---------- estado del carrito ----------
let carrito = leer('lc-carrito', []).filter((l) => itemsPorId.has(l.id));
const claveLinea = (l) => `${l.id}|${l.opcion ?? ''}|${l.nota ?? ''}`;
const totalCarrito = () => carrito.reduce((s, l) => s + l.qty * itemsPorId.get(l.id).precio, 0);
const piezasCarrito = () => carrito.reduce((s, l) => s + l.qty, 0);

const normalizar = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const quitarUno = (id) => {
  const l = [...carrito].reverse().find((x) => x.id === id);
  if (!l) return;
  l.qty -= 1;
  vibrar();
  cambioCarrito();
};
const agregar = ({ id, opcion = '', nota = '', qty = 1 }, { silencioso = false } = {}) => {
  const nueva = { id, opcion, nota: nota.trim(), qty };
  const existe = carrito.find((l) => claveLinea(l) === claveLinea(nueva));
  if (existe) existe.qty += qty;
  else carrito.push(nueva);
  vibrar();
  cambioCarrito();
  const bolsa = $('#abrir-carrito');
  bolsa.classList.remove('rebote');
  void bolsa.offsetWidth;
  bolsa.classList.add('rebote');
  if (!silencioso) toast(`Agregado: ${qty > 1 ? `${qty} x ` : ''}${itemsPorId.get(id).nombre}${opcion ? ` (${opcion})` : ''}`);
};

const cambioCarrito = ({ desdeOtraPestana = false } = {}) => {
  carrito = carrito.filter((l) => l.qty > 0);
  if (!desdeOtraPestana) guardar('lc-carrito', carrito);
  pintarContadores();
  // Cantidades en cada platillo
  $$('.item-acc').forEach((acc) => {
    const n = carrito.filter((l) => l.id === acc.dataset.id).reduce((s, l) => s + l.qty, 0);
    acc.classList.toggle('con', n > 0);
    const out = $('.item-cant', acc);
    if (out) out.textContent = n;
    const mas = $('.item-mas', acc);
    if (acc.dataset.opcion && n) mas.dataset.cant = n;
    else delete mas.dataset.cant;
  });
  if ($('#carrito').open) pintarLineas();
  if (!desdeOtraPestana) programarSync();
};
// El total y las piezas cuentan a todo el grupo si hay uno activo.
const pintarContadores = () => {
  const otros = grupoActivo() ? personasGrupo.filter((p) => !p.yo) : [];
  const piezas = piezasCarrito() + otros.reduce((s, p) => s + p.lineas.reduce((a, l) => a + l.qty, 0), 0);
  const total = totalCarrito() + otros.reduce((s, p) => s + subtotal(p.lineas), 0);
  const cont = $('#contador');
  cont.hidden = piezas === 0;
  cont.textContent = piezas;
  $('#flotante').hidden = piezas === 0 && !grupoActivo();
  $('#fl-cant').textContent = piezas;
  $('#fl-txt').textContent = grupoActivo() ? `Pedido en grupo · ${Math.max(1, personasGrupo.length)}` : 'Ver mi pedido';
  $('#fl-total').textContent = pesos(total);
  const tt = $('#total-transferir');
  if (tt) tt.textContent = pesos(total);
};
const subtotal = (lineas) => lineas.reduce((s, l) => s + l.qty * l.precio, 0);

// ---------- menú ----------
const pintarMenu = () => {
  const chips = $('#chips');
  const cuerpo = $('#menu-cuerpo');
  categorias.forEach((cat) => {
    chips.append(h('a', { class: 'chip', href: `#cat-${cat.id}`, 'data-cat': cat.id }, cat.nombre));
    const items = cat.items.map((it) =>
      h(
        'li',
        { class: 'item', 'data-buscar': normalizar(`${it.nombre} ${it.detalle ?? ''} ${it.opcion?.valores.join(' ') ?? ''} ${cat.nombre}`) },
        h(
          'button',
          { type: 'button', class: 'item-info', 'aria-label': `${it.nombre}, ${pesos(it.precio)}. Ver opciones`, onclick: () => abrirItem(it, cat) },
          h(
            'span',
            { class: 'item-linea' },
            h('span', { class: 'item-nombre' }, it.nombre, it.destacado ? h('span', { class: 'item-sello' }, 'Favorito') : null),
            h('span', { class: 'item-puntos', 'aria-hidden': 'true' }),
            h('span', { class: 'item-precio' }, pesos(it.precio)),
          ),
          it.detalle || it.opcion ? h('span', { class: 'item-detalle' }, it.detalle ?? `Elige ${it.opcion.titulo.toLowerCase()}`) : null,
        ),
        h(
          'div',
          { class: 'item-acc', 'data-id': it.id, 'data-opcion': it.opcion ? 'si' : null },
          it.opcion
            ? null
            : h('button', { type: 'button', class: 'item-menos', 'aria-label': `Quitar un ${it.nombre}`, onclick: () => quitarUno(it.id) }, '\u2212'),
          it.opcion ? null : h('output', { class: 'item-cant', 'aria-live': 'polite' }, '0'),
          h(
            'button',
            {
              type: 'button',
              class: 'item-mas',
              'data-id': it.id,
              'aria-label': `Agregar ${it.nombre}`,
              onclick: () => (it.opcion ? abrirItem(it, cat) : agregar({ id: it.id }, { silencioso: true })),
            },
            '+',
          ),
        ),
      ),
    );
    cuerpo.append(
      h(
        'article',
        { class: 'categoria revela', id: `cat-${cat.id}`, 'aria-labelledby': `t-${cat.id}` },
        h('h3', { class: 'cat-titulo', id: `t-${cat.id}` }, cat.nombre),
        h('p', { class: 'cat-nota' }, cat.nota),
        h('ul', { class: 'items' }, items),
      ),
    );
  });

  // Chip activo según la categoría visible
  const obs = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id.replace('cat-', '');
        $$('.chip').forEach((c) => c.setAttribute('aria-current', String(c.dataset.cat === id)));
        $(`.chip[data-cat="${id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  $$('.categoria').forEach((c) => obs.observe(c));
};

// ---------- hoja de producto ----------
const hoja = $('#hoja-item');
let actual = null;
let cantHoja = 1;
const precioHoja = () => {
  $('#hi-cant').textContent = cantHoja;
  $('#hi-agregar').textContent = `Agregar  ·  ${pesos(actual.precio * cantHoja)}`;
};
const abrirItem = (it, cat) => {
  actual = it;
  cantHoja = 1;
  $('#hi-cat').textContent = cat.nombre;
  $('#hi-nombre').textContent = it.nombre;
  $('#hi-detalle').textContent = [it.detalle, pesos(it.precio)].filter(Boolean).join('  ·  ');
  $('#hi-nota').value = '';
  const fs = $('#hi-opciones');
  const chips = $('#hi-chips');
  chips.replaceChildren();
  fs.hidden = !it.opcion;
  if (it.opcion) {
    $('#hi-legend').textContent = `Elige ${it.opcion.titulo.toLowerCase()}`;
    it.opcion.valores.forEach((v, i) =>
      chips.append(h('label', {}, h('input', { type: 'radio', name: 'opcion', value: v, checked: i === 0 }), h('span', {}, v))),
    );
  }
  precioHoja();
  hoja.showModal();
};
hoja.addEventListener('click', (e) => {
  const paso = e.target.closest('[data-paso]');
  if (paso) {
    cantHoja = Math.max(1, Math.min(50, cantHoja + Number(paso.dataset.paso)));
    precioHoja();
  }
});
hoja.addEventListener('close', () => {
  if (hoja.returnValue !== 'agregar' || !actual) return;
  const opcion = $('input[name="opcion"]:checked', hoja)?.value ?? '';
  agregar({ id: actual.id, opcion, nota: $('#hi-nota').value, qty: cantHoja });
  hoja.returnValue = '';
});

// Cerrar hojas al tocar el fondo
$$('dialog').forEach((d) =>
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close('cerrar');
  }),
);

// ---------- horario en vivo ----------
const pintarEstado = () => {
  const est = estadoActual();
  const pill = $('#estado-pill');
  const tarjeta = $('#tarjeta-estado');
  let corto;
  let titulo;
  let detalle;
  if (est.abierto) {
    const s = est.servicio;
    corto = `${s.nombre} abierta`;
    titulo = `${s.nombre} abierta`;
    detalle = est.siguiente
      ? `En ${formatoFalta(est.faltaCierre)} empieza la ${est.siguiente.nombre.toLowerCase()} (${formatoHora(s.fin)}).`
      : `Cierra a las ${formatoHora(s.fin)}. Te quedan ${formatoFalta(est.faltaCierre)} para pedir.`;
  } else if (est.proximo) {
    corto = `Cerrado · abre ${formatoHora(est.proximo.inicio)}`;
    titulo = 'Cerrado por ahora';
    detalle = `Abrimos en ${formatoFalta(est.faltaApertura)} (${formatoHora(est.proximo.inicio)}). Puedes programar tu pedido.`;
  } else {
    corto = 'Cerrado';
    titulo = 'Cerrado';
    detalle = '';
  }
  [pill, tarjeta].forEach((e) => (e.dataset.abierto = est.abierto ? 'si' : 'no'));
  $('.estado-txt', pill).textContent = corto;
  $('#te-titulo').textContent = titulo;
  $('#te-detalle').textContent = detalle;

  const marca = $('#te-ahora');
  const inicio = 11 * 60;
  const fin = 23 * 60;
  marca.hidden = est.minutos < inicio || est.minutos > fin;
  marca.style.left = `${((est.minutos - inicio) / (fin - inicio)) * 100}%`;

  $$('.turno').forEach((t) => {
    const activo = est.abierto && est.servicio.id === t.dataset.turno;
    t.classList.toggle('activo', activo);
    $('.turno-estado', t).textContent = activo ? `Abierto ahora · quedan ${formatoFalta(est.faltaCierre)}` : '';
  });
  const aviso = $('#menu-aviso');
  aviso.textContent =
    est.abierto && est.servicio.id === 'cenaduria'
      ? 'Cenaduría abierta: todo el menú disponible.'
      : 'Menú de cenaduría, de 5:30 pm a 11 pm. Si pides antes, programa tu hora.';
  return est;
};
pintarEstado();
setInterval(pintarEstado, 30000);

// ---------- ¿estoy cerca? ----------
const distanciaKm = (a, b) => {
  const R = 6371;
  const rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
const pedirUbicacion = () =>
  new Promise((ok, mal) => {
    if (!navigator.geolocation) return mal(new Error('sin-geo'));
    navigator.geolocation.getCurrentPosition(
      (p) => ok({ lat: Number(p.coords.latitude.toFixed(6)), lng: Number(p.coords.longitude.toFixed(6)) }),
      mal,
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  });
const mensajeCerca = (km) => {
  // Distancia en línea recta, con 30 % extra por las calles.
  const real = km * 1.3;
  const caminando = Math.max(1, Math.round((real / 4.8) * 60));
  const auto = Math.max(2, Math.round((real / 25) * 60));
  if (km < 0.25) return ['Estás aquí al lado', 'Pasa por tu pedido, estamos a unos pasos.'];
  if (km < 1.5) return [`Estás a ${caminando} min caminando`, `Unos ${real.toFixed(1)} km. Recogerlo es buena idea.`];
  if (km < 8) return [`Estás a unos ${auto} min en auto`, `Aproximadamente ${real.toFixed(1)} km. Pide a domicilio o pasa por él.`];
  if (km < 40) return [`Estás a ${Math.round(real)} km`, `Unos ${auto} min en auto. Vale la pena el viaje.`];
  return ['Estás un poco lejos', `A ${Math.round(km)} km. Cuando vengas a Aguascalientes, aquí te esperamos.`];
};
$('#btn-cerca').addEventListener('click', async (e) => {
  const caja = $('#cerca');
  const btn = e.currentTarget;
  btn.disabled = true;
  caja.replaceChildren(h('p', {}, 'Buscando tu ubicación...'));
  try {
    const yo = await pedirUbicacion();
    const [titulo, texto] = mensajeCerca(distanciaKm(yo, negocio.coords));
    caja.replaceChildren(h('p', {}, h('b', {}, titulo), texto));
    vibrar(25);
  } catch {
    caja.replaceChildren(h('p', {}, 'No pudimos ver tu ubicación. Revisa el permiso del navegador o toca "Cómo llegar".'));
  } finally {
    btn.disabled = false;
  }
});

// ---------- carrito y pedido ----------
const dlg = $('#carrito');
const form = $('#form-pedido');
let ubicacionEntrega = null;

const datosGuardados = leer('lc-datos', {});
Object.entries(datosGuardados).forEach(([k, v]) => {
  const campo = form.elements[k];
  if (!campo) return;
  if (campo instanceof RadioNodeList) {
    const r = [...campo].find((x) => x.value === v);
    if (r) r.checked = true;
  } else campo.value = v;
});

const valoresForm = () => Object.fromEntries(new FormData(form).entries());
const actualizarCondicionales = () => {
  const v = valoresForm();
  $$('.condicional', form).forEach((c) => {
    c.classList.toggle('visible', [v.entrega, v.cuando, v.pago].includes(c.dataset.si));
  });
};
form.addEventListener('input', (e) => {
  e.target.removeAttribute('aria-invalid');
  $('#error-form').textContent = '';
  actualizarCondicionales();
  const { cliente, telefono, entrega, direccion, referencias, pago } = valoresForm();
  guardar('lc-datos', { cliente, telefono, entrega, direccion, referencias, pago });
});

const pintarLineas = () => {
  const ul = $('#ca-lineas');
  ul.replaceChildren(
    ...carrito.map((l, i) => {
      const it = itemsPorId.get(l.id);
      const paso = (d) => () => {
        carrito[i].qty += d;
        vibrar();
        cambioCarrito();
      };
      return h(
        'li',
        { class: 'ca-linea' },
        h(
          'div',
          { class: 'ca-linea-info' },
          h('b', {}, it.nombre),
          l.opcion ? h('small', {}, l.opcion) : null,
          l.nota ? h('small', {}, `Nota: ${l.nota}`) : null,
        ),
        h(
          'div',
          { class: 'stepper', role: 'group', 'aria-label': `Cantidad de ${it.nombre}` },
          h('button', { type: 'button', 'aria-label': 'Quitar uno', onclick: paso(-1) }, '\u2212'),
          h('output', {}, String(l.qty)),
          h('button', { type: 'button', 'aria-label': 'Agregar uno', onclick: paso(1) }, '+'),
        ),
        h('span', { class: 'ca-linea-precio' }, pesos(it.precio * l.qty)),
      );
    }),
  );
  const otros = grupoActivo() ? personasGrupo.filter((p) => !p.yo && p.lineas.length) : [];
  const vacio = carrito.length === 0 && otros.length === 0;
  $('#ca-vacio').hidden = !vacio;
  $('#ca-vacio').textContent = grupoActivo()
    ? 'Agrega lo tuyo desde el menú. Aquí verás lo que pide cada quien.'
    : 'Todavía no agregas nada. Date una vuelta por el menú.';
  form.hidden = vacio;
  $('#btn-ticket').disabled = vacio;
  $('#ca-total').textContent = pesos(totalCarrito() + otros.reduce((s, p) => s + subtotal(p.lineas), 0));
  pintarGrupo();
};

const mostrarPaso = (n) => {
  $('#paso-1').hidden = n !== 1;
  $('#paso-2').hidden = n !== 2;
  $('#paso-3').hidden = n !== 3;
  $('.hoja-caja', dlg).scrollTop = 0;
};

const abrirCarrito = () => {
  const est = estadoActual();
  if (!est.abierto) {
    const prog = $('input[name="cuando"][value="programado"]', form);
    prog.checked = true;
  }
  pintarLineas();
  actualizarCondicionales();
  mostrarPaso(1);
  dlg.showModal();
};
$('#abrir-carrito').addEventListener('click', abrirCarrito);
$('#flotante').addEventListener('click', abrirCarrito);
$('[data-cerrar]', dlg).addEventListener('click', () => dlg.close());

$('#btn-mi-ubicacion').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const txt = $('span', btn);
  txt.textContent = 'Obteniendo ubicación...';
  try {
    ubicacionEntrega = await pedirUbicacion();
    txt.textContent = 'Ubicación adjunta al pedido';
    vibrar(20);
  } catch {
    ubicacionEntrega = null;
    txt.textContent = 'No se pudo. Escribe tu dirección';
  }
});

const horaATexto = (hhmm) => {
  if (!hhmm) return '';
  const [hh, mm] = hhmm.split(':').map(Number);
  return formatoHora(hh * 60 + mm);
};

const validar = (v) => {
  const marcar = (nombre, msg) => {
    const c = form.elements[nombre];
    c.setAttribute('aria-invalid', 'true');
    c.focus();
    $('#error-form').textContent = msg;
    return false;
  };
  if (!v.cliente?.trim()) return marcar('cliente', 'Escribe tu nombre para el pedido.');
  if (v.entrega === 'domicilio' && !v.direccion?.trim() && !ubicacionEntrega)
    return marcar('direccion', 'Escribe tu dirección o adjunta tu ubicación.');
  if (v.cuando === 'programado') {
    if (!v.hora) return marcar('hora', 'Elige la hora a la que lo quieres.');
    const [hh, mm] = v.hora.split(':').map(Number);
    const min = hh * 60 + mm;
    if (min < 11 * 60 || min > 23 * 60) return marcar('hora', 'Elige una hora entre 11:00 am y 11:00 pm.');
  }
  return true;
};

let mensajeActual = '';
let pedidoActual = null;
$('#btn-ticket').addEventListener('click', async () => {
  const v = valoresForm();
  if (!validar(v)) return;
  if (grupoActivo()) await refrescarGrupo();
  const aLinea = (l) => {
    const it = itemsPorId.get(l.id);
    return { nombre: it.nombre, opcion: l.opcion, nota: l.nota, qty: l.qty, precio: it.precio };
  };
  const personas = grupoActivo()
    ? [
        { nombre: grupo.nombre, lineas: carrito.map(aLinea) },
        ...personasGrupo.filter((p) => !p.yo).map((p) => ({ nombre: p.nombre, lineas: p.lineas })),
      ].filter((p) => p.lineas.length)
    : null;
  pedidoActual = {
    folio: crearFolio(),
    fecha: new Date(),
    cliente: v.cliente.trim(),
    telefono: v.telefono?.trim(),
    entrega: v.entrega,
    direccion: v.direccion?.trim() || (ubicacionEntrega ? 'Ver ubicación adjunta' : ''),
    referencias: v.referencias?.trim(),
    cuando: v.cuando,
    hora: horaATexto(v.hora),
    pago: v.pago,
    pagaCon: v.pago === 'efectivo' ? v.pagaCon : '',
    comentarios: v.comentarios?.trim(),
    ubicacion: v.entrega === 'domicilio' ? ubicacionEntrega : null,
    origen: origenActual(),
    lineas: carrito.map(aLinea),
    personas: personas && personas.length > 1 ? personas : null,
  };
  if (pedidoActual.personas) pedidoActual.lineas = pedidoActual.personas.flatMap((p) => p.lineas);
  const { texto, total } = crearTicket(pedidoActual);
  pedidoActual.total = total;
  mensajeActual = crearMensaje(pedidoActual, texto);
  const papel = $('#papel');
  papel.textContent = texto;
  $('#btn-enviar').href = urlWhatsApp(mensajeActual);
  mostrarPaso(2);
  papel.classList.remove('imprimiendo');
  void papel.offsetWidth;
  papel.classList.add('imprimiendo');
  vibrar([10, 40, 10, 40, 10]);
});
$('#btn-editar').addEventListener('click', () => mostrarPaso(1));
$('#btn-enviar').addEventListener('click', () => {
  guardar('lc-ultimo', carrito);
  carrito = [];
  if (grupoActivo()) dejarGrupo({ avisar: false });
  cambioCarrito();
  $('#repetir').hidden = false;
  // Pantalla de «pedido listo»: comprobante si es transferencia y botón para reabrir WhatsApp.
  $('#listo-folio').textContent = pedidoActual.folio;
  $('#btn-reabrir').href = $('#btn-enviar').href;
  const transfer = pedidoActual.pago === 'transferencia';
  $('#listo-transfer').hidden = !transfer;
  if (transfer) {
    $('#listo-total').textContent = pesos(pedidoActual.total);
    $('#btn-comprobante').href = urlWhatsApp(
      `Hola, aquí va mi comprobante de transferencia por ${pesos(pedidoActual.total)} del pedido ${pedidoActual.folio} a nombre de ${pedidoActual.cliente}.`,
    );
  }
  setTimeout(() => mostrarPaso(3), 300);
});
$('[data-cerrar-listo]').addEventListener('click', () => dlg.close());
$('#copiar-total').addEventListener('click', () => {
  const otros = grupoActivo() ? personasGrupo.filter((p) => !p.yo) : [];
  copiar(String(totalCarrito() + otros.reduce((s, p) => s + subtotal(p.lineas), 0)), 'Monto copiado');
});

// Repetir el último pedido
const ultimo = leer('lc-ultimo', []).filter((l) => itemsPorId.has(l.id));
$('#repetir').hidden = ultimo.length === 0;
$('#repetir').addEventListener('click', () => {
  const previo = leer('lc-ultimo', []).filter((l) => itemsPorId.has(l.id));
  previo.forEach((l) => agregar(l));
  abrirCarrito();
});

// Compartir
$('#compartir').addEventListener('click', () =>
  compartir({ titulo: 'Las Cazuelas · Cenaduría', texto: 'Checa el menú de Las Cazuelas y pide por WhatsApp:', url: location.origin + location.pathname }),
);

// ---------- pedido en grupo ----------
// Con servidor (supabase/grupo.sql): cada quien agrega desde su celular y todos lo ven en vivo.
// Sin servidor: el pedido viaja en el enlace y cada quien lo vuelve a compartir.
let grupo = leer('lc-grupo', null);
let personasGrupo = [];
let enLinea = true;
const grupoActivo = () => Boolean(grupo && hayServidor());
const lineaDeServidor = ([id, opcion, nota, qty]) => {
  const it = itemsPorId.get(id);
  if (!it) return null;
  const valida = !it.opcion || it.opcion.valores.includes(opcion);
  return { id, nombre: it.nombre, opcion: valida ? String(opcion || '') : '', nota: String(nota || '').slice(0, 80), qty: Math.min(50, Math.max(1, Number(qty) | 0)), precio: it.precio };
};

const pintarGrupo = () => {
  const dentro = grupoActivo();
  $('#grupo-fuera').hidden = dentro;
  $('#grupo-dentro').hidden = !dentro;
  if (!dentro) return;
  $('#grupo-vivo').classList.toggle('caido', !enLinea);
  $('#grupo-vivo').lastChild.textContent = enLinea ? 'En vivo' : 'Sin conexión';
  const yo = { nombre: grupo.nombre, yo: true, lineas: carrito.map((l) => ({ ...l, nombre: itemsPorId.get(l.id).nombre, precio: itemsPorId.get(l.id).precio })) };
  const lista = [yo, ...personasGrupo.filter((p) => !p.yo)];
  $('#grupo-personas').replaceChildren(
    ...lista.map((p) =>
      h(
        'li',
        { class: p.yo ? 'yo' : '' },
        h('span', { class: 'gp-avatar', 'aria-hidden': 'true' }, p.nombre.slice(0, 1).toUpperCase()),
        h(
          'span',
          { class: 'gp-info' },
          h('b', {}, p.yo ? `${p.nombre} (tú)` : p.nombre),
          h('small', {}, p.lineas.length ? p.lineas.map((l) => `${l.qty} ${l.nombre}${l.opcion ? ` (${l.opcion})` : ''}`).join(', ') : 'Todavía eligiendo...'),
        ),
        h('span', { class: 'gp-total' }, pesos(subtotal(p.lineas))),
      ),
    ),
  );
};

const refrescarGrupo = async () => {
  if (!grupoActivo()) return;
  try {
    const filas = await leerGrupo(grupo);
    personasGrupo = filas.map((f) => ({ nombre: f.nombre, yo: f.yo, lineas: (f.lineas || []).map(lineaDeServidor).filter(Boolean) }));
    enLinea = true;
  } catch {
    enLinea = false;
  }
  pintarContadores();
  if (dlg.open) pintarLineas();
};

let tSync;
const programarSync = () => {
  if (!grupoActivo()) return;
  clearTimeout(tSync);
  tSync = setTimeout(async () => {
    try {
      await guardarMias(grupo, carrito);
      enLinea = true;
    } catch {
      enLinea = false;
    }
    refrescarGrupo();
  }, 500);
};

let tPoll;
const vigilar = () => {
  clearInterval(tPoll);
  if (!grupoActivo()) return;
  tPoll = setInterval(() => document.visibilityState === 'visible' && refrescarGrupo(), 3000);
  refrescarGrupo();
};
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && refrescarGrupo());

const enlaceGrupo = () => {
  const url = new URL(location.origin + location.pathname);
  url.searchParams.set('g', grupo.codigo);
  return url.href;
};
const invitar = () =>
  compartir({
    titulo: 'Pedido en grupo · Las Cazuelas',
    texto: `${grupo.nombre} está armando un pedido en grupo de Las Cazuelas. Entra, agrega lo tuyo y lo vemos todos en vivo:`,
    url: enlaceGrupo(),
  });

// Pide el nombre (o lo toma del formulario) y resuelve con él, o con null si cancela.
const pedirNombre = ({ titulo, detalle, boton, cat }) =>
  new Promise((ok) => {
    const d = $('#unirse');
    $('#un-cat').textContent = cat;
    $('#un-titulo').textContent = titulo;
    $('#un-detalle').textContent = detalle;
    $('#un-si').textContent = boton;
    $('#un-nombre').value = form.elements.cliente.value.trim() || leer('lc-datos', {}).cliente || '';
    d.returnValue = '';
    d.addEventListener('close', () => ok(d.returnValue === 'si' ? $('#un-nombre').value.trim().slice(0, 30) || null : null), { once: true });
    d.showModal();
  });

const entrarAGrupo = async (codigo, nombre) => {
  grupo = { codigo, token: nuevoToken(), nombre };
  guardar('lc-grupo', grupo);
  if (!form.elements.cliente.value.trim()) form.elements.cliente.value = nombre;
  try {
    await guardarMias(grupo, carrito);
  } catch {
    enLinea = false;
  }
  vigilar();
  cambioCarrito();
};

const dejarGrupo = async ({ avisar = true } = {}) => {
  const g = grupo;
  grupo = null;
  personasGrupo = [];
  guardar('lc-grupo', null);
  clearInterval(tPoll);
  cambioCarrito();
  if (avisar) toast('Saliste del pedido en grupo');
  if (g && hayServidor()) salirGrupo(g).catch(() => {});
};

// Respaldo sin servidor: el pedido viaja en el enlace (base64 URL).
const aBase64 = (txt) => btoa(String.fromCharCode(...new TextEncoder().encode(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

$('#btn-grupo').addEventListener('click', async () => {
  if (hayServidor()) {
    const nombre = await pedirNombre({
      cat: 'Nuevo pedido en grupo',
      titulo: '¿Cómo te llamas?',
      detalle: 'Te damos un enlace para invitar a los demás. Cada quien agrega lo suyo y aquí lo ven todos en vivo.',
      boton: 'Crear e invitar',
    });
    if (!nombre) return;
    await entrarAGrupo(nuevoCodigo(), nombre);
    invitar();
    return;
  }
  if (!carrito.length) return toast('Agrega algo primero y luego compártelo.');
  const quien = form.elements.cliente.value.trim().slice(0, 30);
  const url = new URL(location.origin + location.pathname);
  url.searchParams.set('o', 'grupo');
  url.searchParams.set('pedido', aBase64(JSON.stringify(carrito.map((l) => [l.id, l.opcion, l.nota, l.qty]))));
  if (quien) url.searchParams.set('de', quien);
  compartir({ titulo: 'Pedido en grupo · Las Cazuelas', texto: `${quien || 'Alguien'} está armando un pedido de Las Cazuelas. Agrega lo tuyo aquí:`, url: url.href });
});
$('#btn-invitar').addEventListener('click', invitar);
$('#btn-salir-grupo').addEventListener('click', () => dejarGrupo());

// Llegó con enlace de grupo en vivo (?g=)
const codigoInvitacion = params.get('g');
if (codigoValido(codigoInvitacion)) {
  params.delete('g');
  params.set('o', 'grupo');
  history.replaceState(null, '', `${location.pathname}?${params}${location.hash}`);
  try {
    sessionStorage.setItem('lc-origen', 'grupo');
  } catch {
    /* sin sessionStorage no se anota el origen */
  }
  if (grupo?.codigo === codigoInvitacion) vigilar();
  else if (hayServidor()) {
    setTimeout(async () => {
      const nombre = await pedirNombre({
        cat: 'Te invitaron a un pedido en grupo',
        titulo: '¿Cómo te llamas?',
        detalle: 'Así sabrán qué pidió cada quien y cuánto le toca pagar. Lo que agregues se ve en vivo.',
        boton: 'Entrar al grupo',
      });
      if (!nombre) return;
      if (grupo) await dejarGrupo({ avisar: false });
      await entrarAGrupo(codigoInvitacion, nombre);
      toast(`Entraste al grupo. Agrega lo tuyo, ${nombre}.`);
    }, 400);
  }
} else if (grupo) vigilar();

// Respaldo: llegó con el pedido dentro del enlace (?pedido=)
const pedidoCompartido = params.get('pedido');
if (pedidoCompartido) {
  try {
    const lineas = JSON.parse(deBase64(pedidoCompartido));
    let n = 0;
    lineas.forEach((arr) => {
      const l = lineaDeServidor(arr);
      if (!l) return;
      const nueva = { id: l.id, opcion: l.opcion, nota: l.nota, qty: l.qty };
      const existe = carrito.find((x) => claveLinea(x) === claveLinea(nueva));
      if (existe) existe.qty = Math.max(existe.qty, nueva.qty);
      else carrito.push(nueva);
      n += nueva.qty;
    });
    const de = (params.get('de') || '').slice(0, 30);
    setTimeout(() => toast(`Se agregaron ${n} artículos${de ? ` del pedido de ${de}` : ''}. Suma lo tuyo.`), 600);
  } catch {
    setTimeout(() => toast('Ese enlace de pedido no se pudo leer.'), 600);
  }
  params.delete('pedido');
  params.delete('de');
  history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
}

// El carrito se sincroniza al momento entre pestañas del mismo teléfono.
addEventListener('storage', (e) => {
  if (e.key === 'lc-carrito') {
    carrito = leer('lc-carrito', []).filter((l) => itemsPorId.has(l.id));
    cambioCarrito({ desdeOtraPestana: true });
  }
  if (e.key === 'lc-grupo') {
    grupo = leer('lc-grupo', null);
    vigilar();
    cambioCarrito({ desdeOtraPestana: true });
  }
});

// ---------- buscador del menú ----------
$('#buscar').addEventListener('input', (e) => {
  const q = normalizar(e.target.value.trim());
  let hay = 0;
  $$('.categoria').forEach((cat) => {
    let visibles = 0;
    $$('.item', cat).forEach((it) => {
      const ok = !q || q.split(/\s+/).every((p) => it.dataset.buscar.includes(p));
      it.hidden = !ok;
      if (ok) visibles += 1;
    });
    cat.hidden = visibles === 0;
    if (visibles) cat.classList.add('vista');
    hay += visibles;
  });
  $('#sin-resultados').hidden = hay > 0;
  $('#chips').hidden = Boolean(q);
});

// ---------- avisos del dueño (config.js) ----------
(() => {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: negocio.zonaHoraria }).format(new Date());
  const vigentes = (negocio.avisos || []).filter((a) => (!a.desde || a.desde <= hoy) && (!a.hasta || a.hasta >= hoy));
  const caja = $('#avisos-dueno');
  if (!vigentes.length) return;
  caja.replaceChildren(...vigentes.map((a) => h('p', {}, a.texto)));
  caja.hidden = false;
})();

// ---------- contacto con quien hizo el sitio ----------
const dlgContacto = $('#contacto');
const formContacto = $('#form-contacto');
const datosContacto = () => {
  const f = new FormData(formContacto);
  return { nombre: (f.get('nombre') || '').trim(), negocio: (f.get('negocio') || '').trim(), necesita: f.getAll('necesita'), mensaje: (f.get('mensaje') || '').trim() };
};
const pintarContacto = () => ($('#co-ticket').textContent = crearTicketContacto(datosContacto()));
formContacto.addEventListener('input', pintarContacto);
$('#btn-creador').addEventListener('click', () => {
  pintarContacto();
  dlgContacto.showModal();
});
formContacto.addEventListener('submit', (e) => {
  if (e.submitter?.value !== 'enviar') return;
  const c = datosContacto();
  if (!c.nombre) {
    e.preventDefault();
    formContacto.elements.nombre.setAttribute('aria-invalid', 'true');
    formContacto.elements.nombre.focus();
    return;
  }
  const texto = `Hola ${creador.nombre}, vi el sitio de Las Cazuelas y quiero uno:\n\`\`\`\n${crearTicketContacto(c)}\n\`\`\``;
  window.open(`https://wa.me/${creador.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
});

// ---------- ¿Qué ceno hoy? ----------
const platillos = categorias.filter((c) => !['extras', 'bebidas'].includes(c.id)).flatMap((c) => c.items.map((it) => ({ it, cat: c })));
let elegido = null;
$('#btn-ruleta').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  const plato = $('#ruleta-plato');
  const agregarBtn = $('#btn-ruleta-agregar');
  btn.disabled = true;
  agregarBtn.hidden = true;
  plato.classList.remove('listo');
  plato.classList.add('girando');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pasos = reducido ? 1 : 16;
  let i = 0;
  const girar = () => {
    elegido = platillos[Math.floor(Math.random() * platillos.length)];
    plato.textContent = elegido.it.nombre;
    i += 1;
    if (i < pasos) {
      vibrar(5);
      setTimeout(girar, 40 + i * i * 2.2);
      return;
    }
    plato.classList.remove('girando');
    plato.classList.add('listo');
    plato.textContent = `${elegido.it.nombre} · ${pesos(elegido.it.precio)}`;
    agregarBtn.hidden = false;
    btn.disabled = false;
    btn.textContent = 'Otra vez';
    vibrar(30);
  };
  girar();
});
$('#btn-ruleta-agregar').addEventListener('click', () => {
  if (!elegido) return;
  if (elegido.it.opcion) abrirItem(elegido.it, elegido.cat);
  else agregar({ id: elegido.it.id });
});

// ---------- sin señal: guarda el sitio en el teléfono ----------
if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// Aparición al hacer scroll
pintarMenu();
const obsRevela = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('vista');
        obsRevela.unobserve(e.target);
      }
    }),
  { rootMargin: '0px 0px -8% 0px' },
);
$$('.revela').forEach((el) => obsRevela.observe(el));
cambioCarrito();

