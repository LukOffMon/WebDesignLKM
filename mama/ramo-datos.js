// Worker: calcula el ramo completo como nube de puntos 3D. No hay modelos ni imágenes:
// cada pétalo es una fórmula muestreada. Se hace aquí para no trabar la pantalla.
//
// Cada punto lleva dos posiciones (A = en botón, B = abierta), normal, color, segundo en
// que nace, tamaño y grupo. Grupos: 0-9 flores de los capítulos, 10 relleno, 11 mariposa,
// 12 fondo fijo, 13 nieve y pétalos que caen, 15 papel (igual que 10, pero sin sombra interior).

const TAU = Math.PI * 2, AUREO = 2.399963;
let semilla = 20261224;
const azar = () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const entre = (a, b) => a + (b - a) * azar();
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

const MAX = 260000;
const posA = new Float32Array(MAX * 3), posB = new Float32Array(MAX * 3), meta = new Float32Array(MAX * 2);
const normal = new Int8Array(MAX * 4), color = new Uint8Array(MAX * 4);
let n = 0;

function punto(a, b, nrm, col, nace, tam, grupo) {
  if (n >= MAX) return;
  posA.set(a, n * 3); posB.set(b, n * 3);
  meta[n * 2] = nace; meta[n * 2 + 1] = tam;
  normal[n * 4] = nrm[0] * 127; normal[n * 4 + 1] = nrm[1] * 127; normal[n * 4 + 2] = nrm[2] * 127; normal[n * 4 + 3] = grupo;
  color[n * 4] = lim(col[0], 0, 255); color[n * 4 + 1] = lim(col[1], 0, 255); color[n * 4 + 2] = lim(col[2], 0, 255);
  color[n * 4 + 3] = azar() * 255;
  n++;
}

