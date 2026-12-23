/* Pedido, selectores y textos. Funciona completo aunque el 3D no cargue. */
var ESTADO = { pizza: "pepperoni", orilla: false, sarten: false, antojo: "crujipapas", sabor: "", lado: "Crujipapas", pizzaCaja: null };
function precioPizza(id, orilla, sarten, D) { D = D || { PIZZAS: PIZZAS, EXTRAS: EXTRAS }; return D.PIZZAS.filter(function (p) { return p.id === id; })[0].p + (orilla ? D.EXTRAS.orilla.p : 0) + (sarten ? D.EXTRAS.sarten.p : 0); }
/* renglones: [{k, t:"pizza"|"combo"|"antojo", id, n, d, p, c}]. El helado va 2 por $30 aunque cambie el sabor. */
function cuenta(ren, ANT) {
  var tot = 0, hel = 0, h = ANT.filter(function (a) { return a.par; })[0];
  ren.forEach(function (r) { if (r.t === "antojo" && r.id === h.id) hel += r.c; else tot += r.p * r.c; });
  var pares = Math.floor(hel / 2); return { total: tot + pares * h.par + (hel % 2) * h.p, ahorro: pares * (2 * h.p - h.par), piezas: ren.reduce(function (s, r) { return s + r.c; }, 0) };
}
function ticket(ren, ANT, nombre, nota) {
  var q = cuenta(ren, ANT), L = ["*Pedido para recoger · Pepper's Pizza*"]; if (nombre) L.push("A nombre de: " + nombre); L.push("");
  ren.forEach(function (r) { L.push(r.c + " x " + r.n + (r.d ? " (" + r.d + ")" : "") + " · $" + r.p * r.c); });
  if (q.ahorro) L.push("Helado 2 por $30 · -$" + q.ahorro); if (nota) L.push("", "Nota: " + nota); L.push("", "*Total: $" + q.total + "*"); return L.join("\n");
}
/* Solo promociones que ya existen: el combo y el helado 2 por $30. Devuelve null o {q, mas, lado}. */
function trato(ren, D) {
  D = D || { PIZZAS: PIZZAS, ANTOJOS: ANTOJOS, COMBO: COMBO }; var de = function (L, id) { return L.filter(function (x) { return x.id === id; })[0]; }, hay = function (f) { return ren.filter(f)[0]; };
  var pep = hay(function (r) { return r.t === "pizza" && r.id === "pepperoni" && !r.o && !r.s; }), la = hay(function (r) { return r.t === "antojo" && (r.id === "crujipapas" || r.id === "donuts"); }), h = de(D.ANTOJOS, "helado");
  if (pep) { var lado = la && la.id === "donuts" ? "Mini donuts" : "Crujipapas"; return { q: "combo", lado: lado, con: !!la, mas: D.COMBO.p - pep.p - (la ? la.p : 0) }; }
  var n = ren.reduce(function (s, r) { return s + (r.t === "antojo" && r.id === "helado" ? r.c : 0); }, 0); if (n % 2) return { q: "helado", mas: h.par - h.p };
  return null;
}
function minutosEn(zona, f) { var p = new Intl.DateTimeFormat("en-GB", { timeZone: zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(f || new Date()), g = function (t) { return +p.filter(function (x) { return x.type === t; })[0].value; }; return g("hour") * 60 + g("minute"); }
if (typeof module !== "undefined") module.exports = { precioPizza: precioPizza, cuenta: cuenta, ticket: ticket, trato: trato, minutosEn: minutosEn };

if (typeof document !== "undefined") (function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var LL = "peppers-pedido", ren = []; try { ren = JSON.parse(localStorage.getItem(LL)) || []; } catch (e) { ren = []; }
  /* si cambió un precio o ya no existe un producto, manda data.js */
  ren = ren.filter(function (r) { if (r.t === "combo") { r.p = COMBO.p; return true; } var o = (r.t === "pizza" ? PIZZAS : ANTOJOS).filter(function (x) { return x.id === r.id; })[0]; if (!o) return false; r.p = r.t === "pizza" ? precioPizza(r.id, r.o, r.s) : o.p; return r.c > 0; });
  var avisa = function () { dispatchEvent(new Event("estado")); }, vivo = $("#vivo"), tV;
  var foto = function (id) { return "img/m/" + id + ".webp"; }, viP = $("p", vivo), viI = $("img", vivo), calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function di(t, id) { viP.textContent = t; viI.hidden = !id; if (id) viI.src = foto(id); vivo.classList.add("ver"); clearTimeout(tV); tV = setTimeout(function () { vivo.classList.remove("ver"); }, 3200); }
  function ico(n) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); s.setAttribute("class", "i"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#i-" + n); s.append(u); return s; }
  /* la miniatura brinca del producto al botón de pedido */
  function vuela(id, de) {
    var fin = $("#hoja").open ? $("#ca-ver") : $("#pedir"), llega = function () { if (fin.id !== "pedir") return; fin.classList.remove("salto"); void fin.offsetWidth; fin.classList.add("salto"); };
    if (calma || !de || !de.animate) return; var a = de.getBoundingClientRect(), i = el("img", "vuela"); i.alt = ""; i.src = foto(id); (de.closest("dialog") || document.body).append(i); var b = fin.getBoundingClientRect(), S = 60, x0 = a.left + a.width / 2 - S, y0 = a.top + a.height / 2 - S, x1 = b.left + b.width / 2 - S, y1 = b.top + b.height / 2 - S;
    i.animate([{ transform: "translate(" + x0 + "px," + y0 + "px) scale(.7)" }, { transform: "translate(" + (x0 * .55 + x1 * .45) + "px," + (Math.min(y0, y1) + Math.abs(y1 - y0) * .22 - 40) + "px) scale(1.15) rotate(-14deg)", offset: .45 }, { transform: "translate(" + x1 + "px," + y1 + "px) scale(.18) rotate(20deg)" }], { duration: 620, easing: "cubic-bezier(.4,.1,.5,1)" }); setTimeout(function () { i.remove(); llega(); }, 620); dispatchEvent(new CustomEvent("suena", { detail: "agrega" }));
  }
  var nuevo = null;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

  /* ---- agregar ---- */
  function suma(r, de) { r.k = [r.t, r.id, r.d].join("|"); var y = ren.filter(function (x) { return x.k === r.k; })[0]; if (y) y.c++; else { r.c = 1; ren.push(r); } if (r.t === "pizza") ESTADO.pizzaCaja = r.id; if (r.t === "combo") ESTADO.pizzaCaja = "pepperoni"; var enNota = de && de.closest("#pedido"); nuevo = r.k; pinta(); nuevo = null; if (!enNota) { vuela(r.id, de); if (!$("#hoja").open) di(r.n + " en tu pedido", r.id); else $("#ca-tot").setAttribute("aria-live", "polite"); } }
  function sumaPizza(id, o, s, de) { var p = PIZZAS.filter(function (x) { return x.id === id; })[0], d = [o ? "orilla de queso" : "", s ? "de sartén" : ""].filter(Boolean).join(", "); suma({ t: "pizza", id: id, n: "Pizza " + p.n.replace(/ Pizza$/, ""), d: d, o: !!o, s: !!s, p: precioPizza(id, o, s) }, de); }
  function sumaAntojo(id, op, de) { var a = ANTOJOS.filter(function (x) { return x.id === id; })[0]; suma({ t: "antojo", id: id, n: a.n, d: op || (a.op ? a.op[0] : ""), p: a.p }, de); }
  function sumaCombo(lado, de) { suma({ t: "combo", id: "combo", n: "Combo de pepperoni", d: lado + " y refresco grande", p: COMBO.p }, de); }

  function pinta() {
    try { localStorage.setItem(LL, JSON.stringify(ren)); } catch (e) { /* sin almacenamiento */ }
    var q = cuenta(ren, ANTOJOS), ul = $("#renglones"); ul.textContent = "";
    ren.forEach(function (r) {
      var li = el("li", r.k === nuevo ? "nuevo" : ""), t = el("div", "que"), im = el("img"); im.src = foto(r.id); im.alt = ""; t.append(el("b", "", r.n)); if (r.d) t.append(el("small", "", r.d));
      var c = el("div", "cant"), me = el("button"), n = el("span", "", r.c), ma = el("button"); me.append(ico("menos")); ma.append(ico("mas")); me.type = ma.type = "button"; me.setAttribute("aria-label", "Quitar uno: " + r.n); ma.setAttribute("aria-label", "Agregar uno: " + r.n);
      me.onclick = function () { r.c--; if (!r.c) ren.splice(ren.indexOf(r), 1); pinta(); var b = $("#renglones button") || $("#pedido h2"); if (b && !document.contains(me)) b.focus({ preventScroll: true }); }; ma.onclick = function () { r.c++; pinta(); };
      c.append(me, n, ma); var la = el("div", "lado"); la.append(el("span", "precio", "$" + r.p * r.c), c); li.append(im, t, la); ul.append(li);
    });
    $("#ahorro").hidden = !q.ahorro; $("#ahorro").textContent = "Helado 2 por $30: ahorras $" + q.ahorro;
    $("#total").textContent = "$" + q.total; $("#vacio").hidden = !!ren.length; $("#lleno").hidden = !ren.length;
    $("#cuenta").textContent = "$" + q.total; $("#cuenta").hidden = !q.piezas; document.body.classList.toggle("lleva", !!q.piezas); $("#pedir").setAttribute("aria-label", q.piezas ? "Ver mi pedido, $" + q.total : "Pedir");
    var pie = $(".ca-pie"); if (pie) { pie.hidden = !q.piezas; $("#ca-tot").textContent = "$" + q.total; } ofertas(); vans();
  }

  /* ---- promociones y antojos en la nota ---- */
  function ofertas() {
    var t = trato(ren), b = $("#tr-b"); $("#trato").hidden = !t;
    if (t && t.q === "combo") { $("#tr-t").textContent = "Por $" + t.mas + " más llévate el combo: " + (t.con ? "agrega refresco grande" : "crujipapas y refresco grande") + "."; b.textContent = "Cambiar a combo"; b.onclick = function () { var quita = function (f) { var r = ren.filter(f)[0]; if (r && !--r.c) ren.splice(ren.indexOf(r), 1); }; quita(function (r) { return r.t === "pizza" && r.id === "pepperoni" && !r.o && !r.s; }); if (t.con) quita(function (r) { return r.t === "antojo" && r.id === (t.lado === "Mini donuts" ? "donuts" : "crujipapas"); }); sumaCombo(t.lado, b); $("#pedido h2").focus({ preventScroll: true }); }; }
    if (t && t.q === "helado") { $("#tr-t").textContent = "Otro helado por $" + t.mas + " más: son 2 por $30."; b.textContent = "Agregar otro helado"; b.onclick = function () { var r = ren.filter(function (x) { return x.id === "helado"; }).pop(); r.c++; pinta(); $("#pedido h2").focus({ preventScroll: true }); }; }
    var m = $("#mas-r"); m.textContent = ""; ANTOJOS.filter(function (a) { return !ren.some(function (r) { return r.id === a.id; }); }).forEach(function (a) { var x = mini(a, function () { sumaAntojo(a.id, null, x); }); x.append(el("span", "", "$" + a.p), ico("mas")); x.setAttribute("aria-label", "Agregar " + a.n + ", $" + a.p); m.append(x); }); $("#antojate").hidden = !m.children.length;
  }
  function mini(x, f) { var b = el("button", "mini"), i = el("img"); b.type = "button"; b.dataset.id = x.id; i.src = foto(x.id); i.alt = ""; i.width = i.height = 62; i.loading = "lazy"; b.append(i, x.n); b.onclick = f; return b; }
  function llenaRiel(s, L, f) { L.forEach(function (x) { $(s).append(mini(x, function () { f(x.id); })); }); }
  function marca(s, id) { var r = $(s); $$(".mini", r).forEach(function (b) { var si = b.dataset.id === id; b.setAttribute("aria-pressed", si); if (si) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; }); }
  /* cuántos van ya de lo que se está viendo */
  function vans() { var n = function (f) { return ren.filter(f).reduce(function (s, r) { return s + r.c; }, 0); }, p = function (s, c) { var e = $(s + " .van"); e.hidden = !c; e.textContent = c; }; p("#pz-add", n(function (r) { return r.t === "pizza" && r.id === ESTADO.pizza && !r.o && !r.s; })); p("#ar-add", n(function (r) { return r.t === "pizza" && r.id === ESTADO.pizza && !!r.o === ESTADO.orilla && !!r.s === ESTADO.sarten; })); p("#co-add", n(function (r) { return r.t === "combo" && r.d.indexOf(ESTADO.lado) === 0; })); p("#an-add", n(function (r) { return r.t === "antojo" && r.id === ESTADO.antojo && r.d === (ESTADO.sabor || ""); })); }

  /* ---- selector de pizzas ---- */
  function pon(id, txt) { var e = $(id); e.textContent = txt; }
  function pizza(id) {
    ESTADO.pizza = id; var i = PIZZAS.findIndex(function (p) { return p.id === id; }), p = PIZZAS[i];
    pon("#pz-n", p.n); pon("#pz-p", "$" + p.p); pon("#pz-d", p.d); marca("#pz-r", id); armador(); avisa();
  }
  function armador() {
    pon("#ar-n", $("#pz-n").textContent); pon("#ar-t", "$" + precioPizza(ESTADO.pizza, ESTADO.orilla, ESTADO.sarten));
    $("#ar-o").setAttribute("aria-pressed", ESTADO.orilla); $("#ar-s").setAttribute("aria-pressed", ESTADO.sarten); vans();
  }
  function antojo(id) {
    ESTADO.antojo = id; var i = ANTOJOS.findIndex(function (a) { return a.id === id; }), a = ANTOJOS[i]; ESTADO.sabor = a.op ? a.op[0] : "";
    pon("#an-n", a.n); pon("#an-p", "$" + a.p); pon("#an-d", a.par ? "Llévate 2 por $" + a.par : a.op ? "" : a.d); marca("#an-r", id);
    var f = $("#an-op"); f.textContent = ""; (a.op || []).forEach(function (o) { var b = el("button", "sab"), c = el("i"); c.style.setProperty("--c", TONOS[o]); b.append(c, o); b.type = "button"; b.setAttribute("aria-pressed", o === ESTADO.sabor); b.onclick = function () { ESTADO.sabor = o; $$("button", f).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); vans(); avisa(); }; f.append(b); }); f.hidden = !a.op; vans(); avisa();
  }
  function mueve(que, n) { var L = que === "pizza" ? PIZZAS : ANTOJOS, i = L.findIndex(function (x) { return x.id === ESTADO[que]; }); (que === "pizza" ? pizza : antojo)(L[(i + n + L.length) % L.length].id); }
  addEventListener("desliza", function (e) { mueve(e.detail.que, e.detail.n); });
  $$("[data-mueve]").forEach(function (b) { b.onclick = function () { mueve(b.dataset.mueve, +b.dataset.n); }; });
  $("#ar-o").onclick = function () { ESTADO.orilla = !ESTADO.orilla; armador(); avisa(); }; $("#ar-s").onclick = function () { ESTADO.sarten = !ESTADO.sarten; armador(); avisa(); };
  $("#pz-add").onclick = function () { sumaPizza(ESTADO.pizza, false, false, this); }; $("#ar-add").onclick = function () { sumaPizza(ESTADO.pizza, ESTADO.orilla, ESTADO.sarten, this); }; $("#an-add").onclick = function () { sumaAntojo(ESTADO.antojo, ESTADO.sabor, this); };
  $$("#co-op button").forEach(function (b) { b.onclick = function () { ESTADO.lado = b.dataset.lado; $$("#co-op button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); vans(); avisa(); }; }); $("#co-add").onclick = function () { sumaCombo(ESTADO.lado, this); };

  /* ---- saltos directos ---- */
  function ve(id) { if (id === "pedido") vivo.classList.remove("ver"); var e = document.getElementById(id); scrollTo({ top: e.getBoundingClientRect().top + scrollY + (id === "pedido" ? 2 : 0), behavior: "instant" }); var h = $("h2,h3", e); if (h) h.focus({ preventScroll: true }); }
  $$("[data-ve]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); cierra(); ve(b.dataset.ve); }; });

  /* ---- carta en hoja ---- */
  var hoja = $("#hoja"), carta = $("#carta"); hoja.append(carta);
  $$("[data-pide]", carta).forEach(function (li) { var a = li.dataset.pide.split(":"), b = el("button", "mas", "Agregar"); b.type = "button"; b.setAttribute("aria-label", "Agregar " + $("b", li).textContent); var s = null; if (a[0] === "antojo") { var o = ANTOJOS.filter(function (x) { return x.id === a[1]; })[0]; if (o.op) { s = el("select"); s.setAttribute("aria-label", "Sabor o salsa de " + o.n); o.op.forEach(function (x) { s.append(new Option(x)); }); } } if (a[0] === "combo") { s = el("select"); s.setAttribute("aria-label", "Acompañamiento del combo"); COMBO.op.forEach(function (x) { s.append(new Option(x)); }); }
    b.onclick = function () { var im = $("img", li); if (a[0] === "pizza") sumaPizza(a[1], $("#ca-o").checked, $("#ca-s").checked, im); else if (a[0] === "combo") sumaCombo(s.value, im); else sumaAntojo(a[1], s && s.value, im); b.textContent = "Agregado"; b.classList.add("ya"); clearTimeout(b.t); b.t = setTimeout(function () { b.textContent = "Agregar"; b.classList.remove("ya"); }, 1100); }; if (s) li.append(s); li.append(b); });
  function abre(d) { d.showModal(); var h = $("#ca-h", d); if (h) h.focus({ preventScroll: true }); document.body.classList.add("con-hoja"); } function cierra() { $$("dialog[open]").forEach(function (d) { d.close(); }); }
  $$("dialog").forEach(function (d) { d.addEventListener("close", function () { document.body.classList.remove("con-hoja"); }); d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); });
  $$("[data-menu]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); abre(hoja); hoja.scrollTop = 0; }; }); $$("[data-cierra]").forEach(function (b) { b.onclick = cierra; });
  $("#ca-ver").onclick = $("#vi-ver").onclick = function () { cierra(); ve("pedido"); };
  var pest = $$(".ca-top nav a"), tits = pest.map(function (a) { return $(a.getAttribute("href")); }); pest.forEach(function (a, i) { a.onclick = function (e) { e.preventDefault(); tits[i].scrollIntoView(); }; });
  hoja.addEventListener("scroll", function () { var k = 0; tits.forEach(function (t, i) { if (t.getBoundingClientRect().top < 190) k = i; }); if (hoja.scrollTop + hoja.clientHeight > hoja.scrollHeight - 4) k = tits.length - 1; pest.forEach(function (a, i) { a.classList.toggle("va", i === k); }); }, { passive: true }); pest[0].classList.add("va");
  $("#pedir").onclick = function () { if (ren.length) ve("pedido"); else { abre(hoja); hoja.scrollTop = 0; } };

  /* ---- el corte ---- */
  var tk = $("#ticket"), ocupado = false;
  $("#lleno").onsubmit = function (e) {
    e.preventDefault(); if (ocupado) return; ocupado = true; var txt = ticket(ren, ANTOJOS, $("#nombre").value.trim(), $("#nota").value.trim()); $("#tk-txt").textContent = txt.replace(/\*/g, "");
    var wa = $("#tk-wa"); if (NEGOCIO.whatsapp) { wa.href = "https://wa.me/" + NEGOCIO.whatsapp + "?text=" + encodeURIComponent(txt); wa.hidden = false; $("#tk-falta").hidden = true; }
    var sin = !document.body.classList.contains("con3d") || matchMedia("(prefers-reduced-motion: reduce)").matches; if (window.Escena) window.Escena.corte(); if (document.activeElement) document.activeElement.blur(); document.body.classList.add("cortando");
    setTimeout(function () { ocupado = false; document.body.classList.remove("cortando"); abre(tk); }, sin ? 0 : 1700);
  };
  tk.addEventListener("close", function () { if (window.Escena) window.Escena.une(); });
  $("#tk-copia").onclick = function () { var t = $("#tk-txt").textContent, b = this, ok = function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar pedido"; }, 1800); }, no = function () { var s = getSelection(), r = document.createRange(); r.selectNodeContents($("#tk-txt")); s.removeAllRanges(); s.addRange(r); b.textContent = "Selecciona y copia"; }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, no); else no(); };
  $("#tk-nuevo").onclick = function () { ren = []; ESTADO.pizzaCaja = null; $("#nombre").value = $("#nota").value = ""; pinta(); cierra(); };

  /* ---- abierto / cerrado ---- */
  function reloj() { var m = minutosEn(NEGOCIO.zona), a = window.ABIERTO = m >= NEGOCIO.abre && m < NEGOCIO.cierra, f = NEGOCIO.cierra - m; document.body.classList.toggle("abierto", a); $$("[data-abierto]").forEach(function (e) { e.textContent = a ? (f <= 45 ? "Abierto, cierra en " + f + " min" : "Abierto ahora") : "Cerrado, abre a las 11:00 a. m."; }); } reloj(); setInterval(reloj, 30000);

  /* ---- sonido, apagado al entrar ---- */
  var ac = null, son = false, bs = $("#sonido"), sis = null;
  function ruido(s) { var b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; var n = ac.createBufferSource(); n.buffer = b; return n; }
  function golpe(tipo, f0, f1, dur, vol) { var g = ac.createGain(), t = ac.currentTime, o; if (tipo === "ruido") { o = ruido(dur); var f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(f); f.connect(g); } else { o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(g); } g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(ac.destination); o.start(); o.stop(t + dur); }
  bs.onclick = function () { son = !son; bs.setAttribute("aria-pressed", son); $("use", bs).setAttribute("href", son ? "#i-son" : "#i-mudo"); bs.querySelector("span").textContent = son ? "Sonido activado" : "Sonido apagado"; if (son) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (!sis) { sis = ruido(2); sis.loop = true; var f = ac.createBiquadFilter(), g = ac.createGain(); f.type = "highpass"; f.frequency.value = 4200; g.gain.value = .014; sis.connect(f); f.connect(g); g.connect(ac.destination); sis.start(); } } else if (ac) ac.suspend(); };
  addEventListener("suena", function (e) { if (e.detail === "corte" && navigator.vibrate) try { navigator.vibrate([18, 40, 60]); } catch (x) { /* sin vibración */ } if (!son) return; ({ agrega: function () { golpe("triangle", 420, 880, .12, .16); }, hebra: function () { golpe("sine", 900 + Math.random() * 500, 180, .09, .06); }, corte: function () { golpe("triangle", 1400, 70, .28, .25); golpe("ruido", 2600, 300, .2, .12); }, sarten: function () { golpe("sine", 130, 42, .5, .5); golpe("ruido", 900, 200, .25, .2); }, horno: function () { golpe("ruido", 200, 900, .8, .15); } }[e.detail] || function () { })(); });

  /* color de la barra: qué escena está a la vista */
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) document.body.dataset.en = e.target.id; }); }, { rootMargin: "-50% 0px -50% 0px" }); $$("[data-escena]").forEach(function (s) { io.observe(s); }); }
  if (ren.length) { var u = ren.filter(function (r) { return r.t !== "antojo"; }).pop(); if (u) ESTADO.pizzaCaja = u.t === "combo" ? "pepperoni" : u.id; }
  window.ESTADO = ESTADO; llenaRiel("#pz-r", PIZZAS, pizza); llenaRiel("#an-r", ANTOJOS, antojo); pizza("pepperoni"); antojo("crujipapas"); pinta();
})();
