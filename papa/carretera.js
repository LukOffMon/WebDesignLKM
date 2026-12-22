// La carretera de papá, dibujada con código en Canvas 2D al estilo de un cartel impreso.
// `hora` va de 0 (tarde, al salir) a 1 (mañana de Navidad, al llegar) y decide toda la luz.

const TAU = Math.PI * 2;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;
const sale = (t) => 1 - Math.pow(1 - lim(t), 3);
const rebota = (t) => { t = lim(t); const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const azar = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const PAPEL = '#f4e8d0', TINTA = '#232a44';

// ---------- Luz del día ----------
// hora, cielo arriba, medio, horizonte, sierra, cerros, lomas, tierra, camino, noche (0-1)
const LUCES = [
  [0.00, '#5fa6b5', '#f3d9a0', '#f7b45c', '#c98a76', '#a9604f', '#8a4a35', '#5c3126', '#4a4350', 0],
  [0.14, '#3f6f9a', '#f09a5e', '#f7c25a', '#a8617c', '#7d3f58', '#5e2f44', '#40222f', '#3c3444', 0.15],
  [0.28, '#27315f', '#a8486f', '#f4824d', '#5b3a6e', '#43294f', '#33213e', '#241a2e', '#2b2838', 0.6],
  [0.42, '#101a3c', '#2b3a72', '#6b5590', '#27335f', '#1b264a', '#141d39', '#0f162b', '#222739', 0.95],
  [0.66, '#0a1230', '#16285a', '#35508a', '#1b2b57', '#131f43', '#0f1833', '#0b1226', '#1e2438', 1],
  [0.80, '#1b2c5e', '#5a5c96', '#e08f86', '#3e4778', '#2c3460', '#212849', '#181d36', '#292d42', 0.7],
  [0.91, '#4d86b3', '#f2b48e', '#fbd98a', '#8c7fa0', '#6b6484', '#4f5a62', '#38423f', '#474857', 0.22],
  [1.00, '#58a9cf', '#cfe6dc', '#fbe6ad', '#8fa8b8', '#6f9088', '#567a5c', '#3c5a3f', '#565764', 0],
].map(([h, ...c]) => [h, ...c.slice(0, 8).map(rgb), c[8]]);
function luz(h) {
  let i = 0; while (i < LUCES.length - 2 && h > LUCES[i + 1][0]) i++;
  const a = LUCES[i], b = LUCES[i + 1], t = lim((h - a[0]) / (b[0] - a[0])), m = (k) => a[k].map((v, j) => mezcla(v, b[k][j], t));
  return { arriba: m(1), medio: m(2), bajo: m(3), sierra: m(4), cerros: m(5), lomas: m(6), tierra: m(7), camino: m(8), noche: mezcla(a[9], b[9], t) };
}

const perfil = [
  (x) => 74 + 34 * Math.sin(x * 0.0061 + 1) + 20 * Math.sin(x * 0.0143) + 9 * Math.abs(Math.sin(x * 0.031 + 2)),
  (x) => 44 + 22 * Math.sin(x * 0.0083 + 4) + 11 * Math.sin(x * 0.021 + 1),
  (x) => 17 + 9 * Math.sin(x * 0.011 + 2) + 5 * Math.sin(x * 0.029),
];
const VEL = [0.06, 0.16, 0.42]; // paralaje

// Cerro relleno con surcos tallados, como en un linóleo. `traza` (0-1) lo dibuja a línea.
function cerro(c, W, base, x0, k, color, trazo, traza = 1, relleno = true) {
  const paso = 8, f = (px) => base - perfil[k](px + x0 * VEL[k] + k * 900);
  c.beginPath(); c.moveTo(-paso, base + 60);
  for (let x = -paso; x <= W + paso; x += paso) c.lineTo(x, f(x));
  c.lineTo(W + paso, base + 60); c.closePath();
  if (relleno) { c.fillStyle = color; c.fill(); }
  c.strokeStyle = trazo; c.lineWidth = relleno ? 1 : 1.6;
  const hasta = W * traza;
  for (let s = relleno ? 1 : 0; s < (relleno ? 5 : 4); s++) {
    c.globalAlpha = relleno ? 0.34 - s * 0.055 : 0.95 - s * 0.24; c.beginPath(); let pluma = false;
    for (let x = -paso; x <= hasta; x += paso) {
      const mundo = Math.round((x + x0 * VEL[k]) / paso), y = f(x) + s * (6 + 5 * azar(k, 3)) + 1.5 * Math.sin(mundo * 0.4 + s);
      if (s && azar(mundo >> 2, s + k * 9) < 0.34) { pluma = false; continue; }
      if (pluma) c.lineTo(x, y); else { c.moveTo(x, y); pluma = true; }
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}

// ---------- Cosas del camino ----------
const COSAS = {
  nopal(c, r, col) {
    const penca = (x, y, a, l) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, -l / 2, l * 0.31, l / 2, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); return [x + Math.sin(a) * l * 0.9, y - Math.cos(a) * l * 0.9]; };
    c.fillStyle = col.planta; c.strokeStyle = col.filo; c.lineWidth = 1;
    const a = penca(0, 0, r(1) * 0.3 - 0.15, 24), b = penca(a[0], a[1], -0.62, 19), d = penca(a[0], a[1], 0.55, 20); penca(b[0], b[1], -0.2, 14); penca(d[0], d[1], 0.9, 13); penca(d[0], d[1], 0.05, 15); penca(4, -10, 1.1, 15);
    c.fillStyle = col.tuna; for (const p of [b, d]) { c.beginPath(); c.arc(p[0], p[1] - 1, 2.2, 0, TAU); c.fill(); }
  },
  maguey(c, r, col) {
    c.fillStyle = col.agave; c.strokeStyle = col.filo; c.lineWidth = 0.8;
    for (const i of [-5, 5, -4, 4, -3, 3, -2, 2, -1, 1, 0]) { const a = i * 0.24, l = 30 - Math.abs(i) * 1.6; c.save(); c.rotate(a); c.beginPath(); c.moveTo(-3.4, 0); c.quadraticCurveTo(-4.4, -l * 0.55, 0, -l); c.quadraticCurveTo(4.4, -l * 0.55, 3.4, 0); c.fill(); c.stroke(); c.restore(); }
    if (r(2) > 0.55) { c.fillStyle = col.planta; c.fillRect(-1.3, -84, 2.6, 58); for (let i = 0; i < 6; i++) { const y = -82 + i * 7, l = 5 + i * 1.5; c.beginPath(); c.ellipse(-l, y, 4.6, 1.9, 0.2, 0, TAU); c.ellipse(l, y + 3, 4.6, 1.9, -0.2, 0, TAU); c.fill(); } }
  },
  mezquite(c, r, col) {
    c.strokeStyle = col.tronco; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3, -16, 4, -27); c.moveTo(1, -14); c.quadraticCurveTo(12, -22, 17, -32); c.moveTo(0, -17); c.quadraticCurveTo(-10, -26, -17, -31); c.stroke();
    c.fillStyle = col.planta; c.beginPath(); for (const [x, y, a, b] of [[-17, -37, 17, 9], [2, -44, 21, 12], [20, -37, 17, 9], [-3, -32, 15, 7]]) c.ellipse(x, y, a, b, 0, 0, TAU); c.fill();
    c.strokeStyle = col.filo; c.lineWidth = 1; for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5, y = -44 + 7 * azar(i, 4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y - 3); c.stroke(); }
  },
  organo(c, r, col) {
    c.fillStyle = col.planta; c.strokeStyle = col.filo; c.lineWidth = 0.9;
    for (let i = 0; i < 5; i++) { const x = -16 + i * 8, h = 34 + 34 * r(i + 5); c.beginPath(); c.moveTo(x - 3.4, 0); c.lineTo(x - 3.4, -h); c.arc(x, -h, 3.4, Math.PI, 0); c.lineTo(x + 3.4, 0); c.fill(); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -h); c.stroke(); }
  },
  papalote(c, r, col, t) {
    c.strokeStyle = col.tronco; c.lineWidth = 2; c.beginPath(); c.moveTo(-13, 0); c.lineTo(-2, -88); c.moveTo(13, 0); c.lineTo(2, -88); for (let i = 0; i < 4; i++) { const y = -i * 20, w = 13 - i * 2.4; c.moveTo(-w, y); c.lineTo(w - 2.4, y - 20); } c.stroke();
    c.save(); c.translate(0, -92); c.fillStyle = col.claro; c.beginPath(); c.moveTo(0, -2); c.lineTo(28, -7); c.lineTo(28, 7); c.lineTo(0, 2); c.fill(); c.rotate(t * 0.9); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-1.6, -5); c.lineTo(-4, -20); c.lineTo(4, -20); c.lineTo(1.6, -5); c.fill(); } c.restore();
  },
  capilla(c, r, col) {
    c.fillStyle = col.muro; c.fillRect(-26, -32, 52, 32); c.fillRect(-26, -60, 17, 30); c.beginPath(); c.moveTo(-26, -60); c.lineTo(-17.5, -72); c.lineTo(-9, -60); c.fill(); c.beginPath(); c.arc(8, -32, 14, Math.PI, 0); c.fill();
    c.strokeStyle = col.muro; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-17.5, -80); c.lineTo(-17.5, -70); c.moveTo(-20.5, -77); c.lineTo(-14.5, -77); c.stroke();
    c.fillStyle = col.hueco; c.beginPath(); c.arc(8, -13, 5.5, Math.PI, 0); c.rect(2.5, -13, 11, 13); c.fill(); c.fillStyle = col.ventana; c.beginPath(); c.arc(-17.5, -48, 3.4, 0, TAU); c.fill();
  },
  casita(c, r, col) {
    c.fillStyle = r(3) > 0.5 ? col.muro : col.muro2; c.fillRect(-24, -23, 48, 23); c.fillStyle = col.hueco; c.fillRect(-26, -26, 52, 4); c.fillRect(-4, -15, 8, 15); c.fillStyle = col.ventana; c.fillRect(-17, -16, 8, 7); c.fillRect(10, -16, 8, 7);
    focos(c, -26, -25, 26, -25, 7, 4, col.t);
  },
};
const ORDEN = ['nopal', 'maguey', 'mezquite', 'nopal', 'organo', 'maguey', 'casita', 'mezquite', 'nopal', 'papalote', 'maguey', 'capilla', 'mezquite', 'maguey', 'organo', 'casita'];

