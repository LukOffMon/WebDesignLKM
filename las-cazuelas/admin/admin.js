import { h, $, $$, toast, pesos } from '../comun/app.js';
import { rpc } from '../comun/nube.js';
import { limpiarCarta, slug } from '../comun/carta.js';
import { LOCALES, aHHMM } from '../comun/negocio.js';
import { DIAS_CORTOS } from '../comun/horario.js';
import { categorias as cartaOriginal } from '../cenaduria/menu.js';

// Panel del dueño. Todo se guarda con las funciones lc_admin_* de supabase/cazuelas.sql,
// que revisan la sesión en el servidor: esta página no tiene ningún permiso por sí sola.

const TOKEN = 'lca-token';
let token = localStorage.getItem(TOKEN);
let datos = null; // { hoy, ajustes, menus: [{ fecha, datos, actualizado }] }
let sucio = false;

const llamar = async (fn, args = {}) => {
  try {
    return await rpc(fn, { p_token: token, ...args }, { timeout: 12000 });
  } catch (e) {
    if (/sesion/.test(e.message)) {
      salir('Tu sesión terminó. Vuelve a entrar.');
      throw e;
    }
    toast(e.name === 'AbortError' || e instanceof TypeError ? 'Sin conexión. No se guardó; intenta de nuevo.' : `No se pudo: ${e.message}`, 4000);
    throw e;
  }
};

// ---------- entrar / salir ----------
const mostrar = (app) => {
  $('#vista-entrar').hidden = app;
  $('#vista-app').hidden = !app;
};
const salir = (msg) => {
  if (token) rpc('lc_admin_salir', { p_token: token }).catch(() => {});
  token = null;
  localStorage.removeItem(TOKEN);
  mostrar(false);
  $('#error-entrar').textContent = msg || '';
};
$('#form-entrar').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('button', e.target);
  btn.disabled = true;
  $('#error-entrar').textContent = '';
  try {
    token = await rpc('lc_admin_entrar', { p_clave: e.target.elements.clave.value });
    localStorage.setItem(TOKEN, token);
    e.target.reset();
    await cargar();
  } catch (err) {
    $('#error-entrar').textContent = /espera/.test(err.message)
      ? 'Demasiados intentos. Espera 15 minutos.'
      : /clave/.test(err.message)
        ? 'Esa clave no es. Revisa mayúsculas y puntos.'
        : 'No hay conexión con el servidor. Intenta de nuevo.';
  } finally {
    btn.disabled = false;
  }
});
$('#btn-salir').addEventListener('click', () => salir('Sesión cerrada.'));
addEventListener('beforeunload', (e) => {
  if (sucio) e.preventDefault();
});

const cargar = async () => {
  datos = await llamar('lc_admin_leer');
  mostrar(true);
  pintarDias();
  elegirDia(diaActual ?? datos.hoy);
  pintarHorarios();
  abrirCarta(cartaActual);
};

// ---------- navegación ----------
$$('[data-ir]').forEach((b) =>
  b.addEventListener('click', () => {
    $$('[data-ir]').forEach((x) => x.setAttribute('aria-current', String(x === b)));
    $$('.vista').forEach((v) => (v.hidden = v.dataset.vista !== b.dataset.ir));
    scrollTo(0, 0);
  }),
);

// ---------- fechas ----------
const sumarDias = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
const etiquetaDia = (iso) => {
  if (iso === datos.hoy) return 'Hoy';
  if (iso === sumarDias(datos.hoy, 1)) return 'Mañana';
  if (iso === sumarDias(datos.hoy, -1)) return 'Ayer';
  const [y, m, d] = iso.split('-').map(Number);
  const f = new Date(Date.UTC(y, m - 1, d, 12));
  return `${DIAS_CORTOS[f.getUTCDay()]} ${d}`;
};
const fechaLarga = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
};
const menuDe = (iso) => datos.menus.find((m) => m.fecha === iso);

// ---------- editor de carta (sirve para el menú del día y para las cartas fijas) ----------
// Trabaja sobre un arreglo de categorías y avisa con alCambiar() en cada cambio.
const opcionesATexto = (ops = []) => ops.map((o) => `${o.titulo}: ${o.valores.join(', ')}`).join('\n');
const textoAOpciones = (t) =>
  t
    .split('\n')
    .map((l) => {
      const [titulo, resto] = l.split(':');
      return resto ? { titulo: titulo.trim(), valores: resto.split(',').map((v) => v.trim()).filter(Boolean) } : null;
    })
    .filter((o) => o?.titulo && o.valores.length);

