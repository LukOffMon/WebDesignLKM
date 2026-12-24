/* MIRACLE Surrogacy: menú, punto de partida, calculadora, regreso a casa, buscador y correo. Sin dependencias. */
(function () {
  "use strict";
  var d = document, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var es = d.documentElement.lang.slice(0, 2) === "es", t = function (en, sp) { return es ? sp : en; };
  var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var range = function (a, b) { return a === b ? usd(a) : usd(a) + t(" to ", " a ") + usd(b); };

  /* Menú */
  var menu = $(".menu"), nav = $(".nav");
  if (menu) {
    var toggle = function (open) { nav.classList.toggle("is-open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? t("Close", "Cerrar") : t("Menu", "Menú"); };
    menu.addEventListener("click", function () { toggle(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) toggle(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { toggle(false); menu.focus(); } });
  }

  /* Punto de partida (pestañas) */
  $$("[role=tablist]").forEach(function (list) {
    var tabs = $$("[role=tab]", list);
    var pick = function (tab, focus) {
      tabs.forEach(function (x) { var on = x === tab; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { pick(tab); });
      tab.addEventListener("keydown", function (e) {
        var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], n = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : k ? (i + k + tabs.length) % tabs.length : null;
        if (n !== null) { e.preventDefault(); pick(tabs[n], true); }
      });
    });
    pick(tabs[0]);
  });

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

  var calc = $("#calc");
  if (calc) {
    var q = new URLSearchParams(location.search);
    if (q.get("p")) { var r = $('[name=program][value="' + q.get("p").replace(/[^a-z]/g, "") + '"]', calc); if (r) r.checked = true; }
    if (q.get("hiv")) calc.elements.hiv.checked = true;
    if (q.get("amparo")) calc.elements.amparo.checked = true;
    var draw = function () {
      var e = calc.elements, o = { program: e.program.value, transfers: +e.transfers.value };
      ["hiv", "pgt", "glue", "twins", "amparo", "shipping"].forEach(function (k) { o[k] = e[k].checked; });
      $("#o-pgt").hidden = $("#o-glue").hidden = o.program === "embryos"; $("#o-shipping").hidden = o.program !== "embryos";
      var g = o.program === "guaranteed"; $("#calc-options").hidden = g;
      var box = $("#calc-stages"), tot = $("#calc-total"), note = $("#calc-note");
      box.textContent = "";
      if (g) {
        $("#calc-bar").textContent = tot.textContent = range(P.guaranteed + P.donor[0], P.guaranteed + P.donor[1]);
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
      $("#calc-bar").textContent = tot.textContent = range(x.lo, x.hi);
      note.textContent = t("Set aside " + usd(x.escrow) + " more as a refundable medical escrow. It covers medical costs outside the program, such as a C-section (about $2,500).", "Aparta " + usd(x.escrow) + " más como fondo médico reembolsable. Cubre gastos médicos fuera del programa, como una cesárea (unos $2,500).");
      var m = $("#calc-send"), lines = x.stages.map(function (s) { return "- " + s.name + ": " + range(s.lo, s.hi); }).join("\n");
      m.href = "mailto:info@miraclesurrogacy.com?subject=" + encodeURIComponent(t("My cost estimate", "Mi estimado de costos")) + "&body=" + encodeURIComponent(t("Hello, I built this estimate on your website and would like to review it with you.", "Hola, armé este estimado en su sitio y quiero revisarlo con ustedes.") + "\n\n" + t("Program: ", "Programa: ") + $("[name=program]:checked", calc).dataset.name + "\n" + lines + "\n" + t("Estimated total: ", "Total estimado: ") + range(x.lo, x.hi) + " USD\n" + t("Refundable escrow: ", "Fondo reembolsable: ") + usd(x.escrow) + " USD\n");
    };
    calc.addEventListener("change", draw); calc.addEventListener("submit", function (e) { e.preventDefault(); }); draw();
  }

  /* Regreso a casa */
  var way = $("#way");
  if (way) {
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
    find.addEventListener("input", function () {
      var w = flat(find.value).split(/\s+/).filter(Boolean), n = 0;
      all.forEach(function (x, i) { var ok = w.every(function (k) { return text[i].indexOf(k) > -1; }); x.hidden = !ok; if (ok) n++; });
      $$(".faq__group").forEach(function (g) { g.hidden = !$("details:not([hidden])", g); });
      $("#find-n").textContent = !w.length ? "" : n ? (n === 1 ? t("1 answer", "1 respuesta") : n + t(" answers", " respuestas")) : t("No answers match. Try one word, or ask MIRACLE by email.", "Ninguna respuesta coincide. Prueba con una palabra o pregúntale a MIRACLE por correo.");
    });
  }
  var openHash = function () { var x = location.hash.length > 1 && d.getElementById(location.hash.slice(1)); if (x && x.tagName === "DETAILS") { x.open = true; x.scrollIntoView(); } };
  addEventListener("hashchange", openHash); openHash();

  /* Correo armado */
  var form = $("#write");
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
})();
