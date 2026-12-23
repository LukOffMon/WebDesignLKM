/* Todo lo que no es pizza: horno, sartén, combo, antojos, el local en miniatura y la caja. */
import * as T from "./vendor/three.min.js";
import { azar, matQueso } from "./pizza.js";
import { Y } from "./hilo.js";
const { PI } = Math;
const std = (c, r = .5, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, o));
const lustre = (c, r = .25, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: r, clearcoat: .7, clearcoatRoughness: .2 }, o));
const M = (g, m, x = 0, y = 0, z = 0, p) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; if (p) p.add(q); return q; };
const caja = (w, h, d) => new T.BoxGeometry(w, h, d), cil = (a, b, h, n = 32, ab = false) => new T.CylinderGeometry(a, b, h, n, 1, ab);
const torno = (pts, n = 40) => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), n);
function lienzo(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

/* Logo provisional dibujado a partir del letrero; se reemplaza cuando llegue el original. */
export function logo(x, cx, cy, s, hot) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.lineJoin = "round";
  x.save(); x.rotate(.22); x.fillStyle = "#ffc21c"; x.beginPath(); x.roundRect(-62, -62, 124, 124, 20); x.save(); x.restore(); x.transform(1, .0, -.12, 1, 0, 0); x.fill(); x.restore();
  x.textAlign = "center"; x.textBaseline = "middle"; x.font = "78px Caprasimo, serif"; x.lineWidth = 22; x.strokeStyle = "#fff"; x.save(); x.rotate(-.03); x.strokeText("Pepper's", 0, -12); x.fillStyle = "#b5121f"; x.fillText("Pepper's", 0, -12); x.restore();
  x.fillStyle = "#17357f"; x.beginPath(); x.roundRect(24, 30, 122, 44, 10); x.fill(); x.fillStyle = "#fff"; x.font = "36px Caprasimo, serif"; x.fillText("Pizza", 85, 53);
  if (hot) { x.fillStyle = "#b5121f"; x.font = "20px Caprasimo, serif"; x.fillText("Hot and Fast", 85, 90); } x.restore();
}
function monton(geo, mat, n, fn, sem = 3) { const im = new T.InstancedMesh(geo, mat, n), r = azar(sem), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.scale.setScalar(1); const col = fn(o, r, i); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (col) im.setColorAt(i, c.set(col)); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; }
const irreg = (g, k, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * f + 1) * Math.sin(y * f * 1.2) + Math.sin(z * f + 2) * .7; p.setXYZ(i, x * (1 + k * n), y * (1 + k * n), z * (1 + k * n)); } g.computeVertexNormals(); return g; };

/* ---------- horno ---------- */
export function horno() {
  const g = new T.Group(), hierro = std("#16100e", .5, { metalness: .8 }), rojo = new T.MeshStandardMaterial({ color: "#200", emissive: "#ff2a04", emissiveIntensity: 0, roughness: .6 });
  for (let i = -9; i <= 9; i++) { const b = M(cil(.035, .035, 9, 8), hierro, i * .42, -.08, 0, g); b.rotation.x = PI / 2; }
  for (const z of [-2.2, 1.6]) { const b = M(cil(.05, .05, 9, 8), hierro, 0, -.14, z, g); b.rotation.z = PI / 2; }
  for (const [y, z] of [[2.5, -3], [2.9, -1.6], [-.75, -2.6], [-.75, -.6]]) { const b = M(cil(.07, .07, 8.6, 10), rojo, 0, y, z, g); b.rotation.z = PI / 2; b.castShadow = false; }
  M(caja(11, 7, .3), std("#1c0f0b", .9), 0, 1.4, -4.4, g);
  const luz = new T.PointLight("#ff5a18", 0, 12, 1.6); luz.position.set(0, 1.9, -2.2); g.add(luz);
  g.userData = { rojo, luz }; return g;
}
export function sarten() {
  const g = new T.Group(), f = std("#1d1b1d", .42, { metalness: .55 });
  M(torno([[0, -.10], [1.95, -.10], [2.12, -.05], [2.26, .34], [2.32, .36], [2.34, .32], [2.2, -.12], [2.0, -.18], [0, -.18]], 64), f, 0, 0, 0, g).material.side = T.DoubleSide;
  const m = M(caja(1.7, .13, .42), f, 3.1, .24, 0, g); m.rotation.z = .1; const o = M(new T.TorusGeometry(.2, .07, 8, 20), f, 4.0, .33, 0, g); o.rotation.x = PI / 2;
  const n = 46, b = monton(new T.SphereGeometry(.05, 10, 8), new T.MeshPhysicalMaterial({ color: "#ffd25a", roughness: .05, transparent: true, opacity: .75, clearcoat: 1 }), n, (o, r, i) => { const a = i / n * 6.283 + r() * .1; o.position.set(Math.cos(a) * 2.13, .16, Math.sin(a) * 2.13); }); b.castShadow = false; g.add(b);
  g.userData.tick = (t) => { const o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (i * 7 % 5) * .02, f = (t * (1.1 + i % 4 * .3) + i * .37) % 1; o.position.set(Math.cos(a) * (2.12 + (i % 3) * .02), .13 + f * .05, Math.sin(a) * (2.12 + (i % 3) * .02)); o.scale.setScalar(f < .85 ? .35 + f * .95 : 0.001); o.updateMatrix(); b.setMatrixAt(i, o.matrix); } b.instanceMatrix.needsUpdate = true; };
  return g;
}

