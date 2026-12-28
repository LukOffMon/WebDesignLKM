/* Cofre · todo vive en este navegador. Sin servidor, sin cuentas, sin rastreo. */
(function () {
"use strict";
const CLAVE = "cofre.v1", $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const { MIN, MAX } = PLAN;

/* ---------- utilidades ---------- */
// Todo el texto del usuario entra como nodo de texto, nunca como HTML.
function el(sel, props, ...hijos) {
  const [tag, ...cl] = sel.split("."), e = document.createElement(tag || "div");
  if (cl.length) e.className = cl.join(" ");
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "style") for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k === "value" || k === "checked") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...hijos.flat(9).filter((h) => h != null && h !== false));
  return e;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u00ad]/g, "");
const nf = new Intl.NumberFormat("es-MX"), pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 2, minimumFractionDigits: 0 });
const aIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hoy = () => aIso(new Date());
const fecha = (s) => new Date(s + "T12:00:00");
const dias = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
const masDias = (s, n) => { const d = fecha(s); d.setDate(d.getDate() + n); return aIso(d); };
function masMeses(s, n) { const d = fecha(s), dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return aIso(d); }
const bonita = (s) => fecha(s).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
const pl = (n, u, p) => `${nf.format(n)} ${n === 1 ? u : p || u + "s"}`;
function hace(s) { const d = dias(s, hoy()); return d <= 0 ? "hoy" : d === 1 ? "ayer" : d < 60 ? `hace ${d} días` : `hace ${Math.round(d / 30.4)} meses`; }
const esFecha = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(fecha(s)) && aIso(fecha(s)) === s;
const entero = (v) => { const n = parseInt(String(v ?? "").replace(/[^\d]/g, ""), 10); return Number.isFinite(n) ? n : null; };

/* ---------- datos ---------- */
let guardable = true, E = vacio();
function vacio() { return { v: 1, activo: null, respaldo: null, carros: [] }; }
const txt = (v, n = 80) => String(v ?? "").slice(0, n);
const numero = (v, max) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= max ? n : null; };
const COMB = { gas: "Gasolina", diesel: "Diésel", hibrido: "Híbrido", electrico: "Eléctrico" };
// Un respaldo puede venir roto o editado a mano: se reconstruye campo por campo.
function limpiar(d) {
  const r = vacio();
  if (!d || typeof d !== "object" || !Array.isArray(d.carros)) throw new Error("formato");
  const arr = (x) => (Array.isArray(x) ? x : []).filter((y) => y && typeof y === "object");
  r.carros = arr(d.carros).map((c) => {
    const comb = COMB[c.comb] ? c.comb : "gas", f = c.ficha || {};
    return {
      id: txt(c.id, 40) || uid(), marca: txt(c.marca, 40), modelo: txt(c.modelo), version: txt(c.version), alias: txt(c.alias, 40), anio: numero(c.anio, 2100), placas: txt(c.placas, 15), comb, ejemplo: !!c.ejemplo,
      ficha: Object.fromEntries(Object.keys(FICHA).map((k) => [k, txt(f[k], k === "notas" ? 600 : 80)])),
      kms: arr(c.kms).filter((x) => esFecha(x.f) && numero(x.km, 3e6) != null).map((x) => ({ f: x.f, km: Math.round(x.km) })),
      niveles: (Array.isArray(c.niveles) ? c.niveles : []).filter((k) => Object.hasOwn(PLAN.niveles, k)),
      lecturas: arr(c.lecturas).filter((x) => esFecha(x.f)).map((x) => ({ id: txt(x.id, 40) || uid(), f: x.f, km: numero(x.km, 3e6), v: Object.fromEntries(Object.entries(x.v || {}).filter(([k, n]) => Object.hasOwn(PLAN.niveles, k) && numero(n, 100) != null).map(([k, n]) => [k, Number(n)])) })),
      tareas: arr(c.tareas).filter((t) => t.id && t.n).map((t) => ({ id: txt(t.id, 40), n: txt(t.n), km: numero(t.km, 1e6) || 0, m: numero(t.m, 600) || 0, on: t.on !== false, tipo: t.tipo === "tramite" ? "tramite" : undefined, vence: esFecha(t.vence) ? t.vence : undefined })),
      servicios: arr(c.servicios).filter((s) => esFecha(s.f)).map((s) => ({ id: txt(s.id, 40) || uid(), f: s.f, km: numero(s.km, 3e6), t: (Array.isArray(s.t) ? s.t : []).map((x) => txt(x, 40)), costo: numero(s.costo, 1e8), taller: txt(s.taller), nota: txt(s.nota, 600) })),
      llantas: arr(c.llantas).filter((l) => esFecha(l.f)).map((l) => ({ f: l.f, di: numero(l.di, 150), dd: numero(l.dd, 150), ti: numero(l.ti, 150), td: numero(l.td, 150) }))
    };
  });
  r.activo = r.carros.some((c) => c.id === d.activo) ? d.activo : r.carros[0]?.id || null;
  r.respaldo = esFecha(d.respaldo) ? d.respaldo : null;
  return r;
}
const FICHA = { motor: "Motor", trans: "Transmisión", aceite: "Aceite (tipo y norma)", litros: "Litros de aceite", tanque: "Tanque (litros)", llanta: "Medida de llanta", psiDel: "Presión delantera (psi)", psiTra: "Presión trasera (psi)", vin: "Número de serie (VIN)", notas: "Notas" };
let danado = false;
function leer() {
  let t = null;
  try { t = localStorage.getItem(CLAVE); } catch { guardable = false; return; }
  if (!t) return;
  try { E = limpiar(JSON.parse(t)); } catch { danado = true; try { localStorage.setItem(CLAVE + ".danado", t); } catch { /* sin espacio */ } }
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(E)); guardable = true; } catch { guardable = false; }
}
const carro = () => E.carros.find((c) => c.id === E.activo) || null;
const nombre = (c) => c.alias || c.modelo || c.marca || "Mi carro";
function cambia(fn) { fn(); guardar(); pintar(); }
function conDeshacer(mensaje, fn) {
  const antes = JSON.stringify(E);
  cambia(fn);
  tosta(mensaje, "Deshacer", () => { E = limpiar(JSON.parse(antes)); guardar(); pintar(); tosta("Listo, quedó como estaba."); });
}

