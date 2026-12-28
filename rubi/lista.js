/* Entiende una lista escrita como en el cuaderno («2 aceite 123, 5 maruchan camarón») y arma el mensaje de WhatsApp. */
(function (raiz) {
  "use strict";
  var UNIDADES = { pieza: "pieza", pza: "pieza", pz: "pieza", paquete: "paquete", paq: "paquete", caja: "caja", cj: "caja", bulto: "bulto", cubeta: "cubeta", tira: "tira", exhibidor: "exhibidor", kilo: "kilo" };
  var PLURAL = { pieza: "piezas", paquete: "paquetes", caja: "cajas", bulto: "bultos", cubeta: "cubetas", tira: "tiras", exhibidor: "exhibidores", kilo: "kilos", "media caja": "medias cajas" };
  var NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, docena: 12, veinte: 20 };
  var VACIAS = { de: 1, del: 1, la: 1, el: 1, los: 1, las: 1, en: 1, con: 1, para: 1, y: 1, al: 1, a: 1, "por": 1 };
  /* Como le dice la gente y como viene en el catálogo. */
  var ALIAS = { sopa: "maruchan", sopas: "maruchan", refacil: "ramen", champu: "shampoo", cafe: "cafe", nescafe: "nescafe", papel: "papel", rollo: "papel", ketchup: "catsup", clarasol: "cloro", blanqueador: "cloro", jitomate: "tomate", chicle: "chicles", kellogs: "kelloggs", electrolitos: "electrolit", zuko: "tang", fabulozo: "fabuloso", salvo: "salvo" };

  function limpia(t) {
    return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/1[\s-]+2[\s-]+3\b/g, "123").replace(/['’]/g, "").replace(/(\d)\s*(kg|kilos?|g|gr|grs|ml|l|lt|lts|litros?|m)\b/g, function (_, d, u) {
      return d + (/^k/.test(u) ? "kg" : /^g/.test(u) ? "g" : u === "ml" ? "ml" : u === "m" ? "m" : "l");
    }).replace(/[^a-z0-9.#]+/g, " ").trim();
  }
  function raizDe(p) { p = ALIAS[p] || p; return p.length > 4 ? p.replace(/(es|s)$/, "") : p; }
  function palabras(t) { return limpia(t).split(" ").filter(function (p) { return p && !VACIAS[p]; }).map(raizDe); }
  function igual(a, b) {
    if (a === b) return 1;
    if (/\d/.test(a + b)) return 0;
    if (a.length > 3 && b.length > 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return 0.9;
    return a.length > 4 && b.length > 4 && distancia(a, b) <= (Math.min(a.length, b.length) > 7 ? 2 : 1) ? 0.75 : 0;
  }
  function distancia(a, b) {
    var f = [], i, j;
    for (j = 0; j <= b.length; j++) f[j] = j;
    for (i = 1; i <= a.length; i++) { var d = f[0]; f[0] = i; for (j = 1; j <= b.length; j++) { var x = f[j]; f[j] = Math.min(f[j] + 1, f[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = x; } }
    return f[b.length];
  }
  function mejor(p, lista) { return lista.reduce(function (m, x) { return Math.max(m, igual(p, x)); }, 0); }

  function productos(catalogo) {
    var r = [];
    catalogo.forEach(function (s) { s.grupos.forEach(function (g) { r = r.concat(g.items); }); });
    return r;
  }

  function buscar(texto, prods) {
    var ps = palabras(texto);
    if (!ps.length) return null;
    var gana = null;
    prods.forEach(function (p) {
      var nom = p._n || (p._n = palabras(p.nombre));
      var ops = p._o || (p._o = p.opciones.map(palabras));
      var op = null, puntos = 0, enOp = 0;
      ops.forEach(function (o) {
        var t = ps.reduce(function (s, w) { return s + mejor(w, o); }, 0);
        if (t > enOp) { enOp = t; op = p.opciones[ops.indexOf(o)]; }
      });
      var opPal = op ? ops[p.opciones.indexOf(op)] : [];
      var deNombre = 0;
      ps.forEach(function (w) { var a = mejor(w, nom), b = mejor(w, opPal); if (a) deNombre += a; puntos += Math.max(a, b); });
      /* Una medida sola («1 kg») no identifica nada; una marca en las opciones («Downy») sí. */
      var marca = opPal.some(function (o) { return !/\d/.test(o) && ps.some(function (w) { return igual(w, o) >= 0.75; }); });
      if (!deNombre && !marca) return;
      var nota = puntos / ps.length + deNombre / nom.length * 0.2 - nom.length * 0.005;
      if (puntos / ps.length >= 0.6 && (!gana || nota > gana.nota)) gana = { producto: p, opcion: op, nota: nota };
    });
    return gana;
  }

  function leer(texto, prods) {
    return String(texto).slice(0, 4000).split(/\n|,(?!\d)|;/).map(function (r) { return r.replace(/^[\s•*\-–]+/, "").trim(); }).filter(Boolean).slice(0, 80).map(function (r) {
      var cant = 1, unidad = "", resto = r, m;
      /* «1-2-3» es marca y «500 ml» es medida: ninguno es cantidad. */
      if ((m = /^(\d{1,3})(?!\s*(?:-\s*\d|\.\d|\d|kg\b|g\b|gr\b|ml\b|l\b|lts?\b|litros?\b))\s*[x×]?\s+(.+)$/i.exec(r)) && !/^1\s+2\s+3\b/.test(r)) { cant = +m[1] || 1; resto = m[2]; }
      else if ((m = /^([a-záéíóú]+)\s+(.+)$/i.exec(r)) && NUM[limpia(m[1])]) { cant = NUM[limpia(m[1])]; resto = m[2]; }
      else if ((m = /^(.+?)\s*[x×]\s*(\d{1,3})$/i.exec(r))) { cant = +m[2] || 1; resto = m[1]; }
      if ((m = /^([a-z]+?)(?:s|es)?\.?\s+(?:de\s+)?(.+)$/i.exec(resto)) && UNIDADES[m[1].toLowerCase()]) { unidad = UNIDADES[m[1].toLowerCase()]; resto = m[2]; }
      var b = buscar(resto, prods);
      return b ? { id: b.producto.id, opcion: b.opcion || (b.producto.opciones.length === 1 ? b.producto.opciones[0] : ""), cant: cant, unidad: unidad || b.producto.unidad } : { id: "", texto: resto.slice(0, 80), opcion: "", cant: cant, unidad: unidad || "pieza" };
    });
  }

  function unidadTxt(n, u) { return n === 1 ? u : PLURAL[u] || u; }
  function renglon(l, porId) {
    var p = porId[l.id];
    var falta = p && !l.opcion && p.opciones.length > 1 ? " (¿cuál tienen?)" : "";
    return "• " + l.cant + " " + unidadTxt(l.cant, l.unidad) + " · " + (p ? p.nombre + (l.opcion ? ", " + l.opcion : "") + falta : l.texto);
  }
  function mensaje(lineas, datos, porId) {
    var t = ["Hola, Rubí. Quiero cotizar esta lista:", ""];
    var cat = lineas.filter(function (l) { return porId[l.id]; }), otros = lineas.filter(function (l) { return !porId[l.id]; });
    cat.forEach(function (l) { t.push(renglon(l, porId)); });
    if (otros.length) { if (cat.length) t.push(""); t.push("No lo vi en el catálogo, ¿lo manejan?"); otros.forEach(function (l) { t.push(renglon(l, porId)); }); }
    t.push("");
    if (datos.tienda) t.push("Negocio: " + datos.tienda);
    if (datos.zona) t.push("Colonia: " + datos.zona);
    if (datos.nota) t.push("Nota: " + datos.nota);
    t.push("¿Qué precio tienen hoy y qué día pasan por mi zona?");
    return t.join("\n");
  }

  var api = { leer: leer, buscar: buscar, productos: productos, mensaje: mensaje, limpia: limpia, unidadTxt: unidadTxt };
  if (typeof module === "object" && module.exports) module.exports = api; else raiz.LISTA = api;
})(typeof self !== "undefined" ? self : this);
