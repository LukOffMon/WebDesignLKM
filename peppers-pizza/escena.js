/* La toma única: cámara, luces, avance por scroll y conexión con el pedido (window.ESTADO + evento «estado»). */
import * as T from "./vendor/three.min.js";
import { Pizza } from "./pizza.js";
import { Hilo, Y } from "./hilo.js";
import { entorno, texturas } from "./luz.js";
import * as W from "./mundo.js";
/* global PIZZAS */
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, cv = document.getElementById("mundo"), secs = [...document.querySelectorAll("[data-escena]")], E = window.ESTADO;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t;
const hacia = (a, b, k, dt) => quieto ? b : a + (b - a) * (1 - Math.exp(-k * dt));

const CAM = [   // estación, cámara (x, y, z), mirada y, fondo centro, fondo orilla, puntos, luz fría
  [Y.A, 0, 2.7, 6.4, .25, "#3a0a04", "#0a0201", 0, 0],
  [Y.A, 0, 3.1, 7.9, 1.05, "#b3121a", "#4a050a", .5, 0],
  [Y.B, 0, .4, 8.0, 0, "#dd1a22", "#8d0a12", 1, 0],
  [Y.B, 0, 2.2, 8.0, .05, "#a30d16", "#3d0408", .6, 0],
  [Y.C, 0, 1.7, 8.6, .1, "#2a62e6", "#0b2182", 1, .25],
  [Y.D, 0, 1.5, 8.2, .45, "#ffcf3f", "#f7a010", .5, 0],
  [Y.E, 0, 1.0, 11.6, .35, "#4a3428", "#150d0b", 0, .15],
  [Y.F, 0, 3.9, 7.6, .35, "#d81a22", "#7d0810", 1, 0]
].map((c) => ({ y: c[0], p: new T.Vector3(c[1], c[2], c[3]), m: c[4], a: new T.Color().setStyle(c[5], ""), b: new T.Color().setStyle(c[6], ""), pt: c[7], f: c[8] }));

