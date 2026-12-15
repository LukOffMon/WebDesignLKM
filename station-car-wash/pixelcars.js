/* Station Car Wash · motor de autos en pixel art.
   Cada auto se arma por código: silueta, sombreado, vidrios, faros, rines que giran y lodo.
   Vista lateral, el frente mira a la derecha. 1 unidad = 1 pixel lógico. */
(function (global) {
  "use strict";

  var EMPTY = 0, BODY = 1, GLASS = 2, OUT = 3, TRIM = 4, LIGHT = 5, TAIL = 6, DARK = 7, CHROME = 8, WELL = 9;

  /* Modelos genéricos (sin marcas): proporciones de autos reales vistos en Station. */
  var MODELS = {
    hatch: {
      name: "Hatchback", tipo: "Auto compacto", w: 64, h: 28, ground: 26, r: 5, wheels: [13, 51],
      top: [[0, 15], [1, 10], [3, 6], [7, 3], [33, 3], [41, 9], [44, 11], [57, 11], [61, 13], [63, 16]],
      bottom: [[0, 22], [1, 23], [62, 23], [63, 21]],
      glass: [[4, 10], [8, 4], [33, 4], [40, 10]], belt: 10, pillars: [[4, 7], [22, 23]],
      head: [[59, 12, 62, 13]], tail: [[0, 11, 1, 14]], dark: [[58, 18, 63, 20]],
      doors: [23, 42], handles: [[18, 12, 2], [37, 12, 2]], mirror: [[39, 8, 2, 2]]
    },
    sedan: {
      name: "Sedán", tipo: "Auto / Sedán", w: 76, h: 29, ground: 27, r: 5, wheels: [16, 60],
      top: [[0, 16], [1, 14], [4, 12], [15, 11], [22, 6], [27, 4], [44, 4], [52, 6], [58, 11], [62, 12], [71, 13], [74, 15], [75, 18]],
      bottom: [[0, 21], [1, 23], [4, 24], [72, 24], [75, 22]],
      glass: [[22, 11], [27, 5], [44, 5], [51, 7], [56, 11]], belt: 11, pillars: [[38, 39]],
      head: [[72, 14, 75, 15]], tail: [[0, 15, 2, 17]], dark: [[73, 19, 75, 21]],
      doors: [24, 39, 54], handles: [[33, 13, 2], [48, 13, 2]], mirror: [[53, 9, 2, 2]]
    },
    suv: {
      name: "Camioneta de lujo", tipo: "SUV / Camioneta", w: 74, h: 35, ground: 33, r: 6, wheels: [15, 59],
      top: [[0, 8], [1, 5], [2, 4], [52, 4], [54, 5], [56, 12], [57, 13], [71, 13], [72, 14], [73, 16]],
      bottom: [[0, 27], [1, 29], [72, 29], [73, 27]],
      glass: [[3, 6], [53, 6], [55, 12], [3, 12]], belt: 12, pillars: [[3, 7], [22, 23], [39, 40]],
      head: [[70, 14, 72, 16]], tail: [[0, 9, 1, 15]], dark: [[66, 26, 73, 29], [0, 26, 4, 29], [21, 28, 52, 29]],
      doors: [23, 40, 54], handles: [[34, 14, 2], [51, 14, 2]], mirror: [[52, 9, 2, 2]],
      rails: { y: 3, x0: 5, x1: 50 }, flares: true
    },
    sport: {
      name: "Deportivo", tipo: "Deportivo", w: 78, h: 26, ground: 24, r: 5, wheels: [17, 62],
      top: [[0, 13], [1, 10], [3, 8], [10, 8], [14, 9], [20, 9], [28, 5], [33, 4], [42, 4], [48, 6], [55, 10], [62, 10], [68, 11], [74, 13], [77, 16]],
      bottom: [[0, 20], [1, 22], [76, 22], [77, 20]],
      glass: [[29, 9], [33, 5], [42, 5], [48, 7], [53, 10], [30, 10]], belt: 10, pillars: [],
      head: [[72, 12, 76, 13]], tail: [[0, 11, 2, 12]], dark: [[22, 12, 27, 15], [70, 20, 77, 21], [0, 19, 6, 21]],
      doors: [28, 52], handles: [[45, 12, 1]], mirror: [[50, 7, 2, 2]],
      spoiler: [[2, 5, 8, 1], [4, 6, 1, 2], [8, 6, 1, 2]], caliper: true, stripe: 15
    },
    pickup: {
      name: "Pickup 4x4", tipo: "Pickup / Camioneta grande", w: 84, h: 35, ground: 33, r: 6, wheels: [17, 66],
      top: [[0, 13], [1, 11], [30, 11], [31, 5], [33, 4], [52, 4], [54, 5], [58, 12], [60, 13], [78, 13], [81, 14], [83, 17]],
      bottom: [[0, 26], [1, 28], [82, 28], [83, 26]],
      glass: [[33, 5], [52, 5], [57, 12], [33, 12]], belt: 12, pillars: [[43, 44]],
      head: [[79, 14, 82, 16]], tail: [[0, 13, 1, 18]], dark: [[78, 23, 83, 27], [0, 24, 3, 28], [81, 17, 83, 22]],
      doors: [31, 44, 58], handles: [[40, 14, 2], [54, 14, 2]], mirror: [[54, 9, 2, 2]],
      bedGap: 30, lightbar: { y: 3, x0: 36, x1: 50 }, flares: true, stripe: 20
    }
  };

  var COLORS = {
    rojo: "#c8202b", marino: "#1d3a7a", negro: "#22252e", blanco: "#e9edf2",
    plata: "#9aa4b1", turquesa: "#1fa7b8", amarillo: "#f2b705", militar: "#4d5a3a", naranja: "#e2641b"
  };

  /* ---------- utilidades ---------- */
  function hex(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mix(a, b, t) { return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]; }
  var INK = [10, 14, 30], WHITE = [255, 255, 255];
  function ramp(base) {
    var c = hex(base);
    return { o: mix(c, INK, 0.8), d2: mix(c, INK, 0.55), d1: mix(c, INK, 0.3), m: c, l1: mix(c, WHITE, 0.2), l2: mix(c, WHITE, 0.45), hi: mix(c, WHITE, 0.78) };
  }
  function plf(pts) {
    return function (x) {
      if (x < pts[0][0] || x > pts[pts.length - 1][0]) return null;
      for (var i = 1; i < pts.length; i++) {
        var x0 = pts[i - 1][0], y0 = pts[i - 1][1], x1 = pts[i][0], y1 = pts[i][1];
        if (x <= x1) { var t = x1 === x0 ? 0 : (x - x0) / (x1 - x0); return Math.round(y0 + (y1 - y0) * t); }
      }
      return pts[pts.length - 1][1];
    };
  }
  function inPoly(px, py, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- plano: qué es cada pixel (independiente del color) ---------- */
  var layouts = {};
  function layout(key) {
    if (layouts[key]) return layouts[key];
    var m = MODELS[key], W = m.w, H = m.h, g = new Uint8Array(W * H);
    var top = plf(m.top), bot = plf(m.bottom), cy = m.ground - m.r, x, y, i;
    function set(x, y, v) { if (x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = v; }
    function get(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? EMPTY : g[y * W + x]; }
    function rect(r, v, only) { for (y = r[1]; y <= r[3]; y++) for (x = r[0]; x <= r[2]; x++) if (!only || only(get(x, y))) set(x, y, v); }
    var isBody = function (v) { return v === BODY; };

    for (x = 0; x < W; x++) { var t = top(x), b = bot(x); if (t === null || b === null) continue; for (y = t; y <= b; y++) set(x, y, BODY); }
    (m.spoiler || []).forEach(function (r) { rect([r[0], r[1], r[0] + r[2] - 1, r[1] + r[3] - 1], BODY); });
    // arcos de las llantas y su sombra interior
    m.wheels.forEach(function (wx) {
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        var d = Math.hypot(x - wx, y - cy);
        if (d <= m.r + 1.6 && g[y * W + x] !== EMPTY) g[y * W + x] = (y < cy && d > m.r + 0.4) ? WELL : EMPTY;
      }
    });
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (get(x, y) === BODY && inPoly(x + 0.5, y + 0.5, m.glass)) set(x, y, GLASS);
    (m.pillars || []).forEach(function (p) { for (y = 0; y < H; y++) for (x = p[0]; x <= p[1]; x++) if (get(x, y) === GLASS) set(x, y, BODY); });
    (m.mirror || []).forEach(function (r) { rect([r[0], r[1], r[0] + r[2] - 1, r[1] + r[3] - 1], BODY, function (v) { return v !== EMPTY; }); });
    (m.dark || []).forEach(function (r) { rect(r, DARK, isBody); });
    (m.head || []).forEach(function (r) { rect(r, LIGHT, isBody); });
    (m.tail || []).forEach(function (r) { rect(r, TAIL, isBody); });

    // contorno: pixel sólido que toca vacío o el hueco de la llanta
    var out = [];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var v = g[y * W + x]; if (v === EMPTY || v === WELL) continue;
      var n = [get(x - 1, y), get(x + 1, y), get(x, y - 1), get(x, y + 1)];
      if (n.indexOf(EMPTY) > -1 || n.indexOf(WELL) > -1) out.push(y * W + x);
    }
    out.forEach(function (k) { g[k] = OUT; });
    // hule de las ventanas
    var trim = [];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      if (g[y * W + x] !== GLASS) continue;
      var nn = [get(x - 1, y), get(x + 1, y), get(x, y - 1), get(x, y + 1)];
      if (nn.indexOf(BODY) > -1 || nn.indexOf(OUT) > -1) trim.push(y * W + x);
    }
    trim.forEach(function (k) { g[k] = TRIM; });

    var L = { m: m, W: W, H: H, g: g, top: top, bot: bot, cy: cy };
    layouts[key] = L;
    return L;
  }

  /* ---------- pintar la carrocería ---------- */
  var GLASS_R = [[214, 243, 255], [140, 199, 228], [60, 108, 153], [31, 59, 99], [13, 27, 51]];
  function paint(key, color, accent) {
    var L = layout(key), m = L.m, W = L.W, H = L.H, g = L.g, R = ramp(color);
    var data = new Uint8ClampedArray(W * H * 4), x, y;
    function put(x, y, c, a) { var k = (y * W + x) * 4; data[k] = c[0]; data[k + 1] = c[1]; data[k + 2] = c[2]; data[k + 3] = a === undefined ? 255 : a; }
    function at(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? EMPTY : g[y * W + x]; }

    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var v = g[y * W + x], t = L.top(x), b = L.bot(x), chk = (x + y) & 1;
      if (v === EMPTY) continue;
      if (v === WELL) { put(x, y, [8, 10, 18]); continue; }
      if (v === OUT) { put(x, y, y > m.belt + 2 ? mix(R.o, INK, 0.3) : R.o); continue; }
      if (v === TRIM) { put(x, y, [10, 15, 28]); continue; }
      if (v === GLASS) {
        var gt = t + 1, f = (y - gt) / Math.max(1, m.belt - gt);
        var gi = f < 0.2 ? 1 : f < 0.45 ? 2 : f < 0.75 ? 3 : 4;
        if (f >= 0.2 && f < 0.3 && chk) gi = 1;
        var s = (x + y * 1.6) % 17;
        if (s < 1.2 || (s > 3 && s < 3.9)) gi = Math.max(0, gi - 2);
        put(x, y, GLASS_R[gi]); continue;
      }
      if (v === LIGHT) {
        var edge = at(x - 1, y) !== LIGHT || at(x + 1, y) !== LIGHT || at(x, y - 1) !== LIGHT || at(x, y + 1) !== LIGHT;
        put(x, y, edge ? [210, 218, 230] : chk ? [255, 255, 255] : [255, 236, 160]); continue;
      }
      if (v === TAIL) { var e2 = at(x, y - 1) !== TAIL || at(x, y + 1) !== TAIL; put(x, y, e2 ? [150, 14, 30] : chk ? [255, 70, 70] : [235, 30, 45]); continue; }
      if (v === DARK) { put(x, y, (y & 1) ? [24, 28, 40] : [44, 50, 66]); continue; }
      // carrocería
      var c;
      if (y <= t + 1) c = chk ? R.hi : R.l2;
      else if (y <= m.belt) c = R.l1;
      else if (y === m.belt + 1 && b - y > 3) c = R.hi;
      else {
        var fb = (y - m.belt - 1) / Math.max(1, b - m.belt - 1);
        if (fb < 0.34) c = R.l1;
        else if (fb < 0.42) c = chk ? R.l1 : R.m;
        else if (fb < 0.56) c = R.m;
        else if (fb < 0.64) c = R.l1;
        else if (fb < 0.86) c = R.d1;
        else c = R.d2;
      }
      // reflejos diagonales del cielo
      var sweep = (x - y * 1.3 + 400) % 46;
      if (y > m.belt + 1 && sweep < 1.4 && (y - m.belt) < (b - m.belt) * 0.6) c = R.l2;
      // bordes delantero y trasero más oscuros (volumen)
      if (at(x - 2, y) === EMPTY || at(x + 2, y) === EMPTY) c = mix(c, INK, 0.25);
      put(x, y, c);
    }
    // costuras de puertas y manijas
    (m.doors || []).forEach(function (dx) {
      for (y = m.belt + 1; y < H; y++) {
        if (at(dx, y) !== BODY) continue;
        put(dx, y, R.d2);
        if (at(dx + 1, y) === BODY) put(dx + 1, y, R.l1);
      }
    });
    (m.handles || []).forEach(function (h) {
      for (x = h[0]; x < h[0] + h[2]; x++) if (at(x, h[1]) === BODY) { put(x, h[1], [232, 238, 245]); if (at(x, h[1] + 1) === BODY) put(x, h[1] + 1, R.d2); }
    });
    if (m.bedGap) for (y = 0; y < H; y++) if (at(m.bedGap, y) === BODY) put(m.bedGap, y, R.o);
    if (m.stripe && accent) {
      var A = ramp(accent);
      for (x = 0; x < W; x++) for (var yy = m.stripe; yy <= m.stripe + 1; yy++) if (at(x, yy) === BODY) put(x, yy, yy === m.stripe ? A.l1 : A.d1);
    }
    if (m.rails) for (x = m.rails.x0; x <= m.rails.x1; x++) { put(x, m.rails.y, (x & 3) === 0 ? [80, 90, 105] : [28, 32, 44]); if ((x - m.rails.x0) % 15 === 0) put(x, m.rails.y + 1, [28, 32, 44]); }
    if (m.lightbar) for (x = m.lightbar.x0; x <= m.lightbar.x1; x++) put(x, m.lightbar.y, (x & 1) ? [255, 190, 60] : [40, 40, 48]);
    if (m.flares) m.wheels.forEach(function (wx) {
      for (y = 0; y < L.cy + 1; y++) for (x = wx - m.r - 4; x <= wx + m.r + 4; x++) {
        var d = Math.hypot(x - wx, y - L.cy);
        if (d > m.r + 1.6 && d <= m.r + 2.7 && (at(x, y) === BODY || at(x, y) === OUT)) put(x, y, (x + y) & 1 ? [30, 34, 44] : [42, 47, 60]);
      }
    });
    // sombra en el piso
    for (x = 2; x < W - 2; x++) {
      var edgeT = Math.min(x - 2, W - 3 - x) / 6, a = Math.round(90 * Math.min(1, edgeT));
      put(x, H - 1, [0, 0, 0], a);
    }
    return data;
  }

  /* ---------- llantas (giran por cuadro) ---------- */
  function wheel(data, W, cx, cy, r, phase, caliper) {
    var rim = Math.round(r * 0.62), k = 5, sec = Math.PI * 2 / k;
    for (var y = cy - r - 1; y <= cy + r + 1; y++) for (var x = cx - r - 1; x <= cx + r + 1; x++) {
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), c = null;
      if (d > r + 0.5) continue;
      if (d > r - 0.6) c = [12, 13, 18];
      else if (d > rim + 0.5) c = (dy < 0 && dx < 1 && d > r - 1.6) ? [64, 68, 80] : [34, 36, 45];
      else if (d > rim - 0.6) c = (dx + dy > 0) ? [139, 149, 163] : [214, 221, 230];
      else if (d <= 1.1) c = d < 0.5 ? [42, 47, 58] : [235, 240, 246];
      else {
        var a = Math.atan2(dy, dx) + phase, s = ((a % sec) + sec) % sec;
        if (s < sec * 0.4) c = dy < 0 ? [224, 230, 238] : [168, 178, 192];
        else {
          c = d > 1.6 ? [78, 84, 96] : [26, 29, 37];
          var a0 = Math.atan2(dy, dx);
          if (caliper && a0 > -1.3 && a0 < -0.3 && d > rim - 2.3) c = [214, 32, 40];
        }
      }
      if (x < 0 || y < 0 || x >= W) continue;
      var i = (y * W + x) * 4; data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
    }
  }

  /* ---------- render con caché ---------- */
  var cache = {};
  function makeCanvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function render(key, color, frame, accent) {
    frame = (frame || 0) & 3;
    var id = key + color + frame + (accent || "");
    if (cache[id]) return cache[id];
    var L = layout(key), m = L.m, base = paint(key, color, accent), data = new Uint8ClampedArray(base);
    m.wheels.forEach(function (wx) { wheel(data, L.W, wx, L.cy, m.r, frame * (Math.PI * 2 / 5) / 4, m.caliper); });
    var cv = makeCanvas(L.W, L.H);
    cv.getContext("2d").putImageData(new ImageData(data, L.W, L.H), 0, 0);
    cache[id] = cv;
    return cv;
  }

  /* ---------- lodo: máscara 0..3 por pixel ---------- */
  function dirtMask(key, seed) {
    var L = layout(key), m = L.m, W = L.W, H = L.H, g = L.g, R = rng(seed || 7), mask = new Uint8Array(W * H);
    var blobs = [];
    for (var n = 0; n < 26; n++) blobs.push([R() * W, H * (0.45 + R() * 0.6), 3 + R() * 9, 0.5 + R()]);
    m.wheels.forEach(function (wx) { blobs.push([wx, L.cy, m.r + 3, 2.2]); blobs.push([wx - m.r - 2, L.cy - 2, 4, 1.4]); });
    for (var y = 0; y < H - 1; y++) for (var x = 0; x < W; x++) {
      var v = g[y * W + x], inWheel = m.wheels.some(function (wx) { return Math.hypot(x - wx, y - L.cy) <= m.r + 0.5; });
      if (v === EMPTY && !inWheel) continue;
      if (v === WELL) continue;
      var s = 0;
      blobs.forEach(function (b) { var d = Math.hypot(x - b[0], (y - b[1]) * 1.4); if (d < b[2]) s += b[3] * (1 - d / b[2]); });
      s += (y / H) * 0.9 + R() * 0.6 - 0.6;
      if (v === GLASS || v === TRIM) s = Math.min(s, 1.0) + (R() < 0.55 ? 0.35 : -0.5);
      var lv = s > 2.3 ? 3 : s > 1.45 ? 2 : s > 0.75 ? 1 : 0;
      if (inWheel) lv = Math.max(lv, R() < 0.8 ? 2 : 3);
      mask[y * W + x] = lv;
    }
    // salpicaduras
    for (var k = 0; k < 40; k++) {
      var sx = Math.floor(R() * W), sy = Math.floor(H * 0.55 + R() * H * 0.4);
      if (sy < H - 1 && g[sy * W + sx] !== EMPTY && g[sy * W + sx] !== WELL) mask[sy * W + sx] = 3;
    }
    return mask;
  }
  var DIRT = [null, [170, 140, 96, 120], [118, 88, 54, 215], [70, 50, 30, 245]];
  function dirtCanvas(key, mask) {
    var L = layout(key), W = L.W, H = L.H, img = new Uint8ClampedArray(W * H * 4);
    for (var i = 0; i < W * H; i++) {
      var lv = mask[i]; if (!lv) continue;
      var c = DIRT[lv], j = (i % 7 === 0) ? 18 : 0;
      img[i * 4] = c[0] - j; img[i * 4 + 1] = c[1] - j; img[i * 4 + 2] = c[2] - j; img[i * 4 + 3] = c[3];
    }
    var cv = makeCanvas(W, H); cv.getContext("2d").putImageData(new ImageData(img, W, H), 0, 0); return cv;
  }

  /* pixeles de carrocería para el destello que barre el auto */
  function shinePixels(key) {
    var L = layout(key), out = [];
    for (var y = 0; y < L.H; y++) for (var x = 0; x < L.W; x++) { var v = L.g[y * L.W + x]; if (v === BODY || v === GLASS) out.push([x, y]); }
    return out;
  }
  function solid(key) { var L = layout(key); return function (x, y) { if (x < 0 || y < 0 || x >= L.W || y >= L.H) return false; var v = L.g[y * L.W + x]; if (v !== EMPTY && v !== WELL) return true; return L.m.wheels.some(function (wx) { return Math.hypot(x - wx, y - L.cy) <= L.m.r + 0.5; }); }; }

  global.PixelCars = {
    MODELS: MODELS, COLORS: COLORS, render: render, layout: layout,
    dirtMask: dirtMask, dirtCanvas: dirtCanvas, DIRT: DIRT, shinePixels: shinePixels, solid: solid, rng: rng
  };
})(window);
