/* Inicio y tarjeta: caras que se encienden, calculadora, compartir y voltear. Todo se lee también sin este archivo. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* Las siete caras */
  var caras = [].slice.call(document.querySelectorAll(".cara")), facetas = [].slice.call(document.querySelectorAll(".faceta"));
  if (caras.length && "IntersectionObserver" in window) {
    var zona = $(".caras");
    zona.classList.add("viva");
    var activa = function (i) {
      facetas.forEach(function (f, k) {
        f.classList.toggle("activa", k === i);
        if (k <= i) f.classList.add("vista");
        if (k === i) f.setAttribute("aria-current", "true"); else f.removeAttribute("aria-current");
      });
      caras.forEach(function (c, k) { c.classList.toggle("activa", k === i); });
    };
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) activa(caras.indexOf(e.target)); });
    }, { rootMargin: "-55% 0px -40% 0px" });
    caras.forEach(function (c) { ojo.observe(c); });
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on) { activa(6); facetas.forEach(function (f) { f.classList.remove("activa"); f.removeAttribute("aria-current"); }); }
      zona.classList.toggle("entero", on);
    }, { rootMargin: "0px 0px -30% 0px" }).observe($("#completo"));
  }

  /* El rubí de la portada se abre al bajar */
  var hero = $(".hero .gema");
  if (hero && !quieto) {
    var pend = false;
    addEventListener("scroll", function () {
      if (pend) return;
      pend = true;
      requestAnimationFrame(function () { pend = false; hero.style.setProperty("--abre", Math.min(3, scrollY / 160).toFixed(3)); });
    }, { passive: true });
  }

  /* Dinero dormido */
  var f = $("#calc");
  if (f) {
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
      for (var i = 0; i < c; i++) { var x = document.createElement("i"); if (i < v) x.className = "v"; l.append(x); }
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
