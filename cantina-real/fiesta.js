/* Cantina Real · decoración y animaciones de fiestas (luces, guirnalda, piñata, cohetes y brindis de las doce uvas).
   Las fechas en que aparece cada cosa están en temporada.js. */
window.CRF = (() => {
  const $ = s => document.querySelector(s);
  const quieto = matchMedia("(prefers-reduced-motion:reduce)");
  const COLORES = ["#f3d795", "#d8343a", "#2f9a78", "#f8f0e0", "#e8842c"];
  const azar = (a, b) => a + Math.random() * (b - a);

  // Luces colgadas: cuatro grupos que parpadean desfasados
  const luces = () => {
    const w = innerWidth, n = Math.max(3, Math.round(w / 150)), p = w / n, g = [[], [], [], []];
    let hilo = "M0 6", k = 0;
    for (let i = 0; i < n; i++) {
      hilo += `Q${(i + .5) * p} 62 ${(i + 1) * p} 6`;
      for (const t of [.12, .31, .5, .69, .88]) {
        const x = (i + t) * p, y = 6 + 112 * t * (1 - t), c = ["#ffd97a", "#ff5a52", "#57d493", "#ffa94d"][k % 4];
        g[k++ % 4].push(`<circle cx="${x}" cy="${y + 13}" r="13" fill="${c}" opacity=".16"/><path d="M${x} ${y + 5}c7 5 6 13 0 18c-6-5-7-13 0-18z" fill="${c}"/><path d="M${x - 3} ${y}h6v6h-6z" fill="#1d6b4a"/>`);
      }
    }
    $("#luces").innerHTML = `<svg width="${w}" height="72" viewBox="0 0 ${w} 72"><path d="${hilo}" fill="none" stroke="#1d6b4a" stroke-width="2.5"/>${g.map(x => `<g class="foco">${x.join("")}</g>`).join("")}</svg>`;
  };
  // Guirnalda de pino con esferas sobre la contrabarra
  const guirnalda = () => {
    const c = $("#guirnalda"), w = c.clientWidth;
    if (!w) return;
    const n = Math.max(2, Math.round(w / 210)), p = w / n;
    let a = "", b = "", e = "";
    for (let x = 0, i = 0; x <= w; x += 4, i++) {
      const t = (x % p) / p, y = 12 + 78 * t * (1 - t), s = i % 2 ? 1 : -1, l = 11 + (i * 7) % 6;
      const h = `M${x} ${y}l${(i * 5) % 9 - 4} ${s * l}M${x} ${y}l${6 - (i * 3) % 13} ${-s * (l - 2)}`;
      i % 3 ? a += h : b += h;
    }
    for (let i = 0; i < n; i++) for (const [t, col] of [[.2, "#d8343a"], [.5, "#f0c04f"], [.8, "#d8343a"]]) {
      const x = (i + t) * p, y = 20 + 78 * t * (1 - t);
      e += `<circle cx="${x}" cy="${y}" r="9" fill="${col}"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" opacity=".75"/>`;
    }
    for (let i = 1; i < n; i++) e += `<use href="#nochebuena" x="${i * p - 21}" y="-6" width="42" height="42"/>`;
    c.innerHTML = `<svg width="${w}" height="64" viewBox="0 0 ${w} 64"><g fill="none" stroke-width="2.6" stroke-linecap="round"><path d="${a}" stroke="#2a8455"/><path d="${b}" stroke="#14553a"/></g>${e}</svg>`;
  };

  // Un solo motor de partículas para cohetes y confeti
  const motor = lienzo => {
    const x = lienzo.getContext("2d");
    let ps = [], vivo = 0, w = 0, h = 0, antes = 0, tarea = null, prox = 0;
    const mide = () => { const d = Math.min(devicePixelRatio || 1, 2), r = lienzo.getBoundingClientRect(); w = r.width; h = r.height; lienzo.width = w * d; lienzo.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); };
    const cuadro = t => {
      const dt = Math.min((t - antes) / 1000, .04); antes = t;
      x.clearRect(0, 0, w, h);
      if (tarea && t > prox) prox = t + tarea();
      const nuevos = [];
      ps = ps.filter(p => {
        p.v -= dt; p.vx *= 1 - p.f * dt; p.vy = p.vy * (1 - p.f * dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.tipo === "sube" && (p.vy > -40 || p.v <= 0)) { flor(p.x, p.y, nuevos); return false; }
        if (p.v <= 0 || p.y > h + 20) return false;
        x.globalAlpha = Math.min(1, p.v / p.m * 1.6);
        if (p.tipo === "papel") { p.a += p.va * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(p.a * 2)); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); }
        else { x.strokeStyle = p.c; x.lineWidth = p.r; x.lineCap = "round"; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .085, p.y - p.vy * .085); x.stroke(); }
        return true;
      }).concat(nuevos);
      x.globalAlpha = 1;
      vivo = ps.length || tarea ? requestAnimationFrame(cuadro) : 0;
    };
    const anda = () => { if (!vivo) { mide(); antes = performance.now(); vivo = requestAnimationFrame(cuadro); } };
    const flor = (px, py, a) => {
      // Corona exterior de un color, corazón de otro y chispas sueltas
      const c = COLORES[Math.random() * COLORES.length | 0], c2 = COLORES[Math.random() * COLORES.length | 0], v0 = azar(230, 360) * Math.min(1, w / 900 + .45);
      const pon = (n, k0, k1, col, r) => { for (let i = 0; i < n; i++) { const g = (i + Math.random() * .7) / n * 6.283, v = v0 * azar(k0, k1), m = azar(1.2, 2.1); a.push({ x: px, y: py, vx: Math.cos(g) * v, vy: Math.sin(g) * v, f: 1.7, g: 75, v: m, m, r, c: col }); } };
      pon(64, .82, 1.05, c, 2.6); pon(34, .4, .7, c2, 2.4); pon(22, .1, .9, "#fff6da", 1.6);
    };
    return {
      cohete() { const alto = h * azar(.55, .85); ps.push({ tipo: "sube", x: w * azar(.12, .88), y: h, vx: azar(-20, 20), vy: -Math.sqrt(2 * 260 * alto), f: 0, g: 260, v: 4, m: 4, r: 2.5, c: "#f3d795" }); anda(); },
      flor(px, py) { anda(); flor(px * w, py * h, ps); },
      papel(px, py, n = 90) { anda(); for (let i = 0; i < n; i++) { const g = azar(0, 6.283), v = azar(80, 420), m = azar(1.8, 3.2); ps.push({ tipo: "papel", x: px, y: py, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 160, f: 1.3, g: 420, v: m, m, r: azar(4, 7), a: azar(0, 6), va: azar(-7, 7), c: COLORES[i % COLORES.length] }); } },
      cada(fn) { tarea = fn; if (fn) anda(); },
      para() { tarea = null; ps = []; cancelAnimationFrame(vivo); vivo = 0; x.clearRect(0, 0, w, h); },
      mide,
    };
  };

  // Piñata: tócala y suelta confeti
  $("#pinata").onclick = e => {
    const b = e.currentTarget, r = b.getBoundingClientRect();
    if (quieto.matches) return;
    b.classList.add("pum"); setTimeout(() => b.classList.remove("pum"), 500);
    const c = Object.assign(document.createElement("canvas"), { className: "confeti" });
    document.body.append(c); motor(c).papel(r.left + r.width / 2, r.top + r.height * .56);
    setTimeout(() => c.remove(), 3400);
  };

  // Cohetes discretos al inicio, solo mientras se ve esa parte
  const fondo = motor($("#cohetes"));
  let aLaVista = false;
  const cohetes = () => {
    const si = aLaVista && !quieto.matches && !document.hidden && !$("#brindis").open && document.documentElement.classList.contains("nuevo");
    si ? fondo.cada(() => { fondo.flor(azar(.08, .92), azar(.06, .3)); return azar(1700, 3000); }) : fondo.para();
  };
  new IntersectionObserver(x => { aLaVista = x[0].isIntersecting; cohetes(); }).observe($("#cohetes"));
  document.addEventListener("visibilitychange", cohetes);

  // Brindis: doce campanadas, doce uvas y el año nuevo
  const dlg = $("#brindis"), cielo = motor(dlg.querySelector("canvas")), uvas = [...dlg.querySelectorAll(".uva")];
  let reloj = [];
  const brindis = () => {
    if (!dlg.showModal || dlg.open) return;
    const luego = (ms, fn) => reloj.push(setTimeout(fn, ms));
    $("#brindisA").textContent = `${CRT.partes().anio}!`;
    dlg.classList.remove("fin"); uvas.forEach(u => u.classList.remove("on")); $("#campanada").textContent = "";
    dlg.showModal(); cielo.mide(); cohetes();
    const final = () => { dlg.classList.add("fin"); dlg.querySelector(".deseo button").focus({ preventScroll: true }); };
    if (quieto.matches) return final();
    uvas.forEach((u, i) => luego(500 + i * 300, () => { u.classList.add("on"); $("#campanada").textContent = i + 1; }));
    luego(4350, () => { final(); let k = 0; cielo.flor(.5, .4); cielo.cada(() => { cielo.cohete(); return ++k < 9 ? 420 : 1500; }); });
  };
  dlg.addEventListener("close", () => { reloj.forEach(clearTimeout); reloj = []; cielo.para(); cohetes(); });
  $("#verBrindis").onclick = brindis;

  // Al entrar, una vez por visita y solo del 1 al 15 de enero
  const alEntrar = () => {
    if (!CRT.estado().nuevo || quieto.matches) return;
    try { if (sessionStorage.getItem("cr-brindis")) return; sessionStorage.setItem("cr-brindis", "1"); } catch { /* sin memoria: se muestra igual */ }
    brindis();
  };

  const pinta = () => {
    const e = CRT.aplicar();
    $("#saludo").textContent = e.nuevo ? `¡Feliz ${e.anio}! Gracias por brindar con nosotros` : "Felices fiestas de parte de Cantina Real";
    if (e.navidad) { luces(); guirnalda(); }
    cohetes();
    const f = $("#faltan"), dia = d => Date.UTC(d.anio, d.mes - 1, d.dia) / 864e5;
    const n = dia(CRT.partes(new Date(CRT.AVISO.inicio))) - dia(e), ya = CRT.ahora() >= new Date(CRT.AVISO.inicio);
    f.textContent = ya ? "Ya empezó, te esperamos" : n === 0 ? "Es hoy a las 8 pm" : n === 1 ? "Es mañana" : `Faltan ${n} días`;
    f.hidden = false;
  };
  let ancho = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== ancho) { ancho = innerWidth; pinta(); if (dlg.open) cielo.mide(); } });
  return { pinta, alEntrar };
})();
