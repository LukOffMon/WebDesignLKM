// Piezas comunes del mundo: formas de la marca, texturas dibujadas y materiales.
import * as T from '../vendor/three.js';
import LETRAS from './letras.js';

export const C = { negro: 0x15151a, amarillo: 0xffc20e, rojo: 0xd9151f, guinda: 0x6d0a14, blanco: 0xffffff, crema: 0xfff3dc, verde: 0x8cc63f, naranja: 0xf26a21, acero: 0xb9bcc2, ambar: 0xffa51f };

const memo = new Map();
export const mat = (color, o = {}) => {
  const k = color + JSON.stringify(o);
  if (!memo.has(k)) memo.set(k, new T.MeshStandardMaterial({ color, roughness: .7, metalness: 0, ...o }));
  return memo.get(k);
};
export const luz = (color, f = 1) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(f), toneMapped: f <= 1 ? false : true });

export function caja(w, h, d, m, x = 0, y = 0, z = 0, padre) {
  const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); padre?.add(o); return o;
}

// --- Trazos SVG (solo M L C Q Z absolutos) y contornos de letras -> Shape
export function trazo(d, k = 1, H = 0) {
  const s = new T.Path(), n = d.match(/[MLCQZ]|-?[\d.]+/g); let i = 0, c;
  const p = () => [n[i++] * k, (H - n[i++]) * k];
  while (i < n.length) {
    if (/[A-Z]/.test(n[i])) c = n[i++];
    if (c === 'M') { s.moveTo(...p()); c = 'L'; } else if (c === 'L') s.lineTo(...p());
    else if (c === 'C') s.bezierCurveTo(...p(), ...p(), ...p()); else if (c === 'Q') s.quadraticCurveTo(...p(), ...p());
  }
  return s;
}
const forma = (path) => { const s = new T.Shape(); s.curves = path.curves; s.currentPoint.copy(path.currentPoint); return s; };
const G = {
  silueta: 'M1 101 C14 92 24 80 28 62 C30 51 33 44 41 38 C31 34 30 20 41 16 C46 13 50 14 52 12 C53 -2 72 -3 75 11 C87 9 96 21 90 32 C88 37 85 40 82 41 C86 46 87 52 87 60 C87 72 70 85 74 107 C66 108 62 103 50 104 C35 105 15 109 1 101 Z',
  interior: 'M15 96 C27 84 34 72 36 58 C38 45 49 38 61 39 C73 40 80 47 80 58 C79 72 64 82 67 97 C50 94 32 99 15 96 Z',
  cresta: 'M48 33 C39 26 41 18 49 19 C53 20 55 22 57 24 C55 13 57 7 64 8 C71 9 72 16 69 26 C73 20 79 17 83 21 C88 26 83 33 78 36 C68 30 58 30 48 33 Z',
  pico: 'M85 55 C93 57 99 64 100 73 C93 72 88 73 83 75 C84 70 87 66 85 55 Z'
};
const ojo = (r) => { const p = new T.Path(); p.absarc(66, 52 , r, 0, Math.PI * 2); return p; };
const circ = (r, k) => { const s = new T.Shape(); s.absarc(66 * k, (110 - 53) * k, r * k, 0, Math.PI * 2); return s; };