// Base local de una flor que mira hacia `eje`, con origen en `o`.
function marco(o, eje, giro = 0) {
  const w = norma(eje);
  const t = norma(cruz(Math.abs(w[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], w));
  const b = cruz(w, t);
  const c = Math.cos(giro), s = Math.sin(giro);
  const u = [t[0] * c + b[0] * s, t[1] * c + b[1] * s, t[2] * c + b[2] * s];
  const v = cruz(w, u);
  const aMundo = (p) => [
    o[0] + u[0] * p[0] + v[0] * p[1] + w[0] * p[2],
    o[1] + u[1] * p[0] + v[1] * p[1] + w[1] * p[2],
    o[2] + u[2] * p[0] + v[2] * p[1] + w[2] * p[2]];
  return aMundo;
}

// Muestrea una superficie f(s,u) → punto del mundo; fA es la versión en botón.
function superficie(f, fA, largo, ancho, paso, tinte, nace, grupo, tam = paso * 1.75) {
  const ns = Math.max(3, Math.round(largo / paso));
  for (let i = 0; i <= ns; i++) {
    const s = i / ns;
    const a = typeof ancho === 'function' ? ancho(s) : ancho;
    const nu = Math.max(1, Math.round(a / paso));
    for (let j = 0; j <= nu; j++) {
      const u = nu === 1 && j === 1 ? 0 : -1 + (2 * j) / nu;
      const p = f(s, u), e = 0.01;
      const ds = f(Math.min(1, s + e), u), ds0 = f(Math.max(0, s - e), u);
      const du = f(s, u + e), du0 = f(s, u - e);
      const nrm = norma(cruz(suma(ds, ds0, -1), suma(du, du0, -1)));
      punto(fA ? fA(s, u) : p, p, nrm, tinte(s, u), nace + azar() * 0.7, tam, grupo);
    }
  }
}

// Pétalo: línea central que se inclina y se curva, con ancho y hondura.
// inclina = ángulo respecto al eje de la flor; curva = cuánto se dobla hacia afuera.
const petalo = (aMundo, { ang, largo, inclina, curva, perfil, hondo = 0, r0 = 0, alto = 0, onda = 0 }) => (s, u) => {
  const fi = inclina + curva * s * 0.5, w = perfil(s) * largo;
  const rizo = onda * Math.sin(s * 17 + ang * 5) * u * u * largo;
  const h = hondo * u * u * w + rizo;
  const r = r0 + largo * s * Math.sin(fi) - h * Math.cos(fi);
  const z = alto + largo * s * Math.cos(fi) + h * Math.sin(fi);
  const t = u * w, c = Math.cos(ang), d = Math.sin(ang);
  return aMundo([r * c - t * d, r * d + t * c, z]);
};

function esfera(c, r, col, nace, grupo, paso, brillo = 0.5, cA = c) {
  const m = Math.max(8, Math.round((4 * Math.PI * r * r) / (paso * paso)));
  for (let i = 0; i < m; i++) {
    const y = 1 - (2 * (i + 0.5)) / m, q = Math.sqrt(1 - y * y), a = i * AUREO;
    const d = [q * Math.cos(a), y, q * Math.sin(a)];
    const luz = Math.pow(lim(d[0] * -0.4 + d[1] * 0.7 + d[2] * 0.55), 14) * brillo;
    punto(suma(cA, d, r * 0.4), suma(c, d, r), d, mezcla(col, [255, 245, 230], luz), nace + azar() * 0.4, paso * 1.9, grupo);
  }
}

function tubo(p0, p1, pandeo, r, col, naceIni, naceFin, grupo, paso, col2 = col) {
  const largo = Math.hypot(...suma(p1, p0, -1)), m = Math.round(largo / paso);
  const eje = norma(suma(p1, p0, -1)), t1 = norma(cruz(eje, [0.3, 0.2, 1])), t2 = cruz(eje, t1);
  const vueltas = Math.max(4, Math.round((TAU * r) / paso));
  for (let i = 0; i <= m; i++) {
    const s = i / m;
    const c = suma(suma(p0, suma(p1, p0, -1), s), pandeo, Math.sin(s * Math.PI));
    for (let j = 0; j < vueltas; j++) {
      const a = (j / vueltas) * TAU + i;
      const d = suma([t1[0] * Math.cos(a), t1[1] * Math.cos(a), t1[2] * Math.cos(a)], t2, Math.sin(a));
      const p = suma(c, d, r);
      punto(p, p, d, mezcla(col, col2, s), naceIni + (naceFin - naceIni) * s + azar() * 0.2, paso * 1.8, grupo);
    }
  }
}

const LAZO = [0, -1.5, 0], CENTRO = [0, 0.02, 0];

// ---------- Flores ----------
const ROJO = [214, 22, 38], ROJO_HONDO = [120, 4, 24], VERDE = [44, 104, 54], VERDE_HONDO = [14, 48, 32];
const punta = (k, p = 0.62, q = 0.72) => (s) => k * Math.pow(s, p) * Math.pow(1 - s, q) * 2.05 + 0.004;

function nochebuena(o, eje, esc, giro, nace, grupo, paso) {
  const m = marco(o, eje, giro), mA = marco(suma(o, norma(eje), -0.06), eje, giro);
  // Hojas verdes de abajo
  for (let k = 0; k < 5; k++) {
    const g = { ang: (k / 5) * TAU + 0.35, largo: 0.56 * esc, inclina: 1.62, curva: 0.35, perfil: punta(0.24), hondo: 0.25, alto: -0.05 * esc };
    superficie(petalo(m, g), petalo(mA, { ...g, inclina: 0.9, largo: g.largo * 0.35 }), g.largo, (s) => g.perfil(s) * g.largo * 2, paso * 1.2,
      (s, u) => mezcla(mezcla(VERDE_HONDO, VERDE, 0.4 + 0.6 * s), [140, 178, 104], Math.abs(u) < 0.1 ? 0.6 : 0), nace, grupo);
  }
  // Brácteas en tres vueltas: afuera grandes y abiertas, adentro chicas y levantadas
  const vueltas = [[6, 0.56, 1.42, 0.3, 0.25, 0], [6, 0.45, 1.12, 0.42, 0.25, 0.5], [5, 0.3, 0.78, 0.5, 0.26, 0.2]];
  vueltas.forEach(([cuantas, largo, inclina, curva, ancho, desfase], v) => {
    for (let k = 0; k < cuantas; k++) {
      const largoK = largo * esc * entre(0.92, 1.08), claro = v * 0.12 + entre(-0.05, 0.08);
      const g = { ang: ((k + desfase) / cuantas) * TAU + entre(-0.07, 0.07), largo: largoK, inclina: inclina + entre(-0.06, 0.06), curva, perfil: punta(ancho), hondo: 0.32, alto: v * 0.02 * esc, onda: 0.012 };
      superficie(petalo(m, g), petalo(mA, { ...g, inclina: 0.1 + v * 0.03, curva: -0.15, largo: largoK * 0.62, hondo: 1.4, r0: 0.03 }), largoK, (s) => g.perfil(s) * largoK * 2, paso,
        (s, u) => {
          const nervio = Math.abs(u) < 0.09 ? 0.55 : Math.pow(Math.max(0, Math.sin((s * 1.0 - Math.abs(u) * 0.22) * 44)), 6) * 0.24;
          const base = mezcla(ROJO_HONDO, ROJO, lim(0.25 + s * 1.1 + claro));
          return mezcla(base, [255, 104, 92], nervio + (Math.abs(u) > 0.88 ? 0.22 : 0));
        }, nace, grupo);
    }
  });
  for (let k = 0; k < 11; k++) {
    const r = 0.021 * Math.sqrt(k) * esc, a = k * AUREO, c = [r * Math.cos(a), r * Math.sin(a), 0.085 * esc];
    esfera(m(c), 0.021 * esc, k % 3 ? [232, 190, 52] : [148, 176, 56], nace + 0.5, grupo, 0.011, 0.5, mA(c));
  }
}

function lirio(o, eje, esc, giro, nace, grupo, paso) {
  const m = marco(suma(o, norma(eje), -0.05), eje, giro);
  for (let k = 0; k < 6; k++) {
    const dentro = k % 2, largo = 0.7 * esc * entre(0.95, 1.05);
    const g = { ang: (k / 6) * TAU, largo, inclina: 0.62 + (dentro ? 0 : 0.1), curva: 1.55, perfil: (s) => (dentro ? 0.2 : 0.155) * Math.pow(s + 0.04, 0.55) * Math.pow(1 - s, 0.55) * 1.95 + 0.012, hondo: 0.45, onda: 0.02 };
    superficie(petalo(m, g), petalo(m, { ...g, inclina: 0.05, curva: 0.1, largo: largo * 0.8, hondo: 1.3, r0: 0.02 }), largo, (s) => g.perfil(s) * largo * 2, paso,
      (s, u) => {
        const orilla = Math.pow(Math.abs(u), 1.7);
        const rosa = suave(0.02, 0.25, s) * suave(1, 0.55, s) * (1 - orilla);
        const c = mezcla([250, 244, 236], [226, 72, 118], rosa * 0.85);
        const peca = s > 0.12 && s < 0.58 && Math.abs(u) < 0.6 && azar() < 0.09;
        const garganta = suave(0.2, 0, s);
        return peca ? [140, 20, 62] : mezcla(c, [176, 200, 96], garganta * 0.8 + (Math.abs(u) < 0.07 && s < 0.6 ? 0.25 : 0));
      }, nace, grupo);
  }
  for (let k = 0; k < 6; k++) {
    const a = ((k + 0.5) / 6) * TAU, largo = 0.46 * esc;
    const fila = (s, inc) => { const f = inc + 0.35 * s; return [largo * s * Math.sin(f) * Math.cos(a), largo * s * Math.sin(f) * Math.sin(a), largo * s * Math.cos(f)]; };
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      for (let j = 0; j < 3; j++) { const d = [Math.cos(j * 2.1) * 0.007, Math.sin(j * 2.1) * 0.007, 0]; punto(m(fila(s * 0.8, 0.03)), m(suma(fila(s, 0.36), d)), norma(eje), [206, 218, 140], nace + 0.4, 0.024, grupo); }
    }
    const p = fila(1, 0.36), pA = fila(0.8, 0.03), tx = -Math.sin(a), ty = Math.cos(a);
    for (let i = 0; i < 60; i++) {
      const s = (i / 59) * 2 - 1, g2 = 0.017 * Math.sqrt(1 - s * s * 0.9), b = i * AUREO;
      const q = [p[0] + tx * s * 0.055 * esc + Math.cos(b) * g2, p[1] + ty * s * 0.055 * esc + Math.sin(b) * g2, p[2] + Math.sin(b * 1.3) * g2];
      punto(m(pA), m(q), norma(eje), [192, 82, 16], nace + 0.5, 0.024, grupo);
    }
  }
  tubo(m([0, 0, 0]), m([0.02, 0, 0.5 * esc]), [0, 0, 0], 0.011, [196, 214, 130], nace + 0.4, nace + 0.6, grupo, 0.014);
  esfera(m([0.02, 0, 0.5 * esc]), 0.028 * esc, [150, 70, 108], nace + 0.6, grupo, 0.013, 0.3, m([0, 0, 0.3 * esc]));
}