const mover = (arr, i, d) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
};

const editorCarta = (cont, cats, alCambiar, { alAgotar, conOpciones = true } = {}) => {
  const repintar = () => pintar();
  const cambio = (pinta = false) => {
    alCambiar();
    if (pinta) repintar();
  };
  const pintar = () => {
    cont.replaceChildren(
      ...cats.map((cat, ci) =>
        h(
          'div',
          { class: 'tarjeta cat-ed' },
          h(
            'div',
            { class: 'cat-ed-cabeza' },
            h('input', {
              class: 'cat-ed-nombre',
              value: cat.nombre,
              maxlength: 60,
              'aria-label': 'Nombre de la categoría',
              oninput: (e) => {
                cat.nombre = e.target.value;
                cambio();
              },
            }),
            h('button', { type: 'button', class: 'ico', 'aria-label': 'Subir categoría', onclick: () => (mover(cats, ci, -1), cambio(true)) }, '\u2191'),
            h('button', { type: 'button', class: 'ico', 'aria-label': 'Bajar categoría', onclick: () => (mover(cats, ci, 1), cambio(true)) }, '\u2193'),
            h(
              'button',
              {
                type: 'button',
                class: 'ico peligro',
                'aria-label': 'Quitar categoría',
                onclick: () => {
                  if (cat.items.length && !confirm(`¿Quitar «${cat.nombre}» con sus ${cat.items.length} platillos?`)) return;
                  cats.splice(ci, 1);
                  cambio(true);
                },
              },
              '\u00d7',
            ),
          ),
          h('input', {
            class: 'cat-ed-nota',
            value: cat.nota ?? '',
            maxlength: 140,
            placeholder: 'Nota de la categoría (opcional)',
            oninput: (e) => {
              cat.nota = e.target.value;
              cambio();
            },
          }),
          h(
            'ul',
            { class: 'items-ed' },
            cat.items.map((it, ii) => {
              const mas = h(
                'div',
                { class: 'item-ed-mas', hidden: true },
                h(
                  'label',
                  { class: 'campo' },
                  h('span', {}, 'Descripción (opcional)'),
                  h('input', {
                    value: it.detalle ?? '',
                    maxlength: 140,
                    oninput: (e) => {
                      it.detalle = e.target.value;
                      cambio();
                    },
                  }),
                ),
                conOpciones
                  ? h(
                      'label',
                      { class: 'campo' },
                      h('span', {}, 'Opciones para elegir (una línea por grupo, ej. «Salsa: roja, verde»)'),
                      h('textarea', {
                        rows: 2,
                        oninput: (e) => {
                          it.opciones = textoAOpciones(e.target.value);
                          cambio();
                        },
                      }, opcionesATexto(it.opciones)),
                    )
                  : null,
                h(
                  'div',
                  { class: 'fila-botones' },
                  h('label', { class: 'interruptor' }, h('input', { type: 'checkbox', checked: Boolean(it.destacado), onchange: (e) => ((it.destacado = e.target.checked), cambio()) }), h('span', {}, 'Favorito')),
                  h('button', { type: 'button', class: 'ico', 'aria-label': 'Subir', onclick: () => (mover(cat.items, ii, -1), cambio(true)) }, '\u2191'),
                  h('button', { type: 'button', class: 'ico', 'aria-label': 'Bajar', onclick: () => (mover(cat.items, ii, 1), cambio(true)) }, '\u2193'),
                  h('button', { type: 'button', class: 'enlace peligro', onclick: () => (cat.items.splice(ii, 1), cambio(true)) }, 'Quitar platillo'),
                ),
              );
              return h(
                'li',
                { class: `item-ed${it.agotado ? ' agotado' : ''}` },
                h(
                  'div',
                  { class: 'item-ed-fila' },
                  h('input', {
                    class: 'item-ed-nombre',
                    value: it.nombre,
                    maxlength: 80,
                    placeholder: 'Nombre del platillo',
                    'aria-label': 'Nombre del platillo',
                    'data-nuevo': it._nuevo ? 'si' : null,
                    oninput: (e) => {
                      it.nombre = e.target.value;
                      cambio();
                    },
                  }),
                  h(
                    'label',
                    { class: 'item-ed-precio' },
                    h('span', { 'aria-hidden': 'true' }, '$'),
                    h('input', {
                      type: 'number',
                      inputmode: 'decimal',
                      min: 0,
                      step: 0.5,
                      value: it.precio ?? '',
                      placeholder: '0',
                      'aria-label': `Precio de ${it.nombre || 'platillo'}`,
                      oninput: (e) => {
                        it.precio = e.target.value === '' ? '' : Number(e.target.value);
                        cambio();
                      },
                    }),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'agotar',
                      'aria-pressed': String(Boolean(it.agotado)),
                      onclick: (e) => {
                        it.agotado = !it.agotado;
                        e.currentTarget.setAttribute('aria-pressed', String(it.agotado));
                        e.currentTarget.closest('.item-ed').classList.toggle('agotado', it.agotado);
                        e.currentTarget.textContent = it.agotado ? 'Se acabó' : 'Hay';
                        cambio();
                        alAgotar?.(it);
                      },
                    },
                    it.agotado ? 'Se acabó' : 'Hay',
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'ico',
                      'aria-label': 'Más opciones del platillo',
                      onclick: () => (mas.hidden = !mas.hidden),
                    },
                    '\u22ef',
                  ),
                ),
                mas,
              );
            }),
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'btn btn-linea btn-chico',
              onclick: () => {
                cat.items.push({ nombre: '', precio: '', _nuevo: true });
                cambio(true);
                $$('[data-nuevo="si"]', cont).at(-1)?.focus();
              },
            },
            '+ Agregar platillo',
          ),
        ),
      ),
      h(
        'button',
        {
          type: 'button',
          class: 'btn btn-linea btn-ancho nueva-cat',
          onclick: () => {
            const nombre = prompt('Nombre de la nueva categoría (ej. Antojitos)');
            if (!nombre?.trim()) return;
            cats.push({ id: slug(nombre), nombre: nombre.trim(), items: [] });
            cambio(true);
          },
        },
        '+ Nueva categoría',
      ),
    );
    cats.forEach((c) => c.items.forEach((it) => delete it._nuevo));
  };
  pintar();
  return { repintar };
};

