(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, raiz = document.documentElement;
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var URL_TARJETA = "https://lukoffmon.github.io/WebDesignLKM/mk-abogados/tarjeta/";
  var tarjeta = $("#tarjeta"), platillos = document.querySelectorAll(".frente .platillo");

  /* ---------- La balanza del sello: dos péndulos con peso, no un vaivén en bucle ---------- */
  var pend = [{ a: 0, v: 0 }, { a: 0, v: 0 }], corre = false, antes = 0;
  function paso(t) {
    var dt = Math.min(.032, (t - antes) / 1000 || .016), viva = false; antes = t;
    pend.forEach(function (p, i) {
      p.v += (-58 * p.a - 2.1 * p.v) * dt; p.a += p.v * dt;
      p.a = Math.max(-13, Math.min(13, p.a));
      if (Math.abs(p.a) > .03 || Math.abs(p.v) > .1) viva = true; else { p.a = 0; p.v = 0; }
      platillos[i].setAttribute("transform", "rotate(" + p.a.toFixed(2) + ")");
    });
    if (viva) requestAnimationFrame(paso); else corre = false;
  }
  function empujar(f) {
    if (quieto) return;
    pend[0].v += f; pend[1].v += f * .86;
    if (!corre) { corre = true; antes = performance.now(); requestAnimationFrame(paso); }
  }

  /* ---------- Cargando (2 s): balanza desequilibrada → equilibrio → MK → sello ---------- */
  function entrada(fin) {
    var c = $("#carga"), s = $("#cSello"), el = {}, t0 = null, sello = false, listo = false;
    ["cAros", "cMkR", "cColR", "cFiel", "cBrazo", "cP0", "cP1", "cH0", "cH1", "cNudo"].forEach(function (i) { el[i] = $("#" + i); });
    var tramo = function (t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); };
    var suave = function (x) { return 1 - Math.pow(1 - x, 3); };
    function cuadro(t) {
      var col = suave(tramo(t, 0, 420)), brazo = suave(tramo(t, 160, 520)), mk = suave(tramo(t, 1080, 1420)), sel = tramo(t, 1380, 1600);
      el.cColR.setAttribute("y", 280 - 680 * col);
      el.cFiel.setAttribute("opacity", tramo(t, 330, 480));
      // el brazo oscila y se detiene justo a la mitad
      var g = t < 1120 ? 24 * Math.exp(-t / 360) * Math.cos(t / 112) * brazo : 0, r = g * Math.PI / 180;
      el.cBrazo.setAttribute("transform", "rotate(" + g.toFixed(2) + " 0 -212) translate(0 -212) scale(" + brazo + " 1) translate(0 212)");
      el.cBrazo.setAttribute("opacity", 1 - mk);
      [-1, 1].forEach(function (l, i) {
        var x = l * 209 * brazo * Math.cos(r), yb = -208 + l * 209 * brazo * Math.sin(r), y = yb + 162;
        el["cP" + i].setAttribute("opacity", brazo);
        el["cP" + i].lastChild.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
        el["cH" + i].setAttribute("d", "M" + x.toFixed(1) + " " + yb.toFixed(1) + "V" + (y + 44).toFixed(1));
        el["cH" + i].setAttribute("opacity", 1 - mk);
      });
      el.cMkR.setAttribute("x", -36 - 214 * mk); el.cMkR.setAttribute("width", mk ? 72 + 428 * mk : 0);
      el.cNudo.setAttribute("opacity", tramo(t, 1340, 1440));
      // el sello cae sobre la MK
      var k = 1 + .32 * (1 - sel * sel * sel);
      el.cAros.setAttribute("transform", "scale(" + k.toFixed(3) + ")"); el.cAros.setAttribute("opacity", sel);
      var golpe = t > 1600 ? .035 * Math.exp(-(t - 1600) / 70) : 0;
      s.style.transform = golpe > .001 ? "scale(" + (1 - golpe) + ")" : "";
      c.style.setProperty("--lema", tramo(t, 620, 950));
    }
    function salir() {
      if (sello) return; sello = true; cuadro(5000);
      // el mismo sello viaja a su lugar en la tarjeta
      var a = s.getBoundingClientRect(), b = tarjeta.getBoundingClientRect(), k = b.width * (524 / 1800) * (572 / 570) / a.width;
      var dx = b.left + b.width * .5 - (a.left + a.width / 2), dy = b.top + b.height * .384 - (a.top + a.height / 2);
      s.style.transition = "transform .7s cubic-bezier(.6, 0, .15, 1)"; c.style.transition = "opacity .2s";
      s.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + k + ")";
      raiz.classList.add("sale"); raiz.style.setProperty("--trazo", "0%");
      var i = performance.now();
      (function velo(t) { var x = Math.max(0, Math.min(1, (t - i) / 560)); c.style.setProperty("--velo", 1 - x); c.style.setProperty("--lema", Math.max(0, 1 - x * 3)); if (x < 1) requestAnimationFrame(velo); })(i);
      setTimeout(function () { if (listo) return; listo = true; raiz.classList.remove("cargando", "sale"); fin(); }, 710);
    }
    c.addEventListener("click", salir); // un toque la salta
    cuadro(0);
    requestAnimationFrame(function lazo(t) {
      if (sello) return;
      if (t0 === null) t0 = t;
      if (t - t0 >= 2000) return salir();
      cuadro(t - t0); requestAnimationFrame(lazo);
    });
    setTimeout(salir, 3200); // si la pestaña estaba en segundo plano, no se queda atorada
  }
  function firmar() {
    var i = performance.now();
    (function f(t) { var x = Math.max(0, Math.min(1, (t - i) / 1100)); raiz.style.setProperty("--trazo", (100 * (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)) + "%"); if (x < 1) requestAnimationFrame(f); })(i);
    empujar(46);
  }
  if (raiz.classList.contains("cargando")) entrada(firmar);

  /* ---------- Voltear, inclinar y luz ---------- */
  function voltear() {
    var v = tarjeta.classList.toggle("volteada");
    tarjeta.setAttribute("aria-pressed", String(v));
    if (!v) empujar(60);
  }
  tarjeta.addEventListener("click", voltear);
  tarjeta.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); voltear(); } });
  $("#bVoltear").addEventListener("click", voltear);
  function inclinar(x, y) { // x, y de -1 a 1
    tarjeta.style.setProperty("--ry", (x * 9).toFixed(2) + "deg"); tarjeta.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
    tarjeta.style.setProperty("--lx", (50 + x * 45) + "%"); tarjeta.style.setProperty("--ly", (30 + y * 50) + "%");
  }
  if (!quieto) {
    var xa = null, escena = $("#escena");
    escena.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = escena.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
      tarjeta.classList.add("sigue"); inclinar(x, y);
      if (xa !== null) empujar((xa - x) * 60); xa = x;
    });
    escena.addEventListener("pointerleave", function () { tarjeta.classList.remove("sigue"); ["--rx", "--ry", "--lx", "--ly"].forEach(function (p) { tarjeta.style.removeProperty(p); }); xa = null; });
    // En Android la tarjeta sigue al teléfono; en iPhone pediría permiso y no vale la pena interrumpir
    if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission && matchMedia("(pointer: coarse)").matches) {
      var g0 = null, b0 = null, ga = null;
      addEventListener("deviceorientation", function (e) {
        if (e.gamma === null) return;
        if (g0 === null) { g0 = ga = e.gamma; b0 = e.beta; }
        g0 += (e.gamma - g0) * .01; b0 += (e.beta - b0) * .01;
        var lim = function (v) { return Math.max(-1, Math.min(1, v / 22)); };
        tarjeta.classList.add("sigue"); inclinar(lim(e.gamma - g0), lim(e.beta - b0));
        if (Math.abs(e.gamma - ga) > .25) empujar((ga - e.gamma) * 2.6); ga = e.gamma;
      });
    }
  }

  /* ---------- Acciones ---------- */
  var reloj;
  function avisar(t) { var el = $("#toast"); el.textContent = t; el.classList.add("ver"); clearTimeout(reloj); reloj = setTimeout(function () { el.classList.remove("ver"); }, 2600); }
  function copiar(t, aviso) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { avisar(aviso); }, function () { prompt("Copie:", t); }); else prompt("Copie:", t);
  }
  var dlg = $("#dQr");
  $("#bQr").addEventListener("click", function () { dlg.showModal(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  $("#bCompartir").addEventListener("click", function () {
    if (navigator.share) navigator.share({ title: "Markos Tiberio Macías Ponce · MK Firma de Abogados", url: URL_TARJETA }).catch(function () {});
    else copiar(URL_TARJETA, "Enlace copiado");
  });
  $("#bCedula").addEventListener("click", function () { copiar("4104522", "Cédula copiada: péguela en el registro de la SEP"); });
  $("#aVcf").addEventListener("click", function () { avisar("Abra el archivo para guardar el contacto"); });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