function rosa(o, eje, esc, giro, nace, grupo, paso, claro, hondo) {
  const base = suma(o, norma(eje), -0.16 * esc), m = marco(base, eje, giro);
  // Vueltas de pétalos: [cuántos, radio, alto, inclinación, medio ancho en radianes]
  const vueltas = [[2, 0.022, 0.36, -0.02, 1.7], [3, 0.055, 0.365, 0.04, 1.25], [3, 0.095, 0.36, 0.14, 1.15], [4, 0.135, 0.35, 0.34, 0.92], [5, 0.17, 0.34, 0.66, 0.74], [5, 0.19, 0.35, 1.05, 0.72]];
  vueltas.forEach(([cuantos, radio, alto, inclina, medio], v) => {
    const q = v / (vueltas.length - 1);
    for (let k = 0; k < cuantos; k++) {
      const ang = (k / cuantos) * TAU + v * 0.9 + entre(-0.08, 0.08), tono = entre(-0.08, 0.06), largo = alto * esc * entre(0.95, 1.04);
      const hoja = (ab) => (s0, u) => {
        const s = 0.25 + 0.75 * s0, inc = inclina * ab, dobla = (0.25 + 0.95 * q) * suave(0.62, 1, s) * ab;
        const borde = 1 - 0.2 * Math.pow(Math.abs(u), 3) + 0.035 * q * Math.cos(u * 3) ;
        // Un lado del pétalo queda por fuera del vecino: eso dibuja la espiral
        const r = radio * esc * (0.5 + 0.5 * ab) * (0.55 + 0.45 * s) * (1 + 0.2 * u) + largo * s * borde * Math.sin(inc) * 0.8 + largo * 0.16 * dobla * Math.sin(1.2);
        const z = largo * s * borde * Math.cos(inc * 0.85) - largo * 0.13 * dobla * q;
        const a = ang + u * medio * (1 + 0.25 * (1 - ab));
        return m([r * Math.cos(a), r * Math.sin(a), z]);
      };
      superficie(hoja(1), hoja(0.1), largo * (0.75 + 0.15 * q), () => 2 * medio * (radio + 0.14 * q) * esc, paso,
        (s, u) => mezcla(mezcla(hondo, claro, lim(Math.pow(s, 1.15) * 0.95 + 0.06 * q + tono)), [255, 250, 240], s > 0.93 ? 0.35 : 0), nace, grupo);
    }
  });
}