export { charola, refresco, antojo, libera, cono, cargaComida } from "./comida.js";

/* ---------- el local ---------- */
export function local(PIZZAS) {
  const g = new T.Group(), luz = [], muro = std("#6b5548", .9), madera = std("#a8622f", .55), negro = std("#141216", .35, { metalness: .4 }), am = std("#f5b400", .45), claro = std("#cfc6ba", .9);
  const piso = lienzo(256, 256, (x) => { x.fillStyle = "#e9e0d0"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "#5a5048"; x.lineWidth = 5; x.strokeRect(0, 0, 256, 256); }); piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(9, 6);
  M(caja(6.2, .16, 4.2), std("#fff", .35, { map: piso }), 0, -.08, 0, g); M(caja(6.2, 2.3, .14), muro, 0, 1.15, -2.05, g); M(caja(.14, 2.3, 4.2), claro, -3.05, 1.15, 0, g);
  const marco = [[6.2, .2, .7, 0, 2.38, -1.75], [.7, .2, 3, -2.75, 2.38, -.1]]; marco.forEach(([w, h, d, x, y, z]) => M(caja(w, h, d), am, x, y, z, g));
  M(caja(4.3, .72, .5), madera, .6, .36, -.95, g); M(caja(4.4, .06, .62), std("#c9ccd0", .25, { metalness: .8 }), .6, .75, -.95, g);
  const pant = (fondo, fila, titulo) => lienzo(256, 144, (x, w, h) => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; x.font = "26px Anton"; x.textAlign = "center"; if (titulo) x.fillText(titulo, w / 2, 40); fila.forEach((q, i) => { const cx = 42 + (i % 4) * 58, cy = titulo ? 88 : 42 + Math.floor(i / 4) * 62; x.fillStyle = "#e8a840"; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.fill(); x.fillStyle = "#b5281a"; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(cx + Math.cos(k) * 11, cy + Math.sin(k * 1.05) * 11, 4, 0, 7); x.fill(); } x.fillStyle = "#fff"; x.font = "15px Anton"; x.fillText("$" + q, cx, cy + 36); }); });
  [["#1b3fb0", [179], "Arma tu combo"], ["#1b3fb0", [69, 45, 99, 115], "Date un gusto"], ["#c4161f", PIZZAS.slice(4, 12).map((p) => p.p)], ["#c4161f", PIZZAS.slice(0, 8).map((p) => p.p)]].forEach(([f, q, t], i) => { M(caja(1.16, .68, .05), negro, -1.35 + i * 1.28, 1.72, -1.9, g); const m = new T.MeshBasicMaterial({ map: pant(f, q, t) }); luz.push((v) => m.color.setScalar(.12 + .95 * v)); M(new T.PlaneGeometry(1.1, .62), m, -1.35 + i * 1.28, 1.72, -1.87, g); });
  M(caja(1.1, 1.25, .4), std("#b3141b", .4), 1.4, .63, -1.8, g); const fr = new T.MeshStandardMaterial({ color: "#cfe8ff", emissive: "#bfe0ff", emissiveIntensity: 0, roughness: .2 }); luz.push((v) => fr.emissiveIntensity = v * .55); M(caja(.92, 1.0, .02), fr, 1.4, .68, -1.59, g); g.add(monton(cil(.045, .045, .2, 8), std("#fff", .3), 20, (o, r, i) => { o.position.set(1.02 + (i % 10) * .085, .42 + Math.floor(i / 10) * .4, -1.55); return ["#3a1208", "#e8901c", "#2f8f3a", "#c8e0f0"][i % 4]; }));
  const mesa = (x, z) => { const m = new T.Group(); m.position.set(x, 0, z); M(caja(1.05, .06, .7), std("#c58a4c", .5), 0, .62, 0, m); M(cil(.04, .04, .6, 8), negro, 0, .3, 0, m); for (const s of [-1, 1]) { M(caja(.36, .09, .4), am, s * .82, .36, 0, m); M(cil(.025, .025, .34, 6), negro, s * .82, .17, 0, m); const r = M(new T.TorusGeometry(.19, .022, 6, 16, PI), negro, s * 1.0, .58, 0, m); r.rotation.y = PI / 2; for (const k of [-.19, -.06, .06, .19]) M(cil(.013, .013, .24, 5), negro, s * 1.0, .49, k, m); } g.add(m); };
  mesa(-1.55, .75); mesa(1.35, .85);
  for (const [x, z] of [[-1.55, .75], [1.35, .85]]) { M(cil(.008, .008, .9, 5), negro, x, 2.0, z, g); M(new T.ConeGeometry(.24, .12, 24, 1, true), negro, x, 1.55, z, g).material.side = T.DoubleSide; const f = new T.MeshStandardMaterial({ color: "#fff", emissive: "#ffcf7a", emissiveIntensity: 0 }); luz.push((v) => f.emissiveIntensity = 3 * v); M(new T.SphereGeometry(.075, 14, 10), f, x, 1.49, z, g).castShadow = false; }
  const p = new T.PointLight("#ffd08a", 0, 7, 1.5); p.position.set(0, 1.9, .5); g.add(p); luz.push((v) => p.intensity = 9 * v);
  // letrero
  const tl = lienzo(1024, 640, (x) => logo(x, 512, 300, 2.7, true)); const ml = new T.MeshBasicMaterial({ map: tl, transparent: true }); luz.push((v) => ml.color.setScalar(.22 + .85 * v)); const l = new T.Mesh(new T.PlaneGeometry(4.94, 3.09), ml); l.position.set(0, 3.68, -.42); l.renderOrder = 2; g.add(l);
  g.position.set(0, Y.E - 1.95, 0); g.userData.luz = (v) => luz.forEach((f) => f(v)); g.userData.foco = p; return g;
}
/* ---------- caja ---------- */
export function cajaPizza() {
  const g = new T.Group(), k = std("#e9d9bd", .85, { side: T.DoubleSide }), L = 3.7, t = lienzo(1024, 1024, (x, w) => { x.fillStyle = "#c4161f"; x.fillRect(0, 0, w, w); x.fillStyle = "#ffffff18"; for (let i = 0; i < 22; i++) for (let j = 0; j < 22; j++) { x.beginPath(); x.arc(24 + i * 47, 24 + j * 47, 4 + (i + j) * .22, 0, 7); x.fill(); } logo(x, 512, 470, 2.75, false); x.fillStyle = "#ffc21c"; x.textAlign = "center"; x.font = "58px Caprasimo"; x.fillText("#Pepperízzate", 512, 880); });
  M(caja(L, .05, L), k, 0, 0, 0, g); for (const [w, d, x, z] of [[L, .05, 0, L / 2], [L, .05, 0, -L / 2], [.05, L, L / 2, 0], [.05, L, -L / 2, 0]]) M(caja(w, .42, d), std("#c4161f", .6), x, .2, z, g);
  const b = new T.Group(); b.position.set(0, .42, -L / 2); g.add(b); const rojo = std("#c4161f", .6), sup = std("#fff", .5, { map: t }); const tapa = M(caja(L + .06, .05, L + .06), [rojo, rojo, sup, k, rojo, rojo], 0, .02, L / 2, b); M(caja(L + .06, .3, .04), rojo, 0, -.13, L + .02, b);
  g.position.y = Y.F; g.userData.tapa = b; return g;
}
/* ---------- vapor ---------- */
export function vapor() {
  const g = new T.Group(), u = { uT: { value: 0 }, uA: { value: 0 } };
  for (let i = 0; i < 4; i++) { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: u.uT, uA: u.uA, uF: { value: i * 7.3 } }, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 vU;uniform float uT,uA,uF;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 p=vU*vec2(2.2,3.)+vec2(uF,-uT*.42);p.x+=(n(p*1.3+uF)-.5)*1.3;float a=n(p)*.6+n(p*2.1)*.4;a=smoothstep(.46,.86,a);float b=smoothstep(0.,.3,vU.x)*smoothstep(1.,.7,vU.x)*smoothstep(0.,.18,vU.y)*smoothstep(1.,.45,vU.y);gl_FragColor=vec4(1.,.95,.88,a*b*uA);}` });
    const q = new T.Mesh(new T.PlaneGeometry(2.2, 3.2), m); q.position.set(-1.2 + i * .8, 1.7, -.6 + (i % 2) * .9); q.renderOrder = 5; g.add(q); }
  g.userData = u; return g;
}
