// Las estaciones de comida. Cada una vive en un punto del local y tiene su propia forma de moverse.
import * as T from '../vendor/three.js';
import { C, mat, caja, calcomania, lienzo, azar, clamp, suave, mezcla, gotas, veta } from './base.js';

const V2 = (a) => a.map((p) => new T.Vector2(...p));
const torno = (perfil, m, seg = 40) => new T.Mesh(new T.LatheGeometry(V2(perfil), seg), m);
const sombra = (g) => { g.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const plast = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .2, roughness: .08, clearcoat: 1, depthWrite: false, side: T.DoubleSide });
const papel = mat(0xfaf6ee, { roughness: .85 });
// Papa frita: prisma curvo de cantos suaves con textura de foto (dominio público)
const mPapa = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .52, envMapIntensity: .9 });
new T.TextureLoader().load(new URL('../img/papa.webp', import.meta.url).href, (t) => { t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; mPapa.map = t; mPapa.needsUpdate = true; });
let _fritas; const FRITAS = () => _fritas ||= [.10, -.06, .16].map((cur, q) => {
  const g = new T.BoxGeometry(.078, .74, .07, 2, 9, 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .74, r = Math.hypot(p.getX(i) / .039, p.getZ(i) / .035), k = (r > 1.2 ? .84 : 1) * (1 - .22 * Math.pow(Math.abs(y * 2), 6)) * (1 + .10 * Math.sin(y * 13 + q * 2)); uv.setXY(i, y + .5, (Math.atan2(p.getZ(i), p.getX(i)) / 6.283 + .5) * 2); p.setXYZ(i, p.getX(i) * k + cur * (y * y * 4 - .5) * .5, p.getY(i), p.getZ(i) * k + Math.sin(y * 4 + q) * .012); }
  g.computeVertexNormals(); return g;
});
// Vapor: velos suaves que suben y se deshacen
let _humo; function vapor(n, ancho, alto, fuerza = .2) {
  _humo ||= lienzo(128, 256, (c) => { for (let i = 0; i < 46; i++) { const y = azar(20, 236), x = 64 + Math.sin(y * .035) * 20 + azar(-9, 9), r = azar(12, 30), q = c.createRadialGradient(x, y, 0, x, y, r), a = .13 * Math.sin(y / 256 * Math.PI); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 256); } });
  const g = new T.Group(), L = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map: _humo, transparent: true, opacity: 0, depthWrite: false, color: 0xfff1df })); m.renderOrder = 6; g.add(m); return { m, f: i / n, x: azar(-.5, .5) * ancho, z: azar(-.3, .3) }; });
  g.userData.paso = (t, giro, v = 1) => L.forEach((l) => { const u = (t * .13 + l.f) % 1; l.m.position.set(l.x + Math.sin(t * .6 + l.f * 9) * .12, u * alto * .9, l.z); l.m.scale.set(.7 + u * .8, 1, 1); l.m.rotation.y = -giro; l.m.material.opacity = Math.sin(u * Math.PI) * fuerza * v; });
  return g;
}
// Migajas de costra
const migajas = (n, w, d, y, r = .05) => { const im = new T.InstancedMesh(new T.SphereGeometry(r, 5, 4), mat(0xb8691e, { roughness: .8 }), n), o = new T.Object3D(), k = new T.Color(); for (let i = 0; i < n; i++) { o.position.set(azar(-w, w), y, azar(-d, d)); o.rotation.set(azar(0, 6), azar(0, 6), 0); o.scale.set(azar(.3, 1), azar(.2, .6), azar(.3, 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, k.setRGB(1, azar(.75, 1.2), azar(.6, 1.3))); } im.castShadow = true; return im; };
// Girar con el dedo o el ratón
const gira = { v: 0, x: 0, t: 0 };
export const empuja = (d) => { const a = performance.now(), dt = Math.min(.1, Math.max(.004, (a - gira.t) / 1000)); gira.x += d; gira.v = gira.v * .5 + d / dt * .5; gira.t = a; };
const sueltaGiro = (dt, on) => { if (on) { if (performance.now() - gira.t > 45) { gira.x += gira.v * dt; gira.v *= Math.exp(-dt * 4); } gira.x *= Math.exp(-dt * .35); } return gira.x; };

// ---------- Modelos GLB (se cargan por partes)
const cargador = new T.GLTFLoader(); cargador.setMeshoptDecoder(T.MeshoptDecoder);
const cache = {}, TINTE = { pierna: 0xf0dccb, muslo: 0xf0dccb, pechuga: 0xf0dccb, ala: 0xf0dccb, filete: 0xeed3bd, aderezo: 0xffc48a, pan_arriba: 0xe0b08c, pan_abajo: 0xf5d9bb, bisquet: 0xf6dcba }, BRILLO = { pan_arriba: [.34, .55], aderezo: [.16, .8], pure: [.34, .3] };
export function modelos(n) {
  return cache[n] ||= cargador.loadAsync(new URL('../modelos/' + n + '.glb', import.meta.url).href).then((g) => {
    const r = {}; g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const q = o.name.replace('_hi', ''); if (BRILLO[q]) { const v = o.material; o.material = new T.MeshPhysicalMaterial({ map: v.map, normalMap: v.normalMap, roughness: BRILLO[q][0], clearcoat: BRILLO[q][1], clearcoatRoughness: .22 }); } o.material.envMapIntensity = 1.1; if (TINTE[q]) o.material.color.set(TINTE[q]); if (q === 'verdura') { o.material.side = T.DoubleSide; o.material.emissive.set(0x3c4a12); } r[q] = o; } }); return r;
  });
}
const copia = (o) => { const g = new T.Group(), m = o.clone(); g.add(m); return g; };

