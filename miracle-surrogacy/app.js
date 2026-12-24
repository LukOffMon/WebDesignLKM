/* MIRACLE Surrogacy: idioma, avisos, plan, calculadora, recorrido, regreso a casa, buscador y tarjeta. Sin dependencias.
   La página trae los dos idiomas (window.MIRACLE_L); iniciar() se vuelve a correr cada vez que cambia. */
(function () {
  "use strict";
  var d = document, H = d.documentElement, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var INI = window.MIRACLE_INI || { lang: "en" }, L = INI.lang, t = function (en, sp) { return L === "es" ? sp : en; };
  var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var range = function (a, b) { return a === b ? usd(a) : usd(a) + t(" to ", " a ") + usd(b); };
  var quieto = matchMedia("(prefers-reduced-motion:reduce)").matches, raiz = $("link[rel=stylesheet]").href.replace(/styles\.css.*$/, "");

  /* Lo único que se guarda, y solo en este dispositivo: idioma, ciudad, último estimado y avisos ya cerrados */
  var mem = {}; try { mem = JSON.parse(localStorage.miracle || "{}"); } catch (e) {}
  var guarda = function () { try { localStorage.miracle = JSON.stringify(mem); } catch (e) {} };

  /* Dónde está: por la zona horaria del equipo. No pide permiso ni consulta a nadie. */
  var zona = "", PAIS = ""; try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  (window.MIRACLE_ZONAS || "").replace(/~/g, "America/").replace(/\^/g, "Europe/").replace(/\*/g, "Asia/").replace(/\+/g, "Africa/").replace(/!/g, "Pacific/").replace(/@/g, "Australia/").split(";").some(function (x) { if ((x.slice(3) + ",").split(",").indexOf(zona) > -1 && zona) { PAIS = x.slice(0, 2); return true; } });
  var HISPANO = "MX ES AR BO CL CO CR CU DO EC GT GQ HN NI PA PE PR PY SV UY VE".split(" ");
  var pais = function (l) { try { return PAIS && new Intl.DisplayNames([l || (L === "es" ? "es-MX" : "en")], { type: "region" }).of(PAIS); } catch (e) { return ""; } };

  /* Horario del teléfono (10:00 a 18:00 del Este) en la hora de quien visita */
  function horario() {
    var ahora = new Date(), p = {}; new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", hour: "numeric", minute: "numeric", weekday: "short" }).formatToParts(ahora).forEach(function (x) { p[x.type] = x.value; });
    var min = +p.hour * 60 + +p.minute, base = ahora.getTime() - min * 6e4, f = function (h) { return new Date(base + h * 36e5).toLocaleTimeString(L === "es" ? "es-MX" : "en-US", L === "es" ? { hour: "numeric", minute: "2-digit", hourCycle: "h23" } : { hour: "numeric", minute: "2-digit" }).replace(":00 ", " "); };
    var este = new Date(base).getHours() === 0;
    return { ahora: min >= 600 && min < 1080 && p.weekday[0] !== "S", txt: f(10) + t(" to ", " a ") + f(18) + (este ? t(" Eastern", ", hora del Este") : t(" your time", ", hora de donde estás")) };
  }

  /* Cifras que ruedan hasta su valor */
  function rueda(el, txt) {
    var de = (el.textContent.match(/[\d,]+/g) || []).map(function (x) { return +x.replace(/,/g, ""); }), a = (txt.match(/[\d,]+/g) || []).map(function (x) { return +x.replace(/,/g, ""); });
    cancelAnimationFrame(el._r); if (quieto || !de.length || el.textContent === txt) { el.textContent = txt; return; }
    var t0 = performance.now(), paso = function (h) { var p = Math.min(1, (h - t0) / 650), e = 1 - Math.pow(1 - p, 4), i = 0; el.textContent = p === 1 ? txt : txt.replace(/[\d,]+/g, function () { var o = de[i] === undefined ? de[0] : de[i], v = a[i++]; return Math.round(o + (v - o) * e).toLocaleString("en-US"); }); if (p < 1) el._r = requestAnimationFrame(paso); }; el._r = requestAnimationFrame(paso);
  }

  /* Salida del sol en minutos, hora local. Ecuación estándar (la de NOAA simplificada); margen de un minuto. México ya no cambia de horario en estas ciudades. */
  function salida(f, l) {
    var R = Math.PI / 180, S = function (x) { return Math.sin(x * R); }, n = Date.UTC(f.getFullYear(), f.getMonth(), f.getDate(), 12) / 864e5 + 2440587.5 - 2451545 - l[1] / 360, M = 357.5291 + .98560028 * n, C = 1.9148 * S(M) + .02 * S(2 * M) + .0003 * S(3 * M), g = M + C + 282.9372, sd = S(g) * S(23.4397);
    var w = Math.acos((S(-.833) - S(l[0]) * sd) / (Math.cos(l[0] * R) * Math.sqrt(1 - sd * sd))) / R, j = 2451545 + n + .0009 + .0053 * S(M) - .0069 * S(2 * g) - w / 360;
    return (((j - 2440587.5) * 1440 + l[2] * 60) % 1440 + 1440) % 1440;
  }
  window.MIRACLE_SOL = salida;

  /* Dibuja el amanecer como imagen vertical para guardar o compartir. Se hace en el equipo; no se envía a nadie. */
  function postal(o) {
    var logo = new Image(); logo.src = raiz + "img/logo-white.webp";
    Promise.all([logo.decode().catch(function () {}), d.fonts.load("300 100px Newsreader"), d.fonts.load("500 40px Figtree")]).then(function () {
      var alto = 0, W = 1080, A = 1920, Y = 1240, k = d.createElement("canvas"), x = k.getContext("2d"), g, pinta = function (y0, y1, v) { g = x.createLinearGradient(0, y0, 0, y1); v.forEach(function (p) { g.addColorStop(p[0], p[1]); }); x.fillStyle = g; };
      k.width = W; k.height = A; var real = window.MIRACLE_CIELO && MIRACLE_CIELO(W, A, o.c, .27, 1 - Y / A); if (real) x.drawImage(real, 0, 0); else { pinta(0, Y, [[0, "#a9bcf6"], [.45, "#dcc3ec"], [.8, "#f9b3bb"], [1, "#ffd3a6"]]); x.fillRect(0, 0, W, A);
      g = x.createRadialGradient(W / 2, Y - 170, 200, W / 2, Y - 170, 620); g.addColorStop(0, "rgba(255,226,170,.9)"); g.addColorStop(1, "rgba(255,226,170,0)"); x.fillStyle = g; x.fillRect(0, 0, W, Y);
      pinta(Y - 510, Y + 170, [[0, "#ffe9b8"], [.45, "#ffb27a"], [1, "#f2718a"]]); x.beginPath(); x.arc(W / 2, Y - 170, 340, 0, 7); x.fill();
      pinta(Y, A, [[0, "#2d2170"], [1, "#0e0a33"]]); x.fillRect(0, Y, W, A - Y);
      alto = 0; var svg = o.c !== "cun" && $(".am-" + o.c + " path"); if (svg) { x.save(); x.translate(-180, Y - 130); x.fillStyle = "#2d2170"; x.fill(new Path2D(svg.getAttribute("d"))); x.restore(); alto = o.c === "mex" ? 95 : 40; } else [620, 460, 540, 330, 400, 190].forEach(function (a, i) { x.fillStyle = "rgba(255,185,138," + (1 - i * .15) + ")"; x.beginPath(); x.ellipse(W / 2, Y + 24 + i * 34, a / 2, 5, 0, 0, 7); x.fill(); });
      } if (real) alto = o.c === "mex" ? 150 : o.c === "mid" ? 70 : 0;
      x.fillStyle = "#221b45"; x.textAlign = "center"; try { x.letterSpacing = "-20px"; } catch (e) {} x.font = "300 440px Newsreader"; x.fillText(o.h, W / 2 - 10, Y - 14 - alto); try { x.letterSpacing = "0px"; } catch (e) {}
      x.font = "330 78px Newsreader"; x.fillText(t("The sunrise we’re waiting for", "El amanecer que esperamos"), W / 2, 260); x.font = "500 40px Figtree"; x.fillText(o.l + ", " + o.m, W / 2, 340);
      x.fillStyle = "#fff"; x.font = "500 32px Figtree"; x.fillText(t("Estimated month. The time is the real sunrise.", "Mes estimado. La hora es la del amanecer real."), W / 2, 1640); if (logo.naturalWidth) x.drawImage(logo, W / 2 - 210, 1720, 420, 420 * logo.naturalHeight / logo.naturalWidth);
      k.toBlob(function (b) {
        var f = new File([b], t("our-sunrise", "nuestro-amanecer") + ".png", { type: "image/png" });
        var baja = function () { var a = d.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); breve(t("Image saved", "Imagen guardada")); };
        if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (e.name !== "AbortError") baja(); }); else baja();
      }, "image/png");
    });
  }

  /* ---------- Avisos ---------- */
  var caja = $("#avisos"), fila = [], actual = null;
  function brinda() { // uno a la vez, y nunca encima del menú
    if (actual || !fila.length || $(".nav.is-open") || H.classList.contains("manta")) return;
    var a = fila.shift(); if (a.si && !a.si()) return brinda();
    var x = d.createElement("section"), h = d.createElement("h2"), p = d.createElement("p"), b = d.createElement("div"), c = d.createElement("button");
    x.className = "aviso"; x.dataset.id = a.id; x.lang = a.lang || L; h.textContent = a.titulo; h.id = "aviso-h"; x.setAttribute("aria-labelledby", h.id); p.textContent = a.texto; b.className = "actions"; c.className = "aviso__x"; c.type = "button"; c.setAttribute("aria-label", a.cerrar || t("Close notice", "Cerrar aviso"));
    var fin = function () { if (a.id) { (mem.visto = mem.visto || {})[a.id] = Date.now(); guarda(); } x.remove(); actual = null; setTimeout(brinda, 1200); };
    a.botones.forEach(function (y, i) { var e = d.createElement(y.href ? "a" : "button"); e.className = "btn" + (i ? " btn--line" : ""); e.textContent = y.txt; if (y.lang) e.lang = y.lang; if (y.href) e.href = y.href; else e.type = "button"; e.addEventListener("click", function () { fin(); if (y.fn) y.fn(); }); b.append(e); });
    c.addEventListener("click", fin); x.append(h, p, b, c); caja.append(x); actual = { el: x, fin: fin };
  }
  addEventListener("miracle:abierto", function () { setTimeout(brinda, 3500); });
  function avisa(a) { var v = mem.visto && mem.visto[a.id]; if (v && Date.now() - v < (a.dias || 30) * 864e5) return; if (fila.some(function (x) { return x.id === a.id; })) return; fila.push(a); brinda(); }
  function breve(txt) { $$(".aviso--breve").forEach(function (x) { x.remove(); }); var x = d.createElement("p"); x.className = "aviso aviso--breve"; x.textContent = txt; caja.append(x); setTimeout(function () { x.remove(); }, 3500); }
  function copia(txt, ok) { var f = function () { prompt(t("Copy this link", "Copia este enlace"), txt); }; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { breve(ok); }, f); else f(); }

  /* ---------- Idioma ---------- */
  function idioma(l, callado) {
    if (l !== "en" && l !== "es") return;
    mem.lang = l; guarda(); if (l === L) return;
    var campos = {}; $$("#page form").forEach(function (f) { campos[f.id] = [].map.call(f.elements, function (e) { return { n: e.name, v: e.value, i: e.selectedIndex, c: e.checked, k: e.type, a: e.dataset.auto }; }); });
    var foco = d.activeElement && d.activeElement.closest && d.activeElement.closest(".langs"), secciones = $$("#main>section, .foot"), n = 0;
    secciones.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .45) n = i; });
    var dentro = secciones[n] ? -secciones[n].getBoundingClientRect().top / Math.max(1, secciones[n].offsetHeight) : 0, abiertos = $$("details[open]").map(function (x) { return x.id; });
    var cambia = function () {
      L = l; var g = window.MIRACLE_L[l]; H.lang = l === "es" ? "es-MX" : "en"; d.title = g.t; $("[name=description]").content = g.d;
      $("#page").replaceChildren(d.importNode(g.c, true));
      Object.keys(campos).forEach(function (id) { var f = d.getElementById(id); if (f) [].forEach.call(f.elements, function (e, i) { var o = campos[id][i]; if (!o || o.n !== e.name) return; if (/radio|checkbox/.test(e.type)) e.checked = o.c; else if (e.tagName === "SELECT") e.selectedIndex = o.i; else if (e.name && !o.a) e.value = o.v; }); });
      abiertos.forEach(function (id) { var x = d.getElementById(id); if (x) x.open = true; });
      iniciar(true); dispatchEvent(new Event("miracle:idioma"));
      var s = $$("#main>section, .foot")[n]; if (s && scrollY > 80) scrollTo({ top: s.getBoundingClientRect().top + scrollY + dentro * s.offsetHeight, behavior: "instant" });
      if (foco) $('[data-lang="' + l + '"]').focus({ preventScroll: true });
      if (new URLSearchParams(location.search).get("lang")) { var u = new URL(location.href); u.searchParams.delete("lang"); history.replaceState(null, "", u); }
    };
    if (d.startViewTransition && !quieto) d.startViewTransition(cambia); else cambia();
    if (!callado) setTimeout(function () { breve(l === "es" ? "Listo, el sitio está en español." : "Done. The site is in English."); }, 350);
  }
  /* Mientras una escena llena la pantalla, los avisos esperan */
  var llenas = {}, mira = function () { $$("#waiting,#sunrise").forEach(function (x) { var r = x.getBoundingClientRect(); llenas[x.id] = r.top < innerHeight * .5 && r.bottom > innerHeight * .5; }); caja.classList.toggle("calla", !!(llenas.waiting || llenas.sunrise)); };
  addEventListener("scroll", function () { if (!llenas._) { llenas._ = 1; requestAnimationFrame(function () { llenas._ = 0; mira(); }); } }, { passive: true });
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang],[data-copy],[data-program],#forget"); if (!b) return;
    if (b.dataset.lang) { if (actual && /^idioma/.test(actual.el.dataset.id || "")) actual.fin(); idioma(b.dataset.lang); }
    else if (b.dataset.copy) copia(raiz + b.dataset.copy.replace("#", "?lang=" + L + "#"), t("Link copied", "Enlace copiado"));
    else if (b.dataset.program) { var r = $('#calc [value="' + b.dataset.program + '"]'); if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); } }
    else { mem = {}; try { localStorage.removeItem("miracle"); } catch (x) {} breve(t("Forgotten. Nothing is saved now.", "Listo, ya no queda nada guardado.")); }
  });
  d.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; var n = $(".nav.is-open"); if (n) { cierraMenu(); $(".menu").focus(); } else if (actual && actual.el.contains(d.activeElement)) actual.fin(); });
  var cierraMenu = function () {};

  /* Calculadora. Cifras publicadas por MIRACLE (dic. 2026): cambiarlas solo aquí y en _tools/construir.mjs. */
  var P = {
    transfer: 6900, deposit: 1850, stage1: 18000, donor: [9900, 12900], deferred: 13000, escrow: 4000, care: 9650, food: 5500,
    fee: 3850, final: 19900, glue: 1426, pgt: 7850, wash: 6500, hiv: 5000, twins: 7000, twinsEscrow: 5000, amparo: 7500, shipping: 4900, guaranteed: 83700
  };
  function estimate(o) {
    var s = { sign: [], ready: [], beat: [], w16: [], w24: [], birth: [] }, escrow = P.escrow;
    var add = function (k, name, a, b) { s[k].push([name, a, b || a]); };
    var own = o.program === "embryos", extra = o.transfers - 1, stageT = own ? "sign" : "ready";
    if (own) {
      add("sign", t("First embryo transfer", "Primera transferencia de embrión"), P.transfer);
      if (o.shipping) add("sign", t("Embryo shipping and permit", "Envío de embriones y permiso"), P.shipping);
    } else {
      add("sign", t("Egg collection and embryology", "Obtención de óvulos y embriología"), P.stage1);
      add("sign", t("Sperm deposit, frozen 6 months", "Depósito de semen, congelado 6 meses"), P.deposit);
      if (o.program === "donor") add("sign", t("Egg donor", "Donante de óvulos"), P.donor[0], P.donor[1]);
      if (o.hiv) add("sign", t("Sperm washing and lab work", "Lavado de semen y laboratorio"), P.wash);
      if (o.pgt) add("sign", t("Chromosome testing (PGT), up to 5 embryos", "Estudio cromosómico (PGT), hasta 5 embriones"), P.pgt);
      add("ready", t("First embryo transfer", "Primera transferencia de embrión"), P.transfer);
    }
    if (extra) add(stageT, extra === 1 ? t("Second transfer, if needed", "Segunda transferencia, si hace falta") : t("Second and third transfers, if needed", "Segunda y tercera transferencia, si hacen falta"), P.transfer * extra);
    if (own || o.glue) add(stageT, t("Embryo glue", "Embryo glue") + (o.transfers > 1 ? " × " + o.transfers : ""), P.glue * o.transfers);
    if (own) add("beat", t("Balance deferred from signing", "Saldo diferido de la firma"), P.deferred);
    add("beat", t("Nine months of standard pregnancy care", "Nueve meses de atención estándar"), P.care);
    add("beat", t("Food and vitamins, paid monthly to your surrogate", "Alimentación y vitaminas, mensual a la gestante"), P.food);
    add("w16", t("Agency fee", "Honorarios de la agencia"), P.fee);
    add("w24", t("Surrogate’s final payment, delivery and program costs", "Pago final a la gestante, parto y programa"), P.final);
    if (o.hiv) add("w24", t("Extra payment to your surrogate (HIV+ program)", "Pago extra a la gestante (programa VIH+)"), P.hiv);
    if (o.twins) { add("w24", t("Twin pregnancy", "Embarazo gemelar"), P.twins); escrow += P.twinsEscrow; }
    if (o.amparo) add("birth", t("Judicial process, paid to the attorney", "Proceso judicial, se paga al abogado"), P.amparo);
    var lo = 0, hi = 0, out = [];
    [["sign", t("When you sign", "Al firmar")], ["ready", t("When embryos are ready", "Con embriones listos")], ["beat", t("When there is a heartbeat, week 6 to 7", "Con latido, semana 6 a 7")], ["w16", t("Week 16", "Semana 16")], ["w24", t("Week 24", "Semana 24")], ["birth", t("After the birth", "Después del parto")]].forEach(function (k) {
      if (!s[k[0]].length) return;
      var a = 0, b = 0; s[k[0]].forEach(function (x) { a += x[1]; b += x[2]; }); lo += a; hi += b;
      out.push({ name: k[1], lo: a, hi: b, items: s[k[0]] });
    });
    return { stages: out, lo: lo, hi: hi, escrow: escrow };
  }
  window.MIRACLE = { estimate: estimate, P: P };

  var destino = { US: "us", PR: "us", CA: "ca", AU: "au" }[PAIS] || (PAIS ? "other" : "us"), vigias = [], limpia = [];
  function iniciar(otra) {
  vigias.forEach(function (v) { v.disconnect(); }); limpia.forEach(function (f) { f(); }); vigias = []; limpia = [];
  var en = function (ev, f) { var pide = 0, g = function () { if (!pide) pide = requestAnimationFrame(function () { pide = 0; f(); }); }; addEventListener(ev, g, { passive: true }); limpia.push(function () { removeEventListener(ev, g); cancelAnimationFrame(pide); }); }; // una vez por cuadro
  var LIGADO = window.CSS && CSS.supports("animation-timeline:view()"); // el CSS mueve lo ligado al scroll
  $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === L); });

  /* Horario local */
  var hr = horario(); $$("[data-hours]").forEach(function (x) { x.textContent = hr.ahora ? t("Phone hours now, ", "En horario ahora, ") + hr.txt : hr.txt; x.classList.toggle("abierto", hr.ahora); });

  /* Menú y encabezado */
  var menu = $(".menu"), nav = $(".nav"), top = $(".top");
  if (menu) {
    var toggle = function (open) { nav.classList.toggle("is-open", open); top.classList.toggle("is-open", open); d.body.style.overflow = open ? "hidden" : ""; menu.setAttribute("aria-expanded", open); menu.textContent = open ? t("Close", "Cerrar") : t("Menu", "Menú"); if (!open) brinda(); };
    cierraMenu = function () { toggle(false); }; d.body.style.overflow = "";
    menu.addEventListener("click", function () { toggle(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) toggle(false); });
    var ancho = matchMedia("(min-width:1081px)"), alAncho = function () { toggle(false); }; ancho.addEventListener("change", alAncho); limpia.push(function () { ancho.removeEventListener("change", alAncho); });

  }

  /* Barra de contacto: aparece al pasar la portada y se quita junto al cierre y la calculadora */
  var dock = $(".dock"), tapa = {}, dAlto = -1, dVer, ajusta = function (e) { var ver = scrollY > ($(".apertura.viva") ? $(".apertura").offsetHeight - 80 : innerHeight * .8) && !tapa.start && !tapa.estimate && !tapa.sunrise; if (ver === dVer && innerWidth === dAlto) return; dVer = ver; dAlto = innerWidth; dock.hidden = !ver; H.style.setProperty("--dock", dock.offsetHeight + "px"); };
  if (dock) { var vd = new IntersectionObserver(function (es) { es.forEach(function (e) { tapa[e.target.id] = e.isIntersecting; }); ajusta(); }); ["start", "estimate", "sunrise", "waiting"].forEach(function (id) { var x = d.getElementById(id); if (x) vd.observe(x); }); vigias.push(vd); en("scroll", ajusta); en("resize", ajusta); ajusta(); } else H.style.removeProperty("--dock");

  /* Letras vivas. El texto real queda para lectores de pantalla; las letras sueltas son adorno. */
  var palabras = function (el, clase) { var n = 0, w = d.createTreeWalker(el, 4), nodos = []; while (w.nextNode()) nodos.push(w.currentNode); nodos.forEach(function (x) { var f = d.createDocumentFragment(); x.data.split(/(\s+)/).forEach(function (p) { if (!p.trim()) return f.append(p); var s = d.createElement("span"); s.className = "palabra"; s.style.setProperty("--n", n++); s.textContent = p; f.append(s); }); x.replaceWith(f); }); if (clase) el.classList.add(clase); return $$(".palabra", el); };
  if (!quieto) {
    $$("[data-letras]").forEach(function (h) {
      var txt = h.textContent, hero = !!h.closest(".hero__txt"), arma = function () {
        var em = parseFloat(getComputedStyle(h).fontSize), nodo = h.firstChild, R = d.createRange(), izq = function (i) { R.setStart(nodo, i); R.setEnd(nodo, i + 1); return R.getBoundingClientRect(); };
        var c = d.createElement("span"), n = 0, i = 0, sol = false; c.setAttribute("aria-hidden", "true");
        txt.split(/(\s+)/).forEach(function (p) {
          if (!p.trim()) { c.append(p); i += p.length; return; }
          var w = d.createElement("span"); w.className = "palabra"; var ult = p === txt.split(/\s+/).pop();
          for (var k = 0; k < p.length; k++, i++) { var a = izq(i), b = k < p.length - 1 ? izq(i + 1).left : a.right, l = d.createElement("span"); l.className = "letra"; l.textContent = p[k]; l.style.cssText = "--n:" + n++ + ";width:" + ((b - a.left) / em).toFixed(4) + "em"; if (hero && !sol && p[k] === "o" && (L === "es" || ult)) { sol = true; l.classList.add("sol-o"); } w.append(l); }
          c.append(w);
        });
        var v = d.createElement("span"); v.className = "vh"; v.textContent = txt; h.replaceChildren(v, c); if (!otra) h.classList.add("entra");
        if (matchMedia("(hover:hover)").matches) { var ls = $$(".letra", h), cajas = null, pos = 0, mueve = function (e) {
          if (pos) { pos = e; return; } pos = e; requestAnimationFrame(function () { var x = pos.clientX, y = pos.clientY; pos = 0; if (!cajas || cajas.y !== scrollY) { cajas = ls.map(function (l) { var q = l.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); cajas.y = scrollY; }
            ls.forEach(function (l, i) { var v = Math.round(33 + 39 * Math.max(0, 1 - Math.hypot(x - cajas[i][0], y - cajas[i][1]) / (em * 2.2))) * 10; if (l._v !== v) { l._v = v; l.style.setProperty("--peso", v); } }); }); }; addEventListener("resize", function () { cajas = null; }); h.parentNode.addEventListener("pointermove", mueve); h.parentNode.addEventListener("pointerleave", function () { ls.forEach(function (l) { l._v = 0; l.style.removeProperty("--peso"); }); }); }
      };
      if (otra) arma(); else { h.style.opacity = 0; d.fonts.load("330 80px Newsreader").then(function () { if (h.isConnected && !$(".letra", h)) { h.style.opacity = ""; arma(); } }, function () { h.style.opacity = ""; }); }
    });
    /* Títulos que suben palabra por palabra y fotos que se abren al llegar */
    var ver = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); ver.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" }); vigias.push(ver);
    $$("#main h2:not([data-tinta]):not(.vh):not(#waiting h2):not(.album__txt h2):not(.glosa h2):not(.faq h2):not(.programas h2), .tira blockquote p").forEach(function (h) { palabras(h, "sube"); if (otra && h.getBoundingClientRect().top < innerHeight) h.classList.add("visto"); ver.observe(h); });
    $$(".f1 img, .f2 img, .ellas figure img, .duo figure img").forEach(function (m) { var c = d.createElement("div"); c.className = "abre-foto"; m.replaceWith(c); c.append(m); ver.observe(c); });
    /* La frase se entinta y la banda corre con el scroll */
    var tintas = $$("[data-tinta]").map(function (h) { return [h, palabras(h), -1]; }), corren = LIGADO ? [] : $$("[data-corre]"), corre = function () {
      tintas.forEach(function (x) { var y = x[0].getBoundingClientRect().top, n = x[1].length, a = Math.min(n + 1, Math.max(0, (innerHeight * .86 - y) / (innerHeight * .5) * n)); if (a === x[2]) return; x[2] = a; x[1].forEach(function (w, i) { var o = Math.min(1, Math.max(.5, a - i)).toFixed(1); if (w._o !== o) { w._o = o; w.style.opacity = o; } }); });
      corren.forEach(function (x) { var q = x.parentNode.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight) return; x.style.setProperty("--x", ((innerHeight - q.top) / (innerHeight + q.height) * -(x.offsetWidth - innerWidth) * .62).toFixed(0) + "px"); });
    }; en("scroll", corre); en("resize", corre); corre();
    /* Estrellas */
    var al = function (x) { return Math.random() * x; }, cel = innerWidth < 861, lugar = function () { var x, y; do { x = al(99); y = al(99); } while (cel ? y > 42 : x > 48 && y > 18 && y < 82); return [x.toFixed(1) + "%", y.toFixed(1) + "%"]; }; // nunca detrás del texto
    $$(".astros").forEach(function (a, k) { var f = d.createDocumentFragment(), pon = function (css, g) { var b = d.createElement("b"); if (g) b.className = "g"; b.style.cssText = css + ";--s:" + (1.8 + al(3)).toFixed(1) + "s;--d:-" + al(4).toFixed(1) + "s"; f.append(b); };
      if (!k) { for (var m = [], i = 0; i < 48; i++) { var tam = (.5 + al(.7)).toFixed(1), u = lugar(); m.push("radial-gradient(circle at " + u.join(" ") + ",rgb(255 255 255/" + (.45 + al(.5)).toFixed(2) + ") " + tam + "px,transparent " + (+tam + .7).toFixed(1) + "px)"); } $$("i", a.parentNode).slice(0, 4).forEach(function (x) { x.style.backgroundImage = m.join() + "," + getComputedStyle(x).backgroundImage; }); for (i = 0; i < 8; i++) { u = lugar(); pon("left:" + u[0] + ";top:" + u[1]); } }
      for (i = 0; i < 7; i++) pon("--l:" + (cel ? (i % 2 ? al(2) : 94 + al(2)) : i % 2 ? al(5) + 1 : 93 + al(5)).toFixed(1) + "%;--y:" + (12 + al(cel ? 32 : 74)).toFixed(1) + "%;--t:" + (9 + al(13)).toFixed(0) + "px", 1);
      a.append(f); });
    /* Lo que sale de pantalla deja de animarse */
    var duerme = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("dormida", !e.isIntersecting); }); }); vigias.push(duerme); $$(".noche, .pagehead--sol, .amanecer").forEach(function (x) { duerme.observe(x); });
  }

  /* Apertura: la foto se aleja hasta quedar entre las demás familias */
  var ap = $(".apertura");
  if (ap && !quieto && innerHeight > 480) {
    ap.classList.add("viva"); var es = $(".escena", ap);
    var aleja = function () { var x = Math.min(1, Math.max(0, scrollY / (ap.offsetHeight - innerHeight) * 1.25)), q = x * x * (3 - 2 * x); es.style.setProperty("--q", q.toFixed(4)); ap.classList.toggle("lejos", q > .22); ap.classList.toggle("cerca", q > .72); };
    if (!LIGADO) { en("scroll", aleja); en("resize", aleja); aleja(); }
  }

  /* Recorrido: cada paso acerca el amanecer; el sol es la foto y sale el día del nacimiento */
  $$(".noche").forEach(function (r) {
    var pasos = $$(".paso", r), fotos = $$(".ruta__fotos img", r), capas = $$(".cielo i", r), n = $("#medidor-n", r), i = $("#medidor-i", r), parto = +r.dataset.parto;
    pasos[0].classList.add("on");
    var v = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (!e.isIntersecting) return; var k = +e.target.dataset.i, luz = k < parto ? Math.round(k / (parto - 1) * 3) : k === parto ? 4 : 5;
      pasos.forEach(function (x) { x.classList.toggle("on", x === e.target); }); fotos.forEach(function (x) { x.classList.toggle("on", +x.dataset.i === k); });
      capas.forEach(function (x, j) { x.classList.toggle("on", j === luz); }); r.classList.toggle("dia", luz > 3); r.classList.toggle("nace", k === parto); r.style.setProperty("--sol", Math.min(1, k / parto).toFixed(2));
      if (n) { rueda(n, usd(+e.target.dataset.paid)); i.style.width = (+e.target.dataset.paid / 58800 * 100).toFixed(1) + "%"; }
    }); }, { rootMargin: innerWidth > 860 ? "-50% 0px -50% 0px" : "-64% 0px -36% 0px" });
    pasos.forEach(function (x) { v.observe(x); }); vigias.push(v);
  });

  /* Tira de familias */
  var tira = $("#tira"); if (tira) $$("[data-tira]").forEach(function (b) { b.addEventListener("click", function () { tira.scrollBy({ left: +b.dataset.tira * tira.clientWidth, behavior: quieto ? "auto" : "smooth" }); }); });

  /* El amanecer que esperas: hora real de salida del sol a mitad del periodo estimado */
  var am = $(".amanecer"), dia = null, LUGAR = { cun: [21.1619, -86.8515, -5, "Cancún"], mex: [19.4326, -99.1332, -6, t("Mexico City", "Ciudad de México")], mid: [20.9674, -89.5926, -6, "Mérida"] };
  var amanece = function (x) {
    dia = x || dia; if (!am || !dia) return; var c = am.dataset.ciudad, l = LUGAR[c], s = salida(dia, l), h = Math.floor(s / 60) + ":" + ("0" + Math.round(s) % 60).slice(-2), m = new Intl.DateTimeFormat(L === "es" ? "es-MX" : "en-US", { month: "long", year: "numeric" }).format(dia);
    $("#am-hora").textContent = h; am._d = { h: h, m: m, c: c, l: l[3] };
    $("#am-frase").textContent = t("In " + m + ", the sun will rise in " + l[3] + " around " + h + " a.m.", "En " + m + ", el sol saldrá en " + l[3] + " cerca de las " + h);
  };
  if (am) {
    $$("[name=ciudad]", am).forEach(function (e) { e.addEventListener("change", function () { mem.ciudad = am.dataset.ciudad = e.value; guarda(); amanece(); }); if (e.value === mem.ciudad) { e.checked = true; am.dataset.ciudad = mem.ciudad; } });
    $("#am-guarda").addEventListener("click", function () { postal(am._d); });
  }

  /* Empieza por donde estás: costo, firma y fecha según la frase */
  var fr = $("#frase");
  if (fr) {
    if (!otra) fr.elements.country.value = destino;
    var mes = function (sem) { var x = new Date(); x.setDate(x.getDate() + sem * 7); return x; }, nom = function (x, y) { return new Intl.DateTimeFormat(L === "es" ? "es-MX" : "en-US", y ? { month: "long", year: "numeric" } : { month: "long" }).format(x); };
    var arma = function () {
      var e = fr.elements, pr = e.program.value, hiv = !!e.hiv.value, jud = e.route.value === "judicial", c = e.country.value, x = estimate({ program: pr, transfers: 1, hiv: hiv, amparo: jud }), f = x.stages[0];
      rueda($("#pl-total"), range(x.lo, x.hi)); rueda($("#pl-sign"), range(f.lo, f.hi));
      $("#pl-total-n").textContent = (pr === "embryos" ? t("Includes embryo glue. Shipping is separate, about $4,900 from the continental U.S.", "Incluye embryo glue. El envío va aparte, unos $4,900 desde EE. UU. continental.") : pr === "donor" ? t("Includes your donor’s usual compensation.", "Incluye la compensación habitual de la donante.") : t("Includes egg collection and the first transfer.", "Incluye la obtención de óvulos y la primera transferencia.")) + (jud ? t(" Judicial process included.", " Proceso judicial incluido.") : "") + t(" Set aside $4,000 more as refundable escrow.", " Aparta $4,000 más de fondo reembolsable.");
      $("#pl-sign-n").textContent = pr === "embryos" ? t("Plus shipping. The next payment waits for a heartbeat.", "Más el envío. El siguiente pago espera al latido.") : t("The first transfer is paid when your embryos are ready.", "La primera transferencia se paga cuando tus embriones están listos.");
      var S = { embryos: [8, 10], own: [13, 17], donor: [13, 23] }[pr], a = mes(S[0] + 38), b = mes(S[1] + 38), mismo = a.getFullYear() === b.getFullYear(); amanece(mes((S[0] + S[1]) / 2 + 38));
      $("#pl-born").textContent = nom(a, 1) === nom(b, 1) ? nom(a, 1) : nom(a, !mismo) + t(" to ", " a ") + nom(b, 1); $("#pl-born").textContent = $("#pl-born").textContent.replace(/^./, function (x) { return x.toUpperCase(); });
      $("#pl-born-n").textContent = (c === "other" ? t("Then a few weeks in Mexico for the papers. The time varies by country.", "Después, unas semanas en México por los papeles. El tiempo depende del país.") : jud ? t("Then about 4 weeks in Mexico for the papers.", "Después, unas 4 semanas en México por los papeles.") : c === "au" ? t("Then about 3 weeks in Mexico for the papers.", "Después, unas 3 semanas en México por los papeles.") : t("Then 2 to 3 weeks in Mexico for the papers.", "Después, 2 a 3 semanas en México por los papeles.")) + (hiv ? t(" Matching can take longer in the HIV+ program.", " La asignación puede tardar más en el programa VIH+.") : pr === "embryos" ? t(" Counted from the day your embryos arrive.", " Se cuenta desde que llegan tus embriones.") : "");
      var au = c === "au", g = $("#pl-guia"), im = d.createElement("img"), sp = d.createElement("span"), bb = d.createElement("b");
      im.src = raiz + "img/p-" + (au ? "justin" : "jessika") + "-160.webp"; im.alt = ""; im.width = im.height = 56; bb.textContent = au ? "Justin Khoo" : "Jessika Tiscareño"; sp.append(bb, au ? t("advises parents in Australia and New Zealand", "asesora a padres en Australia y Nueva Zelanda") : t("leads the team that takes your first call", "dirige al equipo que toma tu primera llamada")); g.replaceChildren(im, sp);
      $("#pl-link").href = raiz + "costs/?p=" + pr + (hiv ? "&hiv=1" : "") + (jud ? "&amparo=1" : "") + "#estimate";
    };
    fr.addEventListener("change", arma); fr.addEventListener("submit", function (e) { e.preventDefault(); }); arma();
  }

  var calc = $("#calc");
  if (calc) {
    var EXTRAS = ["hiv", "pgt", "glue", "twins", "amparo", "shipping"];
    var enlace = function () { var e = calc.elements, u = "p=" + e.program.value; if (e.transfers.value !== "1") u += "&n=" + e.transfers.value; EXTRAS.forEach(function (k) { if (e[k].checked) u += "&" + k + "=1"; }); return u; };
    var pon = function (txt) { var q = new URLSearchParams(txt), v = { p: "program", n: "transfers" }; Object.keys(v).forEach(function (k) { var x = q.get(k) && $("[name=" + v[k] + '][value="' + q.get(k).replace(/[^a-z0-9]/g, "") + '"]', calc); if (x) x.checked = true; }); EXTRAS.forEach(function (k) { calc.elements[k].checked = !!q.get(k); }); };
    if (!otra) { if (/[?&]p=/.test(location.search)) pon(location.search); else if (mem.est) pon(mem.est.u); }
    var draw = function () {
      var e = calc.elements, o = { program: e.program.value, transfers: +e.transfers.value };
      EXTRAS.forEach(function (k) { o[k] = e[k].checked; });
      $("#o-pgt").hidden = $("#o-glue").hidden = o.program === "embryos"; $("#o-shipping").hidden = o.program !== "embryos";
      var g = o.program === "guaranteed"; $("#calc-options").hidden = g;
      var box = $("#calc-stages"), tot = $("#calc-total"), note = $("#calc-note");
      box.textContent = "";
      if (g) {
        $("#calc-bar").textContent = range(P.guaranteed + P.donor[0], P.guaranteed + P.donor[1]); rueda(tot, $("#calc-bar").textContent);
        note.textContent = t("Fixed fee of $83,700 plus your egg donor. Covers up to two egg collections and unlimited transfers of the embryos they produce. You need to qualify, and MIRACLE sets the payment schedule with you on the call.", "Cuota fija de $83,700 más tu donante. Cubre hasta dos obtenciones de óvulos y transferencias ilimitadas de los embriones que resulten. Hay que calificar, y MIRACLE define el calendario de pagos contigo en la llamada.");
        return;
      }
      var x = estimate(o), max = Math.max.apply(null, x.stages.map(function (s) { return s.hi; }));
      x.stages.forEach(function (s) {
        var li = d.createElement("li"); li.className = "stage";
        li.innerHTML = '<span class="stage__name"></span><span class="stage__amt"></span><span class="stage__bar" aria-hidden="true"><i style="--w:' + Math.max(3, s.hi / max * 100).toFixed(1) + '%"></i></span><ul class="stage__what"></ul>';
        $(".stage__name", li).textContent = s.name; $(".stage__amt", li).textContent = range(s.lo, s.hi);
        s.items.forEach(function (i) { var l = d.createElement("li"), a = d.createElement("span"), b = d.createElement("span"); a.textContent = i[0]; b.textContent = range(i[1], i[2]); l.append(a, b); $(".stage__what", li).append(l); });
        box.append(li);
      });
      $("#calc-bar").textContent = range(x.lo, x.hi); rueda(tot, range(x.lo, x.hi));
      note.textContent = t("Set aside " + usd(x.escrow) + " more as a refundable medical escrow. It covers medical costs outside the program, such as a C-section (about $2,500).", "Aparta " + usd(x.escrow) + " más como fondo médico reembolsable. Cubre gastos médicos fuera del programa, como una cesárea (unos $2,500).");
      var m = $("#calc-send"), lines = x.stages.map(function (s) { return "- " + s.name + ": " + range(s.lo, s.hi); }).join("\n");
      m.href = "mailto:info@miraclesurrogacy.com?subject=" + encodeURIComponent(t("My cost estimate", "Mi estimado de costos")) + "&body=" + encodeURIComponent(t("Hello, I built this estimate on your website and would like to review it with you.", "Hola, armé este estimado en su sitio y quiero revisarlo con ustedes.") + "\n\n" + t("Program: ", "Programa: ") + $("[name=program]:checked", calc).dataset.name + "\n" + lines + "\n" + t("Estimated total: ", "Total estimado: ") + range(x.lo, x.hi) + " USD\n" + t("Refundable escrow: ", "Fondo reembolsable: ") + usd(x.escrow) + " USD\n");
    };
    calc.addEventListener("change", function () { draw(); mem.est = { u: enlace(), n: $("#calc-bar").textContent }; guarda(); });
    $("#calc-copy").addEventListener("click", function () { copia(raiz + "costs/?" + enlace() + "&lang=" + L + "#estimate", t("Link to your estimate copied", "Enlace a tu estimado copiado")); });
    $("#calc-print").addEventListener("click", function () { print(); }); calc.addEventListener("submit", function (e) { e.preventDefault(); }); draw();
  }

  /* Regreso a casa */
  var way = $("#way");
  if (way) {
    if (!otra) way.elements.country.value = destino;
    var W = { us: ["2 to 3 weeks", "2 a 3 semanas"], ca: ["2 to 3 weeks", "2 a 3 semanas"], au: ["About 3 weeks", "Unas 3 semanas"], other: ["It varies by country", "Depende del país"] };
    var go = function () {
      var c = way.elements.country.value, j = way.elements.route.value === "judicial";
      $("#way-time").textContent = c === "other" ? t.apply(null, W.other) : j ? t(c === "au" ? "About 4 weeks" : "4 weeks", c === "au" ? "Unas 4 semanas" : "4 semanas") : t.apply(null, W[c]);
      $("#way-names").textContent = j ? t("The birth certificate carries your name, and your partner’s if you have one. Your surrogate is not on it.", "El acta lleva tu nombre, y el de tu pareja si la tienes. La gestante no aparece.") : t("The birth certificate carries the biological father and your surrogate. It is ready in about 10 days. Ending her parental rights is a separate step in your home country.", "El acta lleva al padre biológico y a la gestante. Está lista en unos 10 días. Terminar los derechos de ella es un trámite aparte en tu país.");
      $("#way-note").textContent = c === "us" ? t("The U.S. embassy or consulate can also issue a Consular Report of Birth Abroad.", "La embajada o el consulado de EE. UU. también puede emitir un reporte consular de nacimiento en el extranjero.") : c === "au" ? t("Your baby applies for citizenship by descent and an Australian passport.", "Tu bebé tramita ciudadanía por descendencia y pasaporte australiano.") : c === "ca" ? t("Your baby’s passport goes through the Canadian consulate or embassy.", "El pasaporte de tu bebé se tramita en el consulado o la embajada de Canadá.") : t("Ask for the current steps at your embassy before you sign. MIRACLE has worked with parents from the UK, Ireland, Belgium, Denmark, China and Singapore, among others.", "Pide los pasos vigentes de tu embajada antes de firmar. MIRACLE ha trabajado con padres de Reino Unido, Irlanda, Bélgica, Dinamarca, China y Singapur, entre otros.");
    };
    way.addEventListener("change", go); way.addEventListener("submit", function (e) { e.preventDefault(); }); go();
  }

  /* Buscador de preguntas */
  var find = $("#find");
  if (find) {
    var flat = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }, all = $$(".faq details"), text = all.map(function (x) { return flat(x.textContent); });
    var busca = function () {
      var w = flat(find.value).split(/\s+/).filter(Boolean), n = 0;
      all.forEach(function (x, i) { var ok = w.every(function (k) { return text[i].indexOf(k) > -1; }); x.hidden = !ok; if (ok) n++; });
      $$(".faq__group").forEach(function (g) { g.hidden = !$("details:not([hidden])", g); });
      $("#find-n").textContent = !w.length ? "" : n ? (n === 1 ? t("1 answer", "1 respuesta") : n + t(" answers", " respuestas")) : t("No answers match. Try one word, or ask MIRACLE by email.", "Ninguna respuesta coincide. Prueba con una palabra o pregúntale a MIRACLE por correo.");
    };
    find.addEventListener("input", busca); if (find.value) busca();
  }
  /* Correo armado */
  var form = $("#write");
  if (form && !form.elements.country.value && PAIS) { form.elements.country.value = pais(); form.elements.country.dataset.auto = 1; form.elements.country.addEventListener("input", function () { delete this.dataset.auto; }); }
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, bad = null, check = function (el, ok, msg) { var p = d.getElementById(el.id + "-err"); p.textContent = ok ? "" : msg; el.setAttribute("aria-invalid", !ok); if (!ok && !bad) bad = el; };
    check(f.name, f.name.value.trim(), t("Enter your name.", "Escribe tu nombre."));
    check(f.country, f.country.value.trim(), t("Enter the country you live in.", "Escribe el país donde vives."));
    if (bad) return bad.focus();
    var body = t("Hello, I’m ", "Hola, soy ") + f.name.value.trim() + t(" and I live in ", " y vivo en ") + f.country.value.trim() + ".\n" + t("Where I’m starting from: ", "Mi punto de partida: ") + f.from.value + "\n\n" + f.msg.value.trim();
    $("#write-done").hidden = false; $("#write-text").value = body; 
    location.href = "mailto:info@miraclesurrogacy.com?subject=" + encodeURIComponent(t("Surrogacy in Mexico: ", "Gestación subrogada en México: ") + f.name.value.trim()) + "&body=" + encodeURIComponent(body);
  });

  /* Tarjeta */
  var tj = $("#tarjeta");
  if (tj) {
    var vt = $("#voltear"), da = function (b) { tj.classList.toggle("is-b", b); vt.setAttribute("aria-pressed", b); vt.textContent = b ? t("Turn it back", "Regresar al frente") : t("Turn it over for the QR", "Voltéala para ver el QR"); $(".cara--a", tj).inert = b; $(".cara--b", tj).inert = !b; };
    da(false); vt.addEventListener("click", function () { da(!tj.classList.contains("is-b")); }); tj.addEventListener("click", function () { da(!tj.classList.contains("is-b")); });
    if (!quieto && matchMedia("(hover:hover)").matches) {
      tj.addEventListener("pointermove", function (e) { var r = tj.getBoundingClientRect(); tj.classList.add("mueve"); tj.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 14 + "deg"); tj.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 10 + "deg"); });
      tj.addEventListener("pointerleave", function () { tj.classList.remove("mueve"); tj.style.setProperty("--ry", "0deg"); tj.style.setProperty("--rx", "0deg"); });
    }
    $("#grande").addEventListener("click", function () { $("#qr-grande").showModal(); });
    $("#guardar").addEventListener("click", function () { breve(t("Open the downloaded file to add the contact.", "Abre el archivo descargado para agregar el contacto.")); });
    $("#compartir").addEventListener("click", function () { var u = raiz + "card/"; if (navigator.share) navigator.share({ title: "MIRACLE Surrogacy", url: u }).catch(function () {}); else copia(u, t("Link copied", "Enlace copiado")); });
  }
  }
  iniciar();

  /* Ir a una respuesta por enlace */
  var openHash = function () { var x = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1))); if (x) { if (x.tagName === "DETAILS") x.open = true; x.scrollIntoView(); } };
  addEventListener("hashchange", openHash); if (location.hash) openHash();

  /* ---------- Qué avisos salen y cuándo ---------- */
  var enCarta = d.body.classList.contains("es-carta"), idiomaListo = function () { return !!mem.lang; };
  if (INI.q) { mem.lang = L; guarda(); }
  setTimeout(function () {
    if (idiomaListo()) return; var hisp = HISPANO.indexOf(PAIS) > -1;
    if (INI.auto) avisa({ id: "idioma-auto", titulo: "Te mostramos el sitio en español", texto: "Es el idioma de tu navegador" + (hisp ? ", y parece que estás en " + pais("es-MX") : "") + ". Puedes cambiarlo arriba cuando quieras.", lang: "es-MX", cerrar: "Cerrar aviso", botones: [{ txt: "Seguir en español", fn: function () { idioma("es", true); } }, { txt: "English", lang: "en", fn: function () { idioma("en"); } }] });
    else if (hisp && L === "en") avisa({ id: "idioma-lugar", titulo: "¿Prefieres verlo en español?", texto: "Parece que estás en " + pais("es-MX") + ". Es el mismo sitio, con todo en tu idioma.", lang: "es-MX", cerrar: "Cerrar aviso", si: function () { return L === "en" && !mem.lang; }, botones: [{ txt: "Ver en español", fn: function () { idioma("es"); } }, { txt: "Stay in English", lang: "en", fn: function () { idioma("en", true); } }] });
  }, 1600);
  if (!enCarta) {
    var aqui = !!$("#calc"), nuevo = true; try { nuevo = !sessionStorage.vuelve; sessionStorage.vuelve = 1; } catch (e) {}
    if (mem.est && nuevo && !/[?&]p=/.test(location.search)) setTimeout(function () {
      avisa({ id: "estimado", dias: 1, titulo: t("Your estimate is still here", "Tu estimado sigue aquí"), texto: t("You had reached ", "Ibas en ") + mem.est.n.replace(/ (to|a) /, t(" to ", " a ")) + t(". It’s saved only on this device.", ". Está guardado solo en este dispositivo."), botones: [{ txt: t("Pick it up", "Retomarlo"), href: aqui ? "#estimate" : raiz + "costs/?" + mem.est.u + "#estimate" }] });
    }, 2600);
    var llego = Date.now(), invita = function () {
      if (Date.now() - llego < 25000 || scrollY + innerHeight < d.body.scrollHeight * .5) return; removeEventListener("scroll", invita);
      var h = horario(), fin = $("#start");
      avisa({ id: "llamada", dias: 7, si: function () { return !fin || $("#start").getBoundingClientRect().top > innerHeight; }, titulo: h.ahora ? t("It’s phone hours right now", "Ahora es horario de atención") : t("Would talking it through help?", "¿Te ayudaría platicarlo?"), texto: t("The first call is free. Phone hours are ", "La primera llamada es gratis. Contestan de ") + h.txt + ".", botones: h.ahora ? [{ txt: t("Call", "Llamar"), href: "tel:+17867893080" }, { txt: t("Book for later", "Agendar"), href: "https://miraclesurrogacy.com/schedule/" }] : [{ txt: t("Book a free call", "Agenda una llamada"), href: "https://miraclesurrogacy.com/schedule/" }] });
    };
    addEventListener("scroll", invita, { passive: true });
  }
})();