// ---------- Tallos, follaje y relleno ----------
const direccion = (lat, lon) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
const G = Math.PI / 180;
const enDomo = (lat, lon, r) => suma(CENTRO, direccion(lat * G, lon * G), r);

// Las diez flores de los capítulos: [tipo, latitud, longitud, escala]
const FLORES = [
  ['n', 30, 6, 1.18], ['l', -2, -42, 1], ['r', 8, 44, 1.0], ['n', 28, 80, 1.0], ['l', 72, 20, 0.95],
  ['n', 32, -76, 1.02], ['r', 6, 98, 1.0], ['l', 14, 142, 1], ['n', 38, 176, 1.1], ['r', 8, -128, 1.0],
];
const CREMA = [[255, 238, 214], [196, 140, 98]], VINO = [[206, 40, 58], [70, 4, 22]], ROSADO = [[250, 190, 180], [172, 72, 84]];
const rangos = [];

FLORES.forEach(([tipo, lat, lon, esc], k) => {
  const ini = n, eje = direccion((lat + 6) * G, lon * G), nace = 3.6 + k * 0.42;
  const o = enDomo(lat, lon, tipo === 'l' ? 0.86 : 0.98);
  if (tipo === 'n') nochebuena(o, eje, esc, k * 1.3, nace, k, 0.0165);
  else if (tipo === 'l') lirio(o, eje, esc, k * 0.8 + 0.5, nace, k, 0.0165);
  else rosa(o, eje, esc, k, nace, k, 0.0175, ...CREMA);
  rangos.push([ini, n - ini, o, eje, tipo]);
});
const RELLENO = [
  [-12, 6, 1], [50, -34, 0.95], [52, 52, 0.95], [-14, 72, 1], [-14, -86, 1], [50, 122, 1], [2, 172, 1], [-12, 122, 1], [48, -128, 1], [-10, -160, 1], [80, 200, 0.9], [4, -8, 0.8], [58, 5, 0.8],
];
RELLENO.forEach(([lat, lon, esc], k) => rosa(enDomo(Math.max(lat, -4), lon, lat < 0 ? 0.74 : 0.92), direccion((lat + 4) * G, lon * G), esc * 0.8, k * 2, 5 + entre(0, 3), 10, 0.0205, ...[VINO, ROSADO, CREMA][k % 3]));