/* ---------- cálculo ---------- */
const porFecha = (a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0);
function kmActual(c) { return c.kms.reduce((m, x) => (m == null || x.km > m ? x.km : m), null); }
function anotaKm(c, f, km) {
  if (km == null) return;
  const x = c.kms.find((k) => k.f === f);
  if (x) x.km = Math.max(x.km, km); else c.kms.push({ f, km });
  c.kms.sort(porFecha);
}
// Ritmo de uso: solo si hay al menos dos semanas entre lecturas.
function kmPorDia(c) {
  const k = [...c.kms].sort(porFecha), z = k.at(-1);
  if (!z) return null;
  const a = k.find((x) => dias(x.f, z.f) <= 365 && dias(x.f, z.f) >= 14);
  return a && z.km > a.km ? (z.km - a.km) / dias(a.f, z.f) : null;
}
function ultimaVez(c, id) { return c.servicios.filter((s) => s.t.includes(id)).sort((a, b) => porFecha(a, b) || (a.km || 0) - (b.km || 0)).at(-1) || null; }
function estadoTarea(c, t) {
  const u = ultimaVez(c, t.id), km = kmActual(c), h = hoy();
  const r = { t, u, p: 0, clase: "", sello: "Sin registro", detalle: "", vence: null, orden: 3 };
  if (t.tipo === "tramite") {
    if (!t.vence) { r.detalle = "Pon la fecha de vencimiento para que te avise."; return r; }
    const d = dias(h, t.vence); r.vence = t.vence; r.p = Math.min(1, Math.max(0, 1 - d / Math.max(30, t.m * 30.4)));
    r.detalle = `Vence el ${bonita(t.vence)}.`;
    return clasifica(r, d < 0, d <= 30, d < 0 ? `Venció hace ${pl(-d, "día")}` : d === 0 ? "Vence hoy" : `Faltan ${pl(d, "día")}`);
  }
  if (!t.km && !t.m) { r.sello = "Sin intervalo"; r.detalle = "Edita la tarea para ponerle kilómetros o meses."; return r; }
  if (!u) { r.detalle = "¿Cuándo fue la última vez? Anótala y empieza la cuenta."; return r; }
  const partes = []; let pKm = 0, pT = 0, faltaKm = null, faltaD = null, venceKm = null, venceT = null;
  if (t.km && u.km != null && km != null) {
    faltaKm = u.km + t.km - km; pKm = (km - u.km) / t.km;
    partes.push(`a los ${nf.format(u.km + t.km)} km`);
    const ritmo = kmPorDia(c);
    if (ritmo) venceKm = masDias(c.kms.at(-1).f, Math.min(3650, Math.max(0, Math.round((u.km + t.km - c.kms.at(-1).km) / ritmo))));
  }
  if (t.m) { venceT = masMeses(u.f, t.m); faltaD = dias(h, venceT); pT = dias(u.f, h) / Math.max(1, dias(u.f, venceT)); partes.push(`el ${bonita(venceT)}`); }
  if (!partes.length) { r.detalle = "Falta el kilometraje de la última vez."; return r; }
  r.vence = [venceKm, venceT].filter(Boolean).sort()[0] || null;
  r.p = Math.min(1, Math.max(0, pKm, pT));
  r.detalle = `Toca ${partes.join(" o ")}. Última vez: ${bonita(u.f)}${u.km != null ? `, ${nf.format(u.km)} km` : ""}.`;
  const mal = (faltaKm != null && faltaKm <= 0) || (faltaD != null && faltaD <= 0);
  const ojo = r.p >= 0.85;
  const porKm = pKm >= pT && faltaKm != null;
  const sello = mal
    ? (porKm ? (faltaKm === 0 ? "Toca ya" : `Pasado por ${nf.format(-faltaKm)} km`) : faltaD === 0 ? "Toca hoy" : `Pasado por ${pl(-faltaD, "día")}`)
    : (porKm ? `Faltan ${nf.format(faltaKm)} km` : faltaD > 75 ? `Faltan ${Math.round(faltaD / 30.4)} meses` : `Falta${faltaD === 1 ? "" : "n"} ${pl(faltaD, "día")}`);
  return clasifica(r, mal, ojo, sello);
}
function clasifica(r, mal, ojo, sello) { r.clase = mal ? "mal" : ojo ? "ojo" : "bien"; r.orden = mal ? 0 : ojo ? 1 : 2; r.sello = sello; return r; }
const tareas = (c) => c.tareas.filter((t) => t.on).map((t) => estadoTarea(c, t)).sort((a, b) => a.orden - b.orden || b.p - a.p);
function ultimoNivel(c, k) {
  const l = c.lecturas.filter((x) => x.v[k] != null).sort(porFecha);
  return l.length ? { n: l.at(-1).v[k], f: l.at(-1).f, km: l.at(-1).km, antes: l.at(-2) } : null;
}
function estadoNivel(k, n) {
  if (n == null) return { t: "Sin lectura", c: "" };
  const libre = PLAN.niveles[k].libre;
  if (n < MIN) return { t: libre ? "Rellena" : "Bajo", c: "mal" };
  if (n > MAX && !libre) return { t: "De más", c: "mal" };
  if (n < 35) return { t: "Justo", c: "ojo" };
  return { t: "Bien", c: "bien" };
}
function presiones(c) {
  const l = [...c.llantas].sort(porFecha).at(-1), del = parseFloat(c.ficha.psiDel), tra = parseFloat(c.ficha.psiTra);
  const e = (v, m) => (v == null ? { t: "Sin lectura", c: "" } : !m ? { t: "Falta la presión de la etiqueta", c: "" } : v < m - 2 ? { t: `Baja ${+(m - v).toFixed(1)} psi`, c: "mal" } : v > m + 4 ? { t: `Alta ${+(v - m).toFixed(1)} psi`, c: "mal" } : { t: "Bien", c: "bien" });
  return { f: l?.f, r: [["di", "Delantera izquierda", del], ["dd", "Delantera derecha", del], ["ti", "Trasera izquierda", tra], ["td", "Trasera derecha", tra]].map(([k, n, m]) => ({ k, n, v: l?.[k] ?? null, m, ...e(l?.[k] ?? null, m) })) };
}
function pendientes(c) {
  const p = [];
  for (const k of c.niveles) { const u = ultimoNivel(c, k), s = estadoNivel(k, u?.n); if (s.c === "mal") p.push({ c: "mal", s: s.t, t: `${PLAN.niveles[k].n.replaceAll("\u00ad", "")}`, ir: "#niveles" }); }
  for (const x of presiones(c).r) if (x.c === "mal") p.push({ c: "mal", s: x.t, t: `Llanta ${x.n.toLowerCase()}`, ir: "#llantas" });
  for (const x of tareas(c)) if (x.orden < 2) p.push({ c: x.clase, s: x.sello, t: x.t.n, tarea: x.t.id });
  return p.sort((a, b) => (a.c === "mal" ? 0 : 1) - (b.c === "mal" ? 0 : 1));
}

/* ---------- alta de carros ---------- */
function notaModelo(c) { return PLAN.notas.find((n) => norm(n.marca) === norm(c.marca) && n.modelo.test(c.modelo + " " + c.version) && c.anio >= n.de && c.anio <= n.a); }
function nuevoCarro(d) {
  const c = { id: uid(), marca: "", modelo: "", version: "", alias: "", anio: null, placas: "", comb: "gas", ...d, kms: [], lecturas: [], servicios: [], llantas: [] };
  c.ficha = { ...Object.fromEntries(Object.keys(FICHA).map((k) => [k, ""])), ...(d.ficha || {}) };
  const n = notaModelo(c); if (n) for (const [k, v] of Object.entries(n.ficha)) c.ficha[k] ||= v;
  c.niveles = Object.keys(PLAN.niveles).filter((k) => PLAN.niveles[k].fijo.includes(c.comb));
  c.tareas = tareasPara(c.comb);
  return c;
}
const tareasPara = (comb) => PLAN.tareas.filter((t) => !t.comb || t.comb.includes(comb)).map(({ id, n, km, m, tipo }) => ({ id, n, km, m, on: true, ...(tipo ? { tipo } : {}) }));
function ejemplo() {
  const h = hoy(), d = (n) => masDias(h, -n);
  const c = nuevoCarro({ marca: "BMW", modelo: "118i", version: "Sport Line", anio: 2016, ejemplo: true, ficha: { motor: "B38, 1.5 L turbo, 3 cilindros" } });
  c.kms = [{ f: d(300), km: 78200 }, { f: d(120), km: 84100 }, { f: d(4), km: 87450 }];
  c.lecturas = [{ id: uid(), f: d(64), km: 85900, v: { aceite: 66, refrigerante: 62, frenos: 58, limpiaparabrisas: 74 } }, { id: uid(), f: d(4), km: 87450, v: { aceite: 41, refrigerante: 60, frenos: 55, limpiaparabrisas: 12 } }];
  c.servicios = [{ id: uid(), f: d(300), km: 78200, t: ["aceite", "filaire", "filcabina", "balatas", "rotacion"], costo: null, taller: "", nota: "Registro de ejemplo" }, { id: uid(), f: d(120), km: 84100, t: ["alineacion", "bateria", "plumas"], costo: null, taller: "", nota: "Registro de ejemplo" }, { id: uid(), f: d(4), km: 87450, t: ["revision"], costo: null, taller: "", nota: "Registro de ejemplo" }];
  return c;
}
function agrega(c) { cambia(() => { E.carros.push(c); E.activo = c.id; }); try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch { /* no disponible */ } ir("cochera"); scrollTo(0, 0); }