// ---------- Objetos hechos por código
export function papas(fam = false) {
  const g = new T.Group(), w = fam ? .95 : .7, h = fam ? 1.0 : .8, d = fam ? .5 : .36, papelC = fam ? mat(C.rojo, { roughness: .55 }) : papel;
  const s = new T.Shape(); s.moveTo(-w * .42, 0); s.lineTo(w * .42, 0); s.lineTo(w * .5, h); s.quadraticCurveTo(0, h * .84, -w * .5, h); s.lineTo(-w * .42, 0);
  const b = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), papelC); b.position.z = -d / 2; g.add(b);
  const cal = calcomania(h * .6); cal.position.set(0, h * .45, d / 2 + .02); g.add(cal);
  const at = new T.Mesh(new T.BoxGeometry(w * .98, h * 1.12, .02), papelC); at.position.set(0, h * .56, -d / 2); g.add(at);
  const n = fam ? 54 : 34, o = new T.Object3D(), tono = new T.Color();
  FRITAS().forEach((geo, k) => { const im = new T.InstancedMesh(geo, mPapa, Math.ceil(n / 3));
    for (let i = 0; i < im.count; i++) { const x = azar(-.41, .41), z = azar(-.3, .3); o.position.set(x * w, h * .86 + azar(-.06, .26) - Math.abs(x) * .16 + z * -.12, z * d); o.rotation.set(azar(-.1, .1) + z * .4, azar(0, 6.3), -x * .9 + azar(-.1, .1)); o.scale.set(azar(.85, 1.2), azar(.8, 1.15), azar(.85, 1.2)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, tono.setRGB(1, azar(.74, .9), azar(.34, .6)).multiplyScalar(azar(.86, 1.06))); } im.castShadow = im.receiveShadow = true; g.add(im); });
  return sombra(g);
}
export function botella({ alto = 1.3, r = .2, liquido = 0x2a0d06, tapa = 0xd9151f, etiqueta = 0xd9151f, forma = 'refresco', op = 1 }) {
  const g = new T.Group(), P = forma === 'refresco'
    ? [[0, .01], [.8, 0], [1, .05], [1, .2], [.9, .32], [1, .44], [1, .62], [.82, .76], [.42, .88], [.36, .95]]
    : forma === 'agua' ? [[0, .01], [.85, 0], [1, .04], [.95, .12], [1, .16], [.95, .24], [1, .28], [1, .62], [.95, .72], [.5, .86], [.38, .95]]
      : [[0, .01], [.9, 0], [1, .05], [1, .62], [.92, .72], [.5, .84], [.46, .95]];
  const curva = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(p[0] * r, p[1] * alto, 0)), false, 'catmullrom', .25).getPoints(40).map((p) => [Math.max(0, p.x), p.y]);
  const liq = new T.MeshPhysicalMaterial({ color: liquido, roughness: .08, clearcoat: 1, clearcoatRoughness: .05, transparent: op < 1, opacity: op, normalMap: gotas(), normalScale: new T.Vector2(.55, .55), envMapIntensity: 1.5 }); g.add(torno(curva, liq, 56));
  const cap = new T.Mesh(new T.CylinderGeometry(r * .44, r * .44, alto * .07, 28), mat(tapa, { roughness: .4 })); cap.position.y = alto * .965; g.add(cap);
  const e = new T.Mesh(new T.CylinderGeometry(r * 1.025, r * 1.025, alto * .2, 36, 1, true), mat(etiqueta, { roughness: .45 })); e.position.y = alto * .53; g.add(e);
  const c = calcomania(alto * .17, r * 1.03); c.position.y = alto * .53; g.add(c);
  return sombra(g);
}
export function dip(color = 0xf2a81d) {
  const g = new T.Group(); g.add(torno([[0, 0], [.17, 0], [.23, .2], [.245, .2], [.245, .215], [.22, .215], [.2, .15]], mat(0x17171b, { roughness: .35, side: T.DoubleSide }), 32));
  const s = torno([[.215, .165], [.14, .175], [.06, .185], [0, .195]], new T.MeshPhysicalMaterial({ color, roughness: .18, clearcoat: .6 }), 32); g.add(s); return sombra(g);
}
function vasoTazon(contenido, k) { const g = new T.Group(); g.add(torno([[0, 0], [.38, 0], [.42, .04], [.54, .42], [.57, .42], [.57, .44], [.53, .44]], mat(0x17171b, { roughness: .35, side: T.DoubleSide }))); const c = copia(contenido); c.position.y = .42; g.add(c); const b = torno([[0, .43], [.2, .42], [.52, .38]], mat(0xf0e4c6, { roughness: .5, side: T.DoubleSide })); g.add(b); g.scale.setScalar(k); return sombra(g); }

