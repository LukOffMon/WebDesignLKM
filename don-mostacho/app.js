/* Don Mostacho Barber Shop · agenda por WhatsApp, ¿hay lugar ahorita?, siguiente corte y el poste que gira.
 * Los datos viven en data.js. Nada sale del celular del cliente salvo el mensaje que él mismo manda por WhatsApp. */
(function () {
  "use strict";
  var N = NEGOCIO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ico = function (id) { return '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- De dónde llegó el cliente (?q=) ---------- */
  var ORIGENES = { tj: "la tarjeta digital", qr: "el QR de la tarjeta de presentación", es: "el QR del espejo", st: "un sticker", ig: "Instagram", gm: "Google Maps" };
  var q = (location.search.match(/[?&]q=([a-z]{2})/) || [])[1];
  try { if (q && ORIGENES[q]) sessionStorage.setItem("dm-q", q); else q = sessionStorage.getItem("dm-q"); } catch (e) {}
  var firma = function () { return "— Lo mandé desde el sitio de Don Mostacho" + (q && ORIGENES[q] ? " (llegué por " + ORIGENES[q] + ")" : "") + "."; };
  var wa = function (txt) { return "https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(txt); };
  var abrirWa = function (txt) { var w = window.open(wa(txt), "_blank", "noopener"); if (!w) location.href = wa(txt); };

  /* ---------- Fechas con la hora de Aguascalientes ---------- */
  var FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  function ahora() {
    var p = {}; FMT.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { y: +p.year, m: +p.month, d: +p.day, min: (+p.hour % 24) * 60 + +p.minute };
  }
  var utc = function (f) { return new Date(Date.UTC(f.y, f.m - 1, f.d, 12)); };
  var deUtc = function (dt) { return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }; };
  var suma = function (f, dias) { var dt = utc(f); dt.setUTCDate(dt.getUTCDate() + dias); return deUtc(dt); };
  var dsem = function (f) { return utc(f).getUTCDay(); };
  var clave = function (f) { return f.y + "-" + ("0" + f.m).slice(-2) + "-" + ("0" + f.d).slice(-2); };
  var deClave = function (s) { var a = s.split("-"); return { y: +a[0], m: +a[1], d: +a[2] }; };
  var difDias = function (a, b) { return Math.round((utc(b) - utc(a)) / 864e5); };
  var fmt = function (f, op) { return utc(f).toLocaleDateString("es-MX", Object.assign({ timeZone: "UTC" }, op)); };
  var largo = function (f) { return fmt(f, { weekday: "long", day: "numeric", month: "long" }); };
  var aMin = function (h) { var a = h.split(":"); return +a[0] * 60 + +a[1]; };
  var hora12 = function (m) { var h = Math.floor(m / 60), mm = ("0" + (m % 60)).slice(-2); return (h % 12 || 12) + ":" + mm + (h < 12 ? " a. m." : " p. m."); };
  var DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

  var hoy = ahora();
  function horarios(f) {
    var h = N.horario[dsem(f)]; if (!h) return [];
    var ini = aMin(h[0]), fin = aMin(h[1]), out = [];
    for (var m = ini; m <= fin - N.intervalo; m += N.intervalo) out.push(m);
    if (clave(f) === clave(hoy)) { var ya = ahora().min + 20; out = out.filter(function (m) { return m >= ya; }); }
    return out;
  }

  /* ---------- Servicios ---------- */
  $("#listaServicios").innerHTML = SERVICIOS.map(function (s) {
    return '<article class="serv rev"><svg class="serv__ico" aria-hidden="true"><use href="#i-' + s.icono + '"/></svg><h3>' + esc(s.nombre) + "</h3><p>" + esc(s.desc) + '</p><div class="serv__pie"><span class="serv__precio">Precio en barbería</span><button class="serv__btn" type="button" data-agendar="' + s.id + '">Agendar este →</button></div></article>';
  }).join("");
  $("#listaExtras").innerHTML = EXTRAS.map(function (x) { return '<li class="rev">' + ico(x.icono) + "<div><b>" + esc(x.nombre) + "</b><span>" + esc(x.desc) + "</span></div></li>"; }).join("");

  /* ---------- Agenda ---------- */
  var sel = { serv: [], dia: null, hora: null };
  $("#agServicios").innerHTML = SERVICIOS.map(function (s) { return '<button type="button" class="opcion" aria-pressed="false" data-s="' + s.id + '">' + ico(s.icono) + "<span>" + esc(s.nombre) + "</span></button>"; }).join("");
  $$("#agServicios .opcion").forEach(function (b) { b.addEventListener("click", function () { toggleServ(b.dataset.s); }); });
  function toggleServ(id, forzar) {
    var i = sel.serv.indexOf(id);
    if (i < 0) sel.serv.push(id); else if (!forzar) sel.serv.splice(i, 1);
    sel.serv.sort(function (a, b) { return SERVICIOS.findIndex(function (s) { return s.id === a; }) - SERVICIOS.findIndex(function (s) { return s.id === b; }); });
    $$("#agServicios .opcion").forEach(function (b) { b.setAttribute("aria-pressed", sel.serv.indexOf(b.dataset.s) >= 0); });
    boleto();
  }
  $$("[data-agendar]").forEach(function (b) { b.addEventListener("click", function () { toggleServ(b.dataset.agendar, true); $("#agenda").scrollIntoView({ behavior: quieto ? "auto" : "smooth" }); }); });

  function pintarDias() {
    var html = "";
    for (var i = 0; i < N.diasAgenda; i++) {
      var f = suma(hoy, i), k = clave(f), libre = horarios(f).length > 0;
      var top = i === 0 ? "Hoy" : i === 1 ? "Mañana" : fmt(f, { weekday: "short" }).replace(".", "");
      html += '<button type="button" class="dia" role="radio" data-d="' + k + '" aria-checked="' + (sel.dia === k) + '"' + (libre ? "" : " disabled") + ' aria-label="' + largo(f) + (libre ? "" : ", sin horarios") + '"><small>' + top + "</small><b>" + f.d + "</b><i>" + fmt(f, { month: "short" }).replace(".", "") + "</i></button>";
    }
    $("#agDias").innerHTML = html;
    $$("#agDias .dia").forEach(function (b) { b.addEventListener("click", function () { elegirDia(b.dataset.d); }); });
  }
  function elegirDia(k, desplazar) {
    sel.dia = k; sel.hora = null;
    $$("#agDias .dia").forEach(function (b) { b.setAttribute("aria-checked", b.dataset.d === k); if (b.dataset.d === k && desplazar) b.scrollIntoView({ block: "nearest", inline: "center" }); });
    pintarHoras(); boleto();
  }
  function pintarHoras() {
    var box = $("#agHoras");
    if (!sel.dia) { box.innerHTML = '<p class="horas__vacio">Primero elige el día.</p>'; return; }
    var hs = horarios(deClave(sel.dia));
    box.innerHTML = hs.length ? hs.map(function (m) { return '<button type="button" class="hora" role="radio" aria-checked="' + (sel.hora === m) + '" data-m="' + m + '">' + hora12(m).replace(" a. m.", " am").replace(" p. m.", " pm") + "</button>"; }).join("") : '<p class="horas__vacio">Ese día ya no hay horarios. Prueba otro.</p>';
    $$("#agHoras .hora").forEach(function (b) { b.addEventListener("click", function () { sel.hora = +b.dataset.m; $$("#agHoras .hora").forEach(function (x) { x.setAttribute("aria-checked", x === b); }); boleto(); }); });
  }
  $("#agHorarioNota").textContent = N.horarioConfirmado ? "Horarios cada " + N.intervalo + " minutos dentro del horario de la barbería." : "Horario de ejemplo mientras la barbería confirma el suyo: si no abren a esa hora, te lo dicen por WhatsApp.";

  var nombreServ = function () { return sel.serv.map(function (id) { return SERVICIOS.filter(function (s) { return s.id === id; })[0].nombre; }); };
  function boleto() {
    var nom = $("#agNombre").value.trim(), sv = nombreServ();
    $("#bNombre").textContent = nom || "Tu nombre";
    $("#bServ").textContent = sv.length ? sv.join(" + ") : "Elige uno";
    $("#bDia").textContent = sel.dia ? largo(deClave(sel.dia)) : "—";
    $("#bHora").textContent = sel.hora != null ? hora12(sel.hora) : "—";
    $("#bCupon").hidden = !$("#agCupon").checked;
    var falta = [];
    if (!sv.length) falta.push("servicio"); if (!sel.dia) falta.push("día"); if (sel.hora == null) falta.push("hora"); if (!nom) falta.push("tu nombre");
    $("#agEnviar").disabled = falta.length > 0;
    $(".boleto").classList.toggle("listo", !falta.length);
    $("#agFalta").textContent = falta.length ? "Falta: " + falta.join(", ").replace(/, ([^,]*)$/, " y $1") + "." : "Se abre WhatsApp con este boleto escrito.";
  }
  ["#agNombre", "#agNota"].forEach(function (s) { $(s).addEventListener("input", boleto); });
  $("#agCupon").addEventListener("change", boleto);
  $("#formAgenda").addEventListener("submit", function (e) { e.preventDefault(); });

  function mensajeCita(c) {
    var L = ["Hola Don Mostacho 👋 ¿Tienen lugar para mí?", "", "✂️ " + c.servicios.join(" + "), "📅 " + largo(deClave(c.dia)), "🕐 " + hora12(c.hora)];
    if (c.flexible) L.push("(Si a esa hora no se puede, me acomoda otra ese mismo día.)");
    L.push("👤 A nombre de: " + c.nombre);
    if (c.nota) L.push("📝 " + c.nota);
    if (c.cupon) L.push("🎟️ Traigo la tarjeta con el cupón de mascarilla gratis.");
    L.push("", firma());
    return L.join("\n");
  }
  var ultima = null;
  $("#agEnviar").addEventListener("click", function () {
    if ($("#agEnviar").disabled) return;
    ultima = { servicios: nombreServ(), dia: sel.dia, hora: sel.hora, nombre: $("#agNombre").value.trim(), nota: $("#agNota").value.trim(), cupon: $("#agCupon").checked, flexible: $("#agFlexible").checked };
    abrirWa(mensajeCita(ultima));
    try { localStorage.setItem("dm-ultima", JSON.stringify(ultima)); localStorage.setItem("dm-nombre", ultima.nombre); } catch (e) {}
    mostrarEnviado();
  });
  function mostrarEnviado() {
    if (!ultima) return;
    $("#enviadoTxt").textContent = "Le preguntaste a la barbería por " + ultima.servicios.join(" + ") + " el " + largo(deClave(ultima.dia)) + " a las " + hora12(ultima.hora) + ". Revisa tu WhatsApp: ahí te confirman.";
    $("#enviado").hidden = false;
  }
  $("#agOtra").addEventListener("click", function () {
    if (ultima) abrirWa("Hola Don Mostacho 👋 Les escribí para el " + largo(deClave(ultima.dia)) + " a las " + hora12(ultima.hora) + ". ¿Qué otra hora tienen libre ese día?\n\n" + firma());
  });
  $("#agIcs").addEventListener("click", function () {
    if (!ultima) return;
    var f = deClave(ultima.dia), ini = ultima.hora, fin = ini + N.intervalo;
    var t = function (m) { return ("0" + Math.floor(m / 60)).slice(-2) + ("0" + (m % 60)).slice(-2) + "00"; };
    var d = clave(f).replace(/-/g, "");
    ics("cita-don-mostacho.ics", ["DTSTART;TZID=America/Mexico_City:" + d + "T" + t(ini), "DTEND;TZID=America/Mexico_City:" + d + "T" + t(fin)], "Cita en Don Mostacho: " + ultima.servicios.join(" + "), true);
  });

  /* Archivo de calendario: lo abre el calendario del celular. */
  function ics(nombre, fechas, titulo, alarma) {
    var dir = N.direccion + ", " + N.colonia;
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LKMr//Don Mostacho//ES", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:" + Date.now() + "@don-mostacho", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z"]
      .concat(fechas, ["SUMMARY:" + titulo, "LOCATION:" + dir.replace(/,/g, "\\,"), "DESCRIPTION:WhatsApp " + N.telefono + " · " + N.url, "URL:" + N.url]);
    if (alarma) L.push("BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:" + titulo, "END:VALARM");
    L.push("END:VEVENT", "END:VCALENDAR");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([L.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- ¿Hay lugar ahorita? ---------- */
  $$("#ahChips button").forEach(function (b) {
    b.addEventListener("click", function () {
      var m = +b.dataset.min;
      abrirWa("Hola Don Mostacho 👋 ¿Hay lugar ahorita? " + (m ? "Llego en unos " + m + " minutos." : "Ya estoy afuera.") + " ¿Cuántos van antes que yo?\n\n" + firma());
    });
  });

  /* ---------- Siguiente corte ---------- */
  var cada = 3, sigFecha = null;
  $("#sigFecha").value = clave(hoy);
  $("#sigFecha").max = clave(hoy);
  function siguiente() {
    var v = $("#sigFecha").value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    var f = suma(deClave(v), cada * 7), falta = difDias(hoy, f);
    sigFecha = falta < 0 ? hoy : f;
    $("#sigMes").textContent = fmt(f, { month: "short" }).replace(".", "").toUpperCase();
    $("#sigDia").textContent = f.d;
    $("#sigTxt").textContent = falta < 0 ? "Ya te tocaba desde el " + largo(f) + " 😬" : falta === 0 ? "Hoy mismo" : largo(f) + " · en " + falta + (falta === 1 ? " día" : " días");
    var dentro = difDias(hoy, sigFecha) < N.diasAgenda;
    $("#sigAgendar").hidden = !dentro;
    if (!quieto) { var c = $(".sig__cal"); c.classList.remove("salta"); void c.offsetWidth; c.classList.add("salta"); }
  }
  $$("#sigCada button").forEach(function (b) {
    b.addEventListener("click", function () { cada = +b.dataset.sem; $$("#sigCada button").forEach(function (x) { x.setAttribute("aria-checked", x === b); }); siguiente(); });
  });
  $("#sigFecha").addEventListener("change", siguiente);
  $("#sigAgendar").addEventListener("click", function () {
    var f = sigFecha;
    for (var i = 0; i < 7 && !horarios(f).length; i++) f = suma(f, 1); // si ese día cierran, el siguiente abierto
    if (difDias(hoy, f) >= N.diasAgenda) return;
    if (!sel.serv.length) toggleServ("cabello", true);
    elegirDia(clave(f), true);
    $("#agenda").scrollIntoView({ behavior: quieto ? "auto" : "smooth" });
  });
  $("#sigIcs").addEventListener("click", function () {
    if (!sigFecha) return;
    var d = clave(sigFecha).replace(/-/g, ""), d2 = clave(suma(sigFecha, 1)).replace(/-/g, "");
    ics("siguiente-corte.ics", ["DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + d2], "Toca corte en Don Mostacho ✂️", false);
  });

  /* ---------- Ubicación y horario ---------- */
  $("#ubDir").innerHTML = esc(N.direccion) + "<small>" + esc(N.colonia) + "</small>";
  $("#ubRef").textContent = N.referencia;
  var mq = encodeURIComponent(N.mapsQuery);
  $("#ubMaps").href = "https://www.google.com/maps/search/?api=1&query=" + mq;
  $("#ubWaze").href = "https://waze.com/ul?q=" + mq + "&navigate=yes";
  $("#ubComo").href = wa("Hola Don Mostacho 👋 ¿Me mandan su ubicación para llegar?\n\n" + firma());
  $("#waTop").href = wa("Hola Don Mostacho 👋 Tengo una pregunta.\n\n" + firma());
  var orden = [1, 2, 3, 4, 5, 6, 0], dh = dsem(hoy);
  $("#ubHorario").innerHTML = orden.map(function (i) { var h = N.horario[i]; return '<li class="' + (i === dh ? "hoy" : "") + '"><span>' + DIAS[i] + (i === dh ? " (hoy)" : "") + "</span><span>" + (h ? hora12(aMin(h[0])) + " – " + hora12(aMin(h[1])) : "Cerrado") + "</span></li>"; }).join("");
  $("#ubHorarioNota").textContent = N.horarioConfirmado ? "" : "Horario de ejemplo, por confirmar con la barbería. Pregunta por WhatsApp antes de ir.";
  if (N.instagram) { var ig = $("#pieIg"); ig.hidden = false; ig.href = "https://www.instagram.com/" + N.instagram + "/"; ig.target = "_blank"; ig.rel = "noopener"; ig.insertAdjacentText("afterend", " · "); }

  /* ---------- Recordar al cliente que regresa ---------- */
  try {
    var nom = localStorage.getItem("dm-nombre"); if (nom) $("#agNombre").value = nom;
    var u = JSON.parse(localStorage.getItem("dm-ultima") || "null");
    if (u && u.dia && difDias(hoy, deClave(u.dia)) >= 0) { ultima = u; mostrarEnviado(); }
  } catch (e) {}

  pintarDias(); pintarHoras(); boleto(); siguiente();

  /* ---------- Bigote que se retuerce ---------- */
  var big = $("#bigoteHero");
  var retorcer = function () { big.classList.remove("twirl"); void big.offsetWidth; big.classList.add("twirl"); };
  big.addEventListener("click", retorcer);

  /* ---------- Pantalla de carga ---------- */
  var intro = $("#intro");
  if (document.documentElement.classList.contains("sin-intro")) intro.remove();
  else {
    var t0 = Date.now(), cerrar = function () { if (!intro.isConnected) return; intro.classList.add("fuera"); setTimeout(function () { intro.remove(); retorcer(); }, 520); try { sessionStorage.setItem("dm-intro", "1"); } catch (e) {} };
    window.addEventListener("load", function () { setTimeout(cerrar, Math.max(0, 1500 - (Date.now() - t0))); });
    setTimeout(cerrar, 3200);
    intro.addEventListener("click", cerrar);
  }

  /* ---------- Poste de avance: se llena al bajar y gira más rápido con la velocidad ---------- */
  var av = $(".avance"), rayas = $("#avanceRayas"), off = 0, vel = 0, ultY = window.scrollY, tPrev = 0;
  rayas.style.animation = "none";
  function cuadro(t) {
    var y = window.scrollY, alto = document.documentElement.scrollHeight - innerHeight;
    av.style.setProperty("--p", alto > 0 ? Math.min(1, y / alto) : 0);
    if (!quieto) {
      var dt = tPrev ? Math.min(64, t - tPrev) : 16; tPrev = t;
      vel += (Math.abs(y - ultY) * 0.9 - vel) * 0.12; ultY = y;
      off = (off + (0.04 + vel * 0.05) * dt) % 67.882;
      rayas.style.transform = "translateY(" + off + "px)";
    }
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  /* ---------- Aparecer al bajar y botón flotante ---------- */
  $$(".sec__head, .cupon, .sig__res, .ubica__foto, .ahorita, .faq details").forEach(function (el) { el.classList.add("rev"); });
  if ("IntersectionObserver" in window && !quieto) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in", "visto"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rev").forEach(function (el) { io.observe(el); });
    var flota = $("#flota"), enHero = true, enAgenda = false;
    var pon = function () { flota.classList.toggle("ver", !enHero && !enAgenda); };
    new IntersectionObserver(function (es) { enHero = es[0].isIntersecting; pon(); }).observe($(".hero"));
    new IntersectionObserver(function (es) { enAgenda = es[0].isIntersecting; pon(); }, { threshold: 0.05 }).observe($("#agenda"));
  } else $$(".rev").forEach(function (el) { el.classList.add("in", "visto"); });

  /* ---------- Funciona sin señal ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
})();
