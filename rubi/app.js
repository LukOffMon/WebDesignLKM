/* Inicio y tarjeta: caras que se encienden, calculadora, compartir y voltear. Todo se lee también sin este archivo. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };

  document.querySelectorAll("[data-compartir]").forEach(function (b) {
    b.hidden = false;
    var txt = b.textContent;
    b.onclick = function () {
      var url = document.querySelector("link[rel=canonical]").href;
      var d = { title: document.title, text: "Rubí surte tiendas en Aguascalientes: por pieza, sin compra mínima y con envío gratis.", url: url };
      if (navigator.share) return navigator.share(d).catch(function () {});
      var avisa = function (t) { b.textContent = t; setTimeout(function () { b.textContent = txt; }, 2200); };
      if (!navigator.clipboard) return void prompt("Copia el enlace:", url);
      navigator.clipboard.writeText(d.text + " " + url).then(function () { avisa("Enlace copiado"); }, function () { prompt("Copia el enlace:", url); });
    };
  });

  /* Los enlaces funcionan sin JS. Al activarlos aquí cambian solo la presentación indicada. */
  var faltas = Array.from(document.querySelectorAll(".falta"));
  if (faltas.length) {
    var pedido, clave = "rubi-lista";
    var indice = function (d) {
      return pedido.lineas.findIndex(function (l) { return l.n === d.n && l.o === d.o && l.u === "pieza"; });
    };
    function refleja(guardado) {
      var ids = [];
      faltas.forEach(function (b) {
        var d = b.dataset, l = pedido.lineas[indice(d)], n = l ? l.c : 0;
        b.setAttribute("aria-pressed", !!n);
        b.setAttribute("aria-label", (n ? "Quitar de tu lista: " : "Agregar a tu lista: ") + d.n + ", " + d.o);
        b.querySelector(".rotulo").textContent = n ? n + (n === 1 ? " pieza" : " piezas") : d.falta;
        if (n) ids.push(d.id);
      });
      var n = pedido.lineas.length;
      $("#mi-lista").hidden = !n;
      document.body.classList.toggle("con-lista", !!n);
      $("#resumen").textContent = n === 1 ? "1 producto en tu lista" : n + " productos en tu lista";
      $("#abrir").href = "catalogo/#lista" + (guardado ? "" : "=" + ids.join(","));
    }
    function leePedido() {
      try {
        var g = JSON.parse(localStorage.getItem(clave));
        pedido = g && Array.isArray(g.lineas) && g.lineas.every(function (l) { return l && typeof l.n === "string"; }) ? g : null;
      } catch (e) { if (pedido) return; }
      if (!pedido) pedido = { datos: {}, lineas: [] };
      refleja(true);
    }
    faltas = faltas.map(function (a) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = a.className;
      Object.assign(b.dataset, a.dataset);
      b.append.apply(b, Array.from(a.childNodes));
      var d = b.dataset;
      d.falta = b.querySelector(".rotulo").textContent;
      b.onclick = function () {
        var i = indice(d);
        if (i < 0) pedido.lineas.push({ n: d.n, o: d.o, c: 1, u: "pieza" });
        else pedido.lineas.splice(i, 1);
        var guardado = false;
        try { localStorage.setItem(clave, JSON.stringify(pedido)); guardado = true; } catch (e) {}
        refleja(guardado);
      };
      a.replaceWith(b);
      return b;
    });
    leePedido();
    addEventListener("pageshow", function (e) { if (e.persisted) leePedido(); });
    addEventListener("storage", function (e) { if (!e.key || e.key === clave) leePedido(); });
  }

  var caras = Array.from(document.querySelectorAll(".cara"));
  if (caras.length) {
    var zona = $(".caras"), grupos = [".faceta", ".preguntas a"].map(function (s) { return Array.from(zona.querySelectorAll(s)); });
    var grande = matchMedia("(min-width: 62rem)");
    function activa(i) {
      grupos.forEach(function (grupo) {
        grupo.forEach(function (f,k) {
          f.classList.toggle("activa", k === i);
          if (k === i) f.setAttribute("aria-current","true"); else f.removeAttribute("aria-current");
        });
      });
      caras.forEach(function (c,k) { c.classList.toggle("activa", k === i); });
    }
    grupos.forEach(function (grupo) {
      grupo.forEach(function (f,i) {
        f.onclick = function (e) { e.preventDefault(); activa(i); };
        f.onkeydown = function (e) {
          if (!/^Arrow(Up|Left|Down|Right)$/.test(e.key)) return;
          e.preventDefault();
          var k = (i + (/Up|Left/.test(e.key) ? -1 : 1) + caras.length) % caras.length;
          activa(k);
          grupo[k].focus();
        };
      });
    });
    activa(Math.max(0, caras.findIndex(function (c) { return "#" + c.id === location.hash; })));
    zona.classList.add("viva");
    $(".respuestas").setAttribute("aria-live", "polite");
    if ("IntersectionObserver" in window) {
      var ojo = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) { if (e.isIntersecting && !grande.matches) activa(caras.indexOf(e.target)); });
      }, { rootMargin: "-40% 0px -40% 0px" });
      caras.forEach(function (c) { ojo.observe(c); });
      var calle = new IntersectionObserver(function (entradas) {
        if (entradas[0].isIntersecting) { $(".ruta").classList.add("pasa"); calle.disconnect(); }
      }, { threshold: .3 });
      calle.observe($(".ruta"));
    }
  }

  /* Dinero dormido */
  var f = $("#calc");
  if (f) {
    var lata = $("#latas i");
    f.hidden = false;
    var pesos = function (n) { return "$" + n.toLocaleString("es-MX", { maximumFractionDigits: n % 1 ? 2 : 0 }); };
    var lee = function (c) { var n = parseFloat(c.value); return n >= +c.min && n <= +c.max ? (c.step === "1" ? Math.round(n) : n) : null; };
    /* Los trozos impares van en negritas. */
    var nodo = function (partes) {
      var r = $("#calc-r");
      r.textContent = "";
      partes.forEach(function (p, i) { if (i % 2) { var b = document.createElement("b"); b.textContent = p; r.append(b); } else r.append(p); });
    };
    f.onsubmit = function (e) { e.preventDefault(); };
    f.oninput = function () {
      var p = lee(f.precio), c = lee(f.caja), v = lee(f.venta);
      if (p === null || c === null || v === null) return nodo(["Revisa los números: el costo va de $1 a $5,000, la caja de 2 a 96 piezas y la venta de 1 a 96."]);
      var s = Math.ceil(c / v), l = $("#latas");
      l.textContent = "";
      for (var i = 0; i < c; i++) { var x = lata.cloneNode(true); x.classList.toggle("v", i < v); l.append(x); }
      if (v >= c) return nodo(["Vendes la caja de " + c + " completa en una semana o menos. Aquí ", "te conviene cotizar la caja", ": nada se queda dormido."]);
      nodo(["Con una caja de " + c + " piezas de " + pesos(p) + " pagas ", pesos(p * c), " hoy y tardas ", s + " semanas", " en venderla. Si surtes solo " + (v === 1 ? "la" : "las " + v) + " de esta semana pagas ", pesos(p * v), " y te quedan ", pesos(p * (c - v)), " para llenar otros huecos."]);
    };
  }

  /* Tarjeta */
  var v = $("#voltear");
  if (v) {
    v.hidden = false;
    var carta = $("#carta"), reverso = $(".tj-r"), frente = $(".tj-f");
    carta.classList.add("gira");
    reverso.setAttribute("aria-hidden", "true");
    var gira = function () {
      var on = carta.classList.toggle("vuelta");
      v.setAttribute("aria-pressed", on);
      v.textContent = on ? "Ver el frente" : "Voltear para mostrar el QR";
      reverso.setAttribute("aria-hidden", !on);
      frente.setAttribute("aria-hidden", on);
    };
    v.onclick = gira;
    carta.onclick = gira;
  }

  if ("serviceWorker" in navigator) navigator.serviceWorker.register(document.body.classList.contains("inicio") ? "sw.js" : "../sw.js").catch(function () {});
})();
