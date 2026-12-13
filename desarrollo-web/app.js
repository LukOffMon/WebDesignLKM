/* Desarrollo web LKM’r: diagnóstico del entorno. Usa las reglas de herramientas.js; todo corre en el navegador. */
(function () {
  "use strict";
  var L = window.LKMR, form = document.getElementById("form-entorno"), out = document.getElementById("resultado");
  if (!L || !form || !out) return;
  var WA = "https://wa.me/524492094034?text=";
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var TIPO = { sitio: "del sitio", servicio: "servicio" };
  var ultimo = null;

  /* Formulario a partir de PREGUNTAS, agrupado. */
  var grupos = [], html = "";
  L.PREGUNTAS.forEach(function (q) { if (grupos.indexOf(q.grupo) < 0) grupos.push(q.grupo); });
  grupos.forEach(function (g) {
    html += "<fieldset><legend>" + esc(g) + "</legend>";
    L.PREGUNTAS.filter(function (q) { return q.grupo === g; }).forEach(function (q) {
      var id = "e-" + q.k, c = '<div class="campo" data-campo="' + q.k + '"><label for="' + id + '">' + esc(q.texto) + "</label>";
      if (q.tipo === "texto") c += '<input type="text" id="' + id + '" name="' + q.k + '" placeholder="Opcional" autocomplete="off">';
      else if (q.tipo === "num") c += '<input type="number" id="' + id + '" name="' + q.k + '" min="' + q.min + '" max="' + q.max + '" value="' + q.def + '">';
      else {
        var ops = q.tipo === "sn" ? L.SN : q.op;
        c += '<select id="' + id + '" name="' + q.k + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (q.tipo === "sn" && o[0] === "" ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
      }
      html += c + "</div>";
    });
    html += "</fieldset>";
  });
  form.innerHTML = html;
  var presu = form.elements.presupuesto; if (presu) presu.value = "1500";

  function leer() {
    var e = {};
    L.PREGUNTAS.forEach(function (q) {
      var el = form.elements[q.k]; if (!el) return;
      e[q.k] = q.tipo === "num" ? Math.max(q.min, Math.min(q.max, parseInt(el.value, 10) || q.def)) : el.value;
    });
    return e;
  }
  function escribir(e) {
    L.PREGUNTAS.forEach(function (q) {
      var el = form.elements[q.k]; if (!el) return;
      el.value = e[q.k] == null ? (q.tipo === "num" ? q.def : "") : e[q.k];
    });
    calcular();
  }

  function lista(xs, conCosto) {
    if (!xs.length) return "<p>Ninguna.</p>";
    return '<ul class="res-lista">' + xs.map(function (i) {
      return "<li><b>" + esc(i.nombre + (i.detalle ? " · " + i.detalle : "")) + '</b><span class="tipo">' + TIPO[i.tipo] + "</span><br>" + esc(i.razon) +
        (conCosto && i.tipo === "servicio" ? '<span class="costo">' + esc(L.costo(i)) + "</span>" : "") +
        (conCosto && i.estadoReal ? '<span class="hoy"><span class="er er-' + i.estadoReal + '">' + esc(L.ESTADO_TXT[i.estadoReal]) + "</span> Hoy: " + esc(i.hoy) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }

  function calcular() {
    var e = leer();
    var sillas = form.querySelector('[data-campo="sillas"]'); if (sillas) sillas.hidden = e.citas !== "si";
    var r = ultimo = L.asignar(e);
    var por = function (est) { return r.items.filter(function (i) { return i.estado === est && i.tipo !== "base"; }); };
    var alta = r.altaMin === r.altaMax ? L.fmt(r.altaMin) : L.fmt(r.altaMin) + " a " + L.fmt(r.altaMax);
    var ap = por("aplica"), de = por("despues"), no = por("no");
    out.innerHTML =
      '<h3 class="oculto-visual">Resultado del diagnóstico</h3>' +
      '<div class="res-cifras"><div><span class="etq">Aplican</span><span class="val">' + ap.length + "</span></div>" +
      '<div><span class="etq">Servicios al mes</span><span class="val">' + L.fmt(r.mensual) + "</span></div>" +
      '<div><span class="etq">Altas</span><span class="val">' + alta + "</span></div></div>" +
      '<p style="margin-top:10px;font-size:.85rem;color:#C9CDD3">Más la base de todo sitio: sitio rápido, SEO local y para IA, WhatsApp armado y ficha. El desarrollo del sitio se cotiza aparte.</p>' +
      '<div class="res-grupo"><h3><span class="pill pill-aplica">Aplica</span> ' + ap.length + "</h3>" + lista(ap, true) + "</div>" +
      '<div class="res-grupo"><h3><span class="pill pill-despues">Conviene después</span> ' + de.length + "</h3>" + lista(de, true) + "</div>" +
      '<div class="res-grupo res-no"><h3><span class="pill pill-no">No aplica</span> ' + no.length + "</h3>" + lista(no, false) + "</div>" +
      (r.porConfirmar.length ? '<div class="res-pend"><b>Por confirmar (' + r.porConfirmar.length + "):</b><ul>" + r.porConfirmar.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>" : "") +
      '<div class="res-acciones"><a class="boton boton-chico" target="_blank" rel="noopener" href="' + WA + encodeURIComponent(resumen(r)) + '">Mandar resumen por WhatsApp</a>' +
      '<button type="button" class="boton boton-chico boton-claro" data-accion="copiar">Copiar ficha</button>' +
      '<button type="button" class="boton boton-chico boton-claro" data-accion="json">Descargar entorno.json</button></div>' +
      '<p class="res-estado" role="status"></p>';
  }

  function resumen(r) {
    var n = r.entorno.negocio ? " (" + r.entorno.negocio + ")" : "";
    var ap = r.items.filter(function (i) { return i.estado === "aplica" && i.tipo !== "base"; }).map(function (i) { return i.nombre + (i.detalle ? " " + i.detalle : ""); });
    return "Hola, me interesa un sitio web de LKM’r para mi negocio" + n + ". Mi diagnóstico: " + (L.GIROS[r.entorno.giro] || "") +
      ". Aplican: " + ap.join(", ") + ". Servicios: " + L.fmt(r.mensual) + " al mes.";
  }

  function avisar(t) { var s = out.querySelector(".res-estado"); if (s) s.textContent = t; }
  function bajar(nombre, texto, tipo) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
    a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  out.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-accion]"); if (!b || !ultimo) return;
    if (b.dataset.accion === "copiar") {
      var md = L.ficha(ultimo);
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(md).then(function () { avisar("Ficha copiada en Markdown."); }, function () { bajar("HERRAMIENTAS.md", md, "text/markdown"); avisar("Se descargó la ficha."); });
      else { bajar("HERRAMIENTAS.md", md, "text/markdown"); avisar("Se descargó la ficha."); }
    } else {
      bajar("entorno.json", JSON.stringify(ultimo.entorno, null, 2) + "\n", "application/json");
      avisar("Se descargó entorno.json: con él se arma la ficha del sitio.");
    }
  });

  document.getElementById("ejemplos").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-ejemplo]"); if (!b) return;
    fetch("ejemplos/" + b.dataset.ejemplo + ".json").then(function (r) { return r.json(); }).then(function (e) {
      document.querySelectorAll("[data-ejemplo]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      escribir(e);
    }).catch(function () { avisar("No se pudo cargar el ejemplo."); });
  });
  document.querySelectorAll("[data-ejemplo]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });

  form.addEventListener("input", calcular);
  form.addEventListener("change", calcular);
  calcular();
})();
