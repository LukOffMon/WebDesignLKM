// Herramientas de dibujo: papel recortado y brocha. Todo depende del tiempo t, nada guarda estado.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const req = createRequire(process.env.DOC_MODULOS || import.meta.url);
const { createCanvas, GlobalFonts, Path2D } = req('@napi-rs/canvas');
const AQUI = path.dirname(fileURLToPath(import.meta.url));
for (const [f, n] of [['sofia-sans-extra-condensed-latin-wght-normal.woff2', 'Pared'], ['sofia-sans-latin-wght-normal.woff2', 'Texto']]) if (!GlobalFonts.register(fs.readFileSync(path.join(AQUI, '../../fonts', f)), n)) throw new Error('sin letra ' + f);
export { createCanvas, Path2D };
export const W = 1920, H = 1080;
export const CAL = '#eef1f0', CAL2 = '#cfd6d6', ANIL = '#1d2c8f', TINTA = '#12163a', ROJO = '#cf1f3a', AMA = '#ffc728', GRIS = '#4b5170', NOCHE = '#0b0e29', AZUL = '#3b4cb4', NAR = '#f07a1c', VERDE = '#0b6a3f';
export const PART = { gris: '#4b5170', pri: '#0b6a3f', pan: '#1b4fc0', morena: '#84203f', anil: ANIL };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sua = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export const sal = (x) => 1 - Math.pow(1 - cl(x), 3);
export const reb = (x) => { x = cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const rnd = (n) => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const letra = (p, t, f = 'Pared') => `${p} ${t}px ${f}`;

export function haz(g) {
  const h = { g };
  h.bg = (c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  // polígono de papel recortado: orilla quebrada, siempre igual para la misma forma
  h.P = (p, c, j = 4) => {
    g.beginPath(); const s = (p[0][0] * 7 + p[0][1] * 13 + p.length) | 0; let k = 0;
    for (let i = 0; i < p.length; i++) {
      const [a, b] = p[i], [x, y] = p[(i + 1) % p.length], l = Math.hypot(x - a, y - b), n = Math.max(1, Math.min(14, Math.round(l / 70)));
      for (let q = 0; q < n; q++) { const u = q / n, e = q ? j : j * .3, r = rnd(s + k++) - .5; const X = a + (x - a) * u - (y - b) / (l || 1) * r * e, Y = b + (y - b) * u + (x - a) / (l || 1) * r * e; k === 1 ? g.moveTo(X, Y) : g.lineTo(X, Y); }
    }
    g.closePath(); g.fillStyle = c; g.fill();
  };
  h.R = (x, y, w, a, c, j = 4) => h.P([[x, y], [x + w, y], [x + w, y + a], [x, y + a]], c, j);
  h.O = (x, y, r, c, ry = r) => { g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
  h.L = (x, y, a, b, w, c) => { g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = c; g.stroke(); };
  h.C = (pts, w, c, u = 1) => { g.beginPath(); const n = (pts.length - 1) * cl(u); g.moveTo(...pts[0]); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - i + 1), [a, b] = pts[i - 1], [x, y] = pts[i]; g.lineTo(a + (x - a) * f, b + (y - b) * f); } g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(); };
  h.al = (a, f) => { const v = g.globalAlpha; g.globalAlpha = v * cl(a); f(); g.globalAlpha = v; };
  h.en = (x, y, s, r, f) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); f(); g.restore(); };
  h.monte = (sem, y, amp, c, dx = 0) => { const p = [[-40, H + 20]]; for (let i = 0; i <= 14; i++) p.push([i * 145 - 60 + dx, y - amp * (rnd(sem + i) * .75 + .25 * Math.sin(i * 1.3 + sem))]); p.push([W + 80, H + 20]); h.P(p, c, 8); };
  h.suelo = (y, c) => h.R(-20, y, W + 40, H - y + 30, c, 6);
  h.edif = (x, y, w, a, c, v, lit = 0) => { h.R(x, y - a, w, a, c); if (v) for (let i = 0; i < Math.floor(w / 46) - 0; i++) for (let j = 0; j < Math.floor(a / 64) - 0; j++) { const on = rnd((x + i * 31 + j * 77) | 0) < lit; g.fillStyle = on ? AMA : v; g.fillRect(x + 16 + i * 46, y - a + 20 + j * 64, 20, 30); } };
  // persona: pies en (x, y), estatura s
  h.per = (x, y, s, c, o = {}) => {
    const m = o.dir || 1, q = o.paso ? Math.sin(o.paso) * .1 : .03, X = (u) => x + u * s * m, Y = (v) => y - v * s;
    if (o.sent) { h.P([[X(-.05), Y(.72)], [X(.05), Y(.72)], [X(.08), Y(.66)], [X(.16), Y(.6)], [X(.15), Y(.2)], [X(-.14), Y(.2)], [X(-.17), Y(.58)], [X(-.08), Y(.66)]], c, 1); h.P([[X(-.12), Y(.3)], [X(.3), Y(.28)], [X(.33), Y(0)], [X(.22), Y(0)], [X(.2), Y(.17)], [X(-.12), Y(.16)]], c, 2); h.L(X(.12), Y(.52), X(.2), Y(.36), .055 * s, c); h.O(X(.01), Y(.76), .072 * s, c, .09 * s); return; }
    const tor = [[-.045, .86], [.045, .86], [.06, .815], [.165, .775], [.185, .7], [.125, .45], [-.125, .45], [-.185, .7], [-.165, .775], [-.06, .815]].map(([a, b]) => [X(a), Y(b)]);
    h.P([[X(-.125), Y(.48)], [X(0), Y(.48)], [X(-q - .02), Y(0)], [X(-q - .1), Y(0)]], c, 2); h.P([[X(0), Y(.48)], [X(.125), Y(.48)], [X(q + .1), Y(0)], [X(q + .02), Y(0)]], c, 2); h.P(tor, c, 1);
    if (o.fal) h.P([[X(-.115), Y(.52)], [X(.115), Y(.52)], [X(.215), Y(.13)], [X(-.205), Y(.12)]], c, 2);
    h.O(X(.008), Y(.915), .068 * s, c, .085 * s); if (o.fal) h.P([[X(-.075), Y(.95)], [X(.06), Y(.985)], [X(.02), Y(.9)], [X(-.05), Y(.78)], [X(-.12), Y(.76)]], c, 1);
    if (o.br) { h.L(X(.145), Y(.755), X(.23), Y(.93), .066 * s, c); h.L(X(.23), Y(.93), X(.2 + .02 * Math.sin((o.f || 0) * 5 + x)), Y(1.13), .056 * s, c); if (o.br > 1) { h.L(X(-.145), Y(.755), X(-.23), Y(.93), .066 * s, c); h.L(X(-.23), Y(.93), X(-.2), Y(1.13), .056 * s, c); } } else if (!o.ar) { for (const l of [-1, 1]) { h.L(X(.15 * l), Y(.75), X(.2 * l), Y(.6), .062 * s, c); h.L(X(.2 * l), Y(.6), X(.165 * l), Y(.44), .052 * s, c); } }
    if (o.som) { h.O(X(0), Y(.965), .17 * s, o.cs || c, .03 * s); h.O(X(0), Y(1), .075 * s, o.cs || c, .055 * s); }
    if (o.cas) h.P([[X(-.105), Y(.92)], [X(-.08), Y(1.0)], [X(.08), Y(1.0)], [X(.115), Y(.91)]], o.cs || c, 1);
    if (o.ar) { h.L(X(-.12), Y(.76), X(.1), Y(.58), .055 * s, c); h.L(X(-.22), Y(.5), X(.36), Y(.72), .035 * s, o.ca || c); }
  };
  h.gente = (n, y, s, c, o = {}) => { for (let i = 0; i < n; i++) { const r = rnd(i * 17 + (o.sem || 1)); h.per((o.x0 ?? -20) + ((o.x1 ?? W + 20) - (o.x0 ?? -20)) * (i + .5 + (r - .5) * .6) / n + (o.dx || 0), y + (rnd(i + 5) - .5) * s * .12, s * (.86 + r * .28), c, { br: o.br && r < o.br ? 1 : 0, fal: rnd(i * 3 + 9) < .45, som: o.som && rnd(i * 5) < o.som, f: o.f, paso: o.paso ? o.paso + i : 0, ...o.p }); } };
  h.fuego = (x, y, s, t, c1 = NAR, c2 = AMA) => { for (const [k, c, q] of [[1, c1, 0], [.58, c2, 3]]) { const p = [[x - s * .34 * k, y]]; for (let i = 0; i <= 6; i++) { const u = i / 6, a = (1 - Math.abs(u - .5) * 1.7) * s * k * (.75 + .3 * Math.sin(t * (6 + i) + i * 2 + q + x)); p.push([x - s * .34 * k + u * s * .68 * k, y - Math.max(s * .1, a) * (i % 2 ? 1.05 : .72)]); } p.push([x + s * .34 * k, y]); h.P(p, c, 3); } };
  h.humo = (x, y, s, t, c) => { for (let i = 0; i < 8; i++) { const u = ((t * .16 + i / 8) % 1); h.al((1 - u) * .8 * Math.min(1, u * 6), () => h.O(x + Math.sin(i * 2 + t * .5) * s * .3 * u + u * s * .5, y - u * s * 2.3, s * (.18 + u * .5), c)); } };
  h.vela = (x, y, s, t, a = 1) => { h.R(x - s * .11, y - s * .5, s * .22, s * .5, CAL, 1); if (a <= 0) return; const f = 1 + .1 * Math.sin(t * 9 + x) + .06 * Math.sin(t * 17 + x * 2); h.al(a * .16, () => h.O(x, y - s * .72, s * .62 * f, AMA)); h.al(a, () => { g.beginPath(); g.moveTo(x, y - s * (1.0 + .06 * f)); g.quadraticCurveTo(x + s * .17, y - s * .66, x, y - s * .53); g.quadraticCurveTo(x - s * .17, y - s * .66, x, y - s * (1.0 + .06 * f)); g.fillStyle = AMA; g.fill(); }); };
  // texto que cabe: regresa tamaño y renglones
  h.cabe = (t, w, a, peso = 900, max = 520, inter = .84, fam = 'Pared', lin) => {
    for (let s = max; s > 20; s -= Math.max(2, s * .03)) { g.font = letra(peso, s, fam); const r = lin || h.ren(t, w); if (r.length * s * inter <= a && r.every((l) => g.measureText(l).width <= w)) return { s, r }; }
    return { s: 20, r: lin || [t] };
  };
  h.ren = (t, w) => { const r = []; let f = ''; for (const p of t.split(' ')) { if (f && g.measureText(f + ' ' + p).width > w) { r.push(f); f = p; } else f = f ? f + ' ' + p : p; } r.push(f); return r; };
  h.T = (t, x, y, s, c, o = {}) => { g.font = letra(o.p || 900, s, o.f || 'Pared'); g.textAlign = o.a || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(t, x, y); };
  // brochazos: camino que avanza de 0 a 1. Sirve para tapar, descubrir o pintar.
  h.broche = (u, o = {}) => {
    const n = o.n || 7, x0 = o.x ?? 0, y0 = o.y ?? 0, w = o.w ?? W, a = o.h ?? H, al = a / n, p = new Path2D();
    for (let i = 0; i < n; i++) {
      const v = cl(u * (1 + (n - 1) * .13) - i * .13); if (v <= 0) continue; const s = sua(v), iz = i % 2 === 0, yy = y0 + i * al - al * .12, hh = al * 1.24, L = (w + 260) * s, xa = iz ? x0 - 130 : x0 + w + 130 - L;
      const q = [], m = 11; for (let k = 0; k <= m; k++) q.push([xa + (iz ? 0 : (s < 1 ? rnd(i * 41 + k) * 120 : 0)) + (iz ? 0 : 0), yy + hh * k / m]); const d = []; for (let k = m; k >= 0; k--) d.push([xa + L - (iz && s < 1 ? rnd(i * 37 + k) * 120 : 0), yy + hh * k / m]);
      const z = q.concat(d); p.moveTo(...z[0]); for (const e of z.slice(1)) p.lineTo(...e); p.closePath();
    }
    return p;
  };
  return h;
}

