// El local: fachada, calle, salón, mostrador, refrigerador y mesa. Tomado de las fotos del negocio.
import * as T from '../vendor/three.js';
import { C, mat, luz, caja, gallina, texto, lienzo, halo, azar, trazo, veta } from './base.js';

const FD = 'italic 900 ', FF = 'px Montserrat';

export function construirLocal() {
  const raiz = new T.Group(), enciende = []; // enciende: funciones (0..1) que prenden el letrero por partes
  const calle = new T.Group(), adentro = new T.Group(); raiz.add(calle, adentro);
  const piedra = mat(0x8b8a88, { roughness: .8 }), alu = mat(0x9b9da2, { metalness: .7, roughness: .38 }), negro = mat(0x101014, { roughness: .6 });

  // ---------- Fachada
  const lam = new T.InstancedMesh(new T.BoxGeometry(9, .155, .06), mat(0x1c1d24, { roughness: .5, metalness: .25 }), 18), M = new T.Matrix4();
  for (let i = 0; i < 18; i++) lam.setMatrixAt(i, M.makeTranslation(0, 3.42 + i * .17, .1)); calle.add(lam);
  caja(9, 3.1, .1, negro, 0, 4.9, 0, calle); caja(2.05, 2.4, .1, mat(0x1c1d24, { roughness: .5 }), -3.35, 7.5, 0, calle);
  const am = mat(0xf5a800, { roughness: .55 });
  caja(.32, 5.5, .3, am, -4.5, 6.05, .1, calle); caja(2.3, .32, .3, am, -3.5, 8.7, .1, calle); caja(.3, 2.2, .3, am, -2.35, 7.6, .1, calle); caja(6.95, .22, .3, am, 1.12, 6.55, .1, calle);
  [[C.verde, 5.15], [C.naranja, 4.98], [0x9c1220, 4.81]].forEach(([c, y]) => caja(8.6, .055, .05, mat(c, { emissive: c, emissiveIntensity: .35 }), .2, y, .17, calle));
  caja(9.2, .55, 1.0, mat(0x6b0a14, { roughness: .55 }), 0, 3.12, .32, calle);

  // Letrero
  const let3d = new T.Group(); let3d.position.set(-1.75, 0, .3); calle.add(let3d);
  const reflejo = new T.Group(); reflejo.scale.y = -1; calle.add(reflejo);
  const canto = mat(0x2a2a30, { roughness: .4 });
  const pon = (geo, color, x, y, i, z = 0) => {
    const m = new T.MeshBasicMaterial({ color: 0x222226, toneMapped: false }), o = new T.Mesh(geo, [m, canto]); o.position.set(x, y, z); let3d.add(o);
    const r = new T.Mesh(geo, m); r.position.set(x - 1.75, y, .3); reflejo.add(r);
    const on = new T.Color(color), off = new T.Color(0x24242a).lerp(on, .1); enciende.push([i, (v) => m.color.lerpColors(off, on, v)]);
  };
  const c1 = texto('CRISPY', 1.0, .1, -.015), c2 = texto('CLUB', .86, .1, -.015);
  c1.geos.forEach((g, i) => pon(g, 0xffffff, 0, 5.05, i)); c2.geos.forEach((g, i) => pon(g, 0xffcf12, .82, 4.32, 6 + i));
  const gl = gallina(2.15 / 110), ex = (s, d = .1) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 });
  const gx = c1.ancho - .12;
  pon(ex(gl.aro), 0xffffff, gx, 4.0, 10); pon(ex(gl.cresta), 0xf0141f, gx, 4.0, 11); pon(ex(gl.pico), 0xffcf12, gx + .03, 4.0, 12, .02); pon(ex(gl.ojo), 0xffffff, gx, 4.0, 11);
  const pf = texto('POLLO FRITO', .24, .04, .1); const px = 1.0;
  pf.geos.forEach((g, i) => pon(g, 0xffffff, px, 3.78, 13 + i * .15));
  [[px - .75, .5, 0xe0141f], [px + pf.ancho + .2, .5, 0xe0141f]].forEach(([x, w, c]) => pon(new T.BoxGeometry(w, .07, .04), c, x + w / 2 - .1, 3.87, 14));
  const ha = [halo(0xbfd0ff, 6.2, 2.6, 0), halo(0xffc020, 3.6, 1.6, 0), halo(0xdfe6ff, 3, 3.2, 0)];
  ha[0].position.set(.45, 5.4, .22); ha[1].position.set(.5, 4.6, .23); ha[2].position.set(gx - .75, 5.05, .22); calle.add(...ha);
  enciende.push([3, (v) => { ha[0].material.opacity = v * .5; }], [8, (v) => { ha[1].material.opacity = v * .34; }], [11, (v) => { ha[2].material.opacity = v * .42; }]);

  // Lona de combos (precios del menú)
  const lona = lienzo(2048, 190, (g, w, h) => {
    g.fillStyle = '#fff3dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8121c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(360, 0); g.quadraticCurveTo(300, 90, 370, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#f7a80d'; g.beginPath(); g.moveTo(w, 0); g.lineTo(w - 230, 0); g.quadraticCurveTo(w - 290, 100, w - 220, h); g.lineTo(w, h); g.fill();
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = FD + 62 + FF; g.fillText('COMBOS', 170, 88); g.fillStyle = '#ffd21c'; g.font = FD + 38 + FF; g.fillText('DE POLLO', 170, 134);
    g.fillStyle = '#8d0c14'; g.font = FD + 32 + FF; g.fillText('MÁS SABOR', w - 115, 88); g.fillStyle = '#fff'; g.fillText('EN CADA', w - 115, 122); g.fillText('COMBO', w - 115, 156);
    window.CRISPY.menu[0].items.forEach((it, i) => {
      const x = 485 + i * 228; g.fillStyle = '#23232a'; g.font = FD + 25 + FF; g.fillText(i ? 'COMBO' : 'PIEZA', x, 42); g.fillStyle = '#c8121c'; g.font = FD + 40 + FF; g.fillText(i ? it.pz + ' PZ' : '1 PZ', x, 84);
      g.beginPath(); g.roundRect(x - 62, 102, 124, 60, 30); g.fill(); g.fillStyle = '#fff'; g.font = FD + 40 + FF; g.fillText('$' + it.precio, x, 147);
    });
  });
  const lo = new T.Mesh(new T.PlaneGeometry(7, .62), new T.MeshBasicMaterial({ map: lona })); lo.position.set(0, 2.52, .28); calle.add(lo);
  // columnas y cancelería
  [[-4.1, .8], [1.55, .55], [4.1, .8]].forEach(([x, w]) => caja(w, 2.9, .35, piedra, x, 1.4, .06, calle)); caja(9, .16, .5, piedra, 0, .08, .1, calle);
  caja(9, .1, .3, alu, 0, 2.2, .08, calle);
  const vid = new T.MeshStandardMaterial({ color: 0xbfd4dd, transparent: true, opacity: .1, roughness: .05, metalness: .6, depthWrite: false });
  const ventana = (x0, x1, n) => { const w = (x1 - x0) / n; for (let i = 0; i <= n; i++) caja(.06, 2.1, .1, alu, x0 + i * w, 1.15, .08, calle); for (let i = 0; i < n; i++) { const v = new T.Mesh(new T.PlaneGeometry(w, 2.05), vid); v.position.set(x0 + (i + .5) * w, 1.15, .08); calle.add(v); } };
  ventana(-3.7, -1.1, 2); ventana(1.85, 3.7, 2);
  // puertas que se abren
  const puertas = [-1, 1].map((s) => {
    const p = new T.Group(); p.position.set(s * 1.0, 0, .08); const w = .98, c = -s * w / 2;
    caja(.07, 2.1, .06, alu, 0, 1.15, 0, p); caja(.07, 2.1, .06, alu, -s * w, 1.15, 0, p); caja(w, .1, .06, alu, c, .16, 0, p); caja(w, .08, .06, alu, c, 2.16, 0, p); caja(.03, .5, .1, alu, -s * (w - .1), 1.1, .05, p);
    const v = new T.Mesh(new T.PlaneGeometry(w, 2), vid); v.position.set(c, 1.15, 0); p.add(v); calle.add(p); return [p, s];
  });
  // ABIERTO en neón
  const ab = new T.Mesh(new T.PlaneGeometry(.62, .3), new T.MeshBasicMaterial({ transparent: true, map: lienzo(256, 124, (g) => { g.shadowBlur = 16; g.lineWidth = 5; g.strokeStyle = '#7d4bff'; g.shadowColor = '#7d4bff'; g.beginPath(); g.ellipse(128, 62, 112, 48, 0, 0, 7); g.stroke(); g.font = FD + 38 + FF; g.textAlign = 'center'; g.fillStyle = '#ffb199'; g.shadowColor = '#ff3b1f'; g.fillText('ABIERTO', 126, 76); g.fillText('ABIERTO', 126, 76); }) })); ab.position.set(1.32, 1.75, .12); calle.add(ab);

  // Calle, banqueta y vecinos
  const adoq = lienzo(512, 512, (g) => { g.fillStyle = '#26262b'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const v = 58 + azar(-16, 18) | 0; g.fillStyle = `rgb(${v},${v},${v + 5})`; g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28, 6); g.fill(); } }, [9, 9]);
  const suelo = new T.Mesh(new T.PlaneGeometry(40, 22), new T.MeshStandardMaterial({ map: adoq, roughness: .42, metalness: .1, transparent: true, opacity: .9 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, -.12, 13.4); calle.add(suelo);
  caja(40, .14, 2.3, mat(0x77767a, { roughness: .9 }), 0, -.07, 1.3, calle); caja(40, .16, .16, mat(0x4d4c50), 0, -.08, 2.5, calle);
  caja(7, 5.6, 1, mat(0x40121a), -8.2, 2.8, -.2, calle); caja(4.5, 2.4, .1, mat(0x5a4a4c, { roughness: .5 }), -7.2, 1.2, .35, calle); caja(8, 6.4, 1, mat(0x16294f), 8.65, 3.2, -.2, calle);
  reflejo.position.y = -.24;
  const brillo = halo(0xffb84a, 8, 5, .22); brillo.rotation.x = -Math.PI / 2; brillo.position.set(0, .015, 2); calle.add(brillo);

  // ---------- Salón
  const loza = lienzo(512, 512, (g) => { g.fillStyle = '#a9a7a4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${azar() > .5 ? '255,255,255' : '90,88,86'},${azar(.02, .08)})`; g.lineWidth = azar(1, 5); g.beginPath(); const y = azar(0, 512), x = azar(0, 512); g.moveTo(x, y); g.lineTo(x + azar(60, 200), y + azar(-20, 40)); g.stroke(); } g.strokeStyle = '#77746f'; g.lineWidth = 4; g.strokeRect(0, 0, 512, 512); }, [9, 9]);
  const piso = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshStandardMaterial({ map: loza, roughness: .3, color: 0xa39c96 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, -4.4); piso.receiveShadow = true; adentro.add(piso);
  const techoT = lienzo(256, 256, (g) => { g.fillStyle = '#d9d4cc'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a7a199'; g.lineWidth = 7; g.strokeRect(0, 0, 256, 256); }, [8, 8]);
  const techo = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshStandardMaterial({ map: techoT, roughness: 1, emissive: 0x8a7a66, emissiveMap: techoT, emissiveIntensity: .16, color: 0x9c948a })); techo.rotation.x = Math.PI / 2; techo.position.set(0, 3.3, -4.4); adentro.add(techo);
  caja(.1, 3.3, 9, mat(0xa50d1a, { roughness: .6 }), -4.45, 1.65, -4.4, adentro); // muro rojo
  caja(.1, 3.3, 9, mat(0x9b9894, { roughness: .85 }), 4.45, 1.65, -4.4, adentro);
  const azul = lienzo(512, 256, (g) => { g.fillStyle = '#c9c6c1'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#a5a29d'; g.lineWidth = 3; for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 32, 64, 32); }, [3, 2]);
  const fondo = new T.Mesh(new T.PlaneGeometry(9, 3.3), new T.MeshStandardMaterial({ map: azul, roughness: .34, color: 0x57504b })); fondo.position.set(0, 1.65, -8.6); adentro.add(fondo);
  caja(8.8, .95, .5, mat(0x18181d, { roughness: .8 }), 0, 2.85, -6.15, adentro);

  // Mostrador
  const mos = new T.Group(); mos.position.set(.1, 0, -5.4); adentro.add(mos);
  const cep = lienzo(512, 256, (g) => { g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 1500; i++) { const v = azar(90, 200) | 0; g.fillStyle = `rgba(${v},${v},${v},${azar(.05, .3)})`; g.fillRect(azar(-200, 512), azar(0, 256), azar(60, 420), azar(.5, 1.6)); } }, [5, 1]);
  const acero = new T.MeshStandardMaterial({ color: 0xb9bcc4, metalness: 1, roughness: .62, roughnessMap: cep, bumpMap: cep, bumpScale: .25, envMapIntensity: 2.3 });
  const tapa = caja(7, .09, 1.15, acero, 0, 1.055, 0, mos); tapa.receiveShadow = true; caja(6.8, 1, .85, mat(0x17171b, { roughness: .35 }), 0, .5, -.05, mos);
  const led = caja(6.8, .03, .02, new T.MeshBasicMaterial({ color: 0xffb21c }), 0, .985, .45, mos); led.name = 'led';
  const h2 = halo(0xff9d12, 7.6, 1.1, .5); h2.position.set(0, .8, .46); mos.add(h2);
  [[C.verde, .46], [C.naranja, .34], [C.rojo, .22]].forEach(([c, y]) => caja(6.8, .06, .02, mat(c), 0, y, .4, mos));
  const lm = new T.Group(); [texto('CRISPY', .38, .04), texto('CLUB', .34, .04)].forEach((t, i) => t.geos.forEach((g) => { const o = new T.Mesh(g, i ? mat(0xffc20e, { emissive: 0xffc20e, emissiveIntensity: .25 }) : mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: .2 })); o.position.set(i ? .3 : 0, i ? .24 : .54, .42); lm.add(o); })); lm.position.x = .35; calle.userData.logo = lm; mos.add(lm);

  // Pantallas del menú (encima del mostrador)
  const pantalla = (cats, tit, sub, x) => {
    const t = lienzo(768, 432, (g, w, h) => {
      g.fillStyle = '#eef3f8'; g.fillRect(0, 0, w, h); g.fillStyle = '#15151a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 128); g.bezierCurveTo(500, 88, 260, 168, 0, 112); g.fill();
      g.font = FD + 58 + FF; g.fillStyle = '#fff'; g.fillText(tit, 34, 62); g.font = FD + 36 + FF; g.fillStyle = '#ffc20e'; g.fillText(sub, 60, 102);
      const its = cats.flatMap((c) => window.CRISPY.menu.find((m) => m.id === c).items); const col = its.length > 7 ? 2 : 1, fil = Math.ceil(its.length / col), dy = 270 / fil;
      its.forEach((it, i) => { const cx = (i / fil | 0) * w / 2, y = 176 + (i % fil) * dy, fin = cx + w / col - 34; g.font = '700 ' + Math.min(25, dy * .6) + 'px Figtree'; g.fillStyle = '#23232a'; g.fillText(it.nombre, cx + 34, y); g.textAlign = 'right'; g.fillStyle = '#c8121c'; g.font = FD + Math.min(29, dy * .7) + FF; g.fillText('$' + it.precio, fin, y); g.textAlign = 'left'; });
    });
    const p = new T.Mesh(new T.PlaneGeometry(1.75, .98), new T.MeshBasicMaterial({ map: t })); p.position.set(x, 2.78, -5.8); p.rotation.x = .12; adentro.add(p); caja(1.82, 1.05, .05, negro, x, 2.78, -5.84, adentro).rotation.x = .12;
  };
  pantalla(['bebidas', 'helados', 'frost'], 'BEBIDAS', 'Y POSTRES', -2.1); pantalla(['hamburguesas', 'snacks', 'guarniciones'], 'HAMBURGUESAS', 'Y COMPLEMENTOS', 0); pantalla(['combos'], 'COMBOS', 'DE POLLO', 2.1);

  // Lámparas
  const perfil = [[.02, .2], [.16, .19], [.3, .13], [.34, .05], [.33, -.02]], liso = (p) => new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q, 0))).getPoints(18).map((q) => new T.Vector2(Math.max(0, q.x), q.y)), gLam = new T.LatheGeometry(liso(perfil), 40), gDif = new T.LatheGeometry(liso([[.33, -.02], [.32, -.09], [.24, -.14], [0, -.15]]), 40);
  const lampara = (x, y, z, s = 1, cab = mat(0xe8e6e2, { side: T.DoubleSide, roughness: .4 })) => { const g = new T.Group(); g.add(new T.Mesh(gLam, cab), new T.Mesh(gDif, new T.MeshBasicMaterial({ color: 0xffb42a, side: T.DoubleSide }))); caja(.014, 2, .014, cab, 0, 1.18, 0, g); const h = halo(0xff9f1a, 1.5, 1.2, .5); h.position.z = .1; g.add(h); g.position.set(x, y, z); g.scale.setScalar(s); adentro.add(g); return g; };
  lampara(-1.0, 2.16, -4.75, .9); lampara(1.35, 2.16, -4.75, .9); lampara(-3.05, 2.0, -2.7, .8, mat(0x9c1420, { side: T.DoubleSide, roughness: .35 }));
  [[-2.5, -1.4], [0, -1.4], [2.5, -1.4], [0, -3.2], [2.7, -3.2]].forEach(([x, z]) => { const d = new T.Mesh(new T.CircleGeometry(.14, 20), new T.MeshBasicMaterial({ color: 0xffffff })); d.rotation.x = Math.PI / 2; d.position.set(x, 3.29, z); adentro.add(d); });

  // Muro rojo: gallina de neón y cuadros
  const neon = new T.Group(); neon.position.set(-4.36, 1.55, -3.6); neon.rotation.y = Math.PI / 2; adentro.add(neon);
  const tubo = (d, c) => { const pts = trazo(d, 1.25 / 110, 110).getPoints(10).map((p) => new T.Vector3(p.x - .62, p.y - .1, .06)).filter((p, i, a) => p.distanceTo(a[(i + 1) % a.length]) > .004);  const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 140, .014, 7, true), new T.MeshBasicMaterial({ color: c })); neon.add(m); };
  tubo('M1 101 C14 92 24 80 28 62 C30 51 33 44 41 38 C60 28 76 34 82 41 C86 46 87 52 87 60 C87 72 70 85 74 107 C66 108 62 103 50 104 C35 105 15 109 1 101 Z', 0xffe36a);
  tubo('M48 33 C39 26 41 18 49 19 C53 20 55 22 57 24 C55 13 57 7 64 8 C71 9 72 16 69 26 C73 20 79 17 83 21 C88 26 83 33 78 36 C68 30 58 30 48 33 Z', 0xffe36a); tubo('M85 55 C93 57 99 64 100 73 C93 72 88 73 83 75 C84 70 87 66 85 55 Z', 0xffe36a); tubo('M61 53 C61 46 71 46 71 53 C71 60 61 60 61 53 Z', 0xffe36a);
  const hn = halo(0xffb52a, 2.6, 2.6, .55); hn.position.set(0, .5, .04); neon.add(hn);
  const cuadro = lienzo(300, 440, (g, w, h) => { g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; [['GOOD', '#23232a'], ['CHICKEN', '#c8121c'], ['GOOD', '#23232a'], ['MOOD', '#c8121c']].forEach(([t, c], i) => { g.fillStyle = c; g.font = '900 italic ' + (t.length > 5 ? 50 : 66) + FF; g.fillText(t, w / 2, 130 + i * 70); }); });
  const cq = new T.Mesh(new T.PlaneGeometry(.75, 1.1), new T.MeshStandardMaterial({ map: cuadro, roughness: .5 })); cq.rotation.y = Math.PI / 2; cq.position.set(-4.36, 1.85, -1.5); adentro.add(cq); caja(.04, 1.18, .83, negro, -4.385, 1.85, -1.5, adentro);

  // Mesa alta (postres)
  const mad = veta(); { const g = mad.image.getContext('2d'); for (let i = 0; i < 6; i++) { g.fillStyle = ['#ffd08018', '#5a2c0820', '#ffffff0c'][i % 3]; g.fillRect(0, i * 86, 512, 80); g.fillStyle = '#24130699'; g.fillRect(0, i * 86 + 81, 512, 5); } }
  const mesa = new T.Group(); mesa.position.set(-3.05, 0, -2.7); adentro.add(mesa); const tm = caja(1.1, .06, 1.1, new T.MeshStandardMaterial({ map: mad, roughness: .5 }), 0, 1.07, 0, mesa); tm.receiveShadow = true;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => caja(.05, 1.05, .05, negro, a * .48, .52, b * .48, mesa));
  // planta de la entrada
  const hoja = mat(0x1d5a2c, { side: T.DoubleSide, roughness: .5 }); for (let i = 0; i < 15; i++) { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.13, .3, 0, .75); s.quadraticCurveTo(-.13, .3, 0, 0); const h = new T.Mesh(new T.ShapeGeometry(s, 6), hoja); h.position.set(-1.45, .5, -.6); h.rotation.set(azar(.2, .9), azar(0, 6.3), 0, 'YXZ'); adentro.add(h); } caja(.36, .55, .36, mat(0x7c1018), -1.45, .27, -.6, adentro);
  // horno y repisa detrás
  // Cocina al fondo, fuera de foco: luces cálidas y duela de madera como en el local
  const duela = lienzo(512, 128, (g) => { for (let i = 0; i < 32; i++) { const v = azar(-14, 14); g.fillStyle = `rgb(${96 + v | 0},${60 + v * .7 | 0},${32 + v * .4 | 0})`; g.fillRect(i * 16, 0, 12, 128); g.fillStyle = '#150c06'; g.fillRect(i * 16 + 12, 0, 4, 128); } }, [2, 1]);
  const pd = new T.Mesh(new T.PlaneGeometry(3.4, 2.6), new T.MeshStandardMaterial({ map: duela, roughness: .75 })); pd.position.set(.9, 1.3, -8.55); adentro.add(pd);
  const disco = lienzo(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.62)'); q.addColorStop(.82, 'rgba(255,255,255,.8)'); q.addColorStop(.94, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const tonos = [0xffb347, 0xff8a2a, 0xffd896, 0xff5a3c, 0xfff0d0].map((color) => new T.MeshBasicMaterial({ map: disco, color, transparent: true, opacity: .26, blending: T.AdditiveBlending, depthWrite: false })), gd = new T.PlaneGeometry(1, 1);
  for (let i = 0; i < 30; i++) { const o = new T.Mesh(gd, tonos[i % 5]); o.scale.setScalar(azar(.07, .24)); o.position.set(azar(-4, 2.4), azar(1.15, 2.5), azar(-8.4, -7.6)); adentro.add(o); }

  // Refrigerador
  const refri = new T.Group(); refri.position.set(3.35, 0, -7.75); adentro.add(refri);
  const rj = mat(0xb70f1b, { roughness: .35 }); caja(1.3, 2.3, .06, mat(0x9fb0bd), 0, 1.2, -.38, refri); [-.68, .68].forEach((x) => caja(.08, 2.4, .85, rj, x, 1.2, 0, refri)); caja(1.44, .3, .85, rj, 0, 2.42, 0, refri); caja(1.44, .28, .85, rj, 0, .14, 0, refri);
  [.98, 1.6].forEach((y) => caja(1.28, .025, .72, mat(0xd5dde2, { metalness: .4, roughness: .3 }), 0, y, 0, refri)); [-.62, .62].forEach((x) => caja(.02, 1.9, .02, new T.MeshBasicMaterial({ color: 0xffffff }), x, 1.3, .3, refri));
  const hf = halo(0xcfe6ff, 2.4, 3, .3); hf.position.set(0, 1.3, .45); refri.add(hf);
  const pr = new T.Group(); pr.position.set(.7, 0, .43); caja(.06, 2, .05, rj, 0, 1.28, 0, pr); caja(.06, 2, .05, rj, -1.38, 1.28, 0, pr); caja(1.4, .06, .05, rj, -.69, 2.26, 0, pr); caja(1.4, .06, .05, rj, -.69, .3, 0, pr); const vr = new T.Mesh(new T.PlaneGeometry(1.35, 1.95), vid); vr.position.set(-.69, 1.28, 0); pr.add(vr); refri.add(pr);

  return {
    raiz, calle, adentro, refri,
    letrero(v) { for (const [i, f] of enciende) { let k = Math.min(1, Math.max(0, v * 22 - i)); if (k > 0 && k < 1) k *= Math.sin(k * 40) > -.2 ? 1 : .25; f(k); } },
    puertas(v) { for (const [p, s] of puertas) p.rotation.y = s * v * 1.75; },
    puertaRefri(v) { pr.rotation.y = v * 1.9; }
  };
}