// Antes de guardar: quita renglones vacíos y avisa si falta un precio.
const prepararCarta = (cats) => {
  const faltan = [];
  const limpias = cats.map((c) => ({
    ...c,
    items: c.items.filter((it) => {
      if (!it.nombre?.trim()) return false;
      if (it.precio === '' || it.precio == null || Number.isNaN(Number(it.precio))) faltan.push(it.nombre.trim());
      return true;
    }),
  }));
  return { faltan, carta: limpiarCarta(limpias) };
};

// ---------- menú del día ----------
let diaActual = null;
let borrador = null; // { nota, corrida, categorias }
const PLANTILLA = () => ({
  nota: '',
  corrida: { activa: false, precio: '', incluye: '' },
  categorias: [
    { id: 'sopas', nombre: 'Sopas y caldos', items: [] },
    { id: 'guisados', nombre: 'Guisados', nota: 'La orden lleva arroz, frijoles y tortillas.', items: [] },
    { id: 'postres', nombre: 'Postres', items: [] },
  ],
});
const copia = (o) => JSON.parse(JSON.stringify(o));

const pintarDias = () => {
  const dias = [-1, 0, 1, 2, 3, 4, 5, 6].map((n) => sumarDias(datos.hoy, n));
  $('#dias').replaceChildren(
    ...dias.map((iso) =>
      h(
        'button',
        { type: 'button', class: 'dia', role: 'tab', 'aria-selected': String(iso === diaActual), 'data-publicado': menuDe(iso) ? 'si' : null, onclick: () => elegirDia(iso) },
        h('b', {}, etiquetaDia(iso)),
        h('small', {}, menuDe(iso) ? 'Publicado' : 'Sin menú'),
      ),
    ),
  );
  const previos = datos.menus.filter((m) => m.fecha !== diaActual).sort((a, b) => b.fecha.localeCompare(a.fecha));
  $('#copiar-de').replaceChildren(
    ...(previos.length ? previos.map((m) => h('option', { value: m.fecha }, `${etiquetaDia(m.fecha)} · ${fechaLarga(m.fecha)}`)) : [h('option', { value: '' }, 'Todavía no hay menús publicados')]),
  );
};

