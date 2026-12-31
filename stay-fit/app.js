(function () {
  "use strict";
  var S = STAYFIT, crudo = S.datos, datos = crudo, $ = function (i) { return document.getElementById(i); };
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var guarda = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento: se vuelve a pedir */ } };
  var lee = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  /* Todo texto entra como texto: lo que escriba el dueño nunca se interpreta como HTML. */
  function el(t, p, hijos) {
    var n = document.createElement(t);
    Object.keys(p || {}).forEach(function (k) { if (k === "text") n.textContent = p[k]; else if (k === "class") n.className = p[k]; else n.setAttribute(k, p[k]); });
    (hijos || []).forEach(function (h) { if (h) n.appendChild(h); });
    return n;
  }
  function pon(n, hijos) { n.textContent = ""; hijos.forEach(function (h) { if (h) n.appendChild(h); }); }
  var reloj;
  function brindis(t) { var b = $("brindis"); b.textContent = t; b.classList.add("ver"); clearTimeout(reloj); reloj = setTimeout(function () { b.classList.remove("ver"); }, 2600); }
  function copia(t, ok) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { brindis(ok); }, function () { brindis(t); }); else brindis(t);
  }

  /* Entrada: un toque o una tecla la quita */
  var ent = $("entrada"), fuera = function () { document.documentElement.classList.remove("entrando"); removeEventListener("keydown", fuera); };
  if (document.documentElement.classList.contains("entrando")) { ent.addEventListener("click", fuera); addEventListener("keydown", fuera); setTimeout(fuera, 2600); }

  /* El disco de la portada rueda con la página */
  if (!quieto) {
    var disco = $("disco"), pide = false;
    addEventListener("scroll", function () { if (pide || scrollY > innerHeight * 1.3) return; pide = true; requestAnimationFrame(function () { disco.style.transform = "rotate(" + scrollY / 12 + "deg)"; pide = false; }); }, { passive: true });
  }

  /* ---------- Estado, cinta y horario ----------
     Se revisa cada 30 s, pero solo se redibuja lo que cambió: si no, se pierde el foco y el lector de pantalla repite. */
  var firma = "", diaPintado = "";
  function pintaHora() {
    var a = SF.ahora();
    if (diaPintado && diaPintado !== a.fecha) { diaPintado = a.fecha; return pinta(); } /* cambió el día: también promociones */
    diaPintado = a.fecha;
    var marca = document.querySelector(".linea-t u"); if (marca) marca.style.left = pc(a.min) + "%";
    var f = JSON.stringify([datos, a.fecha, a.min >= D, SF.estado(datos, a), SF.proximos(datos, a, 45)]);
    if (f !== firma) { firma = f; dibujaHora(a); }
  }
  var D = 5 * 60, W = 19 * 60, pc = function (m) { return Math.max(0, Math.min(100, (m - D) / W * 100)); };
  function dibujaHora(a) {
    var e = SF.estado(datos, a), c = $("estado"), hoy = SF.dia(a.fecha), j = SF.jornada(datos, a.fecha);
    c.className = "chip " + (e.abierto ? (e.pronto ? "pronto" : "si") : "no");
    c.lastChild.textContent = e.corto + (e.largo ? ", " + e.largo : "");
    $("hoy").textContent = "Ahora: " + (e.corto + (e.largo ? ", " + e.largo : "")).toLowerCase() + ".";

    var aviso = SF.aviso(datos, a), avisaPrecios = datos.proximo && datos.proximo.desde <= SF.suma(a.fecha, 15), prox = SF.proximos(datos, a, 7)[0], cinta = $("cinta");
    pon(cinta, [aviso ? el("span", { text: aviso }) : null, prox ? el("a", { href: "#horario", text: SF.mayus(prox.desde <= a.fecha && prox.desde === prox.hasta ? "hoy" : SF.fechasTexto(prox.desde, prox.hasta)) + ": " + prox.nombre + ". " + SF.describe(prox) + "." }) : null, avisaPrecios ? el("a", { href: "#planes", text: "Los precios cambian el " + SF.fechaTexto(datos.proximo.desde, false) + "." }) : null]);
    cinta.hidden = !aviso && !prox && !avisaPrecios;

    pon($("franjas"), [1, 2, 3, 4, 5, 6, 0].map(function (i) {
      var es = i === hoy, h = es ? j : datos.horario[i] ? { abre: datos.horario[i][0], cierra: datos.horario[i][1] } : { cerrado: true }, l = el("div", { class: "linea-t", "aria-hidden": "true" });
      if (!h.cerrado) { var b = el("i"); b.style.left = pc(SF.minutos(h.abre)) + "%"; b.style.right = 100 - pc(SF.minutos(h.cierra)) + "%"; l.appendChild(b); }
      if (es && a.min >= D) { var u = el("u"); u.style.left = pc(a.min) + "%"; l.appendChild(u); }
      return el("li", es ? { class: "hoy" } : {}, [el("span", { text: SF.mayus(SF.DIAS[i]) }, es ? [el("em", { text: h.especial ? "Hoy, " + h.especial.nombre : "Hoy" })] : []), el("b", { text: h.cerrado ? "Cerrado" : SF.rango(h.abre, h.cierra) }), l]);
    }));

    var esp = SF.proximos(datos, a, 45);
    $("caja-esp").hidden = !esp.length;
    pon($("especiales"), esp.map(function (x) {
      var b = el("button", { type: "button", class: "btn linea", text: "Guardar en mi calendario" });
      b.onclick = function () { calendario(x); };
      return el("li", {}, [el("p", { text: SF.mayus(SF.fechasTexto(x.desde, x.hasta)) }), el("h4", { text: x.nombre }), el("p", { text: SF.describe(x) }), x.nota ? el("p", { text: x.nota }) : null, b]);
    }));
  }
  function calendario(x) {
    var f = function (t) { return t.replace(/-/g, ""); }, esc = function (t) { return t.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, " "); }, todo = x.tipo !== "evento";
    var h = function (fecha, hr) { var u = new Date(fecha + "T00:00:00Z"); u.setUTCMinutes(SF.minutos(hr) + 360); return u.toISOString().replace(/[-:]|\.\d+/g, ""); }; /* UTC-6 todo el año */
    var l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//STAY fit Gym//ES", "BEGIN:VEVENT", "UID:" + x.id + "-" + f(x.desde) + "@stayfit", "DTSTAMP:" + h(SF.ahora().fecha, "00:00"),
      todo ? "DTSTART;VALUE=DATE:" + f(x.desde) : "DTSTART:" + h(x.desde, x.abre), todo ? "DTEND;VALUE=DATE:" + f(SF.suma(x.hasta, 1)) : "DTEND:" + h(x.desde, x.cierra)];
    if (!todo && x.desde !== x.hasta) l.push("RRULE:FREQ=DAILY;UNTIL=" + h(x.hasta, x.cierra));
    l.push("SUMMARY:" + esc("STAY fit: " + x.nombre + (todo ? " (" + SF.describe(x).toLowerCase() + ")" : "")), "DESCRIPTION:" + esc(x.nota || SF.describe(x)), "LOCATION:" + esc("Blvd. El Chichimeco 1103, El Barreno, Jesús María, Ags."), "END:VEVENT", "END:VCALENDAR", "");
    var u = URL.createObjectURL(new Blob([l.join("\r\n")], { type: "text/calendar" })), n = el("a", { href: u, download: "stay-fit.ics" });
    document.body.appendChild(n); n.click(); n.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  }

  /* ---------- Contacto ---------- */
  var enlaceWa = function (t) { return "https://wa.me/52" + datos.whatsapp + "?text=" + encodeURIComponent(t); };
  function pintaContacto() {
    var t = "tel:+52" + datos.telefono, n = SF.tel(datos.telefono), a;
    a = document.querySelector("[data-tel]"); a.href = t; a.textContent = n;
    a = document.querySelector("[data-tel-btn]"); a.href = t; a.textContent = "Llamar al " + n;
    a = $("wa"); a.hidden = !datos.whatsapp; if (datos.whatsapp) a.href = enlaceWa("Hola, vi su sitio y quiero información de STAY fit.");
    a = $("pulgar-tel"); a.href = datos.whatsapp ? enlaceWa("Hola, vi su sitio y quiero información de STAY fit.") : t; a.lastChild.textContent = datos.whatsapp ? "WhatsApp" : "Llamar";
  }

  /* ---------- Planes ---------- */
  function pintaPlanes() {
    var clase = { visita: "t1", semana: "t2", mensualidad: "t3" }, mes = datos.planes.filter(function (p) { return p.id === "mensualidad"; })[0].precio, hoy = SF.ahora().fecha, li = function (c, precio, nombre, det, mas, promo) {
      var p = SF.pesos(precio);
      return el("li", { class: c }, [el("span", { class: "plato" + (p.length > 5 ? " largo" : "") }, [el("b", { text: p })]), el("div", {}, [el("h3", { text: nombre }), promo ? el("p", { class: "promo" }, [el("s", { text: promo[0] }), el("span", { text: "Promoción hasta el " + SF.fechaTexto(promo[1], false) })]) : null, det ? el("p", { text: det }) : null, mas ? el("p", { class: "mas", text: mas }) : null])]);
    };
    var ins = SF.inscripcionDe(datos, hoy);
    var r = datos.planes.filter(function (p) { return p.visible; }).map(function (p) {
      return li(clase[p.id] || (p.precio >= mes ? "t3" : "t2"), SF.precioDe(p, hoy), p.nombre, p.detalle, p.id === "mensualidad" ? (ins ? "Inscripción de " + SF.pesos(ins) + ", un solo pago" : "Sin inscripción" + (datos.inscripcion ? " hasta el " + SF.fechaTexto(datos.inscripcionPromo.hasta, false) : "")) : "", SF.enPromo(p.promo, hoy) ? [SF.pesos(p.precio), p.promo.hasta] : null);
    });
    if (datos.estudiante.activa) r.push(li("t3 est", datos.estudiante.precio, "Estudiante", "Mensualidad sin inscripción", "Con credencial de estudiante vigente"));
    pon($("lista-planes"), r.length ? r : [el("li", {}, [el("div", {}, [el("p", { text: "Pregunta los precios de hoy al " + SF.tel(datos.telefono) + "." })])])]);

    var n = datos.proximo, cp = $("cambio"); cp.hidden = !n;
    if (n) pon(cp, [el("h3", { text: "Desde el " + SF.fechaTexto(n.desde, false) }), el("dl", {}, SF.lista(n).map(function (l) { return el("div", {}, [el("dt", { text: l[0] }), el("dd", { text: l[1] })]); }))]);
    var v = datos.planes.filter(function (p) { return p.id === "visita"; })[0], e = datos.estudiante;
    $("r-ins").textContent = ins ? "Solo con la mensualidad: son " + SF.pesos(ins) + ", una sola vez. La visita" + (e.activa ? ", la semana y el precio de estudiante" : " y la semana") + " no la llevan." : "No. Por ahora la inscripción es gratis.";
    $("r-vis").textContent = v.visible ? "Sí. La visita cuesta " + SF.pesos(SF.precioDe(v, hoy)) + ". " + (v.detalle ? v.detalle + "." : "") : "Llámanos al " + SF.tel(datos.telefono) + " y te decimos cuándo puedes venir a conocer.";
    $("r-est").textContent = e.activa ? "Tu credencial de estudiante vigente. Pagas " + SF.pesos(e.precio) + " al mes y no pagas inscripción." : "Por ahora no hay precio especial de estudiante.";
  }

  /* ---------- Arma tu semana ---------- */
  /* Un enlace compartido (?s=135) abre con esos mismos días */
  var pedidos = (/[?&]s=([0-6]{1,7})(?:&|$)/.exec(location.search) || [])[1];
  var elegidos = pedidos ? pedidos.split("").map(Number).filter(function (x, i, l) { return l.indexOf(x) === i; }) : [1, 3, 5], LETRA = ["D", "L", "M", "Mi", "J", "V", "S"], ORDEN = [1, 2, 3, 4, 5, 6, 0];
  pon($("dias"), ORDEN.map(function (i) {
    var b = el("button", { type: "button", "aria-pressed": String(elegidos.indexOf(i) >= 0), "aria-label": SF.DIAS[i], text: LETRA[i] });
    b.onclick = function () {
      var k = elegidos.indexOf(i); if (k >= 0) elegidos.splice(k, 1); else elegidos.push(i);
      b.setAttribute("aria-pressed", String(k < 0)); pintaBarra(k < 0 ? i : -1); pintaTicket();
    };
    return b;
  }));
  function pintaBarra(nuevo) { /* nuevo: el día recién tocado, o "todos" la primera vez que se ve la sección */
    [].forEach.call(document.querySelectorAll("#barra .lado"), function (l) {
      pon(l, ORDEN.filter(function (i) { return elegidos.indexOf(i) >= 0; }).map(function (i) { return el("b", { text: LETRA[i], class: i === nuevo || nuevo === "todos" ? "nuevo" : "" }); }));
    });
  }
  function pintaTicket() {
    var t = $("ticket"), modo = document.querySelector("[name=modo]:checked").value, dias = elegidos.length;
    $("l-est").hidden = !datos.estudiante.activa;
    if (!dias) return pon(t, [el("p", { text: "La barra está vacía. Toca al menos un día y te decimos cuánto pagarías." })]);
    var q = { dias: dias, modo: modo, estudiante: $("q-est").checked, inscrito: $("q-ins").checked }, r = SF.comparar(datos, q, SF.ahora().fecha), m = r.opciones[0];
    if (!m) return pon(t, [el("p", { text: "Pregunta los precios de hoy al " + SF.tel(datos.telefono) + "." })]);
    var nombres = ORDEN.filter(function (i) { return elegidos.indexOf(i) >= 0; }).map(function (i) { return SF.DIAS[i]; });
    var lista = nombres.length > 1 ? nombres.slice(0, -1).join(", ") + " y " + nombres[nombres.length - 1] : nombres[0];
    var cerrados = ORDEN.filter(function (i) { return elegidos.indexOf(i) >= 0 && !datos.horario[i]; }).map(function (i) { return SF.DIAS[i]; });
    var texto = "Hola, quiero entrenar en STAY fit: " + lista + (modo === "mes" ? ", todo el mes" : ", solo una semana") + ". Según el sitio me conviene " + m.nombre.toLowerCase() + ", " + SF.pesos(m.total) + " (" + m.cuenta + "). ¿Cómo me inscribo?";
    var ir = datos.whatsapp ? el("a", { class: "btn", href: enlaceWa(texto), target: "_blank", rel: "noopener", text: "Mandarlo por WhatsApp" }) : el("a", { class: "btn", href: "tel:+52" + datos.telefono, text: "Llamar para inscribirme" });
    var comp = el("button", { type: "button", class: "btn linea", text: "Compartir" });
    comp.onclick = function () {
      var liga = S.sitio + "?s=" + elegidos.slice().sort().join("") + "#semana", msj = "Mi semana en STAY fit: " + lista + ". " + m.nombre + ", " + SF.pesos(m.total) + ".";
      if (navigator.share) navigator.share({ text: msj, url: liga }).catch(function () {}); else copia(msj + " " + liga, "Copiado");
    };
    pon(t, [
      el("div", {}, [el("p", { text: "Te conviene" }), el("h3", { text: m.nombre }), el("p", { class: "total", text: SF.pesos(m.total) }, [el("small", { text: "Sale a " + SF.pesos(Math.round(m.total / r.visitas)) + " por día que vienes" + (m.despues ? ". El siguiente mes pagas " + SF.pesos(m.despues) + "." : ".") })])]),
      el("div", {}, [
        el("table", {}, [el("caption", { text: modo === "mes" ? r.visitas + (r.visitas === 1 ? " día" : " días") + " en 4 semanas" : dias + (dias === 1 ? " día" : " días") + " en una semana" }), el("tbody", {}, r.opciones.map(function (o, i) {
          return el("tr", i ? {} : { class: "gana" }, [el("th", { scope: "row", text: o.nombre }, [el("small", { text: o.cuenta })]), el("td", { text: SF.pesos(o.total) })]);
        }))]),
        cerrados.length ? el("p", { text: "Ojo: " + cerrados.join(" y ") + " no abrimos." }) : null,
        el("div", { class: "acc" }, [ir, comp])
      ])
    ]);
  }
  [].forEach.call(document.querySelectorAll(".cuenta input"), function (i) { i.onchange = pintaTicket; });

  /* ---------- Discos ---------- */
  var EQ = { kg: { barras: [20, 15, 10], discos: [25, 20, 15, 10, 5, 2.5, 1.25], paso: 2.5 }, lb: { barras: [45, 35], discos: [45, 35, 25, 10, 5, 2.5], paso: 5 } };
  var TONO = ["#d8362a", "#2f67c9", "#facc15", "#3f9d54", "#fff", "#1f1f1c", "#b8b8ae"], uni = "kg";
  function pintaBarras() {
    var f = $("barras"); [].forEach.call(f.querySelectorAll("label"), function (l) { l.remove(); });
    EQ[uni].barras.forEach(function (b, i) { var n = el("input", { type: "radio", name: "barra", value: b }); n.checked = !i; n.onchange = pintaDiscos; f.appendChild(el("label", {}, [n, el("span", { text: b + " " + uni })])); });
  }
  function pintaDiscos() {
    var peso = parseFloat($("peso").value), barra = +document.querySelector("[name=barra]:checked").value, ls = EQ[uni].discos, res = $("res-discos");
    if (!(peso >= 0) || peso > 600) { pon($("manga"), []); res.textContent = "Escribe un peso entre " + barra + " y 600 " + uni + "."; return; }
    var r = SF.discos(peso, barra, ls);
    pon($("manga"), r ? r.lado.map(function (k) { var i = ls.indexOf(k), b = el("b", { text: String(k) }); b.style.height = 9.5 - i * 1.05 + "rem"; b.style.background = TONO[i]; b.style.color = i === 1 || i === 5 ? "#fff" : "#141412"; return b; }) : []);
    if (!r) res.textContent = "La barra sola ya pesa " + barra + " " + uni + ".";
    else if (!r.lado.length && !r.falta) res.textContent = "La barra sola, sin discos.";
    else {
      var c = {}; r.lado.forEach(function (k) { c[k] = (c[k] || 0) + 1; });
      var t = ls.filter(function (k) { return c[k]; }).map(function (k) { return c[k] + " de " + k; }).join(", ");
      res.textContent = r.falta ? "No se arma exacto. Lo más cerca son " + (peso - r.falta * 2) + " " + uni + (t ? ": por lado, " + t : ", la barra sola") + "." : "Por lado: " + t + " " + uni + ".";
    }
  }
  $("peso").oninput = pintaDiscos;
  [].forEach.call(document.querySelectorAll("[data-paso]"), function (b) { b.onclick = function () { var p = EQ[uni].paso; $("peso").value = Math.max(0, Math.min(600, (parseFloat($("peso").value) || 0) + p * 2 * b.getAttribute("data-paso"))); pintaDiscos(); }; });
  [].forEach.call(document.querySelectorAll("[name=uni]"), function (r) { r.onchange = function () { uni = r.value; $("peso").value = uni === "kg" ? 60 : 135; pintaBarras(); pintaDiscos(); }; });

  /* ---------- Descanso ---------- */
  var total = 90, fin = 0, tic, audio, caja = document.querySelector(".h-reloj");
  function muestra(s) { $("reloj").textContent = Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60; }
  function para() { clearInterval(tic); fin = 0; $("iniciar").textContent = "Iniciar descanso"; }
  function paso() {
    var f = Math.max(0, fin - Date.now()); muestra(Math.ceil(f / 1000)); $("riel").style.transform = "scaleX(" + f / 1000 / total + ")";
    if (f) return;
    para(); caja.classList.add("fin"); $("reloj-voz").textContent = "Terminó el descanso. Siguiente serie.";
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    try { [0, .25].forEach(function (d) { var o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = .2; o.connect(g); g.connect(audio.destination); o.start(audio.currentTime + d); o.stop(audio.currentTime + d + .15); }); } catch (e) { /* sin sonido */ }
  }
  function limpia() { caja.classList.remove("fin"); $("reloj-voz").textContent = ""; $("riel").style.transform = ""; }
  $("iniciar").onclick = function () {
    limpia();
    if (fin) { para(); muestra(total); return; }
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { /* sin sonido */ }
    fin = Date.now() + total * 1000; this.textContent = "Detener"; paso(); tic = setInterval(paso, 200);
  };
  [].forEach.call(document.querySelectorAll("[name=seg]"), function (r) { r.onchange = function () { total = +r.value; para(); limpia(); muestra(total); }; });

  $("copiar").onclick = function () { copia("STAY fit Gym, Blvd. El Chichimeco 1103, El Barreno, Jesús María, Aguascalientes", "Dirección copiada"); };

  /* ---------- Datos: teléfono primero, luego Supabase ---------- */
  function pinta() {
    datos = SF.vigente(crudo, SF.ahora().fecha);
    pintaHora(); pintaContacto(); pintaPlanes(); pintaTicket();
    $("ld").textContent = JSON.stringify(SF.jsonLd(datos, SF.ahora(), S.sitio, S.mapa));
  }
  function trae() {
    if (!window.fetch || PREVIA) return;
    fetch(S.api + "stayfit_publico", { method: "POST", headers: { apikey: S.llave, "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (!SF.sirve(d)) return; var t = JSON.stringify(d); guarda("stayfit-datos", t); if (t !== JSON.stringify(crudo)) { crudo = d; pinta(); } })
      .catch(function () { /* sin señal: se queda lo último conocido */ });
  }
  /* ?previa: el panel enseña el borrador en este mismo teléfono, sin publicarlo */
  var PREVIA = /[?&]previa\b/.test(location.search);
  if (PREVIA) { document.body.insertBefore(el("p", { class: "previa", text: "Así quedaría. Todavía no está publicado: cierra esta pestaña y vuelve al panel." }), document.body.firstChild); fuera(); }
  try { var g = JSON.parse(lee(PREVIA ? "stayfit-previa" : "stayfit-datos")); if (SF.sirve(g)) crudo = g; } catch (e) { /* copia dañada: se ignora */ }
  if (!quieto && "IntersectionObserver" in window) {
    pintaBarra(-1); $("barra").classList.add("espera");
    new IntersectionObserver(function (e, o) { if (!e[0].isIntersecting) return; o.disconnect(); $("barra").classList.remove("espera"); $("barra").classList.add("carga"); pintaBarra("todos"); setTimeout(function () { $("barra").classList.remove("carga"); }, 900); }, { threshold: .6 }).observe($("barra"));
  } else pintaBarra(-1);
  pintaBarras(); pintaDiscos(); pinta(); trae();
  setInterval(pintaHora, 30000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { pintaHora(); trae(); } });
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(function () { /* sin modo sin señal */ });
})();