// ¿Este rumbo tapa el centro de una flor principal?
const tapa = (lat, lon, margen = 24) => { const d = direccion(lat * G, lon * G); return FLORES.some(([, a, b]) => { const e = direccion(a * G, b * G); return d[0] * e[0] + d[1] * e[1] + d[2] * e[2] > Math.cos(margen * G); }); };

// Corazón oscuro de hojas, para que no se vea hueco
for (let i = 0; i < 7000; i++) {
  const y = 1 - 1.55 * ((i + 0.5) / 7000), q = Math.sqrt(1 - y * y), a = i * AUREO;
  const d = [q * Math.cos(a), y, q * Math.sin(a)], p = suma(CENTRO, d, 0.8 + 0.04 * Math.sin(a * 9));
  punto(suma(LAZO, d, 0.1), p, d, mezcla([8, 26, 20], [22, 56, 36], azar()), 3 + azar() * 2, 0.05, 10);
}
// Tallos que suben desde el lazo
for (let k = 0; k < 34; k++) {
  const f = k < 10 ? FLORES[k] : [0, entre(-20, 70), k * 137.5];
  const fin = enDomo(f[1], f[2], 0.84), h = direccion(0, f[2] * G);
  tubo([h[0] * 0.05, LAZO[1], h[2] * 0.05], fin, [h[0] * 0.1, -0.05, h[2] * 0.1], 0.017, [58, 118, 58], 0.6, 3.6, 10, 0.02, [84, 142, 70]);
}
// Hojas de laurel que asoman
for (let k = 0; k < 40; k++) {
  const lat = entre(-18, 78), lon = k * 137.5; if (tapa(lat, lon, 15)) continue;
  const eje = direccion(lat * G, lon * G);
  const m = marco(enDomo(lat, lon, 0.8), eje, entre(0, 6)), g = { ang: 0, largo: entre(0.34, 0.5), inclina: entre(0.3, 0.75), curva: 0.6, perfil: punta(0.17), hondo: 0.5 };
  const col = entre(0, 1) < 0.3 ? [[70, 110, 92], [150, 184, 160]] : [VERDE_HONDO, [66, 132, 62]];
  superficie(petalo(m, g), petalo(m, { ...g, largo: g.largo * 0.2, inclina: 0.1 }), g.largo, (s) => g.perfil(s) * g.largo * 2, 0.02, (s, u) => mezcla(mezcla(...col, s), [190, 214, 150], Math.abs(u) < 0.13 ? 0.45 : 0), entre(2.8, 5), 10);
}
// Ramas de pino
for (let k = 0; k < 30; k++) {
  const lat = [-6, 24, 50][k % 3] + entre(-6, 6), lon = k * 137.5 + 20; if (tapa(lat, lon, 25) || tapa(lat + 14, lon, 22)) continue;
  const eje = direccion((lat + 14) * G, lon * G);
  const o = enDomo(lat, lon, 0.8), m = marco(o, eje), largo = entre(0.5, 0.64), t0 = entre(3, 5.5);
  for (let i = 0; i < 135; i++) {
    const s = i / 135, a = i * AUREO, la = 0.15 * (1 - s * 0.65), r = la * 0.86;
    const claro = mezcla([20, 70, 50], [96, 156, 96], entre(0, 1));
    for (let j = 0; j < 7; j++) { const w = j / 6; const q = m([Math.cos(a) * r * w, Math.sin(a) * r * w, s * largo + w * 0.09]); punto(o, q, norma(suma(eje, [Math.cos(a), 0.4, Math.sin(a)], 0.5)), claro, t0 + s * 1.6, 0.02, 10); }
  }
}
// Bayas de acebo y nubecitas blancas
for (let k = 0; k < 26; k++) {
  const lat = entre(-10, 74), lon = k * 137.5 + 63; if (tapa(lat, lon)) continue;
  for (let j = 0; j < 4; j++) esfera(enDomo(lat + entre(-5, 5), lon + entre(-6, 6), entre(1.08, 1.17)), 0.036, [204, 18, 30], 8 + k * 0.05, 10, 0.013, 0.95, enDomo(lat, lon, 0.85));
}
for (let k = 0; k < 44; k++) {
  const lat = entre(-12, 82), lon = k * 137.5 + 100; if (tapa(lat, lon, 27)) continue;
  const base = enDomo(lat, lon, 0.88);
  for (let j = 0; j < 9; j++) {
    const p = enDomo(lat + entre(-9, 9), lon + entre(-9, 9), entre(1.12, 1.3));
    esfera(p, 0.016, [250, 248, 240], 8.4 + entre(0, 1.6), 10, 0.012, 0, base);
    for (let i = 0; i < 9; i++) punto(base, suma(base, suma(p, base, -1), i / 9), norma(p), [96, 134, 92], 8.2, 0.014, 10);
  }
}

