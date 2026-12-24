/* Lonchería Doña Chayo · motor de las dos páginas: casa (domicilio y recoger) y aqui (pedir desde la mesa). */
(function () {
  "use strict";
  var N = window.NEGOCIO, CARTA = window.CARTA, AQUI = document.documentElement.dataset.modo === "aqui";
  var RAIZ = AQUI ? "../" : "", KEY = "chayo.v1", HORAS_MESA = 6;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var ITEMS = {}; CARTA.forEach(function (c) { c.items.forEach(function (i) { ITEMS[i.id] = i; }); });
  var hoja = $("#hoja"), barra = $("#barra"), puerta = $("#puerta");

  /* ---------- Estado ---------- */
  var S = { ped: [], datos: {}, ses: null, pend: null, ultimo: null };
  try { var g = JSON.parse(localStorage.getItem(KEY)); if (g && Array.isArray(g.ped)) S = Object.assign(S, g); } catch (e) {}
  S.ped = S.ped.filter(valida);
  if (S.ses && Date.now() - (S.ses.mov || S.ses.t) > HORAS_MESA * 36e5) { S.ses = null; if (S.pend && S.pend.tipo !== "casa") S.pend = null; }
  function guarda() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  var params = new URLSearchParams(location.search), geo = null, sugVisto = false;
  var ORIGEN = { mesa: "QR de la mesa", mostrador: "QR del mostrador", bolsa: "QR de la bolsa", redes: "redes sociales" }[params.get("o")] || "";
  var claveOK = norm(params.get("c")) === N.clave;
  var mesaQR = (params.get("m") || "").replace(/[^\w ]/g, "").slice(0, 6);

  /* ---------- Utilidades ---------- */
  function norm(t) { return String(t || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function pesos(n) { return "$" + Math.round(n).toLocaleString("es-MX"); }
  function hora(t) { return new Date(t).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" }); }
  function limpia(t, n) { return String(t || "").replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim().slice(0, n || 120); }
  function folio() { var a = "ACDEFHJKLMNPRTUVWXY34679", s = ""; for (var i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function wa(t) { return "https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(t); }
  function metros(m) { return m < 950 ? Math.max(1, Math.round(m)) + " m" : (m / 1000).toFixed(m < 9950 ? 1 : 0) + " km"; }
  function plural(n, u, v) { return n + " " + (n === 1 ? u : v); }
  function valida(l) {
    var i = l && ITEMS[l.i]; if (!i) return false;
    l.v = i.v && i.v[l.v] ? +l.v : 0; l.q = Math.min(50, Math.max(1, Math.round(+l.q) || 1));
    l.o = i.op && Array.isArray(l.o) ? l.o.filter(function (x) { return i.op.de[x]; }).slice(0, i.op.max) : [];
    l.x = limpia(l.x, 90); l.w = limpia(l.w, 24); l.s = +l.s === 1 || +l.s === 2 ? +l.s : 0; return true;
  }
  function precio(l) { var i = ITEMS[l.i]; return i.v ? i.v[l.v][1] : i.p; }
  function nombre(l) { var i = ITEMS[l.i]; return i.n + (i.v ? " (" + i.v[l.v][0].toLowerCase() + ")" : ""); }
  function eleccion(l) { var i = ITEMS[l.i]; return i.op && l.o.length ? l.o.map(function (x) { return i.op.de[x]; }).join(", ") : ""; }
  var NOHAY = ["no me pongan nada", "pónganme otro que tengan", "avísenme antes"];
  /* seguro: lo que sí o sí se cobra · todo: si además hay lo que se preguntó · sinPrecio: cosas sin precio en el menú */
  function total(ls) {
    var t = { seguro: 0, todo: 0, sinPrecio: 0, n: 0, preg: 0 };
    ls.forEach(function (l) {
      if (l.ok === false) return;
      var p = precio(l); t.n += l.q;
      if (ITEMS[l.i].pregunta && l.ok !== true) t.preg += l.q; else if (p != null) t.seguro += p * l.q;
      if (p == null) t.sinPrecio += l.q; else t.todo += p * l.q;
    });
    return t;
  }
  function deRondas() { return S.ses ? S.ses.rondas.reduce(function (a, r) { return a.concat(r.l); }, []) : []; }
  var COL = { torta: 0, enchiladas: 1, flautas: 2, taco: 3, hamburguesa: 2, papas: 3, ensalada: 1, chilaquiles: 1, guisados: 3, hotdog: 0, sincronizada: 2, filete: 0, dorados: 2 };
  function plato(l) { var im = ITEMS[l.i || l].img; return '<svg class="plato l' + (COL[im] || 0) + '" viewBox="0 0 120 120" aria-hidden="true"><use href="#p-' + im + '"/></svg>'; }
  function mantel(ls) {
    var h = "", n = 0; ls.forEach(function (l) { for (var k = 0; k < l.q && n < 14; k++, n++) h += plato(l); });
    return h ? '<div class="mantel hule' + (n > 8 ? " mu" : "") + '" aria-hidden="true">' + h + "</div>" : "";
  }
  var tt, tostada = $("#toast"); function toast(t) { var e = tostada; (hoja.open ? hoja : document.body).appendChild(e); e.textContent = t; e.classList.add("si"); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove("si"); }, 2200); }

  /* ---------- Ubicación ---------- */
  function distancia(a, b) { var r = Math.PI / 180, x = Math.pow(Math.sin((N.lat - a) * r / 2), 2) + Math.cos(a * r) * Math.cos(N.lat * r) * Math.pow(Math.sin((N.lng - b) * r / 2), 2); return 12742000 * Math.asin(Math.sqrt(x)); }
  /* Se queda con la mejor lectura de hasta 9 s: adentro de un local la primera casi siempre es mala. */
  function ubica(rapido) {
    return new Promise(function (ok, no) {
      if (!navigator.geolocation) return no({ code: 2 });
      var mejor = null, id, fin = function (err) { clearTimeout(t); navigator.geolocation.clearWatch(id); if (mejor) { geo = mejor; ok(mejor); } else no(err || { code: 3 }); };
      var t = setTimeout(fin, rapido ? 5000 : 9000);
      id = navigator.geolocation.watchPosition(function (p) {
        var c = p.coords, x = { lat: c.latitude, lng: c.longitude, acc: Math.round(c.accuracy), d: distancia(c.latitude, c.longitude), t: Date.now() };
        if (!mejor || x.acc <= mejor.acc) mejor = x;
        if (mejor.acc <= 35) fin();
      }, function (e) { if (e.code === 1 || !mejor) fin(e); }, { enableHighAccuracy: true, maximumAge: 20000, timeout: 20000 });
    });
  }
  /* aqui · lejos · dudoso (el celular no está seguro) */
  function lugar(g) { if (g.d - Math.min(g.acc, 60) <= N.radio && g.acc <= 150) return "aqui"; return g.d - g.acc > N.radio ? "lejos" : "dudoso"; }

  /* ---------- Pedido ---------- */
  function agrega(l, callado) {
    l = Object.assign({ v: 0, q: 1, o: [], x: "", s: 0, w: "" }, l); if (!valida(l)) return;
    var ig = S.ped.filter(function (m) { return m.i === l.i && m.v === l.v && m.x === l.x && m.w === l.w && String(m.o) === String(l.o); })[0];
    if (ig) ig.q = Math.min(50, ig.q + l.q); else S.ped.push(l);
    if (!callado) { toast(ITEMS[l.i].pregunta ? "Preguntamos si tienen " + ITEMS[l.i].n : "Agregado: " + nombre(l)); if (navigator.vibrate) navigator.vibrate(12); }
    pinta();
  }
  function toca(id, v) { var i = ITEMS[id]; if (i.op) abre("opciones", { i: id, v: v }); else agrega({ i: id, v: v }); }

  function pinta() {
    guarda();
    var c = {}; S.ped.forEach(function (l) { var k = l.i + "|" + l.v; c[k] = (c[k] || 0) + l.q; });
    document.querySelectorAll("#menu .pr").forEach(function (b) { var n = c[b.dataset.i + "|" + b.dataset.v]; if (n) b.dataset.n = n; else b.removeAttribute("data-n"); });
    var t = total(S.ped), h = "", r = AQUI && S.ses && S.ses.rondas.length;
    if (r) { var tr = total(deRondas()); h += '<button data-a="cuenta"><span><small>Mi cuenta</small>' + plural(S.ses.rondas.length, "ronda", "rondas") + "</span><b>" + pesos(tr.todo) + "</b></button>"; }
    if (t.n) h += '<button class="cta2" data-a="pedido">' + (r ? "" : '<span class="pila">' + S.ped.slice(-3).map(plato).join("") + "</span>") + "<span>" + (AQUI ? "Mandar" : "Ver pedido") + "<small>" + plural(t.n, "cosa", "cosas") + "</small></span><b>" + pesos(t.todo) + "</b></button>";
    barra.innerHTML = h; barra.classList.toggle("si", !!h);
    if (AQUI) pintaPuerta();
  }

  /* ---------- Sugerencias al continuar: lo que de verdad falta, con su razón ---------- */
  function sugerencias() {
    var todo = S.ped.concat(AQUI ? deRondas() : []), papel = {}, ids = {}, out = [];
    todo.forEach(function (l) { papel[ITEMS[l.i].c] = (papel[ITEMS[l.i].c] || 0) + l.q; ids[l.i] = 1; });
    S.ped.forEach(function (l, k) { if (/^burger/.test(l.i) && l.v === 0 && !out.length) out.push({ k: k, i: "papas", t: "Tu hamburguesa con papas", d: "Por $30 más" + (l.q > 1 ? " cada una" : "") + "; la orden de papas sola cuesta $50.", b: "Con papas" }); });
    if (!papel.bebida) {
      if (ids.desayuno) out.push({ i: "chocos", t: "Un chocos para el desayuno", d: "De fresa, chocolate o vainilla, $35." });
      out.push(papel.fuerte > 2 ? { i: "agua-fresca", v: 1, t: "Un litro de agua fresca", d: "La del día, $40. Alcanza para compartir." } : { i: "agua-fresca", v: 0, t: "Medio litro de agua fresca", d: "La del día, $30." });
      out.push({ i: "coca", t: "¿Una Coca-Cola, si tienen?", d: "$30. Si no hay, no se cobra.", b: "Preguntar" });
    }
    if (papel.fuerte && !papel.lado && !ids.nuggets && !out.some(function (x) { return x.i === "papas"; })) out.push({ i: "papas", t: "Unas papas al centro", d: "Orden de papas, $50." });
    if (papel.fuerte && !ids.flautas) out.push({ i: "flautas", t: "Flautas para compartir", d: "De los favoritos de la casa, $65." });
    return out.filter(function (x) { return x.k != null || !ids[x.i]; }).slice(0, 3);
  }

  /* ---------- Mensajes de WhatsApp ---------- */
  function renglones(ls) {
    var w = {}, orden = [];
    ls.forEach(function (l) { var q = l.w || ""; if (!w[q]) { w[q] = []; orden.push(q); } w[q].push(l); });
    return orden.map(function (q) {
      return (orden.length > 1 || q ? "👤 *" + (q || S.datos.nombre || "Quien pide") + "*\n" : "") + w[q].map(function (l) {
        var p = precio(l), e = eleccion(l), i = ITEMS[l.i], det = p == null ? "precio por confirmar" : pesos(p * l.q);
        if (i.pregunta) return "❓ *Si tienen* " + i.n + ": " + l.q + " (" + det + ")\n     Si no hay: " + NOHAY[l.s];
        return "• " + l.q + " × " + nombre(l) + ": " + det + (e ? "\n     " + e : "") + (l.x ? "\n     Nota: " + l.x : "");
      }).join("\n");
    }).join("\n\n");
  }
  function lineasTotal(t, eti) {
    var mas = t.sinPrecio ? " + lo que falta de precio" : "";
    return t.preg ? "*" + eti + " si hay todo:* " + pesos(t.todo) + mas + "\n*" + eti + " si no hay lo que pregunté:* " + pesos(t.seguro) + (total(S.ped.filter(function (l) { return !ITEMS[l.i].pregunta; })).sinPrecio ? mas : "") : "*" + eti + ":* " + pesos(t.todo) + mas;
  }
  function testigo() {
    var p = S.ses.prueba;
    return p.tipo === "gps" ? "✅ *Sí estoy aquí:* mi celular marca " + metros(p.d) + " de la lonchería (GPS ±" + p.acc + " m, " + hora(p.t) + ")"
      : "⚠️ *Entré con la clave de la mesa, sin GPS* (" + hora(p.t) + "). Confírmenme a la vista.";
  }
  function quien() { return "*" + S.ses.mesa + "* · " + S.ses.nombre + " · cuenta " + S.ses.folio; }
  function msgRonda() {
    var n = S.ses.rondas.length + 1, a = total(deRondas()), t = total(S.ped);
    return "🟡 *ESTOY EN LA LONCHERÍA*\n" + quien() + "\n" + (n === 1 ? "Primer pedido" : "*Ronda " + n + "*, agrego a mi cuenta") + ", " + hora(Date.now()) + "\n\n" + renglones(S.ped) + "\n\n" + lineasTotal(t, "Esta ronda") +
      (n > 1 ? "\n*Mi cuenta va en:* " + pesos(a.todo + t.todo) + (t.preg || a.preg ? " si hay todo" : "") : "") + "\n\n" + testigo() + "\n🍽️ Es para mi mesa, *no es a domicilio*. Sigo comiendo; luego les pido la cuenta." + (ORIGEN && n === 1 ? "\nLlegué por: " + ORIGEN : "");
  }
  function msgCasa() {
    var d = S.datos, dom = d.tipo !== "recoger", t = total(S.ped);
    var pago = d.pago === "transferencia" ? "Transferencia, ¿me pasan los datos?" : d.pago === "tarjeta" ? "¿Aceptan tarjeta?" : "Efectivo" + (d.cambio ? ", pago con " + pesos(d.cambio) : "");
    return (dom ? "🔵 *PEDIDO A DOMICILIO*" : "🟢 *PEDIDO PARA RECOGER*") + "\n*" + (d.nombre || "") + "*, " + hora(Date.now()) + "\n\n" + renglones(S.ped) + "\n\n" + lineasTotal(t, "Total") + (dom ? "\nMás el envío: ¿cuánto sería?" : "") + "\n\n" +
      (dom ? "🏠 *Entregar en:* " + (d.dir || "") + (d.ref ? "\nReferencias: " + d.ref : "") + (d.ubic ? "\n📍 https://maps.google.com/?q=" + d.ubic.lat.toFixed(6) + "," + d.ubic.lng.toFixed(6) + "\n     A " + metros(d.ubic.d) + " de la lonchería en línea recta" : "") : "🕐 *Paso por él:* " + (d.hora || "en cuanto esté listo")) +
      "\n💵 *Pago:* " + pago + "\n\n¿Me confirman, por favor?" + (ORIGEN ? "\nLlegué por: " + ORIGEN : "");
  }
  function msgCuenta(f) {
    var ls = deRondas(), t = total(ls), dudas = ls.filter(function (l) { return ITEMS[l.i].pregunta && l.ok == null; }).length;
    return "🧾 *LA CUENTA, POR FAVOR*\n" + quien() + "\n\n" + S.ses.rondas.map(function (r, k) {
      return "*Ronda " + (k + 1) + "* (" + hora(r.t) + ")\n" + r.l.filter(function (l) { return l.ok !== false; }).map(function (l) { var p = precio(l); return "• " + l.q + " × " + nombre(l) + ": " + (p == null ? "por confirmar" : pesos(p * l.q)) + (ITEMS[l.i].pregunta && l.ok == null ? " (si me lo trajeron)" : ""); }).join("\n");
    }).join("\n") + "\n\n*Llevo sumado:* " + pesos(t.todo) + (t.sinPrecio ? " + lo que falta de precio" : "") + (dudas ? "\nSin lo que pregunté: " + pesos(t.seguro) : "") +
      (f.entre > 1 ? "\nSomos " + f.entre + ": " + pesos(Math.ceil(t.todo / f.entre)) + " cada quien" : "") + "\n💵 *Pago:* " + (f.pago === "tarjeta" ? "¿Aceptan tarjeta?" : f.pago === "transferencia" ? "Transferencia, ¿me pasan los datos?" : "Efectivo" + (f.cambio ? ", pago con " + pesos(f.cambio) : ""));
  }
  function globo(t) { return '<div class="globo">' + esc(t).replace(/\*([^*\n]+)\*/g, "<b>$1</b>") + "</div>"; }

  /* ---------- Hojas ---------- */
  var vista = "", dato = {}, cuentaF = { entre: 1, pago: "efectivo", cambio: "" }, ideaF = { n: 2, a: "sorpresa", l: [] };
  function abre(v, d) {
    vista = v; dato = d || {}; dibuja();
    if (!hoja.open) { hoja.showModal(); history.pushState({ hoja: 1 }, ""); }
    var c = $(".hj-c", hoja); if (c) c.scrollTop = 0;
  }
  function cierra(sinHistoria) { if (!hoja.open) return; hoja.close(); vista = ""; document.body.appendChild(tostada); if (!sinHistoria && history.state && history.state.hoja) history.back(); }
  window.addEventListener("popstate", function () { cierra(true); });
  hoja.addEventListener("cancel", function (e) { e.preventDefault(); cierra(); });
  hoja.addEventListener("click", function (e) { if (e.target === hoja) cierra(); });
  function marco(t, cuerpo, pie) {
    hoja.classList.toggle("der", /pedido|sugerir|datos|cuenta|pagar|enviado/.test(vista));
    hoja.innerHTML = '<div class="hj-t"><h2 id="hj-titulo" tabindex="-1">' + t + '</h2><button class="x" data-a="cerrar" aria-label="Cerrar">×</button></div><div class="hj-c">' + cuerpo + "</div>" + (pie ? '<div class="hj-p">' + pie + "</div>" : "");
  }
  function totales(t, eti) {
    var f = t.sinPrecio ? '<p class="tot men"><span>' + plural(t.sinPrecio, "cosa", "cosas") + " con precio por confirmar</span></p>" : "";
    return t.preg ? '<p class="tot"><span>' + eti + " si hay todo</span><b>" + pesos(t.todo) + '</b></p><p class="tot men"><span>Si no hay lo que preguntaste</span><b>' + pesos(t.seguro) + "</b></p>" + f : '<p class="tot"><span>' + eti + "</span><b>" + pesos(t.todo) + "</b></p>" + f;
  }
  function radios(nom, val, ops) { return '<div class="ops">' + ops.map(function (o) { return '<label><input type="radio" name="' + nom + '" value="' + o[0] + '"' + (String(val) === String(o[0]) ? " checked" : "") + "><span>" + o[1] + "</span></label>"; }).join("") + "</div>"; }
  function campo(n, t, val, ayuda, extra) { return '<label class="campo">' + t + (ayuda ? "<small>" + ayuda + "</small>" : "") + '<input name="' + n + '" value="' + esc(val) + '" ' + (extra || "") + "></label>"; }
  var PAGOS = [["efectivo", "Efectivo"], ["tarjeta", "Preguntar por tarjeta"], ["transferencia", "Preguntar por transferencia"]];
  function pagoHTML(f) { return "<fieldset><legend>¿Cómo quieres pagar?</legend>" + radios("pago", f.pago || "efectivo", PAGOS) + "</fieldset>" + ((f.pago || "efectivo") === "efectivo" ? campo("cambio", "¿Con cuánto pagas?", f.cambio || "", "Para que lleven tu cambio. Opcional.", 'inputmode="numeric" maxlength="5"') : ""); }

  var V = {
    pedido: function () {
      if (!S.ped.length) {
        var hay = !AQUI && S.ultimo && S.ultimo.some(function (l) { return ITEMS[l.i]; });
        return marco("Tu pedido", "<p>Todavía no agregas nada. Toca el precio de lo que se te antoje.</p>" + (hay ? '<div class="botones"><button class="bt" data-a="repetir">Pedir lo de la última vez</button></div>' : ""), '<button class="bt ancho" data-a="cerrar">Ver el menú</button>');
      }
      marco(AQUI ? "Para tu mesa" : "Tu pedido", mantel(S.ped) + S.ped.map(function (l, k) {
        var p = precio(l), i = ITEMS[l.i];
        return '<div class="ln"><div><b>' + nombre(l) + "</b><small>" + [l.w && "Para " + esc(l.w), eleccion(l), p == null ? "precio por confirmar" : pesos(p * l.q)].filter(Boolean).join(", ") + '</small></div><div class="cant"><button data-a="menos" data-k="' + k + '" aria-label="Quitar uno de ' + i.n + '">−</button><span>' + l.q + '</span><button data-a="mas" data-k="' + k + '" aria-label="Otro de ' + i.n + '">+</button></div>' +
          (i.pregunta ? '<label class="todo"><small>Si no hay:</small><select data-s="' + k + '">' + NOHAY.map(function (t, n) { return '<option value="' + n + '"' + (l.s === n ? " selected" : "") + ">" + t[0].toUpperCase() + t.slice(1) + "</option>"; }).join("") + "</select></label>"
            : '<input class="todo" data-x="' + k + '" value="' + esc(l.x) + '" maxlength="90" placeholder="Sin cebolla, salsa aparte…" aria-label="Nota para ' + i.n + '">') + "</div>";
      }).join("") + (AQUI ? "" : '<button class="lk" data-a="grupo">Pedir entre varios</button>'), totales(total(S.ped), AQUI ? "Esta ronda" : "Total") + '<button class="bt ancho" data-a="continuar">Continuar</button>');
    },
    opciones: function () {
      var i = ITEMS[dato.i], max = i.op.max;
      marco(i.n, '<form id="fop"><fieldset><legend>' + i.op.t + '</legend><div class="ops">' + i.op.de.map(function (o, k) { return '<label><input type="' + (max > 1 ? "checkbox" : "radio") + '" name="o" value="' + k + '"><span>' + o + "</span></label>"; }).join("") + '</div></fieldset><label class="campo">Nota<small>Opcional</small><input name="x" maxlength="90" placeholder="Sin cebolla, salsa aparte…"></label><p class="err" id="err" role="alert"></p></form>',
        '<div class="tot"><span>Cuántos</span><div class="cant"><button data-a="opmenos" aria-label="Uno menos">−</button><span id="opq">' + (dato.q = dato.q || 1) + '</span><button data-a="opmas" aria-label="Uno más">+</button></div></div><button class="bt ancho" data-a="opok">Agregar' + (i.p != null ? ' <span id="opp">' + pesos(i.p) + "</span>" : "") + "</button>");
    },
    sugerir: function () {
      dato.l = dato.l || sugerencias();
      marco("¿Le agregas algo?", "<p>" + (AQUI ? "Para que llegue todo junto a tu mesa." : "Para que vaya todo en el mismo pedido.") + "</p>" + dato.l.map(function (s, k) {
        return '<div class="sug">' + plato(s.i) + "<div><b>" + s.t + "</b><p>" + s.d + "</p></div>" + (s.ya ? '<b class="ok" aria-label="Agregado"></b>' : '<button class="pr peq" data-a="sug" data-k="' + k + '">' + (s.b || "Agregar") + "</button>") + "</div>";
      }).join(""), totales(total(S.ped), AQUI ? "Esta ronda" : "Total") + '<button class="bt ancho" data-a="adatos">' + (dato.l.some(function (s) { return s.ya; }) ? "Continuar" : "Así está bien") + "</button>");
    },
    datos: function () {
      if (AQUI) return datosAqui();
      var d = S.datos, dom = d.tipo !== "recoger", cerca = geo && lugar(geo) === "aqui";
      marco("¿Cómo lo quieres?", '<form id="fd">' + radios("tipo", dom ? "domicilio" : "recoger", [["domicilio", "A domicilio"], ["recoger", "Paso por él"]]) +
        '<p class="aviso">' + (cerca ? "Parece que ya estás en la lonchería. " : "¿Ya estás en la lonchería? ") + '<a href="aqui/"><b>Pide para tu mesa</b></a>; tu pedido se conserva.</p>' +
        campo("nombre", "Tu nombre", d.nombre, "", 'autocomplete="given-name" maxlength="40"') +
        (dom ? '<label class="campo">Dirección<small>Calle, número y colonia</small><textarea name="dir" maxlength="160" autocomplete="street-address">' + esc(d.dir) + "</textarea></label>" + campo("ref", "Referencias", d.ref, "Color de la casa, entre qué calles. Opcional.", 'maxlength="120"') +
          '<button type="button" class="lk" data-a="ubicdom">' + (d.ubic ? "Ubicación agregada, a " + metros(d.ubic.d) + ". Quitar" : "Agregar mi ubicación exacta") + "</button>"
          : campo("hora", "¿A qué hora pasas?", d.hora, "Si lo dejas vacío, decimos «en cuanto esté listo».", 'maxlength="40" placeholder="Por ejemplo, 2:30"')) + pagoHTML(d) +
        '<p class="err" id="err" role="alert"></p></form><details class="ver"><summary>Ver el mensaje que les llega</summary><div id="previa"></div></details>',
        totales(total(S.ped), "Total") + (dom ? '<p class="tot men">Falta sumar el envío; te lo confirman por WhatsApp.</p>' : "") + '<a class="bt wa ancho" id="enviar" data-a="enviar" target="_blank" rel="noopener">Mandar por WhatsApp</a>');
      previa();
    },
    enviado: function () {
      var c = S.pend.tipo;
      marco("¿Se mandó?", "<p>WhatsApp se abrió con tu mensaje escrito. Solo cuenta si tocaste el botón de enviar allá.</p>" + (c === "ronda" ? "<p>Al confirmar, esta ronda se suma a tu cuenta y puedes seguir pidiendo.</p>" : c === "casa" ? "<p>Espera su respuesta: te confirman el total y el tiempo.</p>" : ""),
        '<button class="bt ancho" data-a="simande">Sí, ya lo mandé</button><a class="bt sec ancho" href="' + esc(wa(S.pend.msg)) + '" target="_blank" rel="noopener">Abrir WhatsApp otra vez</a><button class="lk" data-a="nomande">Todavía no, quiero cambiar algo</button>');
    },
    cuenta: function () {
      var ls = deRondas(), t = total(ls), cada = cuentaF.entre > 1 ? Math.ceil(t.todo / cuentaF.entre) : 0;
      marco("Mi cuenta", mantel(ls.filter(function (l) { return l.ok !== false; })) + "<p><b>" + esc(S.ses.mesa) + "</b>, " + esc(S.ses.nombre) + ". Cuenta " + S.ses.folio + "</p>" + S.ses.rondas.map(function (r, a) {
        return '<div class="ronda"><h3>Ronda ' + (a + 1) + "</h3><small>" + hora(r.t) + "</small>" + r.l.map(function (l, b) {
          var p = precio(l), m = p == null ? "por confirmar" : pesos(p * l.q), tx = l.q + " × " + nombre(l), preg = ITEMS[l.i].pregunta;
          return '<p class="r">' + (l.ok === false ? "<s>" + tx + "</s><s>" + m + "</s>" : "<span>" + tx + "</span><b>" + m + "</b>") + "</p>" + (preg ? '<div class="sn">' + (l.ok == null ? "<span>¿Sí había?</span>" + '<button data-a="hubo" data-r="' + a + '" data-l="' + b + '" data-ok="1">Sí</button><button data-a="hubo" data-r="' + a + '" data-l="' + b + '">No</button>' : '<button data-a="hubo" data-r="' + a + '" data-l="' + b + '" data-ok="x">' + (l.ok ? "Sí había" : "No había") + ". Cambiar</button>") + "</div>" : "");
        }).join("") + "</div>";
      }).join("") + pideHTML() + '<div class="tot" style="margin-top:20px"><span>¿Entre cuántos?</span><div class="cant"><button data-a="entre" data-d="-1" aria-label="Uno menos">−</button><span>' + cuentaF.entre + '</span><button data-a="entre" data-d="1" aria-label="Uno más">+</button></div></div>' + (cada ? '<p class="tot"><span>Cada quien</span><b>' + pesos(cada) + "</b></p>" : "") + '<p class="nota" style="margin-top:12px">Es la suma de lo que mandaste desde este celular, con los precios del menú. La cuenta final te la da la lonchería.</p>',
        totales(t, "Llevas") + '<button class="bt ancho" data-a="cerrar">Pedir algo más</button><button class="bt sec ancho" data-a="pagar">Pedir la cuenta</button>');
    },
    pagar: function () {
      var t = total(deRondas());
      marco("Pedir la cuenta", (S.ped.length ? '<p class="aviso">Tienes ' + plural(total(S.ped).n, "cosa", "cosas") + " sin mandar. No entran en esta cuenta.</p>" : "") + '<form id="fp">' + pagoHTML(cuentaF) + '</form><details class="ver"><summary>Ver el mensaje que les llega</summary><div id="previa"></div></details>',
        totales(t, "Llevas") + '<a class="bt wa ancho" id="enviar" data-a="enviarcuenta" target="_blank" rel="noopener">Pedir la cuenta por WhatsApp</a>');
      previa();
    },
    grupo: function () {
      marco("Pedir entre varios", "<p>Pon tu nombre, escoge lo tuyo y pasa el enlace. Quien lo abra ve lo que llevan, agrega lo suyo y lo pasa al siguiente. El último lo manda a la lonchería.</p>" + campo("quien", "Tu nombre", S.yo || S.datos.nombre, "", 'id="yo" maxlength="24" autocomplete="given-name"') + '<p class="err" id="err" role="alert"></p>' + (S.ped.length ? "" : '<p class="aviso">Todavía no agregas nada. Guarda tu nombre y escoge en el menú.</p>'),
        S.ped.length ? '<button class="bt ancho" data-a="pasar">Pasar el enlace</button><button class="bt sec ancho" data-a="soyyo">Agregar más con mi nombre</button>' : '<button class="bt ancho" data-a="soyyo">Escoger lo mío</button>');
    },
    recibido: function () {
      var q = [], l = dato.l; l.forEach(function (x) { if (x.w && q.indexOf(x.w) < 0) q.push(x.w); });
      marco("Te pasaron un pedido", mantel(l) + "<p><b>" + (q.length ? esc(q.join(", ")) : "Alguien") + "</b> ya " + (q.length > 1 ? "escogieron" : "escogió") + ". Agrega lo tuyo y pasa el enlace, o mándalo a la lonchería.</p>" + (S.ped.length ? '<p class="aviso">Esto reemplaza lo que tenías en tu pedido.</p>' : "") + campo("quien", "Tu nombre", S.yo || S.datos.nombre, "", 'id="yo" maxlength="24"') + '<p class="err" id="err" role="alert"></p>', '<button class="bt ancho" data-a="unirme">Agregar lo mío</button>');
    },
    idea: function () {
      marco("Una idea para " + plural(ideaF.n, "persona", "personas"), '<div class="tot"><span>¿Cuántos son?</span><div class="cant"><button data-a="ideaN" data-d="-1" aria-label="Uno menos">−</button><span>' + ideaF.n + '</span><button data-a="ideaN" data-d="1" aria-label="Uno más">+</button></div></div><form id="fi"><fieldset><legend>¿De qué tienen antojo?</legend>' + radios("a", ideaF.a, [["sorpresa", "Sorpréndenos"], ["desayuno", "Desayuno"], ["antojitos", "Antojitos"], ["tortas", "Tortas"], ["burger", "Hamburguesas"], ["ligero", "Algo ligero"]]) + "</fieldset></form>" + mantel(ideaF.l) + ideaF.l.map(function (l) { return '<p class="tot" style="font-weight:400"><span>' + l.q + " × " + nombre(l) + (eleccion(l) ? "<small> (" + eleccion(l).toLowerCase() + ")</small>" : "") + "</span><span>" + pesos(precio(l) * l.q) + "</span></p>"; }).join(""),
        totales(total(ideaF.l), "Total") + '<button class="bt ancho" data-a="ideaok">Ponerlo en mi pedido</button><button class="bt sec ancho" data-a="otra">Otra idea</button>');
    }
  };
  function dibuja() { if (V[vista]) V[vista](); }

  function idea() {
    var az = function (a) { return a[Math.floor(Math.random() * a.length)]; }, l = [], pon = function (id, v, q) { var i = ITEMS[id], o = [], m; if (i.op) { m = i.op.max; while (o.length < m) { var r = Math.floor(Math.random() * i.op.de.length); if (o.indexOf(r) < 0) o.push(r); } } var x = { i: id, v: v || 0, q: q || 1, o: o.sort(), x: "", w: "", s: 0 }, ya = l.filter(function (y) { return y.i === id && y.v === x.v && String(y.o) === String(x.o); })[0]; if (ya) ya.q += x.q; else l.push(x); };
    var de = { desayuno: ["desayuno", "plato", "bolillo"], antojitos: ["flautas", "enchiladas", "dorados", "quesadilla-frita", "mixta"], tortas: ["cubana", "carnitas", "adobada", "chorizo", "pollo"], burger: ["burger-res", "burger-pollo"], ligero: ["ens-pollo", "ens-jamon", "filete-plancha"] };
    de.sorpresa = [].concat(de.antojitos, de.tortas, de.burger, ["plato", "sinc-carne"]);
    for (var k = 0; k < ideaF.n; k++) { var id = az(de[ideaF.a]); pon(id, /^burger/.test(id) ? 1 : 0); }
    if (ideaF.n > 2 && ideaF.a !== "desayuno" && ideaF.a !== "burger") pon("papas", 0, Math.ceil(ideaF.n / 4));
    if (ideaF.n === 1) pon("agua-fresca", 0); else pon("agua-fresca", 1, Math.ceil(ideaF.n / 3));
    ideaF.l = l;
  }

  /* ---------- Página «aqui»: puerta, mesa y cuenta ---------- */
  var estado = "";
  function pideHTML() {
    return '<div class="ronda"><h3>¿Se te ofrece algo?</h3><div class="chips">' + [["Servilletas", "¿Me traen servilletas, por favor?"], ["Salsa", "¿Me traen salsa, por favor?"], ["Cubiertos", "¿Me traen cubiertos, por favor?"], ["Que vengan", "¿Pueden venir a mi mesa, por favor?"]].map(function (x) { return '<a href="' + esc(wa("🟡 *Estoy en la lonchería*\n" + quien() + "\n\n" + x[1])) + '" target="_blank" rel="noopener">' + x[0] + "</a>"; }).join("") + "</div></div>";
  }
  function pintaPuerta(forzar) {
    var c = S.ses ? "ses" + S.ses.rondas.length + S.ses.mesa + S.ses.cerrada : estado;
    if (!forzar && puerta.dataset.c === c) return;
    if (!c) return; puerta.dataset.c = c;
    var h = "";
    if (S.ses) {
      var t = total(deRondas());
      if (S.ses.cerrada) h = '<h2>Gracias por venir</h2><p>Ya pediste la cuenta: llevas ' + pesos(t.todo) + ' sumado. Paga con ellos y cierra tu mesa.</p><div class="botones"><button class="bt" data-a="ya">Ya pagué, cerrar mi mesa</button><button class="bt sec" data-a="cuenta">Ver mi cuenta</button></div>';
      else h = '<p class="ok">' + (S.ses.prueba.tipo === "gps" ? "Confirmado, estás en la lonchería" : "Entraste con la clave de la mesa") + '</p><h2>' + esc(S.ses.mesa || "¿En qué mesa estás?") + "</h2>" + (!S.ses.mesa ? "<p>Escoge del menú; al mandar tu pedido te preguntamos tu mesa.</p>" : S.ses.rondas.length ? "<p>Llevas " + pesos(t.todo) + " en " + plural(S.ses.rondas.length, "ronda", "rondas") + '. Sigue pidiendo cuando quieras.</p><div class="botones"><button class="bt" data-a="cuenta">Ver mi cuenta</button></div>' : "<p>Escoge del menú y mándalo. Puedes pedir más después.</p>") + (S.ses.mesa && S.ses.rondas.length ? pideHTML() : "");
    } else if (estado === "buscando") h = "<h2>Buscando dónde estás…</h2><p>Si tu celular pregunta, permite la ubicación. Tarda unos segundos; mientras, puedes ir escogiendo.</p>";
    else if (estado === "lejos") h = "<h2>Estás a " + metros(geo.d) + '</h2><p>Para pedir a la mesa hay que estar en la lonchería. Desde donde estás puedes pedir a domicilio o para recoger; lo que ya escogiste se conserva.</p><div class="botones"><a class="bt" href="../">Pedir a domicilio</a><button class="bt sec" data-a="verificar">Ya llegué, revisar otra vez</button></div>';
    else h = "<h2>" + (estado === "negado" ? "No tenemos permiso de ver tu ubicación" : "Tu celular no está seguro de dónde estás") + "</h2><p>" + (estado === "negado" ? "Actívala en los ajustes de tu navegador y vuelve a intentar, o escribe la clave que viene en el cartel de tu mesa." : "Pasa mucho bajo techo. Acércate a la entrada y vuelve a intentar, o escribe la clave que viene en el cartel de tu mesa.") + '</p><form id="fc">' + campo("clave", "Clave de la mesa", "", "", 'autocomplete="off" autocapitalize="none" maxlength="20"') + '<p class="err" id="errc" role="alert"></p><div class="botones"><button class="bt" type="submit">Entrar con la clave</button><button class="bt sec" type="button" data-a="verificar">Intentar otra vez</button></div></form>';
    puerta.innerHTML = h;
  }
  function entra(prueba) {
    if (S.ses) S.ses.prueba = prueba; else S.ses = { t: Date.now(), mov: Date.now(), folio: folio(), mesa: mesaQR ? "Mesa " + mesaQR : "", nombre: S.datos.nombre || "", rondas: [], prueba: prueba };
    estado = ""; pinta(); pintaPuerta(true);
  }
  function verifica() {
    estado = "buscando"; if (!S.ses) pintaPuerta(true);
    return ubica().then(function (g) {
      var l = lugar(g);
      if (l === "aqui") { entra({ tipo: "gps", d: g.d, acc: g.acc, t: g.t }); return true; }
      if (l === "dudoso" && claveOK) { entra({ tipo: "clave", t: Date.now() }); return true; }
      estado = l; return false;
    }, function (e) {
      if (claveOK) { entra({ tipo: "clave", t: Date.now() }); return true; }
      estado = e.code === 1 ? "negado" : "dudoso"; return false;
    }).then(function (ok) { if (!ok && !S.ses) pintaPuerta(true); if (hoja.open && vista === "datos") dibuja(); return ok; });
  }
  function datosAqui() {
    if (!S.ses) return marco("Confirma que estás aquí", estado === "buscando" ? "<p>Buscando dónde estás…</p>" : estado === "lejos" ? "<p>Estás a " + metros(geo.d) + ". Para pedir a la mesa hay que estar en la lonchería, pero puedes mandar esto mismo a domicilio o para recoger.</p>" : estado ? "<p>No pudimos confirmar tu ubicación. Cierra esta hoja y escribe la clave que viene en el cartel de tu mesa.</p>" : "<p>Con tu ubicación, la lonchería sabe que el pedido es para una mesa y no a domicilio. Tu pedido se conserva.</p>",
      '<button class="bt ancho" data-a="verificar">' + (estado && estado !== "buscando" ? "Revisar otra vez" : "Confirmar que estoy aquí") + "</button>" + (estado === "lejos" ? '<a class="bt sec ancho" href="../">Pedir a domicilio</a>' : ""));
    if (dato.fuera) return marco("Ya no estás en la lonchería", "<p>Tu celular marca " + metros(geo.d) + ". Si te cambiaste de lugar, este pedido puede ir a domicilio. Tu cuenta de la mesa sigue guardada.</p>", '<a class="bt ancho" href="../">Pedir a domicilio</a><button class="bt sec ancho" data-a="reverificar">Sigo aquí, revisar otra vez</button>');
    marco("¿A dónde te lo llevamos?", '<form id="fd">' + campo("mesa", "Tu mesa", S.ses.mesa, "El número, o cómo encontrarte: «junto a la puerta, playera azul».", 'maxlength="60"') + campo("nombre", "Tu nombre", S.ses.nombre || S.datos.nombre, "", 'autocomplete="given-name" maxlength="40"') + '<p class="err" id="err" role="alert"></p></form><details class="ver"><summary>Ver el mensaje que les llega</summary><div id="previa"></div></details>',
      totales(total(S.ped), "Esta ronda") + '<p class="tot men">Todavía no pagas: se suma a tu cuenta.</p><a class="bt wa ancho" id="enviar" data-a="enviar" target="_blank" rel="noopener">Mandar por WhatsApp</a>');
    previa();
    /* Se vuelve a revisar el lugar en segundo plano, para que el toque en «Mandar» abra WhatsApp sin espera. */
    if (S.ses.prueba.tipo === "gps" && Date.now() - S.ses.prueba.t > 6e5 && !dato.rev) {
      dato.rev = 1;
      ubica(true).then(function (g) {
        var l = lugar(g);
        if (l === "aqui") { S.ses.prueba = { tipo: "gps", d: g.d, acc: g.acc, t: g.t }; guarda(); if (vista === "datos") previa(); }
        else if (l === "lejos" && vista === "datos") { dato.fuera = 1; dibuja(); }
      }, function () {});
    }
  }

  function previa() {
    var a = $("#enviar"); if (!a) return;
    var m = vista === "pagar" ? msgCuenta(cuentaF) : AQUI ? msgRonda() : msgCasa();
    a.href = wa(m); a._m = m; $("#previa").innerHTML = globo(m);
  }
  function leeDatos() {
    var f = $("#fd"); if (!f) return; var v = Object.fromEntries(new FormData(f)), d = S.datos;
    d.nombre = limpia(v.nombre, 40);
    if (AQUI) { S.ses.nombre = d.nombre; var m = limpia(v.mesa, 60); S.ses.mesa = /^\d{1,3}$/.test(m) ? "Mesa " + m : m; }
    else { d.tipo = v.tipo; if ("dir" in v) { d.dir = limpia(v.dir, 160); d.ref = limpia(v.ref, 120); } if ("hora" in v) d.hora = limpia(v.hora, 40); d.pago = v.pago; if ("cambio" in v) d.cambio = +String(v.cambio).replace(/\D/g, "") || ""; }
    guarda();
  }
  function falta(n, t) { var i = $('[name="' + n + '"]', hoja); $("#err").textContent = t; if (i) { i.classList.add("mal"); i.focus(); } }

  /* ---------- Pedido en grupo por enlace ---------- */
  function enlace() {
    var j = JSON.stringify(S.ped.map(function (l) { return [l.i, l.v, l.q, l.o, l.x, l.s, l.w]; }));
    var b = btoa(String.fromCharCode.apply(null, new TextEncoder().encode(j))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return location.origin + location.pathname + "#p=" + b;
  }
  function abreEnlace() {
    var m = /^#p=([\w-]+)$/.exec(location.hash); if (!m || AQUI) return;
    history.replaceState(null, "", location.pathname + location.search);
    try {
      var b = atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), a = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, function (c) { return c.charCodeAt(0); })));
      var l = a.slice(0, 80).map(function (x) { return { i: x[0], v: x[1], q: x[2], o: x[3], x: x[4], s: x[5], w: x[6] }; }).filter(valida);
      if (l.length) abre("recibido", { l: l });
    } catch (e) { toast("El enlace del pedido está incompleto. Pide que te lo pasen otra vez."); }
  }
  function yo() { var n = limpia($("#yo").value, 24); if (!n) { $("#err").textContent = "Escribe tu nombre para separar lo de cada quien."; $("#yo").focus(); return ""; } S.yo = n; if (!S.datos.nombre) S.datos.nombre = n; return n; }

  /* ---------- Acciones ---------- */
  var A = {
    cerrar: function () { cierra(); }, pedido: function () { abre("pedido"); }, cuenta: function () { abre("cuenta"); }, pagar: function () { abre("pagar"); }, grupo: function () { abre("grupo"); },
    mas: function (b) { S.ped[b.dataset.k].q = Math.min(50, S.ped[b.dataset.k].q + 1); pinta(); redibuja(b); },
    menos: function (b) { var l = S.ped[b.dataset.k]; if (--l.q < 1) S.ped.splice(b.dataset.k, 1); pinta(); redibuja(b); },
    opmas: function () { dato.q = Math.min(50, dato.q + 1); opq(); }, opmenos: function () { dato.q = Math.max(1, dato.q - 1); opq(); },
    opok: function () {
      var f = new FormData($("#fop")), o = f.getAll("o").map(Number);
      if (!o.length) { $("#err").textContent = "Escoge al menos una opción."; return; }
      var l = { i: dato.i, v: dato.v || 0, q: dato.q, o: o, x: f.get("x"), w: S.yo && S.grupo ? S.yo : "" }, sug = dato.sug;
      if (sug) { sug[dato.k].ya = 1; agrega(l); abre("sugerir", { l: sug }); } else { cierra(); agrega(l); }
    },
    continuar: function () { if (sugVisto || !sugerencias().length) abre("datos"); else { sugVisto = true; abre("sugerir"); } },
    adatos: function () { abre("datos"); },
    sug: function (b) {
      var k = +b.dataset.k, s = dato.l[k];
      if (s.k != null) { S.ped[s.k].v = 1; s.ya = 1; pinta(); } else if (ITEMS[s.i].op) return abre("opciones", { i: s.i, sug: dato.l, k: k }); else { s.ya = 1; agrega({ i: s.i, v: s.v || 0, w: S.grupo ? S.yo : "" }, true); }
      dibuja();
    },
    enviar: function (b, e) {
      leeDatos();
      if (AQUI) { if (!S.ses.mesa) { e.preventDefault(); return falta("mesa", "Escribe tu mesa o cómo encontrarte."); } if (!S.ses.nombre) { e.preventDefault(); return falta("nombre", "Escribe tu nombre."); } }
      else { if (!S.datos.nombre) { e.preventDefault(); return falta("nombre", "Escribe tu nombre."); } if (S.datos.tipo !== "recoger" && !S.datos.dir) { e.preventDefault(); return falta("dir", "Escribe la dirección de entrega."); } }
      previa(); pendiente(AQUI ? "ronda" : "casa", b._m);
    },
    enviarcuenta: function (b) { previa(); pendiente("cuenta", b._m); },
    simande: function () {
      var t = S.pend.tipo; S.pend = null; sugVisto = false;
      if (t === "ronda") { S.ses.rondas.push({ t: Date.now(), l: S.ped }); S.ses.mov = Date.now(); S.ses.cerrada = false; S.ped = []; pinta(); abre("cuenta"); }
      else if (t === "cuenta") { S.ses.cerrada = true; pinta(); cierra(); setTimeout(function () { scrollTo(0, 0); }, 80); }
      else { S.ultimo = S.ped; S.ped = []; S.grupo = false; pinta(); cierra(); toast("Listo. Te contestan por WhatsApp."); }
    },
    nomande: function () { var t = S.pend.tipo; S.pend = null; guarda(); abre(t === "cuenta" ? "pagar" : "pedido"); },
    hubo: function (b) { var l = S.ses.rondas[b.dataset.r].l[b.dataset.l]; if (b.dataset.ok === "x") delete l.ok; else l.ok = b.dataset.ok === "1"; pinta(); pintaPuerta(true); dibujaFijo(); },
    entre: function (b) { cuentaF.entre = Math.min(30, Math.max(1, cuentaF.entre + +b.dataset.d)); redibuja(b); },
    ya: function () { S.ses = null; estado = ""; S.ped = []; cuentaF = { entre: 1, pago: "efectivo", cambio: "" }; guarda(); location.replace(location.pathname + location.search); },
    verificar: function () { verifica(); if (hoja.open) dibuja(); }, reverificar: function () { dato = {}; verifica().then(function (ok) { if (!ok && estado === "lejos") dato.fuera = 1; dibuja(); }); },
    ubicdom: function (b) {
      leeDatos(); if (S.datos.ubic) { S.datos.ubic = null; guarda(); return dibujaFijo(); }
      b.textContent = "Buscando dónde estás…";
      ubica().then(function (g) { leeDatos(); S.datos.ubic = { lat: g.lat, lng: g.lng, d: g.d }; guarda(); if (vista === "datos") dibujaFijo(); }, function () { b.textContent = "No pudimos ver tu ubicación. Con la dirección basta."; });
    },
    distancia: function (b) {
      var c = $("#distancia"); c.innerHTML = '<p style="margin-top:14px">Buscando dónde estás…</p>'; b.disabled = true;
      ubica().then(function (g) {
        var l = lugar(g), min = Math.max(1, Math.round(g.d * 1.3 / 80)), x = 14 + Math.min(1, Math.log10(1 + g.d / 100) / 2.4) * 66;
        c.innerHTML = l === "aqui" ? '<p class="dist" style="margin-top:18px">Ya estás aquí</p><p>Pide desde tu mesa y paga al final.</p><div class="botones"><a class="bt" href="aqui/">Pedir para mi mesa</a></div>'
          : '<div class="camino"><svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 17C' + (100 - x) + " 0 " + x + ' 28 90 13" fill="none" stroke="#14283A" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><svg class="plato l0" style="position:absolute;right:0;top:8px;width:72px;height:72px" viewBox="0 0 120 120" aria-hidden="true"><use href="#p-torta"/></svg></div><p class="dist">' + metros(g.d) + "</p><p>En línea recta" + (g.d < 4000 ? ", unos " + min + " minutos caminando" : "") + "." + (g.acc > 200 ? " Tu celular dio una ubicación aproximada." : "") + "</p>";
      }, function (e) { c.innerHTML = '<p class="aviso">' + (e.code === 1 ? "No tenemos permiso de ver tu ubicación. Actívalo en tu navegador o abre «Cómo llegar»." : "No pudimos encontrar tu ubicación. Intenta otra vez o abre «Cómo llegar».") + "</p>"; }).then(function () { b.disabled = false; });
    },
    repetir: function () { S.ped = JSON.parse(JSON.stringify(S.ultimo)).filter(valida); pinta(); dibuja(); },
    soyyo: function () { var n = yo(); if (!n) return; S.grupo = true; S.ped.forEach(function (l) { l.w = l.w || n; }); pinta(); cierra(); toast("Lo que agregues va a nombre de " + n); },
    pasar: function () {
      var n = yo(); if (!n) return; S.grupo = true; S.ped.forEach(function (l) { l.w = l.w || n; }); pinta();
      var u = enlace(), t = "Vamos a pedir a la Lonchería Doña Chayo. Agrega lo tuyo:";
      if (navigator.share) navigator.share({ title: "Pedido entre varios", text: t, url: u }).catch(function () {});
      else navigator.clipboard.writeText(t + " " + u).then(function () { toast("Enlace copiado. Pégalo en tu chat."); }, function () { $("#err").innerHTML = '<input value="' + esc(u) + '" readonly aria-label="Enlace del pedido">'; });
    },
    unirme: function () { var n = yo(); if (!n) return; S.grupo = true; S.ped = dato.l; pinta(); cierra(); toast("Lo que agregues va a nombre de " + n); },
    idea: function () { idea(); abre("idea"); }, otra: function () { idea(); dibujaFijo(); }, ideaN: function (b) { ideaF.n = Math.min(12, Math.max(1, ideaF.n + +b.dataset.d)); idea(); redibuja(b); },
    ideaok: function () { ideaF.l.forEach(function (l) { agrega(Object.assign({}, l, { w: S.grupo ? S.yo : "" }), true); }); abre("pedido"); }
  };
  function opq() { $("#opq").textContent = dato.q; if ($("#opp")) $("#opp").textContent = pesos(ITEMS[dato.i].p * dato.q); }
  function dibujaFijo() { var y = $(".hj-c", hoja).scrollTop; dibuja(); $(".hj-c", hoja).scrollTop = y; }
  /* Redibuja sin perder el lugar ni el foco del botón tocado. */
  function redibuja(b) { var s = "[data-a=" + b.dataset.a + "]" + (b.dataset.k ? '[data-k="' + b.dataset.k + '"]' : "") + (b.dataset.d ? '[data-d="' + b.dataset.d + '"]' : ""); dibujaFijo(); var n = $(s, hoja); if (n) n.focus({ preventScroll: true }); }
  function pendiente(tipo, msg) { S.pend = { tipo: tipo, msg: msg }; guarda(); setTimeout(function () { if (S.pend) abre("enviado"); }, 350); }

  document.addEventListener("click", function (e) {
    var p = e.target.closest("#menu .pr"); if (p) { if (S.grupo && S.yo && !AQUI && !ITEMS[p.dataset.i].op) return agrega({ i: p.dataset.i, v: +p.dataset.v, w: S.yo }); return toca(p.dataset.i, +p.dataset.v); }
    var b = e.target.closest("[data-a]"); if (b && A[b.dataset.a]) A[b.dataset.a](b, e);
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "fc") { if (norm(new FormData(e.target).get("clave")) === N.clave) { claveOK = true; entra({ tipo: "clave", t: Date.now() }); } else $("#errc").textContent = "Esa no es la clave. Revisa el cartel de tu mesa o pregúntala."; }
    if (e.target.id === "fop") A.opok(); if (e.target.id === "fd") { var a = $("#enviar"); if (a) a.click(); }
  });
  hoja.addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.x != null) { S.ped[t.dataset.x].x = limpia(t.value, 90); guarda(); }
    if (t.dataset.s != null) { S.ped[t.dataset.s].s = +t.value; guarda(); }
    if (t.form && t.form.id === "fop" && t.name === "o") { $("#err").textContent = ""; var m = ITEMS[dato.i].op.max; if (m > 1 && hoja.querySelectorAll("[name=o]:checked").length > m) { t.checked = false; $("#err").textContent = "Son hasta " + m + "."; } }
    if (t.form && t.form.id === "fd") { t.classList.remove("mal"); leeDatos(); if (t.type === "radio") { dibujaFijo(); foco(t); } else previa(); }
    if (t.form && t.form.id === "fp") { if (t.name === "pago") { cuentaF.pago = t.value; dibujaFijo(); foco(t); } else { cuentaF.cambio = +t.value.replace(/\D/g, "") || ""; previa(); } }
    if (t.form && t.form.id === "fi") { ideaF.a = t.value; idea(); dibujaFijo(); foco(t); }
  });
  function foco(t) { var n = $('[name="' + t.name + '"][value="' + t.value + '"]', hoja); if (n) n.focus({ preventScroll: true }); }

  /* ---------- Arranque ---------- */
  if (AQUI && S.ses) estado = "";
  pinta(); if (AQUI && S.ses) pintaPuerta(true);
  if (S.pend && !(AQUI && S.pend.tipo === "casa") && (AQUI || S.pend.tipo === "casa")) abre("enviado");
  abreEnlace(); window.addEventListener("hashchange", abreEnlace);
  if (AQUI && mesaQR && !S.ses && !estado) { var h1 = $("h1", puerta); if (h1) h1.textContent = "Pide desde la mesa " + mesaQR; }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (!x.isIntersecting) return; document.querySelectorAll(".cats a").forEach(function (a) { var si = a.getAttribute("href") === "#" + x.target.id; if (si) { a.setAttribute("aria-current", "true"); var u = a.closest("ul"); u.scrollTo({ left: a.offsetLeft - u.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" }); } else a.removeAttribute("aria-current"); }); }); }, { rootMargin: "-80px 0px -75% 0px" });
    document.querySelectorAll(".cat").forEach(function (c) { io.observe(c); });
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) window.addEventListener("load", function () { navigator.serviceWorker.register(RAIZ + "sw.js").catch(function () {}); });
})();
