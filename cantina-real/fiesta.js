/* Cantina Real · animaciones de fiestas (piñata, cuenta regresiva del aviso y brindis de las doce uvas).
   Las fechas en que aparece cada cosa están en temporada.js. */
window.CRF = (() => {
  const $ = s => document.querySelector(s);
  const quieto = matchMedia("(prefers-reduced-motion:reduce)");
  const COLORES = ["#f3d795", "#d8343a", "#2f9a78", "#f8f0e0", "#e8842c"];
  const azar = (a, b) => a + Math.random() * (b - a);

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
    const g = $("#pinataG"); g.classList.add("pum"); setTimeout(() => g.classList.remove("pum"), 600);
    const c = Object.assign(document.createElement("canvas"), { className: "confeti" });
    document.body.append(c); motor(c).papel(r.left + r.width / 2, r.top + r.height * .5);
    setTimeout(() => c.remove(), 3400);
  };

  // Brindis: doce campanadas, doce uvas y el año nuevo
  const dlg = $("#brindis"), cielo = motor(dlg.querySelector("canvas")), uvas = [...dlg.querySelectorAll(".uva")];
  let reloj = [];
  const brindis = () => {
    if (!dlg.showModal || dlg.open) return;
    const luego = (ms, fn) => reloj.push(setTimeout(fn, ms));
    $("#brindisA").textContent = `${CRT.partes().anio}!`;
    dlg.classList.remove("fin"); uvas.forEach(u => u.classList.remove("on")); $("#campanada").textContent = "";
    dlg.showModal(); cielo.mide();
    const final = () => { dlg.classList.add("fin"); dlg.querySelector(".deseo button").focus({ preventScroll: true }); };
    if (quieto.matches) return final();
    uvas.forEach((u, i) => luego(500 + i * 300, () => { u.classList.add("on"); $("#campanada").textContent = i + 1; }));
    luego(4350, () => { final(); let k = 0; cielo.flor(.5, .4); cielo.cada(() => { cielo.cohete(); return ++k < 9 ? 420 : 1500; }); });
  };
  dlg.addEventListener("close", () => { reloj.forEach(clearTimeout); reloj = []; cielo.para(); });
  $("#verBrindis").onclick = brindis;

  // Al entrar, una vez por visita y solo del 1 al 15 de enero
  const alEntrar = () => {
    if (!CRT.estado().nuevo || quieto.matches) return;
    try { if (sessionStorage.getItem("cr-brindis")) return; sessionStorage.setItem("cr-brindis", "1"); } catch { /* sin memoria: se muestra igual */ }
    brindis();
  };

  const pinta = () => {
    const e = CRT.aplicar();
    $("#saludo").textContent = `¡Feliz ${e.anio}! Gracias por brindar con nosotros.`;
    const dia = d => Date.UTC(d.anio, d.mes - 1, d.dia) / 864e5, ini = new Date(CRT.AVISO.inicio);
    const n = dia(CRT.partes(ini)) - dia(e);
    $("#faltan").textContent = CRT.ahora() >= ini ? "ya empezó" : n === 0 ? "es hoy" : n === 1 ? "es mañana" : `faltan ${n} días`;
  };
  addEventListener("resize", () => { if (dlg.open) cielo.mide(); });
  return { pinta, alEntrar, quieto };
})();