// ---------- Papel y moño ----------
function papel(rad, alt, esquinas, giro, bajo, claro, hondo, t0) {
  const paso = 0.0225, vueltas = Math.round(TAU / paso);
  const f = (s, u) => {
    const a = u * Math.PI, pico = Math.abs((((a / TAU) * esquinas + giro) % 1 + 1) % 1 * 2 - 1);
    const q = s, orilla = suave(0.55, 1, q);
    const pliegue = 1 + (0.035 * Math.sin(a * 13 + giro * 9) + 0.02 * Math.sin(a * 29)) * (0.4 + q);
    const r = (0.13 + rad * Math.pow(q, 0.82) + 0.09 * orilla * pico) * pliegue;
    const y = LAZO[1] + alt * q + orilla * (0.32 * pico - 0.12) - bajo * orilla * Math.max(0, Math.cos(a));
    return [r * Math.sin(a), y, r * Math.cos(a)];
  };
  const largo = Math.hypot(rad, alt), filas = Math.round(largo / paso);
  for (let i = 0; i <= filas; i++) {
    const s = i / filas, cols = Math.max(24, Math.round(vueltas * (0.15 + rad * s)));
    for (let j = 0; j < cols; j++) {
      const u = -1 + (2 * (j + (i % 2) / 2)) / cols, p = f(s, u), e = 0.004;
      const nrm = norma(cruz(suma(f(s, u + e), f(s, u - e), -1), suma(f(Math.min(1, s + e), u), f(Math.max(0, s - e), u), -1)));
      const a = u * Math.PI, tono = 0.55 + 0.35 * Math.sin(a * 13 + giro * 9) * (0.4 + 0.6 * s);
      punto([p[0] * 0.15, LAZO[1], p[2] * 0.15], p, nrm, s > 0.975 ? [255, 246, 226] : mezcla(hondo, claro, lim(tono)), t0 + s * 1.5 + azar() * 0.4, paso * 1.85, 15);
    }
  }
}
papel(0.92, 1.3, 7, 0.2, 0.1, [238, 212, 168], [168, 126, 82], 9.2);
papel(0.97, 1.1, 6, 0.65, 0.2, [240, 214, 172], [170, 128, 84], 9.7);
// Faldón bajo el lazo
for (let i = 0; i <= 26; i++) {
  const s = i / 26, r0 = 0.12 + 0.34 * Math.pow(s, 0.8), cols = Math.round((TAU * r0) / 0.0225);
  for (let j = 0; j < cols; j++) {
    const a = (j / cols) * TAU, p = 1 + 0.12 * s * Math.sin(a * 9) + 0.05 * Math.sin(a * 21), r = r0 * p;
    const q = [r * Math.sin(a), LAZO[1] - 0.5 * s + 0.06 * s * Math.sin(a * 5), r * Math.cos(a)];
    punto([0, LAZO[1], 0], q, norma([Math.sin(a + Math.cos(a * 9) * 0.5), 0.3, Math.cos(a + Math.cos(a * 9) * 0.5)]), i === 26 ? [255, 246, 226] : mezcla([170, 128, 84], [240, 214, 170], 0.5 + 0.45 * Math.sin(a * 9)), 9 + s, 0.042, 15);
  }
}
const CINTA = [[196, 26, 44], [92, 4, 22]];
for (let i = 0; i < 9; i++) for (let j = 0; j < 70; j++) {
  const a = (j / 70) * TAU, r = 0.185 + 0.012 * Math.sin((i / 8) * Math.PI);
  const p = [r * Math.sin(a), LAZO[1] - 0.075 + i * 0.019, r * Math.cos(a)];
  punto(p, p, [Math.sin(a), 0, Math.cos(a)], mezcla(CINTA[1], CINTA[0], 0.5 + 0.5 * Math.sin(i * 1.3)), 11.2 + (j / 70) * 0.7, 0.036, 10);
}
const NUDO = [0, LAZO[1], 0.27];
for (const lado of [-1, 1]) {
  // Orejas del moño
  const oreja = (s, u) => { const t = s * TAU, r = Math.sin(t / 2); return [NUDO[0] + lado * (0.5 * r * (0.75 + 0.25 * r)), NUDO[1] + 0.13 * r + 0.17 * Math.sin(t) + u * 0.012, NUDO[2] + 0.05 * r + u * (0.06 + 0.06 * r)]; };
  superficie(oreja, () => NUDO, 1.3, 0.24, 0.0175, (s, u) => mezcla(CINTA[1], CINTA[0], 0.35 + 0.65 * Math.sin(s * Math.PI) - (Math.abs(u) > 0.85 ? -0.2 : 0)), 11.8, 10);
  const frente = (s, u) => { const r = Math.sin(s * Math.PI * 0.5); return [NUDO[0] + lado * 0.46 * s, NUDO[1] + 0.1 * r + u * (0.04 + 0.11 * Math.sin(s * 2.6)), NUDO[2] + 0.06 + 0.05 * Math.sin(s * 3)]; };
  superficie(frente, () => NUDO, 0.5, (s) => 0.08 + 0.24 * s, 0.0175, (s, u) => mezcla(CINTA[1], CINTA[0], lim(0.3 + s + 0.25 * Math.sin(u * 7))), 11.8, 10);
  const cola = (s, u) => [NUDO[0] + lado * (0.06 + 0.26 * s) + u * 0.07, NUDO[1] - 0.52 * s, NUDO[2] + 0.17 * Math.sin(s * 2.2) + 0.02 * Math.sin(s * 9)];
  superficie(cola, () => NUDO, 0.6, 0.15, 0.0175, (s, u) => mezcla(CINTA[1], CINTA[0], lim(0.65 + 0.35 * Math.sin(s * 9 + lado) + 0.1 * u)), 12.1, 10);
}
esfera(suma(NUDO, [0, 0.01, 0.06]), 0.062, CINTA[0], 12, 10, 0.016, 0.4);

