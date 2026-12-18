import { negocio, urlMaps, clabeAgrupada, creador } from './negocio.js';
import { estadoDe, cuandoAbre, formatoHora, formatoFalta, hoyLocal, textoDias } from './horario.js';
import { crearTicket, crearMensaje, crearFolio, urlWhatsApp, crearTicketContacto } from './ticket.js';
import { hayServidor, nuevoCodigo, nuevoToken, codigoValido, guardarMias, leerGrupo, salirGrupo, marcarEnviado } from './nube.js';
import { opcionesDe, textoOpcion, opcionValida, indexar } from './carta.js';
import { montarPlantillas } from './plantillas.js';

// ---------- utilidades ----------
export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
const SVG = 'http://www.w3.org/2000/svg';

// Crea elementos sin innerHTML (todo el texto del usuario pasa por textContent).
export const h = (tag, attrs = {}, ...hijos) => {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v === false || v == null) return;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach((c) => c != null && c !== false && el.append(c));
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
const sesion = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      /* sin sessionStorage */
    }
  },
};
const vibrar = (ms = 12) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* algunos navegadores lo bloquean */
  }
};
export const pesos = (n) => `$${Number(n).toLocaleString('es-MX')}`;

let tToast;
export const toast = (msg, ms = 2600) => {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('visible');
  clearTimeout(tToast);
  tToast = setTimeout(() => t.classList.remove('visible'), ms);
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

// ---------- panel de compartir ----------
// Siempre el mismo panel: copiar el enlace o mandarlo por la app que quieras.
const compartir = ({ cat = 'Compartir', titulo, texto, url }) => {
  const d = $('#panel-compartir');
  const todo = `${texto} ${url}`;
  $('#pc-cat').textContent = cat;
  $('#pc-titulo').textContent = titulo;
  $('#pc-texto').textContent = texto;
  $('#pc-url').textContent = url.replace(/^https?:\/\//, '');
  $('#pc-copiar span').textContent = 'Copiar enlace';
  const enlaces = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(todo)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(texto)}`,
    messenger: `fb-messenger://share/?link=${encodeURIComponent(url)}`,
    sms: `sms:?&body=${encodeURIComponent(todo)}`,
    correo: `mailto:?subject=${encodeURIComponent(titulo)}&body=${encodeURIComponent(todo)}`,
  };
  $$('.pc-app[data-app]', d).forEach((a) => {
    if (enlaces[a.dataset.app]) a.href = enlaces[a.dataset.app];
  });
  // Messenger solo abre en el teléfono.
  $('.pc-app[data-app="messenger"]', d).hidden = !matchMedia('(pointer: coarse)').matches;
  const mas = $('.pc-app[data-app="mas"]', d);
  mas.hidden = !navigator.share;
  mas.onclick = async () => {
    try {
      await navigator.share({ title: titulo, text: texto, url });
      d.close();
    } catch {
      /* canceló */
    }
  };
  $('#pc-copiar').onclick = async () => {
    await copiar(todo, 'Enlace copiado. Pégalo en el chat.');
    $('#pc-copiar span').textContent = 'Copiado';
  };
  d.showModal();
};

// ---------- el sitio ----------
/**
 * S: { id, prefijo, local, otro, categorias, ticket: {subtitulo, prefijo}, textoMenu(est, local),
 *      ruletaExcluye, compartirTexto, picado, demo, recargar(): Promise<{local, otro, categorias}|null>,
 *      alCambiarMenu(categorias) }
 */