const pintarEstadoDia = () => {
  const m = menuDe(diaActual);
  const caja = $('#estado-dia');
  const hora = m ? new Date(m.actualizado).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }) : '';
  caja.dataset.tipo = sucio ? 'cambios' : m ? 'ok' : 'nada';
  caja.textContent = sucio
    ? 'Tienes cambios sin publicar. Los clientes todavía ven la versión anterior.'
    : m
      ? `Publicado para el ${fechaLarga(diaActual)} (a las ${hora}).${diaActual === datos.hoy ? ' Lo que marques como «Se acabó» se guarda al instante.' : ''}`
      : diaActual === datos.hoy
        ? 'Hoy no hay menú publicado: los clientes ven «el menú de hoy todavía no se publica».'
        : `Sin menú para el ${fechaLarga(diaActual)}.`;
  $('#btn-publicar').textContent = m ? 'Publicar cambios' : 'Publicar menú';
  $('#btn-borrar-dia').hidden = !m;
  $('#p-estado').textContent = sucio ? 'Sin publicar' : '';
};

let editorDia;
const marcarSucio = () => {
  sucio = true;
  try {
    localStorage.setItem(`lca-borrador-${diaActual}`, JSON.stringify(borrador));
  } catch {
    /* sin espacio */
  }
  pintarEstadoDia();
};

const pintarBorrador = () => {
  $('#nota-dia').value = borrador.nota ?? '';
  const c = borrador.corrida ?? (borrador.corrida = { activa: false, precio: '', incluye: '' });
  $('#corrida-activa').checked = Boolean(c.activa);
  $('#corrida-precio').value = c.precio ?? '';
  $('#corrida-incluye').value = c.incluye ?? '';
  $('#corrida-agotada').checked = Boolean(c.agotado);
  $('#corrida-campos').hidden = !c.activa;
  editorDia = editorCarta($('#editor-dia'), borrador.categorias, () => {
    marcarSucio();
    pintarFrecuentes();
  }, { alAgotar: agotarAlInstante });
  pintarFrecuentes();
  pintarEstadoDia();
};

const elegirDia = (iso) => {
  if (sucio && diaActual && iso !== diaActual && !confirm('Tienes cambios sin publicar en este día. ¿Cambiar de día y descartarlos?')) return;
  diaActual = iso;
  sucio = false;
  const guardado = (() => {
    try {
      return JSON.parse(localStorage.getItem(`lca-borrador-${iso}`) || 'null');
    } catch {
      return null;
    }
  })();
  const pub = menuDe(iso)?.datos;
  borrador = copia(pub ?? PLANTILLA());
  if (guardado && JSON.stringify(guardado) !== JSON.stringify(pub) && confirm('Encontramos cambios que no alcanzaste a publicar en este día. ¿Recuperarlos?')) {
    borrador = guardado;
    sucio = true;
  } else localStorage.removeItem(`lca-borrador-${iso}`);
  pintarDias();
  pintarBorrador();
};

// Platillos de los últimos 60 días, para agregarlos con un toque.
const pintarFrecuentes = () => {
  const presentes = new Set(borrador.categorias.flatMap((c) => c.items.map((i) => slug(i.nombre || ''))));
  const cuenta = new Map();
  datos.menus.forEach((m) =>
    (m.datos.categorias ?? []).forEach((c) =>
      c.items.forEach((it) => {
        const k = `${c.id}|${slug(it.nombre)}`;
        const prev = cuenta.get(k);
        cuenta.set(k, { cat: c, it, n: (prev?.n ?? 0) + 1, fecha: m.fecha > (prev?.fecha ?? '') ? m.fecha : prev.fecha });
      }),
    ),
  );
  const lista = [...cuenta.values()].filter((x) => !presentes.has(slug(x.it.nombre))).sort((a, b) => b.n - a.n || b.fecha.localeCompare(a.fecha)).slice(0, 18);
  const caja = $('#frecuentes');
  caja.hidden = !lista.length;
  caja.replaceChildren(
    h('p', { class: 'frecuentes-titulo' }, 'Agregar con un toque (platillos que has tenido)'),
    h(
      'div',
      { class: 'chips-ed' },
      lista.map((x) =>
        h(
          'button',
          {
            type: 'button',
            class: 'chip-ed',
            onclick: () => {
              let cat = borrador.categorias.find((c) => c.id === x.cat.id);
              if (!cat) borrador.categorias.push((cat = { id: x.cat.id, nombre: x.cat.nombre, items: [] }));
              cat.items.push({ id: x.it.id, nombre: x.it.nombre, precio: x.it.precio, detalle: x.it.detalle, opciones: x.it.opciones });
              editorDia.repintar();
              marcarSucio();
              pintarFrecuentes();
              toast(`Agregado: ${x.it.nombre} · ${pesos(x.it.precio)}`);
            },
          },
          `+ ${x.it.nombre}`,
          h('small', {}, pesos(x.it.precio)),
        ),
      ),
    ),
  );
};

