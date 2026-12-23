/* La comida que no es pizza y la Coca-Cola del combo. Formas a partir de las pantallas del local; texturas c-*.webp tejidas de fotos CC0. */
import * as T from "./vendor/three.min.js";
import { azar } from "./pizza.js";
import { Y } from "./hilo.js";
const { PI, sin, cos, abs, min, max, floor, pow, hypot, sqrt } = Math, TAU = PI * 2, lim = (x) => min(1, max(0, x)), paso = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const std = (c, r = .5, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, o));
const lustre = (c, r = .25, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: r, clearcoat: .7, clearcoatRoughness: .2 }, o));
const M = (g, m, x = 0, y = 0, z = 0, p) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; if (p) p.add(q); return q; };
const torno = (pts, n = 48) => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), n);
function lienzo(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); fn(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

/* ---------- texturas: se piden aparte, la portada no las espera ---------- */
const TX = {}; let pide = [];
function tx(n, srgb) { if (TX[n]) return TX[n]; const t = TX[n] = new T.Texture(); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 6; if (srgb) t.colorSpace = T.SRGBColorSpace; const i = new Image(); pide.push(new Promise((ok) => { i.onload = () => { t.image = i; t.needsUpdate = true; ok(); }; i.onerror = ok; })); i.src = new URL("./tex/" + n + ".webp", import.meta.url).href; return t; }
export const cargaComida = () => Promise.all(pide);

/* ---------- ruido y superficies ---------- */
const h3 = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
function ruido(x, y, z) { const i = floor(x), j = floor(y), k = floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - i), b = f(y - j), c = f(z - k), l = (p, q, t) => p + (q - p) * t, e = (dy, dz) => l(h3(i, j + dy, k + dz), h3(i + 1, j + dy, k + dz), a); return l(l(e(0, 0), e(1, 0), b), l(e(0, 1), e(1, 1), b), c) * 2 - 1; }
/* superficie cerrada en u: fn(u, v) da [x, y, z, texU, texV, color] */
function sup(nu, nv, fn, abre) {
  const p = [], q = [], c = [], ix = [], k = new T.Color(); let hay = false;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const r = fn(i / nu, j / nv); p.push(r[0], r[1], r[2]); q.push(r[3] === undefined ? i / nu : r[3], r[4] === undefined ? j / nv : r[4]); if (r[5]) { hay = true; k.set(r[5]); } else k.setRGB(1, 1, 1); c.push(k.r, k.g, k.b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  { let vol = 0, ny = 0, ar = 0; for (let t = 0; t < ix.length; t += 3) { const [a, b, d] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; vol += x * p[a] + y * p[a + 1] + z * p[a + 2]; ny += y; ar += hypot(x, y, z); }
    if ((!abre && abs(ny) > ar * .35 ? ny : vol) < 0) for (let t = 0; t < ix.length; t += 3) { const a = ix[t]; ix[t] = ix[t + 1]; ix[t + 1] = a; } }   // las caras siempre hacia afuera
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(q, 2)); if (hay) g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  if (!abre) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
const mezC = (a, b, t) => "#" + new T.Color(a).lerp(new T.Color(b), lim(t)).getHexString();
function monton(geo, mat, n, fn, sem = 3) { const im = new T.InstancedMesh(geo, mat, n), r = azar(sem), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.scale.setScalar(1); o.rotation.set(0, 0, 0); const col = fn(o, r, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (col) im.setColorAt(i, c.set(col)); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; }
const soga = (pts, rad, n = 80, m = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, rad, m);

/* ---------- charola de cartón con papel ---------- */
let TG, TK, TP;
export function charola() {
  TG = TG || lienzo(768, 256, (x, w, h) => { x.fillStyle = "#cf141d"; x.fillRect(0, 0, w, h); x.save(); x.translate(490, 128); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "italic 800 88px Sansita"; x.fillText("Date", -52, -14); x.font = "80px Caprasimo"; x.fillText("gusto", 0, 54); x.beginPath(); x.moveTo(44, -78); x.quadraticCurveTo(122, -58, 142, -44); x.quadraticCurveTo(110, -22, 48, -12); x.closePath(); x.fill(); x.fillStyle = "#cf141d"; x.font = "italic 800 42px Sansita"; x.fillText("un", 78, -33); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(-84, 70, 168, 28, 6); x.fill(); x.fillStyle = "#cf141d"; x.font = "700 20px Barlow"; x.fillText("Pepper's Pizza", 0, 91); x.restore(); });
  TK = TK || lienzo(256, 128, (x, w, h) => { x.fillStyle = "#dcc4a0"; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? "#c9ad8455" : "#f0dcbc55"; x.fillRect(h3(i, 1, 2) * w, h3(i, 5, 2) * h, 7, 1); } x.strokeStyle = "#7d6242"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * .32, h); x.moveTo(w, 0); x.lineTo(w * .68, h); x.stroke(); });
  TP = TP || lienzo(256, 256, (x, w) => { x.fillStyle = "#fbfaf4"; x.fillRect(0, 0, w, w); x.fillStyle = "#1f55b8"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.save(); x.translate(32 + i * 64, 32 + j * 64); x.rotate(-.35); if ((i + j) % 2) { x.beginPath(); x.moveTo(-15, 11); x.lineTo(14, 8); x.lineTo(-2, -16); x.fill(); } else { x.font = "italic 800 25px Sansita"; x.textAlign = "center"; x.fillText("hola", 0, 8); } x.restore(); } });
  const g = new T.Group(), A = [.88, .47], B = [1.42, .86], H = .66;
  const lado = (s, k, e = 0) => { const [ax, az] = A, [bx, bz] = B, q = k ? [[s * (ax - e), -s * az], [s * (ax - e), s * az], [s * (bx - e), s * bz], [s * (bx - e), -s * bz]] : [[-s * ax, s * (az - e)], [s * ax, s * (az - e)], [s * bx, s * (bz - e)], [-s * bx, s * (bz - e)]]; return sup(12, 5, (u, v) => { u = k ? 1 - u : u; const l = (a, b, t) => a + (b - a) * t, x = l(l(q[0][0], q[1][0], u), l(q[3][0], q[2][0], u), v), z = l(l(q[0][1], q[1][1], u), l(q[3][1], q[2][1], u), v), dip = v * .07 * sin(u * PI); return [x, v * H - dip, z, k ? 1 - u : u, v]; }, true); };
  const mr = std("#fff", .42, { map: TG, emissive: "#fff", emissiveMap: TG, emissiveIntensity: .5 }), mk = std("#fff", .8, { map: TK }), mi = std("#e6d2b0", .85, { side: T.DoubleSide });
  for (const s of [1, -1]) { M(lado(s, 0), mr, 0, 0, 0, g); M(lado(s, 1), mk, 0, 0, 0, g); M(lado(s, 0, .02), mi, 0, .004, 0, g); M(lado(s, 1, .02), mi, 0, .004, 0, g); }
  const p = new T.PlaneGeometry(1.76, .94); p.rotateX(-PI / 2); M(p, mi, 0, .01, 0, g);
  const pl = std("#fff", .7, { map: TP, side: T.DoubleSide }), hoja = (w, h, f) => { const q = new T.PlaneGeometry(w, h, 12, 12), a = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, .06 * sin(x * 5 + f) + .05 * sin(y * 6 + f * 2) + .10 * x * x); uv.setXY(i, x / .95, y / .95); } q.computeVertexNormals(); return q; };
  const mete = (w, h, f, x, y, z, rx, ry, rz) => { const q = hoja(w, h, f), o = new T.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.updateMatrix(); q.applyMatrix4(o.matrix); const a = q.attributes.position; for (let i = 0; i < a.count; i++) { const yy = max(.03, a.getY(i)), k = min(1, yy / H), lx = A[0] + (B[0] - A[0]) * k - .05, lz = A[1] + (B[1] - A[1]) * k - .05; a.setXYZ(i, min(lx, max(-lx, a.getX(i))), yy, min(lz, max(-lz, a.getZ(i)))); } q.computeVertexNormals(); M(q, pl, 0, 0, 0, g); };
  mete(1.3, 1.2, 1, -.62, .52, -.52, -.42, .12, .62); mete(1.1, 1.05, 3, .86, .46, -.42, -.5, -.55, .9);
  return g;
}
const tazon = (g, x, y, z, c, s = 1) => { const q = new T.Group(); q.position.set(x, y, z); q.scale.setScalar(s); q.rotation.set(.14, 0, .06); g.add(q); M(torno([[0, 0], [.29, 0], [.32, .04], [.38, .29], [.41, .31], [.4, .33], [.365, .31], [.31, .05]]), std("#fdfdfb", .25, { side: T.DoubleSide }), 0, 0, 0, q); M(sup(48, 14, (u, v) => { const a = u * TAU, r = .37 * v; return [cos(a) * r, .26 + .035 * (1 - v) + .022 * sin(a - v * 11) * v * (1.2 - v), -sin(a) * r]; }), lustre(c, .22), 0, 0, 0, q); };