// ---------- Mariposa monarca (coordenadas locales; el shader la hace volar) ----------
const iniMariposa = n;
for (const lado of [-1, 1]) for (const [ang0, largo, ancho] of [[0.62, 0.3, 0.2], [-0.62, 0.22, 0.19]]) {
  for (let i = 0; i < 30; i++) for (let j = -9; j <= 9; j++) {
    const s = (i + 0.5) / 30, u = j / 9, w = ancho * 0.5 * Math.sin(Math.pow(s, 0.75) * Math.PI * 0.88) + 0.008;
    const x = s * largo, y = u * w, c = Math.cos(ang0), d = Math.sin(ang0);
    const borde = s > 0.86 || Math.abs(u) > 0.84, vena = Math.abs(((u * 3.2 + 10) % 1) - 0.5) > 0.4 && s > 0.25;
    const lunar = borde && (i * 3 + j * 5) % 7 === 0;
    const col = lunar ? [255, 250, 235] : borde || vena ? [26, 12, 10] : mezcla([240, 104, 8], [255, 172, 40], s);
    const p = [lado * (x * c - y * d), 0, -(x * d + y * c)];
    punto(p, p, [0, 1, 0], col, 0, 0.021, 11);
  }
}
for (let i = 0; i < 90; i++) { const s = i / 89, a = i * AUREO, r = 0.013 * Math.sin(s * Math.PI * 0.9 + 0.25); const p = [r * Math.cos(a), r * Math.sin(a), 0.12 - s * 0.24]; punto(p, p, [0, 1, 0], [30, 18, 16], 0, 0.022, 11); }
const finMariposa = n;