const COLORES_FOCO = ['#ffd267', '#ff6b4a', '#8fe0c0', '#ffd267', '#7cc6ff'];
function focos(c, x0, y0, x1, y1, n, cae, t) {
  for (let i = 0; i <= n; i++) { const s = i / n, x = mezcla(x0, x1, s), y = mezcla(y0, y1, s) + cae * Math.sin(s * Math.PI); c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9); c.fillStyle = COLORES_FOCO[i % 5]; c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
const oscurece = (hex, n, tinte = [14, 22, 48], cuanto = 0.8) => css(rgb(hex).map((v, i) => mezcla(v, tinte[i], n * cuanto)));
const paleta = (n, t) => ({
  planta: oscurece('#4c6f45', n), agave: oscurece('#5d8a7c', n), tuna: oscurece('#c23b4e', n, undefined, 0.6), tronco: oscurece('#4b2f2b', n), filo: oscurece('#c9d08f', n, [70, 96, 140], 0.85), claro: oscurece('#e8d6b0', n, undefined, 0.6),
  muro: oscurece('#f0dcb4', n, undefined, 0.66), muro2: oscurece('#d98a5f', n, undefined, 0.66), hueco: oscurece('#5b3230', n), ventana: n > 0.3 ? '#ffcf6b' : '#6a4a48', t,
});

// ---------- La camioneta (mira a la derecha; el origen es el piso, a la mitad) ----------
// arma: 0-1 la construye pieza por pieza
export function camioneta(c, { t = 0, rueda = 0, arma = 1, noche = 0, luces = 1, brinco = 0 }) {
  const N = 8, pieza = (k) => rebota(lim(arma * (N + 1.2) - k, 0, 1.2) / 1.2), cae = (k, f, dx = 0, dy = -70) => { const p = pieza(k); if (p <= 0.001) return; c.save(); c.globalAlpha *= lim(p * 1.6); c.translate(dx * (1 - p), dy * (1 - p)); f(); c.restore(); };
  const som = (h, q = 0.5) => oscurece(h, noche, undefined, q), azul = som('#2b8a8f'), hondo = som('#1b5f68'), claro = som('#62b8b4'), crema = som('#f3e3bd'), cromo = som('#e6e8e4'), negro = som('#23242e', 0.4);
  c.save(); c.lineJoin = 'round';
  c.fillStyle = `rgba(8,10,24,${0.34 * lim(arma * 4)})`; c.beginPath(); c.ellipse(0, 1, 122, 5, 0, 0, TAU); c.fill();
  c.translate(0, brinco);
  // chasis
  cae(1, () => { c.fillStyle = negro; c.fillRect(-104, -30, 212, 9); }, 0, -40);
  // árbol de Navidad amarrado en la caja
  cae(6, () => {
    c.save(); c.translate(-4, -64); c.rotate(-1.5);
    c.fillStyle = som('#5b3a2a'); c.fillRect(-4, -6, 8, 18);
    for (let i = 0; i < 6; i++) { const y = -4 - i * 20, w = 27 - i * 3.9; c.fillStyle = i % 2 ? som('#2f6b3d', 0.42) : som('#3c8049', 0.42); c.beginPath(); c.moveTo(-w, y); for (let j = 0; j < 6; j++) c.lineTo(-w + (j + 0.5) * (w / 3), y + (j % 2 ? 0 : 5)); c.lineTo(w, y); c.lineTo(0, y - 32); c.fill(); }
    for (let i = 0; i < 17; i++) { const y = -8 - i * 6.6, w = 22 * (1 - i / 19), x = w * Math.sin(i * 2.4), b = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7); c.globalAlpha = 0.6 + 0.4 * b; if (noche > 0.2) { c.fillStyle = `rgba(255,214,120,${0.2 * b * noche})`; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); } c.fillStyle = COLORES_FOCO[i % 5]; c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = '#ffd267'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 3.2 : 7.5; c.lineTo(Math.sin(a) * r, -138 - Math.cos(a) * r); } c.fill();
    c.restore();
    c.strokeStyle = crema; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-34, -57); c.quadraticCurveTo(-37, -92, -30, -58); c.moveTo(-76, -57); c.quadraticCurveTo(-78, -92, -71, -58); c.stroke();
  }, 0, -120);
  // caja
  cae(2, () => {
    c.fillStyle = azul; c.beginPath(); c.moveTo(-110, -60); c.lineTo(-7, -60); c.lineTo(-7, -24); c.lineTo(-108, -24); c.closePath(); c.fill();
    c.fillStyle = claro; c.fillRect(-111, -62, 102, 4); c.fillStyle = hondo; c.fillRect(-108, -31, 98, 7); c.strokeStyle = hondo; c.lineWidth = 1.2; c.strokeRect(-46, -54, 30, 18);
    c.fillStyle = som('#c8342f', 0.15); c.fillRect(-111, -48, 4, 9);
  }, -80, 0);
  // cabina
  cae(3, () => {
    c.fillStyle = azul; c.beginPath(); c.moveTo(-9, -24); c.lineTo(-9, -63); c.lineTo(52, -63); c.lineTo(54, -24); c.closePath(); c.fill();
    c.fillStyle = crema; c.beginPath(); c.moveTo(-9, -62); c.lineTo(-6, -92); c.quadraticCurveTo(-5, -100, 4, -100); c.lineTo(28, -100); c.quadraticCurveTo(37, -100, 41, -92); c.lineTo(54, -62); c.closePath(); c.fill();
    c.fillStyle = noche > 0.4 ? '#54617e' : '#bfe0dc'; c.beginPath(); c.moveTo(-2, -64); c.lineTo(0, -90); c.quadraticCurveTo(1, -94, 5, -94); c.lineTo(26, -94); c.quadraticCurveTo(32, -94, 35, -89); c.lineTo(46, -64); c.closePath(); c.fill();
    // nosotros dos: él al volante, yo de copiloto
    c.save(); c.clip(); c.fillStyle = '#1d2138';
    c.beginPath(); c.arc(29, -80, 6.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(27, -64, 9, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(29, -84.5, 10, 2.2, -0.05, 0, TAU); c.fill(); c.beginPath(); c.arc(28, -86, 5.4, Math.PI, 0); c.fill();
    c.fillStyle = '#2c3252'; c.beginPath(); c.arc(8, -77, 5.8, 0, TAU); c.fill(); c.beginPath(); c.ellipse(7, -62, 8.6, 9.4, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = crema; c.lineWidth = 2.4; c.beginPath(); c.moveTo(17.5, -95); c.lineTo(17.5, -63); c.stroke();
    c.strokeStyle = hondo; c.lineWidth = 1.2; c.strokeRect(-4, -60, 46, 33); c.fillStyle = cromo; c.fillRect(0, -55, 8, 2.4);
  }, 0, -90);
  // cofre y salpicadera
  cae(4, () => {
    c.fillStyle = azul; c.beginPath(); c.moveTo(51, -24); c.lineTo(51, -64); c.quadraticCurveTo(84, -65, 104, -58); c.quadraticCurveTo(113, -54, 113, -44); c.lineTo(113, -24); c.closePath(); c.fill();
    c.fillStyle = claro; c.beginPath(); c.moveTo(51, -65); c.quadraticCurveTo(84, -66, 104, -59); c.lineTo(103, -56); c.quadraticCurveTo(84, -62, 51, -61); c.fill();
    c.fillStyle = crema; c.fillRect(-9, -45, 112, 3.4); c.fillStyle = hondo; c.fillRect(107, -50, 6, 22);
  }, 90, 0);
  // salpicaderas
  cae(5, () => { for (const x of [-66, 78]) { c.fillStyle = hondo; c.beginPath(); c.arc(x, -21, 27, Math.PI, 0); c.fill(); c.fillStyle = azul; c.beginPath(); c.arc(x, -21, 31, Math.PI, 0); c.arc(x, -21, 25, 0, Math.PI, true); c.fill(); } c.fillStyle = cromo; c.fillRect(106, -31, 13, 6); c.fillRect(-117, -31, 11, 6); }, 0, 30);
  c.translate(0, -brinco);
  // llantas
  [[-66, 0], [78, 0.35]].forEach(([x, d]) => {
    const p = sale(arma * (N + 1.2) - d); if (p <= 0) return; const lejos = (1 - p) * -260;
    c.save(); c.translate(x + lejos, -20); c.rotate(rueda + lejos / 20); c.fillStyle = '#1b1c25'; c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fill(); c.fillStyle = crema; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); c.fillStyle = cromo; c.beginPath(); c.arc(0, 0, 9.5, 0, TAU); c.fill(); c.strokeStyle = som('#8d9293'); c.lineWidth = 1.7; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, -3); c.lineTo(0, -9); c.stroke(); } c.restore();
  });
  c.translate(0, brinco);
  // faro
  cae(7, () => { c.fillStyle = cromo; c.beginPath(); c.arc(108, -47, 7, 0, TAU); c.fill(); c.fillStyle = luces > 0.1 ? '#fff3bd' : som('#cfd6d2'); c.beginPath(); c.arc(109.5, -47, 5, 0, TAU); c.fill(); }, 0, -20);
  c.restore();
}