// «Se acabó» en el menú de hoy ya publicado: se guarda al momento, sin tocar lo demás del borrador.
const agotarAlInstante = async (it) => {
  const pub = menuDe(diaActual);
  if (!pub || diaActual !== datos.hoy || !it.id) return;
  const copiaPub = copia(pub.datos);
  const enPub = copiaPub.categorias?.flatMap((c) => c.items).find((x) => x.id === it.id);
  if (!enPub) return;
  enPub.agotado = it.agotado || undefined;
  try {
    pub.actualizado = await llamar('lc_admin_menu', { p_fecha: diaActual, p_datos: copiaPub });
    pub.datos = copiaPub;
    if (JSON.stringify(copiaPub) === JSON.stringify(normalizarBorrador().menu)) {
      sucio = false;
      localStorage.removeItem(`lca-borrador-${diaActual}`);
    }
    pintarEstadoDia();
    toast(it.agotado ? `Listo: «${it.nombre}» aparece como «Se acabó».` : `Listo: «${it.nombre}» vuelve a estar disponible.`);
  } catch {
    /* llamar ya avisó */
  }
};

$('#nota-dia').addEventListener('input', (e) => {
  borrador.nota = e.target.value;
  marcarSucio();
});
$('#corrida-activa').addEventListener('change', (e) => {
  borrador.corrida.activa = e.target.checked;
  $('#corrida-campos').hidden = !e.target.checked;
  marcarSucio();
});
$('#corrida-precio').addEventListener('input', (e) => {
  borrador.corrida.precio = e.target.value === '' ? '' : Number(e.target.value);
  marcarSucio();
});
$('#corrida-incluye').addEventListener('input', (e) => {
  borrador.corrida.incluye = e.target.value;
  marcarSucio();
});
$('#corrida-agotada').addEventListener('change', (e) => {
  borrador.corrida.agotado = e.target.checked || undefined;
  marcarSucio();
});

const normalizarBorrador = () => {
  const { faltan, carta } = prepararCarta(borrador.categorias);
  const c = borrador.corrida ?? {};
  return {
    faltan,
    menu: {
      nota: (borrador.nota ?? '').trim().slice(0, 160) || undefined,
      corrida: c.activa ? { activa: true, precio: Number(c.precio) || 0, incluye: (c.incluye ?? '').trim().slice(0, 140), agotado: c.agotado || undefined } : { activa: false },
      categorias: carta,
    },
  };
};

$('#btn-publicar').addEventListener('click', async (e) => {
  const { faltan, menu } = normalizarBorrador();
  if (faltan.length) return toast(`Falta el precio de: ${faltan.join(', ')}`, 4000);
  if (menu.corrida.activa && !(menu.corrida.precio > 0)) return toast('Pon el precio de la comida corrida.', 4000);
  if (!menu.corrida.activa && !menu.categorias.some((c) => c.items.length)) return toast('El menú está vacío. Agrega al menos un platillo.', 4000);
  const btn = e.currentTarget;
  btn.disabled = true;
  try {
    const cuando = await llamar('lc_admin_menu', { p_fecha: diaActual, p_datos: menu });
    const m = menuDe(diaActual);
    if (m) Object.assign(m, { datos: menu, actualizado: cuando });
    else datos.menus.push({ fecha: diaActual, datos: menu, actualizado: cuando });
    sucio = false;
    localStorage.removeItem(`lca-borrador-${diaActual}`);
    borrador = copia(menu);
    pintarDias();
    pintarBorrador();
    toast(diaActual === datos.hoy ? 'Menú de hoy publicado. Ya lo ven los clientes.' : `Menú del ${fechaLarga(diaActual)} publicado.`, 3500);
  } catch {
    /* llamar ya avisó */
  } finally {
    btn.disabled = false;
  }
});