/* ---------- papas, pollo, donas ---------- */
let GP;
function papaGeo(sem) {
  return sup(30, 16, (u, v) => {
    const s = 1 - v * 2, k = sqrt(max(0, 1 - pow(abs(s), 2.5))), L = .50, r = .25 * k, A = .82, tramo = u < .3 ? 0 : u < .7 ? 1 : 2; let x = s * L, y, z, tu, tv = .5 + s * .46, osc;
    if (tramo === 1) { const a = -A + (u - .3) / .4 * 2 * A; y = -cos(a) * r; z = sin(a) * r; tu = .52 + (u - .3) / .4 * .46; osc = .12 + .55 * pow(abs(a / A), 6); } else { const t = tramo ? (1 - u) / .3 : u / .3, a = tramo ? A : -A; y = -cos(a) * r * t; z = sin(a) * r * t; tu = .03 + t * .2 + (tramo ? .24 : 0); osc = .8 * pow(t, 7) + .55 * pow(1 - t, 5); }
    y += .13 * s * s + .05; const n = ruido(x * 5 + sem, y * 5, z * 5 + sem); y += n * .016; z += n * .016; osc = max(osc, paso(.72, 1, abs(s)));
    return [x, y, z, tu, tv, mezC("#ffffff", "#b9662a", osc * .62)];
  });
}
const RUG = (o) => Object.assign({ map: tx("c-pollo", 1), normalMap: tx("c-pollo-n"), normalScale: new T.Vector2(1.1, 1.1) }, o);
const SALSA = { "Búfalo": ["#ff7d2e", "#f7682a", "#ff8f3c", "#ee5a1c"], BBQ: ["#9c3f1c", "#873014", "#ad4a22", "#742810"] };
let GB, GA, GD, GZ;
function bonelessGeo(s) { return sup(34, 24, (u, v) => { const a = u * TAU, b = v * PI, x = cos(a) * sin(b), y = cos(b), z = -sin(a) * sin(b), n = ruido(x * 1.5 + s, y * 1.5, z * 1.5 + s), m = ruido(x * 4.2 + s, y * 4.2 + s, z * 4.2), f = 1 - abs(ruido(x * 7 + s, y * 7, z * 7)), k = 1 + .18 * n + .13 * m + .09 * f; return [x * .27 * k, y * .22 * k, z * .23 * k, u * 2, v, mezC("#ffffff", "#8a4a30", .55 * paso(.05, .5, -m - n * .4))]; }); }
function alaGeo(t, s) { return t ? sup(28, 26, (u, v) => { const a = u * TAU, q = 1 - 2 * v, k = sqrt(max(0, 1 - pow(abs(q), 3))), w = k * (.20 + .05 * sin(q * 2.4)), n = ruido(cos(a) * 1.8 + s, q * 3, sin(a) * 1.8), m = ruido(cos(a) * 4 + s, q * 8, sin(a) * 4), e = 1 + .16 * n + .10 * m; return [cos(a) * w * e + .10 * q * q, sin(a) * w * .56 * e * (1 - .25 * paso(.3, 0, abs(cos(a) * .9))), q * .48, u * 1.6, v * 1.6, mezC("#ffffff", "#8a4a30", .5 * paso(0, .5, -m))]; })
  : sup(28, 28, (u, v) => { const a = u * TAU, q = v, w = .055 + .17 * paso(.18, .72, q) * sqrt(max(0, 1 - pow(max(0, q - .62) / .38, 2.4))) + .045 * Math.exp(-pow((q - .05) / .07, 2)), k = q < .02 ? q / .02 : 1, n = ruido(cos(a) * 1.8 + s, q * 4, sin(a) * 1.8), m = ruido(cos(a) * 4, q * 9 + s, sin(a) * 4), e = 1 + .15 * n + .12 * m * paso(.15, .4, q); return [cos(a) * w * e * k + .05 * sin(q * 3), (q - .5) * .98, -sin(a) * w * e * k, u * 1.6, v * 1.6, q < .12 ? "#f6dcc0" : mezC("#ffffff", "#8a4a30", .5 * paso(0, .5, -m))]; }); }