function haz(c, noche, luces) {
  const f = lim(0.25 + noche) * luces * noche; if (f < 0.02) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(110, 0, 400, 0); g.addColorStop(0, `rgba(255,232,160,${0.55 * f})`); g.addColorStop(1, 'rgba(255,220,140,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(112, -50); c.lineTo(400, -88); c.lineTo(400, 16); c.lineTo(112, -43); c.fill();
  const h = c.createRadialGradient(112, -47, 0, 112, -47, 34); h.addColorStop(0, `rgba(255,240,190,${0.8 * f})`); h.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = h; c.fillRect(70, -90, 90, 90);
  c.restore();
}

// La casa a la que se llega
function casa(c, noche, t) {
  const col = (h, q = 0.55) => oscurece(h, noche, undefined, q);
  c.fillStyle = col('#8f4a3c'); c.fillRect(40, -150, 16, 34);
  for (let i = 0; i < 5; i++) { const s = (t * 0.16 + i / 5) % 1; c.fillStyle = `rgba(240,236,226,${0.34 * (1 - s)})`; c.beginPath(); c.arc(48 + Math.sin(s * 5 + i) * 7 + s * 18, -154 - s * 62, 5 + s * 11, 0, TAU); c.fill(); }
  c.fillStyle = col('#f2cf8e'); c.fillRect(-96, -104, 192, 104); c.fillStyle = col('#c2553b'); c.fillRect(-96, -18, 192, 18);
  c.fillStyle = col('#9c3f30'); c.beginPath(); c.moveTo(-110, -100); c.lineTo(-88, -128); c.lineTo(88, -128); c.lineTo(110, -100); c.fill(); c.strokeStyle = col('#c9694a'); c.lineWidth = 1.4; for (let x = -92; x <= 92; x += 13) { c.beginPath(); c.moveTo(x, -101); c.lineTo(x * 0.84, -127); c.stroke(); }
  c.fillStyle = '#ffd98a'; c.fillRect(-76, -80, 40, 36); c.fillRect(42, -80, 36, 36); c.strokeStyle = col('#6b3a2c'); c.lineWidth = 3.4; for (const [x, w] of [[-76, 40], [42, 36]]) { c.strokeRect(x, -80, w, 36); c.beginPath(); c.moveTo(x + w / 2, -80); c.lineTo(x + w / 2, -44); c.stroke(); }
  // puerta abierta, con luz y alguien esperando
  c.fillStyle = '#ffe7ab'; c.fillRect(-18, -78, 38, 78); c.fillStyle = col('#2c6d72'); c.beginPath(); c.moveTo(20, -78); c.lineTo(36, -72); c.lineTo(36, 4); c.lineTo(20, 0); c.fill();
  c.fillStyle = '#4a3040'; c.beginPath(); c.arc(-1, -47, 6.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-12, -40, -1, -41); c.quadraticCurveTo(10, -40, 9, 0); c.fill();
  c.strokeStyle = '#4a3040'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7, -34); c.lineTo(-15, -46 + Math.sin(t * 6) * 4); c.stroke();
  c.fillStyle = col('#2f6b3d'); c.beginPath(); c.arc(1, -92, 9, 0, TAU); c.arc(1, -92, 4.6, 0, TAU, true); c.fill('evenodd'); c.fillStyle = '#c8342f'; c.beginPath(); c.arc(1, -83, 2.8, 0, TAU); c.fill();
  focos(c, -108, -100, 0, -100, 12, 9, t); focos(c, 0, -100, 108, -100, 12, 9, t + 1);
}

