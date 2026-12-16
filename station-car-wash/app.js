/* Station Car Wash · interactividad (precios de data.js) */
(function () {
  "use strict";
  var PC = window.PixelCars;
  var WA = "5214493668187";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem("scw." + k)); localStorage.setItem("scw." + k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ================= horario (hora de Aguascalientes) ================= */
  var HOURS = { 0: [9, 15], 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [9, 19] };
  var DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  var DAYS_S = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  var MONTHS_S = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function mxNow() {
    var o = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", weekday: "short", hour: "numeric", minute: "numeric", hour12: false, year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    var h = (+o.hour) % 24, m = +o.minute;
    return { dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), h: h, m: m, mins: h * 60 + m, y: +o.year, mo: +o.month, d: +o.day };
  }
  function fmtH(h) { var hh = Math.floor(h), mm = Math.round((h - hh) * 60), s = hh === 0 ? 12 : hh > 12 ? hh - 12 : hh; return s + (mm ? ":" + (mm < 10 ? "0" : "") + mm : "") + (hh < 12 ? " a.m." : " p.m."); }
  function statusInfo() {
    var n = mxNow(), t = HOURS[n.dow], open = n.mins >= t[0] * 60 && n.mins < t[1] * 60;
    if (open) {
      var left = t[1] * 60 - n.mins;
      return { open: true, text: left <= 60 ? "Abierto · cierra en " + left + " min" : "Abierto · cierra " + fmtH(t[1]) };
    }
    if (n.mins < t[0] * 60) return { open: false, text: "Cerrado · abre hoy " + fmtH(t[0]) };
    var nd = (n.dow + 1) % 7;
    return { open: false, text: "Cerrado · abre mañana " + fmtH(HOURS[nd][0]) };
  }
  function paintStatus() {
    var s = statusInfo();
    $$("[data-status]").forEach(function (el) { el.textContent = s.text; el.classList.toggle("open", s.open); el.classList.toggle("closed", !s.open); });
  }
  function paintHours() {
    var tb = $("#hours"), n = mxNow(); if (!tb) return;
    tb.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      return '<tr class="' + (d === n.dow ? "today" : "") + '"><td>' + DAYS[d] + "</td><td>" + fmtH(HOURS[d][0]) + " – " + fmtH(HOURS[d][1]) + "</td></tr>";
    }).join("");
  }

  /* ================= sonido (Web Audio, solo tras un toque) ================= */
  var AC = null, soundOn = store("sound") !== false, touched = false;
  ["pointerdown", "keydown"].forEach(function (n) { window.addEventListener(n, function () { touched = true; }, { capture: true, once: true }); });
  function ac() { if (!soundOn || !touched) return null; if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === "suspended") AC.resume(); return AC; }
  function tone(freq, dur, type, vol, slide, delay) {
    var a = ac(); if (!a) return;
    var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, hp) {
    var a = ac(); if (!a) return;
    var b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = "highpass"; f.frequency.value = hp || 1200; g.gain.value = vol || 0.05;
    s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start();
  }
  var SFX = {
    honk: function () { tone(392, 0.22, "square", 0.05); tone(494, 0.22, "square", 0.04); tone(392, 0.18, "square", 0.05, null, 0.26); tone(494, 0.18, "square", 0.04, null, 0.26); },
    pop: function () { tone(520, 0.09, "sine", 0.08, 980); },
    squish: function () { tone(180 + Math.random() * 80, 0.06, "triangle", 0.05, 90); },
    spray: function () { noise(0.12, 0.035, 2500); },
    stamp: function () { tone(110, 0.12, "square", 0.08, 60); noise(0.08, 0.06, 400); },
    chime: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, 0.25, "square", 0.035, null, i * 0.09); }); }
  };
  var lastSfx = {};
  function sfx(name, gap) { var now = performance.now(); if (gap && lastSfx[name] && now - lastSfx[name] < gap) return; lastSfx[name] = now; if (SFX[name]) SFX[name](); }
  function paintSoundBtn() { var b = $("[data-sound]"); if (!b) return; b.setAttribute("aria-pressed", soundOn ? "true" : "false"); b.setAttribute("aria-label", soundOn ? "Sonido activado" : "Sonido apagado"); }

  /* ================= fuente pixel 5 filas ================= */
  var FONT = {
    A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."], C: [".##", "#..", "#..", "#..", ".##"],
    D: ["##.", "#.#", "#.#", "#.#", "##."], E: ["###", "#..", "##.", "#..", "###"], H: ["#.#", "#.#", "###", "#.#", "#.#"],
    I: ["###", ".#.", ".#.", ".#.", "###"], L: ["#..", "#..", "#..", "#..", "###"], N: ["#..#", "##.#", "#.##", "#..#", "#..#"],
    O: [".#.", "#.#", "#.#", "#.#", ".#."], P: ["##.", "#.#", "##.", "#..", "#.."], R: ["##.", "#.#", "##.", "#.#", "#.#"],
    S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."], W: ["#...#", "#...#", "#.#.#", "#.#.#", ".#.#."],
    U: ["#.#", "#.#", "#.#", "#.#", "###"], J: ["..#", "..#", "..#", "#.#", ".#."], G: [".##", "#..", "#.#", "#.#", ".##"], "!": ["#", "#", "#", ".", "#"], " ": ["..", "..", "..", "..", ".."]
  };
  function textW(str, s) { s = s || 1; var w = 0; for (var i = 0; i < str.length; i++) w += ((FONT[str[i]] || FONT[" "])[0].length + 1) * s; return w - s; }
  function pixText(ctx, str, x, y, color, s, shadow) {
    s = s || 1;
    for (var pass = shadow ? 0 : 1; pass < 2; pass++) {
      var cx = x; ctx.fillStyle = pass === 0 ? shadow : color;
      for (var i = 0; i < str.length; i++) {
        var g = FONT[str[i]] || FONT[" "];
        for (var r = 0; r < 5; r++) for (var c = 0; c < g[r].length; c++) if (g[r][c] === "#") ctx.fillRect(cx + c * s + (pass ? 0 : s), y + r * s + (pass ? 0 : s), s, s);
        cx += (g[0].length + 1) * s;
      }
    }
  }
  function px(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

  /* ================= cielo según la hora real ================= */
  function skyFor(hour) {
    if (hour >= 20 || hour < 6) return { night: true, bands: ["#040a1c", "#07112b", "#0b1838", "#0f2047", "#142a58", "#1a3468"], hill: "#0b1734", city: "#0a1430", wall: "#123a73", wallDark: "#0c2a57" };
    if (hour >= 18) return { dusk: true, bands: ["#1f2f6e", "#3a3f86", "#6b4c8f", "#b65d7a", "#ef8a5e", "#ffb35c"], hill: "#3a2f5e", city: "#2b2752", wall: "#1a4f9c", wallDark: "#12397a" };
    if (hour < 8) return { dusk: true, bands: ["#2a3d7c", "#4f5f9c", "#8a7fb0", "#d89aa6", "#f7bf98", "#ffe0a8"], hill: "#4a4f7e", city: "#3c4272", wall: "#1d5cb0", wallDark: "#14438a" };
    return { bands: ["#2f7fd6", "#3f8fe0", "#55a3e8", "#6fb6ee", "#8cc9f3", "#a9daf6"], hill: "#5f86b8", city: "#4f74a8", wall: "#1f63bd", wallDark: "#164a94" };
  }

  /* ================= escena principal: el túnel ================= */
  function Scene(canvas) {
    var ctx = canvas.getContext("2d"), LW = 200, LH = 120, GY = 115, gx = 110, GW = 26;
    var bg = document.createElement("canvas"), cars = [], parts = [], t0 = performance.now(), last = t0, running = false, sky = null, raf = 0;
    var KEYS = ["sedan", "suv", "sport", "pickup", "hatch"], CNAMES = Object.keys(PC.COLORS), seed = 1;
    var R = PC.rng(42);

    function resize() {
      var w = canvas.parentElement.clientWidth || 360, sc = Math.max(2, Math.min(4, Math.round(w / 240)));
      LW = Math.ceil(w / sc); LH = 120; GY = LH - 5; gx = Math.round(LW * (LW < 240 ? 0.56 : 0.6)); GW = 26;
      canvas.width = LW; canvas.height = LH; ctx.imageSmoothingEnabled = false;
      drawBg();
    }
    function drawBg() {
      var n = mxNow(); sky = skyFor(n.h + n.m / 60);
      bg.width = LW; bg.height = LH; var b = bg.getContext("2d"), r = PC.rng(9), x, y, i;
      // cielo en bandas con tramado
      var bh = 12;
      sky.bands.forEach(function (c, k) { px(b, 0, k * bh, LW, bh, c); if (k) for (x = 0; x < LW; x += 2) px(b, x + (k & 1), k * bh, 1, 1, sky.bands[k - 1]); });
      px(b, 0, 6 * bh, LW, LH, sky.bands[5]);
      if (sky.night) {
        for (i = 0; i < LW / 4; i++) px(b, Math.floor(r() * LW), Math.floor(r() * 56), 1, 1, r() < 0.2 ? "#ffffff" : "#8fa6d6");
        circle(b, Math.round(LW * 0.82), 30, 6, "#f4f1e0"); circle(b, Math.round(LW * 0.82) + 3, 28, 5, sky.bands[2]);
      } else {
        var sy = sky.dusk ? 44 : 30, sx = Math.round(LW * 0.82);
        circle(b, sx, sy, 9, sky.dusk ? "rgba(255,190,90,.35)" : "rgba(255,240,170,.35)");
        circle(b, sx, sy, 6, sky.dusk ? "#ffb347" : "#ffe36a"); circle(b, sx - 1, sy - 1, 3, "#fff6c8");
        if (!sky.dusk) for (i = 0; i < 3; i++) cloud(b, Math.floor(r() * LW), 26 + Math.floor(r() * 20), r);
      }
      // cerro (silueta larga del poniente) y ciudad
      for (x = 0; x < LW; x++) {
        var hy = Math.round(58 - 6 * Math.sin(x / 23) - 4 * Math.sin(x / 9 + 1) - (x > LW * 0.15 && x < LW * 0.45 ? 5 * Math.sin((x - LW * 0.15) / (LW * 0.3) * Math.PI) : 0));
        px(b, x, hy, 1, 80 - hy, sky.hill);
      }
      x = 0;
      while (x < LW) {
        var bw = 6 + Math.floor(r() * 12), bh2 = 6 + Math.floor(r() * 20);
        px(b, x, 76 - bh2, bw, bh2, sky.city);
        for (y = 76 - bh2 + 2; y < 74; y += 3) for (i = x + 1; i < x + bw - 1; i += 2) if (r() < (sky.night ? 0.45 : 0.25)) px(b, i, y, 1, 1, sky.night ? (r() < 0.8 ? "#ffd56a" : "#9fd9ff") : "rgba(255,255,255,.25)");
        x += bw + 1;
      }
      // barda azul de Station con burbujas
      px(b, 0, 74, LW, 25, sky.wall); px(b, 0, 74, LW, 2, "#eaf3fb"); px(b, 0, 76, LW, 1, "#9cc0e6"); px(b, 0, 94, LW, 5, sky.wallDark);
      for (i = 0; i < LW / 6; i++) ring(b, Math.floor(r() * LW), 80 + Math.floor(r() * 13), 1 + Math.floor(r() * 3), "rgba(255,255,255," + (sky.night ? 0.25 : 0.45) + ")");
      for (x = 0; x < LW; x++) px(b, x, Math.round(91 + 1.5 * Math.sin(x / 6)), 1, 1, "rgba(255,255,255,.55)");
      // letrero
      var sx2 = 6, ss = textW("STATION", 2) + 30 < gx - GW ? 2 : 1, sw = Math.max(textW("STATION", ss), textW("CAR WASH")) + 8, sh = ss === 2 ? 17 : 14;
      px(b, sx2 - 2, 77, sw, sh, "#ffffff"); px(b, sx2 - 2, 77 + sh, sw, 1, "#9cc0e6");
      if (sky.night) px(b, sx2 - 3, 76, sw + 2, sh + 2, "rgba(255,80,90,.25)");
      pixText(b, "STATION", sx2 + 2 + Math.round((sw - 8 - textW("STATION", ss)) / 2), 79, "#d7262e", ss, "#7c0f15");
      pixText(b, "CAR WASH", sx2 + 2 + Math.round((sw - 8 - textW("CAR WASH")) / 2), 79 + 5 * ss + 3, "#1fa7b8");
      // palmeras
      palm(b, gx - GW - 9, 98); palm(b, LW - 9, 98);
      // banqueta y calle
      px(b, 0, 99, LW, 3, "#a8b4c4"); for (x = 0; x < LW; x += 9) px(b, x, 99, 1, 3, "#8794a6");
      px(b, 0, 102, LW, 1, "#e6ebf1"); px(b, 0, 103, LW, LH - 103, sky.night ? "#1c2030" : "#2b303d");
      for (x = 0; x < LW; x += 3) px(b, x, 104 + (x % 2), 1, 1, sky.night ? "#23283a" : "#343a49");
      for (x = 4; x < LW; x += 16) px(b, x, LH - 2, 8, 1, "#d8c26a");
      // charcos brillantes bajo el túnel
      px(b, gx - GW + 2, 106, GW * 2 - 4, 1, "rgba(120,210,235,.35)"); px(b, gx - GW + 6, 109, GW * 2 - 14, 1, "rgba(120,210,235,.25)");
    }
    function circle(c, cx, cy, rr, col) { c.fillStyle = col; for (var y = -rr; y <= rr; y++) { var w = Math.round(Math.sqrt(rr * rr - y * y)); c.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
    function ring(c, cx, cy, rr, col) { c.fillStyle = col; for (var a = 0; a < 16; a++) c.fillRect(Math.round(cx + Math.cos(a / 16 * 6.283) * rr), Math.round(cy + Math.sin(a / 16 * 6.283) * rr), 1, 1); }
    function cloud(c, x, y, r) { var w = 10 + Math.floor(r() * 12); px(c, x, y, w, 3, "#ffffff"); px(c, x + 2, y - 2, w - 6, 2, "#ffffff"); px(c, x + 4, y - 3, 4, 1, "#ffffff"); px(c, x, y + 3, w, 1, "#d6ecfb"); }
    function palm(c, x, base) {
      for (var y = 60; y < base; y++) { var sx = x + Math.round(Math.sin((y - 60) / 14) * 2); px(c, sx, y, 2, 1, (y & 3) ? "#7a5634" : "#5e3f25"); }
      var tx = x + Math.round(Math.sin(0) * 2), green = ["#2f8f4e", "#24703c", "#3fae5f"];
      [[-9, 3], [-6, -3], [0, -5], [6, -3], [9, 3], [-11, 7], [11, 7]].forEach(function (d, k) {
        for (var s = 0; s <= 10; s++) { var t = s / 10; px(c, Math.round(tx + d[0] * t), Math.round(60 + d[1] * t + 4 * t * t), 2, 1, green[k % 3]); }
      });
      px(c, tx - 1, 59, 4, 3, "#3fae5f");
    }

    function spawn(x) {
      var key = KEYS[Math.floor(R() * KEYS.length)], col = PC.COLORS[CNAMES[Math.floor(R() * CNAMES.length)]], L = PC.layout(key);
      seed++;
      cars.push({ key: key, col: col, accent: key === "pickup" ? "#e2641b" : "#e9edf2", x: x, w: L.W, h: L.H, dist: 0, dirt: PC.dirtCanvas(key, PC.dirtMask(key, seed)), bounce: 0, pip: 0, glint: -1, done: false });
    }
    function step(dt, t) {
      if (!cars.length || cars[cars.length - 1].x > 26) spawn(-90);
      cars.forEach(function (c) {
        var inWash = c.x + c.w > gx - GW && c.x < gx + GW, sp = inWash ? 9 : 28;
        // no chocar con el de adelante
        var ahead = cars[cars.indexOf(c) - 1];
        if (ahead && ahead.x - (c.x + c.w) < 8) sp = Math.min(sp, 4);
        c.x += sp * dt; c.dist += sp * dt;
        if (c.bounce > 0) c.bounce = Math.max(0, c.bounce - dt * 4);
        if (c.pip > 0) c.pip -= dt;
        if (!c.done && c.x > gx + 1) { c.done = true; c.glint = 0; }
        if (c.glint >= 0) { c.glint += dt * 70; if (c.glint > c.w + c.h + 10) c.glint = -1; }
        if (inWash && !REDUCED) {
          if (Math.random() < dt * 30) parts.push({ x: gx - GW + 3 + Math.random() * (GW * 2 - 6), y: 64, vx: 0, vy: 40 + Math.random() * 30, life: 0.7, kind: "drop" });
          if (Math.random() < dt * 18) parts.push({ x: gx + (Math.random() - 0.5) * 8, y: GY - Math.random() * c.h, vx: (Math.random() - 0.5) * 10, vy: -8 - Math.random() * 10, life: 1.2, kind: "foam", r: Math.random() < 0.3 ? 2 : 1 });
        }
        if (c.done && Math.random() < dt * 3) parts.push({ x: c.x + Math.random() * c.w, y: GY - c.h + 4 + Math.random() * (c.h - 8), vx: 0, vy: 0, life: 0.6, kind: "spark" });
      });
      cars = cars.filter(function (c) { return c.x < LW + 4; });
      parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
      parts = parts.filter(function (p) { return p.life > 0 && p.y < GY + 1; });
    }
    function draw(t) {
      ctx.drawImage(bg, 0, 0);
      // postes traseros del túnel
      px(ctx, gx - GW - 3, 58, 3, GY - 58, "#8b97a8"); px(ctx, gx + GW, 58, 3, GY - 58, "#8b97a8");
      // cortinas traseras
      curtains(t, 0.55);
      cars.forEach(function (c) {
        var y = Math.round(GY - c.h + 1 - (c.bounce > 0 ? Math.round(Math.sin(c.bounce * Math.PI) * 3) : 0)), x = Math.round(c.x);
        if (sky.night) { ctx.fillStyle = "rgba(255,230,150,.16)"; ctx.beginPath(); ctx.moveTo(x + c.w - 2, y + c.h - 12); ctx.lineTo(x + c.w + 34, y + c.h - 18); ctx.lineTo(x + c.w + 34, y + c.h - 2); ctx.closePath(); ctx.fill(); }
        ctx.drawImage(PC.render(c.key, c.col, Math.floor(c.dist / 1.6), c.accent), x, y);
        // el lodo solo queda en la parte que todavía no pasa el túnel
        var cut = gx - x;
        if (cut > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, Math.min(cut, c.w), c.h); ctx.clip(); ctx.drawImage(c.dirt, x, y); ctx.restore(); }
        if (c.glint >= 0) glint(ctx, c, x, y);
        if (c.pip > 0) { var bw = textW("PIP!") + 6; px(ctx, x + c.w - bw, y - 9, bw, 8, "#ffffff"); px(ctx, x + c.w - 6, y - 1, 2, 2, "#ffffff"); pixText(ctx, "PIP!", x + c.w - bw + 3, y - 7, "#d7262e"); }
      });
      // viga, letrero y luces del túnel
      px(ctx, gx - GW - 4, 54, GW * 2 + 8, 10, "#eef4fa"); px(ctx, gx - GW - 4, 62, GW * 2 + 8, 2, "#d7262e"); px(ctx, gx - GW - 4, 64, GW * 2 + 8, 1, "#7c0f15");
      pixText(ctx, "STATION", gx - Math.round(textW("STATION") / 2), 56, "#d7262e");
      for (var k = 0; k < 6; k++) px(ctx, gx - GW + 2 + k * 10, 53, 2, 1, ((Math.floor(t * 4) + k) & 1) ? "#2bc0d0" : "#0e5f69");
      px(ctx, gx - GW - 3, 64, 1, GY - 64, "#dfe6ef"); px(ctx, gx + GW + 2, 64, 1, GY - 64, "#5d6878");
      curtains(t + 0.4, 0.8, true);
      parts.forEach(function (p) {
        if (p.kind === "drop") px(ctx, Math.round(p.x), Math.round(p.y), 1, 2, "rgba(170,230,250,.85)");
        else if (p.kind === "foam") { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.r, p.r); }
        else { var s = p.life > 0.3 ? 1 : 0; px(ctx, Math.round(p.x), Math.round(p.y) - s, 1, 1 + 2 * s, "#ffffff"); px(ctx, Math.round(p.x) - s, Math.round(p.y), 1 + 2 * s, 1, "#ffffff"); }
      });
    }
    function curtains(t, alpha, front) {
      ctx.globalAlpha = alpha;
      for (var i = 0, x = gx - GW + 2; x < gx + GW - 1; x += 3, i++) {
        var len = 16 + (i % 3) * 3, sw = REDUCED ? 0 : Math.round(Math.sin(t * 5 + i * 0.7) * 1.5);
        var col = ["#d7262e", "#2bc0d0", "#1d3a7a"][i % 3];
        if (front && i % 2) continue;
        for (var y = 0; y < len; y++) px(ctx, x + Math.round(sw * y / len), 65 + y, 2, 1, col);
      }
      ctx.globalAlpha = 1;
    }
    function glint(c2, c, x, y) {
      var pts = c.pts || (c.pts = PC.shinePixels(c.key));
      c2.fillStyle = "rgba(255,255,255,.85)";
      pts.forEach(function (p) { var d = p[0] + p[1] - c.glint; if (d > -1.5 && d < 1.5) c2.fillRect(x + p[0], y + p[1], 1, 1); });
    }
    function loop(now) {
      var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      step(dt, now / 1000); draw(now / 1000);
      if (running) raf = requestAnimationFrame(loop);
    }
    function start() { if (running || REDUCED) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    canvas.addEventListener("pointerdown", function (e) {
      var r = canvas.getBoundingClientRect(), lx = (e.clientX - r.left) / r.width * LW, ly = (e.clientY - r.top) / r.height * LH;
      cars.forEach(function (c) { if (lx >= c.x && lx <= c.x + c.w && ly >= GY - c.h - 4 && ly <= GY + 2) { c.bounce = 1; c.pip = 0.7; sfx("honk", 250); if (REDUCED) draw(0); } });
    });
    resize();
    // primer cuadro: un auto a la mitad del lavado
    spawn(gx - 40); cars[0].done = false; spawn(-30);
    for (var i = 0; i < 20; i++) step(0.05, 0);
    draw(0);
    window.addEventListener("resize", function () { var was = running; stop(); resize(); draw(0); if (was) start(); });
    setInterval(drawBg, 60000);
    return { start: start, stop: stop };
  }

  /* ================= juego: lávalo tú ================= */
  function Scrub(canvas) {
    var ctx = canvas.getContext("2d"), LW = 100, LH = 50, key = store("model") || "suv", colorName = store("color") || "negro";
    var mask, foam, wet, initial = 1, ox, oy, L, tool = "soap", down = false, parts = [], doneShown = false, glintT = -1, autoT = -1, seed = 11;
    canvas.width = LW; canvas.height = LH; ctx.imageSmoothingEnabled = false;
    var dirtImg = ctx.createImageData(1, 1);

    function setup() {
      L = PC.layout(key); seed++;
      mask = PC.dirtMask(key, seed); foam = new Uint8Array(mask.length); wet = new Float32Array(mask.length);
      // un poco más de lodo para el juego
      var solid = PC.solid(key);
      for (var i = 0; i < mask.length; i++) if (mask[i] === 0 && solid(i % L.W, Math.floor(i / L.W)) && Math.random() < 0.15) mask[i] = 1;
      initial = count(); ox = Math.floor((LW - L.W) / 2); oy = LH - 7 - L.H + 1;
      dirtImg = ctx.createImageData(L.W, L.H); doneShown = false; glintT = -1; autoT = -1; $("#done").hidden = true;
      rebuild(); meter(); draw();
    }
    function count() { var n = 0; for (var i = 0; i < mask.length; i++) if (mask[i]) n++; return n; }
    function rebuild() {
      var d = dirtImg.data;
      for (var i = 0; i < mask.length; i++) {
        var k = i * 4, x = i % L.W, y = Math.floor(i / L.W);
        if (foam[i]) { var f = ((x + y) & 1) ? [244, 251, 255, 245] : [200, 232, 245, 235]; d[k] = f[0]; d[k + 1] = f[1]; d[k + 2] = f[2]; d[k + 3] = f[3]; }
        else if (mask[i]) { var c = PC.DIRT[mask[i]], j = (i % 7 === 0) ? 18 : 0; d[k] = c[0] - j; d[k + 1] = c[1] - j; d[k + 2] = c[2] - j; d[k + 3] = c[3]; }
        else if (wet[i] > 0) { d[k] = 255; d[k + 1] = 255; d[k + 2] = 255; d[k + 3] = Math.round(70 * wet[i]); }
        else d[k + 3] = 0;
      }
    }
    var dirtCv = document.createElement("canvas");
    function draw(t) {
      t = t || 0;
      // cochera
      px(ctx, 0, 0, LW, LH, "#13285a");
      for (var y = 0; y < LH - 8; y += 6) for (var x = (y / 6) % 2 ? 0 : 5; x < LW; x += 10) px(ctx, x, y, 9, 5, "#163066");
      px(ctx, 0, LH - 8, LW, 8, "#26314a"); px(ctx, 0, LH - 8, LW, 1, "#3c4a66");
      for (x = 30; x < 70; x += 2) px(ctx, x, LH - 3, 1, 1, "#141a28");
      px(ctx, LW / 2 - 12, 1, 24, 2, "#c9d2dc"); ctx.fillStyle = "rgba(255,255,230,.06)"; ctx.beginPath(); ctx.moveTo(LW / 2 - 10, 3); ctx.lineTo(LW / 2 + 10, 3); ctx.lineTo(LW / 2 + 40, LH - 8); ctx.lineTo(LW / 2 - 40, LH - 8); ctx.fill();
      pixText(ctx, "STATION", 3, 3, "rgba(215,38,46,.8)");
      ctx.drawImage(PC.render(key, PC.COLORS[colorName], 0, "#e9edf2"), ox, oy);
      dirtCv.width = L.W; dirtCv.height = L.H; dirtCv.getContext("2d").putImageData(dirtImg, 0, 0);
      ctx.drawImage(dirtCv, ox, oy);
      if (glintT >= 0) {
        var pts = PC.shinePixels(key); ctx.fillStyle = "rgba(255,255,255,.9)";
        pts.forEach(function (p) { var d = p[0] + p[1] - glintT; if (d > -1.5 && d < 1.5) ctx.fillRect(ox + p[0], oy + p[1], 1, 1); });
      }
      parts.forEach(function (p) {
        if (p.kind === "drop") px(ctx, Math.round(p.x), Math.round(p.y), 1, 2, "rgba(150,220,245,.9)");
        else if (p.kind === "bub") { ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.fillStyle = "rgba(255,255,255,.8)"; px(ctx, Math.round(p.x), Math.round(p.y), p.r, p.r, "rgba(255,255,255,.85)"); }
        else { px(ctx, Math.round(p.x), Math.round(p.y) - 1, 1, 3, "#fff"); px(ctx, Math.round(p.x) - 1, Math.round(p.y), 3, 1, "#fff"); }
      });
    }
    function meter() {
      var left = count(), pct = Math.round(left / initial * 100);
      $("#meter-bar").style.width = pct + "%";
      $("#meter-txt").textContent = pct > 0 ? "Lodo: " + pct + "%" : "¡Rechinando de limpio!";
      if (!doneShown && left / initial < 0.035) finish();
    }
    function finish() {
      doneShown = true; for (var i = 0; i < mask.length; i++) { mask[i] = 0; foam[i] = 0; }
      rebuild(); $("#meter-bar").style.width = "0%"; $("#meter-txt").textContent = "¡Rechinando de limpio!";
      glintT = 0; sfx("chime");
      for (var k = 0; k < 24; k++) parts.push({ x: ox + Math.random() * L.W, y: oy + Math.random() * L.H, vx: 0, vy: -4, life: 0.5 + Math.random() * 1.2, kind: "spark" });
      setTimeout(function () { $("#done").hidden = false; }, 700);
      kick();
    }
    function apply(lx, ly) {
      var rad = tool === "soap" ? 3.6 : 4.2, cx = lx - ox, cy = ly - oy, changed = false;
      for (var y = Math.floor(cy - rad); y <= cy + rad; y++) for (var x = Math.floor(cx - rad); x <= cx + rad; x++) {
        if (x < 0 || y < 0 || x >= L.W || y >= L.H || Math.hypot(x - cx, y - cy) > rad) continue;
        var i = y * L.W + x;
        if (tool === "soap") { if (mask[i] && !foam[i]) { foam[i] = 1; changed = true; } }
        else {
          if (foam[i]) { foam[i] = 0; mask[i] = 0; wet[i] = 1; changed = true; }
          else if (mask[i] && Math.random() < 0.12) { mask[i]--; changed = true; if (!mask[i]) wet[i] = 1; }
        }
      }
      if (tool === "soap") { sfx("squish", 110); if (Math.random() < 0.5) parts.push({ x: lx + (Math.random() - 0.5) * 6, y: ly, vx: (Math.random() - 0.5) * 6, vy: -10 - Math.random() * 8, life: 0.8, kind: "bub", r: Math.random() < 0.3 ? 2 : 1 }); }
      else { sfx("spray", 140); for (var k = 0; k < 3; k++) parts.push({ x: lx + (Math.random() - 0.5) * 8, y: ly - 4, vx: (Math.random() - 0.5) * 8, vy: 30 + Math.random() * 30, life: 0.5, kind: "drop" }); }
      if (changed) { rebuild(); meter(); }
      kick();
    }
    function point(e) { var r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; }
    canvas.addEventListener("pointerdown", function (e) { down = true; canvas.setPointerCapture(e.pointerId); var p = point(e); apply(p[0], p[1]); });
    canvas.addEventListener("pointermove", function (e) { if (!down) return; var p = point(e); apply(p[0], p[1]); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { canvas.addEventListener(n, function () { down = false; }); });

    var animating = false, lastT = 0;
    function kick() { if (!animating) { animating = true; lastT = performance.now(); requestAnimationFrame(tick); } }
    function tick(now) {
      var raw = Math.max(0, (now - lastT) / 1000), dt = Math.min(0.05, raw); lastT = now;
      parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
      parts = parts.filter(function (p) { return p.life > 0 && p.y < LH - 7; });
      var wetChanged = false;
      for (var i = 0; i < wet.length; i++) if (wet[i] > 0) { wet[i] = Math.max(0, wet[i] - dt * 0.8); wetChanged = true; }
      if (wetChanged) rebuild();
      if (glintT >= 0) { glintT += dt * 60; if (glintT > L.W + L.H + 20) glintT = doneShown && !REDUCED ? -40 : -1; }
      if (doneShown && !REDUCED && Math.random() < dt * 4) parts.push({ x: ox + Math.random() * L.W, y: oy + 3 + Math.random() * (L.H - 8), vx: 0, vy: 0, life: 0.5, kind: "spark" });
      if (autoT >= 0) autoStep(Math.min(0.4, raw));
      draw(now / 1000);
      if (parts.length || wetChanged || glintT >= 0 || autoT >= 0 || (doneShown && !REDUCED)) requestAnimationFrame(tick); else animating = false;
    }
    function autoStep(dt) {
      autoT += dt;
      var span = L.W + 8, phase = autoT < 1.6 ? "soap" : "water", f = (autoT % 1.6) / 1.6, lx = ox - 4 + f * span;
      tool = phase;
      for (var y = oy; y < oy + L.H; y += 3) apply(lx, y);
      if (autoT >= 3.2) { autoT = -1; tool = $("input[name=tool]:checked").value; if (!doneShown) finish(); }
    }

    // controles
    var models = $("#models"), sw = $("#swatches");
    Object.keys(PC.MODELS).forEach(function (k) {
      var lab = document.createElement("label"); lab.className = "model";
      lab.innerHTML = '<input type="radio" name="model" value="' + k + '"' + (k === key ? " checked" : "") + ' /><span></span>';
      var c = PC.render(k, "#c9d2dc", 0), cv = document.createElement("canvas"); cv.width = c.width; cv.height = c.height; cv.className = "pixel"; cv.getContext("2d").drawImage(c, 0, 0);
      cv.setAttribute("aria-hidden", "true");
      lab.querySelector("span").appendChild(cv); lab.querySelector("span").appendChild(document.createTextNode(PC.MODELS[k].name));
      models.appendChild(lab);
    });
    Object.keys(PC.COLORS).forEach(function (n) {
      var lab = document.createElement("label"); lab.className = "swatch";
      lab.innerHTML = '<input type="radio" name="color" value="' + n + '"' + (n === colorName ? " checked" : "") + ' aria-label="' + n + '" /><span style="background:' + PC.COLORS[n] + '"></span>';
      sw.appendChild(lab);
    });
    models.addEventListener("change", function (e) { key = e.target.value; store("model", key); sfx("pop"); setup(); });
    sw.addEventListener("change", function (e) { colorName = e.target.value; store("color", colorName); sfx("pop"); draw(); });
    $$("input[name=tool]").forEach(function (r) { r.addEventListener("change", function () { tool = r.value; sfx("pop"); }); });
    $("[data-autowash]").addEventListener("click", function () { if (doneShown) setup(); autoT = 0; kick(); });
    $("[data-redirty]").addEventListener("click", function () { sfx("pop"); setup(); });
    setup();
    return { get: function () { return { key: key, color: colorName }; } };
  }

  /* ================= túnel automático: 50 autos al azar, sucios → limpios ================= */
  var SHADES = {
    rojo: "#c8202b", marino: "#1d3a7a", negro: "#22252e", blanco: "#e9edf2", plata: "#9aa4b1", turquesa: "#1fa7b8",
    amarillo: "#f2b705", militar: "#4d5a3a", naranja: "#e2641b", vino: "#7a1f2b", "azul rey": "#2557c9", verde: "#2f8f4e",
    "gris oxford": "#4a4f5a", arena: "#c9b28a", morado: "#5b3a8c", cobre: "#b0643a", celeste: "#7cc3e8", grafito: "#33363d",
    "champaña": "#d8c7a0", "verde menta": "#6fcfa8"
  };
  var LEVELS = [
    { id: "polvo", name: "Polvo de la semana" }, { id: "lodo", name: "Lodo" },
    { id: "pesado", name: "Lodo pesado" }, { id: "lodazal", name: "Lodazal de rancho" }
  ];
  var EXTRA_N = { tint: "polarizado", two: "techo bicolor", stripe: "franja", box: "portaequipaje", wing: "alerón" };
  function makeVariants(n) {
    var R = PC.rng(2026), keys = Object.keys(PC.MODELS), cols = Object.keys(SHADES), seen = {}, out = [], tries = 0;
    while (out.length < n && tries++ < 5000) {
      var model = keys[Math.floor(R() * keys.length)], color = cols[Math.floor(R() * cols.length)], ex = [];
      ["tint", "two", "stripe", "box", "wing"].forEach(function (e) {
        if (e === "box" && (model === "sport" || model === "pickup")) return;
        if (e === "wing" && model !== "hatch" && model !== "sedan") return;
        if (R() < (e === "tint" ? 0.45 : 0.22)) ex.push(e);
      });
      if (ex.length > 2) ex.length = 2;
      var id = model + color + ex.join(); if (seen[id]) continue; seen[id] = 1;
      var acc = cols[Math.floor(R() * cols.length)]; if (acc === color) acc = color === "blanco" ? "negro" : "blanco";
      out.push({ n: out.length + 1, model: model, color: color, ex: ex, acc: acc, level: Math.floor(R() * 4), seed: 100 + out.length * 7 });
    }
    return out;
  }
  var TOP = 6; // margen arriba para portaequipaje y alerón
  var vcache = {};
  function variantCanvas(v, frame) {
    var id = v.n + "-" + (frame & 3); if (vcache[id]) return vcache[id];
    var L = PC.layout(v.model), m = L.m, W = L.W, H = L.H;
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H + TOP;
    var c = cv.getContext("2d"); c.drawImage(PC.render(v.model, SHADES[v.color], frame, SHADES[v.acc]), 0, TOP);
    var img = c.getImageData(0, TOP, W, H), d = img.data, ac = hexRgb(SHADES[v.acc]);
    var roof = hexRgb(v.color === "negro" || v.color === "grafito" ? "#e9edf2" : "#1b1e26");
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var g = L.g[y * W + x], k = (y * W + x) * 4;
      if (g === 2 && v.ex.indexOf("tint") > -1) { d[k] = d[k] * 0.35; d[k + 1] = d[k + 1] * 0.38; d[k + 2] = d[k + 2] * 0.45; }
      if (g === 1 && v.ex.indexOf("two") > -1 && y <= L.top(x) + 2 && y < m.belt) { var s = ((x + y) & 1) ? 1.25 : 1; d[k] = Math.min(255, roof[0] * s); d[k + 1] = Math.min(255, roof[1] * s); d[k + 2] = Math.min(255, roof[2] * s); }
      if (g === 1 && v.ex.indexOf("stripe") > -1 && !m.stripe && (y === m.belt + 3 || y === m.belt + 4)) { var f = y === m.belt + 3 ? 1 : 0.7; d[k] = ac[0] * f; d[k + 1] = ac[1] * f; d[k + 2] = ac[2] * f; }
    }
    c.putImageData(img, 0, TOP);
    var x0, x1, ty;
    if (v.ex.indexOf("box") > -1) { // portaequipaje sobre el techo
      ty = TOP + L.top(Math.round(W * 0.45)); x0 = Math.round(W * 0.28); x1 = Math.round(W * 0.62);
      px(c, x0, ty - 5, x1 - x0, 4, "#1b1e26"); px(c, x0 + 1, ty - 5, x1 - x0 - 2, 1, "#5d6475"); px(c, x0 + 3, ty - 1, 1, 1, "#5d6475"); px(c, x1 - 4, ty - 1, 1, 1, "#5d6475");
    }
    if (v.ex.indexOf("wing") > -1) { // alerón trasero
      ty = TOP + L.top(3); px(c, 1, ty - 3, 9, 2, "#1b1e26"); px(c, 3, ty - 1, 1, 2, "#1b1e26"); px(c, 7, ty - 1, 1, 2, "#1b1e26"); px(c, 1, ty - 3, 9, 1, SHADES[v.acc]);
    }
    vcache[id] = cv; return cv;
  }
  function hexRgb(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function levelMask(v) {
    var L = PC.layout(v.model), mask = PC.dirtMask(v.model, v.seed), solid = PC.solid(v.model), R = PC.rng(v.seed * 3);
    for (var i = 0; i < mask.length; i++) {
      var x = i % L.W, y = Math.floor(i / L.W), s = solid(x, y), lv = mask[i];
      if (v.level === 0) lv = lv && R() < 0.75 ? 1 : (s && R() < 0.12 ? 1 : 0);
      else if (v.level === 2) lv = s && (lv || R() < 0.3) ? Math.min(3, lv + 1) : lv;
      else if (v.level === 3) lv = s ? Math.min(3, Math.max(lv + 1, R() < 0.85 ? 2 : 1)) : lv;
      mask[i] = lv;
    }
    return mask;
  }

  function AutoShow(canvas) {
    var ctx = canvas.getContext("2d"), LW = 120, LH = 58, FLOOR = LH - 8;
    canvas.width = LW; canvas.height = LH; ctx.imageSmoothingEnabled = false;
    var VARS = makeVariants(50), order = [], oi = 0, washed = 0;
    var car, L, mask, foam, wet, initial, img, dcv = document.createElement("canvas"), parts = [], t = 0, phase = "in", pt = 0, x = 0, running = false, last = 0, raf = 0;
    var D_ = { in: 1.3, look: 0.7, soap: 1.6, gap: 0.3, rinse: 1.6, shine: 1.5, out: 1.1 }, SEQ = ["in", "look", "soap", "gap", "rinse", "shine", "out"];
    var cap = $("#show-cap"), lvlEl = $("#show-lvl"), bar = $("#show-bar"), mtxt = $("#show-txt"), cnt = $("#show-count");
    function shuffle() { order = VARS.slice(); for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = order[i]; order[i] = order[j]; order[j] = tmp; } oi = 0; }
    function next() {
      if (oi >= order.length) shuffle();
      car = order[oi++]; L = PC.layout(car.model); mask = levelMask(car); foam = new Uint8Array(mask.length); wet = new Float32Array(mask.length);
      initial = Math.max(1, count()); img = ctx.createImageData(L.W, L.H); dcv.width = L.W; dcv.height = L.H;
      phase = "in"; pt = 0; parts = [];
      var m = PC.MODELS[car.model];
      cap.textContent = "Auto " + car.n + " de 50 · " + m.name + " " + car.color + (car.ex.length ? " · " + car.ex.map(function (e) { return EXTRA_N[e]; }).join(" · ") : "");
      lvlEl.textContent = LEVELS[car.level].name; lvlEl.dataset.lv = car.level;
      rebuild(); meter();
    }
    function count() { var n = 0; for (var i = 0; i < mask.length; i++) if (mask[i]) n++; return n; }
    function meter() {
      var pct = Math.round(count() / initial * 100);
      bar.style.width = pct + "%"; mtxt.textContent = pct > 0 ? "Suciedad: " + pct + "%" : "¡Rechinando de limpio!";
    }
    function rebuild() {
      var d = img.data;
      for (var i = 0; i < mask.length; i++) {
        var k = i * 4, px_ = i % L.W, py = Math.floor(i / L.W);
        if (foam[i]) { var f = ((px_ + py) & 1) ? [244, 251, 255, 245] : [200, 232, 245, 235]; d[k] = f[0]; d[k + 1] = f[1]; d[k + 2] = f[2]; d[k + 3] = f[3]; }
        else if (mask[i]) { var c = PC.DIRT[mask[i]], j = (i % 7 === 0) ? 18 : 0; d[k] = c[0] - j; d[k + 1] = c[1] - j; d[k + 2] = c[2] - j; d[k + 3] = c[3]; }
        else if (wet[i] > 0) { d[k] = 255; d[k + 1] = 255; d[k + 2] = 255; d[k + 3] = Math.round(80 * wet[i]); }
        else d[k + 3] = 0;
      }
      dcv.getContext("2d").putImageData(img, 0, 0);
    }
    function cx() { return Math.round((LW - L.W) / 2); }
    function sweepX(p) { return -3 + p * (L.W + 6); }
    function step(dt) {
      pt += dt; var p = Math.min(1, pt / D_[phase]), ox = cx(), changed = false, i;
      if (phase === "in") x = -L.W - 4 + (ox + L.W + 4) * (1 - Math.pow(1 - p, 3));
      else if (phase === "out") x = ox + (LW + 6 - ox) * p * p;
      else x = ox;
      if (phase === "soap" || phase === "rinse") {
        var sx = sweepX(p);
        for (i = 0; i < mask.length; i++) {
          var mx_ = i % L.W; if (mx_ > sx) continue;
          if (phase === "soap") { if (mask[i] && !foam[i] && Math.random() < 0.6 + p) { foam[i] = 1; changed = true; } }
          else if (foam[i] || mask[i]) { foam[i] = 0; mask[i] = 0; wet[i] = 1; changed = true; }
        }
        if (!REDUCED) for (var k = 0; k < 3; k++) parts.push(phase === "soap"
          ? { x: x + sx + (Math.random() - 0.5) * 4, y: FLOOR - Math.random() * L.H, vx: (Math.random() - 0.5) * 8, vy: -6 - Math.random() * 10, life: 0.9, kind: "bub", r: Math.random() < 0.3 ? 2 : 1 }
          : { x: x + sx + (Math.random() - 0.5) * 3, y: FLOOR - L.H - 4, vx: (Math.random() - 0.5) * 6, vy: 40 + Math.random() * 30, life: 0.6, kind: "drop" });
      }
      for (i = 0; i < wet.length; i++) if (wet[i] > 0) { wet[i] = Math.max(0, wet[i] - dt * 0.7); changed = true; }
      if (phase === "shine" && Math.random() < dt * 14) parts.push({ x: x + Math.random() * L.W, y: FLOOR - L.H + 4 + Math.random() * (L.H - 8), vx: 0, vy: 0, life: 0.5, kind: "spark" });
      if (changed) { rebuild(); meter(); }
      parts.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; });
      parts = parts.filter(function (q) { return q.life > 0 && q.y < FLOOR + 1; });
      if (pt >= D_[phase]) {
        var ni = SEQ.indexOf(phase) + 1;
        if (phase === "rinse") { for (i = 0; i < mask.length; i++) { mask[i] = 0; foam[i] = 0; } rebuild(); meter(); washed++; cnt.textContent = washed; }
        if (ni >= SEQ.length) next(); else { phase = SEQ[ni]; pt = 0; }
      }
      t += dt;
    }
    function draw() {
      // cochera con arco de lavado
      px(ctx, 0, 0, LW, LH, "#13285a");
      for (var y = 0; y < FLOOR; y += 6) for (var xx = (y / 6) % 2 ? 0 : 5; xx < LW; xx += 10) px(ctx, xx, y, 9, 5, "#163066");
      px(ctx, 0, FLOOR, LW, LH - FLOOR, "#26314a"); px(ctx, 0, FLOOR, LW, 1, "#3c4a66");
      for (var k = 0; k < LW; k += 2) px(ctx, k, LH - 3, 1, 1, "#141a28");
      pixText(ctx, "STATION", 3, 3, "rgba(215,38,46,.85)");
      var moving = phase === "in" || phase === "out", fr = moving ? Math.floor(t * 18) : 0;
      var vc = variantCanvas(car, fr), cy = FLOOR - L.H + 1, bob = moving ? (Math.floor(t * 9) & 1) : 0;
      ctx.drawImage(vc, Math.round(x), cy - TOP - bob);
      ctx.drawImage(dcv, Math.round(x), cy - bob);
      if (phase === "shine") {
        var g = (pt / D_.shine) * (L.W + L.H + 20); ctx.fillStyle = "rgba(255,255,255,.9)";
        (car.pts || (car.pts = PC.shinePixels(car.model))).forEach(function (q) { var dd = q[0] + q[1] - g; if (dd > -1.5 && dd < 1.5) ctx.fillRect(Math.round(x) + q[0], cy + q[1], 1, 1); });
      }
      // arco que barre el auto
      if (phase === "soap" || phase === "rinse") {
        var ax = Math.round(x + sweepX(Math.min(1, pt / D_[phase]))), col = phase === "soap" ? "#ff4049" : "#2bc0d0";
        px(ctx, ax - 1, FLOOR - L.H - 9, 3, L.H + 9, "rgba(255,255,255,.12)");
        px(ctx, ax - 4, FLOOR - L.H - 10, 9, 3, col); px(ctx, ax, FLOOR - L.H - 7, 1, 2, "#e9edf2");
        for (var b = 0; b < 4; b++) px(ctx, ax - 3 + b * 2, FLOOR - L.H - 6, 1, 1, (Math.floor(t * 10) + b) & 1 ? "#ffffff" : col);
      }
      parts.forEach(function (q) {
        if (q.kind === "drop") px(ctx, Math.round(q.x), Math.round(q.y), 1, 2, "rgba(150,220,245,.9)");
        else if (q.kind === "bub") px(ctx, Math.round(q.x), Math.round(q.y), q.r, q.r, "rgba(255,255,255,.85)");
        else { px(ctx, Math.round(q.x), Math.round(q.y) - 1, 1, 3, "#fff"); px(ctx, Math.round(q.x) - 1, Math.round(q.y), 3, 1, "#fff"); }
      });
      var label = { in: "", look: "", soap: "JABON", gap: "", rinse: "AGUA", shine: "LISTO!", out: "" }[phase];
      if (label) { var w = textW(label) + 6; px(ctx, LW - w - 3, 3, w, 9, phase === "shine" ? "#d7262e" : "rgba(6,13,31,.8)"); pixText(ctx, label, LW - w, 5, "#ffffff"); }
    }
    function loop(now) { var dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt); draw(); if (running) raf = requestAnimationFrame(loop); }
    shuffle(); next();
    if (REDUCED) { // sin animación: muestra el auto ya lavado
      x = cx(); for (var i = 0; i < mask.length; i++) mask[i] = 0; rebuild(); meter(); phase = "look"; draw();
    } else { x = cx(); draw(); }
    return {
      start: function () { if (running || REDUCED) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); },
      stop: function () { running = false; cancelAnimationFrame(raf); }
    };
  }

  /* ================= antes / después ================= */
  function BeforeAfter() {
    var a = $("#ba-after"), d = $("#ba-dirty"), key = "suv", col = PC.COLORS.negro, W = 110, H = 46;
    [a, d].forEach(function (c, i) {
      c.width = W; c.height = H; var x = c.getContext("2d"), L = PC.layout(key), ox = Math.floor((W - L.W) / 2), oy = H - 6 - L.H + 1;
      px(x, 0, 0, W, H, i ? "#2a2418" : "#13285a");
      for (var y = 0; y < H - 6; y += 6) for (var xx = (y / 6) % 2 ? 0 : 5; xx < W; xx += 10) px(x, xx, y, 9, 5, i ? "#30291c" : "#163066");
      px(x, 0, H - 6, W, 6, i ? "#3a3123" : "#26314a");
      x.drawImage(PC.render(key, col, 0, "#e9edf2"), ox, oy);
      if (i) {
        var m = PC.dirtMask(key, 77);
        var solid = PC.solid(key);
        for (var k = 0; k < m.length; k++) if (solid(k % L.W, Math.floor(k / L.W)) && m[k] < 2 && Math.random() < 0.6) m[k]++;
        x.drawImage(PC.dirtCanvas(key, m), ox, oy);
      } else {
        x.fillStyle = "rgba(255,255,255,.9)";
        PC.shinePixels(key).forEach(function (p) { var dd = p[0] + p[1] - 38; if (dd > -1.5 && dd < 1.5) x.fillRect(ox + p[0], oy + p[1], 1, 1); });
        [[ox + 12, oy + 16], [ox + 50, oy + 10], [ox + 64, oy + 22], [ox + 30, oy + 26]].forEach(function (s) { px(x, s[0], s[1] - 2, 1, 5, "#fff"); px(x, s[0] - 2, s[1], 5, 1, "#fff"); });
        for (var r = 0; r < W; r += 2) px(x, r, H - 5, 1, 1, "rgba(140,200,240,.5)");
      }
    });
    var range = $("#ba-range"), before = $("#ba-before"), line = $("#ba-line");
    function upd() { var v = +range.value; before.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)"; line.style.left = v + "%"; }
    range.addEventListener("input", upd); upd();
    // pequeño vaivén para invitar a moverlo
    if (!REDUCED && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect();
        var t0 = performance.now();
        (function wob(now) { var t = (now - t0) / 1000; if (t > 1.6) { range.value = 50; upd(); return; } range.value = 50 + Math.sin(t * 4) * 22 * (1 - t / 1.6); upd(); requestAnimationFrame(wob); })(t0);
      }, { threshold: 0.6 });
      io.observe($("#ba"));
    }
  }

  /* ================= datos reales: tamaños y dinero ================= */
  var D = window.SCW, SZ = D.SIZES;
  function mx(n) { return "$" + (Math.round(n * 100) / 100).toLocaleString("es-MX", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function withIva(n) { return Math.round(n * (1 + D.IVA) * 100) / 100; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function extra(id) { return D.EXTRAS.filter(function (e) { return e.id === id; })[0]; }
  function extraPrice(id, s, qty) { var e = extra(id); return e.each ? e.each * (qty || 1) : e.price[s]; }
  function pack(n) { return D.PACKS[n - 1]; }

  // un solo tamaño para todo el sitio (precios, asesor y reserva)
  var size = Math.max(0, SZ.map(function (s) { return s.id; }).indexOf(store("size"))), sizeSubs = [];
  function onSize(f) { sizeSubs.push(f); }
  function setSize(i) {
    size = i; store("size", SZ[i].id);
    $$("[data-sizes] input").forEach(function (inp) { inp.checked = +inp.value === i; });
    $$("[data-size-name]").forEach(function (el) { el.textContent = SZ[i].label; });
    sizeSubs.forEach(function (f) { f(); });
  }
  function buildSizes() {
    $$("[data-sizes]").forEach(function (box) {
      var nm = "size-" + box.dataset.sizes;
      box.innerHTML = SZ.map(function (s, i) {
        return '<label class="size"><input type="radio" name="' + nm + '" value="' + i + '"' + (i === size ? " checked" : "") + ' /><span><i class="bars b' + (i + 1) + '" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i><b class="size-l">' + s.label + '</b><small>' + s.sign + "</small></span></label>";
      }).join("");
      box.addEventListener("change", function (e) { if (e.target.name === nm) { setSize(+e.target.value); sfx("pop", 60); } });
    });
    $$("[data-size-name]").forEach(function (el) { el.textContent = SZ[size].label; });
  }

  /* ================= de dónde llegó (QR impresos) ================= */
  var ORIGENES = { me: "tarjeta de mesa", ca: "caja", es: "colgante del espejo" };
  var params = new URLSearchParams(location.search), origen = ORIGENES[params.get("q")] || "";
  try { if (origen) sessionStorage.setItem("scw-origen", origen); else origen = sessionStorage.getItem("scw-origen") || ""; } catch (e) {}

  /* ================= paquetes y precios ================= */
  function Prices() {
    var box = $("#packs"), alc = $("#alc");
    var TIER = { 1: "lav", 2: "lav", 3: "lav", 4: "lav", 5: "ext", 6: "ext", 7: "int", 8: "int" };
    var TIER_T = { lav: "Lavado", ext: "Exterior + cera", int: "Interior a fondo" };
    function paint(first) {
      box.innerHTML = D.PACKS.map(function (p) {
        return '<article class="pack t-' + TIER[p.n] + '"><header><span class="pack-n pix">' + p.n + '</span><span class="pack-t pix">' + TIER_T[TIER[p.n]] + "</span></header>" +
          "<h3>" + p.name + "</h3><ul>" + p.items.map(function (it) { return "<li>" + D.ITEMS[it] + "</li>"; }).join("") + "</ul>" +
          '<p class="pack-p"><b class="' + (first ? "" : "bump") + '">' + mx(p.price[size]) + '</b><small>' + SZ[size].label + "</small></p>" +
          '<button class="btn btn-line" type="button" data-pick-pack="' + p.n + '">Lo quiero</button></article>';
      }).join("");
      alc.innerHTML = D.EXTRAS.map(function (e) {
        return "<tr><th scope=\"row\">" + e.name + "</th><td>" + (e.each ? mx(e.each) + " <small>" + e.unit + "</small>" : mx(e.price[size])) + "</td></tr>";
      }).join("") + D.QUOTE.map(function (q) { return '<tr class="quote"><th scope="row">' + q + "</th><td>Cotiza sin compromiso</td></tr>"; }).join("");
    }
    $("#special").innerHTML = D.SPECIAL.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pick-pack]"); if (!b) return;
      var r = $('#svc input[value="' + b.dataset.pickPack + '"]'); if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
      sfx("pop"); $("#reservar").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    });
    paint(true); onSize(function () { paint(false); });
  }

  /* ================= motor: ¿qué paquete conviene? ================= */
  // Cubre: el paquete ya trae el servicio pedido (o uno mejor)
  function covers(items, it) {
    if (items.indexOf(it) >= 0) return true;
    // la limpieza interior básica incluye aspirado: Plus/Premium Exterior cuestan lo mismo que Paquete 3 + cera (por confirmar con Station)
    if (it === "asp") return items.indexOf("aspp") >= 0 || items.indexOf("intb") >= 0 || items.indexOf("int") >= 0;
    if (it === "intb") return items.indexOf("int") >= 0;
    var m = /^cera(\d)$/.exec(it);
    if (m) return items.some(function (x) { var k = /^cera(\d)$/.exec(x); return k && +k[1] >= +m[1]; });
    return false;
  }
  // Lo que no trae el paquete se suma suelto; si no se vende suelto, ese paquete no sirve
  function loose(it) {
    return { asp: ["aspp", "Aspirado profundo"], aspp: ["aspp", "Aspirado profundo"], cera1: ["cera2", "Cera exprés"], cera2: ["cera2", "Cera exprés"], cera3: ["cera3", "Cera premium"], cera4: ["cera4", "Sellador cerámico"], plas: ["plas", "Hidratación en plásticos"], piel: ["piel", "Hidratación en piel"] }[it] || null;
  }
  function wants(f) {
    var w = { req: ["ext"], fixed: [], quote: [] }, cera = +f.cera.value, int = +f.int.value, lodo = +f.lodo.value;
    if (cera) w.req.push("cera" + cera);
    if (int === 1) w.req.push("asp", "intb");
    if (int === 2) w.req.push("aspp", "intb");
    if (int === 3) w.req.push("aspp", "int");
    if (int === 4) w.quote.push("Lavado interior a profundidad");
    if (f.plas.checked) w.req.push("plas");
    if (f.piel.checked) w.req.push("piel");
    if (lodo) w.fixed.push({ id: lodo === 2 ? "xlodo" : "lodo", qty: 1 });
    if (f.motor.checked) w.fixed.push({ id: "motor", qty: 1 });
    ["faro", "parabrisas", "lateral"].forEach(function (k) { var q = Math.max(0, Math.min(+f[k].max, Math.round(+f[k].value || 0))); if (q) w.fixed.push({ id: k, qty: q }); });
    if (f.pintura.checked) w.quote.push("Descontaminación de pintura");
    if (f.pulido.checked) w.quote.push("Pulido, abrillantado y encerado");
    return w;
  }
  function option(p, w, s) {
    var lines = [{ name: p.name, price: p.price[s], pack: true }], dup = {};
    for (var i = 0; i < w.req.length; i++) {
      var it = w.req[i]; if (covers(p.items, it)) continue;
      var l = loose(it); if (!l) return null;
      if (dup[l[0]]) continue; dup[l[0]] = 1;
      // si ya va un servicio suelto mejor (p. ej. aspirado profundo), no se repite
      lines.push({ id: l[0], name: l[1] + (it === "cera1" ? " (en lugar de cera líquida)" : ""), price: extraPrice(l[0], s) });
    }
    w.fixed.forEach(function (x) { var e = extra(x.id); lines.push({ id: x.id, name: e.name + (x.qty > 1 ? " × " + x.qty : ""), price: extraPrice(x.id, s, x.qty) }); });
    var total = lines.reduce(function (a, l) { return a + l.price; }, 0);
    var bonus = p.items.filter(function (it) { return !w.req.some(function (r) { return r === it || covers([it], r); }); });
    return { pack: p, lines: lines, total: total, bonus: bonus, quote: w.quote, has: p.items.length + lines.length };
  }
  // lo que trae de más un paquete frente a otro, sin contar lo que ya pediste (o algo mejor)
  function gain(o, best, w) {
    return o.pack.items.filter(function (it) { return !covers(best.pack.items, it) && !w.req.some(function (r) { return covers([r], it); }); });
  }
  function advise(w, s, forced) {
    var opts = D.PACKS.map(function (p) { return option(p, w, s); }).filter(Boolean);
    opts.sort(function (a, b) { return a.total - b.total || a.lines.length - b.lines.length || b.bonus.length - a.bonus.length || a.pack.n - b.pack.n; });
    var best = forced ? opts.filter(function (o) { return o.pack.n === forced; })[0] || opts[0] : opts[0];
    // ¿por poco más hay un paquete que trae más cosas?
    var up = opts.filter(function (o) {
      return o !== best && o.total > best.total && o.total - best.total <= Math.max(80, best.total * 0.3) &&
        o.lines.length <= best.lines.length && best.pack.items.every(function (it) { return covers(o.pack.items, it); }) && gain(o, best, w).length;
    })[0] || null;
    return { best: best, up: forced ? null : up, cheapest: opts[0] };
  }

  /* ================= ya estoy aquí: ubicación, wi-fi y asesor ================= */
  var STATION = { lat: 21.9274908, lng: -102.3051997 }, RADIUS = 120, HERE_TTL = 3 * 3600 * 1000;
  // La contraseña no va en texto plano en el código. Es una cortesía, no seguridad: el alcance real es el de la señal.
  var WIFI = { ssid: "INFINITUM27FE", x: "Lgw+ITUbKQ9pKQ==", k: "Valle-de-las-Trojes-720" };
  function wifiPass() { var b = atob(WIFI.x), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b.charCodeAt(i) ^ WIFI.k.charCodeAt(i % WIFI.k.length)); return s; }
  function meters(a, b) {
    var R = 6371000, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dg = (b.lng - a.lng) * r;
    var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dg / 2) * Math.sin(dg / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function fmtDist(m) { return m < 1000 ? Math.round(m / 10) * 10 + " m" : (m < 10000 ? (m / 1000).toFixed(1) : Math.round(m / 1000)) + " km"; }
  var OS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : /Android/i.test(navigator.userAgent) ? "android" : "otro";

  function Here() {
    var gate = $("#gate"), lock = $("#gate-lock"), open = $("#gate-open"), msgEl = $("#gate-msg"), far = $("#gate-far");
    var form = $("#adv"), pickEl = $("#pick"), mode = "locked", forced = 0, last = null, busy = false;

    function msg(t, kind) { msgEl.innerHTML = t; msgEl.className = "gate-msg" + (kind ? " " + kind : ""); }
    function unlock(m) {
      mode = m; gate.dataset.state = m; lock.hidden = m === "here"; open.hidden = false;
      if (m === "here") { lock.hidden = true; } else { lock.hidden = false; lock.classList.add("compact"); }
      $("#welcome").innerHTML = m === "here"
        ? '<span class="ok" aria-hidden="true">✓</span> <b>Estás en Station.</b> ¡Bienvenido! Conéctate y arma tu lavado.'
        : '<span class="demo" aria-hidden="true">👀</span> <b>Modo demostración.</b> El asesor funciona igual; el Wi‑Fi solo se muestra dentro de Station.';
      $("#wifi-on").hidden = m !== "here"; $("#wifi-off").hidden = m === "here";
      if (m === "here") { paintWifi(); dockHere(); toast(); }
      advise_();
    }
    function locate(fromUser) {
      if (busy) return;
      if (!("geolocation" in navigator) || !window.isSecureContext) { msg("Tu navegador no comparte la ubicación. Pide la contraseña del Wi‑Fi en caja o usa el QR de tu mesa.", "warn"); return; }
      busy = true; gate.classList.add("checking"); far.hidden = true;
      msg('<span class="spin" aria-hidden="true"></span> Buscando tu ubicación…');
      navigator.geolocation.getCurrentPosition(function (pos) {
        busy = false; gate.classList.remove("checking");
        var c = pos.coords, d = meters(STATION, { lat: c.latitude, lng: c.longitude }), acc = c.accuracy || 0;
        if (d - Math.min(acc, 100) <= RADIUS) {
          store("here", Date.now()); msg(""); sfx("chime"); unlock("here");
          var w = $("#welcome"); if (fromUser) { w.focus({ preventScroll: true }); }
          return;
        }
        if (!fromUser) { msg(""); return; }
        if (acc > 1000 && d < 20000) { msg("Tu ubicación salió imprecisa (±" + fmtDist(acc) + "). Activa la <b>ubicación precisa</b> y vuelve a intentar.", "warn"); return; }
        msg("Estás a <b>" + fmtDist(d) + "</b> de Station. Esto se abre cuando llegues.", "warn"); far.hidden = false;
      }, function (err) {
        busy = false; gate.classList.remove("checking");
        if (err.code === 1) {
          msg("No diste permiso de ubicación. " + (OS === "ios"
            ? "En iPhone: <b>Ajustes › Privacidad › Localización › Safari</b> (o tu navegador) › «Preguntar» o «Al usar la app», y vuelve a tocar el botón."
            : "Toca el candado junto a la dirección › <b>Permisos › Ubicación › Permitir</b>, y vuelve a tocar el botón.") + " También puedes pedir la contraseña en caja.", "warn");
        } else msg("No pudimos obtener tu ubicación. Revisa que el GPS esté prendido y vuelve a intentar.", "warn");
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    }

    // Wi-Fi
    function paintWifi() {
      var steps = {
        ios: ["Toca <b>Copiar contraseña</b>.", "Abre <b>Ajustes › Wi‑Fi</b>.", "Elige <b>" + WIFI.ssid + "</b>, mantén presionado el campo y toca <b>Pegar</b>.", "Toca <b>Conectarse</b> y regresa aquí."],
        android: ["Toca <b>Copiar contraseña</b>.", "Baja la barra de notificaciones y mantén presionado <b>Wi‑Fi</b>.", "Elige <b>" + WIFI.ssid + "</b> y pega la contraseña.", "Toca <b>Conectar</b> y regresa aquí."],
        otro: ["Copia la contraseña.", "Abre la configuración de Wi‑Fi.", "Elige <b>" + WIFI.ssid + "</b> y pega la contraseña."]
      }[OS];
      $("#wifi-steps").innerHTML = steps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    }
    var shown = false;
    $("[data-show-pass]").addEventListener("click", function () {
      if (mode !== "here") return; shown = !shown;
      $("#wifi-pass").textContent = shown ? wifiPass() : "••••••••••"; this.textContent = shown ? "Ocultar" : "Ver"; this.setAttribute("aria-pressed", shown);
    });
    $("[data-copy-pass]").addEventListener("click", function () {
      if (mode !== "here") return;
      var p = wifiPass(), done = function () { $("#copied").textContent = "✓ Copiada. Ahora abre tu Wi‑Fi y pégala."; sfx("chime"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(p).then(done, fallback); else fallback();
      function fallback() { var t = document.createElement("textarea"); t.value = p; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) { $("#copied").textContent = "Mantén presionada la contraseña para copiarla."; } t.remove(); if (!shown) $("[data-show-pass]").click(); }
    });
    $(".wifi-qr-box").addEventListener("toggle", function () {
      if (!this.open || mode !== "here" || $("#wifi-qr").firstChild) return;
      loadScript("vendor/qrcode-generator.js", function () {
        var q = window.qrcode(0, "M"); q.addData("WIFI:S:" + WIFI.ssid + ";T:WPA;P:" + wifiPass() + ";H:false;;"); q.make();
        $("#wifi-qr").innerHTML = qrSvg(q, "Código QR para conectarse a la red " + WIFI.ssid);
      });
    });

    // asesor
    function advise_() {
      var w = wants(form), r = advise(w, size, forced), b = r.best; last = { w: w, r: r };
      var p = b.pack, bonus = b.bonus.length ? '<p class="pick-bonus">Además trae: ' + b.bonus.map(function (i) { return D.ITEMS[i]; }).join(" · ") + "</p>" : "";
      var html = '<div class="pick-head"><span class="pick-n pix">' + p.n + '</span><div><small>' + (forced ? "Elegiste" : "Te conviene") + "</small><b>" + p.name + "</b><span>para " + SZ[size].long + "</span></div></div>" +
        '<ul class="pick-lines">' + b.lines.map(function (l, i) {
          return "<li" + (l.pack ? ' class="main"' : "") + "><span>" + (i ? "+ " : "") + esc(l.name) + (l.pack ? "<small>" + p.items.map(function (it) { return D.ITEMS[it]; }).join(" · ") + "</small>" : "") + "</span><b>" + mx(l.price) + "</b></li>";
        }).join("") + "</ul>" + bonus +
        '<div class="pick-total"><span>Total en efectivo</span><b class="bump">' + mx(b.total) + '</b></div><p class="pick-iva">Con tarjeta o transferencia: <b>' + mx(withIva(b.total)) + "</b> (con IVA)</p>" +
        (b.quote.length ? '<p class="pick-quote">Se cotiza en caja: ' + b.quote.join(" · ") + "</p>" : "") +
        (r.up ? '<div class="pick-up"><p><span aria-hidden="true">💡</span> Por <b>' + mx(r.up.total - b.total) + " más</b>: " + r.up.pack.name + ". Además trae " + gain(r.up, b, w).map(function (i) { return D.ITEMS[i].toLowerCase(); }).join(", ") + '.</p><button class="mini" type="button" data-force="' + r.up.pack.n + '">Ver ese</button></div>' : "") +
        (forced ? '<p class="pick-back"><button class="linkish" type="button" data-force="0">Volver a la recomendación (' + r.cheapest.pack.name + " · " + mx(r.cheapest.total) + ")</button></p>" : "") +
        '<div class="pick-actions"><button class="btn btn-red" type="button" data-ticket>Mostrar en caja</button><a class="btn btn-wa" target="_blank" rel="noopener" href="' + waHref(b) + '" data-sfx="pop">Mandar por WhatsApp</a></div>';
      pickEl.innerHTML = html;
      $("#pick-bar").innerHTML = '<span class="pix">' + p.n + "</span><span>" + (forced ? "Elegiste " : "Te conviene ") + p.name + "</span><b>" + mx(b.total) + "</b>";
    }
    function lines(b) {
      return b.lines.map(function (l) { return (l.pack ? "" : "+ ") + l.name + " " + mx(l.price); });
    }
    function waHref(b) {
      var L = ["¡Hola Station Car Wash! 👋 " + (mode === "here" ? "Ya estoy aquí." : "Voy para allá."), "", "🚗 " + SZ[size].long].concat(lines(b));
      L.push("💵 Total: " + mx(b.total) + " en efectivo");
      if (b.quote.length) L.push("💬 Cotizar: " + b.quote.join(", "));
      if (origen) L.push("Llegué por: " + origen);
      return "https://wa.me/" + WA + "?text=" + encodeURIComponent(L.join("\n"));
    }
    form.addEventListener("change", function (e) { if (e.target.name && e.target.name.indexOf("size-") !== 0) { forced = 0; sfx("pop", 60); } advise_(); });
    form.addEventListener("input", function (e) { if (e.target.type === "number") { forced = 0; advise_(); } });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    // botones − / + en los contadores
    $$(".stepper", form).forEach(function (st) {
      var inp = $("input", st);
      ["−", "+"].forEach(function (s, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "step"; b.textContent = s;
        b.setAttribute("aria-label", (i ? "Más " : "Menos ") + $("span", st).firstChild.textContent.trim().toLowerCase());
        b.addEventListener("click", function () { var v = Math.max(+inp.min, Math.min(+inp.max, (+inp.value || 0) + (i ? 1 : -1))); if (v !== +inp.value) { inp.value = v; forced = 0; sfx("pop"); advise_(); } });
        if (i) st.appendChild(b); else st.insertBefore(b, inp);
      });
    });
    var PRESETS = {
      fuera: { cera: 0, int: 0 }, ambos: { cera: 0, int: 1 }, brillo: { cera: 2, int: 1 }, nuevo: { cera: 1, int: 3, plas: 1, piel: 1 }
    };
    $$("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        var P = PRESETS[b.dataset.preset];
        form.cera.value = P.cera; form.int.value = P.int; form.plas.checked = !!P.plas; form.piel.checked = !!P.piel;
        $$(".preset", form).forEach(function (x) { x.classList.toggle("on", x === b); });
        forced = 0; sfx("pop"); advise_();
      });
    });
    pickEl.addEventListener("click", function (e) {
      var f = e.target.closest("[data-force]"); if (f) { forced = +f.dataset.force; sfx("pop"); advise_(); return; }
      if (e.target.closest("[data-ticket]")) ticket(last.r.best);
    });
    onSize(advise_);

    function ticket(b) {
      var d = $("#ticket");
      $("#ticket-body").innerHTML = '<p class="t-size">' + SZ[size].long + '</p><p class="t-n" id="t-title">' + (b.pack.n <= 4 ? "Paquete " + b.pack.n : b.pack.name) + "</p>" +
        '<ul class="t-lines">' + b.lines.map(function (l, i) { return "<li><span>" + (i ? "+ " : "") + esc(l.name) + "</span><b>" + mx(l.price) + "</b></li>"; }).join("") + "</ul>" +
        '<p class="t-total"><span>Total en efectivo</span><b>' + mx(b.total) + '</b></p><p class="t-iva">Tarjeta o transferencia: ' + mx(withIva(b.total)) + "</p>" +
        (b.quote.length ? '<p class="t-quote">Cotizar: ' + b.quote.join(" · ") + "</p>" : "");
      if (d.showModal) d.showModal(); else d.setAttribute("open", ""); sfx("chime");
    }

    // botones de ubicación y demostración
    $$("[data-locate]").forEach(function (b) { b.addEventListener("click", function () { sfx("pop"); locate(true); }); });
    $("[data-demo]").addEventListener("click", function () { sfx("pop"); unlock("demo"); $("#welcome").focus({ preventScroll: true }); $("#gate-open").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); });

    // ¿ya lo confirmó hace poco? ¿ya dio permiso? ¿llegó por el QR de la mesa?
    var recent = store("here"); if (recent && Date.now() - recent < HERE_TTL) unlock("here");
    else {
      if (params.get("q") === "me") {
        setTimeout(function () { $("#aqui").scrollIntoView({ behavior: "auto" }); locate(true); }, 300);
      } else if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: "geolocation" }).then(function (st) { if (st.state === "granted") locate(false); }).catch(function () {});
      }
    }
    return { isHere: function () { return mode === "here"; } };
  }
  function dockHere() {
    var a = $('[data-dock="a"]'), b = $('[data-dock="b"]');
    a.href = "#wifi"; a.innerHTML = '<span aria-hidden="true">📶</span>Wi‑Fi';
    b.href = "#adv"; b.innerHTML = '<span aria-hidden="true">🧾</span>Mi paquete';
  }
  function toast() {
    var t = $("#here-toast"); if (!t || params.get("q") === "me" || store("toast-off") === new Date().toDateString()) return;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) t.hidden = true; }).observe($("#aqui"));
    var sec = $("#aqui"), r = sec.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return;
    t.hidden = false; t.addEventListener("click", function () { t.hidden = true; store("toast-off", new Date().toDateString()); });
    setTimeout(function () { t.hidden = true; }, 9000);
  }
  function loadScript(src, cb) {
    if (loadScript[src]) { if (window.qrcode) cb(); return; } loadScript[src] = 1;
    var s = document.createElement("script"); s.src = src; s.onload = cb; document.head.appendChild(s);
  }
  function qrSvg(q, label) {
    var n = q.getModuleCount(), m = 4, d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + (c + m) + " " + (r + m) + "h1v1h-1z";
    return '<svg viewBox="0 0 ' + (n + 2 * m) + " " + (n + 2 * m) + '" role="img" aria-label="' + esc(label) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#0a1630"/></svg>';
  }

  /* ================= reservar / preguntar disponibilidad ================= */
  function Booking(game) {
    var svc = $("#svc"), ex = $("#book-extras"), days = $("#days"), hour = $("#hour"), msg = $("#msg"), send = $("#wa-send"), tot = $("#book-total");
    var EXTRA_IDS = [["aspp", 1], ["motor", 1], ["faro", 2], ["plas", 1], ["piel", 1], ["cera2", 1], ["cera3", 1], ["cera4", 1]];
    var vehColor = null, sel = +store("pack") || 3, exSel = {};
    function paintChoices() {
      svc.innerHTML = D.PACKS.map(function (p) {
        return '<label class="chip pack-chip"><input type="radio" name="svc" value="' + p.n + '"' + (p.n === sel ? " checked" : "") + ' /><span><i class="pix">' + p.n + "</i>" + p.name + "<em>" + mx(p.price[size]) + "</em></span></label>";
      }).join("");
      ex.innerHTML = EXTRA_IDS.map(function (x) {
        var e = extra(x[0]), nm = x[0] === "faro" ? "Pulido de faros (los 2)" : e.name;
        return '<label class="chip chip-s"><input type="checkbox" name="extra" value="' + x[0] + '"' + (exSel[x[0]] ? " checked" : "") + " /><span>+ " + nm + " <em>" + mx(extraPrice(x[0], size, x[1])) + "</em></span></label>";
      }).join("");
    }
    function buildDays() {
      var n = mxNow(), html = "";
      for (var i = 0; i < 7; i++) {
        var dt = new Date(Date.UTC(n.y, n.mo - 1, n.d + i)), dow = dt.getUTCDay();
        var label = i === 0 ? "Hoy" : i === 1 ? "Mañana" : DAYS_S[dow] + " " + dt.getUTCDate();
        var closed = i === 0 && n.mins >= HOURS[dow][1] * 60 - 30;
        var val = i === 0 ? "Hoy" : i === 1 ? "Mañana (" + DAYS[dow].toLowerCase() + " " + dt.getUTCDate() + " " + MONTHS_S[dt.getUTCMonth()] + ")" : DAYS[dow] + " " + dt.getUTCDate() + " " + MONTHS_S[dt.getUTCMonth()];
        html += '<label class="chip chip-s"><input type="radio" name="day" value="' + val + '" data-dow="' + dow + '" data-i="' + i + '"' + (closed ? " disabled" : "") + " /><span>" + label + "</span></label>";
      }
      days.innerHTML = html;
      var first = $("input[name=day]:not(:disabled)", days); if (first) first.checked = true;
    }
    function buildHours() {
      var d = $("input[name=day]:checked", days); if (!d) return;
      var dow = +d.dataset.dow, today = d.dataset.i === "0", n = mxNow(), h = HOURS[dow], opts = [];
      if (today && n.mins >= h[0] * 60 && n.mins < h[1] * 60 - 30) opts.push(["Lo antes posible", "Lo antes posible"]);
      if (!today) opts.push(["A la hora que haya lugar", "A la hora que haya lugar"]);
      for (var m = h[0] * 60; m <= h[1] * 60 - 60; m += 30) { if (today && m < n.mins + 20) continue; opts.push([fmtH(m / 60), "A las " + fmtH(m / 60)]); }
      var prev = hour.value;
      hour.innerHTML = opts.map(function (o) { return '<option value="' + o[1] + '">' + o[0] + "</option>"; }).join("");
      if (prev && opts.some(function (o) { return o[1] === prev; })) hour.value = prev;
    }
    function compose() {
      var f = $("#book"), p = pack(sel), total = p.price[size];
      var exs = EXTRA_IDS.filter(function (x) { return exSel[x[0]]; }).map(function (x) { var pr = extraPrice(x[0], size, x[1]); total += pr; return (x[0] === "faro" ? "Pulido de faros (los 2)" : extra(x[0]).name) + " " + mx(pr); });
      var day = $("input[name=day]:checked", f), mode = $("input[name=mode]:checked", f).value, name = $("#name").value.trim();
      var lines = ["¡Hola Station Car Wash! 👋 ¿Hay lugar?", "", "🚗 Vehículo: " + SZ[size].long + (vehColor ? " (" + vehColor + ")" : ""), "🧽 " + p.name + " (" + p.items.map(function (i) { return D.ITEMS[i].toLowerCase(); }).join(", ") + ") " + mx(p.price[size])];
      if (exs.length) lines.push("➕ " + exs.join(" · "));
      lines.push("💵 Total aprox.: " + mx(total) + " en efectivo");
      lines.push("📅 Cuándo: " + (day ? day.value : "Por confirmar") + " · " + (hour.value || "por confirmar"));
      lines.push("⏱️ " + mode);
      if (name) lines.push("🙋 Soy " + name);
      if (origen) lines.push("Llegué por: " + origen);
      lines.push("", "¿A qué hora me toca?");
      var text = lines.join("\n");
      msg.textContent = text;
      tot.innerHTML = "<span>Total en efectivo</span><b>" + mx(total) + "</b><small>Con tarjeta o transferencia: " + mx(withIva(total)) + "</small>";
      send.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
    }
    paintChoices(); buildDays(); buildHours(); compose();
    $("#book").addEventListener("change", function (e) {
      if (e.target.name === "svc") { sel = +e.target.value; store("pack", sel); }
      if (e.target.name === "extra") exSel[e.target.value] = e.target.checked;
      if (e.target.name === "day") buildHours(); else sfx("pop", 60);
      compose();
    });
    $("#name").addEventListener("input", compose);
    $("#book").addEventListener("submit", function (e) { e.preventDefault(); });
    onSize(function () { paintChoices(); compose(); });
    $("[data-take-car]").addEventListener("click", function () {
      var g = game.get(), map = { hatch: 0, sedan: 0, sport: 0, suv: 2, pickup: 3 };
      vehColor = g.color; setSize(map[g.key] || 0);
    });
    setInterval(function () { buildHours(); compose(); }, 60000);
  }

  /* ================= desfile de autos ================= */
  function Parade(canvas) {
    var ctx = canvas.getContext("2d"), LW = 200, LH = 50, GY = 44, cars = [], running = false, last = 0, raf = 0;
    var LINEUP = [["sport", "rojo"], ["suv", "negro"], ["pickup", "militar"], ["sedan", "blanco"], ["hatch", "turquesa"], ["sport", "amarillo"], ["suv", "blanco"], ["pickup", "plata"]];
    function resize() {
      var w = canvas.parentElement.clientWidth || 360, sc = Math.max(2, Math.min(4, Math.round(w / 240)));
      LW = Math.ceil(w / sc); canvas.width = LW; canvas.height = LH; ctx.imageSmoothingEnabled = false;
      var x = 0; cars = LINEUP.map(function (l, i) { var L = PC.layout(l[0]), c = { key: l[0], col: PC.COLORS[l[1]], accent: l[0] === "pickup" ? "#e2641b" : "#e9edf2", w: L.W, h: L.H, x: x, dist: 0, bounce: 0, pip: 0 }; x += L.W + 14; return c; });
      draw();
    }
    function total() { return cars.reduce(function (s, c) { return s + c.w + 14; }, 0); }
    function draw() {
      px(ctx, 0, 0, LW, LH, "#060d1f");
      for (var x = 0; x < LW; x += 12) { px(ctx, x, 6, 10, 14, "#0c1a3c"); px(ctx, x + 2, 8, 2, 2, "#ffd56a"); px(ctx, x + 6, 12, 2, 2, "#2bc0d0"); }
      px(ctx, 0, 22, LW, 2, "#d7262e");
      px(ctx, 0, 24, LW, LH - 24, "#1a1e2b"); for (x = 0; x < LW; x += 14) px(ctx, x, 36, 7, 1, "#c9b25a");
      px(ctx, 0, LH - 2, LW, 2, "#0f121b");
      cars.forEach(function (c) {
        var x = Math.round(c.x), y = GY - c.h + 1 - (c.bounce > 0 ? Math.round(Math.sin(c.bounce * Math.PI) * 3) : 0);
        ctx.drawImage(PC.render(c.key, c.col, Math.floor(c.dist / 1.6), c.accent), x, y);
        if (c.pip > 0) { var bw = textW("PIP!") + 6; px(ctx, x + c.w - bw, y - 9, bw, 8, "#fff"); pixText(ctx, "PIP!", x + c.w - bw + 3, y - 7, "#d7262e"); }
      });
    }
    function loop(now) {
      var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; var T = total();
      cars.forEach(function (c) { c.x += 22 * dt; c.dist += 22 * dt; if (c.x > LW + 4) c.x -= Math.max(T, LW + c.w + 20); if (c.bounce > 0) c.bounce = Math.max(0, c.bounce - dt * 4); if (c.pip > 0) c.pip -= dt; });
      draw(); if (running) raf = requestAnimationFrame(loop);
    }
    canvas.addEventListener("pointerdown", function (e) {
      var r = canvas.getBoundingClientRect(), lx = (e.clientX - r.left) / r.width * LW;
      cars.forEach(function (c) { if (lx >= c.x && lx <= c.x + c.w) { c.bounce = 1; c.pip = 0.7; sfx("honk", 250); } });
      if (REDUCED) draw();
    });
    resize(); window.addEventListener("resize", resize);
    return { start: function () { if (running || REDUCED) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }, stop: function () { running = false; cancelAnimationFrame(raf); } };
  }

  /* ================= tarjeta de sellos (demo) ================= */
  function Loyalty() {
    var ol = $("#stamps"), N = 6, n = store("sellos") || 0;
    function paint(anim) {
      ol.innerHTML = "";
      for (var i = 0; i < N; i++) {
        var li = document.createElement("li");
        if (i < n) {
          li.className = "on"; var c = PC.render(["hatch", "sedan", "suv", "sport", "pickup", "suv"][i], PC.COLORS[["rojo", "marino", "negro", "amarillo", "militar", "turquesa"][i]], 0, "#e2641b");
          var cv = document.createElement("canvas"); cv.width = c.width; cv.height = c.height; cv.className = "pixel"; cv.getContext("2d").drawImage(c, 0, 0); li.appendChild(cv);
          if (!anim || i !== n - 1) li.style.animation = "none";
          li.setAttribute("aria-label", "Sello " + (i + 1) + " marcado");
        } else if (i === N - 1) { li.className = "gift"; li.textContent = "🎁"; li.setAttribute("aria-label", "Sello " + N + ": premio"); }
        else { li.textContent = i + 1; li.setAttribute("aria-label", "Sello " + (i + 1) + " vacío"); }
        ol.appendChild(li);
      }
    }
    $("[data-stamp]").addEventListener("click", function () { if (n >= N) { sfx("chime"); return; } n++; store("sellos", n); sfx(n === N ? "chime" : "stamp"); paint(true); if (n === N) burst(); });
    $("[data-unstamp]").addEventListener("click", function () { n = 0; store("sellos", 0); sfx("pop"); paint(); });
    paint();
  }
  function burst() {
    if (REDUCED) return;
    var box = document.createElement("div"); box.className = "bubbles"; box.style.position = "fixed"; box.style.zIndex = 50;
    for (var i = 0; i < 26; i++) { var b = document.createElement("i"), s = 10 + Math.random() * 34; b.style.cssText = "left:" + Math.random() * 100 + "%;width:" + s + "px;height:" + s + "px;animation-duration:" + (2 + Math.random() * 2) + "s;--dx:" + (Math.random() * 80 - 40) + "px"; box.appendChild(b); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 4200);
  }

  /* ================= burbujas decorativas ================= */
  function bubbles(sec, n) {
    if (REDUCED || !sec) return;
    var box = document.createElement("div"); box.className = "bubbles"; box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) { var b = document.createElement("i"), s = 6 + Math.random() * 26; b.style.cssText = "left:" + Math.random() * 100 + "%;width:" + s + "px;height:" + s + "px;animation-duration:" + (7 + Math.random() * 9) + "s;animation-delay:-" + Math.random() * 12 + "s;--dx:" + (Math.random() * 60 - 30) + "px"; box.appendChild(b); }
    sec.insertBefore(box, sec.firstChild);
  }

  /* ================= arranque ================= */
  function onVisible(el, obj) {
    if (!("IntersectionObserver" in window)) { obj.start(); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) obj.start(); else obj.stop(); }); }, { threshold: 0.05 }).observe(el);
  }
  function init() {
    paintStatus(); paintHours(); setInterval(paintStatus, 30000);
    paintSoundBtn();
    $("[data-sound]").addEventListener("click", function () { soundOn = !soundOn; store("sound", soundOn); paintSoundBtn(); sfx("pop"); });
    $$("[data-sfx]").forEach(function (a) { a.addEventListener("click", function () { sfx(a.dataset.sfx); }); });
    var pv = $("#preview"); if (store("preview-off")) pv.remove(); else $("[data-close-preview]").addEventListener("click", function () { store("preview-off", true); pv.remove(); });

    var scene = Scene($("#scene")); onVisible($("#scene"), scene);
    buildSizes();
    Prices();
    Here();
    var show = AutoShow($("#show")); onVisible($("#show"), show);
    var game = Scrub($("#scrub")), pg = $("#play-grid");
    $("[data-play]").addEventListener("click", function () { pg.dataset.mode = "game"; show.stop(); sfx("pop"); });
    $("[data-auto]").addEventListener("click", function () { pg.dataset.mode = "auto"; show.start(); sfx("pop"); });
    BeforeAfter();
    Booking(game);
    var parade = Parade($("#road")); onVisible($("#road"), parade);
    Loyalty();
    bubbles($(".hero"), 14); bubbles($(".play"), 10);

    if ("IntersectionObserver" in window && !REDUCED) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
      $$(".sec-head, .pack, blockquote, .stamp-card, .facts li, .faq details").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
    }
    // app instalable
    var mapBtn = $("[data-map]");
    if (mapBtn) mapBtn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.title = "Mapa de Station Car Wash"; f.referrerPolicy = "no-referrer-when-downgrade";
      f.src = "https://www.google.com/maps?q=STATION+CAR+WASH,+Prol.+Gral.+Ignacio+Zaragoza+720,+Valle+de+las+Trojes,+Aguascalientes&z=16&output=embed";
      $("#map").replaceChildren(f); sfx("pop");
    });
    var deferred = null, ib = $("[data-install]");
    window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; ib.hidden = false; });
    ib.addEventListener("click", function () { if (!deferred) return; deferred.prompt(); deferred = null; ib.hidden = true; });
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