// ---------- Árbol de luces al fondo, pétalos y nieve ----------
const ARBOL = [0, -2.5, -4.6], ALTO = 5;
for (let i = 0; i < 15000; i++) {
  const s = 1 - Math.sqrt(1 - azar() * 0.995), a = azar() * Math.PI - Math.PI / 2 + (azar() < 0.15 ? Math.PI : 0);
  const capa = (s * 9) % 1, r = (1 - s) * 2.35 * (0.74 + 0.3 * (1 - capa)) + 0.02;
  const p = [ARBOL[0] + r * Math.sin(a), ARBOL[1] + s * ALTO - 0.12 * (1 - capa), ARBOL[2] + r * Math.cos(a)];
  punto(p, p, norma([Math.sin(a), 0.35, Math.cos(a)]), mezcla([6, 30, 26], [28, 84, 58], azar() * (0.4 + capa * 0.6)), azar() * 0.01, 0.055, 12);
}
const FOCOS = [[255, 196, 92], [255, 214, 140], [255, 90, 70], [255, 206, 110], [120, 205, 160]];
for (let i = 0; i < 230; i++) {
  const s = i / 230, a = s * 44, r = (1 - s) * 2.4 + 0.05;
  const p = [ARBOL[0] + r * Math.sin(a), ARBOL[1] + s * ALTO, ARBOL[2] + r * Math.cos(a) + 0.05];
  if (Math.cos(a) < -0.1) continue;
  const f = FOCOS[i % 5];
  for (let j = 0; j < 10; j++) { const b = j * AUREO, q = suma(p, [Math.cos(b) * 0.022 * Math.sqrt(j / 2), Math.sin(b) * 0.022 * Math.sqrt(j / 2), 0]); punto(q, q, [0, 0, 1], f, -1 - (i % 17) / 17, 0.045, 12); }
}
for (let i = 0; i < 900; i++) { // estrella de ocho picos, como de piñata
  const a = azar() * TAU, pico = Math.pow(Math.abs(Math.cos(a * 4)), 5), r = Math.sqrt(azar()) * (0.1 + 0.27 * pico);
  const p = [ARBOL[0] + r * Math.sin(a), ARBOL[1] + ALTO + 0.12 + r * Math.cos(a), ARBOL[2] + 0.1];
  punto(p, p, [0, 0, 1], mezcla([255, 244, 200], [255, 176, 60], r * 3), -2, 0.045, 12);
}
for (let i = 0; i < 70; i++) { // pétalos rojos que caen entre la nieve
  const p = [entre(-3, 3), entre(0, 6), entre(-3.5, 1.2)], t = azar() * 10, c = mezcla([150, 12, 28], [236, 60, 66], azar());
  for (let j = 0; j < 14; j++) { const u = (j / 13) * 2 - 1, q = suma(p, [u * 0.045, u * 0.03 + (j % 2) * 0.022, 0]); punto(q, q, [0, 0.4, 0.9], c, t, 0.026, 13); color[(n - 1) * 4 + 3] = 40 + (i % 5) * 12; }
}
for (let i = 0; i < 900; i++) { const p = [entre(-3.6, 3.6), entre(0, 6), entre(-4.4, 1)]; punto(p, p, [0, 1, 0], [236, 242, 246], azar() * 10, entre(0.016, 0.034), 13); }

const partes = { posA: posA.slice(0, n * 3), posB: posB.slice(0, n * 3), meta: meta.slice(0, n * 2), normal: normal.slice(0, n * 4), color: color.slice(0, n * 4) };
postMessage({ n, partes, rangos, mariposa: [iniMariposa, finMariposa - iniMariposa] }, Object.values(partes).map((x) => x.buffer));
close();
