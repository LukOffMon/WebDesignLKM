/* STAY fit · reglas que comparten el sitio y el panel. Sin DOM: se prueba con _tools/probar.mjs */
var SF = (function () {
  "use strict";
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var dos = function (n) { return (n < 10 ? "0" : "") + n; };
  var utc = function (f) { var p = f.split("-"); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); };
  var iso = function (d) { return d.getUTCFullYear() + "-" + dos(d.getUTCMonth() + 1) + "-" + dos(d.getUTCDate()); };
  var suma = function (f, n) { var d = utc(f); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  var dia = function (f) { return utc(f).getUTCDay(); };
  var minutos = function (h) { return +h.slice(0, 2) * 60 + +h.slice(3); };
  var pesos = function (n) { return "$" + String(n).replace(/\B(?=(\d{3})+$)/g, ","); };
  var mayus = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };

  /* La hora de Aguascalientes, no la del teléfono. */
  function ahora(fecha) {
    var p = {};
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(fecha || new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { fecha: p.year + "-" + p.month + "-" + p.day, min: +p.hour * 60 + +p.minute };
  }
  function hora(h) {
    if (h === "24:00" || h === "00:00") return "12 am";
    var n = +h.slice(0, 2), m = h.slice(3);
    return (n % 12 || 12) + (m === "00" ? "" : ":" + m) + (n < 12 ? " am" : " pm");
  }
  var rango = function (a, b) { return hora(a) + " a " + hora(b); };
  function fechaTexto(f, conDia) { var d = utc(f); return (conDia === false ? "" : DIAS[d.getUTCDay()] + " ") + d.getUTCDate() + " de " + MESES[d.getUTCMonth()]; }
  function fechasTexto(a, b) {
    if (a === b) return fechaTexto(a);
    if (a.slice(0, 7) === b.slice(0, 7)) return "del " + utc(a).getUTCDate() + " al " + fechaTexto(b, false);
    return "del " + fechaTexto(a, false) + " al " + fechaTexto(b, false);
  }

  /* Qué pasa un día concreto: manda el día especial; si no hay, el horario de siempre. */
  function jornada(d, f) {
    var e = d.especiales.filter(function (x) { return x.tipo !== "evento" && x.desde <= f && f <= x.hasta; })[0];
    if (e) return e.tipo === "cerrado" ? { cerrado: true, especial: e } : { abre: e.abre, cierra: e.cierra, especial: e };
    var h = d.horario[dia(f)];
    return h ? { abre: h[0], cierra: h[1] } : { cerrado: true };
  }
  function estado(d, a) {
    var hoy = jornada(d, a.fecha), i, j, cuando;
    if (!hoy.cerrado && a.min >= minutos(hoy.abre) && a.min < minutos(hoy.cierra)) {
      var falta = minutos(hoy.cierra) - a.min;
      return { abierto: true, corto: "Abierto", largo: falta <= 60 ? "cierra en " + falta + " min" : "cierra a las " + hora(hoy.cierra), pronto: falta <= 60 };
    }
    var corto = hoy.cerrado && hoy.especial ? "Cerrado por " + hoy.especial.nombre : "Cerrado";
    for (i = 0; i < 70; i++) {
      j = jornada(d, suma(a.fecha, i));
      if (j.cerrado || (i === 0 && a.min >= minutos(j.abre))) continue;
      cuando = i === 0 ? "hoy" : i === 1 ? "mañana" : i < 7 ? "el " + DIAS[dia(suma(a.fecha, i))] : "el " + fechaTexto(suma(a.fecha, i));
      return { abierto: false, corto: corto, largo: "abre " + cuando + " a las " + hora(j.abre) };
    }
    return { abierto: false, corto: corto, largo: "" };
  }
  /* Los días especiales se anuncian solos y se quitan solos. */
  function proximos(d, a, dias) {
    var fin = suma(a.fecha, dias || 30);
    return d.especiales.filter(function (e) {
      return e.desde <= fin && (e.hasta > a.fecha || (e.hasta === a.fecha && (e.tipo === "cerrado" || a.min < minutos(e.cierra))));
    }).sort(function (x, y) { return x.desde < y.desde ? -1 : x.desde > y.desde ? 1 : 0; });
  }
  function describe(e) {
    return e.tipo === "cerrado" ? "Cerrado" : e.tipo === "horario" ? "Abrimos de " + rango(e.abre, e.cierra) : "De " + rango(e.abre, e.cierra);
  }
  var aviso = function (d, a) { return d.aviso.texto && (!d.aviso.hasta || d.aviso.hasta >= a.fecha) ? d.aviso.texto : ""; };

  /* Una promoción vale hasta su último día y se quita sola. */
  var enPromo = function (promo, f) { return !!(promo && f && promo.hasta >= f); };
  var precioDe = function (p, f) { return enPromo(p.promo, f) ? p.promo.precio : p.precio; };
  var inscripcionDe = function (d, f) { return enPromo(d.inscripcionPromo, f) ? d.inscripcionPromo.precio : d.inscripcion; };

  /* Precios programados: d.proximo = { desde, planes, inscripcion, estudiante }. Desde ese día son los de siempre. */
  function vigente(d, f) {
    var n = d.proximo; if (!n || !n.desde || f < n.desde) return d;
    var r = JSON.parse(JSON.stringify(d)); delete r.proximo;
    r.planes = JSON.parse(JSON.stringify(n.planes)); r.inscripcion = n.inscripcion; r.estudiante = { activa: n.estudiante.activa, precio: n.estudiante.precio };
    r.planes.forEach(function (p) { d.planes.forEach(function (v) { if (v.id === p.id && v.promo && v.promo.precio < p.precio) p.promo = v.promo; }); });
    if (r.inscripcionPromo && r.inscripcionPromo.precio >= r.inscripcion) delete r.inscripcionPromo;
    return r;
  }

  /* Qué plan sale más barato. Un mes se cuenta como 4 semanas. */
  function comparar(d, q, f) {
    var p = {}, op = [], sem = q.modo === "mes" ? 4 : 1, est = q.estudiante && d.estudiante.activa;
    d.planes.forEach(function (x) { if (x.visible) p[x.id] = x; });
    var visitas = q.dias * sem;
    if (p.mensualidad || est) {
      var m = est ? d.estudiante.precio : precioDe(p.mensualidad, f), ins = est || q.inscrito ? 0 : inscripcionDe(d, f), f2 = f && suma(f, 30), d2 = f ? vigente(d, f2) : d;
      var luego = est ? d2.estudiante.precio : precioDe(d2.planes.filter(function (x) { return x.id === "mensualidad"; })[0], f2);
      op.push({ id: "mensualidad", nombre: est ? "Mensualidad de estudiante" : "Mensualidad", total: m + ins, cuenta: ins ? pesos(m) + " + " + pesos(ins) + " de inscripción" : est ? pesos(m) + ", sin inscripción" : "30 días completos", despues: luego !== m + ins ? luego : 0 });
    }
    var ps = p.semana && precioDe(p.semana, f), pv = p.visita && precioDe(p.visita, f);
    if (p.semana) op.push({ id: "semana", nombre: sem > 1 ? "Pagar por semana" : p.semana.nombre, total: ps * sem, cuenta: sem > 1 ? sem + " semanas de " + pesos(ps) : "7 días de acceso", despues: 0 });
    if (p.visita) op.push({ id: "visita", nombre: "Pagar por visita", total: pv * visitas, cuenta: visitas + (visitas === 1 ? " visita de " : " visitas de ") + pesos(pv), despues: 0 });
    /* Con el mismo costo gana el que da más días: por eso el orden de arriba y sort estable. */
    op.sort(function (x, y) { return x.total - y.total; });
    return { opciones: op, visitas: visitas };
  }

  function discos(peso, barra, lista) {
    var lado = (peso - barra) / 2, r = [];
    if (!(lado >= 0)) return null;
    lista.forEach(function (k) { while (lado >= k - 1e-9) { r.push(k); lado -= k; } });
    return { lado: r, falta: Math.round(lado * 200) / 100 };
  }

  /* Junta días seguidos con el mismo horario, empezando en lunes. */
  function grupos(h) {
    var g = [];
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
      var t = h[i] ? rango(h[i][0], h[i][1]) : "Cerrado", u = g[g.length - 1];
      if (u && u.texto === t) u.dias.push(i); else g.push({ dias: [i], texto: t, horas: h[i] });
    });
    g.forEach(function (x) { var a = DIAS[x.dias[0]], b = DIAS[x.dias[x.dias.length - 1]]; x.nombre = x.dias.length === 1 ? a : x.dias.length === 2 ? a + " y " + b : a + " a " + b; });
    return g;
  }

  /* Los cambios entre dos versiones, en palabras del dueño. */
  /* Los precios en pares [nombre, precio]; sirve igual para los de hoy y los programados. */
  function lista(x) {
    var r = x.planes.filter(function (p) { return p.visible; }).map(function (p) { return [p.nombre, pesos(p.precio)]; });
    if (x.estudiante.activa) r.push(["Estudiante", pesos(x.estudiante.precio)]);
    return r.concat([["Inscripción", x.inscripcion ? pesos(x.inscripcion) : "gratis"]]);
  }
  function cambios(a, b) {
    var r = [], di = function (n, x, y) { r.push({ que: n, antes: x, ahora: y }); }, igual = function (x, y) { return JSON.stringify(x) === JSON.stringify(y); };
    var busca = function (l, id) { return l.filter(function (x) { return x.id === id; })[0]; };
    var pp = function (x) { return x ? pesos(x.precio) + " hasta el " + fechaTexto(x.hasta) : "sin promoción"; };
    b.planes.forEach(function (n) {
      var v = busca(a.planes, n.id);
      if (!v) return di("Plan nuevo", "", n.nombre + " " + pesos(n.precio) + (n.promo ? ", en promoción a " + pp(n.promo) : "") + (n.visible ? "" : " (oculto)"));
      if (v.nombre !== n.nombre) di("Nombre del plan", v.nombre, n.nombre);
      if (v.precio !== n.precio) di(n.nombre, pesos(v.precio), pesos(n.precio));
      if (!igual(v.promo, n.promo)) di("Promoción de " + n.nombre, pp(v.promo), pp(n.promo));
      if (v.detalle !== n.detalle) di("Qué incluye " + n.nombre, v.detalle || "nada", n.detalle || "nada");
      if (v.visible !== n.visible) di(n.nombre, v.visible ? "a la vista" : "oculto", n.visible ? "a la vista" : "oculto");
    });
    a.planes.forEach(function (v) { if (!busca(b.planes, v.id)) di("Plan que se quita", v.nombre + " " + pesos(v.precio), ""); });
    if (a.inscripcion !== b.inscripcion) di("Inscripción", pesos(a.inscripcion), pesos(b.inscripcion));
    if (!igual(a.inscripcionPromo, b.inscripcionPromo)) di("Promoción de inscripción", pp(a.inscripcionPromo), pp(b.inscripcionPromo));
    if (a.estudiante.precio !== b.estudiante.precio) di("Estudiante", pesos(a.estudiante.precio), pesos(b.estudiante.precio));
    if (a.estudiante.activa !== b.estudiante.activa) di("Promo de estudiante", a.estudiante.activa ? "a la vista" : "oculta", b.estudiante.activa ? "a la vista" : "oculta");
    var nn = function (x) { return x ? "desde el " + fechaTexto(x.desde) + ": " + lista(x).map(function (l) { return l[0] + " " + l[1]; }).join(", ") : "sin programar"; };
    if (!igual(a.proximo, b.proximo)) di("Precios nuevos", nn(a.proximo), nn(b.proximo));
    var hh = function (h) { return h ? rango(h[0], h[1]) : "cerrado"; };
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) { if (!igual(a.horario[i], b.horario[i])) di(mayus(DIAS[i]), hh(a.horario[i]), hh(b.horario[i])); });
    var ee = function (e) { return e.nombre + ", " + fechasTexto(e.desde, e.hasta) + ": " + describe(e).toLowerCase(); };
    b.especiales.forEach(function (n) { var v = busca(a.especiales, n.id); if (!v) di("Día especial nuevo", "", ee(n)); else if (!igual(v, n)) di("Día especial", ee(v), ee(n)); });
    a.especiales.forEach(function (v) { if (!busca(b.especiales, v.id)) di("Día especial que se quita", ee(v), ""); });
    if (!igual(a.aviso, b.aviso)) {
      var av = function (x) { return x.texto ? "«" + x.texto + "»" + (x.hasta ? " hasta el " + fechaTexto(x.hasta) : "") : "sin aviso"; };
      di("Aviso", av(a.aviso), av(b.aviso));
    }
    if (a.telefono !== b.telefono) di("Teléfono", tel(a.telefono), tel(b.telefono));
    if (a.whatsapp !== b.whatsapp) di("WhatsApp", a.whatsapp ? tel(a.whatsapp) : "sin WhatsApp", b.whatsapp ? tel(b.whatsapp) : "sin WhatsApp");
    return r;
  }
  var tel = function (t) { return t.slice(0, 3) + " " + t.slice(3, 6) + " " + t.slice(6); };

  /* Descansos obligatorios (Ley Federal del Trabajo, art. 74), sin los electorales ni el cambio de gobierno. */
  function festivos(desde, dias) {
    var r = [], fin = suma(desde, dias), y = +desde.slice(0, 4), k;
    var lunes = function (an, mes, n) { var f = an + "-" + dos(mes) + "-01"; return suma(f, (8 - dia(f)) % 7 + 7 * (n - 1)); };
    for (k = y; k <= y + 1; k++) r.push([k + "-01-01", "Año Nuevo"], [lunes(k, 2, 1), "Día de la Constitución"], [lunes(k, 3, 3), "Natalicio de Benito Juárez"], [k + "-05-01", "Día del Trabajo"],
      [k + "-09-16", "Día de la Independencia"], [lunes(k, 11, 3), "Día de la Revolución"], [k + "-12-25", "Navidad"]);
    return r.filter(function (x) { return x[0] >= desde && x[0] <= fin; }).map(function (x) { return { fecha: x[0], nombre: x[1] }; });
  }

  function jsonLd(d, a, sitio, mapa) {
    var EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], c = function (h) { return h === "24:00" ? "23:59" : h; };
    var ld = {
      "@context": "https://schema.org", "@type": "HealthClub", "@id": sitio + "#gimnasio", name: "STAY fit Gym", url: sitio, image: sitio + "img/og.png", logo: sitio + "img/icono-512.png",
      description: "Gimnasio en El Barreno, Jesús María, Aguascalientes, con entrenadores, vestidores, lockers, regaderas con agua caliente y estacionamiento.",
      telephone: "+52" + d.telefono, foundingDate: "2024", currenciesAccepted: "MXN", hasMap: mapa,
      address: { "@type": "PostalAddress", streetAddress: "Blvd. El Chichimeco 1103, El Barreno", addressLocality: "Jesús María", addressRegion: "Aguascalientes", addressCountry: "MX" },
      amenityFeature: ["Entrenadores", "Vestidores", "Lockers", "Regaderas con agua caliente", "Estacionamiento"].map(function (n) { return { "@type": "LocationFeatureSpecification", name: n, value: true }; }),
      openingHoursSpecification: grupos(d.horario).filter(function (g) { return g.horas; }).map(function (g) { return { "@type": "OpeningHoursSpecification", dayOfWeek: g.dias.map(function (i) { return EN[i]; }), opens: g.horas[0], closes: c(g.horas[1]) }; }),
      makesOffer: d.planes.filter(function (p) { return p.visible; }).map(function (p) { var o = { "@type": "Offer", name: p.nombre, description: p.detalle, price: precioDe(p, a.fecha), priceCurrency: "MXN" }; if (enPromo(p.promo, a.fecha)) o.priceValidUntil = p.promo.hasta; return o; })
    };
    if (d.estudiante.activa) ld.makesOffer.push({ "@type": "Offer", name: "Mensualidad de estudiante", description: "Sin inscripción, con credencial vigente", price: d.estudiante.precio, priceCurrency: "MXN" });
    var pr = ld.makesOffer.map(function (o) { return o.price; });
    if (pr.length) ld.priceRange = "$" + Math.min.apply(null, pr) + "–$" + Math.max.apply(null, pr) + " MXN";
    var es = proximos(d, a, 60).filter(function (e) { return e.tipo !== "evento"; });
    if (es.length) ld.specialOpeningHoursSpecification = es.map(function (e) { return { "@type": "OpeningHoursSpecification", validFrom: e.desde, validThrough: e.hasta, opens: e.tipo === "cerrado" ? "00:00" : e.abre, closes: e.tipo === "cerrado" ? "00:00" : c(e.cierra) }; });
    return ld;
  }

  /* Un documento guardado en el teléfono puede ser viejo o estar roto: se revisa la forma antes de usarlo. */
  function sirve(d) {
    try {
      return !!(d.planes.length >= 3 && d.horario.length === 7 && d.especiales.filter && d.estudiante.precio && typeof d.aviso.texto === "string" && typeof d.inscripcion === "number" && /^\d{10}$/.test(d.telefono) && typeof d.whatsapp === "string" && (!d.proximo || d.proximo.planes.length >= 3 && d.proximo.estudiante.precio && typeof d.proximo.inscripcion === "number"));
    } catch (e) { return false; }
  }

  return { DIAS: DIAS, ahora: ahora, suma: suma, dia: dia, minutos: minutos, hora: hora, rango: rango, pesos: pesos, mayus: mayus, tel: tel, fechaTexto: fechaTexto, fechasTexto: fechasTexto, jornada: jornada, estado: estado,
    enPromo: enPromo, vigente: vigente, lista: lista, precioDe: precioDe, inscripcionDe: inscripcionDe, proximos: proximos, describe: describe, aviso: aviso, comparar: comparar, discos: discos, grupos: grupos, cambios: cambios, festivos: festivos, jsonLd: jsonLd, sirve: sirve };
})();
if (typeof module !== "undefined") module.exports = SF;
