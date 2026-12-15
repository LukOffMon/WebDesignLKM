/* Taquería Los Cuñados · carta, orden, pedido en grupo, calculadora y «elige por mí». Sin frameworks. Datos en data.js. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var peso = function (n) { return "$" + n.toLocaleString("es-MX"); };
  var low = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };

  /* ---------- catálogo plano: clave → {nombre, precio} ---------- */
  var PREF = { tacos: "Taco de ", tortas: "Torta de ", sincronizadas: "Sincronizada de ", burritos: "Burrito de ", platos: "Plato " };
  var ITEM = {};
  CARTA.forEach(function (c) {
    c.items.forEach(function (it) {
      var base = PREF[c.id] ? PREF[c.id] + low(it.name) : it.name;
      if (c.tortas) {
        ITEM[it.id + ":sq"] = { name: base + " sin queso", price: it.sq, cat: c.id };
        ITEM[it.id + ":cq"] = { name: base + " con queso", price: it.cq, cat: c.id };
      } else ITEM[it.id] = { name: base, price: it.price, cat: c.id };
    });
  });

  /* ---------- origen (QR) ---------- */
  var params = new URLSearchParams(location.search);
  var origen = ORIGENES[params.get("q")] || "";
  try { if (origen) sessionStorage.setItem("lc-origen", origen); else origen = sessionStorage.getItem("lc-origen") || ""; } catch (e) {}

  /* ---------- estado de la orden ---------- */
  var KEY = "lc-orden-v1", orden = [];
  try { orden = JSON.parse(localStorage.getItem(KEY) || "[]").filter(function (l) { return ITEM[l.k] && l.q > 0; }); } catch (e) { orden = []; }
  var quien = "";
  try { quien = localStorage.getItem("lc-quien") || ""; } catch (e) {}
  var guardar = function () { try { localStorage.setItem(KEY, JSON.stringify(orden)); } catch (e) {} };

  function sumar(k, q, who) {
    who = (who == null ? quien : who).trim();
    var l = orden.filter(function (x) { return x.k === k && x.w === who; })[0];
    if (l) l.q += q; else orden.push({ k: k, q: q, w: who });
    orden = orden.filter(function (x) { return x.q > 0; });
    guardar(); pintarOrden();
  }
  function totales() {
    var n = 0, t = 0, sin = 0;
    orden.forEach(function (l) { var it = ITEM[l.k]; n += l.q; if (it.price == null) sin += l.q; else t += it.price * l.q; });
    return { n: n, t: t, sin: sin };
  }
  function grupos() {
    var g = {}, ord = [];
    orden.forEach(function (l) { var w = l.w || ""; if (!g[w]) { g[w] = []; ord.push(w); } g[w].push(l); });
    ord.sort(function (a, b) { return a === "" ? -1 : b === "" ? 1 : 0; });
    return ord.map(function (w) { return { w: w, ls: g[w] }; });
  }
  var varios = function () { return grupos().length > 1; };
  var nombreGrupo = function (w) { return w || (varios() ? "Sin nombre" : ""); };

  /* ---------- tablero del inicio (dibujado, sin fotos) ---------- */
  $("#tab").innerHTML = [0, 1, 6, 7, 8, 9].map(function (i) { return CARTA[0].items[i]; }).map(function (t) { return "<span>" + esc(t.name) + "</span><span>" + peso(t.price) + "</span>"; }).join("");

  /* ---------- carta ---------- */
  $("#act").textContent = $("#act2").textContent = NEGOCIO.actualizado;
  $("#chips").innerHTML = CARTA.map(function (c) { return '<a href="#c-' + c.id + '">' + esc(c.name) + "</a>"; }).join("");
  var precio = function (p) { return p == null ? '<span class="p barra">Precio en barra</span>' : '<span class="p num">' + peso(p) + "</span>"; };
  var addBtn = function (k, label, extra) {
    return '<button type="button" class="add" data-k="' + k + '" aria-label="Sumar ' + esc(label) + '">' + (extra || "") + '<span aria-hidden="true">+</span><span class="q num"></span></button>';
  };
  $("#cats").innerHTML = CARTA.map(function (c) {
    var rows = c.items.map(function (it) {
      if (c.tortas) {
        return '<li class="row"><span class="n">' + esc(it.name) + '</span><span class="two">' +
          '<button type="button" class="add" data-k="' + it.id + ':sq" aria-label="Sumar torta de ' + esc(low(it.name)) + ' sin queso, ' + peso(it.sq) + '"><span>Sin queso</span><span class="num">' + peso(it.sq) + '</span><span class="q num"></span></button>' +
          '<button type="button" class="add" data-k="' + it.id + ':cq" aria-label="Sumar torta de ' + esc(low(it.name)) + ' con queso, ' + peso(it.cq) + '"><span>Con queso</span><span class="num">' + peso(it.cq) + '</span><span class="q num"></span></button></span></li>';
      }
      return '<li class="row"><span class="n">' + esc(it.name) + (it.note ? "<small>" + esc(it.note) + "</small>" : "") + "</span>" + precio(it.price) + addBtn(it.id, ITEM[it.id].name) + "</li>";
    });
    var mitad = Math.ceil(rows.length / 2), ul = function (xs) { return '<ul class="rows">' + xs.join("") + "</ul>"; };
    return '<div class="cat" id="c-' + c.id + '"><h3>' + esc(c.name) + (c.note ? " <small>" + esc(c.note) + "</small>" : "") + "</h3>" +
      (rows.length > 5 ? '<div class="grid2">' + ul(rows.slice(0, mitad)) + ul(rows.slice(mitad)) + "</div>" : ul(rows)) + "</div>";
  }).join("");

  $("#cats").addEventListener("click", function (e) {
    var b = e.target.closest(".add"); if (!b) return;
    sumar(b.dataset.k, 1);
    toast("+1 " + ITEM[b.dataset.k].name);
  });

  /* chips activos */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$("#chips a").forEach(function (a) { var on = a.getAttribute("href") === "#" + en.target.id; a.classList.toggle("on", on); if (on && a.scrollIntoView) a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" }); });
      });
    }, { rootMargin: "-130px 0px -60% 0px" });
    $$(".cat").forEach(function (c) { io.observe(c); });
  }

  /* ---------- orden ---------- */
  var dlg = $("#orden"), tk = $("#ticket");
  function pintarOrden() {
    var t = totales();
    $("#ordbar").classList.toggle("on", t.n > 0);
    $("#obc").textContent = t.n;
    $("#obt").textContent = peso(t.t) + (t.sin ? " +" : "");
    var cuenta = {};
    orden.forEach(function (l) { cuenta[l.k] = (cuenta[l.k] || 0) + l.q; });
    $$(".add[data-k]").forEach(function (b) { var q = cuenta[b.dataset.k] || 0; b.classList.toggle("has", q > 0); $(".q", b).textContent = q || ""; });
    if (!t.n) { $("#lines").innerHTML = '<li class="vacio">Tu orden está vacía. Toca + en la carta.</li>'; $("#tot").innerHTML = ""; }
    else {
      $("#lines").innerHTML = grupos().map(function (g) {
        var h = nombreGrupo(g.w) ? '<li class="who">' + esc(nombreGrupo(g.w)) + "</li>" : "";
        return h + g.ls.map(function (l) {
          var it = ITEM[l.k], i = orden.indexOf(l);
          return '<li class="line"><span class="n">' + esc(it.name) + "<small>" + (it.price == null ? "Precio en barra" : peso(it.price) + " c/u") + '</small></span><span class="qty"><button type="button" data-i="' + i + '" data-d="-1" aria-label="Uno menos de ' + esc(it.name) + '">−</button><span class="num">' + l.q + '</span><button type="button" data-i="' + i + '" data-d="1" aria-label="Uno más de ' + esc(it.name) + '">+</button></span></li>';
        }).join("");
      }).join("");
      $("#tot").innerHTML = "<span>Total" + (t.sin ? "<small>+ " + t.sin + " con precio en barra</small>" : "") + '</span><span class="num">' + peso(t.t) + "</span>";
    }
    $("#wa").hidden = !NEGOCIO.whatsapp || !t.n;
    $("#mostrar").disabled = $("#grupo").disabled = !t.n;
  }
  $("#lines").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    var l = orden[+b.dataset.i]; if (!l) return;
    l.q += +b.dataset.d; orden = orden.filter(function (x) { return x.q > 0; }); guardar(); pintarOrden();
  });
  $("#quien").value = quien;
  $("#quien").addEventListener("input", function () { quien = this.value.trim(); try { localStorage.setItem("lc-quien", quien); } catch (e) {} });
  $("#ordbtn").addEventListener("click", function () { pintarOrden(); dlg.showModal(); });
  $$("[data-close]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  $$("dialog").forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); });
  $("#vaciar").addEventListener("click", function () { if (confirm("¿Vaciar toda la orden?")) { orden = []; guardar(); pintarOrden(); } });

  /* texto plano del pedido (WhatsApp y compartir) */
  function texto() {
    var t = totales(), L = ["Pedido · Taquería Los Cuñados"];
    grupos().forEach(function (g) {
      if (nombreGrupo(g.w)) L.push("", "*" + nombreGrupo(g.w) + "*");
      g.ls.forEach(function (l) { var it = ITEM[l.k]; L.push(l.q + " × " + it.name + (it.price == null ? " (precio en barra)" : " · " + peso(it.price * l.q))); });
    });
    L.push("", "Total: " + peso(t.t) + (t.sin ? " + " + t.sin + " con precio en barra" : ""));
    if (origen) L.push("Llegué por: " + origen);
    return L.join("\n");
  }

  /* enseñar en el mostrador */
  $("#mostrar").addEventListener("click", function () {
    var t = totales(), d = new Date();
    $("#tkh").textContent = d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }) + " · " + d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
    $("#tkl").innerHTML = grupos().map(function (g) {
      return (nombreGrupo(g.w) ? '<li class="who">' + esc(nombreGrupo(g.w)) + "</li>" : "") + g.ls.map(function (l) {
        var it = ITEM[l.k]; return '<li><b class="num">' + l.q + "</b><span>" + esc(it.name) + "</span></li>";
      }).join("");
    }).join("");
    $("#tkt").textContent = peso(t.t) + (t.sin ? " +" : "");
    $("#tkf").textContent = (t.sin ? t.sin + " con precio en barra. " : "") + "Total estimado con los precios de la carta; el del mostrador es el final.";
    dlg.close(); tk.showModal();
  });

  /* WhatsApp (solo cuando el negocio tenga número en data.js) */
  $("#wa").addEventListener("click", function () {
    window.open("https://wa.me/52" + NEGOCIO.whatsapp.replace(/\D/g, "").slice(-10) + "?text=" + encodeURIComponent("Hola, quiero pedir:\n\n" + texto()), "_blank", "noopener");
  });

  /* pedido en grupo: la orden viaja en el enlace */
  var b64 = function (s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  var unb64 = function (s) { return decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))); };
  $("#grupo").addEventListener("click", function () {
    var url = location.origin + location.pathname + "#o=" + b64(JSON.stringify(orden.map(function (l) { return [l.k, l.q, l.w]; })));
    var txt = "Estoy armando la orden de Los Cuñados. Abre el enlace, pon tu nombre y suma lo tuyo:";
    if (navigator.share) navigator.share({ title: "Orden de Los Cuñados", text: txt, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt + "\n" + url).then(function () { toast("Enlace copiado: pégalo en tu chat"); });
    else prompt("Copia este enlace:", url);
  });
  var m = location.hash.match(/^#o=([\w-]+)/);
  if (m) {
    try {
      var llegan = JSON.parse(unb64(m[1])).filter(function (x) { return ITEM[x[0]] && x[1] > 0 && x[1] < 100; });
      var n = 0;
      llegan.forEach(function (x) { sumar(x[0], x[1], String(x[2] || "").slice(0, 20)); n += x[1]; });
      if (n) setTimeout(function () { toast("Se sumó la orden compartida (" + n + "). Pon tu nombre y suma lo tuyo."); }, 400);
    } catch (e) {}
    history.replaceState(null, "", location.pathname + location.search);
  }

  /* ---------- ¿cuántos tacos pido? ---------- */
  var tacos = CARTA[0].items, per = 4;
  $("#cg").innerHTML = tacos.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + " · " + peso(t.price) + "</option>"; }).join("");
  function calc() {
    var n = per * +$("#ch").value, it = ITEM[$("#cg").value];
    $("#cp").textContent = per;
    $("#cr").textContent = n + " tacos ≈ " + peso(n * it.price);
    $("#cr2").textContent = per + (per === 1 ? " persona" : " personas") + " × " + $("#ch").value + " tacos de " + it.name.slice(8) + ". Sin bebidas.";
    return n;
  }
  $$("#cuantos .step button").forEach(function (b) { b.addEventListener("click", function () { per = Math.max(1, Math.min(40, per + +b.dataset.d)); calc(); }); });
  $("#ch").addEventListener("change", calc); $("#cg").addEventListener("change", calc);
  $("#cadd").addEventListener("click", function () { var n = calc(); sumar($("#cg").value, n); toast("+" + n + " " + ITEM[$("#cg").value].name.replace(/^Taco/, "tacos")); });
  calc();

  /* ---------- elige por mí ---------- */
  var claves = Object.keys(ITEM).filter(function (k) { return ITEM[k].cat !== "bebidas" && ITEM[k].price != null; }), elegido = null;
  $("#pbtn").addEventListener("click", function () {
    var i = 0, vueltas = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 12;
    (function gira() {
      elegido = claves[Math.floor(Math.random() * claves.length)];
      $("#pick").textContent = ITEM[elegido].name;
      if (++i < vueltas) setTimeout(gira, 40 + i * 12);
      else { $("#pick").textContent = ITEM[elegido].name + " · " + peso(ITEM[elegido].price); $("#padd").hidden = false; }
    })();
  });
  $("#padd").addEventListener("click", function () { if (elegido) { sumar(elegido, 1); toast("+1 " + ITEM[elegido].name); } });

  /* ---------- visita ---------- */
  $("#suc").innerHTML = NEGOCIO.sucursales.map(function (s) {
    return "<li><b>" + esc(s.nombre) + '</b><a href="' + s.maps + '" target="_blank" rel="noopener">Ver en Google Maps</a></li>';
  }).join("");
  $("#feria").textContent = NEGOCIO.feria;

  /* ---------- toast ---------- */
  var tt;
  function toast(s) { var t = $("#toast"); t.textContent = s; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 1800); }

  pintarOrden();
})();