// Movimiento con resorte
class Pieza {
  constructor(o, padre) { this.o = o; padre.add(o); this.v = 0; this.k = 0; this.obj = 0; this.esp = 0; this.pos = new T.Vector3(); this.rot = new T.Euler(); this.esc = 1; this.sal = 1.7; o.visible = false; }
  a(x, y, z, ry = 0, rx = 0, rz = 0, esc = 1) { this.pos.set(x, y, z); this.rot.set(rx, ry, rz); this.esc = esc; return this; }
  ver(si, espera = 0) { if (si !== !!this.obj || si) { this.obj = si ? 1 : 0; this.esp = espera; } }
  paso(dt) {
    if (this.esp > 0) { this.esp -= dt; return; }
    const a = (this.obj - this.k) * (this.obj ? 95 : 160) - this.v * (this.obj ? 12.5 : 26); this.v += a * dt; this.k += this.v * dt; if (!this.obj && this.k < .01) { this.k = 0; this.v = 0; }
    const k = this.k, o = this.o; o.visible = k > .01; if (!o.visible) return;
    o.position.set(this.pos.x, this.pos.y + (1 - Math.min(k, 1)) * this.sal - Math.max(0, k - 1) * .4, this.pos.z);
    o.rotation.set(this.rot.x + (1 - k) * .9, this.rot.y + (1 - k) * 2.2, this.rot.z + (1 - k) * .5); o.scale.setScalar(this.esc * clamp(k * 1.5, 0, 1 + Math.max(0, k - 1) * .5));
  }
}