// ---------- Grano de imprenta ----------
let grano;
function texturaGrano() {
  const g = document.createElement('canvas'); g.width = g.height = 192; const x = g.getContext('2d'), d = x.createImageData(192, 192);
  for (let i = 0; i < 192 * 192; i++) { const v = azar(i, 7); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > 0.5 ? 255 : 20; d.data[i * 4 + 3] = Math.abs(v - 0.5) * 44; }
  x.putImageData(d, 0, 0); return g;
}

// ---------- Escena completa ----------
// o: { hora, x, t, camionX (0-1), camionZ escala, arma, luces, casaX, km, piso (0-1), plantas }
export function pintar(c, W, H, o) {
  const { hora, x = 0, t = 0, camionX = 0.42, arma = 1, luces = 1, casaX = null, piso = 0.62, escala = W / 390, plantas = 1, sinCamion = false } = o;
  const L = luz(hora), n = L.noche, y0 = H * piso, u = escala, Wu = W / u, col = paleta(n, t);
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  const g = c.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, css(L.arriba)); g.addColorStop(0.58, css(L.medio)); g.addColorStop(1, css(L.bajo)); c.fillStyle = g; c.fillRect(0, 0, W, y0 + 2);
  // estrellas y la estrella guía
  if (n > 0.12) {
    c.fillStyle = '#fff6dd';
    for (let i = 0; i < 130; i++) { const b = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.5 + azar(i, 3)) + i)); c.globalAlpha = lim((n - 0.12) * 1.3) * b; const r = (0.5 + azar(i, 2) * 1.05) * Math.min(u, 2.4); c.fillRect(azar(i) * W, azar(i, 1) * y0 * 0.8, r, r); }
    const ex = W * 0.76, ey = y0 * 0.2, r = 15 * u * (1 + 0.08 * Math.sin(t * 2)); c.globalAlpha = lim(n * 1.4 - 0.3);
    const h = c.createRadialGradient(ex, ey, 0, ex, ey, r * 3); h.addColorStop(0, 'rgba(255,240,190,.55)'); h.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = h; c.fillRect(ex - r * 3, ey - r * 3, r * 6, r * 6);
    c.fillStyle = '#fff3c8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, q = i % 2 ? 0.14 : i % 4 ? 0.42 : i === 8 ? 1.7 : 1; c.lineTo(ex + Math.sin(a) * r * q, ey - Math.cos(a) * r * q); } c.fill(); c.globalAlpha = 1;
  }
  // sol de salida, luna, sol de llegada
  const astro = (ax, ay, r, color, halo, a) => { if (a <= 0) return; c.globalAlpha = a; const h = c.createRadialGradient(ax, ay, r * 0.8, ax, ay, r * 4.2); h.addColorStop(0, halo); h.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = h; c.fillRect(ax - r * 5, ay - r * 5, r * 10, r * 10); c.fillStyle = color; c.beginPath(); c.arc(ax, ay, r, 0, TAU); c.fill(); c.globalAlpha = 1; };
  if (hora < 0.3) { const s = hora / 0.27; astro(W * mezcla(0.66, 0.72, s), y0 - mezcla(172, -34, s) * u, mezcla(27, 36, s) * u, s > 0.6 ? '#ff8a4a' : '#ffe9a6', 'rgba(255,214,130,.5)', 1); }
  if (hora > 0.33 && hora < 0.84) { const s = (hora - 0.33) / 0.5, ax = W * mezcla(0.1, 0.46, s), ay = y0 - (74 + 128 * Math.sin(s * Math.PI)) * u, r = 19 * u; astro(ax, ay, r, '#f6edd2', 'rgba(210,220,255,.28)', lim((s) * 5) * lim((1 - s) * 5)); c.globalAlpha = 0.16 * lim(s * 5) * lim((1 - s) * 5); c.fillStyle = '#8b8aa0'; for (const [a, b, q] of [[-6, -4, 5], [5, 3, 4], [-2, 8, 3]]) { c.beginPath(); c.arc(ax + a * u, ay + b * u, q * u, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  if (hora > 0.82) { const s = (hora - 0.82) / 0.18; astro(W * 0.3, y0 - mezcla(-30, 150, s) * u, 30 * u, '#fff3c4', 'rgba(255,226,150,.6)', 1); }
  c.save(); c.scale(u, u); const y = y0 / u;
  // nubes largas
  c.fillStyle = css(L.bajo, 0.3); for (let i = 0; i < 6; i++) { const nx = ((azar(i, 9) * 900 - x * 0.03 + t * 1.5) % 900 + 900) % 900 - 200; c.beginPath(); c.ellipse(nx, y - 150 - azar(i, 8) * 190, 60 + azar(i, 6) * 60, 4 + azar(i, 5) * 4, 0, 0, TAU); c.fill(); }
  const trazo = [css(L.bajo.map((v, i) => mezcla(v, L.sierra[i], 0.25))), css(L.sierra), css(L.cerros)];
  cerro(c, Wu, y - 6, x, 0, css(L.sierra), trazo[0]); cerro(c, Wu, y - 3, x, 1, css(L.cerros), trazo[1]);
  // pueblos con luces en los cerros
  const vx = x * VEL[1]; for (let i = Math.floor((vx - 60) / 420); i <= (vx + Wu + 60) / 420; i++) for (let j = 0; j < 9; j++) { const px = i * 420 + 90 + azar(i * 9 + j) * 80 - vx, py = y - 14 - azar(i * 9 + j, 2) * 20; c.fillStyle = n > 0.25 ? `rgba(255,${190 + azar(j) * 40 | 0},110,${0.35 + 0.6 * n})` : 'rgba(255,240,210,.5)'; c.fillRect(px, py, n > 0.25 ? 2 : 4, n > 0.25 ? 2 : 3); }
  cerro(c, Wu, y, x, 2, css(L.lomas), trazo[2]);
  // tierra y camino
  c.fillStyle = css(L.lomas.map((v, i) => mezcla(v, L.tierra[i], 0.5))); c.fillRect(0, y - 1, Wu, 26);
  // postes y cables
  const paso = 210, px0 = x * 0.8; c.strokeStyle = oscurece('#3a2a2e', n); c.fillStyle = c.strokeStyle; let ant = null;
  for (let i = Math.floor(px0 / paso) - 1; i <= (px0 + Wu) / paso + 1; i++) { const p = i * paso - px0; c.fillRect(p - 1.4, y - 92, 2.8, 98); c.fillRect(p - 11, y - 87, 22, 2.4); c.lineWidth = 0.8; if (ant !== null) for (const d of [-9, 9]) { c.beginPath(); c.moveTo(ant + d, y - 88); c.quadraticCurveTo((ant + p) / 2 + d, y - 70, p + d, y - 88); c.stroke(); } ant = p; }
  // plantas y casas a la orilla
  if (plantas > 0) { const s = 118; for (let i = Math.floor((x - 80) / s); i <= (x + Wu + 80) / s; i++) { const r = (k) => azar(i, k), nombre = ORDEN[((i * 7) % 16 + 16) % 16], crece = rebota(plantas * 1.7 - r(11) * 0.7), px = i * s + r(1) * 60 - x; if (casaX !== null && Math.abs(px - casaX) < 175) continue; if (crece <= 0) continue; c.save(); c.translate(px, y + 7 + r(4) * 6); c.scale(crece * (0.85 + r(6) * 0.4), crece * (0.85 + r(6) * 0.4)); COSAS[nombre](c, r, col, t); c.restore(); } }
  if (casaX !== null) { c.save(); c.translate(casaX, y + 10); casa(c, n, t); c.restore(); }
  // asfalto
  c.fillStyle = css(L.camino); c.fillRect(0, y + 22, Wu, 46); c.fillStyle = css(L.camino.map((v) => v * 1.25 + 10), 0.8); c.fillRect(0, y + 22, Wu, 1.6);
  c.fillStyle = '#f2bd3b'; c.globalAlpha = 1 - 0.35 * n; for (let i = Math.floor(x / 52); i <= (x + Wu) / 52; i++) c.fillRect(i * 52 - x, y + 47, 27, 2.6); c.globalAlpha = 1;
  // tierra de enfrente, que se oscurece hacia abajo
  const f = c.createLinearGradient(0, y + 68, 0, Math.max(y + 100, H / u)); f.addColorStop(0, css(L.tierra)); f.addColorStop(1, css(L.tierra.map((v) => v * 0.42))); c.fillStyle = f; c.fillRect(0, y + 68, Wu, H / u - y);
  c.strokeStyle = css(L.lomas, 0.5); c.lineWidth = 1.2; for (let i = Math.floor(x * 1.25 / 34); i <= (x * 1.25 + Wu) / 34 + 1; i++) { const px = i * 34 - x * 1.25, py = y + 78 + azar(i, 2) * 70; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 10 + azar(i) * 16, py - 1); c.stroke(); }
  // letrero de kilómetro
  if (o.km != null) { const kx = o.kmX ?? Wu * 0.84; c.fillStyle = oscurece('#b9bdb8', n); c.fillRect(kx - 1.5, y - 30, 3, 52); c.fillStyle = n > 0.5 ? '#0d6a4c' : '#0b6b4d'; c.beginPath(); c.roundRect ? c.roundRect(kx - 24, y - 62, 48, 38, 5) : c.rect(kx - 24, y - 62, 48, 38); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 10px Overpass, sans-serif'; c.fillText('KM', kx, y - 49); c.font = '800 20px Overpass, sans-serif'; c.fillText(o.km, kx, y - 30); }
  // camioneta
  if (!sinCamion) {
    const brinco = o.andando ? Math.sin(x * 0.11) * 0.9 + Math.sin(x * 0.043) * 0.6 : Math.sin(t * 24) * 0.25 * lim(arma * 9 - 8.5), z = o.camionZ ?? 0.82;
    c.save(); c.translate(Wu * camionX, y + 52); c.scale(z, z);
    if (o.andando) for (let i = 0; i < 5; i++) { const s = (t * 1.1 + i / 5) % 1; c.fillStyle = css(L.bajo.map((v) => mezcla(v, 220, 0.4)), 0.2 * (1 - s)); c.beginPath(); c.arc(-122 - s * 60, -12 - s * 12, 4 + s * 12, 0, TAU); c.fill(); }
    haz(c, n, luces); camioneta(c, { t, rueda: x / 16.4, arma, noche: n, luces, brinco }); c.restore();
  }
  c.restore();
  if (!o.sinGrano) { c.fillStyle = c.createPattern(grano ??= texturaGrano(), 'repeat'); c.fillRect(0, 0, W, H); }
  c.restore();
}

// Boceto a tinta sobre papel, antes de que entre el color. traza 0-1
export function boceto(c, W, H, { traza = 1, x = 0, piso = 0.62, escala = W / 390 }) {
  const u = escala, y = (H * piso) / u, Wu = W / u;
  c.save(); c.fillStyle = PAPEL; c.fillRect(0, 0, W, H); c.scale(u, u);
  cerro(c, Wu, y - 6, x, 0, '', TINTA, sale((traza - 0.12) / 0.6), false); cerro(c, Wu, y - 3, x, 1, '', TINTA, sale((traza - 0.26) / 0.6), false); cerro(c, Wu, y, x, 2, '', TINTA, sale((traza - 0.4) / 0.6), false);
  c.fillStyle = PAPEL; c.fillRect(0, y + 3, Wu, H); c.strokeStyle = TINTA; c.lineWidth = 2.2; c.beginPath(); const l = Wu * sale(traza / 0.35); c.moveTo(0, y + 22); c.lineTo(l, y + 22); c.moveTo(0, y + 68); c.lineTo(l, y + 68); c.stroke();
  c.lineWidth = 2.6; for (let i = 0; i * 52 < l; i++) { c.beginPath(); c.moveTo(i * 52, y + 48); c.lineTo(i * 52 + 27, y + 48); c.stroke(); }
  c.lineWidth = 1.6; c.beginPath(); c.arc(Wu * 0.66, y - 172, 27, -1.57, -1.57 + TAU * sale((traza - 0.5) / 0.5)); c.stroke();
  c.restore();
}

export { suave, mezcla, lim, sale };