$('#btn-copiar').addEventListener('click', () => {
  const m = menuDe($('#copiar-de').value);
  if (!m) return;
  if (borrador.categorias.some((c) => c.items.length) && !confirm('Esto reemplaza lo que tienes en este día. ¿Seguir?')) return;
  borrador = copia(m.datos);
  // Lo copiado empieza disponible.
  borrador.categorias.forEach((c) => c.items.forEach((it) => delete it.agotado));
  if (borrador.corrida) delete borrador.corrida.agotado;
  pintarBorrador();
  marcarSucio();
  toast('Copiado. Ajusta lo que cambie y dale «Publicar».');
});
$('#btn-blanco').addEventListener('click', () => {
  if (!confirm('¿Empezar este día en blanco?')) return;
  borrador = PLANTILLA();
  pintarBorrador();
  marcarSucio();
});
$('#btn-borrar-dia').addEventListener('click', async () => {
  if (!confirm(`¿Quitar el menú del ${fechaLarga(diaActual)}? Los clientes verán que aún no se publica.`)) return;
  try {
    await llamar('lc_admin_menu', { p_fecha: diaActual, p_datos: null });
    datos.menus = datos.menus.filter((m) => m.fecha !== diaActual);
    sucio = false;
    elegirDia(diaActual);
    toast('Menú quitado.');
  } catch {
    /* llamar ya avisó */
  }
});

// ---------- horarios y avisos ----------
const ajustesDe = (id) => datos.ajustes[id] ?? (datos.ajustes[id] = {});
const pintarHorarios = () => {
  $('#horarios').replaceChildren(
    ...['cocina', 'cenaduria'].map((id) => {
      const base = LOCALES[id];
      const a = copia(ajustesDe(id));
      const hor = { abre: a.horario?.abre ?? aHHMM(base.horario.inicio), cierra: a.horario?.cierra ?? aHHMM(base.horario.fin), dias: a.horario?.dias ?? base.horario.dias };
      const cerradoHoy = a.cerradoHoy === datos.hoy;
      const dias = new Set(hor.dias);
      const form = h(
        'form',
        { class: 'tarjeta horario-ed' },
        h('h3', {}, base.nombre),
        h(
          'div',
          { class: 'fila-campos' },
          h('label', { class: 'campo' }, h('span', {}, 'Abre'), h('input', { type: 'time', name: 'abre', value: hor.abre, required: true })),
          h('label', { class: 'campo' }, h('span', {}, 'Cierra'), h('input', { type: 'time', name: 'cierra', value: hor.cierra, required: true })),
        ),
        h(
          'fieldset',
          { class: 'dias-ed' },
          h('legend', {}, 'Días que abre'),
          [1, 2, 3, 4, 5, 6, 0].map((d) => h('label', {}, h('input', { type: 'checkbox', name: 'dia', value: d, checked: dias.has(d) }), h('span', {}, DIAS_CORTOS[d]))),
        ),
        h('label', { class: 'interruptor' }, h('input', { type: 'checkbox', name: 'cerradoHoy', checked: cerradoHoy }), h('span', {}, 'Hoy no abrimos')),
        h('label', { class: 'campo' }, h('span', {}, 'Motivo (opcional, sale en el sitio)'), h('input', { name: 'motivo', maxlength: 120, value: cerradoHoy ? (a.motivoCierre ?? '') : '', placeholder: 'Ej. Cerramos por inventario' })),
        h('label', { class: 'campo' }, h('span', {}, 'Aviso para los clientes (opcional)'), h('textarea', { name: 'aviso', rows: 2, maxlength: 200, placeholder: 'Ej. Este sábado cerramos a las 9 pm' }, a.aviso?.texto ?? '')),
        h('label', { class: 'campo' }, h('span', {}, 'Mostrar el aviso hasta (vacío = hasta que lo quites)'), h('input', { type: 'date', name: 'hasta', value: a.aviso?.hasta ?? '' })),
        h('button', { type: 'submit', class: 'btn btn-oro' }, `Guardar ${base.corto.toLowerCase()}`),
      );
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = new FormData(form);
        const diasSel = f.getAll('dia').map(Number);
        if (!diasSel.length) return toast('Marca al menos un día.');
        if (f.get('cierra') <= f.get('abre')) return toast('La hora de cierre debe ser después de la de apertura.');
        const nuevo = {
          ...ajustesDe(id),
          horario: { abre: f.get('abre'), cierra: f.get('cierra'), dias: diasSel },
          cerradoHoy: f.get('cerradoHoy') ? datos.hoy : null,
          motivoCierre: f.get('cerradoHoy') ? f.get('motivo').trim() : '',
          aviso: f.get('aviso').trim() ? { texto: f.get('aviso').trim(), hasta: f.get('hasta') || null } : null,
        };
        const btn = $('button[type="submit"]', form);
        btn.disabled = true;
        try {
          await llamar('lc_admin_ajustes', { p_local: id, p_datos: nuevo });
          datos.ajustes[id] = nuevo;
          toast(`${base.nombre}: guardado. Ya se ve en el sitio.`);
        } catch {
          /* llamar ya avisó */
        } finally {
          btn.disabled = false;
        }
      });
      return form;
    }),
  );
};