/* ---------- texturas y letras rugosas, una sola vez ---------- */
const guarda = new Map();
export const una = (k, f) => { if (!guarda.has(k)) { if (guarda.size > 90) guarda.delete(guarda.keys().next().value); guarda.set(k, f()); } return guarda.get(k); };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// muro encalado: pasadas de brocha horizontales y manchas
export const muro = (c = CAL, sem = 1) => una('muro' + c + sem, () => {
  const k = createCanvas(W, H), g = k.getContext('2d'), osc = hex(c).reduce((a, b) => a + b) < 380; g.fillStyle = c; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { g.globalAlpha = .025 + rnd(i * 3 + sem) * .06; g.fillStyle = rnd(i * 7 + sem) < .5 ? (osc ? '#ffffff' : '#ffffff') : (osc ? '#000' : '#8d99a8'); const y = rnd(i * 11 + sem) * H, a = 4 + rnd(i * 13) * 46, x = rnd(i * 17 + sem) * W * 1.2 - 200, w = 200 + rnd(i * 19) * 1100; g.beginPath(); g.moveTo(x, y); for (let q = 0; q <= 6; q++) g.lineTo(x + w + rnd(i + q * 31) * 60, y + a * q / 6); g.lineTo(x - rnd(i) * 50, y + a); g.fill(); }
  g.globalAlpha = 1; return k;
});
// sombra general de papel: orillas un poco más oscuras
export const vela = una('vela', () => { const k = createCanvas(W, H), g = k.getContext('2d'), r = g.createRadialGradient(W / 2, H / 2, H * .55, W / 2, H / 2, W * .66); r.addColorStop(0, 'rgba(8,10,34,0)'); r.addColorStop(1, 'rgba(8,10,34,.34)'); g.fillStyle = r; g.fillRect(0, 0, W, H); return k; });
const ruido = (n, sem) => { const w = Math.ceil(W / n) + 2, a = Math.ceil(H / n) + 2, v = new Float32Array(w * a); for (let i = 0; i < v.length; i++) v[i] = rnd(i + sem * 99991) - .5; return (x, y) => { const X = x / n, Y = y / n, i = X | 0, j = Y | 0, f = X - i, q = Y - j, o = j * w + i; return (v[o] * (1 - f) + v[o + 1] * f) * (1 - q) + (v[o + w] * (1 - f) + v[o + w + 1] * f) * q; }; };
// letra pintada con brocha: orilla mordida y poros de arrastre
export const rotulo = (lineas, s, c, inter = .84, x = 0) => una(['rot', lineas.join('|'), s | 0, c].join('~'), () => {
  const a = Math.ceil(s * (inter * lineas.length + .42)), k = createCanvas(W, a), g = k.getContext('2d'); g.font = letra(900, s); g.fillStyle = c; g.textBaseline = 'alphabetic';
  lineas.forEach((l, i) => g.fillText(l, 24 + x, s * .98 + i * s * inter));
  const o = g.getImageData(0, 0, W, a), d = g.createImageData(W, a), n1 = ruido(15, 1), n2 = ruido(5, 2), nx = ruido(44, 3), ny = ruido(3, 4), am = cl(s / 260, .35, 1);
  for (let Y = 0; Y < a; Y++) for (let X = 0; X < W; X++) {
    const y1 = Y % 1080, qx = Math.round(X + (n1(X, y1) * 15 + n2(X, y1) * 6) * am), qy = Math.round(Y + (n1(W - X, y1) * 13 + n2(W - X, y1) * 6) * am); if (qx < 0 || qy < 0 || qx >= W || qy >= a) continue;
    const i = (qy * W + qx) * 4, j = (Y * W + X) * 4; let A = o.data[i + 3]; if (!A) continue; if (nx(X, y1) + ny(X * .06, y1) * .9 > .5) A *= .35;
    d.data[j] = o.data[i]; d.data[j + 1] = o.data[i + 1]; d.data[j + 2] = o.data[i + 2]; d.data[j + 3] = A;
  }
  g.putImageData(d, 0, 0); return k;
});