// ---------- 1. Combos: la charola se arma con lo que incluye
export async function combos(raiz) {
  const g = new T.Group(); g.position.set(-1.75, 1.1, -5.2); g.scale.setScalar(.21); raiz.add(g);
  const [p, x] = await Promise.all([modelos('pollo'), modelos('extras')]);
  const cuadros = lienzo(512, 360, (c, w, h) => { c.fillStyle = '#fbf6ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9151f'; for (let i = 0; i < 26; i++) for (let j = 0; j < 18; j++) if ((i + j) % 2 && (i < 2 || i > 23 || j < 2 || j > 15)) c.fillRect(i * 20, j * 20, 20, 20); for (let i = 0; i < 26; i++) { const x = azar(90, 300), y = azar(90, 290), r = azar(8, 38), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(196,140,60,.20)'); q.addColorStop(.8, 'rgba(196,140,60,.10)'); q.addColorStop(1, 'rgba(196,140,60,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } });
  const ch = new T.Shape(); const W = 2.45, D = 1.72, R = .3; ch.moveTo(-W + R, -D); ch.lineTo(W - R, -D); ch.quadraticCurveTo(W, -D, W, -D + R); ch.lineTo(W, D - R); ch.quadraticCurveTo(W, D, W - R, D); ch.lineTo(-W + R, D); ch.quadraticCurveTo(-W, D, -W, D - R); ch.lineTo(-W, -D + R); ch.quadraticCurveTo(-W, -D, -W + R, -D);
  const ca = new T.Mesh(new T.ExtrudeGeometry(ch, { depth: .05, bevelEnabled: true, bevelSize: .06, bevelThickness: .05, bevelSegments: 3 }), mat(0x1a1a1f, { roughness: .4 })); ca.rotation.x = -Math.PI / 2; ca.position.y = .05; g.add(ca);
  const pa = new T.Mesh(new T.PlaneGeometry(4.5, 3.1), new T.MeshStandardMaterial({ map: cuadros, roughness: .9 })); pa.rotation.x = -Math.PI / 2; pa.position.y = .17; g.add(pa); sombra(g); const mg = migajas(46, 1.9, 1.2, .185); g.add(mg); const vp = vapor(4, 1.5, 2.3, .34); vp.position.set(-.9, .7, .1); g.add(vp);
  const tipos = ['pierna', 'muslo', 'ala', 'pechuga'], pollo = Array.from({ length: 12 }, (_, i) => new Pieza(copia(p[tipos[i % 4]]), g));
  const E = { papaI: [papas()], papaF: [papas(true)], bisquet: [0, 1, 2, 3].map(() => sombra(copia(x.bisquet))), chico: [botella({ alto: 1.35, r: .21 })], grande: [botella({ alto: 2.05, r: .31 })], dip: [dip(), dip(0xfaf0dc), dip(0x5b1d0d)], pureM: [vasoTazon(x.pure, .72)], pureG: [vasoTazon(x.pure, .95)], ensG: [vasoTazon(x.macarron, .95)] };
  for (const k in E) E[k] = E[k].map((o) => new Pieza(o, g));
  // montones: [x, y, z, giroY, giroX, giroZ]
  const Y = .47, M = {
    1: [[0, .56, .1, -.5, .1, .12]],
    2: [[-.95, Y, .25, -.5, 0, .1], [-.05, Y, .5, .7, 0, 0]],
    3: [[-1.15, Y, .1, -.5, 0, .1], [-.2, Y, .55, .6, 0, 0], [-.6, 1.0, .1, 1.5, .1, 0]],
    4: [[-1.3, Y, -.05, -.5, 0, .1], [-.95, Y, .8, .4, 0, 0], [-.15, Y, .25, 1.2, 0, 0], [-.8, 1.0, .3, -.2, .1, .1]],
    8: [[-1.75, Y, -.35, -.4, 0, .1], [-1.7, Y, .55, .5, 0, 0], [-.85, Y, 1.0, 1.4, 0, 0], [-.8, Y, .1, -.6, 0, 0], [-.05, Y, .65, .3, 0, 0], [-1.35, 1.02, .1, .9, .1, 0], [-.6, 1.02, .5, 2.2, 0, .1], [-1.0, 1.5, .3, -.4, .1, .12]],
    12: [[-1.8, Y, -.45, -.4, 0, .1], [-1.85, Y, .45, .5, 0, 0], [-1.3, Y, 1.1, 1.4, 0, 0], [-.95, Y, .1, -.6, 0, 0], [-.4, Y, .95, .3, 0, 0], [-.1, Y, .1, 2.2, 0, 0], [-1.5, 1.02, -.05, .9, .1, 0], [-1.25, 1.02, .65, 2.4, 0, .1], [-.55, 1.02, .5, -.3, 0, 0], [-.65, 1.0, -.2, 1.3, .1, 0], [-1.15, 1.5, .25, .4, .1, 0], [-.75, 1.52, .3, 2.8, 0, .15]]
  };
  const L = { papaI: [[.75, .17, -.75, -.15]], papaF: [[.35, .17, -1.1, .1]], chico: [[1.6, .17, -.8, .1]], grande: [[1.5, .17, -1.15, -.15]], bisquet: [[1.2, .17, .3, 0], [2.0, .17, .1, 1], [1.6, .57, .2, 2], [2.05, .17, -.65, .5]], dip: [[.75, .17, 1.15], [1.35, .17, 1.2], [1.95, .17, 1.05]], pureM: [[2.0, .17, 1.02]], pureG: [[.85, .17, .78]], ensG: [[1.88, .17, .78]] };
  // los combos grandes llevan los tazones al frente para que todo se vea
  const LG = { bisquet: [[.8, .17, -.22, 0], [1.75, .17, -.28, 1], [.82, .58, -.2, 2], [1.77, .58, -.25, .5]], dip: [[1.38, .17, 1.45], [.28, .17, 1.45], [2.25, .17, 1.45]] };
  let actual = 0;
  const poner = (it) => {
    if (!it || it.pz === actual) return; const antes = actual; actual = it.pz; let e = antes ? .18 : 0;
    pollo.forEach((q, i) => { const m = M[it.pz][i]; if (m) { q.k = Math.min(q.k, .0); q.v = 0; q.a(m[0], m[1], m[2], m[3], m[4] || 0, m[5] || 0, it.pz === 1 ? 1.75 : 1); q.pos.y += it.pz === 1 ? .15 : 0; q.ver(true, e); e += .055; } else q.ver(false); });
    for (const k in E) E[k].forEach((q, i) => { const n = (it.pon || {})[k] || 0; if (i < n) { q.k = 0; q.v = 0; q.a(...((it.pz > 4 && LG[k]) || L[k])[i]); q.ver(true, e); e += .07; } else q.ver(false); });
  };
  return { g, poner, get actual() { return actual; }, paso(dt, t, p) { g.rotation.y = -.12 + Math.sin(t * .35) * .1 + (p - .5) * .35 + sueltaGiro(dt, p > 0); vp.userData.paso(t, g.rotation.y, actual ? 1 : 0); pollo.forEach((q) => q.paso(dt)); for (const k in E) E[k].forEach((q) => q.paso(dt)); } };
}

// ---------- 2. Hamburguesa: se separa en capas con el scroll
export async function burger(raiz) {
  const g = new T.Group(); g.position.set(.25, 1.1, -5.2); g.scale.setScalar(.2); raiz.add(g);
  const m = await modelos('burger');
  const tabla = new T.Mesh(new T.CylinderGeometry(1.55, 1.5, .1, 80), [mat(0x6b3d18, { roughness: .55 }), new T.MeshStandardMaterial({ map: veta(), roughness: .48 }), mat(0x4a2a10)]); tabla.position.y = .05; g.add(tabla);
  const pap = new T.Mesh(new T.CylinderGeometry(1.32, 1.32, .012, 72), papel); pap.position.y = .107; g.add(pap); sombra(g);
  // [malla, y cerrada, y abierta, escala, giro]
  const capas = [[m.pan_abajo, .115, .115, 1.0, 0], [m.filete, .60, 1.05, 1.06, .5], [m.aderezo, .79, 1.44, 1.06, 1.1], [m.verdura, .80, 2.2, 1.0, -.6], [m.pan_arriba, .93, 2.95, 1.02, .35]].map(([o, a, b, s, r]) => { const q = copia(o); q.scale.setScalar(s); g.add(q); return { q, a, b, r }; });
  const vb = vapor(3, 1.4, 2, .2); vb.position.y = 1.1; g.add(vb);
  const anclas = [0, 1, 2, 3, 4].map((i) => new T.Vector3(1.05, [.15, 0, 0, .1, .35][i], 0));
  let ab = 0;
  return {
    g, get apertura() { return ab; }, poner() { },
    ancla(i, v) { const c = capas[i]; v.copy(anclas[i]); v.y += c.q.position.y; v.applyAxisAngle(EJE, -g.rotation.y); return g.localToWorld(v); },
    paso(dt, t, p) { const o = suave((p - .14) / .3) * (1 - suave((p - .8) / .18)); ab += (o - ab) * Math.min(1, dt * 7); g.rotation.y = t * .16 + sueltaGiro(dt, p > 0); vb.userData.paso(t, g.rotation.y, 1 - ab); capas[2].q.scale.y = mezcla(1.0, .5, ab); capas.forEach((c, i) => { c.q.position.y = mezcla(c.a, c.b, ab) + Math.sin(t * 1.3 + i) * .03 * ab; c.q.rotation.y = c.r * ab; }); }
  };
}
const EJE = new T.Vector3(0, 1, 0);

// ---------- 3. Snacks: saltan en el plato y cambian de salsa
export async function snacks(raiz) {
  const g = new T.Group(); g.position.set(2.15, 1.1, -5.2); g.scale.setScalar(.25); raiz.add(g);
  const m = await modelos('snacks');
  const plato = torno([[0, .03], [1.15, .03], [1.42, .22], [1.5, .22], [1.5, .19], [1.2, 0], [0, 0]], mat(0x1a1a1f, { roughness: .35, side: T.DoubleSide }), 56); g.add(plato); const pp = papas(); pp.position.set(.72, .04, -.72); pp.rotation.y = -.25; pp.scale.setScalar(1.2); g.add(pp); sombra(g); const vs = vapor(3, 1.4, 2, .26); vs.position.set(-.1, .6, 0); g.add(vs); const charco = new T.Mesh(new T.CircleGeometry(.92, 48), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .12, clearcoat: 1 })); charco.rotation.x = -Math.PI / 2; charco.position.set(-.12, .036, .1); charco.scale.y = .86; g.add(charco);
  const HOT = new T.Color(0xf0480f), BBQ = new T.Color(0x8c3414), color = HOT.clone(); let meta = HOT, salto = 0, tipo = 'boneless', prox = null;
  for (const k in m) { const v = m[k].material; m[k].material = new T.MeshPhysicalMaterial({ map: v.map, normalMap: v.normalMap, normalScale: new T.Vector2(.8, .8), roughness: .3, clearcoat: .75, clearcoatRoughness: .16, envMapIntensity: 1.25 }); m[k].material.color = color; } const cc = charco.material.color;
  const pos = [[-.75, .2, .1], [-.3, .2, .62], [.3, .2, .75], [-.15, .2, 0], [.45, .2, .2], [-.62, .2, -.5], [-.5, .5, .25], [.12, .5, .4], [-.1, .5, -.15], [-.18, .78, .2]];
  const hacer = (a, b, s) => pos.map((p, i) => { const o = copia(m[i % 2 ? b : a]); g.add(o); return { o, p, s, r: [azar(-.4, .4), azar(0, 6.3), azar(-.3, .3)], f: azar(.75, 1.25), e: azar(0, .18) }; });
  const S = { boneless: hacer('boneless1', 'boneless2', 1.22), alitas: hacer('alita1', 'alita2', 1.3) };
  return {
    g, poner(t, salsa) { const mt = salsa === 'BBQ' ? BBQ : HOT; if (t === tipo && mt === meta && salto > 0) return; if (t !== tipo) prox = t; meta = mt; salto = .0001; },
    paso(dt, t, p) {
      if (salto > 0) { salto += dt / .95; if (salto > .45 && prox) { tipo = prox; prox = null; } if (salto > 1.35) salto = 0; }
      color.lerp(meta, Math.min(1, dt * 5)); cc.copy(color).multiplyScalar(.42); g.rotation.y = Math.sin(t * .4) * .25 + sueltaGiro(dt, p > 0); vs.userData.paso(t, g.rotation.y);
      for (const k in S) S[k].forEach((q) => { q.o.visible = k === tipo; if (k !== tipo) return; const u = clamp(salto - q.e), h = 4 * u * (1 - u); q.o.position.set(q.p[0] * (1 + h * .15), q.p[1] + h * 1.7 * q.f, q.p[2] * (1 + h * .15)); q.o.rotation.set(q.r[0] + suave(u) * 6.283 * (q.f > 1 ? 1 : -1), q.r[1], q.r[2] + suave(u) * 6.283); q.o.scale.setScalar(q.s); });
    }
  };
}

