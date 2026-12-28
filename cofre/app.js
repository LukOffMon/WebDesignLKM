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
function vacio() { return { v: 1, activo: null, respaldo: null, pospuesto: null, carros: [] }; }
const txt = (v, n = 80) => String(v ?? "").slice(0, n);
const numero = (v, max) => { if (v == null || v === "") return null; const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= max ? n : null; };
// Versiones anteriores guardaban 0 donde no había dato; en estos campos un 0 real no existe.
const dato = (v, max) => numero(v, max) || null;
const COMB = { gas: "Gasolina", diesel: "Diésel", hibrido: "Híbrido", electrico: "Eléctrico" };
// Un respaldo puede venir roto o editado a mano: se reconstruye campo por campo.
function limpiar(d) {
  const r = vacio();
  if (!d || typeof d !== "object" || !Array.isArray(d.carros)) throw new Error("formato");
  const arr = (x) => (Array.isArray(x) ? x : []).filter((y) => y && typeof y === "object");
  r.carros = arr(d.carros).map((c) => {
    const comb = COMB[c.comb] ? c.comb : "gas", f = c.ficha || {};
    return {
      id: txt(c.id, 40) || uid(), marca: txt(c.marca, 40), modelo: txt(c.modelo), version: txt(c.version), alias: txt(c.alias, 40), anio: dato(c.anio, 2100), placas: txt(c.placas, 15), comb, ejemplo: !!c.ejemplo,
      ficha: Object.fromEntries(Object.keys(FICHA).map((k) => [k, txt(f[k], k === "notas" ? 600 : 80)])),
      kms: arr(c.kms).filter((x) => esFecha(x.f) && numero(x.km, 3e6) != null).map((x) => ({ f: x.f, km: Math.round(x.km) })),
      niveles: (Array.isArray(c.niveles) ? c.niveles : []).filter((k) => Object.hasOwn(PLAN.niveles, k)),
      lecturas: arr(c.lecturas).filter((x) => esFecha(x.f)).map((x) => ({ id: txt(x.id, 40) || uid(), f: x.f, km: dato(x.km, 3e6), v: Object.fromEntries(Object.entries(x.v || {}).filter(([k, n]) => Object.hasOwn(PLAN.niveles, k) && numero(n, 100) != null).map(([k, n]) => [k, Number(n)])) })),
      tareas: arr(c.tareas).filter((t) => t.id && t.n).map((t) => ({ id: txt(t.id, 40), n: txt(t.n), km: numero(t.km, 1e6) || 0, m: numero(t.m, 600) || 0, on: t.on !== false, tipo: t.tipo === "tramite" ? "tramite" : undefined, vence: esFecha(t.vence) ? t.vence : undefined })),
      servicios: arr(c.servicios).filter((s) => esFecha(s.f)).map((s) => ({ id: txt(s.id, 40) || uid(), f: s.f, km: dato(s.km, 3e6), t: (Array.isArray(s.t) ? s.t : []).map((x) => txt(x, 40)), costo: dato(s.costo, 1e8), taller: txt(s.taller), nota: txt(s.nota, 600) })),
      llantas: arr(c.llantas).filter((l) => esFecha(l.f)).map((l) => ({ f: l.f, di: dato(l.di, 150), dd: dato(l.dd, 150), ti: dato(l.ti, 150), td: dato(l.td, 150) })),
      cargas: arr(c.cargas).filter((g) => esFecha(g.f) && numero(g.km, 3e6) != null && numero(g.l, 2000)).map((g) => ({ id: txt(g.id, 40) || uid(), f: g.f, km: Math.round(g.km), l: Number(g.l), costo: dato(g.costo, 1e7), lleno: g.lleno !== false, salto: !!g.salto }))
    };
  });
  r.activo = r.carros.some((c) => c.id === d.activo) ? d.activo : r.carros[0]?.id || null;
  r.respaldo = esFecha(d.respaldo) ? d.respaldo : null; r.pospuesto = esFecha(d.pospuesto) ? d.pospuesto : null;
  return r;
}
const FICHA = { motor: "Motor", trans: "Transmisión", aceite: "Aceite (tipo y norma)", litros: "Litros de aceite", tanque: "Tanque (litros)", llanta: "Medida de llanta", psiDel: "Presión delantera (psi)", psiTra: "Presión trasera (psi)", rend: "Rendimiento de catálogo", vin: "Número de serie (VIN)", notas: "Notas" };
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
const nomNivel = (k) => PLAN.niveles[k].n.replaceAll("\u00ad", "");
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
  const antesPorKm = venceKm && venceKm > hoy() && (!venceT || venceKm < venceT) ? ` A tu ritmo, hacia ${fecha(venceKm).toLocaleDateString("es-MX", { month: "long", year: "numeric" })}.` : "";
  r.detalle = `Toca ${partes.join(" o ")}. Última vez: ${bonita(u.f)}${u.km != null ? `, ${nf.format(u.km)} km` : ""}.${antesPorKm}`;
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
  for (const k of c.niveles) {
    const N = PLAN.niveles[k], u = ultimoNivel(c, k), s = estadoNivel(k, u?.n), base = { t: nomNivel(k), guia: N.guia, hacer: () => { empiezaEditar(c, k); irA("#niveles"); $(`[data-k="r-${k}"]`)?.focus({ preventScroll: true }); } };
    if (s.c === "mal") p.push({ ...base, c: "mal", s: s.t, d: u.n < MIN ? N.bajo : N.alto });
    else if (u && !N.libre && u.antes && u.antes.v[k] - u.n >= 20) p.push({ ...base, c: "ojo", s: "Va bajando", d: `Bajó bastante desde el ${bonita(u.antes.f)}${u.km != null && u.antes.km != null && u.km > u.antes.km ? `, en ${nf.format(u.km - u.antes.km)} km` : ""}. Vuelve a medir pronto.` });
  }
  for (const x of presiones(c).r) if (x.c === "mal") p.push({ c: "mal", s: x.t, t: `Llanta ${x.n.toLowerCase()}`, d: `Marcó ${x.v} psi y pide ${x.m}.`, guia: "llantas", hacer: () => dialogoLlantas(c) });
  for (const x of tareas(c)) if (x.orden < 2) p.push({ c: x.clase, s: x.sello, t: x.t.n, d: x.detalle, guia: PLAN.tareas.find((t) => t.id === x.t.id)?.guia, hacer: () => (x.t.tipo ? dialogoTarea(c, x.t) : dialogoServicio(c, [x.t.id])) });
  return p.sort((a, b) => (a.c === "mal" ? 0 : 1) - (b.c === "mal" ? 0 : 1));
}
// Rendimiento de tanque lleno a tanque lleno; las cargas parciales se suman y un hueco corta la cuenta.
const unidad = (c) => (c.comb === "electrico" ? { u: "kWh", r: "km/kWh", n: "Carga", ns: "Cargas" } : { u: "litros", r: "km/l", n: c.comb === "diesel" ? "Diésel" : "Gasolina", ns: c.comb === "diesel" ? "Diésel" : "Gasolina" });
function consumo(c) {
  const g = [...c.cargas].sort((a, b) => a.km - b.km || porFecha(a, b)), pts = []; let base = null, l = 0, km = 0, lt = 0;
  for (const x of g) {
    if (x.salto) base = null;
    if (base) l += x.l;
    if (x.lleno) { if (base && x.km > base.km && l > 0) { pts.push({ f: x.f, v: (x.km - base.km) / l }); km += x.km - base.km; lt += l; } base = x; l = 0; }
  }
  return { pts, prom: lt ? km / lt : null, ult: pts.at(-1)?.v ?? null };
}
function gastos(c) {
  const de = masMeses(hoy(), -12), suma = (l) => l.filter((x) => x.f >= de).reduce((s, x) => s + (x.costo || 0), 0);
  return { serv: suma(c.servicios), comb: suma(c.cargas) };
}