async function inicia() {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 60); s.environment = entorno(r); s.environmentIntensity = .75;
  await Promise.all([document.fonts.load("40px Caprasimo"), document.fonts.load("20px Anton"), document.fonts.load("italic 800 40px Sansita"), document.fonts.load("700 20px Barlow")]).catch(() => {});
  const tex = await texturas(Math.min(8, r.capabilities.getMaxAnisotropy()));

  // fondo con puntos de semitono, como las pantallas del local
  const fu = { a: { value: CAM[0].a.clone() }, b: { value: CAM[0].b.clone() }, pt: { value: 0 }, t: { value: 0 }, as: { value: 1 }, ca: { value: 0 }, ce: { value: new T.Vector2(.5, .6) } };
  const fondo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: fu, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}", fragmentShader: `varying vec2 u;uniform vec3 a,b;uniform vec2 ce;uniform float pt,t,as,ca;void main(){vec2 p=u;p.x+=sin(p.y*22.+t*2.6)*.006*ca;p.y+=sin(p.x*17.-t*2.1)*.006*ca;vec2 q=(p-ce)*vec2(as,1.);float d=length(q)/max(1.,as*.8);vec3 c=mix(a,b,smoothstep(.05,.95,d));vec2 g=p*vec2(as,1.)*38.;g=mat2(.8,-.6,.6,.8)*g;float k=length(fract(g)-.5);float w=.36*smoothstep(.25,1.05,d);c=mix(c,b*.72,(1.-smoothstep(w-.06,w+.06,k))*pt*.55);gl_FragColor=vec4(c,1.);}` })); fondo.frustumCulled = false; fondo.renderOrder = -10; s.add(fondo);

  const sol = new T.DirectionalLight("#fff0d8", 2.5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 3; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; Object.assign(sol.shadow.camera, { left: -4.4, right: 4.4, top: 4.4, bottom: -4.4, near: 1, far: 18 }); s.add(sol, sol.target);
  const contra = new T.DirectionalLight("#ffb070", 1.1); s.add(contra, contra.target);

  const pz = new Pizza(tex, PIZZAS, quieto); s.add(pz.g); pz.elige("pepperoni", true);
  const hilo = new Hilo(); s.add(hilo.mesh);
  const horno = W.horno(); s.add(horno);
  const sarten = W.sarten(); sarten.visible = false; pz.g.add(sarten);
  const vap = W.vapor(); s.add(vap);
  const combo = new T.Group(); combo.position.y = Y.C; s.add(combo);
  const ref = W.refresco(); ref.scale.setScalar(1.28); combo.add(ref); const lados = { Crujipapas: W.antojo("crujipapas"), "Mini donuts": W.antojo("donuts") }; Object.values(lados).forEach((g) => combo.add(g));
  const postre = new T.Group(); postre.position.y = Y.D; s.add(postre); const cono = W.cono(); s.add(cono);
  const loc = W.local(PIZZAS); s.add(loc); const box = W.cajaPizza(); s.add(box);
  const grupos = [[horno, Y.A], [combo, Y.C], [postre, Y.D], [cono, Y.D], [loc, Y.E], [box, Y.F]];

  s.updateMatrixWorld(true); s.attach(horno.userData.luz); s.attach(loc.userData.foco); // las luces nunca se ocultan: si cambia su número, todo se recompila

  /* ---- tamaño y calidad ---- */
  let ancho = 1, alto = 1, k = 1, nivel = 0; const DPR = [2, 1.6, 1.25, 1, .8];
  function mide() { ancho = cv.clientWidth; alto = cv.clientHeight; const as = ancho / alto; r.setPixelRatio(Math.min(devicePixelRatio, DPR[nivel])); r.setSize(ancho, alto, false); cam.aspect = as; const bajo = as < 1 ? lim((740 - alto) / 140) : 0; k = lim(.93 / as, 1, 2.05) * (1 + bajo * .16); const v = as < 1; cam.setViewOffset(ancho, alto, v ? 0 : -ancho * .19, v ? alto * (.15 + bajo * .055) : 0, ancho, alto); cam.updateProjectionMatrix(); fu.as.value = as; fu.ce.value.set(v ? .5 : .69, v ? .65 + bajo * .05 : .5); medidas(); }
  let topes = []; function medidas() { const y = scrollY; topes = secs.map((e) => { const q = e.getBoundingClientRect(); return [q.top + y, q.height]; }); }
  addEventListener("resize", mide); new ResizeObserver(medidas).observe(document.body);
  function avance() { const y = scrollY, h = innerHeight; let i = 0; while (i < topes.length - 1 && y >= topes[i + 1][0]) i++; const [t, a] = topes[i], fijo = Math.max(1, a - h); return { i, l: lim((y - t) / fijo), p: Math.min(topes.length - 1, i + lim((y - t - fijo) / h)) }; }

  /* ---- interacción ---- */
  let fuego = 0, fuegoMeta = 0, jalaMano = 0, jalaMeta = 0, vel = 0, giro = 0, giroV = 0, tilt = 0, bajaS = 1, sacude = 0, corte = 0, cortando = false, orilla = 0, luzL = 0, antoAct = null, antoT = 0, lado = 0;
  const enciende = () => { if (!fuegoMeta) { fuegoMeta = 1; document.body.classList.add("encendido"); dispatchEvent(new CustomEvent("suena", { detail: "horno" })); } };
  addEventListener("pointerdown", enciende, { once: true }); addEventListener("keydown", enciende, { once: true }); setTimeout(enciende, quieto ? 0 : 2000);
  const asa = document.getElementById("asa"); let y0 = null, movio = false;
  asa.addEventListener("pointerdown", (e) => { y0 = e.clientY; movio = false; asa.setPointerCapture(e.pointerId); asa.classList.add("tomada"); });
  asa.addEventListener("pointermove", (e) => { if (y0 === null) return; const d = y0 - e.clientY; if (Math.abs(d) > 6) movio = true; jalaMano = lim(d / (innerHeight * .34), 0, 1.08); });
  const suelta = () => { if (y0 === null) return; y0 = null; asa.classList.remove("tomada"); if (jalaMano > .8) { jalaMano = 1; asa.classList.add("hecha"); } else jalaMano = 0; };
  asa.addEventListener("pointerup", suelta); asa.addEventListener("pointercancel", suelta);
  asa.addEventListener("click", () => { if (movio) return; jalaMano = jalaMano > .5 ? 0 : 1; asa.classList.toggle("hecha", jalaMano > .5); });
  pz.hebras.alRomper = (q) => { pz.hebras.empuja((q.f % 1 - .5) * 2.4, 1.2, 0); dispatchEvent(new CustomEvent("suena", { detail: "hebra" })); };
  document.querySelectorAll("[data-gira]").forEach((el) => { let x = null, x1; el.addEventListener("pointerdown", (e) => { if (e.target.closest("button,a,input,label,textarea")) return; x = x1 = e.clientX; }); el.addEventListener("pointermove", (e) => { if (x === null) return; const d = e.clientX - x1; x1 = e.clientX; giroV = d * .012 / .016; giro += d * .008; }); const f = (e) => { if (x === null) return; const d = x1 - x; x = null; if (el.dataset.gira === "elige" && Math.abs(d) > 46) dispatchEvent(new CustomEvent("desliza", { detail: { que: el.dataset.que, n: d < 0 ? 1 : -1 } })); }; el.addEventListener("pointerup", f); el.addEventListener("pointercancel", f); el.addEventListener("pointerleave", f); });

  function ponAntojo() { const id = E.antojo + "|" + (E.sabor || ""); if (antoAct && antoAct.id === id) return; if (antoAct) W.libera(antoAct.g); const g = W.antojo(E.antojo, E.sabor); postre.add(g); antoAct = { id, g }; antoT = quieto ? 9 : 0; }
  let sartenAnt = false;
  function estado() { if (E.sarten && !sartenAnt) { bajaS = quieto ? 0 : 1; } sartenAnt = E.sarten; pz.orilla(E.orilla); ponAntojo(); const h = E.antojo === "helado" ? E.sabor : "Vainilla"; hilo.u.uHA.value.set(h === "Chocolate" ? "#6b3416" : "#fff3dc"); hilo.u.uHB.value.set(h === "Vainilla" ? "#fff3dc" : "#6b3416"); }
  addEventListener("estado", estado); estado();
  window.Escena = { corte() { if (corte < .01) { cortando = true; dispatchEvent(new CustomEvent("suena", { detail: "corte" })); } }, une() { cortando = false; }, get info() { return { fps: fpsM, nivel, llamadas: r.info.render.calls, tri: r.info.render.triangles }; } };

  /* ---- cuadro ---- */
  const cp = new T.Vector3(), cm = new T.Vector3(), t3 = new T.Vector3(), azul = new T.Color("#bcd4ff"), calido = new T.Color("#fff0d8"); let ps = null, tA = performance.now(), t = 0, fpsM = 60, malos = 0, buenos = 0, estAnt = null, listo = false;
  function cuadro(ahora) {
    const real = (ahora - tA) / 1000; tA = ahora; const dt = Math.min(.05, Math.max(.001, real)); if (!window.CONGELA) requestAnimationFrame(cuadro);
    if (document.hidden || document.body.classList.contains("con-hoja") && listo) return;
    t += dt;
    if (real < .2 && t > 2) { fpsM += (1 / Math.max(real, .004) - fpsM) * .04; if (fpsM < 42) malos += dt; else malos = 0; if (malos > 1.2 && nivel < DPR.length - 1) { nivel++; malos = 0; if (nivel === 3) { r.shadowMap.autoUpdate = false; sol.shadow.intensity = 0; } mide(); } }
    const { i, l, p: pr } = avance(); if (ps === null || quieto) ps = quieto ? Math.round(pr) : pr; else ps += (pr - ps) * (1 - Math.exp(-7 * dt)); if (Math.abs(pr - ps) > 1.6) ps = pr - Math.sign(pr - ps) * .9;
    const a = Math.floor(ps), b = Math.min(CAM.length - 1, a + 1), w = suave(ps - a), A = CAM[a], B = CAM[b], viaja = A.y !== B.y ? Math.sin(w * Math.PI) : 0;
    cp.copy(A.p).multiplyScalar(k); cp.y += A.y; t3.copy(B.p).multiplyScalar(k); t3.y += B.y; cp.lerp(t3, w); cm.set(0, mez(A.y + A.m, B.y + B.m, w), 0);
    cp.z = mez(cp.z, 4.6, viaja * .75); cp.x += viaja * 1.5; cp.y = mez(cp.y, cm.y + .3, viaja * .7);
    sacude *= Math.exp(-6 * dt); if (!quieto) { cp.x += Math.sin(t * 47) * .09 * sacude + Math.sin(t * .4) * .06; cp.y += Math.sin(t * 61) * .12 * sacude + Math.sin(t * .53) * .04; }
    lado = hacia(lado, E.antojo === "helado" ? 0 : cam.aspect < 1 ? 1.3 : 1.9, 5, dt); const lx = lado * lim(1.35 - Math.abs(ps - 5) * 1.35); cp.x += lx; cm.x += lx;   // el cono queda a un lado y el antojo al centro
    cam.position.copy(cp); cam.lookAt(cm); cam.rotation.z += viaja * .05;
    fu.a.value.copy(A.a).lerp(B.a, w); fu.b.value.copy(A.b).lerp(B.b, w); fu.pt.value = mez(A.pt, B.pt, w); fu.t.value = t; const frio = mez(A.f, B.f, w); fu.ca.value = 1 - frio;

    /* fuego y jalón */
    if (ps > .35) enciende(); fuego = hacia(fuego, fuegoMeta, 1.1, dt); const enHorno = lim(1 - ps * 1.15);
    horno.userData.rojo.emissiveIntensity = (.35 + fuego * 1.5 + Math.sin(t * 9) * .08 * fuego) * (.25 + enHorno); horno.userData.luz.intensity = (3 + fuego * 26 + Math.sin(t * 11) * 1.5 * fuego) * enHorno; horno.position.y = -(1 - enHorno) * 7;
    const luzG = mez(.10 + fuego * .75, 1, lim(ps * 1.4)); s.environmentIntensity = .75 * luzG; sol.intensity = 2.5 * luzG * mez(1, .45, lim(1 - Math.abs(ps - 6)) * (1 - luzL * .5)); sol.color.copy(calido).lerp(azul, frio * .7); contra.intensity = 1.1 * luzG;
    /* la pizza: una sola, cambia de estación cuando nadie la ve */
    const est = ps < 1.5 ? "A" : ps < 3.5 ? "B" : ps < 5.5 ? "C" : "F";
    if (est !== estAnt) { if (est === "A" || est === "C") pz.elige("pepperoni", true); else pz.elige(est === "F" && E.pizzaCaja || E.pizza, true); pz.pull = 0; vel = 0; giro = 0; estAnt = est; }
    if (est === "B") pz.elige(E.pizza); else if (est === "F") pz.elige(E.pizzaCaja || E.pizza);
    let meta = 0; const mov = !quieto;
    if (est === "A") { meta = Math.max(ps >= 1 ? 1 : i === 1 ? l : 0, ps > .9 ? jalaMano : 0); if (quieto && i === 1) meta = 1; pz.g.position.set(0, 0, 0); pz.g.rotation.set(.12, mez(0, 0, 0), 0); pz.g.scale.setScalar(1); pz.u.uMelt.value = Math.max(suave((fuego - .25) / .7), lim(ps * 2)); pz.u.uHervor.value = fuego * (1 - lim(ps * 1.4)); }
    else {
      pz.u.uMelt.value = 1; pz.u.uHervor.value = est === "B" ? .25 : 0; const ar = lim(ps - 2);
      if (est === "B") { meta = E.orilla ? .26 * ar : 0; if (mov) { giro += (giroV * .016 * 0 + .09 * dt); } pz.g.position.set(0, Y.B - (E.orilla ? .35 * ar : 0), 0); pz.g.rotation.set(mez(1.12, .80, ar), 0, 0); pz.g.scale.setScalar(.95); if (ar > .5 && E.orilla) giro = hacia(giro, 0, 4, dt); }
      if (est === "C") { pz.g.position.set(0, Y.C + .95, -1.75); pz.g.rotation.set(1.15, 0, 0); pz.g.scale.setScalar(.80); }
      if (est === "F") { pz.g.position.set(0, Y.F + .06, 0); pz.g.rotation.set(0, 0, 0); pz.g.scale.setScalar(.86); giro = 0; }
    }
    if (quieto) pz.pull = meta; else { const n = Math.ceil(dt / .008); for (let q = 0; q < n; q++) { const d = dt / n; vel += ((meta - pz.pull) * 62 - vel * 11) * d; pz.pull = Math.max(0, pz.pull + vel * d); } if (Math.abs(vel) > .25) pz.hebras.empuja(Math.sin(t * 13) * vel * 12 * dt, -vel * 6 * dt, 0); }
    pz.eje.rotation.y = pz.base + (est === "A" ? 0 : giro);
    orilla = hacia(orilla, E.orilla && (est === "B" || est === "F") ? 1 : 0, 5, dt); pz.u.uOrilla.value = orilla * (1 + .12 * Math.sin(t * 3) * (mov ? 1 : 0));
    const cs = E.sarten && est === "B"; if (cs) { sarten.visible = true; if (bajaS > 0) { const an = bajaS; bajaS = Math.max(0, bajaS - dt * 2.3); if (an > 0 && bajaS === 0) { sacude = 1; if (navigator.vibrate) try { navigator.vibrate(35); } catch (_) { /* sin vibración */ } dispatchEvent(new CustomEvent("suena", { detail: "sarten" })); pz.hebras.empuja(0, 3, 0); } } const q = bajaS * bajaS; sarten.position.set(0, -.06 - q * 7, 0); sarten.rotation.set(q * 1.1, -.5, q * .6); sarten.userData.tick(t); } else sarten.visible = false;
    pz.tick(dt, t);
    vap.position.copy(pz.g.position); vap.userData.uT.value = t; vap.userData.uA.value = (quieto ? .1 : .2) * (est === "A" ? fuego : est === "F" ? 1 - corte : 1); vap.visible = est !== "C" || ps < 4.6;

    /* hilo: la punta va delante de la cámara */
    const cae = ps < 1 ? suave((pz.pull - .45) * 1.8) * 1.1 : 0, yT = ps < 1 ? .25 - cae * 3 : cm.y - 3.6 * k; let sm = hilo.sEn(yT); if (ps < 1 && cae <= 0) sm = 0;
    const lazo = est === "C" && ps <= 4.3 ? (i === 4 || ps >= 4 ? suave(.15 + l * 1.6 + (ps > 4 ? 1 : 0)) : 0) : 1; if (ps > 3.6 && ps <= 4.3) { const s0 = hilo.sEn(Y.C + .8), s1 = hilo.sEn(-30.4); sm = mez(Math.min(sm, s0), s1, quieto ? 1 : lazo); }
    if (ps > 6.7) sm = hilo.len + 1; hilo.u.uCrece.value = hacia(hilo.u.uCrece.value, sm, 6, dt); hilo.u.uT.value = quieto ? 0 : t; hilo.u.uVib.value = Math.min(1, viaja * .6 + sacude);

    /* combo */
    const ll = quieto ? 1 : lazo; ref.position.set(mez(4.5, 1.05, ll), -1.5, 1.35); ref.rotation.set(0, (1 - ll) * 4 - .12 + (quieto ? 0 : Math.sin(t * .6) * .22), (1 - ll) * -.5); for (const q in lados) { const g = lados[q], si = E.lado === q; g.visible = si; g.position.set(mez(-4.5, -.62, ll), -1.45, .5); g.rotation.set(.12, .28 + (1 - ll) * 1.5, 0); g.scale.setScalar(.92); }
    /* antojos */
    antoT += dt; if (antoAct) { const q = lim(antoT / .7), e = quieto ? 1 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 7), alto2 = /sundae|malteada/.test(E.antojo); antoAct.g.position.set(E.antojo === "helado" ? 0 : cam.aspect < 1 ? 1.3 : 1.9, -1.35 + (alto2 ? .2 : .1) + (cam.aspect < 1 ? .3 : 0), .7 + (1 - e) * 2.4); antoAct.g.scale.setScalar(Math.max(.001, e) * (alto2 ? 1.16 : 1.12)); antoAct.g.rotation.set(alto2 ? .08 : .34, .35 + (quieto ? 0 : Math.sin(t * .5) * .35) + (1 - e) * 3 + (ps > 4.5 && ps < 5.5 ? giro : 0), 0); }
    if (ps > 4.5 && ps < 5.5) giro *= .96; const hel = E.antojo === "helado"; cono.visible = Math.abs(cam.position.y - Y.D) < 9; 
    /* local y caja */
    luzL = hacia(luzL, ps > 5.75 && ps < 6.8 ? (window.ABIERTO ? 1 : .16) : 0, 2.6, dt); loc.userData.luz(luzL); loc.rotation.y = quieto ? 0 : Math.sin(t * .35) * .10;
    if (cortando) corte = quieto ? 1 : Math.min(1, corte + dt * 1.1); else corte = hacia(corte, 0, 5, dt); const ec = corte < .001 ? 0 : 1 - Math.pow(1 - lim(corte * 1.8), 3) * Math.cos(corte * 11); hilo.u.uCorte.value = lim(ec, 0, 1.25); const ct = suave((corte - .42) / .5); box.userData.tapa.rotation.x = mez(-1.95, 0, ct); 
    for (const [g, y] of grupos) g.visible = Math.abs(cam.position.y - (g === horno ? 0 : y)) < 10.5 * Math.max(1, k * .8) && (g !== horno || enHorno > .02) && (g !== box || ps > 6.12);
    sol.target.position.copy(cm); sol.position.set(cm.x - 2.6, cm.y + 7, 4.2); contra.target.position.copy(cm); contra.position.set(3.5, cm.y + 2.5, -5);
    r.render(s, cam);
    if (!listo) { listo = true; document.body.classList.add("con3d"); dispatchEvent(new Event("mundo-listo")); }
    /* la agarradera sigue a la rebanada */
    if (ps > .55 && ps < 1.6) { const a2 = Math.PI / 8; t3.set(Math.cos(a2) * 1.55, .25, -Math.sin(a2) * 1.55).applyMatrix4(pz.Ms).applyMatrix4(pz.eje.matrixWorld).project(cam); asa.style.transform = `translate(${(t3.x * .5 + .5) * ancho}px,${(-t3.y * .5 + .5) * alto}px) translate(-50%,-50%)`; }
    if (ps > .5 && ps < 1.6 && Math.abs(pz.pull - jAnt) > .004) { jAnt = pz.pull; tit.style.setProperty("--j", Math.min(1.15, jAnt).toFixed(3)); }
    asa.classList.toggle("ver", ps > .8 && ps < 1.25 && !(i === 1 && l > .6));
  }
  let jAnt = -1; const tit = document.querySelector("#jalon h2"); mide(); window.CUADRO = cuadro; requestAnimationFrame((q) => { tA = q; cuadro(q); });
  const ocioso = window.requestIdleCallback || ((f) => setTimeout(f, 400)); ocioso(() => { PIZZAS.flatMap((p) => p.capas || []).forEach((c) => pz.malla(c)); const v = []; s.traverse((o) => { if (!o.visible) { v.push(o); o.visible = true; } }); r.compileAsync(s, cam).catch(() => {}); s.traverse((o) => [].concat(o.material || []).forEach((m) => { if (m.map) r.initTexture(m.map); })); v.forEach((o) => { o.visible = false; }); W.cargaComida().then(() => s.traverse((o) => [].concat(o.material || []).forEach((m) => { for (const k of [m.map, m.normalMap, m.emissiveMap]) if (k && k.image) r.initTexture(k); }))); });
}
inicia().catch((e) => { console.warn("Sin 3D:", e); document.body.classList.remove("con3d"); document.body.classList.add("sin3d"); });