export const iniciar = (S) => {
  montarPlantillas();
  const K = S.prefijo;
  let categorias = S.categorias;
  let itemsPorId = indexar(categorias);
  document.body.dataset.sitio = S.id;

  // ---------- intro ----------
  const intro = $('#intro');
  if (!document.documentElement.classList.contains('sin-intro')) {
    sesion.set(`${K}intro`, '1');
    const quitar = () => intro?.remove();
    intro?.addEventListener('animationend', (e) => e.target === intro && quitar());
    setTimeout(quitar, 1700);
  } else intro?.remove();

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
  if (ORIGENES[params.get('o')]) sesion.set('lc-origen', params.get('o'));
  const origenActual = () => ORIGENES[sesion.get('lc-origen')] ?? '';

  // ---------- papel picado ----------
  const COLORES = S.picado ?? ['#f6c453', '#d6336c', '#1a9c9c', '#ec8a2f', '#7b3fa0', '#2f8a55', '#b3261e'];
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
  $('#pie-wa').href = `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(`Hola, quiero información sobre el menú de la ${S.local.nombre.toLowerCase()}.`)}`;

  // ---------- estado del carrito ----------
  let carrito = leer(`${K}carrito`, []).filter((l) => itemsPorId.has(l.id));
  const claveLinea = (l) => `${l.id}|${l.opcion ?? ''}|${l.nota ?? ''}`;
  const precioDe = (id) => itemsPorId.get(id)?.precio ?? 0;
  const totalCarrito = () => carrito.reduce((s, l) => s + l.qty * precioDe(l.id), 0);
  const piezasCarrito = () => carrito.reduce((s, l) => s + l.qty, 0);
  const subtotal = (lineas) => lineas.reduce((s, l) => s + l.qty * l.precio, 0);
  const normalizar = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const quitarUno = (id) => {
    const l = [...carrito].reverse().find((x) => x.id === id);
    if (!l) return;
    l.qty -= 1;
    vibrar();
    cambioCarrito();
  };
  const agregar = ({ id, opcion = '', nota = '', qty = 1 }, { silencioso = false } = {}) => {
    const it = itemsPorId.get(id);
    if (!it || it.agotado) return toast('Ese platillo ya se acabó por hoy.');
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
    if (!silencioso) toast(`Agregado: ${qty > 1 ? `${qty} x ` : ''}${it.nombre}${opcion ? ` (${opcion})` : ''}`);
  };

  // ---------- grupo (estado; la lógica va más abajo) ----------
  let grupo = leer(`${K}grupo`, null);
  let personasGrupo = [];
  let grupoEnviado = null;
  let enLinea = true;
  let yoListo = false;
  const grupoActivo = () => Boolean(grupo && hayServidor());
  const otrosGrupo = () => (grupoActivo() ? personasGrupo.filter((p) => !p.yo) : []);

  const pintarContadores = () => {
    const otros = otrosGrupo();
    const piezas = piezasCarrito() + otros.reduce((s, p) => s + p.lineas.reduce((a, l) => a + l.qty, 0), 0);
    const total = totalCarrito() + otros.reduce((s, p) => s + subtotal(p.lineas), 0);
    const cont = $('#contador');
    cont.hidden = piezas === 0;
    cont.textContent = piezas;
    $('#flotante').hidden = piezas === 0 && !grupoActivo();
    $('#fl-cant').textContent = piezas;
    $('#fl-txt').textContent = grupoActivo() ? `Pedido en grupo · ${Math.max(1, personasGrupo.length)}` : 'Ver mi pedido';
    $('#fl-total').textContent = pesos(total);
    $('#total-transferir').textContent = pesos(total);
  };

  let tSync;
  const cambioCarrito = ({ desdeOtraPestana = false } = {}) => {
    carrito = carrito.filter((l) => l.qty > 0);
    if (!desdeOtraPestana) guardar(`${K}carrito`, carrito);
    pintarContadores();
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
    if (!desdeOtraPestana && grupoActivo()) {
      clearTimeout(tSync);
      tSync = setTimeout(sincronizar, 450);
    }
  };

  // ---------- menú ----------
  let obsChips;
  const pintarMenu = () => {
    const chips = $('#chips');
    const cuerpo = $('#menu-cuerpo');
    chips.replaceChildren();
    cuerpo.replaceChildren();
    categorias.forEach((cat) => {
      if (!cat.items.length) return;
      chips.append(h('a', { class: 'chip', href: `#cat-${cat.id}`, 'data-cat': cat.id }, cat.nombre));
      const items = cat.items.map((it) => {
        const ops = opcionesDe(it);
        const detalle = it.detalle ?? (ops.length ? `Elige ${ops.map((o) => o.titulo.toLowerCase()).join(' y ')}` : null);
        return h(
          'li',
          { class: `item${it.agotado ? ' agotado' : ''}`, 'data-buscar': normalizar(`${it.nombre} ${it.detalle ?? ''} ${ops.flatMap((o) => o.valores).join(' ')} ${cat.nombre}`) },
          h(
            'button',
            { type: 'button', class: 'item-info', 'aria-label': `${it.nombre}, ${pesos(it.precio)}${it.agotado ? ', se acabó' : '. Ver opciones'}`, onclick: () => !it.agotado && abrirItem(it, cat) },
            h(
              'span',
              { class: 'item-linea' },
              h('span', { class: 'item-nombre' }, it.nombre, it.destacado ? h('span', { class: 'item-sello' }, 'Favorito') : null),
              h('span', { class: 'item-puntos', 'aria-hidden': 'true' }),
              h('span', { class: 'item-precio' }, pesos(it.precio)),
            ),
            detalle ? h('span', { class: 'item-detalle' }, detalle) : null,
          ),
          it.agotado
            ? h('span', { class: 'item-agotado' }, 'Se acabó')
            : h(
                'div',
                { class: 'item-acc', 'data-id': it.id, 'data-opcion': ops.length ? 'si' : null },
                ops.length ? null : h('button', { type: 'button', class: 'item-menos', 'aria-label': `Quitar un ${it.nombre}`, onclick: () => quitarUno(it.id) }, '\u2212'),
                ops.length ? null : h('output', { class: 'item-cant', 'aria-live': 'polite' }, '0'),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'item-mas',
                    'data-id': it.id,
                    'aria-label': `Agregar ${it.nombre}`,
                    onclick: () => (ops.length ? abrirItem(it, cat) : agregar({ id: it.id }, { silencioso: true })),
                  },
                  '+',
                ),
              ),
        );
      });
      cuerpo.append(
        h(
          'article',
          { class: 'categoria revela', id: `cat-${cat.id}`, 'aria-labelledby': `t-${cat.id}` },
          h('h3', { class: 'cat-titulo', id: `t-${cat.id}` }, cat.nombre),
          cat.nota ? h('p', { class: 'cat-nota' }, cat.nota) : null,
          h('ul', { class: 'items' }, items),
        ),
      );
    });

    obsChips?.disconnect();
    obsChips = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          const id = e.target.id.replace('cat-', '');
          $$('.chip').forEach((c) => c.setAttribute('aria-current', String(c.dataset.cat === id)));
          // Solo se mueve la fila de chips, en horizontal. scrollIntoView también movía la
          // página y cortaba el desplazamiento del dedo en medio del menú.
          const chip = $(`.chip[data-cat="${id}"]`);
          const fila = chip?.parentElement;
          if (fila) fila.scrollTo({ left: chip.offsetLeft - (fila.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    $$('.categoria').forEach((c) => {
      obsChips.observe(c);
      obsRevela.observe(c);
    });
    $('#menu').classList.toggle('menu-vacio', !categorias.some((c) => c.items.length));
    buscar();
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
    $('#hi-opciones').replaceChildren(
      ...opcionesDe(it).map((o, gi) =>
        h(
          'fieldset',
          { class: 'hi-opciones' },
          h('legend', {}, `Elige ${o.titulo.toLowerCase()}`),
          h(
            'div',
            { class: 'hi-chips' },
            o.valores.map((v, i) => h('label', {}, h('input', { type: 'radio', name: `opcion-${gi}`, value: v, checked: i === 0 }), h('span', {}, v))),
          ),
        ),
      ),
    );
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
    const elegidas = opcionesDe(actual).map((_, gi) => $(`input[name="opcion-${gi}"]:checked`, hoja)?.value ?? '');
    agregar({ id: actual.id, opcion: textoOpcion(actual, elegidas), nota: $('#hi-nota').value, qty: cantHoja });
    hoja.returnValue = '';
  });

  // Cerrar hojas al tocar el fondo
  $$('dialog').forEach((d) =>
    d.addEventListener('click', (e) => {
      if (e.target === d) d.close('cerrar');
    }),
  );
  $('[data-cerrar-panel]').addEventListener('click', () => $('#panel-compartir').close());

  // ---------- horario en vivo ----------
  const pintarEstado = () => {
    const est = estadoDe(S.local);
    const otroEst = estadoDe(S.otro);
    const pill = $('#estado-pill');
    const tarjeta = $('#tarjeta-estado');
    let corto;
    let titulo;
    let detalle;
    if (est.abierto) {
      corto = `${S.local.corto} abierta`;
      titulo = `${S.local.nombre} abierta`;
      detalle = `Cierra a las ${formatoHora(est.cierra)}. Te quedan ${formatoFalta(est.faltaCierre)} para pedir.`;
    } else if (est.abre != null) {
      const cuando = est.enDias === 0 ? formatoHora(est.abre) : est.enDias === 1 ? 'mañana' : cuandoAbre(est).split(' a las')[0].replace('el ', '');
      corto = `Cerrado · abre ${cuando}`;
      titulo = est.cerradoHoy ? 'Hoy no abrimos' : 'Cerrado por ahora';
      detalle = `${est.cerradoHoy && S.local.motivoCierre ? `${S.local.motivoCierre}. ` : ''}Abrimos ${cuandoAbre(est)}. Puedes programar tu pedido.`;
    } else {
      corto = 'Cerrado';
      titulo = 'Cerrado';
      detalle = '';
    }
    [pill, tarjeta].forEach((e) => (e.dataset.abierto = est.abierto ? 'si' : 'no'));
    $('.estado-txt', pill).textContent = corto;
    $('#te-titulo').textContent = titulo;
    $('#te-detalle').textContent = detalle;

    const otro = $('#te-otro');
    if (otro) {
      otro.hidden = !otroEst.abierto || est.abierto;
      otro.href = `../${S.otro.ruta}`;
      $('span', otro).textContent = `Ahora está abierta la ${S.otro.nombre}`;
    }

    // Barra del día con los dos turnos.
    const [a, b] = [S.local, S.otro].sort((x, y) => x.horario.inicio - y.horario.inicio);
    const ini = a.horario.inicio;
    const fin = Math.max(a.horario.fin, b.horario.fin);
    const pct = (m) => ((Math.min(Math.max(m, ini), fin) - ini) / (fin - ini)) * 100;
    [a, b].forEach((l) => {
      const seg = $(`.te-seg[data-local="${l.id}"]`);
      if (!seg) return;
      seg.style.left = `${pct(l.horario.inicio)}%`;
      seg.style.width = `${pct(l.horario.fin) - pct(l.horario.inicio)}%`;
      seg.classList.toggle('propio', l.id === S.id);
    });
    const marcas = $('.te-marcas');
    if (marcas) {
      const puntos = [...new Set([ini, a.horario.fin, b.horario.inicio, fin])];
      marcas.replaceChildren(...puntos.map((m) => h('span', { style: `left:${pct(m)}%` }, formatoHora(m).replace(':00', ''))));
    }
    const marca = $('#te-ahora');
    marca.hidden = est.minutos < ini || est.minutos > fin;
    marca.style.left = `${pct(est.minutos)}%`;

    // Tarjetas de horario: este local y el otro.
    [S.local, S.otro].forEach((l) => {
      const t = $(`.turno[data-turno="${l.id}"]`);
      if (!t) return;
      const e = l.id === S.id ? est : otroEst;
      $('.turno-hora', t).replaceChildren(formatoHora(l.horario.inicio), h('span', {}, ' a '), formatoHora(l.horario.fin));
      const dias = $('.turno-dias', t);
      if (dias) dias.textContent = l.cerradoHoy === hoyLocal() ? 'Hoy no abre' : textoDias(l.horario.dias);
      t.classList.toggle('activo', e.abierto);
      $('.turno-estado', t).textContent = e.abierto ? `Abierta ahora · quedan ${formatoFalta(e.faltaCierre)}` : e.cerradoHoy ? 'Hoy no abre' : e.abre != null ? `Abre ${cuandoAbre(e)}` : '';
    });
    $$('[data-aviso-horario]').forEach(
      (el) =>
        (el.textContent = `${S.local.corto} ${formatoHora(S.local.horario.inicio).replace(':00', '')} a ${formatoHora(S.local.horario.fin).replace(':00', '')}`),
    );
    $('#menu-aviso').textContent = S.textoMenu(est, S.local);

    // Rango de la hora programada.
    const hora = $('#form-pedido').elements.hora;
    const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    hora.min = hhmm(S.local.horario.inicio);
    hora.max = hhmm(S.local.horario.fin);
    $('#hora-etiqueta').textContent = `Hora deseada (${formatoHora(S.local.horario.inicio)} a ${formatoHora(S.local.horario.fin)})`;
    return est;
  };

  // ---------- avisos del dueño ----------
  const pintarAvisos = () => {
    const hoy = hoyLocal();
    const lista = [];
    if (S.local.cerradoHoy === hoy) lista.push(`Hoy la ${S.local.nombre.toLowerCase()} no abre${S.local.motivoCierre ? `: ${S.local.motivoCierre}` : '.'}`);
    if (S.local.aviso && (!S.local.aviso.hasta || S.local.aviso.hasta >= hoy)) lista.push(S.local.aviso.texto);
    const caja = $('#avisos-dueno');
    caja.replaceChildren(...lista.map((t) => h('p', {}, t)));
    caja.hidden = !lista.length;
  };

  // ---------- ¿estoy cerca? ----------
  const distanciaKm = (p, q) => {
    const R = 6371;
    const rad = (g) => (g * Math.PI) / 180;
    const dLat = rad(q.lat - p.lat);
    const dLng = rad(q.lng - p.lng);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(p.lat)) * Math.cos(rad(q.lat)) * Math.sin(dLng / 2) ** 2;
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

  Object.entries(leer('lc-datos', {})).forEach(([k, v]) => {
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
    $$('.condicional', form).forEach((c) => c.classList.toggle('visible', [v.entrega, v.cuando, v.pago].includes(c.dataset.si)));
  };
  let confirmaFaltan = false;
  form.addEventListener('input', (e) => {
    e.target.removeAttribute('aria-invalid');
    $('#error-form').textContent = '';
    confirmaFaltan = false;
    actualizarCondicionales();
    const { cliente, telefono, entrega, direccion, referencias, pago } = valoresForm();
    guardar('lc-datos', { cliente, telefono, entrega, direccion, referencias, pago });
  });

  const pintarLineas = () => {
    $('#ca-lineas').replaceChildren(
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
          h('div', { class: 'ca-linea-info' }, h('b', {}, it.nombre), l.opcion ? h('small', {}, l.opcion) : null, l.nota ? h('small', {}, `Nota: ${l.nota}`) : null),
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
    const otros = otrosGrupo().filter((p) => p.lineas.length);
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
    if (!estadoDe(S.local).abierto) $('input[name="cuando"][value="programado"]', form).checked = true;
    pintarLineas();
    actualizarCondicionales();
    mostrarPaso(1);
    if (!dlg.open) dlg.showModal();
    if (grupoActivo()) refrescarGrupo();
  };
  $('#abrir-carrito').addEventListener('click', abrirCarrito);
  $('#flotante').addEventListener('click', abrirCarrito);
  $('[data-cerrar]', dlg).addEventListener('click', () => dlg.close());

  $('#btn-mi-ubicacion').addEventListener('click', async (e) => {
    const txt = $('span', e.currentTarget);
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
    if (v.entrega === 'domicilio' && !v.direccion?.trim() && !ubicacionEntrega) return marcar('direccion', 'Escribe tu dirección o adjunta tu ubicación.');
    if (v.cuando === 'programado') {
      if (!v.hora) return marcar('hora', 'Elige la hora a la que lo quieres.');
      const [hh, mm] = v.hora.split(':').map(Number);
      const min = hh * 60 + mm;
      const { inicio, fin } = S.local.horario;
      if (min < inicio || min > fin) return marcar('hora', `Elige una hora entre ${formatoHora(inicio)} y ${formatoHora(fin)}.`);
    }
    return true;
  };

  let mensajeActual = '';
  let pedidoActual = null;
  $('#btn-ticket').addEventListener('click', async () => {
    const v = valoresForm();
    if (!validar(v)) return;
    if (grupoActivo()) {
      await refrescarGrupo();
      if (grupoEnviado || !grupoActivo()) return;
      const faltan = otrosGrupo().filter((p) => !p.listo).map((p) => p.nombre);
      if (faltan.length && !confirmaFaltan) {
        confirmaFaltan = true;
        $('#error-form').textContent = `Todavía no terminan: ${faltan.join(', ')}. Si ya están todos, toca otra vez «Generar mi ticket».`;
        return;
      }
    }
    confirmaFaltan = false;
    const aLinea = (l) => {
      const it = itemsPorId.get(l.id);
      return { nombre: it.nombre, opcion: l.opcion, nota: l.nota, qty: l.qty, precio: it.precio };
    };
    const personas = grupoActivo()
      ? [{ nombre: grupo.nombre, lineas: carrito.map(aLinea) }, ...otrosGrupo().map((p) => ({ nombre: p.nombre, lineas: p.lineas }))].filter((p) => p.lineas.length)
      : null;
    pedidoActual = {
      folio: crearFolio(new Date(), S.ticket.prefijo),
      fecha: new Date(),
      subtitulo: S.ticket.subtitulo,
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
      origen: grupoActivo() ? 'Pedido en grupo' : origenActual(),
      lineas: carrito.map(aLinea),
      personas: personas && personas.length > 1 ? personas : null,
    };
    if (pedidoActual.personas) pedidoActual.lineas = pedidoActual.personas.flatMap((p) => p.lineas);
    const { texto, total } = crearTicket(pedidoActual);
    pedidoActual.total = total;
    mensajeActual = crearMensaje(pedidoActual, texto);
    const papel = $('#papel');
    papel.textContent = texto;
    $('#btn-enviar').href = S.demo ? '#' : urlWhatsApp(mensajeActual);
    mostrarPaso(2);
    papel.classList.remove('imprimiendo');
    void papel.offsetWidth;
    papel.classList.add('imprimiendo');
    vibrar([10, 40, 10, 40, 10]);
  });
  $('#btn-editar').addEventListener('click', () => mostrarPaso(1));
  $('#btn-enviar').addEventListener('click', (e) => {
    if (S.demo) {
      e.preventDefault();
      toast('Es un ejemplo: en el sitio real aquí se abre WhatsApp con el ticket.', 3500);
      return;
    }
    guardar(`${K}ultimo`, carrito);
    if (grupoActivo()) {
      marcarEnviado(grupo, pedidoActual.folio).catch(() => {});
      soltarGrupo();
    }
    carrito = [];
    cambioCarrito();
    $('#repetir').hidden = false;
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
    const otros = otrosGrupo();
    copiar(String(totalCarrito() + otros.reduce((s, p) => s + subtotal(p.lineas), 0)), 'Monto copiado');
  });

  // Repetir el último pedido
  const ultimo = () =>
    leer(`${K}ultimo`, []).filter((l) => itemsPorId.has(l.id) && !itemsPorId.get(l.id).agotado && opcionValida(itemsPorId.get(l.id), l.opcion));
  $('#repetir').hidden = ultimo().length === 0;
  $('#repetir').addEventListener('click', () => {
    const previo = ultimo();
    if (!previo.length) return toast('Lo de tu último pedido no está en el menú de hoy.');
    previo.forEach((l) => agregar(l, { silencioso: true }));
    abrirCarrito();
  });

  // Compartir el menú
  $('#compartir').addEventListener('click', () =>
    compartir({ cat: 'Compartir el menú', titulo: `Las Cazuelas · ${S.local.nombre}`, texto: S.compartirTexto, url: location.origin + location.pathname }),
  );

  // ---------- pedido en grupo ----------
  // Con servidor: cada quien agrega desde su celular y todos lo ven en vivo (cada 3 s).
  // Sin servidor: el pedido viaja en el enlace y cada quien lo vuelve a compartir.
  const lineaDeServidor = ([id, opcion, nota, qty]) => {
    const it = itemsPorId.get(id);
    if (!it) return null;
    return {
      id,
      nombre: it.nombre,
      opcion: opcionValida(it, opcion) ? String(opcion || '') : '',
      nota: String(nota || '').slice(0, 80),
      qty: Math.min(50, Math.max(1, Number(qty) | 0)),
      precio: it.precio,
    };
  };

  const pintarGrupo = () => {
    const dentro = grupoActivo() && !grupoEnviado;
    $('#grupo-fuera').hidden = dentro || Boolean(grupoEnviado);
    $('#grupo-dentro').hidden = !dentro;
    $('#grupo-enviado').hidden = !grupoEnviado;
    if (grupoEnviado) {
      const hora = new Date(grupoEnviado.momento).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
      $('#grupo-enviado-txt').textContent = `${grupoEnviado.nombre} ya envió el pedido del grupo a las ${hora} (folio ${grupoEnviado.folio}). Lo tuyo iba incluido.`;
      return;
    }
    if (!dentro) return;
    const vivo = $('#grupo-vivo');
    vivo.classList.toggle('caido', !enLinea);
    $('span', vivo).textContent = enLinea ? 'En vivo' : 'Sin conexión';
    const yo = {
      nombre: grupo.nombre,
      yo: true,
      listo: yoListo,
      lineas: carrito.map((l) => ({ ...l, nombre: itemsPorId.get(l.id).nombre, precio: itemsPorId.get(l.id).precio })),
    };
    const lista = [yo, ...otrosGrupo()];
    const listos = lista.filter((p) => p.listo).length;
    $('#grupo-resumen').textContent = `${lista.length} ${lista.length === 1 ? 'persona' : 'personas'} · ${listos} ${listos === 1 ? 'lista' : 'listas'}${lista.length === 1 ? ' · invita a los demás' : ''}`;
    const btnListo = $('#btn-listo');
    btnListo.setAttribute('aria-pressed', String(yoListo));
    btnListo.textContent = yoListo ? 'Listo, ya terminé' : 'Ya terminé';
    $('#grupo-personas').replaceChildren(
      ...lista.map((p) =>
        h(
          'li',
          { class: `${p.yo ? 'yo' : ''}${p.listo ? ' listo' : ''}` },
          h('span', { class: 'gp-avatar', 'aria-hidden': 'true' }, p.nombre.slice(0, 1).toUpperCase()),
          h(
            'span',
            { class: 'gp-info' },
            h('b', {}, p.yo ? `${p.nombre} (tú)` : p.nombre, p.listo ? h('span', { class: 'gp-listo' }, 'Listo') : null),
            h('small', {}, p.lineas.length ? p.lineas.map((l) => `${l.qty} ${l.nombre}${l.opcion ? ` (${l.opcion})` : ''}`).join(', ') : 'Todavía eligiendo...'),
          ),
          h('span', { class: 'gp-total' }, pesos(subtotal(p.lineas))),
        ),
      ),
    );
  };

  let tPoll;
  const pararVigilancia = () => clearInterval(tPoll);
  // Deja el grupo en este teléfono (sin borrar lo del servidor).
  const soltarGrupo = () => {
    grupo = null;
    personasGrupo = [];
    yoListo = false;
    guardar(`${K}grupo`, null);
    pararVigilancia();
  };

  const alEnviarseGrupo = (env) => {
    grupoEnviado = env;
    guardar(`${K}ultimo`, carrito);
    carrito = [];
    soltarGrupo();
    cambioCarrito();
    toast(`${env.nombre} ya envió el pedido del grupo.`, 4000);
    abrirCarrito();
  };

  const refrescarGrupo = async () => {
    if (!grupoActivo()) return;
    try {
      const r = await leerGrupo(grupo);
      if (!grupoActivo()) return;
      if (r.enviado) return alEnviarseGrupo(r.enviado);
      personasGrupo = (r.personas || []).map((f) => ({ nombre: f.nombre, yo: f.yo, listo: f.listo, lineas: (f.lineas || []).map(lineaDeServidor).filter(Boolean) }));
      enLinea = true;
    } catch {
      enLinea = false;
    }
    pintarContadores();
    if (dlg.open) pintarLineas();
  };

  async function sincronizar() {
    if (!grupoActivo()) return;
    try {
      await guardarMias(grupo, carrito, yoListo);
      enLinea = true;
    } catch (e) {
      if (/enviado/.test(e.message)) return refrescarGrupo();
      if (/grupo lleno/.test(e.message)) {
        toast('Ese grupo ya está lleno (20 personas).', 3500);
        soltarGrupo();
        cambioCarrito();
        return;
      }
      enLinea = false;
    }
    refrescarGrupo();
  }

  const vigilar = () => {
    pararVigilancia();
    if (!grupoActivo()) return;
    tPoll = setInterval(() => document.visibilityState === 'visible' && refrescarGrupo(), 3000);
    refrescarGrupo();
  };

  const enlaceGrupo = () => {
    const url = new URL(location.origin + location.pathname);
    url.searchParams.set('g', grupo.codigo);
    return url.href;
  };
  const invitar = () =>
    compartir({
      cat: 'Invitar al pedido en grupo',
      titulo: 'Invita a los que van a pedir',
      texto: `${grupo.nombre} está armando un pedido en grupo de Las Cazuelas (${S.local.nombre}). Entra, agrega lo tuyo y lo vemos todos en vivo:`,
      url: enlaceGrupo(),
    });

  // Pide el nombre y resuelve con él, o con null si cancela.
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

  // Enter en el nombre = aceptar (si no, el navegador usa el primer botón, «Ahora no»).
  $('#form-unirse').addEventListener('submit', (e) => {
    e.preventDefault();
    const no = e.submitter?.value === 'no';
    if (!no && !$('#un-nombre').value.trim()) return $('#un-nombre').focus();
    $('#unirse').close(no ? 'no' : 'si');
  });
  $('#un-nombre').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if ($('#un-nombre').value.trim()) $('#unirse').close('si');
  });

  // Entra al grupo; si el servidor no responde, no deja un grupo a medias.
  const entrarAGrupo = async (codigo, nombre) => {
    const g = { codigo, token: nuevoToken(), nombre };
    try {
      await guardarMias(g, carrito, false);
    } catch (e) {
      if (/grupo lleno/.test(e.message)) toast('Ese grupo ya está lleno (20 personas).', 3500);
      else if (/enviado/.test(e.message)) toast('Ese pedido en grupo ya se envió.', 3500);
      else if (!carrito.length) toast('No hay conexión con el pedido en grupo. Intenta de nuevo en un momento.', 3500);
      return false;
    }
    grupo = g;
    grupoEnviado = null;
    yoListo = false;
    enLinea = true;
    guardar(`${K}grupo`, grupo);
    if (!form.elements.cliente.value.trim()) form.elements.cliente.value = nombre;
    vigilar();
    cambioCarrito();
    return true;
  };

  // Respaldo sin servidor: el pedido viaja en el enlace (base64 URL).
  const aBase64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const deBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
  const compartirPorEnlace = (nombre = '') => {
    if (!carrito.length) return toast('Agrega algo primero y luego compártelo.');
    const quien = (nombre || form.elements.cliente.value).trim().slice(0, 30);
    const url = new URL(location.origin + location.pathname);
    url.searchParams.set('o', 'grupo');
    url.searchParams.set('pedido', aBase64(JSON.stringify(carrito.map((l) => [l.id, l.opcion, l.nota, l.qty]))));
    if (quien) url.searchParams.set('de', quien);
    compartir({
      cat: 'Pedido en grupo',
      titulo: 'Comparte tu pedido',
      texto: `${quien || 'Alguien'} está armando un pedido de Las Cazuelas. Abre el enlace, agrega lo tuyo y mándalo:`,
      url: url.href,
    });
  };

  $('#btn-grupo').addEventListener('click', async () => {
    if (!hayServidor()) return compartirPorEnlace();
    const nombre = await pedirNombre({
      cat: 'Nuevo pedido en grupo',
      titulo: '¿Cómo te llamas?',
      detalle: 'Te damos un enlace para invitar a los demás. Cada quien agrega lo suyo y aquí lo ven todos en vivo.',
      boton: 'Crear e invitar',
    });
    if (!nombre) return;
    const btn = $('#btn-grupo');
    btn.disabled = true;
    const ok = await entrarAGrupo(nuevoCodigo(), nombre);
    btn.disabled = false;
    if (ok) invitar();
    else if (carrito.length) {
      toast('El pedido en vivo no responde: comparte tu pedido con este enlace.', 3500);
      compartirPorEnlace(nombre);
    }
  });
  $('#btn-invitar').addEventListener('click', invitar);
  $('#btn-listo').addEventListener('click', () => {
    yoListo = !yoListo;
    vibrar(15);
    pintarGrupo();
    sincronizar();
  });
  $('#btn-salir-grupo').addEventListener('click', () => {
    const g = grupo;
    soltarGrupo();
    cambioCarrito();
    toast('Saliste del pedido en grupo');
    if (g) salirGrupo(g).catch(() => {});
  });
  $('#btn-grupo-ok').addEventListener('click', () => {
    grupoEnviado = null;
    pintarLineas();
  });

  // Llegó con enlace de grupo en vivo (?g=)
  const codigoInvitacion = params.get('g');
  if (codigoValido(codigoInvitacion)) {
    params.delete('g');
    params.set('o', 'grupo');
    history.replaceState(null, '', `${location.pathname}?${params}${location.hash}`);
    sesion.set('lc-origen', 'grupo');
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
        if (grupo) soltarGrupo();
        if (await entrarAGrupo(codigoInvitacion, nombre)) toast(`Entraste al grupo. Agrega lo tuyo, ${nombre}.`, 3200);
      }, 300);
    }
  } else if (grupo) vigilar();

  // Respaldo: llegó con el pedido dentro del enlace (?pedido=)
  const pedidoCompartido = params.get('pedido');
  if (pedidoCompartido) {
    try {
      let n = 0;
      JSON.parse(deBase64(pedidoCompartido)).forEach((arr) => {
        const l = lineaDeServidor(arr);
        if (!l || itemsPorId.get(l.id).agotado) return;
        const nueva = { id: l.id, opcion: l.opcion, nota: l.nota, qty: l.qty };
        const existe = carrito.find((x) => claveLinea(x) === claveLinea(nueva));
        if (existe) existe.qty = Math.max(existe.qty, nueva.qty);
        else carrito.push(nueva);
        n += nueva.qty;
      });
      const de = (params.get('de') || '').slice(0, 30);
      setTimeout(() => toast(n ? `Se agregaron ${n} artículos${de ? ` del pedido de ${de}` : ''}. Suma lo tuyo.` : 'Lo de ese pedido ya no está en el menú.', 3200), 600);
    } catch {
      setTimeout(() => toast('Ese enlace de pedido no se pudo leer.'), 600);
    }
    params.delete('pedido');
    params.delete('de');
    history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash}`);
  }

  // El carrito se sincroniza al momento entre pestañas del mismo teléfono.
  addEventListener('storage', (e) => {
    if (e.key === `${K}carrito`) {
      carrito = leer(`${K}carrito`, []).filter((l) => itemsPorId.has(l.id));
      cambioCarrito({ desdeOtraPestana: true });
    }
    if (e.key === `${K}grupo`) {
      grupo = leer(`${K}grupo`, null);
      vigilar();
      cambioCarrito({ desdeOtraPestana: true });
    }
  });

  // ---------- buscador del menú ----------
  function buscar() {
    const q = normalizar($('#buscar').value.trim());
    let hay = 0;
    $$('.categoria').forEach((cat) => {
      let visibles = 0;
      $$('.item', cat).forEach((it) => {
        const ok = !q || q.split(/\s+/).every((p) => it.dataset.buscar.includes(p));
        it.hidden = !ok;
        if (ok) visibles += 1;
      });
      cat.hidden = visibles === 0;
      if (visibles && q) cat.classList.add('vista');
      hay += visibles;
    });
    $('#sin-resultados').hidden = hay > 0 || !q;
    $('#chips').hidden = Boolean(q);
  }
  $('#buscar').addEventListener('input', buscar);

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

  // ---------- ¿Qué como hoy? ----------
  let elegido = null;
  $('#btn-ruleta')?.addEventListener('click', (e) => {
    const platillos = categorias
      .filter((c) => !(S.ruletaExcluye ?? []).includes(c.id))
      .flatMap((c) => c.items.filter((it) => !it.agotado).map((it) => ({ it, cat: c })));
    if (!platillos.length) return toast('Todavía no hay platillos para girar.');
    const btn = e.currentTarget;
    const plato = $('#ruleta-plato');
    const agregarBtn = $('#btn-ruleta-agregar');
    btn.disabled = true;
    agregarBtn.hidden = true;
    plato.classList.remove('listo');
    plato.classList.add('girando');
    const pasos = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 16;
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
  $('#btn-ruleta-agregar')?.addEventListener('click', () => {
    if (!elegido) return;
    if (opcionesDe(elegido.it).length) abrirItem(elegido.it, elegido.cat);
    else agregar({ id: elegido.it.id });
  });

  // ---------- menú y ajustes en vivo ----------
  // Si el dueño cambia algo en el panel (se acabó un platillo, nuevo precio, aviso), se ve sin recargar.
  const ponerMenu = (nuevas) => {
    categorias = nuevas;
    itemsPorId = indexar(categorias);
    const quitados = [];
    carrito = carrito.filter((l) => {
      const it = itemsPorId.get(l.id);
      const ok = it && !it.agotado && opcionValida(it, l.opcion);
      if (!ok) quitados.push(it?.nombre ?? 'un platillo');
      return ok;
    });
    pintarMenu();
    cambioCarrito();
    if (quitados.length) toast(`Se acabó: ${[...new Set(quitados)].join(', ')}. Lo quitamos de tu pedido.`, 4500);
    S.alCambiarMenu?.(categorias);
  };
  let firma = JSON.stringify([S.local, S.otro, categorias]);
  const recargar = async () => {
    if (!S.recargar) return;
    const r = await S.recargar();
    if (!r) return;
    const nueva = JSON.stringify([r.local, r.otro, r.categorias]);
    if (nueva === firma) return;
    const cambioMenu = JSON.stringify(r.categorias) !== JSON.stringify(categorias);
    firma = nueva;
    S.local = r.local;
    S.otro = r.otro;
    pintarEstado();
    pintarAvisos();
    if (cambioMenu) {
      ponerMenu(r.categorias);
      toast('El menú se acaba de actualizar.');
    }
  };
  setInterval(() => document.visibilityState === 'visible' && recargar(), 60000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    recargar();
    refrescarGrupo();
  });

  // ---------- sin señal: guarda el sitio en el teléfono ----------
  if ('serviceWorker' in navigator && !S.demo) {
    addEventListener('load', () => navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {}));
  }

  // Aparición al hacer scroll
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
  pintarMenu();
  pintarEstado();
  pintarAvisos();
  setInterval(pintarEstado, 30000);
  cambioCarrito();

  return { ponerMenu, toast, abrirCarrito };
};
