// Motor del recorrido: una sola escena, la cámara avanza por el local con el scroll.
import * as T from '../vendor/three.js';
import { construirLocal } from './local.js';
import { combos, burger, snacks, bebidas, postres, empuja } from './comida.js';
import { clamp, suave, mezcla } from './base.js';

const V = (x, y, z) => new T.Vector3(x, y, z), rad = Math.PI / 180;
// obj = a dónde mira; dir = desde dónde; ancho/alto = lo que debe caber en pantalla (m)
const TOMAS = {
  fachada: { obj: V(.95, 3.45, 0), dir: V(-.16, -.09, 1), ancho: 6.0, alto: 5.4, lz: [V(0, 6, 7), 0x9db4ff, .7] },
  combos: { obj: V(-1.75, 1.3, -5.2), dir: V(.1, .66, 1), ancho: 1.2, alto: .8, lz: [V(-2.9, 3.0, -3.6), 0xffdcaa, 2.7] },
  burger: { obj: V(.25, 1.48, -5.2), dir: V(-.16, .17, 1), ancho: .86, alto: .92, lz: [V(1.5, 2.9, -3.7), 0xffdcaa, 2.8] },
  snacks: { obj: V(2.15, 1.32, -5.2), dir: V(.2, .55, 1), ancho: .95, alto: .8, lz: [V(1.0, 3.0, -3.7), 0xffdcae, 2.9] },
  bebidas: { obj: V(3.35, 1.32, -7.2), dir: V(-.2, .1, 1), ancho: .92, alto: 1.15, lz: [V(2.6, 2.6, -4.8), 0xe8f2ff, 1.9] },
  postres: { obj: V(-3.05, 1.42, -2.55), dir: V(.5, .3, 1), ancho: .98, alto: .86, lz: [V(-2.0, 2.9, -1.2), 0xffe2bb, 2.5] },
  final: { obj: V(.2, 3.3, 0), dir: V(.3, -.06, 1), ancho: 8.0, alto: 6.4, lz: [V(0, 6, 7), 0x9db4ff, .7] }
};
// puntos intermedios para no atravesar paredes ni muebles
const VIAS = { 'fachada>combos': [[V(-.1, 1.75, 2.2), V(-.1, 1.55, -3)], [V(-.1, 1.7, -1.2), V(-1.1, 1.35, -5)]], 'snacks>bebidas': [[V(2.9, 2.15, -4.4), V(3.3, 1.3, -7.4)]], 'bebidas>postres': [[V(1.6, 2.0, -3.4), V(-1.6, 1.4, -4)]], 'postres>final': [[V(-.1, 1.7, -1.4), V(-.4, 1.8, 3)], [V(0, 1.8, 3.4), V(-.2, 2.2, -1)]] };