function donaGeo(s, az) { const R0 = .205, r = .128; return sup(36, 20, (u, v) => { const a = u * TAU, b = v * TAU, n = 1 + .07 * ruido(cos(a) * 2 + s, sin(a) * 2, sin(b)) + .03 * ruido(cos(a) * 7, sin(a) * 7 + s, cos(b) * 3), q = r * n * (1 + .10 * cos(b)), cl = Math.exp(-pow(sin(b) / .22, 2)) * (cos(b) > 0 ? 1 : 0); return [cos(a) * (R0 + cos(b) * q), sin(b) * q * .9, -sin(a) * (R0 + cos(b) * q), u * 3, v * 2, az ? "#ffffff" : mezC("#e09a4e", "#f7d9a0", cl)]; }); }
function glaseGeo(s) { const R0 = .205; return sup(48, 12, (u, v) => { const a = u * TAU, bo = 1.42 + .30 * ruido(cos(a) * 3 + s, sin(a) * 3, s) + .14 * ruido(cos(a) * 7, sin(a) * 7, s), b = PI / 2 - bo * .95 + v * bo * 1.95, e = sqrt(max(0, 1 - pow(abs(v * 2 - 1), 5))), q = .123 + .021 * e, n = 1 + .05 * ruido(cos(a) * 2 + s, sin(a) * 2, sin(b)); return [cos(a) * (R0 + cos(b) * q * n * 1.05), sin(b) * q * n * .93, -sin(a) * (R0 + cos(b) * q * n * 1.05)]; }); }
const dona = () => { GD = GD || [donaGeo(1), donaGeo(4)]; GZ = GZ || [glaseGeo(1), glaseGeo(5)]; };
const masaDona = () => std("#fff", .62, { vertexColors: true }), masaAzucar = () => std("#fff", .8, { map: tx("c-azucar", 1), normalMap: tx("c-azucar-n") });
const CUB = { Chocolate: "#4b1c0b", Lechera: "#ffedc6", Cajeta: "#b4621b" };