// Gallina: { cuerpo, linea, cresta, pico, ojo } como formas; alto ≈ 1
export function gallina(k = 1 / 110) {
  const t = (d) => trazo(d, k, 110);
  const cuerpo = forma(t(G.silueta)), aro = forma(t(G.silueta));
  aro.holes = [t(G.interior), t(G.cresta)];
  return { cuerpo, aro, interior: forma(t(G.interior)), cresta: forma(t(G.cresta)), pico: forma(t(G.pico)), ojo: circ(5.4, k), pupila: circ(3.3, k), curva: t(G.interior) };
}
// Calcomanía plana de la gallina, curvada sobre un cilindro de radio R (0 = plana)
export function calcomania(alto, R = 0) {
  const g = new T.Group(), f = gallina(alto / 110);
  const cap = (s, c, z) => {
    const geo = new T.ShapeGeometry(s, 14), a = geo.attributes.position; geo.translate(-.5 * alto, -.5 * alto, 0);
    for (let i = 0; i < a.count; i++) { const x = a.getX(i); if (R) a.setXYZ(i, Math.sin(x / R) * (R + z), a.getY(i), Math.cos(x / R) * (R + z)); else a.setZ(i, z); }
    g.add(new T.Mesh(geo, mat(c, { roughness: .55, side: T.DoubleSide })));
  };
  const e = alto * .004;
  cap(f.cuerpo, 0xffffff, e); cap(f.interior, 0x1b1b22, e * 2);
  const d = new T.ShapeGeometry(f.interior, 14); d.dispose();
  const k = alto / 110, inte = trazo('M20 93 C31 82 38 72 40 59 C42 48 51 42 61 43 C71 44 76 50 76 58 C75 71 60 82 62 93 C48 91 34 95 20 93 Z', k, 110);
  cap(forma(inte), 0xffffff, e * 3); cap(f.ojo, 0x1b1b22, e * 4); cap(f.pupila, 0xffffff, e * 5); cap(f.cresta, C.rojo, e * 3); cap(f.pico, C.amarillo, e * 3);
  return g;
}
// Texto extruido. Regresa { geos, ancho }
export function texto(txt, alto, fondo, sep = .0) {
  const gs = []; let x = 0;
  for (const ch of txt) {
    if (ch === ' ') { x += .3 * alto; continue; }
    const L = LETRAS[ch], cs = []; let p, u;
    for (const [op, ...v] of L.c) {
      const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i] * alto + x, v[i + 1] * alto]);
      if (op === 'moveTo') { p = new T.Path(); p.moveTo(...P[0]); u = P[0]; cs.push(p); }
      else if (op === 'lineTo') p.lineTo(...P[0]);
      else if (op === 'curveTo') p.bezierCurveTo(...P[0], ...P[1], ...P[2]);
      else if (op === 'qCurveTo') for (let i = 0; i < P.length - 1; i++) {
        const fin = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; p.quadraticCurveTo(...P[i], ...fin);
      }
    }
    const area = (q) => { const pts = q.getPoints(6); let a = 0; pts.forEach((b, i) => { const c = pts[(i + 1) % pts.length]; a += b.x * c.y - c.x * b.y; }); return a; };
    // mismo sentido que el contorno mayor = trazo; sentido contrario = hueco
    cs.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))); const sg = Math.sign(area(cs[0])), fs = cs.filter((q) => Math.sign(area(q)) === sg).map(forma);
    fs[0].holes = cs.filter((q) => Math.sign(area(q)) !== sg);
    gs.push(new T.ExtrudeGeometry(fs, { depth: fondo, bevelEnabled: false, curveSegments: 7 })); x += L.w * alto + sep * alto;
  }
  return { geos: gs, ancho: x };
}

// --- Texturas
export function lienzo(w, h, fn, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t;
}
let _halo;
export function halo(color, w, h, op = .6) {
  _halo ||= lienzo(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.38)'); r.addColorStop(.7, 'rgba(255,255,255,.08)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: _halo, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }));
  m.renderOrder = 5; return m;
}
export const azar = (() => { let s = 7; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; })();
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const mezcla = (a, b, t) => a + (b - a) * t;

// Gotitas de agua en las botellas frías (mapa de normales dibujado)
let _gotas; export function gotas() {
  if (_gotas) return _gotas; const n = 256, h = new Float32Array(n * n), d = new Uint8Array(n * n * 4);
  for (let i = 0; i < 210; i++) { const x = azar(0, n), y = azar(0, n), r = azar(1.4, 5.6) * (azar() > .86 ? 1.5 : 1); for (let a = -r | 0; a <= r; a++) for (let b = -r | 0; b <= r; b++) { const q = 1 - (a * a + b * b) / (r * r); if (q > 0) { const k = ((y + b + n) % n | 0) * n + ((x + a + n) % n | 0); h[k] = Math.max(h[k], Math.sqrt(q) * r); } } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x], l = Math.hypot(dx, dy, 2); d[k * 4] = 128 - dx / l * 127; d[k * 4 + 1] = 128 - dy / l * 127; d[k * 4 + 2] = 128 + 2 / l * 127; d[k * 4 + 3] = 255; }
  const c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d), n, n), 0, 0); _gotas = new T.CanvasTexture(c); _gotas.wrapS = _gotas.wrapT = T.RepeatWrapping; _gotas.repeat.set(2, 2); return _gotas;
}
// Veta de madera
export const veta = (rep) => lienzo(512, 512, (g) => { g.fillStyle = '#a8703a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 420; i++) { const y = azar(0, 512), q = azar(.6, 3); g.strokeStyle = `rgba(${azar() > .55 ? '70,36,10' : '222,164,98'},${azar(.05, .24)})`; g.lineWidth = q; g.beginPath(); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * .011 + y * .05) * 7 + Math.sin(x * .03 + i) * 1.4); g.stroke(); } }, rep);