export async function iniciar({ lienzo, secciones, alCuadro, alFallar, sinMovimiento, foto, alGirar }) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.06; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(); s.background = new T.Color(0x08080c); s.fog = new T.Fog(0x08080c, 18, 42);
  const cam = new T.PerspectiveCamera(42, 1, .05, 80);

  // Ambiente: luces suaves hechas por código, sin descargar un HDR
  const e = new T.Scene(); e.add(new T.Mesh(new T.BoxGeometry(12, 8, 12), new T.MeshBasicMaterial({ color: 0x1c1512, side: T.BackSide })));
  const panel = (w, h, x, y, z, c, f) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .05), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  panel(5, 2.4, 0, 3.6, 2, 0xfff0d8, 7); panel(1.4, 4, -5.5, 1, 1, 0xffb060, 7); panel(1.4, 4, 5.5, 1.4, 2, 0xcfe0ff, 5); panel(4, .8, 0, 1.6, -5.6, 0xff9a30, 5); panel(3, 1, 0, .4, 5.6, 0xffffff, 1.5); panel(.5, 3.4, -3.2, 2, -4.6, 0xfff4e0, 9); panel(.5, 3.4, 3.2, 2, -4.6, 0xffe2b8, 9);
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(e, .03).texture; s.environmentIntensity = .56; pm.dispose();

  const local = construirLocal(); s.add(local.raiz);
  const hemi = new T.HemisphereLight(0xffe9cf, 0x2a1a12, .2), clave = new T.DirectionalLight(0xffe0b0, .7), am = new T.PointLight(0xffa53a, 14, 7, 1.8), bl = new T.PointLight(0xc9d8ff, 0, 16, 1.4), sal = new T.PointLight(0xffd9a0, 8, 9, 1.6), contra = new T.DirectionalLight(0xffc078, 1.5);
  clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024); clave.shadow.bias = -.0006; clave.shadow.normalBias = .012; clave.shadow.radius = 4; Object.assign(clave.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: .3, far: 5 });
  am.position.set(-.3, 2.0, -4.3); bl.position.set(.5, 4.9, 2.6); sal.position.set(.2, 2.6, -2.2); s.add(hemi, clave, clave.target, am, bl, sal, contra, contra.target);

  const est = {}; let W = 1, H = 1, movil = true, dpr = 1, dprPuesto = 0, nivel = 0;
  const crear = { combos: () => combos(s), burger: () => burger(s), snacks: () => snacks(s), bebidas: () => bebidas(s, local.refri), postres: () => postres(s) };
  const pend = {}, guardado = {};
  // Sube texturas de a una por cuadro y compila materiales antes de mostrar, para que no haya tirones
  const preparar = async (g) => {
    const tx = new Set(), oc = []; g.traverse((o) => { if (!o.visible) { oc.push(o); o.visible = true; } for (const m of [o.material].flat()) if (m) for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap']) if (m[k]) tx.add(m[k]); });
    for (const t of tx) { r.initTexture(t); await new Promise((ok) => setTimeout(ok, 12)); }
    await r.compileAsync(g, cam, s); oc.forEach((o) => { o.visible = false; });
  };
  const pide = (n) => pend[n] ||= crear[n]?.().then(async (x) => { if (guardado[n]) x.poner(...guardado[n]); await preparar(x.g); est[n] = x; x.g.visible = false; });

  const K = {}; // cámara resuelta por toma
  const resolver = () => {
    if (W === lienzo.clientWidth && H === lienzo.clientHeight && dprPuesto === dpr) return; W = lienzo.clientWidth; H = lienzo.clientHeight; dprPuesto = dpr; movil = W / H < .95; const fov = movil ? 46 : 36, tv = Math.tan(fov * rad / 2), th = tv * W / H;
    cam.fov = fov; cam.aspect = W / H; r.setPixelRatio(dpr); r.setSize(W, H, false);
    for (const n in TOMAS) { const q = TOMAS[n], ext = n === 'fachada' || n === 'final', fw = foto ? .9 : movil ? .96 : ext ? .56 : .5, fh = foto ? .86 : movil ? (ext ? .5 : .46) : .8; const d = Math.max(q.ancho / (2 * th * fw), q.alto / (2 * tv * fh)); K[n] = { pos: q.dir.clone().normalize().multiplyScalar(d).add(q.obj), obj: q.obj, dx: movil || foto ? 0 : -.2, dy: movil && !foto ? (ext ? .2 : .215) : 0 }; if (ext && K[n].pos.y < .5) K[n].pos.y = .5; }
  };
  const tope = Math.min(window.devicePixelRatio || 1, 2); dpr = tope; resolver();

  // Dónde va el scroll: tramo fijo de cada sección y paso entre ellas
  let marcas = [];
  const medir = () => { marcas = secciones.map((x) => { const b = x.getBoundingClientRect(), y = b.top + scrollY; return { n: x.dataset.toma, a: y, b: Math.max(y, y + b.height - innerHeight) }; }); };
  const est0 = { pos: V(0, 0, 0), obj: V(0, 0, 0), dx: 0, dy: 0 }, meta = { pos: V(0, 0, 0), obj: V(0, 0, 0), dx: 0, dy: 0 };
  let act = 'fachada', sig = null, tr = 0, prog = 0, pri = true, letr = 0;
  const camino = (de, a, u) => {
    const vias = VIAS[de + '>' + a] || [], A = K[de], B = K[a], P = [A.pos, ...vias.map((v) => v[0]), B.pos], O = [A.obj, ...vias.map((v) => v[1]), B.obj], n = P.length - 1;
    if (n === 1) { meta.pos.lerpVectors(P[0], P[1], u); meta.obj.lerpVectors(O[0], O[1], u); } else { meta.pos.copy(new T.CatmullRomCurve3(P, false, 'centripetal').getPoint(u)); meta.obj.copy(new T.CatmullRomCurve3(O, false, 'centripetal').getPoint(u)); }
    meta.dx = mezcla(A.dx, B.dx, u); meta.dy = mezcla(A.dy, B.dy, u);
  };
  const ubicar = () => {
    const y = scrollY; let i = marcas.length - 1; while (i > 0 && y < marcas[i].a) i--; const m = marcas[i], q = marcas[i + 1];
    act = m.n; prog = clamp((y - m.a) / Math.max(1, m.b - m.a)); if (y > m.b && q && q.n !== m.n) { sig = q.n; tr = clamp((y - m.b) / (q.a - m.b)); } else { sig = null; tr = 0; }
    if (sig) camino(act, sig, sinMovimiento ? Math.round(tr) : suave(tr)); else { const k = K[act]; meta.pos.copy(k.pos); meta.obj.copy(k.obj); meta.dx = k.dx; meta.dy = k.dy; }
  };
  medir(); ubicar(); addEventListener('resize', () => { resolver(); medir(); }); new ResizeObserver(medir).observe(document.body);

  const pantalla = V(0, 0, 0); let vivo = true, tapado = false, ult = 0, t = 0, id = 0, puntX = 0, puntY = 0, mx = 0, my = 0;
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', (ev) => { puntX = ev.clientX / innerWidth - .5; puntY = ev.clientY / innerHeight - .5; }, { passive: true });
  // Calidad automática
  let n = 0, suma = 0, malos = 0;
  const calidad = (dt) => { if (dt > .25 || t < 2) return; n++; suma += dt; if (n < 45) return; const m = suma / n; n = suma = 0; if (m > 1 / 40) { if (nivel < 4) { nivel++; if (nivel === 3) { r.shadowMap.enabled = false; clave.castShadow = false; } dpr = Math.max(.75, tope * [1, .8, .62, .62, .48][nivel]); resolver(); } else if (m > 1 / 18 && ++malos > 3) { parar(); alFallar?.('lento'); } } };

  // Arrastrar de lado gira el plato; hacia arriba sigue siendo scroll
  let ax = null; addEventListener('pointerdown', (ev) => { ax = ev.target.closest('a,button,dialog,.carta,.fotos,.pie') || (ev.pointerType === 'mouse' && ev.target.closest('.txt')) ? null : ev.clientX; }, { passive: true });
  addEventListener('pointermove', (ev) => { if (ax === null || !ev.buttons) return; if (Math.abs(ev.clientX - ax) > 1) alGirar?.(); empuja((ev.clientX - ax) / innerWidth * (movil ? 3.4 : 6)); ax = ev.clientX; }, { passive: true }); ['pointerup', 'pointercancel'].forEach((k) => addEventListener(k, () => { ax = null; }, { passive: true }));

  const luzC = new T.Color();
  function cuadro(ms) {
    id = 0; if (!vivo || tapado) return; const dtR = ult ? (ms - ult) / 1000 : .016; ult = ms; const dt = Math.min(dtR, .034); t += dt; calidad(dtR); ubicar();
    const ya = pri, k = pri || sinMovimiento ? 1 : 1 - Math.exp(-dt * 7); pri = false; est0.pos.lerp(meta.pos, k); est0.obj.lerp(meta.obj, k); est0.dx = mezcla(est0.dx, meta.dx, k); est0.dy = mezcla(est0.dy, meta.dy, k);
    mx += (puntX - mx) * .05; my += (puntY - my) * .05; const d = est0.pos.distanceTo(est0.obj);
    cam.position.copy(est0.pos); if (!sinMovimiento) { cam.position.x += mx * d * .14 + Math.sin(t * .4) * d * .006; cam.position.y = Math.max(.3, cam.position.y - my * d * .08); } cam.lookAt(est0.obj);
    cam.setViewOffset(W, H, est0.dx * W, est0.dy * H, W, H); cam.updateMatrixWorld();
    const foco = sig && tr > .5 ? sig : act, q = TOMAS[foco].lz, kk = ya ? 1 : 1 - Math.exp(-dt * 6);
    clave.position.lerp(q[0], kk); clave.target.position.lerp(TOMAS[foco].obj, kk); contra.position.copy(clave.target.position); contra.position.x += 1.4; contra.position.y += 1.5; contra.position.z -= 2.4; contra.target.position.copy(clave.target.position); contra.intensity = foco === 'fachada' || foco === 'final' ? 0 : 1.5; clave.color.lerp(luzC.set(q[1]), kk); clave.intensity = mezcla(clave.intensity, q[2], kk);
    letr = Math.min(1, letr + dt / 1.9); local.letrero(sinMovimiento ? 1 : letr); bl.intensity = 15 * letr;
    const z = est0.pos.z; local.puertas(clamp((5 - z) / 4) * (z > -3 ? 1 : 0)); local.calle.visible = z > -2.6 || est0.obj.z > -3; local.calle.userData.logo.visible = local.calle.visible; local.puertaRefri(act === 'bebidas' ? suave(sig ? 1 - tr : prog * 5 + tr) : sig === 'bebidas' ? suave(tr * 1.4 - .5) : 0);
    for (const m in est) { const v = m === act || m === sig || ((act === 'fachada' || act === 'final') && m !== 'bebidas'); est[m].g.visible = v; if (v) est[m].paso(dt, t, m === act ? (sig ? 1 : prog) : 0); }
    r.render(s, cam);
    alCuadro?.({ act, sig, toma: sig && tr > .5 ? sig : act, prog, paso: sig ? tr : 0, burger: est.burger && act === 'burger' && !sig ? { apertura: est.burger.apertura, punto: (i) => { est.burger.ancla(i, pantalla).project(cam); return [(pantalla.x + 1) / 2 * W, (1 - pantalla.y) / 2 * H]; } } : null });
    pedir();
  }
  const pedir = () => { if (!id && vivo && !tapado) id = requestAnimationFrame(cuadro); };
  const parar = () => { vivo = false; cancelAnimationFrame(id); id = 0; };
  const vis = () => { if (document.hidden) { cancelAnimationFrame(id); id = 0; } else { ult = 0; pedir(); } }; document.addEventListener('visibilitychange', vis);
  lienzo.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); parar(); alFallar?.('contexto'); });
  cuadro(performance.now());
  // La comida llega después de la primera escena
  (async () => { try { await pide('combos'); await pide('burger'); await Promise.all([pide('snacks'), pide('bebidas'), pide('postres')]); window.__listo = true; } catch (er) { console.error(er); parar(); alFallar?.('modelos'); } })();
  return { poner(n, ...a) { guardado[n] = a; est[n]?.poner(...a); }, tapar(v) { if (tapado === v) return; tapado = v; ult = 0; pedir(); }, parar, info: () => ({ nivel, dpr, llamadas: r.info.render.calls, tri: r.info.render.triangles, toma: act }) };
}