/* ---------- pintar cochera ---------- */
let editando = false, borrador = {};
const raiz = $("#carro");
function pintar() {
  const foco = document.activeElement?.dataset?.k, c = carro();
  $("#entrada").hidden = !!c; raiz.hidden = !c;
  $("#sin-guardar").hidden = guardable; $("#datos-danados").hidden = !danado;
  raiz.replaceChildren(...(c ? vistaCarro(c) : []));
  pintarDatos();
  if (foco) $(`[data-k="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}
function vistaCarro(c) {
  const km = kmActual(c), p = pendientes(c), hayAlgo = c.lecturas.length || c.servicios.length;
  const linea = [c.marca, c.alias && c.modelo, c.version, c.anio, c.placas].filter(Boolean).join(", ");
  const cifras = String(km ?? 0).padStart(6, "0"), ceros = km ? cifras.length - String(km).length : 6;
  const tot = c.servicios.reduce((s, x) => s + (x.costo || 0), 0);
  return [
    el("nav.carros", { "aria-label": "Tus carros" }, E.carros.map((x) => { const n = pendientes(x).length; return el("button.btn", { type: "button", "aria-pressed": String(x.id === c.id), "data-k": "car-" + x.id, onclick: () => { editando = false; abiertas = null; cambia(() => { E.activo = x.id; }); } }, nombre(x), n > 0 && el("span.pend", {}, String(n), el("span.solo-lector", {}, " pendientes"))); }),
      el("button.btn", { type: "button", "data-k": "otro", onclick: () => dialogoAlta() }, "Agregar carro")),
    c.ejemplo && el("p.aviso", {}, "Este carro es de ejemplo, con datos inventados para que veas cómo funciona. ", el("button.btn.texto", { type: "button", onclick: () => borraCarro(c) }, "Quitar ejemplo")),
    el("section.auto", { "aria-label": "Resumen" },
      el("div", {}, el("h2", {}, nombre(c)), el("p.linea", {}, linea),
        el("div.btns", { style: { "margin-top": "1rem" } }, el("button.btn", { type: "button", "data-k": "editar", onclick: () => dialogoCarro(c) }, "Editar datos"))),
      el("div", {},
        el("div.odo", {}, el("span.cifras.num", { role: "img", "aria-label": km == null ? "Sin kilometraje" : `${nf.format(km)} kilómetros` }, [...cifras].map((x, i) => el(i < ceros ? "i.cero" : "i", { "aria-hidden": "true" }, x))), "km",
          el("button.btn", { type: "button", "data-k": "km", onclick: () => dialogoKm(c) }, km == null ? "Poner kilometraje" : "Actualizar")),
        p.length
          ? el("ul.pendientes", { "aria-label": "Pendientes" }, p.slice(0, 5).map((x) => el("li", {}, el("button", { type: "button", "data-k": "p-" + x.t, onclick: () => (x.tarea ? dialogoServicio(c, [x.tarea]) : irA(x.ir)) }, el("span.sello." + x.c, {}, x.s), el("b", {}, x.t)))), p.length > 5 && el("li", {}, el("button", { type: "button", onclick: () => irA("#mantenimiento") }, `Ver ${p.length - 5} más`)))
          : el("p.linea", {}, hayAlgo ? "Nada urgente con lo que has anotado." : "Empieza por medir los niveles y anotar tu último servicio."))),
    panelNiveles(c),
    el("div.dos.bloque", {},
      el("section", { id: "mantenimiento" },
        el("div.cab", {}, el("h2", {}, "Mantenimiento"), el("div.btns", {}, el("button.btn.si", { type: "button", "data-k": "serv", onclick: () => dialogoServicio(c, []) }, "Anotar servicio"), el("button.btn", { type: "button", "data-k": "tarea", onclick: () => dialogoTarea(c) }, "Nueva tarea"))),
        el("p.suave", { style: { "margin-bottom": "1rem" } }, "Intervalos de uso general. Ajústalos a tu manual con «Editar»."),
        listaTareas(c),
        c.tareas.some((t) => !t.on) && el("p.nota-f", {}, "Ocultas: ", c.tareas.filter((t) => !t.on).map((t) => el("button.btn.texto", { type: "button", onclick: () => cambia(() => { t.on = true; }) }, `Mostrar ${t.n.toLowerCase()}`)))),
      el("div", {}, panelLlantas(c), panelFicha(c))),
    el("section.bloque", { id: "historial" },
      el("div.cab", {}, el("h2", {}, "Historial"), el("div.btns", {}, el("button.btn", { type: "button", onclick: () => print() }, "Imprimir hoja de servicio"), el("button.btn", { type: "button", onclick: () => calendario(c) }, "Llevar a mi calendario"))),
      tot > 0 && el("p.suave.num", {}, `Gasto anotado: ${pesos.format(tot)}`),
      historial(c))
  ].filter(Boolean);
}
function irA(sel) { const s = $(sel); if (!s) return; s.setAttribute("tabindex", "-1"); s.scrollIntoView({ block: "start" }); s.focus({ preventScroll: true }); }

function panelNiveles(c) {
  const ult = [...c.lecturas].sort(porFecha).at(-1), viejo = ult && dias(ult.f, hoy()) > 30;
  const cols = c.niveles.map((k) => {
    const N = PLAN.niveles[k], u = ultimoNivel(c, k), n = editando ? borrador[k] : u?.n, s = estadoNivel(k, n);
    const est = el("span.est" + (s.c ? "." + s.c : ""), {}, s.t);
    const tubo = el("span.tubo", {}, el("span.liq"), el("span.mango"));
    const d = el((editando ? "label" : "button") + ".dep" + (n == null ? ".sin" : ""), { style: { "--n": n ?? 0, "--c": N.c }, ...(editando ? {} : { type: "button", "data-k": "niv-" + k, onclick: () => empiezaEditar(c, k) }) }, tubo, el("span", {}, el("span.nom", {}, N.n), est));
    if (editando) {
      const inp = el("input", { type: "range", min: 0, max: 100, step: 1, value: String(n ?? 50), "data-k": "r-" + k, "aria-label": N.n.replaceAll("\u00ad", "") });
      const pon = () => { const v = +inp.value; borrador[k] = v; d.classList.remove("sin"); d.style.setProperty("--n", v); const s2 = estadoNivel(k, v); est.className = "est " + s2.c; est.textContent = s2.t; inp.setAttribute("aria-valuetext", `${v} por ciento, ${s2.t}`); };
      inp.addEventListener("input", pon); d.append(inp);
      inp.setAttribute("aria-valuetext", n == null ? "Sin lectura" : `${n} por ciento, ${s.t}`);
      // El arrastre se calcula con la posición del dedo: no todos los navegadores ponen vertical un control «range».
      const mide = (e) => { const r = inp.getBoundingClientRect(); inp.value = Math.round(Math.min(1, Math.max(0, (r.bottom - e.clientY) / r.height)) * 100); pon(); };
      inp.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); inp.focus({ preventScroll: true }); inp.setPointerCapture(e.pointerId); mide(e); });
      inp.addEventListener("pointermove", (e) => { if (inp.hasPointerCapture(e.pointerId)) mide(e); });
    }
    return d;
  });
  const cons = editando ? [] : c.niveles.map((k) => {
    const N = PLAN.niveles[k], u = ultimoNivel(c, k); if (!u) return null;
    const nom = N.n.replaceAll("\u00ad", ""), g = N.guia && el("a", { href: "#g-" + N.guia }, "Ver guía");
    if (u.n < MIN) return el("li", {}, el("b", {}, nom + ": "), N.bajo + " ", g);
    if (u.n > MAX && N.alto) return el("li", {}, el("b", {}, nom + ": "), N.alto + " ", g);
    if (!N.libre && u.antes && u.antes.v[k] - u.n >= 20) return el("li", {}, el("b", {}, nom + ": "), `bajó bastante desde el ${bonita(u.antes.f)}${u.km != null && u.antes.km != null && u.km > u.antes.km ? `, en ${nf.format(u.km - u.antes.km)} km` : ""}. Vuelve a medir pronto. `, g);
    return null;
  }).filter(Boolean);
  const bajoVarilla = el("div.depositos", {}, el("div.marcas", { "aria-hidden": "true" }, el("span.max", {}, el("b", {}, "MAX")), el("span.min", {}, el("b", {}, "MIN"))), cols);
  let pie;
  if (editando) {
    const f = el("input", { type: "date", name: "f", value: hoy(), max: hoy(), required: true }), k = el("input", { name: "km", inputmode: "numeric", autocomplete: "off", value: kmActual(c) ?? "" }), err = el("p.aviso", { role: "alert", hidden: true });
    pie = el("form.guardar", { novalidate: true, onsubmit: (ev) => { ev.preventDefault(); guardaLectura(c, f, k, err); } },
      el("label.campo", {}, "Fecha", f), el("label.campo", {}, "Kilometraje", k),
      el("div.btns", {}, el("button.btn.si", { type: "submit" }, "Guardar lectura"), el("button.btn", { type: "button", onclick: () => { editando = false; pintar(); $('[data-k="medir"]')?.focus(); } }, "Cancelar")), err);
  }
  return el("section.niveles.bloque" + (editando ? ".editando" : ""), { id: "niveles" },
    el("div.cab", {}, el("div", {}, el("h2", {}, "Niveles"), el("p.suave", {}, editando ? "Arrastra cada nivel hasta donde lo viste en el carro." : ult ? `Última lectura ${hace(ult.f)}.${viejo ? " Ya toca medir de nuevo." : ""}` : "Toca un depósito para anotar dónde está.")),
      !editando && el("div.btns", {}, el("button.btn.si", { type: "button", "data-k": "medir", onclick: () => empiezaEditar(c) }, "Medir niveles"), el("button.btn", { type: "button", "data-k": "cuales", onclick: () => dialogoNiveles(c) }, "Elegir líquidos"))),
    c.niveles.length ? el("div.corre", {}, bajoVarilla) : el("p", {}, "No hay líquidos elegidos. Usa «Elegir líquidos» para mostrar los de tu carro."),
    cons.length > 0 && el("ul.consejos", {}, cons), pie);
}
function empiezaEditar(c, k) {
  editando = true; borrador = {};
  for (const x of c.niveles) { const u = ultimoNivel(c, x); if (u) borrador[x] = u.n; }
  pintar(); $(`[data-k="r-${k || c.niveles[0]}"]`)?.focus({ preventScroll: !!k });
}
function validaKm(c, f, km, propio) {
  if (km == null) return null;
  if (km > 3e6) return "Ese kilometraje es demasiado alto. Revisa los dígitos.";
  const antes = c.kms.filter((x) => x.f < f && x !== propio).reduce((m, x) => Math.max(m, x.km), 0), desp = c.kms.filter((x) => x.f > f).reduce((m, x) => Math.min(m, x.km), Infinity);
  if (km < antes) return `Antes de esa fecha ya tenías ${nf.format(antes)} km. Revisa el número o corrige el kilometraje con «Actualizar».`;
  if (km > desp) return `Después de esa fecha anotaste ${nf.format(desp)} km. Revisa el número o la fecha.`;
  return null;
}
function validaFecha(v) { return !esFecha(v) ? "Pon una fecha válida." : v > hoy() ? "La fecha no puede ser futura." : null; }
function guardaLectura(c, f, k, err) {
  const km = entero(k.value), m = validaFecha(f.value) || validaKm(c, f.value, km) || (!Object.keys(borrador).length && "Mueve al menos un nivel antes de guardar.");
  if (m) { err.textContent = m; err.hidden = false; return; }
  const v = { ...borrador }; editando = false;
  conDeshacer("Lectura guardada.", () => { c.lecturas.push({ id: uid(), f: f.value, km, v }); anotaKm(c, f.value, km); });
  $('[data-k="medir"]')?.focus({ preventScroll: true });
}
let abiertas = null; // recuerda si la persona abrió o cerró «sin registro»
function listaTareas(c) {
  const t = tareas(c), con = t.filter((x) => x.clase), sin = t.filter((x) => !x.clase);
  const d = sin.length > 0 && el("details.sin-reg", { open: abiertas ?? !con.length }, el("summary", { onclick: () => { abiertas = !d.open; } }, `${pl(sin.length, "tarea")} sin registro`), el("ul.lista", {}, sin.map((x) => filaTarea(c, x))));
  return [con.length > 0 && el("ul.lista", {}, con.map((x) => filaTarea(c, x))), d];
}
function filaTarea(c, x) {
  const base = PLAN.tareas.find((t) => t.id === x.t.id);
  return el("li.tarea", {},
    el("div", {}, el("h3", {}, x.t.n, el("span.sello" + (x.clase ? "." + x.clase : ""), {}, x.sello)), el("p", {}, x.detalle, " ", base?.guia && el("a", { href: "#g-" + base.guia }, "Guía"))),
    el("div.btns", {}, el("button.btn", { type: "button", "data-k": "h-" + x.t.id, "aria-label": `Anotar ${x.t.n}`, onclick: () => (x.t.tipo ? dialogoTarea(c, x.t) : dialogoServicio(c, [x.t.id])) }, x.t.tipo ? "Fecha" : "Hecho"), !x.t.tipo && el("button.btn.texto", { type: "button", "data-k": "e-" + x.t.id, "aria-label": `Editar ${x.t.n}`, onclick: () => dialogoTarea(c, x.t) }, "Editar")),
    x.clase && el("div.vida", { "aria-hidden": "true" }, el("i." + x.clase, { style: { "--p": x.p } })));
}
function panelLlantas(c) {
  const p = presiones(c);
  return el("section.panel", { id: "llantas" }, el("div.cab", {}, el("h2", {}, "Llantas"), el("button.btn", { type: "button", "data-k": "psi", onclick: () => dialogoLlantas(c) }, "Anotar presión")),
    el("div.llantas", {}, p.r.map((x) => el("div.dato" + (x.c ? "." + x.c : ""), {}, el("span", {}, x.n), el("b.num", {}, x.v == null ? "Sin dato" : `${x.v} psi`), el("span.suave", {}, x.v == null ? "" : x.t)))),
    el("p.nota-f", {}, p.f ? `Medidas ${hace(p.f)}, en frío. ` : "Mide en frío. ", el("a", { href: "#g-llantas" }, "Cómo medir")));
}
function panelFicha(c) {
  const n = notaModelo(c), f = Object.entries(FICHA).filter(([k]) => c.ficha[k]);
  return el("section.panel.bloque", {}, el("div.cab", {}, el("h2", {}, "Ficha"), el("button.btn", { type: "button", "data-k": "ficha", onclick: () => dialogoCarro(c, true) }, "Editar")),
    el("dl.ficha", {}, el("dt", {}, "Combustible"), el("dd", {}, COMB[c.comb]), f.map(([k, t]) => [el("dt", {}, t), el("dd", {}, c.ficha[k])])),
    n ? el("p.nota-f", {}, n.texto) : (!c.ficha.aceite || !c.ficha.psiDel) && el("p.nota-f", {}, "Anota el aceite de tu manual y la presión de la etiqueta del marco de la puerta: así los tienes a la mano en la refaccionaria."));
}
function historial(c) {
  const nom = (id) => c.tareas.find((t) => t.id === id)?.n || PLAN.tareas.find((t) => t.id === id)?.n || "Tarea borrada";
  const h = [
    ...c.servicios.map((s) => ({ f: s.f, km: s.km, t: s.t.map(nom).join(", ") || "Servicio", d: [s.taller, s.costo != null && pesos.format(s.costo), s.nota].filter(Boolean).join(". "), ed: () => dialogoServicio(c, s.t, s), q: () => { c.servicios = c.servicios.filter((x) => x.id !== s.id); } })),
    ...c.lecturas.map((l) => ({ f: l.f, km: l.km, t: "Lectura de niveles", d: Object.entries(l.v).map(([k, n]) => `${PLAN.niveles[k].n.replaceAll("\u00ad", "")}: ${estadoNivel(k, n).t.toLowerCase()}`).join(", "), q: () => { c.lecturas = c.lecturas.filter((x) => x.id !== l.id); } })),
    ...c.llantas.map((l) => ({ f: l.f, t: "Presión de llantas", d: `Delanteras ${l.di ?? "?"} y ${l.dd ?? "?"}, traseras ${l.ti ?? "?"} y ${l.td ?? "?"} psi`, q: () => { c.llantas = c.llantas.filter((x) => x !== l); } }))
  ].sort((a, b) => -porFecha(a, b));
  if (!h.length) return el("p.suave", {}, "Aquí se junta todo lo que anotes: lecturas, servicios y presiones. Sirve para el taller y para cuando vendas el carro.");
  return el("ul.lista.hist", {}, h.map((x) => el("li", {}, el("div", {}, el("time.num", { datetime: x.f }, bonita(x.f) + (x.km != null ? `, ${nf.format(x.km)} km` : "")), el("h3", {}, x.t), x.d && el("p.suave", {}, x.d)),
    el("div.btns", {}, x.ed && el("button.btn.texto", { type: "button", "aria-label": `Editar ${x.t}, ${bonita(x.f)}`, onclick: x.ed }, "Editar"), el("button.btn.texto", { type: "button", "aria-label": `Borrar ${x.t}, ${bonita(x.f)}`, onclick: () => conDeshacer("Registro borrado.", x.q) }, "Borrar")))));
}

/* ---------- diálogos ---------- */
const dlg = $("#dialogo");
function abre(titulo, cuerpo, { guardarTxt = "Guardar", alGuardar, extra } = {}) {
  const err = el("p.error", { role: "alert" });
  const form = el("form", { novalidate: true, onsubmit: (ev) => { ev.preventDefault(); $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid")); err.textContent = ""; const r = alGuardar(Object.fromEntries(new FormData(form)), form); if (r) { err.textContent = r[1]; const i = r[0] && form.elements[r[0]]; if (i?.setAttribute) { i.setAttribute("aria-invalid", "true"); i.focus(); } } else dlg.close(); } },
    el("h2", { id: "dlg-t" }, titulo), ...cuerpo.filter(Boolean), err,
    el("div.pie", {}, el("div.btns", {}, alGuardar && el("button.btn.si", { type: "submit" }, guardarTxt), el("button.btn", { type: "button", onclick: () => dlg.close() }, alGuardar ? "Cancelar" : "Cerrar")), extra));
  dlg.replaceChildren(form); dlg.dataset.vuelve = document.activeElement?.dataset?.k || "";
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
dlg.addEventListener("close", () => { const k = dlg.dataset.vuelve; if (k) $(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); });
dlg.addEventListener("click", (e) => { if (e.target === dlg && !$("input,textarea", dlg)) dlg.close(); });
const campo = (t, name, value, p = {}, ayuda) => el("label.campo", {}, t, p.opciones ? el("select", { name }, p.opciones.map(([v, n]) => el("option", { value: v, selected: v === value }, n))) : el(p.area ? "textarea" : "input", { name, value: value ?? "", autocomplete: "off", ...(p.area ? { maxlength: 600 } : { maxlength: 80 }), ...p, area: null }), ayuda && el("small", {}, ayuda));
const cFecha = (v) => campo("Fecha", "f", v || hoy(), { type: "date", max: hoy() });
const cKm = (v) => campo("Kilometraje", "km", v ?? "", { inputmode: "numeric" });

function dialogoKm(c) {
  const km = kmActual(c);
  abre("Kilometraje", [campo("¿Cuánto marca hoy?", "km", km ?? "", { inputmode: "numeric" }, "Con dos lecturas separadas por dos semanas, Cofre calcula cuándo te toca cada servicio.")], {
    alGuardar: (d) => {
      const n = entero(d.km); if (n == null) return ["km", "Escribe el kilometraje, solo números."]; if (n > 3e6) return ["km", "Ese kilometraje es demasiado alto. Revisa los dígitos."];
      // Si es menor, es una corrección: se quitan las lecturas que quedaron por encima.
      const menor = km != null && n < km;
      conDeshacer(menor ? `Kilometraje corregido a ${nf.format(n)} km.` : "Kilometraje actualizado.", () => { if (menor) c.kms = c.kms.filter((x) => x.km <= n && x.f !== hoy()); anotaKm(c, hoy(), n); });
    }
  });
}
function dialogoCarro(c, ficha) {
  abre(c ? (ficha ? "Ficha del carro" : "Datos del carro") : "Agregar a mano", [
    (!c || !ficha) && el("div.rejilla", {}, campo("Marca", "marca", c?.marca, { maxlength: 40, list: "marcas" }), campo("Modelo", "modelo", c?.modelo), campo("Versión", "version", c?.version, { placeholder: "Sport Line" }), campo("Año", "anio", c?.anio ?? "", { inputmode: "numeric", maxlength: 4 }), campo("Cómo le dices", "alias", c?.alias, { maxlength: 40 }, "Opcional"), campo("Placas", "placas", c?.placas, { maxlength: 15 }, "Opcional"), campo("Combustible", "comb", c?.comb || "gas", { opciones: Object.entries(COMB) }), !c && cKm()),
    ficha && el("div.rejilla", {}, Object.entries(FICHA).filter(([k]) => k !== "notas").map(([k, t]) => campo(t, "x_" + k, c.ficha[k], /psi|litros|tanque/i.test(k) ? { inputmode: "decimal" } : {}))),
    ficha && campo("Notas", "x_notas", c.ficha.notas, { area: true })
  ], {
    guardarTxt: c ? "Guardar" : "Agregar a mi cochera",
    alGuardar: (d) => {
      if (ficha) {
        for (const k of ["psiDel", "psiTra"]) if (d["x_" + k] && !(parseFloat(d["x_" + k]) > 5 && parseFloat(d["x_" + k]) < 130)) return ["x_" + k, "La presión va en psi, por ejemplo 32."];
        return void conDeshacer("Ficha guardada.", () => { for (const k of Object.keys(FICHA)) c.ficha[k] = d["x_" + k].trim(); });
      }
      if (!d.modelo.trim()) return ["modelo", "Escribe el modelo."];
      const a = d.anio ? entero(d.anio) : null, km = entero(d.km); if (d.anio && !(a >= 1900 && a <= new Date().getFullYear() + 2)) return ["anio", "Escribe el año con cuatro dígitos."];
      if (km > 3e6) return ["km", "Ese kilometraje es demasiado alto. Revisa los dígitos."];
      const v = { marca: d.marca.trim(), modelo: d.modelo.trim(), version: d.version.trim(), alias: d.alias.trim(), placas: d.placas.trim(), anio: a, comb: d.comb };
      if (c) conDeshacer("Datos guardados.", () => {
        if (v.comb !== c.comb) { // Cambian los líquidos y tareas que ya no aplican, sin perder lo registrado.
          const nuevas = tareasPara(v.comb), fabrica = new Set(PLAN.tareas.map((t) => t.id));
          c.tareas = [...nuevas.map((t) => c.tareas.find((x) => x.id === t.id) || t), ...c.tareas.filter((t) => !fabrica.has(t.id))];
          c.niveles = Object.keys(PLAN.niveles).filter((k) => PLAN.niveles[k].fijo.includes(v.comb) || (!PLAN.niveles[k].fijo.length && c.niveles.includes(k)));
        }
        Object.assign(c, v);
      });
      else { const n = nuevoCarro(v); anotaKm(n, hoy(), km); agrega(n); }
    },
    extra: c && !ficha && el("button.btn.peligro", { type: "button", onclick: () => { dlg.close(); borraCarro(c); } }, "Borrar carro")
  });
}
function borraCarro(c) { conDeshacer(`Se borró ${nombre(c)}.`, () => { E.carros = E.carros.filter((x) => x.id !== c.id); E.activo = E.carros[0]?.id || null; editando = false; }); }
function dialogoNiveles(c) {
  abre("¿Qué líquidos trae tu carro?", [el("fieldset.elige", {}, el("legend", {}, "Se muestran en el panel"), Object.entries(PLAN.niveles).map(([k, n]) => el("label", {}, el("input", { type: "checkbox", name: "n_" + k, checked: c.niveles.includes(k) }), n.n.replaceAll("\u00ad", "")))), el("p.suave", {}, "Si tu dirección es eléctrica no lleva líquido. El AdBlue es solo para algunos diésel.")],
    { alGuardar: (d) => { cambia(() => { c.niveles = Object.keys(PLAN.niveles).filter((k) => d["n_" + k]); }); } });
}
function dialogoServicio(c, ids, s) {
  const lista = c.tareas.filter((t) => t.on || ids.includes(t.id));
  abre(s ? "Editar servicio" : "Anotar servicio", [
    el("fieldset.elige", {}, el("legend", {}, "¿Qué se hizo?"), lista.map((t) => el("label", {}, el("input", { type: "checkbox", name: "t_" + t.id, checked: ids.includes(t.id) }), t.n))),
    el("div.rejilla", {}, cFecha(s?.f), cKm(s ? s.km : kmActual(c)), campo("Costo en pesos", "costo", s?.costo ?? "", { inputmode: "decimal" }, "Opcional"), campo("Taller", "taller", s?.taller, {}, "Opcional")),
    campo("Notas", "nota", s?.nota, { area: true, placeholder: "Marca del aceite, piezas, lo que te dijeron" })
  ], {
    guardarTxt: "Guardar servicio",
    alGuardar: (d) => {
      const t = lista.filter((x) => d["t_" + x.id]).map((x) => x.id), km = entero(d.km), m = validaFecha(d.f);
      if (!t.length && !d.nota.trim()) return [null, "Marca al menos una tarea o escribe una nota."];
      if (m) return ["f", m];
      const mk = validaKm(c, d.f, km, s && c.kms.find((x) => x.f === s.f && x.km === s.km)); if (mk) return ["km", mk];
      const costo = d.costo.trim() ? Number(d.costo.replace(/[$,\s]/g, "")) : null; if (costo != null && !(costo >= 0 && costo < 1e8)) return ["costo", "Escribe el costo solo con números."];
      const r = { id: s?.id || uid(), f: d.f, km, t, costo, taller: d.taller.trim(), nota: d.nota.trim() };
      conDeshacer("Servicio guardado.", () => {
        if (s) Object.assign(s, r); else c.servicios.push(r);
        anotaKm(c, r.f, km);
        if (!s) for (const x of c.tareas) if (x.tipo && t.includes(x.id) && x.m) x.vence = masMeses(x.vence && x.vence > r.f ? x.vence : r.f, x.m);
      });
    }
  });
}
function dialogoTarea(c, t) {
  const tr = t?.tipo;
  abre(t ? t.n : "Nueva tarea", [
    !t && campo("¿Qué hay que hacer?", "n", "", { placeholder: "Cambiar banda de distribución" }),
    tr && campo("Vence el", "vence", t.vence, { type: "date" }),
    el("div.rejilla", {}, !tr && campo("Cada cuántos km", "km", t?.km || "", { inputmode: "numeric" }, "Vacío si no aplica"), campo(tr ? "Se renueva cada (meses)" : "Cada cuántos meses", "m", t?.m || "", { inputmode: "numeric" }, "Lo que ocurra primero"))
  ], {
    alGuardar: (d) => {
      const n = t ? t.n : d.n.trim(); if (!n) return ["n", "Ponle nombre a la tarea."];
      const km = tr ? 0 : entero(d.km) || 0, m = entero(d.m) || 0; if (!tr && !km && !m) return ["km", "Pon kilómetros, meses o ambos."]; if (m > 600) return ["m", "Son demasiados meses."]; if (km > 1e6) return ["km", "Son demasiados kilómetros."];
      if (tr && d.vence && !esFecha(d.vence)) return ["vence", "Pon una fecha válida."];
      conDeshacer("Tarea guardada.", () => { if (t) { t.km = km; t.m = m; if (tr) t.vence = d.vence || undefined; } else c.tareas.push({ id: "x" + uid(), n, km, m, on: true }); });
    },
    extra: t && el("button.btn.peligro", { type: "button", onclick: () => { dlg.close(); conDeshacer("Tarea oculta. Puedes mostrarla al final de la lista.", () => { t.on = false; }); } }, "Ocultar tarea")
  });
}
function dialogoLlantas(c) {
  const p = presiones(c).r;
  abre("Presión de llantas", [el("div.rejilla", {}, p.map((x) => campo(x.n, x.k, x.v ?? "", { inputmode: "decimal" }))),
    el("div.rejilla", {}, campo("Lo que pide adelante", "psiDel", c.ficha.psiDel, { inputmode: "decimal" }, "Etiqueta del marco de la puerta"), campo("Lo que pide atrás", "psiTra", c.ficha.psiTra, { inputmode: "decimal" }, "En psi, con la carga que uses")), cFecha()], {
    alGuardar: (d) => {
      const r = {}; for (const k of ["di", "dd", "ti", "td", "psiDel", "psiTra"]) { const v = d[k].trim().replace(",", "."); if (!v) { r[k] = null; continue; } const n = Number(v); if (!(n >= 0 && n < 130)) return [k, n > 130 ? "Eso parece kPa. Divide entre 6.9 para tener psi." : "Escribe la presión en psi, por ejemplo 32."]; r[k] = n; }
      if (r.di == null && r.dd == null && r.ti == null && r.td == null) return ["di", "Anota al menos una llanta."];
      const m = validaFecha(d.f); if (m) return ["f", m];
      conDeshacer("Presión guardada.", () => { c.ficha.psiDel = r.psiDel == null ? "" : String(r.psiDel); c.ficha.psiTra = r.psiTra == null ? "" : String(r.psiTra); c.llantas.push({ f: d.f, di: r.di, dd: r.dd, ti: r.ti, td: r.td }); });
    }
  });
}
function dialogoAlta() {
  const caja = el("div"); abre("Agregar carro", [caja]); buscador(caja, () => dlg.close()); $("input", caja).focus();
}

/* ---------- índice ---------- */
let I = null, cargando = null;
const TIPO = { A: "automática", M: "manual", V: "CVT", D: "doble embrague" };
function indice() {
  return cargando ||= fetch("datos/indice.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((d) => {
    I = { d, l: d.modelos.map(([m, n, filas], i) => {
      const y0 = Math.min(...filas.map((f) => f[0])), y1 = Math.max(...filas.map((f) => f[1]));
      const k = norm(`${d.marcas[m]} ${n} ${filas.map((f) => (typeof f[2] === "string" ? f[2] : "")).join(" ")}`);
      return { i, m, marca: d.marcas[m], n, filas, y0, y1, k, w: k.split(/[^a-z0-9.]+/), j: k.replace(/[^a-z0-9]/g, "") };
    }) };
    $("#marcas").replaceChildren(...d.marcas.map((m) => el("option", { value: m })));
    return I;
  }).catch((e) => { cargando = null; throw e; });
}
const ALIAS = { vw: "volkswagen", chevy: "chevrolet", mercedes: "mercedes-benz", benz: "mercedes-benz", bimmer: "bmw" };
function busca(q, { marca = "", anio = null } = {}) {
  let ts = norm(q).split(/[\s,]+/).filter(Boolean).slice(0, 8); const sobran = [];
  ts = ts.filter((t) => { if (/^(19|20)\d\d$/.test(t) && !anio) { anio = +t; return false; } return !/^(de|del|la|el|año|ano)$/.test(t); });
  const pts = (x, t) => (x.w.includes(t) ? 3 : x.w.some((w) => w.startsWith(t)) ? 2 : t.length > 2 && x.j.includes(t.replace(/[^a-z0-9]/g, "")) ? 1 : 0);
  // «i118» también encuentra «118i»; lo que no está en ningún carro (p. ej. «Sport Line») pasa a la versión.
  ts = ts.map((t) => { t = ALIAS[t] || t; const m = t.match(/^([a-z])(\d{3})$/); return m && !I.l.some((x) => pts(x, t) > 1) ? m[2] + m[1] : t; });
  let l = I.l.filter((x) => (!marca || x.marca === marca) && (!anio || x.filas.some((f) => f[0] <= anio && f[1] >= anio)));
  for (const t of ts) { const f = l.filter((x) => pts(x, t)); if (f.length) l = f; else sobran.push(t); }
  const usados = ts.filter((t) => !sobran.includes(t));
  if (ts.length && !usados.length) return { l: [], anio, sobran: [] };
  l = l.map((x) => [usados.reduce((s, t) => s + pts(x, t), 0) + (usados.length && norm(x.n) === usados.at(-1) ? 3 : 0), x]).sort((a, b) => b[0] - a[0] || a[1].marca.localeCompare(b[1].marca) || a[1].n.localeCompare(b[1].n, "es", { numeric: true })).map((x) => x[1]);
  return { l, anio, sobran };
}
const anios = (a, b) => (a === b ? `${a}` : `${a} a ${b}`);
const kml = (mpg) => (mpg * 0.425144).toFixed(1);
// Fila EPA: [y0,y1,litros×10,cil,trans,tracción,comb,ciudad,carretera,clase]. Ficha: [y0,y1,"generación",{...}].
function datosFila(x, f) {
  const d = I.d;
  if (typeof f[2] === "string") { const o = f[3]; return { t: f[2], p: [o.motor, o.trans, o.pot, o.dist && `Entre ejes ${nf.format(o.dist)} mm`, o.largo && `Largo ${nf.format(o.largo)} mm`].filter(Boolean).join(". "), comb: o.comb || "gas", ficha: { motor: o.corto || (o.motor && o.motor.length < 60 ? o.motor : ""), trans: "" }, gen: true }; }
  const [, , l, cil, tr, dr, co, ci, ca, cl] = f, e = d.comb[co], elec = e === "Electricidad", tt = d.trans[tr];
  const motor = elec ? "Eléctrico" : [l && `${(l / 10).toFixed(1)} L`, cil && `${cil} cilindros`].filter(Boolean).join(", ");
  return { t: [motor, tt].filter(Boolean).join(", "), p: [d.trac[dr], !elec && e, d.clase[cl], ci && `${kml(ci)} km/l ciudad, ${kml(ca)} carretera${elec ? " (equivalente)" : ""}`].filter(Boolean).join(". "), comb: elec ? "electrico" : /^Di/.test(e) ? "diesel" : "gas", ficha: { motor, trans: tt } };
}
function altaDesdeIndice(x, f, anio, extra) {
  const q = f && datosFila(x, f), a0 = f ? f[0] : x.y0, a1 = Math.min(f ? f[1] : x.y1, new Date().getFullYear() + 1), y = anio && anio >= a0 && anio <= a1 ? anio : a0 === a1 ? a0 : "";
  abre(`${x.marca} ${x.n}`, [q && el("p.suave", {}, q.t + ". " + q.p),
    el("div.rejilla", {}, campo("Año", "anio", y, { inputmode: "numeric", maxlength: 4 }, a0 === a1 ? null : `De ${a0} a ${a1}`), campo("Versión", "version", extra || "", { placeholder: "Sport Line" }, "Opcional"), cKm(), campo("Cómo le dices", "alias", "", { maxlength: 40 }, "Opcional"), campo("Combustible", "comb", q?.comb || "gas", { opciones: Object.entries(COMB) }))], {
    guardarTxt: "Agregar a mi cochera",
    alGuardar: (d) => {
      const a = entero(d.anio), km = entero(d.km); if (!(a >= 1900 && a <= new Date().getFullYear() + 2)) return ["anio", "Escribe el año con cuatro dígitos."]; if (km > 3e6) return ["km", "Ese kilometraje es demasiado alto. Revisa los dígitos."];
      const c = nuevoCarro({ marca: x.marca, modelo: x.n, version: d.version.trim(), alias: d.alias.trim(), anio: a, comb: d.comb, ficha: q?.ficha }); anotaKm(c, hoy(), km); agrega(c); tosta(`${nombre(c)} ya está en tu cochera.`);
    }
  });
}
const titulo = (s) => s.map((x) => (x === "sportline" ? "Sport Line" : x[0].toUpperCase() + x.slice(1))).join(" ");
let nBusca = 0;
function buscador(caja, antes) {
  const id = "b" + ++nBusca, inp = el("input", { type: "search", id, autocomplete: "off", placeholder: "BMW 118i 2016", enterkeyhint: "search", maxlength: 80 }), sal = el("ul.sugiere", { hidden: true }), msg = el("p.suave", { role: "status" });
  const manual = () => { const t = inp.value.trim(); antes?.(); dialogoCarro(null); if (t) { const m = $('[name="modelo"]', dlg); if (m) m.value = t; } };
  let n = 0;
  async function corre() {
    const q = inp.value.trim(), yo = ++n; if (q.length < 2) { sal.hidden = true; msg.textContent = ""; return; }
    if (!I) msg.textContent = "Abriendo el índice…";
    try { await indice(); } catch { msg.textContent = "No se pudo abrir el índice. Revisa tu conexión o agrega el carro a mano."; return; }
    if (yo !== n) return;
    const r = busca(q), extra = titulo(r.sobran), ops = [];
    for (const x of r.l) { for (const f of x.filas) { if (r.anio && (f[0] > r.anio || f[1] < r.anio)) continue; ops.push([x, f]); if (ops.length >= 8) break; } if (ops.length >= 8) break; }
    sal.replaceChildren(...ops.map(([x, f]) => { const d = datosFila(x, f); return el("li", {}, el("button", { type: "button", onclick: () => { antes?.(); altaDesdeIndice(x, f, r.anio, extra); } }, el("b", {}, `${x.marca} ${x.n}`), el("span", {}, `${anios(f[0], f[1])}. ${d.t}`))); }));
    sal.hidden = !ops.length;
    msg.textContent = !ops.length ? "No está en el índice. Agrégalo a mano: funciona igual." : `${pl(r.l.length, "modelo")}${extra ? `. «${extra}» quedará como versión` : ""}.`;
  }
  inp.addEventListener("input", corre); inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("button", sal)?.focus(); } });
  caja.replaceChildren(el("div.busca", {}, el("label.campo", { for: id }, "¿Qué carro traes?"), inp, sal, msg), el("div.btns", { style: { "margin-top": ".75rem" } }, el("button.btn", { type: "button", onclick: manual }, "Agregar a mano"), !antes && el("button.btn", { type: "button", onclick: () => agrega(ejemplo()) }, "Ver un carro de ejemplo")));
  inp.className = ""; inp.style.cssText = "width:100%;margin-top:.4rem;padding:.6rem .9rem;border:1.5px solid var(--suave);border-radius:.4rem;background:var(--panel)";
}
let tope = 40;
async function pintaIndice() {
  const cu = $("#i-cuenta");
  if (!I) { cu.textContent = "Abriendo el índice…"; try { await indice(); } catch { cu.replaceChildren("No se pudo abrir el índice. ", el("button.btn", { type: "button", onclick: pintaIndice }, "Intentar de nuevo")); return; }
    $("#i-marca").append(...I.d.marcas.map((m) => el("option", { value: m }, m))); }
  const a = entero($("#i-anio").value), r = busca($("#i-q").value, { marca: $("#i-marca").value, anio: a >= 1900 && a <= 2100 ? a : null });
  cu.textContent = r.l.length ? `${pl(r.l.length, "modelo")}${r.anio ? ` de ${r.anio}` : ""}${r.sobran.length ? `. Sin coincidencias para «${r.sobran.join(" ")}», se muestran los más cercanos` : ""}.` : "Nada con esos datos. Prueba con menos palabras o agrégalo a mano desde tu cochera.";
  $("#i-res").replaceChildren(...r.l.slice(0, tope).map((x) => {
    const dt = el("details", {}, el("summary", {}, el("b", {}, `${x.marca} ${x.n}`), el("span.suave.num", {}, anios(x.y0, x.y1)), el("span.suave.mas", {}, pl(x.filas.length, "configuración", "configuraciones"))));
    dt.addEventListener("toggle", () => { if (dt.open && !$(".config", dt)) dt.append(el("ul.config", {}, x.filas.filter((f) => !r.anio || (f[0] <= r.anio && f[1] >= r.anio)).map((f) => { const d = datosFila(x, f); return el("li", {}, el("div", {}, el("b", {}, `${anios(f[0], f[1])}. ${d.t}`), el("p.suave", {}, d.p), f[3]?.src && el("p", {}, el("a", { href: "https://en.wikipedia.org/wiki/" + encodeURIComponent(f[3].src.replaceAll(" ", "_")), rel: "noopener" }, "Fuente"))), el("button.btn", { type: "button", "aria-label": `Agregar ${x.marca} ${x.n}, ${anios(f[0], f[1])}, ${d.t}`, onclick: () => altaDesdeIndice(x, f, r.anio, titulo(r.sobran)) }, "Agregar")); }))); });
    return el("li", {}, dt);
  }));
  $("#i-mas").hidden = r.l.length <= tope;
}

/* ---------- respaldo ---------- */
function baja(nom, tipo, t) { const u = URL.createObjectURL(new Blob([t], { type: tipo })), a = el("a", { href: u, download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
function pintarDatos() {
  $("#d-estado").textContent = !E.carros.length ? "Todavía no hay carros guardados." : `${pl(E.carros.length, "carro")} en este navegador. ${E.respaldo ? `Último respaldo ${hace(E.respaldo)}.` : "Aún no descargas un respaldo."}`;
  $("#d-bajar").disabled = !E.carros.length;
}
$("#d-bajar").addEventListener("click", () => { E.respaldo = hoy(); guardar(); baja(`cofre-respaldo-${hoy()}.json`, "application/json", JSON.stringify(E, null, 1)); pintarDatos(); tosta("Respaldo descargado."); });
$("#d-subir").addEventListener("change", async (ev) => {
  const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
  try {
    if (f.size > 2e7) throw new Error("tamaño");
    const n = limpiar(JSON.parse(await f.text())), ids = new Set(n.carros.map((c) => c.id));
    if (!n.carros.length) throw new Error("vacío");
    conDeshacer(`Se cargaron ${pl(n.carros.length, "carro")}.`, () => { E.carros = [...E.carros.filter((c) => !ids.has(c.id)), ...n.carros]; E.activo = n.activo; editando = false; });
    ir("cochera");
  } catch { tosta("Ese archivo no es un respaldo de Cofre. Elige el que termina en .json."); }
});
function calendario(c) {
  const ev = tareas(c).filter((x) => x.vence); if (!ev.length) return tosta("Aún no hay fechas que llevar. Anota cuándo fue el último servicio.");
  const q = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n"), k = (s) => s.replaceAll("-", ""), sello = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  // RFC 5545: líneas de máximo 75 octetos.
  const dobla = (s) => { const o = []; let a = "", n = 0; for (const ch of s) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { o.push(a); a = " "; n = 1; } a += ch; n += b; } return [...o, a].join("\r\n"); };
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LKMr//Cofre//ES", "CALSCALE:GREGORIAN"];
  for (const x of ev) { const f = x.vence < hoy() ? hoy() : x.vence; L.push("BEGIN:VEVENT", `UID:${c.id}-${x.t.id}@cofre`, `DTSTAMP:${sello}`, `DTSTART;VALUE=DATE:${k(f)}`, `DTEND;VALUE=DATE:${k(masDias(f, 1))}`, `SUMMARY:${q(`${x.t.n}: ${nombre(c)}`)}`, `DESCRIPTION:${q(x.detalle)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${q(x.t.n)}`, "TRIGGER:-P7D", "END:VALARM", "END:VEVENT"); }
  L.push("END:VCALENDAR"); baja(`cofre-${norm(nombre(c)).replace(/[^a-z0-9]+/g, "-") || "carro"}.ics`, "text/calendar", L.map(dobla).join("\r\n") + "\r\n");
  tosta(`${pl(ev.length, "fecha")} en el archivo. Ábrelo para sumarlas a tu calendario.`);
}

/* ---------- guías ---------- */
$$(".guia").forEach((g) => {
  const id = g.id.slice(2), nivel = Object.keys(PLAN.niveles).find((k) => PLAN.niveles[k].guia === id), lista = $(".checar", g);
  const b = [];
  if (nivel) b.push(el("button.btn.si", { type: "button", onclick: () => { const c = carro(); ir("cochera"); if (!c) return; if (!c.niveles.includes(nivel)) c.niveles = Object.keys(PLAN.niveles).filter((k) => k === nivel || c.niveles.includes(k)); empiezaEditar(c, nivel); irA("#niveles"); $(`[data-k="r-${nivel}"]`)?.focus({ preventScroll: true }); } }, "Anotar este nivel"));
  if (lista) {
    $$("li", lista).forEach((li) => { const t = li.textContent; li.replaceChildren(el("label", {}, el("input", { type: "checkbox" }), t)); });
    b.push(el("button.btn.si", { type: "button", onclick: () => {
      const cajas = $$("input", lista), falta = cajas.filter((x) => !x.checked).map((x) => x.parentNode.textContent), c = carro();
      if (!c) { ir("cochera"); return tosta("Agrega tu carro para guardar la revisión."); }
      if (falta.length === cajas.length) return tosta("Marca lo que ya revisaste.");
      const tit = $("h3", g).textContent;
      conDeshacer(`Revisión guardada en ${nombre(c)}.`, () => { c.servicios.push({ id: uid(), f: hoy(), km: kmActual(c), t: falta.length ? [] : ["revision"], costo: null, taller: "", nota: `${tit}. ${falta.length ? "Quedó sin revisar: " + falta.join("; ") : "Todo revisado."}`.slice(0, 600) }); });
      cajas.forEach((x) => { x.checked = false; });
    } }, "Guardar revisión"));
  }
  if (b.length) $(".cuerpo", g).append(el("div.btns", {}, b));
});

/* ---------- navegación y arranque ---------- */
let tT;
function tosta(m, accion, fn) { const t = $("#tosta"); clearTimeout(tT); t.replaceChildren(el("span", {}, m), ...(accion ? [el("button", { type: "button", onclick: () => { t.replaceChildren(); fn(); } }, accion)] : [])); tT = setTimeout(() => t.replaceChildren(), accion ? 9000 : 5000); }
const VISTAS = ["cochera", "guias", "indice", "respaldo"];
function ir(v) { if (location.hash.slice(1) !== v) history.pushState(null, "", "#" + v); ruta(); }
function ruta() {
  const h = decodeURIComponent(location.hash.slice(1)); let v = VISTAS.includes(h) ? h : h.startsWith("g-") ? "guias" : "cochera";
  $$(".vista").forEach((s) => s.classList.toggle("activa", s.id === v));
  $$(".menu a").forEach((a) => { if (a.hash === "#" + v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (v === "indice") pintaIndice();
  if (h.startsWith("g-")) { const g = document.getElementById(h); if (g) { g.open = true; g.scrollIntoView({ block: "start" }); $("summary", g).focus({ preventScroll: true }); } } else if (v !== "cochera") scrollTo(0, 0);
}
addEventListener("hashchange", ruta); addEventListener("popstate", ruta);
addEventListener("storage", (e) => { if (e.key === CLAVE && !editando && !dlg.open) { leer(); if (!e.newValue) E = vacio(); pintar(); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && !editando && !dlg.open) pintar(); }); // cambia el día con la página abierta
let tI; for (const i of ["#i-q", "#i-marca", "#i-anio"]) $(i).addEventListener("input", () => { clearTimeout(tI); tI = setTimeout(() => { tope = 40; pintaIndice(); }, 120); });
$("#i-mas").addEventListener("click", () => { tope += 60; pintaIndice(); });
leer(); document.documentElement.classList.add("js"); buscador($("#alta")); pintar(); ruta();
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