const pila = (o, r, i, fila, dz = .3) => { const c = floor(i / fila), k = i % fila; o.position.set((k / (fila - 1) - .5) * 1.5 * (1 - c * .10) + (r() - .5) * .12, .40 + c * .19 + r() * .05, (c % 2 ? -1 : 1) * dz * .5 + (r() - .5) * dz * .8); };
const y0s = (y) => lim(y / 1.28);
const orden = {
  crujipapas(g) {
    g.add(charola()); GP = GP || [papaGeo(1), papaGeo(7)]; const m = std("#fff", .48, { map: tx("c-papa", 1), vertexColors: true });
    GP.forEach((q, j) => g.add(monton(q.clone(), m, 17, (o, r, i) => { pila(o, r, i, 6, .42); if (o.position.x < -.35 && o.position.z > -.1 && i > 5) o.position.x += .7; o.rotation.set((r() - .5) * 1.2 + .4, i < 6 ? (r() - .5) * 1.1 : r() * PI, (r() - .5) * (i < 6 ? .3 : .8)); o.scale.set(.92 + r() * .25, 1.05, 1.1); return ["#ffcf82", "#ffc06a", "#ffd795", "#f7b35c"][i % 4]; }, 3 + j * 5)));
    tazon(g, -.72, .72, .14, "#f8cdb4", .95);
  },
  boneless(g, op) { g.add(charola()); GB = GB || [bonelessGeo(2), bonelessGeo(9), bonelessGeo(17)]; const m = lustre("#fff", .34, RUG({ vertexColors: true, clearcoat: .55, clearcoatRoughness: .24 })); GB.forEach((q, j) => g.add(monton(q.clone(), m, 6, (o, r, i) => { const n = i * 3 + j, c = n < 10 ? 0 : n < 15 ? 1 : 2, w = [10, 5, 3][c], u = n - [0, 10, 15][c]; if (c === 0) o.position.set((u % 5 - 2) * .42, .44, u < 5 ? -.27 : .27); else o.position.set((u - (w - 1) / 2) * .44, .44 + c * .30, c === 1 ? .04 : -.06); o.position.x += (r() - .5) * .08; o.rotation.set((r() - .5) * 1.2, r() * 6, (r() - .5) * 1.2); o.scale.setScalar(.98 + r() * .14); return SALSA[op === "BBQ" ? op : "Búfalo"][(i + j) % 4]; }, 3 + j))); },
  alitas(g, op) { g.add(charola()); GA = GA || [alaGeo(1, 2), alaGeo(0, 5)]; const m = lustre("#fff", .3, RUG({ vertexColors: true, clearcoat: .75, clearcoatRoughness: .18 })); GA.forEach((q, j) => g.add(monton(q.clone(), m, 9, (o, r, i) => { pila(o, r, i * 2 + j, 5, .4); o.position.y += .04; if (j) o.rotation.set(PI / 2 + (r() - .5) * (i < 3 ? .2 : .7), 0, i < 3 ? PI / 2 + (r() - .5) * .8 : r() * TAU); else o.rotation.set((r() - .5) * .8, r() * TAU, (r() - .5) * .7); o.scale.setScalar(1.0 + r() * .16); return SALSA[op === "BBQ" ? op : "Búfalo"][(i + j) % 4]; }, 11 + j))); tazon(g, .84, .70, -.28, "#fffaf0", .82); },
  donuts(g, op) {
    g.add(charola()); dona(); const pos = (o, r, i, f) => { o.position.set(-.86 + i * .29 + (f ? .06 : 0), .60 + (f ? .17 : 0), f ? -.27 : .24); o.rotation.set(f ? .95 : 1.05, r() * .1, -.42 + r() * .1); o.scale.setScalar(1.2); };
    g.add(monton(GD[1].clone(), masaAzucar(), 7, (o, r, i) => { pos(o, r, i, 0); return i % 2 ? "#fff" : "#ffeacc"; })); g.add(monton(GD[0].clone(), masaDona(), 7, (o, r, i) => { pos(o, r, i, 1); return "#fff"; }, 5));
    g.add(monton(GZ[0].clone(), lustre("#fff", .12, { clearcoat: 1, side: T.DoubleSide }), 7, (o, r, i) => { pos(o, r, i, 1); return CUB[op] || ["#4b1c0b", "#ffedc6", "#b4621b"][i % 3]; }, 5));
  },
  "cheese-bread"(g) {
    const mad = lienzo(512, 256, (x, w, h) => { const l = x.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#9a5526"); l.addColorStop(1, "#7c3f19"); x.fillStyle = l; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = i % 3 ? "#5a2a0e40" : "#c47c3e40"; x.lineWidth = 1 + h3(i, 2, 1) * 3; x.beginPath(); const y = h3(i, 1, 1) * h; x.moveTo(0, y); x.bezierCurveTo(w * .3, y + 12 * sin(i), w * .6, y - 12 * cos(i), w, y + 6); x.stroke(); } });
    const f = new T.Shape(), a = 1.72, b = 1.18, e = .2; f.moveTo(-a + e, -b); f.lineTo(a - e, -b); f.quadraticCurveTo(a, -b, a, -b + e); f.lineTo(a, b - e); f.quadraticCurveTo(a, b, a - e, b); f.lineTo(-a + e, b); f.quadraticCurveTo(-a, b, -a, b - e); f.lineTo(-a, -b + e); f.quadraticCurveTo(-a, -b, -a + e, -b); const q = new T.ExtrudeGeometry(f, { depth: .1, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }); q.rotateX(-PI / 2); const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.4 + .5, uv.getY(i) / 2.4 + .5); M(q, std("#fff", .5, { map: mad }), 0, .03, 0, g);
    const m = lustre("#fff", .4, { map: tx("c-gratin", 1), normalMap: tx("c-gratin-n"), normalScale: new T.Vector2(1.3, 1.3), vertexColors: true, clearcoat: .35, clearcoatRoughness: .35 }), r = azar(4);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const s = i * 3 + j * 7, w = .374, d = .474, cx = (i - 1.5) * .755, cz = (j - .5) * .96; const p = M(sup(56, 22, (u, v) => { const t = u * TAU, ex = 8, c = cos(t), z = -sin(t), rr = pow(pow(abs(c), ex) + pow(abs(z), ex), -1 / ex), k = v < .7 ? v / .7 : 1 + .05 * sin((v - .7) / .3 * PI), x = c * rr * w * k, y = z * rr * d * k, n = ruido((x + cx) * 5, s, (y + cz) * 5), cae = .12 * ruido(c * 3 + s, z * 3, 1), h = v < .7 ? .27 + .03 * n - .055 * pow(v / .7, 10) : .215 - (v - .7) / .3 * .215; return [x, h, y, (x + cx) * .42, (y + cz) * .42, v < .76 + cae ? "#ffffff" : mezC("#e2a45a", "#a5601f", (v - .76) * 3.4)]; }), m, cx, .15, cz, g); p.rotation.set((r() - .5) * .04, (r() - .5) * .05, 0); }
  },
  hotdog(g) {
    const pan = lustre("#fff", .5, { vertexColors: true, clearcoat: .25 }), barra = (L, r, ch, fn) => sup(30, 30, (u, v) => { const a = u * TAU, q = 1 - 2 * v, k = sqrt(max(0, 1 - pow(abs(q), 7))), p = [q * L, sin(a) * r * k * ch, cos(a) * r * k]; return fn(p, a, q); });
    for (const s of [-1, 1]) { const b = M(barra(1.12, .27, 1, (p, a, q) => [p[0], p[1] + .03 * ruido(p[0] * 2, cos(a), sin(a) + s), p[2] + .06 * q * q * s, undefined, undefined, p[2] * s < -.10 ? "#fbe3b4" : mezC("#efb768", "#b5651f", paso(-.1, .26, p[1]))]), pan, -.32, .28, s * .27, g); b.rotation.x = s * -.42; }
    const sal = M(barra(1.28, .205, 1, (p, a, q) => [p[0], p[1] + .07 * q * q, p[2] + .02 * sin(q * 5), undefined, undefined, mezC("#c4502a", "#8a2a12", .5 + .5 * sin(q * 34 + a))]), lustre("#fff", .22, { vertexColors: true, clearcoat: .9 }), -.32, .56, .02, g); sal.rotation.x = .1;
    for (const [c, f, n] of [["#c4140c", 0, 1.0], ["#f6bd18", PI, .9], ["#fff6e2", PI / 2, .7]]) { const q = []; for (let i = 0; i <= 70; i++) { const w = i / 70 * 2 - 1; q.push(new T.Vector3(-.32 + w * 1.14, .77 + .07 * w * w - .045 * abs(sin(w * 13 + f)), .15 * sin(w * 13 + f) * n)); } M(soga(q, .034, 220, 8), lustre(c, .12, { clearcoat: 1 }), 0, 0, 0, g); }
    dona(); [[.42, .16, .95, 0], [.98, .16, .80, 1], [.70, .40, .86, 2]].forEach(([x, y, z, i]) => { const d = new T.Group(); d.position.set(x, y, z); d.rotation.set(.18 * (i - 1), i, .1); g.add(d); if (i === 1) M(GD[1].clone(), masaAzucar(), 0, 0, 0, d); else { M(GD[0].clone(), masaDona(), 0, 0, 0, d); M(GZ[i ? 1 : 0].clone(), lustre(["#4b1c0b", 0, "#b4621b"][i], .12, { clearcoat: 1, side: T.DoubleSide }), 0, .006, 0, d); } });
    const r = refresco(); r.scale.setScalar(.8); r.position.set(1.2, 0, -.35); g.add(r);
  },
  sundae(g, op) {
    const c = { "Frutos rojos": "#a10f38", "Piña colada": "#ffcf3a", Mango: "#ff9212", Fresa: "#e01f35", Kiwi: "#7fa826" }[op] || "#ff9212";
    M(torno([[0, .03], [.50, .03], [.585, .92], [0, .96]], 56), std("#fff", .35, { map: capas("#fff3dc", c, 3) }), 0, 0, 0, g); helado3(g, "#fff8ea", .86, .47, 1.28);
    M(sup(64, 10, (u, v) => { const a = u * TAU, bo = .34 + .13 * ruido(cos(a) * 2.4, sin(a) * 2.4, 3) + .10 * sin(a * 5); return [cos(a) * (.34 + v * bo * .72), 1.13 - v * .20 + .06 * sin(v * PI), -sin(a) * (.34 + v * bo * .72)]; }), lustre(c, .08, { clearcoat: 1, side: T.DoubleSide }), 0, 0, 0, g);
    for (let k = 0; k < 6; k++) { const a0 = k / 6 * TAU + .4, L = .42 + .3 * h3(k, 2, 5), y1 = 1.28; M(sup(14, 34, (u, v) => { const y = y1 - v * L, f = pow(max(0, (y0s(y))), 1 / .88), R = .47 * pow(1 - f, .82) + .235 * pow(1 - f, .62), w = (.075 * (1 - .45 * v) + .03 * paso(.75, .93, v)) * sqrt(max(0, 1 - pow(v, 14))), b = u * TAU, a = a0 + .3 * sin(v * 3 + k) + cos(b) * w / max(.12, R), rr = R + sin(b) * w * .55; return [cos(a) * rr, .86 + y - w * .2 * sin(b), -sin(a) * rr]; }), lustre(c, .08, { clearcoat: 1 }), 0, 0, 0, g); }
    M(sup(40, 10, (u, v) => { const a = u * TAU, r = v * (.17 + .05 * sin(a * 3 + 1)); return [cos(a) * r + .04 * (1 - v), 2.13 - .16 * v * v, -sin(a) * r]; }), lustre(c, .08, { clearcoat: 1, side: T.DoubleSide }), 0, 0, 0, g);
    if (/rojos|Fresa/.test(op)) fresas(g, op === "Fresa" ? "#d9182b" : "#7c0d33"); vaso(g, .53, .68, 1.02);
  },
  malteada(g, op) {
    const ch = op !== "Vainilla", base = ch ? "#a2694a" : "#fff0d0", sa = ch ? "#2a0e06" : "#b0520f"; M(torno([[0, .04], [.44, .04], [.62, 1.72], [0, 1.76]], 56), std("#fff", .4, { map: capas(base, sa, 6) }), 0, 0, 0, g); vaso(g, .475, .665, 1.86, 1);
    M(sup(48, 8, (u, v) => { const a = u * TAU, r = .62 * v; return [cos(a) * r, 1.82 + .10 * (1 - v * v) + .015 * sin(a * 3 + v * 6), -sin(a) * r]; }), lustre(sa, .1, { clearcoat: 1 }), 0, 0, 0, g);
    const mq = sup(18, 10, (u, v) => { const a = u * TAU, t = v < .2 ? v / .2 : v > .8 ? (1 - v) / .2 : 1, r = .105 * pow(t, .45); return [cos(a) * r, (v - .5) * .17 + (v < .2 ? .02 * (1 - t) : v > .8 ? -.02 * (1 - t) : 0), -sin(a) * r]; });
    g.add(monton(mq, std("#fff", .75), 30, (o, r, i) => { const c = i < 17 ? 0 : i < 26 ? 1 : 2, n = [17, 9, 4][c], k = i - [0, 17, 26][c], a = k / n * TAU * (c ? 1 : 2.02) + r() * .3, d = c ? (c === 1 ? .28 : .1) : (k % 2 ? .46 : .26); o.position.set(cos(a) * d, 1.95 + c * .135 + r() * .03, sin(a) * d); o.rotation.set(r() * 3, r() * 3, r() * 3); o.scale.setScalar(.9 + r() * .3); return ["#ffffff", "#ffc9d2", "#fff3cf", "#ffffff"][i % 4]; }));
    const pj = M(new T.CylinderGeometry(.05, .05, 1.7, 14, 1, true), std("#fff", .35, { side: T.DoubleSide, map: lienzo(64, 256, (x) => { x.fillStyle = "#fff"; x.fillRect(0, 0, 64, 256); x.fillStyle = "#d3161f"; for (let i = -2; i < 9; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(64, i * 32 + 32); x.lineTo(64, i * 32 + 48); x.lineTo(0, i * 32 + 16); x.fill(); } }) }), .32, 2.3, -.12, g); pj.rotation.z = -.2;
  },
  helado() {}
};
/* vaso transparente: lo de adentro se dibuja como capas de crema y salsa */
function capas(b, s, sem) { return lienzo(512, 256, (x, w, h) => { x.fillStyle = b; x.fillRect(0, 0, w, h); x.filter = "blur(.8px)"; for (let k = 0; k < 4; k++) { const y0 = h * (.12 + k * .25); x.fillStyle = s; x.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, n = ruido(cos(a) * 1.6 + sem, sin(a) * 1.6 + k * 4, sem); x.lineTo(i / 64 * w, y0 + n * 30); } for (let i = 64; i >= 0; i--) { const a = i / 64 * TAU, n = ruido(cos(a) * 1.6 + sem, sin(a) * 1.6 + k * 4, sem), g = max(0, .35 + ruido(cos(a) * 2.6, sin(a) * 2.6 + k * 7, sem + 3)); x.lineTo(i / 64 * w, y0 + n * 30 + 4 + g * 46); } x.fill(); } }); }
function helado3(g, c, y0, r0, h) { const vu = 3.6; return M(sup(26, 300, (u, v) => { const a = v * vu * TAU, s = pow(1 - v, .82), rc = r0 * s, gr = .255 * pow(1 - v, .62) + .012, b = u * TAU, e = 1 + .13 * cos(b * 6 + a * .8), y = y0 + h * pow(v, .88), pr = cos(b) * gr * e, pu = sin(b) * gr * e * .92, ent = v < .02 ? v / .02 : 1; return [cos(a) * (rc + pr * ent) + .10 * pow(v, 6), y + pu * ent, -sin(a) * (rc + pr * ent)]; }), std(c, .38, { emissive: c, emissiveIntensity: .07 }), 0, 0, 0, g); }
function fresas(g, c) { g.add(monton(sup(14, 12, (u, v) => { const a = u * TAU, b = v * PI, k = 1 + .07 * ruido(cos(a) * 4, b * 4, sin(a) * 4); return [cos(a) * sin(b) * .095 * k, cos(b) * .10 * k, -sin(a) * sin(b) * .095 * k]; }), lustre(c, .15, { clearcoat: 1 }), 9, (o, r, i) => { const a = i / 9 * TAU; o.position.set(cos(a) * .53, 1.07 + r() * .04, sin(a) * .53); o.rotation.set(r() * 3, r() * 3, 0); o.scale.setScalar(.75 + r() * .4); })); }
function vaso(g, a, b, h, lisas) { const p = [[0, 0], [a, 0]]; for (let i = 1; i <= 12; i++) { const q = i / 12; p.push([a + (b - a) * q + (lisas && i > 9 && i < 12 ? .012 * (i % 2 ? 1 : -1) : 0), h * q]); } p.push([b + .045, h + .005], [b + .055, h + .03], [b + .02, h + .045]); const m = M(torno(p, 56), new T.MeshPhysicalMaterial({ color: "#fff", transparent: true, opacity: .16, roughness: .04, clearcoat: 1, clearcoatRoughness: .04, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.6 }), 0, 0, 0, g); m.castShadow = false; m.renderOrder = 3; }