// ---------- Vasos y postres
const remolino = (color) => {
  const pts = [], n = 90; for (let i = 0; i <= n; i++) { const u = i / n, a = u * Math.PI * 2 * 3.6, r = .235 * Math.pow(1 - u, .85) ; pts.push(new T.Vector3(Math.cos(a) * r, u * .82, Math.sin(a) * r)); }
  const cv = new T.CatmullRomCurve3(pts), geo = new T.TubeGeometry(cv, 200, .15, 20, false), a = geo.attributes.position, c = new T.Vector3();
  for (let i = 0; i <= 200; i++) { cv.getPointAt(i / 200, c); const k = Math.max(.02, 1 - Math.pow(i / 200, 2.6)); for (let j = 0; j <= 20; j++) { const x = i * 21 + j, q = k * (1 - .09 * Math.pow(Math.abs(Math.cos(j / 20 * Math.PI * 4 + i * .05)), 3)); a.setXYZ(x, c.x + (a.getX(x) - c.x) * q, c.y + (a.getY(x) - c.y) * q, c.z + (a.getZ(x) - c.z) * q); } } geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .2, clearcoatRoughness: .45, emissive: color, emissiveIntensity: .07 })); m.castShadow = true; m.userData.total = geo.index.count; return m;
};
function cono(color) {
  const g = new T.Group(), waf = lienzo(256, 256, (c) => { c.fillStyle = '#dc9a48'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#a8651f'; c.lineWidth = 7; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 128, 256); c.moveTo(i * 32 + 128, 0); c.lineTo(i * 32, 256); c.stroke(); } }, [4, 1.6]);
  g.add(torno([[0, 0], [.15, 0], [.23, .5], [.33, .54], [.36, .74], [.33, .75], [0, .72]], new T.MeshStandardMaterial({ map: waf, bumpMap: waf, bumpScale: 1.6, roughness: .7 }))); const r = remolino(color); r.position.y = .82; g.add(r); sombra(g); g.userData.r = [r]; return g;
}
const vasoClaro = (h, r0, r1) => torno([[0, 0], [r0, 0], [r1, h], [r1 + .025, h], [r1 + .025, h + .03], [r1, h + .03]], plast);
const relleno = (h, r0, r1, cs) => { const g = new T.Group(); cs.forEach((c, i) => { const a = i / cs.length, b = (i + 1) / cs.length, R = (u) => mezcla(r0, r1, u) - .018; g.add(torno([[0, a * h + .012], [R(a), a * h + .012], [R(b), b * h + .012], [0, b * h + .012]], mat(c, { roughness: .55 }))); }); return g; };
const migas = (n, cs, r, y, t = .07) => { const g = new T.Group(); cs.forEach((c) => { const im = new T.InstancedMesh(new T.BoxGeometry(t, t * .7, t * .9), mat(c, { roughness: .8 }), n), o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = azar(0, 6.28), k = Math.sqrt(azar()), rr = k * r; o.position.set(Math.cos(a) * rr, y + (1 - k) * r * 1.15 + .06, Math.sin(a) * rr); o.rotation.set(azar(0, 3), azar(0, 3), 0); o.scale.setScalar(azar(.5, 1.5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } g.add(im); }); return g; };
const chorrito = (color, r, y) => { const pts = []; for (let i = 0; i < 60; i++) { const a = i * .82, k = 1 - i / 62; pts.push(new T.Vector3(Math.cos(a) * r * k, y + (1 - k) * r * 1.35 + .1, Math.sin(a) * r * k)); } return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 220, .026, 6), new T.MeshPhysicalMaterial({ color, roughness: .15, clearcoat: 1 })); };
function vasoPostre(x, { h = .95, r0 = .33, r1 = .45, cs, tope = 0xffffff, extras, popote }) {
  const g = new T.Group(); g.add(relleno(h, r0, r1, cs), vasoClaro(h, r0, r1)); const cr = copia(x.crema); cr.position.y = h + .08; cr.scale.setScalar(.95); if (tope !== 0xffffff) cr.children[0].material = Object.assign(x.crema.material.clone(), { color: new T.Color(tope) }); g.add(cr);
  const c = calcomania(h * .52, mezcla(r0, r1, .5) + .035); c.position.y = h * .48; g.add(c); extras?.(g, h);
  if (popote) { const p = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.2, 12), mat(0x23232a)); p.position.set(.2, h + .5, -.1); p.rotation.z = -.2; g.add(p); } return sombra(g);
}
const galleta = () => { const g = new T.Group(), n = mat(0x1d1310, { roughness: .8 }); [-.035, .035].forEach((z) => { const d = new T.Mesh(new T.CylinderGeometry(.24, .24, .045, 32), n); d.position.y = z; g.add(d); }); const c = new T.Mesh(new T.CylinderGeometry(.22, .22, .03, 32), mat(0xfaf6ee)); g.add(c); return g; };
const rodaja = (f) => { const t = lienzo(128, 128, (c) => { c.fillStyle = f === 'limon' ? '#5f9e22' : '#e8c95a'; c.beginPath(); c.arc(64, 64, 64, 0, 7); c.fill(); c.fillStyle = f === 'limon' ? '#eef7c8' : '#fbf0c4'; c.beginPath(); c.arc(64, 64, 57, 0, 7); c.fill(); if (f === 'limon') { c.fillStyle = '#b9d95a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(64, 64); c.arc(64, 64, 51, i * .698 + .06, i * .698 + .64); c.fill(); } } else { c.fillStyle = '#8a6a2a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(64 + Math.cos(i * 1.05) * 13, 64 + Math.sin(i * 1.05) * 13, 5, 2.4, i * 1.05, 0, 7); c.fill(); } } }); const o = mat(f === 'limon' ? 0x5f9e22 : 0xe8c95a), k = new T.MeshStandardMaterial({ map: t, roughness: .35 }); return new T.Mesh(new T.CylinderGeometry(.21, .21, .05, 32), [o, k, k]); };

// ---------- 4. Bebidas: se abre el refri y la elegida sale al frente
export async function bebidas(raiz, refri) {
  const g = new T.Group(); g.position.set(0, .995, 0); refri.add(g); const x = await modelos('extras');
  const O = {
    malteada: vasoPostre(x, { h: 1.05, cs: [0x7b4a30, 0x86543a], extras: (q, h) => q.add(chorrito(0x2a0f06, .34, h)), popote: true }),
    ref15: botella({ alto: 2.0, r: .3 }), ref355: botella({ alto: 1.3, r: .2 }),
    valle: botella({ alto: 1.25, r: .23, liquido: 0xf59a0c, tapa: 0x23232a, etiqueta: 0x23232a, forma: 'jugo' }),
    ciel: botella({ alto: 1.45, r: .2, liquido: 0xbfe4fb, tapa: 0x1f7fd6, etiqueta: 0x1f7fd6, forma: 'agua', op: .55 }),
    pulpy: botella({ alto: 1.3, r: .22, liquido: 0xff6a12, tapa: 0xf26a21, etiqueta: 0x8cc63f, forma: 'jugo' })
  };
  const ids = Object.keys(O), st = {}; ids.forEach((id, i) => { const o = O[id]; o.scale.setScalar(.24); g.add(o); st[id] = { k: 0, x: -.5 + i * .2, z: -.12 }; });
  // surtido de la repisa de arriba y de abajo
  const dec = [0x2a0d06, 0xf59a0c, 0x2f8f3a, 0xff6a12]; for (let i = 0; i < 9; i++) [.62, -.68].forEach((y, f) => { const b = botella({ alto: 1.2, r: .2, liquido: dec[(i + f * 2) % 4], tapa: [C.rojo, 0x23232a, 0x2f8f3a, C.naranja][(i + f * 2) % 4], etiqueta: [C.rojo, 0x23232a, 0x2f8f3a, C.verde][(i + f * 2) % 4], forma: i % 2 ? 'jugo' : 'refresco' }); b.scale.setScalar(.22); b.position.set(-.52 + i * .13, y, -.1); g.add(b); });
  let sel = 'ref355'; const alto = { ref15: 2, malteada: 1.7 };
  return { g, objetos: O, poner(id) { if (O[id]) sel = id; }, paso(dt, t, p) { const giro = sueltaGiro(dt, p > 0); ids.forEach((id) => { const s = st[id], q = O[id]; s.k += ((id === sel ? suave((p - .02) / .2) : 0) - s.k) * Math.min(1, dt * 5); const u = suave(s.k); q.position.set(mezcla(s.x, 0, u), u * (.22 - (alto[id] || 1.3) * .05) + Math.sin(u * Math.PI) * .07, mezcla(s.z, 1.0, u)); q.scale.setScalar(.24 * (1 + u * (id === 'ref15' ? .35 : .65))); q.rotation.y = u * (Math.sin(t * .7) * .55 + giro * 1.6) + (1 - u) * .1; }); } };
}

// ---------- 5. Postres: carrusel que gira y helado que se sirve solo
export async function postres(raiz) {
  const g = new T.Group(); g.position.set(-3.05, 1.1, -2.7); g.scale.setScalar(.26); raiz.add(g); const x = await modelos('extras');
  const base = new T.Mesh(new T.CylinderGeometry(1.62, 1.62, .09, 72), mat(0x1a1a1f, { roughness: .3 })); base.position.y = .08; const pie = new T.Mesh(new T.CylinderGeometry(.5, .6, .05, 40), mat(0xb9bcc2, { metalness: .9, roughness: .3 })); pie.position.y = .025; g.add(pie);
  const car = new T.Group(); g.add(car); car.add(sombra(base));
  const conos = new T.Group(), b1 = cono(0xfff6e4); b1.position.set(0, 0, 0); conos.add(b1); conos.userData.r = b1.userData.r;
  const dos = new T.Group(), d1 = cono(0xfff6e4), d2 = cono(0x4a2413); d1.position.x = -.36; d2.position.x = .36; d1.scale.setScalar(.92); d2.scale.setScalar(.92); dos.add(d1, d2); dos.userData.r = [...d1.userData.r, ...d2.userData.r];
  const D = {
    helado: conos, helado2: dos,
    sundae: vasoPostre(x, { h: .62, r0: .36, r1: .54, cs: [0xfff3dd, 0x4a1a0c, 0xfff3dd], extras: (q, h) => { q.add(chorrito(0x3a1206, .42, h)); } }),
    foreo: vasoPostre(x, { cs: [0x3a2a25, 0xcfc6bd, 0x4a3a34, 0xe5ddd3], extras: (q, h) => { q.add(migas(34, [0x1d1310, 0x2c1e19], .4, h)); const c = galleta(); c.position.set(-.26, h + .42, -.08); c.rotation.set(1.3, 0, .45); q.add(c); } }),
    flimon: vasoPostre(x, { cs: [0xc98a45, 0xf6eeb4, 0xfff9dc, 0xf3eaa6], extras: (q, h) => { q.add(migas(34, [0xc98a45, 0xdda55c], .4, h)); const c = rodaja('limon'); c.position.set(.27, h + .4, .05); c.rotation.set(1.35, 0, -.45); q.add(c); } }),
    fplatano: vasoPostre(x, { cs: [0xb06a2c, 0xf7e2a4, 0xd9b07a, 0xfbeec8], extras: (q, h) => { q.add(migas(20, [0xc07a35], .4, h), chorrito(0x5a210a, .4, h)); const c = rodaja('platano'); c.position.set(.25, h + .4, .1); c.rotation.set(1.3, 0, -.4); q.add(c); const e = rodaja('platano'); e.position.set(-.05, h + .3, .33); e.rotation.set(1.1, 0, .2); q.add(e); } })
  };
  const ids = Object.keys(D); ids.forEach((id, i) => { const a = i / 6 * Math.PI * 2; D[id].position.set(Math.sin(a) * 1.08, .125, Math.cos(a) * 1.08); D[id].rotation.y = a; car.add(D[id]); }); sombra(car);
  let sel = 0, ang = 0, sirve = 0; const nv = {};
  return { g, objetos: D, poner(id) { const n = ids.indexOf(id); if (n < 0) return; if (n !== sel || !nv.ya) { sirve = 0; nv.ya = 1; } sel = n; }, paso(dt, t, p) {
    let d = -sel / 6 * Math.PI * 2 - ang; d = ((d + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; ang += d * Math.min(1, dt * 4.5); car.rotation.y = ang + Math.sin(t * .5) * .05 + sueltaGiro(dt, p > 0); sirve = Math.min(1, sirve + dt / 1.5);
    ids.forEach((id, i) => { const e = i === sel ? 1.12 : .8, o = D[id]; o.scale.setScalar(o.scale.x + (e - o.scale.x) * Math.min(1, dt * 5)); (o.userData.r || []).forEach((r) => r.geometry.setDrawRange(0, i === sel ? Math.floor(r.userData.total * suave(sirve) / 6) * 6 : r.userData.total)); });
  } };
}

// Un producto suelto, para las miniaturas del menú (_tools/miniaturas.html)
export async function vitrina(id) {
  const [p, x, b, s] = await Promise.all(['pollo', 'extras', 'burger', 'snacks'].map(modelos)), g = new T.Group(), pon = (o, px = 0, py = 0, pz = 0, ry = 0, e = 1) => { o.position.set(px, py, pz); o.rotation.y = ry; o.scale.multiplyScalar(e); g.add(o); return o; };
  const ham = () => { const h = new T.Group(); [[b.pan_abajo, 0, 1], [b.filete, .485, 1.06], [b.aderezo, .675, 1.06], [b.verdura, .685, 1], [b.pan_arriba, .815, 1.02]].forEach(([o, y, e]) => { const q = copia(o); q.position.y = y; q.scale.setScalar(e); h.add(q); }); return h; };
  const pollos = (n) => { const P = [['pierna', -.5, .3, .5, -.5], ['muslo', .55, .3, .35, .5], ['ala', 0, .3, -.45, .4], ['pechuga', .05, .82, .1, -.2], ['muslo', -1.1, .3, -.25, 1.2], ['pierna', 1.2, .3, -.35, .9], ['pechuga', -.65, .85, -.25, .9], ['ala', .75, .85, -.3, 2], ['pierna', 0, 1.3, -.2, -.4], ['muslo', -1.4, .3, .6, .2], ['pierna', 1.45, .3, .45, -.7], ['ala', .15, .3, 1.0, .3]]; P.slice(0, n).forEach(([t, ...a]) => pon(copia(p[t]), ...a)); };
  const H = { pz1: () => pon(copia(p.pierna), 0, .3, 0, -.45), pz2: () => { pollos(2); pon(papas(), .9, 0, -.8, -.2); }, pz3: () => { pollos(3); pon(papas(), 1.2, 0, -.7, -.2); }, pz4: () => { pollos(4); pon(botella({ alto: 1.35, r: .21 }), 1.45, 0, -.5); pon(papas(), -1.25, 0, -.6, .2); }, pz8: () => { pollos(8); pon(botella({ alto: 2.05, r: .31 }), 1.5, 0, -1.1); }, pz12: () => { pollos(12); pon(botella({ alto: 2.05, r: .31 }), 1.6, 0, -1.2); pon(papas(true), -1.4, 0, -1.2, .2); },
    h1: () => pon(ham()), h2: () => { pon(ham(), -.5, 0, .2); pon(papas(), 1.05, 0, .1, -.2, 1.25); pon(botella({ alto: 1.9, r: .29 }), .75, 0, -.9); }, h3: () => { pon(ham(), -1.05, 0, .5); pon(ham(), 1.05, 0, .5); pon(ham(), 0, .35, -1.1); },
    papai: () => pon(papas()), papaf: () => pon(papas(true)), purem: () => pon(vasoTazon(x.pure, 1)), pureg: () => pon(vasoTazon(x.pure, 1.25)), macm: () => pon(vasoTazon(x.macarron, 1)), macg: () => pon(vasoTazon(x.macarron, 1.25)), bisquet: () => pon(copia(x.bisquet)), dip: () => pon(dip()) };
  const pila = (a, c, e) => { const col = new T.Color(c); [a + '1', a + '2'].forEach((k) => { const v = s[k].material; s[k] = s[k].clone(); s[k].material = new T.MeshPhysicalMaterial({ map: v.map, normalMap: v.normalMap, roughness: .3, clearcoat: .75, clearcoatRoughness: .16, color: col }); }); [[-.6, 0, .1], [-.15, 0, .5], [.4, 0, .35], [.1, 0, -.15], [-.35, .3, .15], [.18, .32, .2], [-.05, .6, .1]].forEach((q, i) => pon(copia(s[a + (i % 2 + 1)]), ...q, i * 1.7, e)); pon(papas(), .85, -.15, -.6, -.2, 1.1); };
  const S = { boneless: ['boneless', 0xf0480f, 1.2], 'boneless-BBQ': ['boneless', 0x9c3a14, 1.2], alitas: ['alita', 0x9c3a14, 1.4], 'alitas-Hot': ['alita', 0xf0480f, 1.4] }; if (S[id]) pila(...S[id]); else if (H[id]) H[id](); else { const tmp = new T.Group(), q = ['malteada', 'ref15', 'ref355', 'valle', 'ciel', 'pulpy'].includes(id) ? await bebidas(tmp, tmp) : await postres(tmp); const o = q.objetos[id]; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); g.add(o); }
  return g;
}
