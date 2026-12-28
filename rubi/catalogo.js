/* Catálogo: tocar, buscar, leer el cuaderno y mandar la lista. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, C = window.RUBI, L = window.LISTA;
  var CLAVE = "rubi-lista", prods = L.productos(C.CATALOGO), porId = {}, porNombre = {}, lineas = [], datos = {};
  prods.forEach(function (p) { porId[p.id] = p; porNombre[p.nombre] = p; });

  function tope(n) { return Math.max(1, Math.min(999, Math.round(+n) || 1)); }
  function nombre(l) { return porId[l.id] ? porId[l.id].nombre : l.texto; }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  /* Se guarda por nombre: los id cambian si se agrega un producto al catálogo. */
  try {
    var g = JSON.parse(localStorage.getItem(CLAVE) || "null");
    if (g && Array.isArray(g.lineas)) {
      datos = g.datos || {};
      lineas = g.lineas.map(function (l) {
        var p = porNombre[l.n];
        return { id: p ? p.id : "", texto: String(l.n || "").slice(0, 80), opcion: p && p.opciones.indexOf(l.o) >= 0 ? l.o : "", cant: tope(l.c), unidad: String(l.u || "pieza") };
      }).filter(function (l) { return l.texto; });
    }
  } catch (e) { /* sin almacenamiento la lista vive mientras la página esté abierta */ }
  function salva() {
    try { localStorage.setItem(CLAVE, JSON.stringify({ datos: datos, lineas: lineas.map(function (l) { return { n: nombre(l), o: l.opcion, c: l.cant, u: l.unidad }; }) })); } catch (e) { /* igual que arriba */ }
  }

  function agrega(n) {
    var l = lineas.filter(function (x) { return x.id === n.id && x.opcion === n.opcion && x.unidad === n.unidad && (n.id || x.texto === n.texto); })[0];
    if (l) l.cant = tope(l.cant + n.cant); else lineas.push(n);
  }

  /* Las presentaciones se vuelven botones */
  document.querySelectorAll(".op").forEach(function (s) {
    var id = s.closest("li").dataset.id, o = s.dataset.o, b = el("button", "op");
    b.type = "button"; b.dataset.id = id; b.dataset.o = o;
    b.onclick = function () { agrega({ id: id, opcion: o, cant: 1, unidad: porId[id].unidad }); pinta();
      var dibujo = b.closest("li").querySelector("img");
      if (dibujo.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) dibujo.animate([{ transform: "translateY(0)" }, { transform: "translateY(-15%) rotate(-7deg)" }, { transform: "translateY(0)" }], 320); };
    s.replaceWith(b);
  });

  function pinta() {
    salva();
    document.querySelectorAll("button.op").forEach(function (b) {
      var o = b.dataset.o, n = lineas.reduce(function (s, l) { return s + (l.id === b.dataset.id && l.opcion === o ? l.cant : 0); }, 0);
      b.textContent = n ? (o || "En tu lista") + " × " + n : o || "Agregar";
      b.classList.toggle("on", !!n);
      b.setAttribute("aria-label", b.textContent + ", " + porId[b.dataset.id].nombre + (n ? ": agregar otro" : ": agregar"));
    });
    var n = lineas.length, ul = $("#lineas");
    $("#mi-lista").hidden = !n;
    document.body.classList.toggle("con-lista", !!n);
    $("#resumen").textContent = n === 1 ? "1 producto en tu lista" : n + " productos en tu lista";
    ul.textContent = "";
    if (!n) ul.append(el("li", "vacia", "Tu lista está vacía. Cierra y toca lo que te falta."));
    lineas.forEach(function (l) { ul.append(fila(l)); });
    mensaje();
  }

  function fila(l) {
    var li = el("li"), t = el("div", "ln"), p = porId[l.id], nom = nombre(l);
    t.append(el("b", "", nom));
    if (p && p.opciones.length) {
      var so = el("select");
      so.setAttribute("aria-label", "Presentación de " + nom);
      if (p.opciones.length > 1 || !l.opcion) so.append(new Option("La que tengan", ""));
      p.opciones.forEach(function (o) { so.append(new Option(o, o)); });
      so.value = l.opcion;
      so.onchange = function () { l.opcion = so.value; pinta(); };
      t.append(so);
    } else if (!p) t.append(el("small", "", "No está en el catálogo: se pregunta"));

    var c = el("div", "cant"), menos = el("button", "", "−"), mas = el("button", "", "+"), num = el("input"), su = el("select");
    menos.type = mas.type = "button";
    num.type = "number"; num.min = 1; num.max = 999; num.inputMode = "numeric"; num.value = l.cant;
    menos.setAttribute("aria-label", (l.cant === 1 ? "Quitar " : "Uno menos de ") + nom);
    mas.setAttribute("aria-label", "Uno más de " + nom);
    num.setAttribute("aria-label", "Cantidad de " + nom);
    su.setAttribute("aria-label", "Cómo lo quieres: " + nom);
    menos.onclick = function () { if (l.cant > 1) l.cant--; else lineas.splice(lineas.indexOf(l), 1); pinta(); };
    mas.onclick = function () { l.cant = tope(l.cant + 1); pinta(); };
    num.onchange = function () { l.cant = tope(num.value); pinta(); };
    var us = ["pieza", "paquete", "caja"];
    [l.unidad, p && p.unidad].forEach(function (u) { if (u && us.indexOf(u) < 0) us.push(u); });
    us.forEach(function (u) { su.append(new Option(L.unidadTxt(l.cant, u), u)); });
    su.value = l.unidad;
    su.onchange = function () { l.unidad = su.value; pinta(); };
    c.append(menos, num, mas, su);
    li.append(t, c);
    return li;
  }

  function mensaje() {
    var m = L.mensaje(lineas, datos, porId), a = $("#mandar");
    a.href = "https://wa.me/52" + C.NEGOCIO.whatsapp + "?text=" + encodeURIComponent(m);
    [a, $("#copiar"), $("#vaciar")].forEach(function (x) { x.hidden = !lineas.length; });
    return m;
  }

  /* Lista */
  var dlg = $("#dlg"), fd = $("#datos"), campos = ["tienda", "zona", "nota"];
  $("#abrir").onclick = function () { dlg.showModal(); };
  $("#cerrar").onclick = function () { dlg.close(); };
  dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); };
  campos.forEach(function (k) { fd[k].value = String(datos[k] || ""); });
  fd.oninput = function () { campos.forEach(function (k) { datos[k] = fd[k].value.trim(); }); salva(); mensaje(); };
  fd.onsubmit = function (e) { e.preventDefault(); };
  $("#copiar").onclick = function () {
    var b = this, m = mensaje(), aMano = function () { prompt("Copia tu lista:", m); };
    if (!navigator.clipboard) return aMano();
    navigator.clipboard.writeText(m).then(function () { b.textContent = "Lista copiada"; setTimeout(function () { b.textContent = "Copiar la lista"; }, 2000); }, aMano);
  };
  $("#vaciar").onclick = function () { if (confirm("¿Vaciar toda la lista?")) { lineas.length = 0; pinta(); dlg.close(); } };

  /* Cuaderno */
  function cuaderno(t) {
    var r = L.leer(t, prods), no = r.filter(function (l) { return !l.id; }), si = r.length - no.length, a = $("#aviso");
    if (!r.length) return;
    r.forEach(agrega);
    pinta();
    a.hidden = false;
    a.textContent = (si ? (si === 1 ? "Encontramos 1 producto. " : "Encontramos " + si + " productos. ") : "") +
      (no.length ? "No vimos en el catálogo: " + no.map(function (l) { return l.texto; }).join(", ") + ". Va en tu lista como pregunta." : "Revisa la lista antes de mandarla.");
    dlg.showModal();
  }
  $("#hoja").hidden = false;
  $("#f-hoja").onsubmit = function (e) { e.preventDefault(); cuaderno($("#l").value); $("#l").value = ""; };

  /* Buscador */
  var q = $("#q"), filas = [].slice.call(document.querySelectorAll("#cat li")).map(function (li) {
    var p = porId[li.dataset.id];
    return { li: li, t: L.limpia(p.nombre + " " + p.opciones.join(" ") + " " + p.grupo) };
  });
  $("#busca").hidden = false;
  q.oninput = function () {
    var ps = L.limpia(q.value).split(" ").filter(Boolean), n = 0;
    filas.forEach(function (f) { var ok = ps.every(function (p) { return f.t.indexOf(p) >= 0; }); f.li.hidden = !ok; if (ok) n++; });
    document.querySelectorAll(".grupo, .familia").forEach(function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
    $("#nada").hidden = !!n;
    if (ps.length && scrollY > $("#cat").offsetTop) $("#cat").scrollIntoView();
  };
  $("#pedir-otro").onclick = function () { cuaderno(q.value); q.value = ""; q.oninput(); };

  // El fragmento lleva solo identificadores si la portada no pudo guardar la lista.
  var entrada = /^#lista(?:=(p\d+(?:,p\d+)*))?$/.exec(location.hash);
  if (entrada && entrada[1]) new Set(entrada[1].split(",")).forEach(function (id) {
    var p = porId[id];
    if (p) agrega({ id: id, opcion: p.opciones[0] || "", cant: 1, unidad: p.unidad });
  });
  pinta();
  if (entrada) {
    history.replaceState(null, "", location.pathname + location.search);
    if (lineas.length) dlg.showModal();
  }
  var u = new URLSearchParams(location.search).get("l");
  if (u) { history.replaceState(null, "", location.pathname); cuaderno(u); }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js").catch(function () {});
})();