// ---------- cartas fijas ----------
let cartaActual = 'cenaduria';
let cartaEdit = [];
let cartaSucia = false;
const cartaOriginalLimpia = () => limpiarCarta(cartaOriginal);
const abrirCarta = (cual) => {
  if (cartaSucia && !confirm('Tienes cambios sin guardar en esta carta. ¿Descartarlos?')) return;
  cartaActual = cual;
  cartaSucia = false;
  $$('.seg[data-carta]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.carta === cual)));
  const a = ajustesDe(cual);
  cartaEdit = copia(cual === 'cenaduria' ? (a.carta?.length ? a.carta : cartaOriginalLimpia()) : (a.fijos ?? [{ id: 'bebidas', nombre: 'Bebidas', items: [] }]));
  $('#carta-ayuda').textContent =
    cual === 'cenaduria'
      ? 'La carta de la noche. Cambia precios, agrega o quita platillos y marca lo que se acabó. Se guarda al tocar «Guardar carta».'
      : 'Lo que la cocina tiene todos los días además del menú del día: aguas, refrescos, tortillas, extras...';
  $('#btn-restaurar').hidden = cual !== 'cenaduria';
  editorCarta($('#editor-carta'), cartaEdit, () => {
    cartaSucia = true;
    $('#p-estado').textContent = 'Carta sin guardar';
  });
};
$$('.seg[data-carta]').forEach((b) => b.addEventListener('click', () => abrirCarta(b.dataset.carta)));
$('#btn-restaurar').addEventListener('click', () => {
  if (!confirm('¿Volver a la carta original del cartel? Se pierden los cambios de precios y platillos (hasta que guardes).')) return;
  cartaEdit.splice(0, cartaEdit.length, ...cartaOriginalLimpia());
  cartaSucia = true;
  editorCarta($('#editor-carta'), cartaEdit, () => (cartaSucia = true));
});
$('#btn-guardar-carta').addEventListener('click', async (e) => {
  const { faltan, carta } = prepararCarta(cartaEdit);
  if (faltan.length) return toast(`Falta el precio de: ${faltan.join(', ')}`, 4000);
  const nuevo = { ...ajustesDe(cartaActual), [cartaActual === 'cenaduria' ? 'carta' : 'fijos']: carta };
  const btn = e.currentTarget;
  btn.disabled = true;
  try {
    await llamar('lc_admin_ajustes', { p_local: cartaActual, p_datos: nuevo });
    datos.ajustes[cartaActual] = nuevo;
    cartaSucia = false;
    $('#p-estado').textContent = '';
    abrirCarta(cartaActual);
    toast('Carta guardada. Ya se ve en el sitio.');
  } catch {
    /* llamar ya avisó */
  } finally {
    btn.disabled = false;
  }
});

// ---------- cambiar clave ----------
$('#form-clave').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const err = $('#error-clave');
  err.textContent = '';
  if (f.nueva.value !== f.otra.value) return (err.textContent = 'Las dos claves nuevas no coinciden.');
  try {
    await rpc('lc_admin_clave', { p_token: token, p_actual: f.actual.value, p_nueva: f.nueva.value });
    e.target.reset();
    toast('Clave cambiada. Las otras sesiones se cerraron.', 3500);
  } catch (x) {
    err.textContent = /clave/.test(x.message) ? 'La clave actual no es correcta.' : /corta/.test(x.message) ? 'La clave nueva necesita al menos 8 caracteres.' : 'No se pudo cambiar. Intenta de nuevo.';
  }
});

// ---------- arranque ----------
if (token) cargar().catch(() => mostrar(false));
else mostrar(false);
