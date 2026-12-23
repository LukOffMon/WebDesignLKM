/* La pizza: una sola, se reutiliza en todas las escenas. Masa, queso, rebanada que se jala, ingredientes y hebras. */
import * as T from "./vendor/three.min.js";

export const R = 2, SEC = Math.PI / 4;          // la rebanada que se jala va de 0 a 45 grados
const V = (x, y, z) => new T.Vector3(x, y, z);
export const azar = (s) => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const onda = (x, z) => Math.sin(x * 3.1 + z * 1.7) * .5 + Math.sin(x * 5.3 - z * 4.1 + 1.3) * .3 + Math.sin(z * 8.7 + x * 2.2) * .2;
export const RUIDO = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ruido(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;

/* ---------- masa ---------- */
const PERFIL = (() => {
  const p = [];
  for (let i = 0; i <= 26; i++) p.push([R * .86 * Math.pow(i / 26, .9), .11, 0]);
  for (let i = 1; i <= 16; i++) { const a = Math.PI - i / 16 * (Math.PI + .75); p.push([R * .93 + Math.cos(a) * R * .07, .10 + Math.sin(a) * .155, Math.max(0, Math.sin(Math.min(1, i / 10) * Math.PI / 2))]); }
  p.push([R * .95, 0, .2]);
  return p;
})();
function punto(i, a) {
  const [r, y, c] = PERFIL[i], cx = Math.cos(a), sz = -Math.sin(a), n = onda(cx * 2, sz * 2) + .6 * Math.sin(a * 23) * .3;
  const rr = r * (1 + c * n * .018);
  return [cx * rr, y + (c ? c * n * .028 : .014 * onda(cx * r * 1.7, sz * r * 1.7)), sz * rr, c];
}
function cuna(a0, a1, na) {
  const top = { p: [], uv: [], c: [], i: [] }, np = PERFIL.length;
  for (let j = 0; j <= na; j++) for (let i = 0; i < np; i++) {
    const q = punto(i, a0 + (a1 - a0) * j / na);
    top.p.push(q[0], q[1], q[2]); top.c.push(q[3]);
    const s = (i - 26) / 16, k = i <= 26 ? 1 : R * (s < .62 ? .86 + .13 * s / .62 : .99 - .11 * (s - .62) / .38) / Math.hypot(q[0], q[2]);
    top.uv.push(.5 + q[0] * k / (2 * R), .5 - q[2] * k / (2 * R));
  }
  for (let j = 0; j < na; j++) for (let i = 0; i < np - 1; i++) { const a = j * np + i, b = a + np; top.i.push(a, a + 1, b, b, a + 1, b + 1); }
  const gt = new T.BufferGeometry();
  gt.setAttribute("position", new T.Float32BufferAttribute(top.p, 3));
  gt.setAttribute("uv", new T.Float32BufferAttribute(top.uv, 2));
  gt.setAttribute("aC", new T.Float32BufferAttribute(top.c, 1));
  gt.setIndex(top.i); gt.computeVertexNormals();
  // caras del corte
  const cp = [], cu = [], ci = [], cc = [];
  [a0, a1].forEach((a) => {
    const b0 = cp.length / 3;
    for (let i = 0; i < np; i++) { const q = punto(i, a), r = Math.hypot(q[0], q[2]); cp.push(q[0], q[1], q[2], q[0], 0, q[2]); cu.push(r / R, 1, r / R, 0); cc.push(q[3], 0); }
    for (let i = 0; i < np - 1; i++) { const k = b0 + i * 2; ci.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
  });
  const gc = new T.BufferGeometry();
  gc.setAttribute("position", new T.Float32BufferAttribute(cp, 3)); gc.setAttribute("uv", new T.Float32BufferAttribute(cu, 2)); gc.setAttribute("aC", new T.Float32BufferAttribute(cc, 1));
  gc.setIndex(ci); gc.computeVertexNormals();
  const gb = new T.CircleGeometry(R * .95, na, a0, a1 - a0); gb.rotateX(-Math.PI / 2);
  return [gt, gc, gb];
}

/* ---------- ingredientes ---------- */
function deforma(g, k, f, sem = 0) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * f + sem) * Math.sin(y * f * 1.3 + 2 + sem) + Math.sin(z * f * 1.1 + sem * 2) * .8;
    p.setXYZ(i, x * (1 + k * n), y * (1 + k * n), z * (1 + k * n));
  }
  g.computeVertexNormals(); return g;
}
function pinta(g, fn) {
  const p = g.attributes.position, c = [], k = new T.Color();
  for (let i = 0; i < p.count; i++) { k.set(fn(p.getX(i), p.getY(i), p.getZ(i))); c.push(k.r, k.g, k.b); }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); return g;
}
const trozo = (r, k = .22, sem = 0) => deforma(new T.IcosahedronGeometry(r, 2), k, 5 / r * .35, sem);
function hoja(w, h, amp, f) { const g = new T.PlaneGeometry(w, h, 10, 6); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, amp * Math.sin(p.getX(i) * f) + amp * .5 * Math.sin(p.getZ(i) * f * .8 + 1)); g.computeVertexNormals(); return g; }
function pepperoniGeo() {
  const g = new T.LatheGeometry([[0, .022], [.07, .02], [.13, .024], [.18, .042], [.205, .066], [.215, .062], [.212, .03], [.19, 0]].map((q) => new T.Vector2(q[0], q[1])), 22);
  const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / .44, .5 + p.getZ(i) / .44); return g;
}
function hongoGeo() {
  const s = new T.Shape(); s.moveTo(-.035, -.12); s.lineTo(.035, -.12); s.quadraticCurveTo(.03, -.03, .05, -.01); s.quadraticCurveTo(.16, -.05, .16, .02); s.quadraticCurveTo(.13, .13, 0, .135); s.quadraticCurveTo(-.13, .13, -.16, .02); s.quadraticCurveTo(-.16, -.05, -.05, -.01); s.quadraticCurveTo(-.03, -.03, -.035, -.12);
  const g = new T.ExtrudeGeometry(s, { depth: .02, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 8 }); g.rotateX(-Math.PI / 2);
  return pinta(g, (x, y, z) => (z < -.075 || Math.abs(x) > .125) ? "#b08a5c" : (z > -.03 && z < .02 && Math.abs(x) > .04 ? "#a98a62" : "#f6e8c8"));
}
function pinaGeo() { const s = new T.Shape(); s.absarc(0, 0, .2, .2, 1.15, false); s.absarc(0, 0, .085, 1.15, .2, true); const g = new T.ExtrudeGeometry(s, { depth: .05, bevelSize: .014, bevelThickness: .014, bevelSegments: 2, curveSegments: 8 }); g.center(); g.rotateX(-Math.PI / 2); return pinta(g, (x, y, z) => (Math.sin(Math.atan2(z, x) * 40) > .4 ? "#e9ab1e" : "#ffd84a")); }
const echado = (g) => { g.rotateX(-Math.PI / 2); return g; };
const ING = {   // geo, color(es), rugosidad, cuántos, tamaño, capa (altura), radio de separación
  pepperoni: { g: pepperoniGeo, map: "pep", c: ["#ffffff", "#f3d9cf"], ru: .32, n: 30, s: 1.06, y: .016, cc: .6 },
  jamon: { vc: 1, g: () => { const g = hoja(.32, .28, .02, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 - .9 * Math.pow(Math.abs(x) * Math.abs(z) / .0224, 2) * .28; p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return pinta(g, (x, y, z) => Math.max(Math.abs(x) / .16, Math.abs(z) / .14) > .8 ? "#fff0e8" : Math.sin(x * 60) * Math.sin(z * 47 + 1) > .3 ? "#ffd9d2" : "#ffffff"); }, c: ["#ee9a93", "#e78680", "#f4b1a6"], ru: .4, n: 30, s: 1.2, y: .0 },
  pina: { g: pinaGeo, vc: 1, c: ["#ffffff", "#ffe9b8"], ru: .28, n: 26, s: 1.5, y: .04 },
  jalapeno: { g: () => pinta(echado(new T.TorusGeometry(.075, .03, 8, 18)), (x, y, z) => Math.hypot(x, z) < .072 ? "#c9d67a" : "#4e7d1c"), vc: 1, c: ["#ffffff", "#dfe8c0"], ru: .3, n: 15, s: 1, y: .035 },
  champinon: { g: hongoGeo, vc: 1, c: ["#ffffff", "#ecd9c0"], ru: .55, n: 18, s: 1.05, y: .02 },
  cebolla: { g: () => pinta(echado(new T.TorusGeometry(.19, .016, 6, 20, 2.1)), (x, y, z) => Math.hypot(x, z) > .19 ? "#9c4a86" : "#f1dcea"), vc: 1, c: ["#ffffff", "#f8e8ff"], ru: .3, n: 20, s: 1, y: .035 },
  pimiento: { g: () => { const g = echado(new T.TorusGeometry(.17, .024, 6, 18, 1.9)); g.scale(1, 1.6, 1); return g; }, c: ["#3f8a22", "#c8231a", "#4f9a2a", "#d8361f"], ru: .25, n: 20, s: 1, y: .035 },
  aceituna: { g: () => echado(new T.TorusGeometry(.058, .032, 9, 18)), c: ["#17131a", "#241c26"], ru: .18, n: 20, s: 1, y: .035 },
  jitomate: { g: () => trozo(.1, .12), c: ["#d92a18", "#e64a24"], ru: .2, n: 30, s: 1.15, sy: .55, y: .03 },
  chorizo: { g: () => trozo(.07, .3), c: ["#8e2a12", "#a63a16", "#7a2410"], ru: .5, n: 70, s: 1, sy: .8, y: .02 },
  salchicha: { g: () => trozo(.085, .26, 2), c: ["#8a5232", "#9d6540", "#74432a"], ru: .55, n: 38, s: 1.15, sy: .8, y: .025 },
  tocino: { g: () => { const g = hoja(.42, .1, .028, 22); return pinta(g, (x, y, z) => Math.abs(z) < .02 ? "#f0c0a0" : "#9c2f1e"); }, vc: 1, c: ["#ffffff", "#f2d0c0"], ru: .35, n: 20, s: 1, y: .035 },
  pastor: { g: () => trozo(.11, .28, 1), c: ["#a8401a", "#c25a22", "#8a3014", "#d2702c"], ru: .42, n: 100, s: 1.3, sy: .42, y: .025 },
  chicharron: { g: () => trozo(.11, .34, 3), c: ["#c99a4a", "#dcb566", "#b98238", "#a8a03c"], ru: .5, n: 110, s: 1.3, sy: .5, y: .025 },
  boneless: { g: () => trozo(.15, .2, 4), c: ["#c8641e", "#d9762a", "#b85418"], ru: .4, n: 34, s: 1.05, sy: .7, y: .05 },
  extraqueso: { g: () => trozo(.13, .22, 5), c: ["#ffe6a0", "#ffdc84", "#fff0c0"], ru: .28, n: 44, s: 1, sy: .22, y: .0, cc: .4 },
  salsaverde: { g: () => trozo(.09, .2, 6), c: ["#7d9a2a", "#94ac38"], ru: .16, n: 34, s: 1, sy: .22, y: .02, cc: .6 },
  bufalo: { zig: 0, g: () => { const g = new T.CapsuleGeometry(.034, .24, 4, 8); g.rotateZ(Math.PI / 2); return g; }, c: ["#d2400e"], ru: .14, n: 88, s: 1, sy: .5, y: .15, cc: .8 },
  ranch: { zig: 1, g: () => { const g = new T.CapsuleGeometry(.034, .24, 4, 8); g.rotateZ(Math.PI / 2); return g; }, c: ["#fffaf0"], ru: .2, n: 88, s: 1, sy: .5, y: .16, cc: .6 }
};
const CAP = 200;

function acomoda(pizza, todas) {
  let h = 7; for (const ch of pizza.id) h = h * 31 + ch.charCodeAt(0) | 0;
  const rnd = azar(h), puestos = [];
  const pon = (tipo, a0, a1, frac) => {
    const d = ING[tipo], n = Math.round(d.n * frac);
    for (let k = 0; k < n; k++) {
      let x, z, giro = rnd() * 6.283, mejor = -1;
      if (d.zig !== undefined) {                                  // salsas en zigzag
        const f = (t) => { const w = (t * 2 - 1) * .86 + (d.zig ? .11 : 0), u = Math.asin(Math.sin(t * Math.PI * 5)) / 1.5708 + .04 * Math.sin(t * 60); return [u * Math.sqrt(Math.max(0, 1 - w * w)) * R * .8, w * R * .8]; };
        const t = (k + .5) / n, a = f(t), b = f(t + .003); x = a[0]; z = a[1]; giro = Math.atan2(-(b[1] - z), b[0] - x);
      } else for (let i = 0; i < 26; i++) {
        const a = a0 + (a1 - a0) * rnd(), r = R * .79 * Math.sqrt(rnd() * .985 + .015), px = Math.cos(a) * r, pz = -Math.sin(a) * r;
        const da = Math.min(Math.abs(Math.sin(a)), Math.abs(Math.sin(a - SEC))) * r;
        if (da < .13 && Math.cos(a - SEC / 2) > .3) continue;     // que ninguno quede partido por el corte
        let m = 9; for (const o of puestos) m = Math.min(m, Math.hypot(o.x - px, o.z - pz) * (o.tipo === tipo ? 1 : 1.35));
        if (m > mejor) { mejor = m; x = px; z = pz; }
      }
      if (x === undefined) continue;
      const a = (Math.atan2(-z, x) + 6.2832) % 6.2832, s = d.s * (d.zig !== undefined ? 1.15 : .84 + rnd() * .32);
      puestos.push({ tipo, x, z, y: .115 + d.y + (d.zig === undefined ? rnd() * .02 : 0), s, sy: (d.sy || 1) * s, giro, ix: (rnd() - .5) * .28, iz: (rnd() - .5) * .28, reb: a < SEC, c: d.c[Math.floor(rnd() * d.c.length)], az: rnd(), t: 0 });
    }
  };
  if (pizza.cuartos) pizza.cuartos.forEach((id, i) => todas.find((q) => q.id === id).capas.forEach((c) => pon(c, i * Math.PI / 2, (i + 1) * Math.PI / 2, .27)));
  else { const k = pizza.capas.length > 4 ? .78 : 1; pizza.capas.forEach((c) => pon(c, 0, 6.2832, k)); }
  return puestos;
}

/* ---------- queso ---------- */
export function matQueso(extra = {}) {
  return new T.MeshPhysicalMaterial(Object.assign({ color: "#ffdf8c", roughness: .24, clearcoat: .7, clearcoatRoughness: .18, emissive: "#d9973a", emissiveIntensity: .30 }, extra));
}
class Hebras {                                                      // las hebras entre la pizza y la rebanada
  constructor() {
    const rnd = azar(5); this.SEG = 26; this.RAD = 8; this.h = [];
    for (let e = 0; e < 2; e++) for (let k = 0; k < 9; k++) { const r = R * (.10 + .085 * k); this.h.push({ a: e ? SEC : 0, r, g: .06 + rnd() * .06, rompe: .24 + rnd() * .55, k: 0, m: V(0, 0, 0), v: V(0, 0, 0), cae: .25 + rnd() * .6, f: rnd() * 6 }); }
    this.h[3].rompe = 9; this.h[3].g = .115; this.principal = this.h[3];
    this.h[12].rompe = .93; this.h[12].g = .095;
    const n = this.h.length * (this.SEG + 1) * this.RAD, idx = [];
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
    this.h.forEach((_, s) => { const b = s * (this.SEG + 1) * this.RAD; for (let i = 0; i < this.SEG; i++) for (let j = 0; j < this.RAD; j++) { const a = b + i * this.RAD + j, c = b + i * this.RAD + (j + 1) % this.RAD; idx.push(a, c, a + this.RAD, c, c + this.RAD, a + this.RAD); } });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("normal", new T.BufferAttribute(this.nor, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(idx);
    this.mesh = new T.Mesh(g, matQueso({ side: T.DoubleSide })); this.mesh.frustumCulled = false;
    this.alRomper = null;
  }
  pon(pull, Ms, dt, t, orilla) {
    this.mesh.visible = pull > .015; if (!this.mesh.visible) { this.h.forEach((q) => { q.k = 0; q.m.set(0, 0, 0); }); return; }
    const A = V(), B = V(), P = V(), Q = V(), D = V(), N1 = V(), N2 = V(), up = V(.13, 1, .07);
    let w = 0;
    for (const q of this.h) {
      if (pull < .08) q.k = 0;
      if (pull > q.rompe) { if (q.k === 0 && this.alRomper) this.alRomper(q); q.k = Math.min(1, q.k + dt * 3.2 + .001); }
      else if (q.k && pull < q.rompe * .5) q.k = 0;
      const cx = Math.cos(q.a), cz = -Math.sin(q.a);
      A.set(cx * q.r, .095, cz * q.r); B.copy(A).applyMatrix4(Ms);
      const L = A.distanceTo(B);
      // resorte del punto medio: tensión, vibración y caída
      const fz = 90, am = 5.5; q.v.x += (-q.m.x * fz - q.v.x * am) * dt; q.v.y += (-q.m.y * fz - q.v.y * am) * dt; q.v.z += (-q.m.z * fz - q.v.z * am) * dt;
      q.m.addScaledVector(q.v, dt);
      q.m.clampLength(0, .10 + L * .12);
      const cae = q.cae * Math.min(1, L * .7) * (q === this.principal ? .75 : 1) + (q.k ? q.k * .3 : 0);
      const fino = q.g / (1 + L * (q === this.principal ? .85 : 2.1));
      for (let i = 0; i <= this.SEG; i++) {
        let u = i / this.SEG, izq = u < .5, uu = u;
        if (q.k) { const e = 1 - q.k * .97; uu = izq ? u * e : 1 - (1 - u) * e; }
        const eval_ = (o, s) => { const b = 4 * s * (1 - s); o.lerpVectors(A, B, s); o.y -= b * cae; o.x += b * q.m.x; o.y += b * q.m.y; o.z += b * q.m.z; if (q.k) o.y -= q.k * Math.min(s, 1 - s) * 1.4; return o; };
        eval_(P, uu); eval_(Q, Math.min(1, uu + .01)); D.copy(Q).sub(P); if (uu > .985) { eval_(Q, uu - .01); D.copy(P).sub(Q); }
        D.normalize(); N1.crossVectors(D, up).normalize(); N2.crossVectors(D, N1);
        const e = Math.min(u, 1 - u), raiz = Math.exp(-e * (9 + L * 5));
        let rad = fino * (1 + .22 * Math.sin(u * 17 + q.f + t * .3) + .12 * Math.sin(u * 41 + q.f)) + q.g * 1.15 * raiz * (1 - q.k * .55);
        if (q.k && (i === this.SEG / 2 || i === this.SEG / 2 - 1 || i === this.SEG / 2 + 1)) rad = 0;
        for (let j = 0; j < this.RAD; j++) {
          const a = j / this.RAD * 6.2832, c = Math.cos(a), s = Math.sin(a), nx = N1.x * c + N2.x * s, ny = N1.y * c + N2.y * s, nz = N1.z * c + N2.z * s;
          this.pos[w] = P.x + nx * rad; this.nor[w++] = nx; this.pos[w] = P.y + ny * rad; this.nor[w++] = ny; this.pos[w] = P.z + nz * rad; this.nor[w++] = nz;
        }
      }
    }
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
  empuja(x, y, z) { for (const q of this.h) { q.v.x += x * (.6 + q.cae); q.v.y += y * (.6 + q.cae); q.v.z += z * (.6 + q.cae); } }
}

/* ---------- la pizza completa ---------- */
export class Pizza {
  constructor(tex, PIZZAS, quieto) {
    this.todas = PIZZAS; this.quieto = quieto;
    this.g = new T.Group(); this.eje = new T.Group(); this.g.add(this.eje);
    this.eje.rotation.y = this.base = Math.PI * .40 - SEC / 2;
    this.u = { uMelt: { value: 1 }, uOrilla: { value: 0 }, uT: { value: 0 }, uHervor: { value: 0 } };
    const parche = (m, tapa) => { m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = "attribute float aC;varying float vC;varying vec3 vP;uniform float uOrilla,uT,uHervor;" + RUIDO + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vC=aC;vP=position;
        transformed.y+=aC*uOrilla*.10*step(.02,position.y);transformed.xz*=1.+aC*uOrilla*.022;
        transformed.y+=(1.-aC)*uHervor*.05*smoothstep(.55,.8,ruido(vec3(position.xz*4.5,uT*1.3)))*step(.05,position.y);`);
      s.fragmentShader = "varying float vC;varying vec3 vP;uniform float uMelt,uOrilla;" + RUIDO + s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
        ${tapa ? `float cr=1.-uMelt;float hi=smoothstep(.42,.6,ruido(vec3(vP.xz*vec2(26.,9.),1.)));
        vec3 crudo=mix(vec3(.62,.13,.035),vec3(.95,.80,.42),hi);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(crudo,vec3(.86,.70,.44),smoothstep(.1,.6,vC)),cr*.92);
        float gota=smoothstep(.60,.72,ruido(vec3(vP.xz*3.2,7.)))*smoothstep(.35,.8,vC)*uOrilla;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.72,.26),gota*.85);` : ""}`);
      if (tapa) s.fragmentShader = s.fragmentShader.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(.85,roughnessFactor,uMelt);");
    }; return m; };
    this.mTapa = parche(new T.MeshStandardMaterial({ map: tex.color, normalMap: tex.normal, roughnessMap: tex.rug, roughness: 1, normalScale: new T.Vector2(.9, .9) }), true);
    this.mCorte = parche(new T.MeshStandardMaterial({ map: tex.corte, roughness: .6, side: T.DoubleSide }), false);
    this.texCorte = tex.corte; this.texOrilla = tex.orilla;
    const mBase = new T.MeshStandardMaterial({ color: "#b9803c", roughness: .85, side: T.DoubleSide });
    this.reb = new T.Group();
    [[SEC, Math.PI * 2, 126, this.eje], [0, SEC, 20, this.reb]].forEach(([a, b, n, pa]) => cuna(a, b, n).forEach((g, i) => { const m = new T.Mesh(g, [this.mTapa, this.mCorte, mBase][i]); m.castShadow = i !== 1; m.receiveShadow = true; pa.add(m); }));
    this.eje.add(this.reb);
    this.hebras = new Hebras(); this.eje.add(this.hebras.mesh);
    this.im = {}; this.vivos = []; this.sale = []; this.pull = 0; this.sucio = true;
    this.grano = tex.grano; this.texPep = tex.pep;
  }
  malla(tipo) {
    if (this.im[tipo]) return this.im[tipo];
    const d = ING[tipo], o = { color: "#fff", roughness: d.ru, vertexColors: !!d.vc, side: T.DoubleSide };
    if (d.map) o.map = this.texPep;
    if (/chor|salch|pastor|chich|bone/.test(tipo)) { o.normalMap = this.grano; o.normalScale = new T.Vector2(1.2, 1.2); }
    const m = d.cc ? new T.MeshPhysicalMaterial(Object.assign(o, { clearcoat: d.cc, clearcoatRoughness: .25 })) : new T.MeshStandardMaterial(o);
    const im = new T.InstancedMesh(d.g(), m, CAP); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0;
    im.setColorAt(0, new T.Color("#fff")); this.eje.add(im); return this.im[tipo] = im;
  }
  elige(id, ya) {
    if (this.id === id) return; this.id = id;
    this.sale = ya || this.quieto ? [] : this.vivos.map((q) => Object.assign(q, { t: 0 }));
    this.vivos = acomoda(this.todas.find((p) => p.id === id), this.todas);
    this.vivos.forEach((q) => { q.t = ya || this.quieto ? 9 : -.12 - q.az * .55; }); this.sucio = true;
  }
  matrizRebanada(p) {
    const a = SEC / 2, dx = Math.cos(a), dz = -Math.sin(a), e = p * p * (3 - 2 * Math.min(1, p)), M = new T.Matrix4();
    const piv = V(dx * R, 0, dz * R), eje = V(-dz, 0, dx).normalize(), q = new T.Quaternion().setFromAxisAngle(eje, .95 * e).multiply(new T.Quaternion().setFromAxisAngle(V(dx, 0, dz), .16 * Math.sin(p * 2.4)));
    return M.makeTranslation(piv.x + dx * p * .55, piv.y + e * 2.35, piv.z + dz * p * .55).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-piv.x, -piv.y, -piv.z));
  }
  orilla(v) { this.mCorte.map = v ? this.texOrilla : this.texCorte; }
  tick(dt, t) {
    this.u.uT.value = t;
    const Ms = this.matrizRebanada(this.pull); this.Ms = Ms; this.reb.matrixAutoUpdate = false; this.reb.matrix.copy(Ms); this.reb.matrixWorldNeedsUpdate = true;
    const pasos = Math.max(1, Math.ceil(dt / .012)); for (let i = 0; i < pasos; i++) if (i === pasos - 1) this.hebras.pon(this.pull, Ms, dt / pasos, t); else for (const q of this.hebras.h) { const d = dt / pasos; q.v.addScaledVector(q.m, -90 * d).multiplyScalar(1 - 5.5 * d); q.m.addScaledVector(q.v, d); }
    const mueve = this.sale.length || this.vivos.some((q) => q.t < 1.1);
    if (!(mueve || this.sucio || this.pull !== this.pullAnt)) return;
    this.sucio = mueve; this.pullAnt = this.pull;
    for (const k in this.im) this.im[k].count = 0;
    const M = new T.Matrix4(), q4 = new T.Quaternion(), e = new T.Euler(), P = V(), S = V(), C = new T.Color();
    const pinta1 = (q, y, ex, giro, esc) => {
      const im = this.malla(q.tipo); if (im.count >= CAP) return;
      e.set(q.ix + giro * 2.1, q.giro + giro, q.iz + giro * 1.3); q4.setFromEuler(e);
      P.set(q.x * (1 + ex), q.y + y, q.z * (1 + ex)); S.set(q.s * esc, q.sy * esc, q.s * esc); M.compose(P, q4, S); if (q.reb) M.premultiply(Ms);
      im.setMatrixAt(im.count, M); im.setColorAt(im.count, C.set(q.c)); im.count++;
    };
    for (const q of this.vivos) {
      q.t += dt; if (q.t < 0) continue;
      const u = q.t / .42; let y = 0, g = 0;
      if (u < 1) { y = 4.2 * (1 - u * u); g = (1 - u) * 3 * (q.az - .5) * 2; }
      else if (q.t < 1.1) { const w = (q.t - .42) / .68; y = Math.abs(Math.sin(w * Math.PI * 2)) * .22 * Math.pow(1 - w, 2) * (.5 + q.az); g = Math.sin(w * 9) * .25 * (1 - w) * (q.az - .5); }
      pinta1(q, y, 0, g, 1);
    }
    this.sale = this.sale.filter((q) => { q.t += dt; const w = q.t - q.az * .12; if (w > .75) return false; const s = Math.max(0, w); pinta1(q, s * 5.5 - s * s * 3 + s * q.az * 2, s * 2.6, s * 7 * (q.az - .3), 1 - Math.pow(s / .75, 3)); return true; });
    for (const k in this.im) { const im = this.im[k]; im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  }
}
