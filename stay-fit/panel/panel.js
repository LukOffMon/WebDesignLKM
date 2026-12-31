(function () {
  "use strict";
  var S = STAYFIT, $ = function (i) { return document.getElementById(i); }, DEMO = /[?&]demo\b/.test(location.search);
  var clon = function (x) { return JSON.parse(JSON.stringify(x)); }, igual = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
  var token = "", base = null, idBase = 0, b = null, versiones = [], forma = null;
  var lee = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var pon = function (k, v) { if (DEMO) return; try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* sin almacenamiento: dura mientras esté abierto */ } };

  function el(t, p, h) {
    var n = document.createElement(t);
    Object.keys(p || {}).forEach(function (k) { if (k === "text") n.textContent = p[k]; else if (k === "class") n.className = p[k]; else if (k.slice(0, 2) === "on") n[k] = p[k]; else if (p[k] !== false) n.setAttribute(k, p[k] === true ? "" : p[k]); });
    (h || []).forEach(function (x) { if (x) n.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
    return n;
  }
  var boton = function (t, f, c) { return el("button", { type: "button", class: "btn " + (c || ""), text: t, onclick: f }); };
  var hoy = function () { return SF.ahora().fecha; };
  var idNuevo = function () { return "x" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); };

  /* ---------- Servidor (o práctica, que vive solo en la memoria) ---------- */
  var demo = [{ id: 1, datos: clon(S.datos), creado: new Date().toISOString() }];
  function practica(f, p) {
    if (f === "panel") return { ok: true, versiones: clon(demo) };
    if (f === "guardar") { demo.unshift({ id: demo[0].id + 1, datos: clon(p.p_datos), creado: new Date().toISOString() }); return { ok: true, id: demo[0].id }; }
    return { ok: true, token: "demo" };
  }
  function pide(f, p) {
    if (DEMO) return Promise.resolve(practica(f, p));
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 15000);
    return fetch(S.api + "stayfit_" + f, { method: "POST", signal: c.signal, headers: { apikey: S.llave, "Content-Type": "application/json" }, body: JSON.stringify(p) })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); }).finally(function () { clearTimeout(t); });
  }
  var SIN_RED = "No hay conexión con el servidor. No se publicó nada. Revisa tu internet e intenta otra vez.";

  var reloj;
  function brindis(t, accion, f) {
    var n = $("brindis"); n.textContent = ""; n.appendChild(el("span", { text: t }));
    if (accion) n.appendChild(el("button", { type: "button", text: accion, onclick: function () { n.classList.remove("ver"); f(); } }));
    n.classList.add("ver"); clearTimeout(reloj); reloj = setTimeout(function () { n.classList.remove("ver"); }, accion ? 12000 : 4500);
  }

  /* ---------- Cambios pendientes ---------- */
  function pie() {
    var n = b && base ? SF.cambios(base, b).length : 0;
    $("pie").hidden = !n || !token; $("pie-t").textContent = n === 1 ? "1 cambio sin publicar" : n + " cambios sin publicar";
    if (b && base) pon("stayfit-borrador", n ? JSON.stringify({ base: base, datos: b }) : "");
  }
  /* Junta mi borrador con lo que alguien más publicó: solo se conservan las partes que yo toqué. */
  function junta(viejo, mio, nuevo) { var r = clon(nuevo); Object.keys(Object.assign({}, nuevo, mio)).forEach(function (k) { if (igual(viejo[k], mio[k])) return; if (mio[k] === undefined) delete r[k]; else r[k] = clon(mio[k]); }); return r; }
  function carga() {
    return pide("panel", { p_token: token }).then(function (r) {
      if (!r.ok) { sale(); return false; }
      var antes = base, mio = b; versiones = r.versiones; idBase = versiones[0].id; base = SF.vigente(versiones[0].datos, hoy());
      if (!mio) { try { var g = JSON.parse(lee("stayfit-borrador")); if (SF.sirve(g.base) && SF.sirve(g.datos)) { antes = g.base; mio = g.datos; } } catch (e) { /* sin borrador */ } }
      b = mio && antes ? SF.vigente(junta(antes, mio, base), hoy()) : clon(base); return true;
    });
  }
  function sale() { token = ""; base = null; b = null; versiones = []; pon("stayfit-token", ""); pinta(); }

  function guarda(datos, listo, error) {
    var d = clon(SF.vigente(datos, hoy())), limite = SF.suma(hoy(), -30);
    d.especiales = d.especiales.filter(function (e) { return e.hasta >= limite; });
    d.planes.forEach(function (p) { if (p.promo && p.promo.hasta < hoy()) delete p.promo; });
    if (d.inscripcionPromo && d.inscripcionPromo.hasta < hoy()) delete d.inscripcionPromo;
    pide("guardar", { p_token: token, p_datos: d, p_base: idBase }).then(function (r) {
      if (r.ok) { b = null; pon("stayfit-borrador", ""); return carga().then(function (ok) { if (ok) listo(); }, function () { base = d; b = clon(d); idBase = r.id; listo(); }); }
      if (r.motivo === "cambio") return carga().then(function (ok) { if (ok) error("Alguien más publicó un cambio hace un momento. Ya lo juntamos con el tuyo: revisa otra vez.", true); });
      if (r.motivo === "sesion") { $("dialogo").close(); brindis("Vuelve a entrar con tu clave. Tus cambios siguen aquí."); token = ""; pon("stayfit-token", ""); return pinta(); }
      error(r.mensaje || "No se pudo publicar.");
    }).catch(function () { error(SIN_RED); });
  }
  function dialogo(h) { var d = $("dialogo"); d.textContent = ""; h.forEach(function (x) { if (x) d.appendChild(x); }); if (!d.open) d.showModal(); d.scrollTop = 0; }
  function precioRaro(c) { var n = function (t) { return /^\$[\d,]+$/.test(t) ? +t.replace(/[$,]/g, "") : 0; }, x = n(c.antes), y = n(c.ahora); return x >= 1 && Math.abs(y - x) / x > .4; }
  /* Lo que el servidor rechazaría, dicho antes y con el nombre del plan. */
  function falta() {
    var r = b.planes.some(function (p) { return !p.nombre.trim(); }) ? "Hay un plan sin nombre." : "";
    function f(n, p, normal) {
      if (r || !p) return;
      if (!p.hasta) r = "A la promoción de " + n + " le falta su último día.";
      else if (p.precio >= normal) r = "La promoción de " + n + " debe costar menos que " + SF.pesos(normal) + ".";
    }
    b.planes.forEach(function (p) { f(p.nombre, p.promo, p.precio); });
    f("inscripción", b.inscripcionPromo, b.inscripcion);
    if (r) return { t: r, k: "precios" };
    if (b.proximo) r = !b.proximo.desde ? "A los precios nuevos les falta el día en que empiezan." : b.proximo.planes.some(function (p) { return !p.nombre.trim(); }) ? "Hay un plan sin nombre." : "";
    return r ? { t: r, k: "nuevos" } : null;
  }
  function previa() { try { localStorage.setItem("stayfit-previa", JSON.stringify(b)); } catch (e) { return brindis("Este navegador no permite la vista previa."); } window.open("../?previa", "_blank"); }
  function revisa(nota) {
    var x = falta(); if (x) { if ($("dialogo").open) $("dialogo").close(); if (location.hash !== "#" + x.k) location.hash = x.k; return brindis(x.t); }
    var l = SF.cambios(base, b); if (!l.length) { $("dialogo").close(); return pinta(); }
    var raros = l.some(precioRaro), msj = el("p", { class: "mal", role: "alert", text: nota || "" });
    var si = boton(raros ? "Sí, está bien. Publicar" : "Publicar", function () {
      si.disabled = true; si.textContent = "Publicando…"; var antes = clon(base);
      guarda(b, function () {
        $("dialogo").close(); location.hash = ""; pinta();
        brindis("Listo, ya está en tu sitio.", "Deshacer", function () { b = junta(b, antes, base); guarda(antes, function () { pinta(); brindis("Listo, quedó como antes."); }, function (t) { brindis(t); }); });
      }, function (t, otra) { if (otra) return revisa(t); msj.textContent = t; si.disabled = false; si.textContent = "Publicar"; });
    }, "oro");
    dialogo([
      el("h2", { id: "dlg-t", text: "¿Publicamos esto?" }),
      el("ul", { class: "cambios" }, l.map(function (c) {
        var raro = precioRaro(c);
        return el("li", raro ? { class: "ojo" } : {}, [el("b", { text: c.que }), c.antes ? el(c.ahora ? "s" : "span", { text: c.antes }) : null, c.antes && c.ahora ? " → " : null, c.ahora ? el("strong", { text: c.ahora }) : null, raro ? el("p", { class: "mal", text: "Cambió mucho. ¿Seguro que es correcto?" }) : null]);
      })), msj, si, boton("Ver cómo quedaría", previa, "linea"), boton("Seguir editando", function () { $("dialogo").close(); }, "linea"),
      boton("Olvidar estos cambios", function () { b = clon(base); $("dialogo").close(); pinta(); brindis("Quedó como estaba."); }, "quitar")
    ]);
  }
  $("revisar").onclick = function () { revisa(); };

  /* ---------- Piezas ---------- */
  function interruptor(t, v, f, de) { var i = el("input", { type: "checkbox", role: "switch", "aria-label": de ? de + ": " + t : t, onchange: function () { f(i.checked); } }); i.checked = v; return el("label", { class: "sw" }, [i, el("i"), el("span", { text: t })]); }
  function precio(nombre, v, orig, min, f) {
    var era = el("p", { class: "era" }), i = el("input", { type: "text", inputmode: "numeric", maxlength: 6, "aria-label": "Precio de " + nombre, value: v });
    var pone = function (n, escribe) {
      v = Math.max(min, Math.min(20000, n)); if (escribe) i.value = v; f(v); pie();
      var raro = orig > 0 && Math.abs(v - orig) / orig > .4;
      era.textContent = v === orig || orig == null ? "" : "Antes " + SF.pesos(orig) + (raro ? ". Cambió mucho, revísalo." : ""); era.className = "era" + (raro ? " ojo" : "");
    };
    i.oninput = function () { i.value = i.value.replace(/\D/g, ""); if (i.value !== "") pone(+i.value); };
    i.onblur = function () { i.value = v; }; i.onfocus = function () { i.select(); };
    var r = el("div", {}, [el("div", { class: "paso" }, [el("button", { type: "button", "aria-label": "Bajar 10 pesos " + nombre, text: "−", onclick: function () { pone(v - 10, true); } }), el("label", {}, ["$", i]), el("button", { type: "button", "aria-label": "Subir 10 pesos " + nombre, text: "+", onclick: function () { pone(v + 10, true); } })]), era]);
    pone(v, true); return r;
  }
  /* Promoción de un precio: o es {plan} con .promo, o el documento con .inscripcionPromo */
  function promo(nombre, o, k, normal, min) {
    var c = el("div", { class: "promo" }), h = hoy();
    (function arma() {
      var p = o[k];
      c.textContent = "";
      if (!p) {
        c.appendChild(boton("Ponerle promoción", function () {
          var n = normal(); if (n <= min) return brindis("Ese precio ya no puede bajar.");
          o[k] = { precio: min ? Math.min(n - 1, Math.max(min, Math.round(n * .09) * 10)) : 0, hasta: SF.suma(h, 14) }; arma(); pie();
        }, "linea chico")); return;
      }
      c.appendChild(el("h3", { text: "Promoción" }));
      c.appendChild(precio("la promoción de " + nombre, p.precio, null, min, function (v) { p.precio = v; }));
      c.appendChild(campo("Último día de la promoción", p.hasta, { type: "date", min: h, max: SF.suma(h, 365) }, function (v) { p.hasta = v; pie(); }, "Al día siguiente vuelve solo el precio normal."));
      c.appendChild(boton("Quitar la promoción", function () { delete o[k]; arma(); pie(); }, "quitar chico"));
    })();
    return c;
  }
  function selHora(t, v, desde, f) {
    var s = el("select", { onchange: function () { f(s.value); } }), l = [], m, h;
    for (m = desde; m <= 1440; m += 30) { h = ("0" + Math.floor(m / 60)).slice(-2) + ":" + (m % 60 ? "30" : "00"); l.push(h); }
    if (l.indexOf(v) < 0) { l.push(v); l.sort(); }
    l.forEach(function (x) { s.appendChild(el("option", { value: x, text: x === "24:00" ? "12 de la noche" : x === "12:00" ? "12 del día" : SF.hora(x) })); }); s.value = v;
    return el("label", { class: "campo" }, [el("span", { text: t }), s]);
  }
  function horas(o, cambia) {
    var c = el("div", { class: "horas" });
    (function arma() {
      c.textContent = "";
      c.appendChild(selHora("Abre", o.abre, 0, function (v) { o.abre = v === "24:00" ? "23:30" : v; if (o.cierra <= o.abre) { var m = Math.min(1440, SF.minutos(o.abre) + 60); o.cierra = ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); } arma(); cambia(); }));
      c.appendChild(selHora("Cierra", o.cierra, Math.floor(SF.minutos(o.abre) / 30) * 30 + 30, function (v) { o.cierra = v; cambia(); }));
    })();
    return c;
  }
  function campo(t, v, p, f, ayuda) {
    var i = el(p.area ? "textarea" : "input", Object.assign({ oninput: function () { f(i.value, i); } }, p.area ? { rows: 3, maxlength: p.maxlength } : p)); i.value = v;
    return el("label", { class: "campo" }, [el("span", { text: t }), i, ayuda ? el("small", { text: ayuda }) : null]);
  }
  function opciones(t, nombre, l, v, f) {
    return el("fieldset", {}, [el("legend", { text: t }), el("div", { class: "op" }, l.map(function (o) { var i = el("input", { type: "radio", name: nombre, onchange: function () { f(o[0]); } }); i.checked = o[0] === v; return el("label", {}, [i, el("span", {}, [o[1], o[2] ? el("small", { text: o[2] }) : null])]); }))]);
  }
  var ICONO = { precios: "M12 3v18M16 7.5C16 5.5 8 5 8 8.5s8 2.5 8 6.5-8 3.5-8 1", horario: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2", especiales: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M10 15l1.5 1.5 3-3", aviso: "M4 10v4h3l7 4V6l-7 4zM18 9a4 4 0 0 1 0 6", contacto: "M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z", anteriores: "M4 12a8 8 0 1 0 3-6.2L4 8M4 3v5h5" };
  function icono(k) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", ICONO[k]); s.appendChild(p); return s; }

  /* ---------- Imagen de 1080 × 1920 para historias y estados ---------- */
  function historia(arriba, titulo, abajo, lista) {
    var c = el("canvas", { width: 1080, height: 1920, role: "img", "aria-label": [arriba, titulo, abajo].filter(Boolean).join(". ") }), x = c.getContext("2d"), T = "#141412", O = "#facc15", y;
    function parte(t, ancho) { /* en renglones; una palabra más ancha que el renglón se corta */
      var l = [], u = "";
      t.split(/\s+/).forEach(function (p) {
        if (u && x.measureText(u + " " + p).width <= ancho) { u += " " + p; return; }
        if (u) l.push(u);
        while (x.measureText(p).width > ancho) { var k = p.length; while (k > 1 && x.measureText(p.slice(0, k)).width > ancho) k--; l.push(p.slice(0, k)); p = p.slice(k); }
        u = p;
      });
      return u ? l.concat(u) : l;
    }
    function escribe(t, fuente, tam, alto, max) { /* baja la letra hasta que quepa */
      var l;
      for (;; tam -= 6) { x.font = fuente.replace("#", tam); l = parte(t, 920); if (l.length <= max || tam <= 40) break; }
      l.forEach(function (r) { x.fillText(r, 80, y); y += tam * alto; });
    }
    function dibuja() {
      x.fillStyle = O; x.fillRect(0, 0, 1080, 1920);
      [[560, "#0e0e0c"], [532, "#262622"], [300, "#0e0e0c"], [290, T]].forEach(function (d) { x.fillStyle = d[1]; x.beginPath(); x.arc(540, 2010, d[0], 0, 7); x.fill(); });
      x.fillStyle = O; x.font = "150px Bebas"; x.textAlign = "center"; x.textBaseline = "alphabetic";
      "STAY FIT".split("").forEach(function (l, i) { x.save(); x.translate(540, 2010); x.rotate((i - 3.5) * .2); x.fillText(l, 0, -365); x.restore(); });
      x.fillStyle = T; x.textAlign = "left"; x.textBaseline = "top"; y = 230;
      escribe(arriba, lista ? "#px Bebas" : "600 #px Barlow", lista ? 190 : 60, lista ? 1.05 : 1.25, 2); y += 20;
      if (titulo) { escribe(titulo.toUpperCase(), "#px Bebas", titulo.length > 60 ? 120 : 190, .95, 6); y += 30; }
      if (lista) {
        var alto = Math.min(170, 850 / lista.length), n = Math.min(100, alto * .62);
        lista.forEach(function (f) {
          x.fillRect(80, y, 920, 5); x.font = n + "px Bebas"; x.textAlign = "right"; x.fillText(f[1], 1000, y + alto * .2); x.textAlign = "left";
          for (var t = n; t > 24 && x.measureText(f[0].toUpperCase()).width > 640; t -= 4) x.font = t - 4 + "px Bebas";
          x.fillText(f[0].toUpperCase(), 80, y + alto * .2);
          if (f[2]) { x.font = "600 " + Math.min(30, alto * .2) + "px Barlow"; x.fillText(f[2], 80, y + alto * .2 + n * .9); }
          y += alto;
        });
        y += 25;
      }
      if (abajo) escribe(abajo, "600 #px Barlow", lista ? 44 : 58, 1.3, 5);
    }
    var nombre = "stay-fit.png", archivo = null;
    var comp = boton("Compartir", function () { navigator.share({ files: [archivo] }).catch(function () { /* la cerró */ }); }, "oro");
    var baja = boton("Guardar imagen", function () {
      var u = URL.createObjectURL(archivo), a = el("a", { href: u, download: nombre }); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 9000); $("dialogo").close(); brindis("Imagen guardada en tus descargas.");
    }, "linea");
    comp.hidden = true; baja.disabled = true;
    Promise.all([document.fonts.load("100px Bebas"), document.fonts.load("600 50px Barlow")]).catch(function () { /* con la letra del teléfono */ }).then(function () {
      dibuja();
      c.toBlob(function (bl) { archivo = new File([bl], nombre, { type: "image/png" }); baja.disabled = false; comp.hidden = !(navigator.canShare && navigator.canShare({ files: [archivo] })); }, "image/png");
    });
    dialogo([el("h2", { id: "dlg-t", text: "Para tus historias" }), c, comp, baja, boton("Cerrar", function () { $("dialogo").close(); }, "linea")]);
  }

  /* ---------- Pantallas ---------- */
  var V = {};
  V.entrar = function () {
    var i = el("input", { type: "password", autocomplete: "current-password", autocapitalize: "none", spellcheck: "false", required: true }), m = el("p", { class: "mal", role: "alert" }), ir = el("button", { class: "btn", text: "Entrar" });
    var f = el("form", { class: "caja", onsubmit: function (e) {
      e.preventDefault(); ir.disabled = true; ir.textContent = "Entrando…"; m.textContent = "";
      var otra = function (t) { m.textContent = t; ir.disabled = false; ir.textContent = "Entrar"; };
      pide("entrar", { p_clave: i.value }).then(function (r) {
        if (!r.ok) return otra(r.motivo === "espera" ? "Van muchos intentos. Espera 15 minutos y vuelve a probar." : "Esa no es la clave. Pica «Ver» para revisar cómo la escribiste.");
        token = r.token; pon("stayfit-token", token); return carga().then(function (ok) { if (ok) pinta(); });
      }).catch(function () { otra("No hay conexión. Revisa tu internet e intenta otra vez."); });
    } }, [
      el("label", { class: "campo" }, [el("span", { text: "Tu clave" }), i, el("small", { text: "No importan las mayúsculas, los espacios ni los guiones." })]),
      boton("Ver", function () { var v = i.type === "password"; i.type = v ? "text" : "password"; this.textContent = v ? "Ocultar" : "Ver"; }, "linea chico"), m, ir]);
    return [el("h1", { text: "Entra a tu panel" }), f, el("p", { class: "ayuda" }, ["¿Perdiste la clave? Escribe a LKM’r por WhatsApp: ", el("a", { href: "https://wa.me/524492094034", text: "449 209 4034" }), "."]), el("p", {}, [el("a", { href: "?demo", text: "Practicar sin clave" })])];
  };
  V.inicio = function () {
    var a = SF.ahora(), e = SF.estado(base, a), n = SF.proximos(base, a, 365).length, vis = base.planes.filter(function (p) { return p.visible; });
    var it = function (k, t, s, c) { return el("a", { href: "#" + k, class: c || "" }, [icono(k), el("b", { text: t }), el("span", { text: s })]); };
    return [el("h1", { text: "¿Qué quieres cambiar?" }), el("p", { class: "vista", text: "Tu sitio dice ahora: " + (e.corto + (e.largo ? ", " + e.largo : "")).toLowerCase() + "." }),
      el("nav", { class: "menu", "aria-label": "Secciones del panel" }, [
        it("precios", "Precios", vis.map(function (p) { return p.nombre + " " + SF.pesos(p.precio); }).join(", ") + (base.proximo ? ". Cambian el " + SF.fechaTexto(base.proximo.desde, false) : "") || "Ninguno a la vista"),
        it("horario", "Horario de siempre", "Lo que abres cada semana"),
        it("especiales", "Días especiales y eventos", n ? (n === 1 ? "Tienes 1 programado" : "Tienes " + n + " programados") : "Festivos, puentes, vacaciones, torneos"),
        it("aviso", "Aviso en la página", SF.aviso(base, a) ? "Puesto: " + base.aviso.texto : "Una frase arriba de todo"),
        it("contacto", "Teléfono y clave", SF.tel(base.telefono)),
        it("anteriores", "Cambios anteriores", "Para volver a como estaba", "dos")
      ])];
  };
  V.precios = function () {
    var n = b.proximo;
    return listaPrecios(b, base, el("section", { class: "caja" }, n ? [
      el("h2", { text: "Precios nuevos" }), el("p", { text: n.desde ? "El " + SF.fechaTexto(n.desde) + " se cambian solos por los que programaste." : "Falta decir qué día empiezan." }), el("a", { class: "btn linea", href: "#nuevos", text: "Ver los precios nuevos" })
    ] : [
      el("h2", { text: "¿Van a cambiar?" }), el("p", { class: "ayuda", text: "Deja listos los precios nuevos y el día en que empiezan. El sitio avisa antes y ese día los cambia solo." }),
      boton("Programar precios nuevos", function () { b.proximo = clon({ desde: SF.suma(hoy(), 1), planes: b.planes.map(function (p) { var c = clon(p); delete c.promo; return c; }), inscripcion: b.inscripcion, estudiante: b.estudiante }); location.hash = "nuevos"; }, "linea")
    ]));
  };
  V.nuevos = function () {
    var n = b.proximo; if (!n) return V.precios();
    return listaPrecios(n, b, el("section", { class: "caja" }, [
      campo("¿Qué día empiezan?", n.desde, { type: "date", min: SF.suma(hoy(), 1), max: SF.suma(hoy(), 365) }, function (v) { n.desde = v; pie(); }, "Hasta un día antes, el sitio enseña los precios de hoy."),
      boton("Cancelar los precios nuevos", function () { delete b.proximo; location.hash = "precios"; }, "quitar chico")
    ]));
  };
  /* t: los precios que se editan (los de hoy o los programados). o: contra cuáles se comparan. */
  function listaPrecios(t, o, arriba) {
    var nuevos = t !== b;
    var orig = function (id, k) { var p = o.planes.filter(function (x) { return x.id === id; })[0]; return p ? p[k] : null; };
    var fijo = { visita: 1, semana: 1, mensualidad: 1 };
    var r = [el("h1", { text: nuevos ? "Precios nuevos" : "Precios" }), arriba].concat(t.planes.map(function (p) {
      var c = el("section", { class: "caja" + (p.visible ? "" : " oculta") }, [
        el("div", { class: "cab" }, [el("h2", { text: p.nombre || "Plan nuevo" }), interruptor("A la vista", p.visible, function (v) { p.visible = v; c.classList.toggle("oculta", !v); pie(); }, p.nombre)]),
        fijo[p.id] ? null : campo("¿Cómo se llama?", p.nombre, { maxlength: 30, placeholder: "Trimestre" }, function (v) { p.nombre = v; c.querySelector("h2").textContent = v || "Plan nuevo"; pie(); }),
        precio(p.nombre, p.precio, orig(p.id, "precio"), 1, function (v) { p.precio = v; }), nuevos ? null : promo(p.nombre || "este plan", p, "promo", function () { return p.precio; }, 1),
        fijo[p.id] ? null : campo("¿Qué incluye?", p.detalle, { maxlength: 80, placeholder: "3 meses de acceso" }, function (v) { p.detalle = v; pie(); }),
        fijo[p.id] ? null : boton("Quitar este plan", function () { t.planes = t.planes.filter(function (x) { return x !== p; }); if (!nuevos && b.proximo) b.proximo.planes = b.proximo.planes.filter(function (x) { return x.id !== p.id; }); pinta(); }, "quitar chico")
      ]);
      return c;
    }));
    if (t.planes.length < 8) r.push(boton("Agregar otro plan", function () { var x = { id: idNuevo(), nombre: "Plan nuevo", precio: 1000, detalle: "", visible: true }; t.planes.push(x); pinta(); var i = document.querySelectorAll("section input[maxlength='30']"); i[i.length - 1].focus(); i[i.length - 1].select(); }, "linea"));
    r.push(el("section", { class: "caja" }, [el("h2", { text: "Inscripción" }), el("p", { class: "ayuda", text: "Se cobra una vez, junto con la mensualidad. Ponla en 0 y el sitio dice «Sin inscripción»." }), precio("la inscripción", t.inscripcion, o.inscripcion, 0, function (v) { t.inscripcion = v; }), nuevos ? null : promo("la inscripción", b, "inscripcionPromo", function () { return b.inscripcion; }, 0)]));
    var es = el("section", { class: "caja" + (t.estudiante.activa ? "" : " oculta") }, [el("div", { class: "cab" }, [el("h2", { text: "Estudiante" }), interruptor("A la vista", t.estudiante.activa, function (v) { t.estudiante.activa = v; es.classList.toggle("oculta", !v); pie(); }, "Estudiante")]), el("p", { class: "ayuda", text: "Mensualidad sin inscripción, con credencial." }), precio("estudiante", t.estudiante.precio, o.estudiante.precio, 1, function (v) { t.estudiante.precio = v; })]);
    r.push(es, boton("Imagen de precios para historias", function () {
      var h = hoy(), l = t.planes.filter(function (p) { return p.visible; }).map(function (p) { return [p.nombre, SF.pesos(SF.precioDe(p, h)), SF.enPromo(p.promo, h) ? "Hasta el " + SF.fechaTexto(p.promo.hasta, false) : ""]; });
      if (t.estudiante.activa) l.push(["Estudiante", SF.pesos(t.estudiante.precio), "Sin inscripción"]);
      var i = SF.inscripcionDe(t, h); historia("Precios", "", (nuevos && t.desde ? "Desde el " + SF.fechaTexto(t.desde, false) + ". " : "") + (i ? "Mensualidad más " + SF.pesos(i) + " de inscripción, un solo pago." : "Mensualidad sin inscripción."), l);
    }, "oro")); return r;
  }
  V.horario = function () {
    var r = [el("h1", { text: "Horario de siempre" }), el("p", { class: "ayuda" }, ["Lo que abres cada semana. Si es solo por un día, usa ", el("a", { href: "#especiales", text: "Días especiales" }), "."])];
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
      var h = b.horario[i], o = { abre: h ? h[0] : "08:00", cierra: h ? h[1] : "14:00" }, n = SF.mayus(SF.DIAS[i]);
      r.push(el("section", { class: "caja" }, [el("div", { class: "cab" }, [el("h2", { text: n }), interruptor(h ? "Abierto" : "Cerrado", !!h, function (v) { b.horario[i] = v ? [o.abre, o.cierra] : null; pinta(true); }, n)]),
        h ? horas(o, function () { b.horario[i] = [o.abre, o.cierra]; pie(); }) : null,
        i === 1 ? boton("Poner igual de martes a viernes", function () { [2, 3, 4, 5].forEach(function (k) { b.horario[k] = clon(b.horario[1]); }); pinta(true); brindis("Lunes a viernes quedaron iguales."); }, "linea chico") : null]));
    });
    return r;
  };
  V.especiales = function () {
    var h = hoy(), l = b.especiales.filter(function (e) { return e.hasta >= h; }).sort(function (x, y) { return x.desde < y.desde ? -1 : 1; });
    var sug = SF.festivos(h, 120).filter(function (f) { return !l.some(function (e) { return e.desde <= f.fecha && f.fecha <= e.hasta; }); }).slice(0, 3);
    return [el("h1", { text: "Días especiales y eventos" }), el("p", { class: "ayuda", text: "Se anuncian solos en tu sitio y se quitan solos cuando pasan." }),
      l.length < 40 ? boton("Agregar un día especial", function () { abre(null); }) : null,
      sug.length ? el("section", { class: "caja" }, [el("h2", { text: "Ya vienen" }), el("p", { class: "ayuda", text: "¿Vas a cerrar o a cambiar el horario?" })].concat(sug.map(function (f) { return boton(f.nombre + ", " + SF.fechaTexto(f.fecha), function () { abre(null, f); }, "linea chico"); }))) : null
    ].concat(l.length ? l.map(function (e) {
      return el("section", { class: "caja" }, [el("h2", { text: e.nombre }), el("p", {}, [SF.mayus(SF.fechasTexto(e.desde, e.hasta)) + ". " + SF.describe(e) + "."]), e.nota ? el("p", { class: "ayuda", text: e.nota }) : null,
        el("div", { class: "filas" }, [boton("Imagen para historias", function () { historia(SF.mayus(SF.fechasTexto(e.desde, e.hasta)), e.nombre, SF.describe(e) + "." + (e.nota ? " " + e.nota : "")); }, "oro chico"), boton("Cambiar", function () { abre(e); }, "linea chico"), boton("Quitar", function () { b.especiales = b.especiales.filter(function (x) { return x !== e; }); pinta(); brindis("Quitado. Falta publicarlo."); }, "quitar chico")])]);
    }) : [el("p", { class: "ayuda", text: "No tienes ninguno programado." })]);
  };
  function abre(e, f) {
    forma = e ? clon(e) : { id: idNuevo(), tipo: f ? "cerrado" : "", nombre: f ? f.nombre : "", desde: f ? f.fecha : "", hasta: f ? f.fecha : "", abre: "", cierra: "", nota: "" };
    forma.varios = forma.desde !== forma.hasta; forma.es = e ? "Cambiar día especial" : "Nuevo día especial";
    forma.abre = forma.abre || "08:00"; forma.cierra = forma.cierra || "14:00"; location.hash = "especial";
  }
  V.especial = function () {
    if (!forma) { location.replace("#especiales"); return []; }
    var o = forma, h = hoy(), v = el("p", { class: "vista" }), m = el("p", { class: "mal", role: "alert" }), re = function () { pinta(true); };
    function limpio() { var r = { id: o.id, tipo: o.tipo, nombre: o.nombre.trim(), desde: o.desde, hasta: o.varios ? o.hasta : o.desde, abre: o.abre, cierra: o.cierra, nota: o.nota.trim() }; if (r.tipo === "cerrado") r.abre = r.cierra = ""; return r; }
    function previa() { var r = limpio(); m.textContent = ""; v.hidden = !(r.tipo && r.desde && r.hasta >= r.desde && r.nombre); if (!v.hidden) v.textContent = "Tu sitio dirá: " + SF.mayus(SF.fechasTexto(r.desde, r.hasta)) + ": " + r.nombre + ". " + SF.describe(r) + "."; }
    var cual = o.varios ? "varios" : o.desde === h ? "hoy" : o.desde === SF.suma(h, 1) ? "manana" : o.elige || o.desde ? "otro" : "", r = [el("h1", { text: o.es })];
    r.push(opciones("1. ¿Qué va a pasar?", "tipo", [["cerrado", "Cerramos"], ["horario", "Otro horario", "Abrimos a otra hora"], ["evento", "Evento", "Y abrimos normal"]], o.tipo, function (x) { o.tipo = x; re(); }));
    if (o.tipo) {
      r.push(opciones("2. ¿Cuándo?", "cuando", [["hoy", "Hoy"], ["manana", "Mañana"], ["otro", "Otro día"], ["varios", "Varios días"]], cual, function (x) { o.varios = x === "varios"; o.elige = x === "otro"; if (x === "hoy") o.desde = h; if (x === "manana") o.desde = SF.suma(h, 1); if (x === "otro" && o.desde <= SF.suma(h, 1)) o.desde = ""; if (o.varios && (!o.hasta || o.hasta <= o.desde)) o.hasta = o.desde ? SF.suma(o.desde, 1) : ""; re(); }));
      if (cual === "otro") r.push(campo("¿Qué día?", o.desde, { type: "date", min: h, max: SF.suma(h, 700) }, function (x) { o.desde = x; previa(); }));
      if (cual === "varios") r.push(el("div", { class: "horas" }, [campo("Del", o.desde, { type: "date", min: h, max: SF.suma(h, 700) }, function (x) { o.desde = x; previa(); }), campo("Al", o.hasta, { type: "date", min: h, max: SF.suma(h, 760) }, function (x) { o.hasta = x; previa(); })]));
      if (o.tipo !== "cerrado") r.push(horas(o, previa));
      r.push(campo("3. ¿Cómo se llama?", o.nombre, { maxlength: 50, placeholder: o.tipo === "evento" ? "Torneo de press de banca" : "Navidad" }, function (x) { o.nombre = x; previa(); }));
      r.push(campo("¿Quieres agregar algo? (opcional)", o.nota, { area: true, maxlength: 140 }, function (x) { o.nota = x; previa(); }, "Máximo 140 letras."));
      r.push(v, m, boton("Listo", function () {
        var x = limpio(), t = "";
        if (!x.desde || (o.varios && !x.hasta)) t = "Falta elegir la fecha.";
        else if (x.hasta < x.desde) t = "La segunda fecha debe ser después de la primera.";
        else if (x.hasta < h) t = "Esa fecha ya pasó.";
        else if (SF.suma(x.desde, 60) < x.hasta) t = "Son más de 60 días. Si es permanente, cambia el horario de siempre.";
        else if (!x.nombre) t = "Falta ponerle nombre.";
        else if (x.tipo !== "evento") { var y = b.especiales.filter(function (e) { return e.id !== x.id && e.tipo !== "evento" && e.desde <= x.hasta && x.desde <= e.hasta; })[0]; if (y) t = "Ese día ya tienes «" + y.nombre + "». Cámbialo o quítalo primero."; }
        if (t) { m.textContent = t; return; }
        var k = b.especiales.map(function (e) { return e.id; }).indexOf(x.id); if (k < 0) b.especiales.push(x); else b.especiales[k] = x;
        forma = null; pie(); location.hash = "especiales"; brindis("Agregado. Falta publicarlo.");
      }));
      previa();
    }
    return r;
  };
  V.aviso = function () {
    var h = hoy(), v = el("p", { class: "vista" }), previa = function () { v.textContent = b.aviso.texto || "Sin aviso"; pie(); };
    var f = b.aviso.hasta, cual = !f ? "" : f === h ? h : f === SF.suma(h, 6) ? SF.suma(h, 6) : "x", nuevo = function (x) { b.aviso.hasta = x === "x" ? SF.suma(h, 14) : x; pinta(true); };
    var r = [el("h1", { text: "Aviso en la página" }), el("p", { class: "ayuda", text: "Sale en una franja negra arriba de tu sitio. Sirve para algo como «Esta semana no hay agua caliente»." }), v,
      campo("¿Qué quieres decir?", b.aviso.texto, { area: true, maxlength: 140 }, function (x) { b.aviso.texto = x.replace(/\s*\n\s*/g, " "); previa(); }, "Máximo 140 letras. Bórralo y desaparece."),
      opciones("¿Hasta cuándo?", "hasta", [[h, "Solo hoy"], [SF.suma(h, 6), "Una semana"], ["x", "Otra fecha"], ["", "Hasta que lo quite"]], cual, nuevo)];
    if (cual === "x") r.push(campo("Último día", f, { type: "date", min: h }, function (x) { if (x) { b.aviso.hasta = x; pie(); } }));
    if (b.aviso.texto) r.push(boton("Imagen para historias", function () { historia("Aviso", b.aviso.texto, ""); }, "oro"));
    if (b.aviso.texto) r.push(boton("Quitar el aviso", function () { b.aviso = { texto: "", hasta: "" }; pinta(); }, "quitar"));
    previa(); return r;
  };
  V.contacto = function () {
    var num = function (t, k, ayuda, vacio) {
      var m = el("p", { class: "mal", role: "alert" }), c = campo(t, b[k] ? SF.tel(b[k]) : "", { type: "tel", inputmode: "tel", maxlength: 20 }, function (x) {
        var n = x.replace(/\D/g, ""); if (n.length === 12 && n.slice(0, 2) === "52") n = n.slice(2); if (n.length === 13 && n.slice(0, 3) === "521") n = n.slice(3);
        if (n.length === 10 || (vacio && !n)) { b[k] = n; m.textContent = ""; } else { b[k] = base[k]; m.textContent = "Son 10 números, llevas " + n.length + ". Mientras no estén completos se queda el de antes."; } pie();
      }, ayuda); return el("div", {}, [c, m]);
    };
    var nueva = "", msj = el("p", { class: "mal", role: "alert" }), sb = boton("Cambiar la clave", function () {
      if (nueva.toLowerCase().replace(/[^a-z0-9ñ]/g, "").length < 10) { msj.textContent = "Usa al menos 10 letras o números, sin contar espacios. Tres palabras funcionan bien."; return; }
      sb.disabled = true;
      pide("cambiar_clave", { p_token: token, p_nueva: nueva }).then(function (r) { sb.disabled = false; if (r.ok) { pinta(); brindis("Clave cambiada. Los demás teléfonos tendrán que entrar otra vez."); } else if (r.motivo === "sesion") sale(); else msj.textContent = r.mensaje; }).catch(function () { sb.disabled = false; msj.textContent = "No hay conexión. La clave sigue igual."; });
    }, "linea");
    return [el("h1", { text: "Teléfono y clave" }), el("section", { class: "caja" }, [num("Teléfono para llamadas", "telefono", "Es el que marcan desde tu sitio."), num("WhatsApp (opcional)", "whatsapp", "Si lo escribes, tu sitio muestra botones de WhatsApp. Si lo borras, se quitan.", true)]),
      el("section", { class: "caja" }, [el("h2", { text: "Cambiar la clave" }), el("p", { class: "ayuda", text: "Hazlo si alguien que la sabía ya no trabaja contigo. Escríbela en un lugar seguro." }), campo("Clave nueva", "", { type: "text", maxlength: 60, autocomplete: "off", autocapitalize: "none" }, function (x) { nueva = x; msj.textContent = ""; }), msj, sb]),
      boton("Salir en este teléfono", function () { if (!$("pie").hidden) return revisa("Tienes cambios sin publicar. Publícalos u olvídalos antes de salir."); pide("salir", { p_token: token }).catch(function () { /* se borra aquí de todos modos */ }); location.hash = ""; sale(); }, "quitar")];
  };
  V.anteriores = function () {
    var fmt = new Intl.DateTimeFormat("es-MX", { timeZone: "America/Mexico_City", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
    return [el("h1", { text: "Cambios anteriores" }), el("p", { class: "ayuda", text: versiones.length > 1 ? "Elige una versión y te enseñamos qué cambiaría antes de publicar." : "Todavía no has publicado cambios. Cuando lo hagas, aquí podrás volver a como estaba." })].concat(versiones.slice(0, 20).map(function (x, i) {
      var p = versiones[i + 1], l = p ? SF.cambios(p.datos, x.datos) : [];
      return el("section", { class: "caja" }, [el("h2", { text: fmt.format(new Date(x.creado)) }), i ? null : el("p", { class: "era", text: "Así está ahora" }),
        el("ul", {}, l.length ? l.slice(0, 5).map(function (c) { return el("li", { text: c.que + ": " + [c.antes, c.ahora].filter(Boolean).join(" → ") }); }).concat(l.length > 5 ? [el("li", { text: "y " + (l.length - 5) + " más" })] : []) : [el("li", { text: p ? "Limpieza de días que ya pasaron" : "Versión más antigua de esta lista" })]),
        i ? boton("Volver a esta versión", function () { b = clon(x.datos); pie(); if (SF.cambios(base, b).length) revisa(); else brindis("Esa versión es igual a la de ahora."); }, "linea chico") : null]);
    }));
  };

  function pinta(quieto) {
    var k = location.hash.slice(1), y = scrollY, m = $("vista"), foco = quieto && document.activeElement && document.activeElement.name ? document.activeElement : null, lugar = foco ? [].indexOf.call(document.getElementsByName(foco.name), foco) : -1;
    if (!token || !base) k = "entrar"; else if (!V[k] || k === "entrar") k = "inicio";
    if (k !== "especial") forma = null;
    $("volver").hidden = k === "entrar" || k === "inicio"; $("volver").href = k === "especial" ? "#especiales" : k === "nuevos" ? "#precios" : "#"; $("volver").textContent = k === "especial" || k === "nuevos" ? "← Atrás" : "← Inicio";
    m.textContent = ""; V[k]().forEach(function (n) { if (n) m.appendChild(n); }); pie();
    if (quieto) { scrollTo(0, y); if (lugar >= 0) { var n = document.getElementsByName(foco.name)[lugar]; if (n) n.focus({ preventScroll: true }); } } else { scrollTo(0, 0); if (k !== "entrar") m.focus({ preventScroll: true }); }
  }
  addEventListener("hashchange", function () { if ($("dialogo").open) $("dialogo").close(); pinta(); });
  $("dialogo").addEventListener("click", function (e) { if (e.target === this) this.close(); });

  function arranca() {
    if (DEMO) { $("practica").hidden = false; token = "demo"; }
    else token = lee("stayfit-token");
    if (!token) return pinta();
    $("vista").textContent = ""; $("vista").appendChild(el("p", { class: "ayuda", text: "Cargando…" }));
    carga().then(function (ok) { if (ok) pinta(); }).catch(function () {
      $("vista").textContent = ""; $("vista").appendChild(el("h1", { text: "Sin conexión" })); $("vista").appendChild(el("p", { text: "No pudimos traer tus datos. Tu sitio sigue funcionando." })); $("vista").appendChild(boton("Intentar otra vez", arranca));
    });
  }
  arranca();
})();
