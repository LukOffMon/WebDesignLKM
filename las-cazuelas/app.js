import { negocio, urlMaps, clabeAgrupada } from './config.js';
import { categorias, itemsPorId } from './menu.js';
import { estadoActual, formatoHora, formatoFalta } from './horario.js';
import { crearTicket, crearMensaje, crearFolio, urlWhatsApp } from './ticket.js';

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

const agregar = ({ id, opcion = '', nota = '', qty = 1 }) => {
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
  toast(`Agregado: ${qty > 1 ? `${qty} x ` : ''}${itemsPorId.get(id).nombre}${opcion ? ` (${opcion})` : ''}`);
};

const cambioCarrito = () => {
  carrito = carrito.filter((l) => l.qty > 0);
  guardar('lc-carrito', carrito);
  const piezas = piezasCarrito();
  const cont = $('#contador');
  cont.hidden = piezas === 0;
  cont.textContent = piezas;
  $('#flotante').hidden = piezas === 0;
  $('#fl-cant').textContent = piezas;
  $('#fl-total').textContent = pesos(totalCarrito());
  // Insignias por producto
  $$('.item-mas').forEach((b) => {
    const n = carrito.filter((l) => l.id === b.dataset.id).reduce((s, l) => s + l.qty, 0);
    if (n) b.dataset.cant = n;
    else delete b.dataset.cant;
  });
  if ($('#carrito').open) pintarLineas();
};

// ---------- menú ----------
const pintarMenu = () => {
  const chips = $('#chips');
  const cuerpo = $('#menu-cuerpo');
  categorias.forEach((cat) => {
    chips.append(h('a', { class: 'chip', href: `#cat-${cat.id}`, 'data-cat': cat.id }, cat.nombre));
    const items = cat.items.map((it) =>
      h(
        'li',
        { class: 'item' },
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
          'button',
          {
            type: 'button',
            class: 'item-mas',
            'data-id': it.id,
            'aria-label': `Agregar ${it.nombre}`,
            onclick: () => (it.opcion ? abrirItem(it, cat) : agregar({ id: it.id })),
          },
          '+',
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
  const vacio = carrito.length === 0;
  $('#ca-vacio').hidden = !vacio;
  form.hidden = vacio;
  $('#btn-ticket').disabled = vacio;
  $('#ca-total').textContent = pesos(totalCarrito());
};

const mostrarPaso = (n) => {
  $('#paso-1').hidden = n !== 1;
  $('#paso-2').hidden = n !== 2;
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
$('#btn-ticket').addEventListener('click', () => {
  const v = valoresForm();
  if (!validar(v)) return;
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
    lineas: carrito.map((l) => {
      const it = itemsPorId.get(l.id);
      return { nombre: it.nombre, opcion: l.opcion, nota: l.nota, qty: l.qty, precio: it.precio };
    }),
  };
  const { texto } = crearTicket(pedidoActual);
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
  cambioCarrito();
  $('#repetir').hidden = false;
  setTimeout(() => {
    dlg.close();
    toast(`Pedido ${pedidoActual?.folio ?? ''} listo para enviar en WhatsApp`);
  }, 400);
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
$('#compartir').addEventListener('click', async () => {
  const datos = { title: 'Las Cazuelas · Cenaduría', text: 'Checa el menú de Las Cazuelas y pide por WhatsApp:', url: location.origin + location.pathname };
  if (navigator.share) {
    try {
      await navigator.share(datos);
    } catch {
      /* el usuario canceló */
    }
  } else copiar(datos.url, 'Enlace del menú copiado');
});

// ---------- pedido en grupo por enlace ----------
// El pedido viaja en el enlace: [[id, opción, nota, cantidad], ...] en base64 URL.
const aBase64 = (txt) => btoa(String.fromCharCode(...new TextEncoder().encode(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

$('#btn-grupo').addEventListener('click', async () => {
  if (!carrito.length) return;
  const datos = aBase64(JSON.stringify(carrito.map((l) => [l.id, l.opcion, l.nota, l.qty])));
  const quien = form.elements.cliente.value.trim().slice(0, 30);
  const url = new URL(location.href.split('#')[0]);
  url.search = '';
  url.searchParams.set('o', 'grupo');
  url.searchParams.set('pedido', datos);
  if (quien) url.searchParams.set('de', quien);
  const texto = `${quien || 'Alguien'} está armando un pedido de Las Cazuelas. Agrega lo tuyo aquí:`;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Pedido en grupo · Las Cazuelas', text: texto, url: url.href });
    } catch {
      /* el usuario canceló */
    }
  } else copiar(`${texto} ${url.href}`, 'Enlace del pedido copiado');
});

const pedidoCompartido = params.get('pedido');
if (pedidoCompartido) {
  try {
    const lineas = JSON.parse(deBase64(pedidoCompartido));
    let n = 0;
    lineas.forEach(([id, opcion, nota, qty]) => {
      const it = itemsPorId.get(id);
      const cant = Math.min(50, Math.max(1, Number(qty) | 0));
      if (!it) return;
      const valida = !it.opcion || it.opcion.valores.includes(opcion);
      const nueva = { id, opcion: valida ? String(opcion || '') : '', nota: String(nota || '').slice(0, 80), qty: cant };
      const existe = carrito.find((l) => claveLinea(l) === claveLinea(nueva));
      if (existe) existe.qty = Math.max(existe.qty, cant);
      else carrito.push(nueva);
      n += cant;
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

