/* Alan Kibsaim · siluetas de autos en SVG (perfil lateral, frente a la derecha).
   ART.car(tipo, hex, {glow:true}) devuelve el SVG con el color del auto. Cuando lleguen fotos reales,
   la ficha usa la foto y estas siluetas quedan solo como respaldo. */
(function () {
  var n = 0;
  // Cada carrocería: ruedas [x1, x2], radio de llanta, radio del arco, cuerpo (sin arcos), ventanas, faro, calavera, línea de puerta
  var B = {
    sedan: { w: [96, 304], r: 26, top: "M20,118 L22,98 Q24,88 40,85 L110,78 L150,52 Q160,46 175,45 L255,45 Q272,46 285,55 L320,78 L365,84 Q380,87 382,100 L382,118 Q382,124 376,124",
      win: ["M122,78 L156,54 Q163,50 172,50 L212,50 L212,78 Z", "M220,50 L252,50 Q266,51 276,58 L304,78 L220,78 Z"], head: [362, 90, 16, 6], tail: [22, 92, 8, 7], door: "M216,80 L216,120" },
    hatch: { w: [96, 288], r: 26, top: "M28,118 L30,98 Q32,88 48,85 L110,78 L150,50 Q160,44 175,43 L290,43 Q305,44 315,56 L340,86 Q352,90 352,104 L352,118 Q352,124 346,124",
      win: ["M122,78 L154,52 Q162,48 172,48 L215,48 L215,78 Z", "M222,48 L288,48 Q300,49 307,58 L322,78 L222,78 Z"], head: [30, 92, 14, 6], tail: [344, 90, 6, 9], door: "M218,80 L218,120", flip: true },
    suv: { w: [100, 300], r: 29, top: "M18,116 L20,84 Q22,74 38,72 L108,68 L140,36 Q148,28 162,28 L320,28 Q338,28 346,40 L366,70 Q382,74 382,90 L382,116 Q382,124 374,124",
      win: ["M116,66 L144,38 Q150,34 160,34 L225,34 L225,66 Z", "M232,34 L300,34 L300,66 L232,66 Z", "M308,34 L320,34 Q332,34 338,42 L356,66 L308,66 Z"], head: [20, 80, 14, 7], tail: [376, 78, 6, 11], door: "M228,70 L228,120", flip: true },
    pickup: { w: [98, 302], r: 29, top: "M16,114 L18,84 Q20,74 36,72 L96,68 L124,36 Q131,28 144,28 L212,28 Q222,28 224,38 L228,70 L384,70 L384,116 Q384,124 376,124",
      win: ["M108,68 L130,40 Q135,34 144,34 L170,34 L170,68 Z", "M176,34 L212,34 Q218,34 219,40 L222,68 L176,68 Z"], head: [18, 80, 12, 7], tail: [378, 78, 6, 10], door: "M173,70 L173,120", bed: "M232,74 L380,74", flip: true },
    deportivo: { w: [96, 304], r: 25, top: "M18,116 L22,102 Q26,94 44,92 L120,84 L170,60 Q182,54 198,54 L250,54 Q268,55 284,66 L320,86 L368,92 Q382,95 382,106 L382,116 Q382,124 374,124",
      win: ["M140,84 L176,62 Q184,58 196,58 L228,58 L228,84 Z", "M236,58 L250,58 Q264,59 278,67 L300,84 L236,84 Z"], head: [364, 98, 16, 5], tail: [20, 100, 8, 6], door: "M232,86 L232,120" },
    minivan: { w: [100, 300], r: 28, top: "M20,116 L22,80 Q24,70 40,66 L80,58 L120,30 Q130,24 146,24 L340,24 Q360,24 366,40 L378,80 Q382,90 382,100 L382,116 Q382,124 374,124",
      win: ["M92,58 L124,34 Q132,30 146,30 L200,30 L200,62 Z", "M208,30 L280,30 L280,62 L208,62 Z", "M288,30 L340,30 Q352,30 356,40 L366,62 L288,62 Z"], head: [22, 84, 10, 8], tail: [376, 82, 6, 12], door: "M204,64 L204,120 M284,64 L284,120", flip: true }
  };
  // SUV, minivan, pickup y hatch están dibujados con el frente a la izquierda: los volteamos para que todos miren a la derecha.

  function body(b) {
    var R = b.r + 5, x1 = b.w[0], x2 = b.w[1];
    var end = b.top.match(/(\d+),124$/);
    var right = end ? +end[1] : 376;
    var left = +b.top.match(/^M(\d+)/)[1];
    return b.top + " L" + (x2 + R) + ",124 A" + R + "," + R + " 0 0 0 " + (x2 - R) + ",124 L" + (x1 + R) + ",124 A" + R + "," + R + " 0 0 0 " + (x1 - R) + ",124 L" + (left + 6) + ",124 Q" + left + ",124 " + left + ",118 Z";
  }

  function wheel(x, r, id) {
    return '<g class="whl" style="transform-origin:' + x + 'px 124px">' +
      '<circle cx="' + x + '" cy="124" r="' + r + '" fill="#0d0e10"/>' +
      '<circle cx="' + x + '" cy="124" r="' + (r * 0.62) + '" fill="url(#rim' + id + ')"/>' +
      '<g stroke="#2a2d33" stroke-width="2.4" stroke-linecap="round">' +
      [0, 72, 144, 216, 288].map(function (a) { var t = a * Math.PI / 180; return '<line x1="' + x + '" y1="124" x2="' + (x + Math.cos(t) * r * 0.55).toFixed(1) + '" y2="' + (124 + Math.sin(t) * r * 0.55).toFixed(1) + '"/>'; }).join("") +
      '</g><circle cx="' + x + '" cy="124" r="' + (r * 0.16) + '" fill="#3a3e45"/></g>';
  }

  function light(l) { return { x: l[0], y: l[1], w: l[2], h: l[3] }; }

  function car(tipo, hex, o) {
    o = o || {};
    var b = B[tipo] || B.sedan, id = "c" + (++n);
    var dark = /^#(1|2|3|4)/.test(hex);
    var h = light(b.head), t = light(b.tail);
    var beam = "";
    if (o.glow) {
      // haz de luz del faro (siempre hacia el frente = derecha después de voltear)
      beam = '<path class="beam" d="M390,' + (h.y) + ' L560,' + (h.y - 34) + ' L560,' + (h.y + 40) + ' Z" fill="url(#beam' + id + ')"/>';
    }
    var g = '<g' + (b.flip ? ' transform="translate(400,0) scale(-1,1)"' : '') + '>' +
      '<path d="' + body(b) + '" fill="' + hex + '"/>' +
      '<path d="' + body(b) + '" fill="url(#sh' + id + ')"/>' +
      (b.bed ? '<path d="' + b.bed + '" stroke="rgba(0,0,0,.35)" stroke-width="2" fill="none"/>' : "") +
      '<path d="' + b.door + '" stroke="rgba(0,0,0,.28)" stroke-width="1.6" fill="none"/>' +
      b.win.map(function (w) { return '<path d="' + w + '" fill="url(#gl' + id + ')"/>'; }).join("") +
      '<rect class="hl" x="' + h.x + '" y="' + h.y + '" width="' + h.w + '" height="' + h.h + '" rx="3" fill="#fff6d8"/>' +
      '<rect x="' + t.x + '" y="' + t.y + '" width="' + t.w + '" height="' + t.h + '" rx="2" fill="#e2262f"/>' +
      wheel(b.w[0], b.r, id) + wheel(b.w[1], b.r, id) +
      '</g>';
    return '<svg class="car-svg" viewBox="0 0 ' + (o.glow ? 560 : 400) + ' 160" role="img" aria-label="' + (o.label || "Ilustración del auto") + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="sh' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="' + (dark ? .22 : .5) + '"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>' +
      '<linearGradient id="gl' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fb4c9"/><stop offset=".5" stop-color="#2b3644"/><stop offset="1" stop-color="#11161d"/></linearGradient>' +
      '<radialGradient id="rim' + id + '"><stop offset="0" stop-color="#d9dde3"/><stop offset="1" stop-color="#7d838c"/></radialGradient>' +
      '<linearGradient id="beam' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="flr' + id + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<ellipse cx="200" cy="152" rx="190" ry="9" fill="url(#flr' + id + ')"/>' +
      beam + g + '</svg>';
  }

  // Ícono de tipo de carrocería (para chips del catálogo): misma silueta, en un solo color
  function icon(tipo) {
    var b = B[tipo] || B.sedan;
    return '<svg viewBox="0 0 400 160" aria-hidden="true"><g' + (b.flip ? ' transform="translate(400,0) scale(-1,1)"' : '') + '><path d="' + body(b) + '" fill="currentColor"/><circle cx="' + b.w[0] + '" cy="124" r="' + b.r + '" fill="currentColor"/><circle cx="' + b.w[1] + '" cy="124" r="' + b.r + '" fill="currentColor"/></g></svg>';
  }

  window.ART = { car: car, icon: icon, tipos: Object.keys(B) };
})();