/* ---------- alta de carros ---------- */
function notaModelo(c) { return PLAN.notas.find((n) => norm(n.marca) === norm(c.marca) && n.modelo.test(c.modelo + " " + c.version) && c.anio >= n.de && c.anio <= n.a); }
function nuevoCarro(d) {
  const c = { id: uid(), marca: "", modelo: "", version: "", alias: "", anio: null, placas: "", comb: "gas", ...d, kms: [], lecturas: [], servicios: [], llantas: [], cargas: [] };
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
  c.cargas = [[62, 85960, 41.2], [49, 86515, 40.1], [35, 87010, 38.6], [21, 87035, 0], [16, 87330, 24.4]].filter((x) => x[2]).map(([n, km, l]) => ({ id: uid(), f: d(n), km, l, costo: null, lleno: true, salto: false }));
  return c;
}
function agrega(c) { cambia(() => { E.carros.push(c); E.activo = c.id; }); try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch { /* no disponible */ } ir("cochera"); scrollTo(0, 0); }

/* ---------- pintar cochera ---------- */
let editando = false, borrador = {}, filtroH = "todo", todoH = false;
// Al repintar, cada nivel, barra y cifra arranca donde estaba y se mueve hasta su valor nuevo.
const previo = new Map(); let porMover = [];
function mueve(nodo, prop, clave, valor) {
  const a = previo.get(clave); nodo.style.setProperty(prop, a ?? valor); previo.set(clave, valor);
  if (a != null && a !== valor) porMover.push(() => nodo.style.setProperty(prop, valor));
  return nodo;
}
const raiz = $("#carro");
function pintar() {
  const foco = document.activeElement?.dataset?.k, c = carro();
  $("#entrada").hidden = !!c; raiz.hidden = !c;
  $("#sin-guardar").hidden = guardable; $("#datos-danados").hidden = !danado;
  porMover = []; const p = E.carros.reduce((s, x) => s + (x.ejemplo ? 0 : pendientes(x).length), 0);
  raiz.replaceChildren(...(c ? vistaCarro(c) : []));
  if (porMover.length) { void raiz.offsetWidth; porMover.forEach((f) => f()); }
  try { (p ? navigator.setAppBadge?.(p) : navigator.clearAppBadge?.())?.catch?.(() => {}); } catch { /* no disponible */ }
  pintarDatos();
  if (foco) $(`[data-k="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}
const ICO = { gas: "M5 20V5h9v15M3.5 20h12M7.5 8.5h4M14 10h2.5v6a1.5 1.5 0 0 0 3 0V9L17 6.5", rayo: "M13 3 6 13.5h5L10 21l7.5-10.5H12.5z", llave: "M20 7.5a5 5 0 0 1-6.6 5.4L7 19.3a2 2 0 0 1-2.8-2.8L10.6 10A5 5 0 0 1 16 3.5L13.3 6.2l.8 2.9 2.9.8z", aro: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7", odo: "M4 17a8.5 8.5 0 1 1 16 0M12 14l4-4.5M4 17h16", manda: "M12 15V4m-4 4 4-4 4 4M5 13v6.5h14V13" };
function icono(k) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS(s.namespaceURI, "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "ico"); p.setAttribute("d", ICO[k]); s.append(p); return s; }
function vistaCarro(c) {
  const p = pendientes(c), hayAlgo = c.lecturas.length || c.servicios.length, U = unidad(c), g = gastos(c);
  const registros = c.lecturas.length + c.servicios.length + c.cargas.length, tocaResp = !c.ejemplo && registros >= 4 && (!E.respaldo || dias(E.respaldo, hoy()) > 45) && (!E.pospuesto || dias(E.pospuesto, hoy()) > 14);
  const sinReg = tareas(c).filter((x) => !x.clase).length;
  return [
    cabecera(c),
    c.ejemplo && el("p.aviso", {}, "Este carro es de ejemplo, con datos inventados para que veas cómo funciona. ", el("button.btn.texto", { type: "button", onclick: () => borraCarro(c) }, "Quitar ejemplo")),
    el("div.atajos", { role: "group", "aria-label": "Anotar" }, [[U.n, c.comb === "electrico" ? "rayo" : "gas", () => dialogoCarga(c), "gas"], ["Servicio", "llave", () => dialogoServicio(c, []), "serv"], ["Presión", "aro", () => dialogoLlantas(c), "pres"], ["Kilómetros", "odo", () => dialogoKm(c), "kms"]].map(([t, i, f, k]) => el("button", { type: "button", "data-k": "at-" + k, onclick: f }, icono(i), t))),
    el("section.bloque.sigue", { id: "sigue" },
      el("div.cab", {}, el("h2", {}, "Qué sigue"), el("button.btn", { type: "button", "data-k": "comp", onclick: () => comparte(c) }, icono("manda"), "Compartir resumen")),
      p.length
        ? el("ul.pendientes", {}, p.map((x) => el("li", {}, el("button", { type: "button", "data-k": "p-" + x.t, onclick: x.hacer }, el("b", {}, x.t), el("span.sello." + x.c, {}, x.s)), el("p", {}, x.d, " ", x.guia && el("a", { href: "#g-" + x.guia }, "Ver guía")))))
        : el("p", {}, hayAlgo ? "Nada urgente con lo que has anotado." : "Empieza por medir los niveles. Luego pon al día tus servicios para que Cofre lleve la cuenta."),
      sinReg > 4 && !c.ejemplo && el("div.alDia", {}, el("p", {}, el("b", {}, `${sinReg} tareas todavía no tienen fecha. `), "Con una aproximada basta para empezar la cuenta."), el("button.btn.si", { type: "button", "data-k": "aldia", onclick: () => dialogoAlDia(c) }, "Poner al día"))),
    tocaResp && el("div.alDia", {}, el("p", {}, el("b", {}, E.respaldo ? `Tu último respaldo fue ${hace(E.respaldo)}. ` : "Aún no tienes respaldo. "), "Si se borran los datos del navegador, se pierde tu historial."), el("div.btns", {}, el("button.btn.si", { type: "button", onclick: () => { respalda(); pintar(); } }, "Guardar respaldo"), el("button.btn.texto", { type: "button", onclick: () => cambia(() => { E.pospuesto = hoy(); }) }, "Ahora no"))),
    el("div.dos.bloque", {},
      el("section", { id: "mantenimiento" },
        el("div.cab", {}, el("h2", {}, "Mantenimiento"), el("div.btns", {}, el("button.btn.si", { type: "button", "data-k": "serv", onclick: () => dialogoServicio(c, []) }, "Anotar servicio"), el("button.btn", { type: "button", "data-k": "tarea", onclick: () => dialogoTarea(c) }, "Nueva tarea"))),
        el("p.suave", { style: { "margin-bottom": "1rem" } }, "Intervalos de uso general. Ajústalos a tu manual con «Editar»."),
        listaTareas(c),
        c.tareas.some((t) => !t.on) && el("p.nota-f", {}, "Ocultas: ", c.tareas.filter((t) => !t.on).map((t) => el("button.btn.texto", { type: "button", onclick: () => cambia(() => { t.on = true; }) }, `Mostrar ${t.n.toLowerCase()}`)))),
      el("div.lado", {}, panelCombustible(c, U), panelLlantas(c), panelFicha(c))),
    panelTendencia(c),
    el("section.bloque", { id: "historial" },
      el("div.cab", {}, el("h2", {}, "Historial"), el("div.btns", {}, el("button.btn", { type: "button", onclick: () => { todoH = true; filtroH = "todo"; pintar(); print(); } }, "Imprimir"), el("button.btn", { type: "button", onclick: () => hojaCsv(c) }, "Hoja de cálculo"), el("button.btn", { type: "button", onclick: () => calendario(c) }, "Llevar a mi calendario"))),
      (g.serv > 0 || g.comb > 0) && el("p.num", {}, `En los últimos 12 meses anotaste ${[g.serv > 0 && `${pesos.format(g.serv)} en servicios`, g.comb > 0 && `${pesos.format(g.comb)} en ${U.n.toLowerCase()}`].filter(Boolean).join(" y ")}.`),
      historial(c))
  ].filter(Boolean);
}
function cabecera(c) {
  const km = kmActual(c), linea = [c.marca, c.alias && c.modelo, c.version, c.anio, c.placas].filter(Boolean).join(", ");
  const cifras = String(km ?? 0).padStart(6, "0"), ceros = km ? cifras.length - String(km).length : 6, L = panelNiveles(c);
  return el("section.banda" + (editando ? ".editando" : ""), { id: "niveles", "aria-label": `${nombre(c)}, niveles` },
    el("nav.carros", { "aria-label": "Tus carros" }, E.carros.map((x) => { const n = pendientes(x).length; return el("button.btn", { type: "button", "aria-pressed": String(x.id === c.id), "data-k": "car-" + x.id, onclick: () => { editando = false; abiertas = null; todoH = false; cambia(() => { E.activo = x.id; }); } }, nombre(x), n > 0 && el("span.pend", {}, String(n), el("span.solo-lector", {}, " pendientes"))); }),
      el("button.btn", { type: "button", "data-k": "otro", onclick: () => dialogoAlta() }, "Agregar carro")),
    el("div.auto", {},
      el("div.quien", {}, el("h2", {}, nombre(c)), el("p.linea", {}, linea, " ", el("button.btn.texto", { type: "button", "data-k": "editar", onclick: () => dialogoCarro(c) }, "Editar datos")),
        el("div.odo", {}, el("span.cifras.num", { role: "img", "aria-label": km == null ? "Sin kilometraje" : `${nf.format(km)} kilómetros` }, [...cifras].map((x, i) => mueve(el(i < ceros ? "i.cero" : "i", { "aria-hidden": "true" }, el("span", {}, "0\n1\n2\n3\n4\n5\n6\n7\n8\n9")), "--d", "d" + (cifras.length - i), +x))), "km",
          el("button.btn.texto", { type: "button", "data-k": "km", onclick: () => dialogoKm(c) }, km == null ? "Poner kilometraje" : "Actualizar"))),
      L.tablero, L.pie));
}
function irA(sel) { const s = $(sel); if (!s) return; s.setAttribute("tabindex", "-1"); s.scrollIntoView({ block: "start" }); s.focus({ preventScroll: true }); }

const marcas = () => el("div.marcas", { "aria-hidden": "true" }, el("span.max", {}, el("b", {}, "MAX")), el("span.min", {}, el("b", {}, "MIN")));
// Convierte un depósito en control: dedo, mouse o flechas del teclado.
function arrastrable(d, est, k, n, alMover) {
  const inp = el("input", { type: "range", min: 0, max: 100, step: 1, value: String(n ?? 50), "data-k": alMover && "r-" + k, "aria-label": nomNivel(k), "aria-valuetext": n == null ? "Sin lectura" : `${n} por ciento, ${estadoNivel(k, n).t}` });
  let zona = null;
  const pon = () => {
    const v = +inp.value, s = estadoNivel(k, v), z = v < MIN ? 0 : v > MAX ? 2 : 1;
    alMover?.(v); d.classList.remove("sin"); d.style.setProperty("--n", v); est.className = "est " + s.c; est.textContent = s.t; inp.setAttribute("aria-valuetext", `${v} por ciento, ${s.t}`);
    if (zona != null && z !== zona) try { navigator.vibrate?.(12); } catch { /* sin vibración */ } // se siente al cruzar MIN o MAX
    zona = z;
  };
  // El arrastre se calcula con la posición del dedo: no todos los navegadores ponen vertical un control «range».
  const mide = (e) => { const r = inp.getBoundingClientRect(); inp.value = Math.round(Math.min(1, Math.max(0, (r.bottom - e.clientY) / r.height)) * 100); pon(); };
  inp.addEventListener("input", pon);
  inp.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); inp.focus({ preventScroll: true }); inp.setPointerCapture(e.pointerId); mide(e); });
  inp.addEventListener("pointermove", (e) => { if (inp.hasPointerCapture(e.pointerId)) mide(e); });
  d.append(inp);
}
function panelNiveles(c) {
  const ult = [...c.lecturas].sort(porFecha).at(-1), viejo = ult && dias(ult.f, hoy()) > 30;
  const cols = c.niveles.map((k) => {
    const N = PLAN.niveles[k], u = ultimoNivel(c, k), n = editando ? borrador[k] : u?.n, s = estadoNivel(k, n);
    const est = el("span.est" + (s.c ? "." + s.c : ""), {}, s.t);
    const d = el((editando ? "label" : "button") + ".dep" + (n == null ? ".sin" : ""), { style: { "--c": N.c }, ...(editando ? {} : { type: "button", "data-k": "niv-" + k, onclick: () => empiezaEditar(c, k) }) }, el("span.tubo", {}, el("span.liq"), el("span.mango")), el("span", {}, el("span.nom", {}, N.n), est));
    mueve(d, "--n", "n-" + k, n ?? 0);
    if (editando) arrastrable(d, est, k, n, (v) => { borrador[k] = v; previo.set("n-" + k, v); });
    return d;
  });
  const tablero = c.niveles.length ? el("div.tablero", {}, marcas(), el("div.corre", {}, el("div.depositos", {}, cols))) : el("p.tablero", {}, "No hay líquidos elegidos. Usa «Elegir líquidos» para mostrar los de tu carro.");
  if (!editando) return { tablero, pie: el("div.pieN", {},
    el("p.suave", {}, ult ? `Última lectura ${hace(ult.f)}.${viejo ? " Ya toca medir de nuevo." : ""}` : "Toca un depósito para anotar dónde está."),
    el("div.btns", {}, el("button.btn.si", { type: "button", "data-k": "medir", onclick: () => empiezaEditar(c) }, "Medir niveles"), el("button.btn", { type: "button", "data-k": "cuales", onclick: () => dialogoNiveles(c) }, "Elegir líquidos"))) };
  const f = el("input", { type: "date", name: "f", value: hoy(), max: hoy(), required: true }), k = el("input", { name: "km", inputmode: "numeric", autocomplete: "off", value: kmActual(c) ?? "" }), err = el("p.aviso", { role: "alert", hidden: true });
  return { tablero, pie: el("form.pieN.guardar", { novalidate: true, onsubmit: (ev) => { ev.preventDefault(); guardaLectura(c, f, k, err); } },
    el("p", {}, "Arrastra cada nivel hasta donde lo viste en el carro."),
    el("div.rejilla", {}, el("label.campo", {}, "Fecha", f), el("label.campo", {}, "Kilometraje", k)), err,
    el("div.btns", {}, el("button.btn.si", { type: "submit" }, "Guardar lectura"), el("button.btn", { type: "button", onclick: () => { editando = false; pintar(); $('[data-k="medir"]')?.focus(); } }, "Cancelar"))) };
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
    x.clase && el("div.vida", { "aria-hidden": "true" }, mueve(el("i." + x.clase), "--p", "p-" + x.t.id, x.p)));
}
// Una sola serie por gráfica. Con el dedo o el mouse se lee cada punto; todos los valores están también en el historial.
function grafica(pts, { y0, y1, refs = [], lee, nombre: nom }) {
  const W = 340, H = 120, X0 = 8, X1 = 248, Y0 = 10, Y1 = 108, NS = "http://www.w3.org/2000/svg";
  const g = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x) e.textContent = x; return e; };
  const a = pts[0].f, tot = Math.max(1, dias(a, pts.at(-1).f)), x = (p) => X0 + (dias(a, p.f) / tot) * (X1 - X0), y = (v) => Y1 - ((v - y0) / (y1 - y0)) * (Y1 - Y0);
  const svg = g("svg", { viewBox: `0 0 ${W} ${H}`, class: "graf", role: "img", "aria-label": `${nom}. ${lee(pts[0])} ${lee(pts.at(-1))}` });
  for (const q of refs) svg.append(g("line", { x1: 0, x2: X1 + 8, y1: y(q.v), y2: y(q.v), class: "ref" }), g("text", { x: X1 + 16, y: y(q.v) + 4 }, q.n));
  svg.append(g("polyline", { points: pts.map((p) => `${x(p).toFixed(1)},${y(p.v).toFixed(1)}`).join(" "), class: "serie" }));
  const pto = g("circle", { r: 5, class: "pto" }), pie = el("figcaption.num"), mira = (p) => { pto.setAttribute("cx", x(p)); pto.setAttribute("cy", y(p.v)); pie.textContent = lee(p); };
  svg.append(pto); mira(pts.at(-1));
  const cerca = (e) => { const r = svg.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * W; mira(pts.reduce((m, p) => (Math.abs(x(p) - px) < Math.abs(x(m) - px) ? p : m))); };
  svg.addEventListener("pointermove", cerca); svg.addEventListener("pointerdown", cerca); svg.addEventListener("pointerleave", () => mira(pts.at(-1)));
  return el("figure.grafica", {}, svg, pie);
}
function panelTendencia(c) {
  const l = [...c.lecturas].sort(porFecha), ks = c.niveles.filter((k) => new Set(l.filter((x) => x.v[k] != null).map((x) => x.f)).size > 1);
  if (!ks.length) return null;
  return el("section.bloque", { id: "tendencia" }, el("h2", {}, "Cómo han cambiado los niveles"),
    el("div.multiples", {}, ks.map((k) => el("div", {}, el("h3", {}, nomNivel(k)), grafica(l.filter((x) => x.v[k] != null).map((x) => ({ f: x.f, v: x.v[k] })), { y0: 0, y1: 100, refs: [{ v: MAX, n: "MAX" }, { v: MIN, n: "MIN" }], nombre: nomNivel(k), lee: (p) => `${bonita(p.f)}: ${estadoNivel(k, p.v).t.toLowerCase()}.` })))));
}
function panelCombustible(c, U) {
  const q = consumo(c), fx = (v) => v.toFixed(1), vs = q.pts.map((p) => p.v), y0 = Math.max(0, Math.floor(Math.min(...vs) - 2)), y1 = Math.ceil(Math.max(...vs) + 2);
  return el("section.panel", { id: "combustible" }, el("div.cab", {}, el("h2", {}, U.ns), el("button.btn", { type: "button", "data-k": "carga", onclick: () => dialogoCarga(c) }, "Anotar carga")),
    q.ult == null
      ? el("p.suave", {}, c.cargas.length ? `Falta otra carga con ${U.u === "kWh" ? "la batería" : "el tanque"} al tope para calcular tu rendimiento.` : `Anota dos cargas al tope y verás cuántos ${U.r} da tu carro.`)
      : [el("dl.cifra", {}, el("div", {}, el("dt", {}, "Último"), el("dd.num", {}, fx(q.ult), el("small", {}, " " + U.r))), el("div", {}, el("dt", {}, "Promedio"), el("dd.num", {}, fx(q.prom), el("small", {}, " " + U.r)))),
        q.pts.length > 1 && grafica(q.pts, { y0, y1, refs: [{ v: q.prom, n: `Prom. ${fx(q.prom)}` }], nombre: "Rendimiento", lee: (p) => `${bonita(p.f)}: ${fx(p.v)} ${U.r}.` })],
    c.ficha.rend && el("p.nota-f", {}, `De catálogo: ${c.ficha.rend}.`));
}
function panelLlantas(c) {
  const p = presiones(c), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), g = (t, a) => { const e = document.createElementNS(svg.namespaceURI, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); };
  svg.setAttribute("viewBox", "0 0 96 170"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "planta");
  p.r.forEach((x, i) => g("rect", { x: i % 2 ? 78 : 6, y: i < 2 ? 28 : 110, width: 12, height: 32, rx: 4, class: "rueda " + x.c }));
  g("path", { d: "M27 8Q48 1 69 8Q77 12 77 28V140Q77 160 66 164Q48 168 30 164Q19 160 19 140V28Q19 12 27 8Z", class: "caja" });
  g("path", { d: "M26 58Q48 46 70 58L65 74Q48 67 31 74ZM31 126Q48 132 65 126L69 142Q48 150 27 142ZM25 66 29 78V120L25 132ZM71 66 67 78V120L71 132Z", class: "vidrio" });
  const dato = (x) => el("div.dato" + (x.c ? "." + x.c : ""), {}, el("span", {}, x.n), el("b.num", {}, x.v == null ? "Sin dato" : `${x.v} psi`), x.v != null && el("span.est2", {}, x.t));
  return el("section.panel", { id: "llantas" }, el("div.cab", {}, el("h2", {}, "Llantas"), el("button.btn", { type: "button", "data-k": "psi", onclick: () => dialogoLlantas(c) }, "Anotar presión")),
    el("div.llantas", {}, p.r.map(dato), svg),
    el("p.nota-f", {}, p.f ? `Medidas ${hace(p.f)}, en frío. ` : "Mide en frío. ", el("a", { href: "#g-llantas" }, "Cómo medir")));
}
function panelFicha(c) {
  const n = notaModelo(c), f = Object.entries(FICHA).filter(([k]) => c.ficha[k]);
  return el("section.panel", {}, el("div.cab", {}, el("h2", {}, "Ficha"), el("button.btn", { type: "button", "data-k": "ficha", onclick: () => dialogoCarro(c, true) }, "Editar")),
    el("dl.ficha", {}, el("dt", {}, "Combustible"), el("dd", {}, COMB[c.comb]), f.map(([k, t]) => [el("dt", {}, t), el("dd", {}, c.ficha[k])])),
    n ? el("p.nota-f", {}, n.texto) : (!c.ficha.aceite || !c.ficha.psiDel) && el("p.nota-f", {}, "Anota el aceite de tu manual y la presión de la etiqueta del marco de la puerta: así los tienes a la mano en la refaccionaria."));
}
const nomTarea = (c, id) => c.tareas.find((t) => t.id === id)?.n || PLAN.tareas.find((t) => t.id === id)?.n || "Tarea borrada";
function registros(c) {
  const U = unidad(c);
  return [
    ...c.servicios.map((s) => ({ g: "servicios", f: s.f, km: s.km, costo: s.costo, t: s.t.map((x) => nomTarea(c, x)).join(", ") || "Servicio", d: [s.taller, s.costo != null && pesos.format(s.costo), s.nota].filter(Boolean).join(". "), ed: () => dialogoServicio(c, s.t, s), q: () => { c.servicios = c.servicios.filter((x) => x.id !== s.id); } })),
    ...c.lecturas.map((l) => ({ g: "mediciones", f: l.f, km: l.km, t: "Lectura de niveles", d: Object.entries(l.v).map(([k, n]) => `${nomNivel(k)}: ${estadoNivel(k, n).t.toLowerCase()}`).join(", "), q: () => { c.lecturas = c.lecturas.filter((x) => x.id !== l.id); } })),
    ...c.llantas.map((l) => ({ g: "mediciones", f: l.f, t: "Presión de llantas", d: `Delanteras ${l.di ?? "?"} y ${l.dd ?? "?"}, traseras ${l.ti ?? "?"} y ${l.td ?? "?"} psi`, q: () => { c.llantas = c.llantas.filter((x) => x !== l); } })),
    ...c.cargas.map((x) => ({ g: "cargas", f: x.f, km: x.km, costo: x.costo, t: `${U.n}, ${x.l} ${U.u}`, d: [x.costo != null && pesos.format(x.costo), !x.lleno && "Carga parcial", x.salto && "Faltó anotar una carga antes"].filter(Boolean).join(". "), ed: () => dialogoCarga(c, x), q: () => { c.cargas = c.cargas.filter((y) => y.id !== x.id); } }))
  ].sort((a, b) => -porFecha(a, b) || (b.km || 0) - (a.km || 0));
}
function historial(c) {
  const t = registros(c);
  if (!t.length) return el("p.suave", {}, "Aquí se junta todo lo que anotes: lecturas, servicios, cargas y presiones. Sirve para el taller y para cuando vendas el carro.");
  const grupos = [["todo", "Todo"], ["servicios", "Servicios"], ["mediciones", "Mediciones"], ["cargas", unidad(c).ns]].filter(([k]) => k === "todo" || t.some((x) => x.g === k));
  if (!grupos.some(([k]) => k === filtroH)) filtroH = "todo";
  const h = t.filter((x) => filtroH === "todo" || x.g === filtroH), corto = todoH ? h : h.slice(0, 12); let mes = "";
  return [grupos.length > 2 && el("div.filtro", { role: "group", "aria-label": "Mostrar en el historial" }, grupos.map(([k, n]) => el("button", { type: "button", "aria-pressed": String(k === filtroH), "data-k": "f-" + k, onclick: () => { filtroH = k; pintar(); } }, n))),
    el("ul.hist", {}, corto.map((x) => { const a = x.f.slice(0, 4), nuevo = a !== mes; mes = a; return el("li", {}, nuevo && el("p.anio.num", {}, a), el("time.num", { datetime: x.f }, fecha(x.f).toLocaleDateString("es-MX", { day: "numeric", month: "short" })), el("div", {}, el("h3", {}, x.t), el("p.suave.num", {}, [x.km != null && `${nf.format(x.km)} km`, x.d].filter(Boolean).join(". "))),
      el("div.btns", {}, x.ed && el("button.btn.texto", { type: "button", "aria-label": `Editar ${x.t}, ${bonita(x.f)}`, onclick: x.ed }, "Editar"), el("button.btn.texto", { type: "button", "aria-label": `Borrar ${x.t}, ${bonita(x.f)}`, onclick: () => conDeshacer("Registro borrado.", x.q) }, "Borrar"))); })),
    h.length > corto.length && el("button.btn", { type: "button", style: { "margin-top": "1rem" }, onclick: () => { todoH = true; pintar(); } }, `Ver ${pl(h.length - corto.length, "registro")} más`)];
}
function hojaCsv(c) {
  const h = registros(c); if (!h.length) return tosta("Todavía no hay registros que descargar.");
  // Un texto que empieza con =, +, - o @ se volvería fórmula al abrirlo en Excel.
  const q = (v) => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replaceAll('"', '""')}"`; };
  baja(`cofre-${archivo(c)}.csv`, "text/csv", "\ufeff" + [["Fecha", "Kilometraje", "Registro", "Detalle", "Costo"], ...h.map((x) => [x.f, x.km, x.t, x.d, x.costo])].map((f) => f.map(q).join(",")).join("\r\n") + "\r\n");
  tosta(`${pl(h.length, "registro")} en el archivo.`);
}
async function comparte(c) {
  const km = kmActual(c), p = pendientes(c), nv = c.niveles.map((k) => { const u = ultimoNivel(c, k); return u && `${nomNivel(k)}: ${estadoNivel(k, u.n).t.toLowerCase()} (${bonita(u.f)})`; }).filter(Boolean);
  const F = ["motor", "aceite", "litros", "llanta"].filter((k) => c.ficha[k]).map((k) => `${FICHA[k]}: ${c.ficha[k]}`);
  const t = [[c.marca, c.modelo, c.version, c.anio].filter(Boolean).join(" ") + (km != null ? `, ${nf.format(km)} km` : ""), F.join("\n"), nv.length && "Niveles\n" + nv.join("\n"), p.length ? "Pendientes\n" + p.map((x) => `${x.t}: ${x.s.toLowerCase()}`).join("\n") : "Sin pendientes anotados."].filter(Boolean).join("\n\n");
  try { if (navigator.share) return void await navigator.share({ title: nombre(c), text: t }); } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(t); tosta("Resumen copiado. Pégalo en WhatsApp o donde quieras."); }
  catch { abre("Resumen", [campo("Copia este texto", "t", t, { area: true, maxlength: null, readonly: true, rows: 12 })]); }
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
function dialogoCarga(c, g) {
  const U = unidad(c), tope = U.u === "kWh" ? "Batería al tope" : "Tanque lleno";
  abre(g ? "Editar carga" : `Anotar ${U.n.toLowerCase()}`, [
    el("div.rejilla", {}, cFecha(g?.f), cKm(g ? g.km : kmActual(c)), campo(U.u === "kWh" ? "kWh" : "Litros", "l", g?.l ?? "", { inputmode: "decimal" }), campo("Total pagado", "costo", g?.costo ?? "", { inputmode: "decimal" }, "Opcional")),
    el("fieldset.elige", {}, el("legend", {}, "Para calcular el rendimiento"), el("label", {}, el("input", { type: "checkbox", name: "lleno", checked: g ? g.lleno : true }), tope), el("label", {}, el("input", { type: "checkbox", name: "salto", checked: !!g?.salto }), "Antes de esta me faltó anotar una"))
  ], {
    guardarTxt: "Guardar carga",
    alGuardar: (d) => {
      const n = (v) => Number(v.replace(/[$\s]/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", ".")), km = entero(d.km), l = n(d.l), costo = d.costo.trim() ? n(d.costo) : null, m = validaFecha(d.f);
      if (m) return ["f", m]; if (km == null) return ["km", "Escribe el kilometraje: con él se calcula el rendimiento."];
      const mk = validaKm(c, d.f, km, g && c.kms.find((x) => x.f === g.f && x.km === g.km)); if (mk) return ["km", mk];
      if (!(l > 0 && l <= 2000)) return ["l", `Escribe cuántos ${U.u} cargaste, por ejemplo 38.5.`]; if (costo != null && !(costo >= 0 && costo < 1e7)) return ["costo", "Escribe el total solo con números."];
      const r = { id: g?.id || uid(), f: d.f, km, l, costo, lleno: !!d.lleno, salto: !!d.salto };
      conDeshacer("Carga guardada.", () => { if (g) Object.assign(g, r); else c.cargas.push(r); anotaKm(c, r.f, km); });
    }
  });
  if (!g) $('[name="l"]', dlg).focus();
}
// Primer día: fechas aproximadas de un jalón. Lo que solo va por kilómetros no se adivina.
function dialogoAlDia(c) {
  const f = tareas(c).filter((x) => !x.clase).map((x) => x.t), con = f.filter((t) => !t.tipo && t.m && !ultimaVez(c, t.id)), tr = f.filter((t) => t.tipo);
  const cuando = [["", "No sé"], ["0", "Este mes"], ["3", "Hace 3 meses"], ["6", "Hace 6 meses"], ["9", "Hace 9 meses"], ["12", "Hace un año"], ["24", "Hace 2 años"], ["36", "Hace 3 años"]];
  abre("Poner al día", [
    con.length > 0 && el("p.suave", {}, "¿Cuándo fue la última vez? Deja «No sé» en lo que no recuerdes. Después puedes corregir la fecha y el kilometraje en el historial."),
    con.length > 0 && el("div.rapidas", {}, con.map((t) => el("label", {}, el("span", {}, t.n), el("select", { name: "u_" + t.id }, cuando.map(([v, n]) => el("option", { value: v }, n)))))),
    tr.length > 0 && el("div.rejilla", {}, tr.map((t) => campo(`${t.n}: vence el`, "v_" + t.id, "", { type: "date" })))
  ], {
    alGuardar: (d) => {
      const g = {}; for (const t of con) if (d["u_" + t.id]) (g[d["u_" + t.id]] ||= []).push(t.id);
      const v = tr.filter((t) => esFecha(d["v_" + t.id])), n = Object.values(g).flat().length + v.length; if (!n) return [null, "Elige al menos una fecha o cierra esta ventana."];
      conDeshacer(`${pl(n, "tarea")} al día.`, () => { for (const [m, t] of Object.entries(g)) c.servicios.push({ id: uid(), f: masMeses(hoy(), -m), km: m === "0" ? kmActual(c) : null, t, costo: null, taller: "", nota: "Fecha aproximada" }); for (const t of v) t.vence = d["v_" + t.id]; });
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
  return { t: [motor, tt].filter(Boolean).join(", "), p: [d.trac[dr], !elec && e, d.clase[cl], ci && `${kml(ci)} km/l ciudad, ${kml(ca)} carretera${elec ? " (equivalente)" : ""}`].filter(Boolean).join(". "), comb: elec ? "electrico" : /^Di/.test(e) ? "diesel" : "gas", ficha: { motor, trans: tt, rend: ci ? `${kml(ci)} km/l en ciudad y ${kml(ca)} en carretera` : "" } };
}
// Ciudad y carretera combinadas como lo hace la EPA: 55 % y 45 %.
const mixto = (f) => (typeof f[2] !== "string" && f[7] && f[8] ? 0.425144 / (0.55 / f[7] + 0.45 / f[8]) : 0);
const mejor = (x, a) => Math.max(0, ...x.filas.filter((f) => !a || (f[0] <= a && f[1] >= a)).map(mixto));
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
  caja.replaceChildren(el("div.busca", {}, el("label.campo", { for: id }, "¿Qué carro traes?"), inp, sal, msg), el("div.btns", {}, el("button.btn", { type: "button", onclick: manual }, "Agregar a mano"), !antes && el("button.btn", { type: "button", onclick: () => agrega(ejemplo()) }, "Ver un carro de ejemplo")));
}
let tope = 40;
async function pintaIndice() {
  const cu = $("#i-cuenta");
  if (!I) { cu.textContent = "Abriendo el índice…"; try { await indice(); } catch { cu.replaceChildren("No se pudo abrir el índice. ", el("button.btn", { type: "button", onclick: pintaIndice }, "Intentar de nuevo")); return; }
    $("#i-marca").append(...I.d.marcas.map((m) => el("option", { value: m }, m))); }
  const mq = $("#i-marca").value, a = entero($("#i-anio").value), comb = $("#i-comb").value, orden = $("#i-orden").value, libre = !$("#i-q").value.trim() && !mq && a == null && !comb && orden === "nombre";
  $("#i-marcas").hidden = !libre; $("#i-res").hidden = libre; $("#i-limpia").hidden = libre;
  if (libre) {
    cu.textContent = "Elige una marca o escribe el modelo."; $("#i-mas").hidden = true;
    if (!$("#i-marcas").children.length) { const n = {}; for (const x of I.l) n[x.marca] = (n[x.marca] || 0) + 1; $("#i-marcas").append(...I.d.marcas.map((m) => el("li", {}, el("button", { type: "button", onclick: () => { $("#i-marca").value = m; tope = 40; pintaIndice(); $("#i-marca").focus({ preventScroll: true }); irA("#t-indice"); } }, m, el("span.num", {}, nf.format(n[m] || 0)))))); }
    return;
  }
  const r = busca($("#i-q").value, { marca: mq, anio: a >= 1900 && a <= 2100 ? a : null });
  if (comb) r.l = r.l.filter((x) => x.filas.some((f) => (!r.anio || (f[0] <= r.anio && f[1] >= r.anio)) && datosFila(x, f).comb === comb));
  if (orden === "nuevo") r.l.sort((p, q) => q.y1 - p.y1); if (orden === "rinde") r.l = r.l.map((x) => [mejor(x, r.anio), x]).sort((p, q) => q[0] - p[0]).map((x) => x[1]);
  cu.textContent = r.l.length ? `${pl(r.l.length, "modelo")}${r.anio ? ` de ${r.anio}` : ""}${r.sobran.length ? `. Sin coincidencias para «${r.sobran.join(" ")}», se muestran los más cercanos` : ""}.` : "Nada con esos datos. Prueba con menos palabras o agrégalo a mano desde tu cochera.";
  $("#i-res").replaceChildren(...r.l.slice(0, tope).map((x) => {
    const dt = el("details", {}, el("summary", {}, el("b", {}, `${x.marca} ${x.n}`), el("span.suave.num", {}, anios(x.y0, x.y1)), el("span.suave.mas", {}, pl(x.filas.length, "configuración", "configuraciones") + (mejor(x, r.anio) ? `, hasta ${mejor(x, r.anio).toFixed(1)} km/l` : ""))));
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
function respalda() { E.respaldo = hoy(); guardar(); baja(`cofre-respaldo-${hoy()}.json`, "application/json", JSON.stringify(E, null, 1)); pintarDatos(); tosta("Respaldo descargado."); }
$("#d-bajar").addEventListener("click", respalda);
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
const archivo = (c) => norm(nombre(c)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "carro";
function calendario(c) {
  const ev = tareas(c).filter((x) => x.vence); if (!ev.length) return tosta("Aún no hay fechas que llevar. Anota cuándo fue el último servicio.");
  const q = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n"), k = (s) => s.replaceAll("-", ""), sello = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  // RFC 5545: líneas de máximo 75 octetos.
  const dobla = (s) => { const o = []; let a = "", n = 0; for (const ch of s) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { o.push(a); a = " "; n = 1; } a += ch; n += b; } return [...o, a].join("\r\n"); };
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LKMr//Cofre//ES", "CALSCALE:GREGORIAN"];
  for (const x of ev) { const f = x.vence < hoy() ? hoy() : x.vence; L.push("BEGIN:VEVENT", `UID:${c.id}-${x.t.id}@cofre`, `DTSTAMP:${sello}`, `DTSTART;VALUE=DATE:${k(f)}`, `DTEND;VALUE=DATE:${k(masDias(f, 1))}`, `SUMMARY:${q(`${x.t.n}: ${nombre(c)}`)}`, `DESCRIPTION:${q(x.detalle)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${q(x.t.n)}`, "TRIGGER:-P7D", "END:VALARM", "END:VEVENT"); }
  L.push("END:VCALENDAR"); baja(`cofre-${archivo(c)}.ics`, "text/calendar", L.map(dobla).join("\r\n") + "\r\n");
  tosta(`${pl(ev.length, "fecha")} en el archivo. Ábrelo para sumarlas a tu calendario.`);
}

/* ---------- guías ---------- */
// Lo marcado se recuerda solo ese día: a media revisión el teléfono puede recargar la página.
let marcadas = []; try { const x = JSON.parse(localStorage.getItem("cofre.lista")); if (x?.f === hoy() && Array.isArray(x.m)) marcadas = x.m; } catch { /* sin guardar */ }
function anotaLista() { try { localStorage.setItem("cofre.lista", JSON.stringify({ f: hoy(), m: $$(".checar input:checked").map((x) => x.parentNode.textContent) })); } catch { /* sin guardar */ } }
$$(".guia").forEach((g) => {
  const id = g.id.slice(2), nivel = Object.keys(PLAN.niveles).find((k) => PLAN.niveles[k].guia === id), lista = $(".checar", g);
  const b = [];
  if (nivel) b.push(el("button.btn.si", { type: "button", onclick: () => { const c = carro(); ir("cochera"); if (!c) return; if (!c.niveles.includes(nivel)) c.niveles = Object.keys(PLAN.niveles).filter((k) => k === nivel || c.niveles.includes(k)); empiezaEditar(c, nivel); irA("#niveles"); $(`[data-k="r-${nivel}"]`)?.focus({ preventScroll: true }); } }, "Anotar este nivel"));
  if (lista) {
    $$("li", lista).forEach((li) => { const t = li.textContent; li.replaceChildren(el("label", {}, el("input", { type: "checkbox", checked: marcadas.includes(t), onchange: anotaLista }), t)); });
    b.push(el("button.btn.si", { type: "button", onclick: () => {
      const cajas = $$("input", lista), falta = cajas.filter((x) => !x.checked).map((x) => x.parentNode.textContent), c = carro();
      if (!c) { ir("cochera"); return tosta("Agrega tu carro para guardar la revisión."); }
      if (falta.length === cajas.length) return tosta("Marca lo que ya revisaste.");
      const tit = $("h4", g).textContent;
      conDeshacer(`Revisión guardada en ${nombre(c)}.`, () => { c.servicios.push({ id: uid(), f: hoy(), km: kmActual(c), t: falta.length ? [] : ["revision"], costo: null, taller: "", nota: `${tit}. ${falta.length ? "Quedó sin revisar: " + falta.join("; ") : "Todo revisado."}`.slice(0, 600) }); });
      cajas.forEach((x) => { x.checked = false; }); anotaLista();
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
  let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* enlace mal escrito */ } const v = VISTAS.includes(h) ? h : /^(g-|t-|testigos$)/.test(h) ? "guias" : "cochera";
  $$(".vista").forEach((s) => s.classList.toggle("activa", s.id === v));
  $$(".menu a").forEach((a) => { if (a.hash === "#" + v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (v === "indice") pintaIndice();
  if (h.startsWith("g-")) { const g = document.getElementById(h); if (g) { g.open = true; g.scrollIntoView({ block: "start" }); $("summary", g).focus({ preventScroll: true }); } } else if (v === "guias" && h !== "guias") { const t = document.getElementById(h); if (t) { t.setAttribute("tabindex", "-1"); t.scrollIntoView({ block: "center" }); t.focus({ preventScroll: true }); } } else if (v !== "cochera") scrollTo(0, 0);
}
addEventListener("hashchange", ruta); addEventListener("popstate", ruta);
addEventListener("storage", (e) => { if (e.key === CLAVE && !editando && !dlg.open) { leer(); if (!e.newValue) E = vacio(); pintar(); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && !editando && !dlg.open) pintar(); }); // cambia el día con la página abierta
let tI; for (const i of ["#i-q", "#i-marca", "#i-anio", "#i-comb", "#i-orden"]) $(i).addEventListener("input", () => { clearTimeout(tI); tI = setTimeout(() => { tope = 40; pintaIndice(); }, 120); });
$("#i-limpia").addEventListener("click", () => { $("#i-q").form.reset(); tope = 40; pintaIndice(); $("#i-q").focus(); });
$("#i-mas").addEventListener("click", () => { tope += 60; pintaIndice(); });
// Los depósitos de la portada se pueden mover: es la app en chiquito.
{ const D = $("#muestra"); D.removeAttribute("aria-hidden"); D.classList.add("editando"); $$(".dep", D).forEach((d) => arrastrable(d, $(".est", d), d.dataset.nivel, +d.style.getPropertyValue("--n"))); $("#pista").hidden = false; }
let instala = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instala = e; $("#d-instalar").hidden = false; });
addEventListener("appinstalled", () => { $("#d-instalar").hidden = true; tosta("Cofre ya está en tu pantalla de inicio."); });
$("#d-instalar").addEventListener("click", async () => { if (!instala) return; instala.prompt(); await instala.userChoice; instala = null; $("#d-instalar").hidden = true; });
leer(); document.documentElement.classList.add("js"); buscador($("#alta")); pintar(); ruta();
{ const a = new URLSearchParams(location.search).get("anotar"), c = carro(); if (a) { history.replaceState(null, "", location.pathname + location.hash); if (c) ({ niveles: () => empiezaEditar(c), carga: () => dialogoCarga(c), servicio: () => dialogoServicio(c, []) })[a]?.(); } }
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