/* ---------- Coca-Cola de 1.5 L, sabor original ---------- */
const BOT = [[.196, .02], [.262, .035], [.318, .16], [.345, .3], [.348, .42], [.335, .55], [.314, .68], [.306, .78], [.318, .9], [.331, .98], [.327, 1.03], [.327, 1.62], [.333, 1.66], [.326, 1.74], [.292, 1.86], [.242, 1.98], [.186, 2.1], [.142, 2.2], [.113, 2.28], [.103, 2.36], [.103, 2.44]].map((q) => new T.Vector2(q[0], q[1]));
let TC;
export function refresco() {
  const g = new T.Group(), cv = new T.SplineCurve(BOT), LL = 2.185, R = (y) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (cv.getPoint(m).y < y) a = m; else b = m; } return cv.getPoint(a).x; };
  const pie = (a, y, r) => { const f = pow(abs(cos(a * 2.5)), .7), k = 1 - paso(.02, .34, y); return [r * (1 - .30 * k * (1 - f)), y + k * .10 * (1 - f)]; };
  const cuerpo = (e, y1, tapa) => sup(50, 56, (u, v) => { const a = u * TAU; if (v < .06) { const [r, y] = pie(a, .02, .196 - e), q = v / .06; return [cos(a) * r * q, y + .09 * (1 - q * q), -sin(a) * r * q]; } if (tapa && v > .97) { const r = (R(y1) - e) * (1 - v) / .03; return [cos(a) * r, y1, -sin(a) * r]; } const y0 = .02 + (y1 - .02) * lim((v - .06) / (tapa ? .91 : .94)), [r, y] = pie(a, y0, R(y0) - e); return [cos(a) * r, y, -sin(a) * r]; });
  const liq = new T.MeshPhysicalMaterial({ color: "#120302", roughness: .12, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .8 });
  liq.onBeforeCompile = (s) => { s.vertexShader = "varying float vY;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvY=position.y;"); s.fragmentShader = "varying float vY;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", `float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));
    float h1=smoothstep(1.62,1.95,vY),b1=smoothstep(.25,.55,vY)*(1.-smoothstep(.85,1.05,vY)),p1=1.-smoothstep(.05,.36,vY);
    totalEmissiveRadiance+=vec3(.085,.004,.001)*pow(nv,2.6)*(h1*1.3+b1*.7+p1*.8)+vec3(.30,.05,.005)*(pow(nv,12.)*(h1*.30+b1*.26)+.16*h1*smoothstep(2.02,2.18,vY));`); }; liq.customProgramCacheKey = () => "cola";
  M(cuerpo(.012, LL, true), liq, 0, 0, 0, g);
  const pet = M(cuerpo(0, 2.44), new T.MeshPhysicalMaterial({ color: "#e8f1f2", transparent: true, opacity: .13, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.2, depthWrite: false }), 0, 0, 0, g); pet.castShadow = false; pet.renderOrder = 3;
  if (!TC) { let pinta; TC = lienzo(1600, 464, (x, w, h) => { pinta = (logo) => { x.fillStyle = "#e4001b"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; x.textAlign = "center"; for (const c of [.25, .75]) { x.font = "700 32px Barlow"; x.letterSpacing = "3px"; x.fillText("SABOR ORIGINAL", w * c, 74); x.letterSpacing = "0px"; if (logo) x.drawImage(logo, w * c - 272, 142, 544, 171); x.font = "700 34px Barlow"; x.fillText("1.5 L", w * c + 205, 414); } }; pinta(); }); const i = new Image(); pide.push(new Promise((ok) => { i.onload = () => { pinta(i); TC.needsUpdate = true; ok(); }; i.onerror = ok; })); i.src = new URL("./tex/coca-cola.svg", import.meta.url).href; }
  M(sup(64, 4, (u, v) => { const a = u * TAU - PI, y = 1.02 + v * .61, r = .3335 + .0015 * sin(v * PI); return [cos(a) * r, y, -sin(a) * r, u, v]; }), lustre("#fff", .3, { map: TC, clearcoat: .5 }), 0, 0, 0, g);
  const tapa = lustre("#d90a1c", .32, { clearcoat: .4 }); M(sup(120, 8, (u, v) => { const a = u * TAU, r = v < .7 ? .122 + .0035 * (cos(a * 40) > 0 ? 1 : -1) : .122 * sqrt(max(0, 1 - pow((v - .7) / .3, 2.6))), y = v < .7 ? 2.40 + v / .7 * .135 : 2.535 + .02 * sin((v - .7) / .3 * PI / 2); return [cos(a) * r, y, -sin(a) * r]; }), tapa, 0, 0, 0, g); M(torno([[.108, 2.36], [.124, 2.362], [.124, 2.388], [.11, 2.39]]), tapa, 0, 0, 0, g); M(torno([[.1, 2.335], [.136, 2.337], [.136, 2.350], [.1, 2.352]]), std("#eef4f4", .2), 0, 0, 0, g);
  const go = monton(new T.SphereGeometry(1, 8, 6), new T.MeshPhysicalMaterial({ color: "#fff", transparent: true, opacity: .34, roughness: .02, clearcoat: 1, envMapIntensity: 2.6, depthWrite: false }), 260, (o, r) => { let y = .35 + r() * 1.75; const a = r() * TAU, q = (y > .99 && y < 1.66 ? .336 : R(y)) + .001, s = .004 + pow(r(), 4) * .013; o.position.set(cos(a) * q, y, -sin(a) * q); o.rotation.y = a; o.scale.set(s * .55, s * (1.1 + r() * .5), s); }, 8); go.castShadow = false; go.renderOrder = 4; g.add(go);
  return g;
}

