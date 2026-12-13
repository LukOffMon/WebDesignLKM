/* Rojo 87 · Suite: armador de paquete. Todo en el navegador, sin servidor. */
(function () {
  "use strict";
  var WA = "https://wa.me/524492094034?text=";
  var fmt = function (n) { return "$" + Math.round(n).toLocaleString("es-MX"); };
  var $ = function (s) { return document.querySelector(s); };

  document.querySelectorAll("[data-imprimir]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });

  var form = $("#armador"), out = $("#total");
  if (!form || !out) return;

  var PLANES = { carta: ["Carta", 290], servicio: ["Servicio", 690], completo: ["Completo", 1290], cadena: ["Cadena", 990] };

  function num(id, min, max) {
    var v = parseInt($(id).value, 10);
    if (isNaN(v)) v = min;
    return Math.min(max, Math.max(min, v));
  }
  function marcado(v) { return !!form.querySelector('input[name=mod][value="' + v + '"]:checked'); }

  function calcular() {
    var mes = 0, altaMin = 0, altaMax = 0, lineas = [], avisos = [], cotizar = false;
    var plan = form.querySelector("input[name=r87]:checked").value;
    var completo = plan === "completo" || plan === "cadena";

    if (PLANES[plan]) {
      var p = PLANES[plan], m = p[1];
      if (plan === "cadena") { var s = num("#sucursales", 3, 50); m = p[1] * s; lineas.push("Rojo 87 Cadena · " + s + " sucursales · " + fmt(m) + " al mes"); }
      else lineas.push("Rojo 87 " + p[0] + " · " + fmt(m) + " al mes");
      mes += m;
      avisos.push("Rojo 87: el primer mes cuesta $20 con todas las luces.");
    }
    if (marcado("voztrella")) {
      mes += 190; altaMin += 490; altaMax += 490;
      lineas.push("Voztrella · $490 de alta + $190 al mes");
      if (completo) avisos.push("Rojo 87 " + PLANES[plan][0] + " ya trae reseñas y lealtad; Voztrella suma la placa de voz. Confírmalo antes de pagar ambos.");
      if (marcado("alumbria")) avisos.push("Voztrella tiene un plan con reporte de Alumbria a $390 al mes. Pregunta si te conviene más que llevar los dos por separado.");
    }
    if (marcado("veraspei")) {
      var v = parseInt($("#veraspei-plan").value, 10);
      mes += v; lineas.push("Veraspei " + (v === 249 ? "con Clabeo incluido" : "sobre Clabeo") + " · " + fmt(v) + " al mes");
    }
    if (marcado("sillaviva")) {
      var sil = num("#sillas", 1, 30), ms = 290 + 90 * (sil - 1);
      mes += ms; lineas.push("Sillaviva · " + sil + (sil === 1 ? " silla" : " sillas") + " · " + fmt(ms) + " al mes");
      if (completo) avisos.push("Rojo 87 " + PLANES[plan][0] + " ya trae la agenda de mesas. Sillaviva es para citas por silla o por persona; llévalo solo si también das citas.");
    }
    if (marcado("vitrinalo")) {
      if ($("#vitrinalo-plan").value === "autos") { mes += 490; cotizar = true; lineas.push("Vitrinalo para lotes de autos · $490 al mes · alta por cotizar"); }
      else { mes += 290; altaMin += 1500; altaMax += 2500; lineas.push("Vitrinalo · $1,500 a $2,500 de alta + $290 al mes"); }
    }
    if (marcado("alumbria")) {
      mes += 390; altaMin += 1500; altaMax += 1500;
      lineas.push("Alumbria · $1,500 de diagnóstico + $390 al mes");
    }
    if (marcado("veladin")) {
      var vd = parseInt($("#veladin-plan").value, 10);
      mes += vd; lineas.push("Veladín " + (vd === 1990 ? "con IA" : "básico") + " · " + fmt(vd) + " al mes");
      if (completo) avisos.push("Rojo 87 " + PLANES[plan][0] + " ya trae el Concierge de WhatsApp para tu restaurante. Veladín conviene si tienes otro negocio que atiende citas.");
    }

    var alta = altaMin === altaMax ? fmt(altaMin) : fmt(altaMin) + " a " + fmt(altaMax);
    if (cotizar) alta += " + alta por cotizar";

    var vacio = !lineas.length;
    var texto = "Hola, me interesa Rojo 87 y sus luces nuevas para mi negocio." +
      (vacio ? "" : " Mi paquete: " + lineas.join("; ") + ". Total de lista: " + fmt(mes) + " al mes y " + alta + " de alta.");

    out.innerHTML =
      '<div class="cifras"><div><span class="etq">Mensual</span><span class="num">' + fmt(mes) + '</span></div>' +
      '<div><span class="etq">Altas, una sola vez</span><span class="num">' + alta + "</span></div></div>" +
      (vacio ? "<p>Elige un plan o una luz para ver tu total.</p>" : "<ul>" + lineas.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul>") +
      (avisos.length ? '<div class="avisos"><b>Ojo:</b><ul>' + avisos.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul></div>" : "") +
      "<p style=\"margin-top:12px;font-size:.9rem\">Suma de precios de lista en MXN, sin impuestos. No incluye descuentos por paquete: si aplica alguno, te lo decimos por WhatsApp.</p>" +
      '<a class="boton" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(texto) + '">Mandar este paquete por WhatsApp</a>';
  }

  form.addEventListener("input", calcular);
  form.addEventListener("change", calcular);
  calcular();
})();