export function antojo(id, op) { const g = new T.Group(); orden[id] && orden[id](g, op); return g; }
export function heladoMini() { const g = new T.Group(), c = cono(); c.position.set(0, 1.2, 0); g.add(c); helado3(g, "#fff3dc", 1.62, .72, 1.75); return g; }
export function libera(g) { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); g.removeFromParent(); }
export function cono() {
  const g = new T.Group(), t = lienzo(256, 256, (x) => { x.fillStyle = "#dc9a45"; x.fillRect(0, 0, 256, 256); x.lineWidth = 10; for (const [c, d] of [["#f0bd70", -3], ["#a7621f", 3]]) { x.strokeStyle = c; for (let i = -256; i < 512; i += 43) { x.beginPath(); x.moveTo(i + d, 0); x.lineTo(i + 256 + d, 256); x.moveTo(i + 256 + d, 0); x.lineTo(i + d, 256); x.stroke(); } } });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  M(sup(64, 26, (u, v) => { const a = u * TAU, r = .58 + .46 * v + .012 * cos(a * 24) * (v > .8 ? 0 : 1) + (v > .82 ? .035 : 0); return [cos(a) * r, -1.2 + 1.55 * v, -sin(a) * r, u * 4, v * 1.3]; }), std("#fff", .72, { map: t, side: T.DoubleSide, bumpMap: t, bumpScale: 2 }), 0, 0, 0, g); M(new T.TorusGeometry(1.07, .05, 10, 56), std("#d08a34", .7), 0, .34, 0, g).rotation.x = PI / 2; M(new T.CylinderGeometry(1.0, 1.0, .2, 40), std("#fff3dc", .5), 0, .26, 0, g);
  g.position.set(0, Y.D + .15, -1.9); return g;
}
