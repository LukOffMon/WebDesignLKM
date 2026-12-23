/* El hilo: un solo tubo de queso que baja por todo el mundo, de la pizza (y=0) a la caja (y=-70). */
import * as T from "./vendor/three.min.js";
import { matQueso } from "./pizza.js";
export const Y = { A: 0, B: -14, C: -28, D: -42, E: -56, F: -70 };
const v = (x, y, z) => new T.Vector3(x, y, z);

function camino() {
  const p = [], r = [], c = [], pon = (x, y, z, rad, col = "#ffdf8c") => { p.push(v(x, y, z)); r.push(rad); c.push(new T.Color(col)); };
  pon(-.52, .10, 1.55, .05); pon(-.5, .2, 1.7, .10); pon(-.48, .31, 1.9, .10); pon(-.45, -.1, 2.1, .095); pon(-.42, -1.4, 2.1, .075);
  pon(.2, -4.2, 1.6, .06); pon(-.35, -7.5, 1.1, .055); pon(.1, -10, .3, .065); pon(0, -11.7, -.9, .09); pon(0, -14, -1.3, .10); pon(0, -16.3, -.7, .10);
  pon(.4, -18.5, .7, .06); pon(-.35, -21.5, 1, .055); pon(.3, -24.4, .6, .06);
  for (let i = 0; i <= 26; i++) { const a = .6 + i / 26 * Math.PI * 4, q = i / 26; pon(Math.sin(a) * 2.0 + .05, Y.C + .75 - q * 1.5, Math.cos(a) * 1.25 + .15, .065); }
  pon(.5, -30.6, 1.2, .06); pon(-.4, -33.5, 1.1, .055, "#ffd58a"); pon(.3, -36.3, .4, .06, "#c9772a"); pon(.15, -38.3, -1.4, .07, "#8a4416");
  for (let i = 0; i <= 56; i++) { const q = i / 56, a = q * Math.PI * 8, rr = .03 + .72 * q; pon(Math.sin(a) * rr, Y.D + 2.75 - Math.pow(q, .92) * 2.2, -1.9 + Math.cos(a) * rr, .08 + .27 * Math.pow(q, .7), i < 5 ? "#a8683a" : (i < 10 ? "#e3c19a" : "#fff3dc")); }
  pon(-.9, Y.D + .1, -2.6, .16, "#fff0d0"); pon(-.6, -43.6, -2.9, .09, "#ffe7b0"); pon(.2, -46, -1, .06); pon(-.3, -49, .8, .055); pon(.15, -51.6, .5, .055);
  const C4 = [[.955, .606], [.606, -.955], [-.955, -.606], [-.606, .955]].map(([a, b]) => [a * 1.13, b * 1.13]), yR = Y.E + 1.81, ir = (a, b, q) => pon(a[0] + (b[0] - a[0]) * q, yR + a[1] + (b[1] - a[1]) * q, -.5, .06, "#ffc62e");
  ir(C4[3], C4[0], .12); ir(C4[3], C4[0], .5); for (let q = 0; q < 4; q++) { const a = C4[q], b = C4[(q + 1) % 4], z = C4[(q + 3) % 4]; ir(z, a, .88); ir(a, b, .12); if (q < 3) ir(a, b, .5); }
  pon(-.1, yR + 1.0, -.75, .06, "#ffc62e"); pon(.2, yR + .4, -1.5, .05, "#ffc62e"); pon(.2, Y.E, -2.3, .055); pon(0, -59, -2, .055); pon(.3, -62, .4, .055); pon(-.25, -65, .6, .055); pon(.05, -67.6, .2, .06); pon(0, -69, .05, .075); pon(0, Y.F + .12, 0, .16);
  return { p, r, c };
}
export class Hilo {
  constructor() {
    const { p, r, c } = camino(), cv = new T.CatmullRomCurve3(p, false, "centripetal"), SEG = 1500, RAD = 16, n = p.length - 1;
    const pos = [], nor = [], cen = [], aS = [], col = [], idx = [], N = v(1, 0, 0), B = v(), Q = v(), D = v(), k = new T.Color(); let len = 0, ant = null; this.pts = [];
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG; cv.getPoint(u, Q); cv.getTangent(u, D); if (ant) len += Q.distanceTo(ant); ant = Q.clone(); this.pts.push([len, Q.x, Q.y, Q.z]);
      N.addScaledVector(D, -N.dot(D)).normalize(); B.crossVectors(D, N);
      const f = u * n, a = Math.min(n - 1, Math.floor(f)), w = f - a, rad = r[a] + (r[a + 1] - r[a]) * w, est = Q.y < Y.D + 2.6 && Q.y > Y.D + .4 && Q.z < -.8 ? 1 : 0; k.copy(c[a]).lerp(c[a + 1], w);
      for (let j = 0; j < RAD; j++) { const t = j / RAD * 6.2832, cs = Math.cos(t), sn = Math.sin(t), x = N.x * cs + B.x * sn, y = N.y * cs + B.y * sn, z = N.z * cs + B.z * sn; const e = rad * (1 + est * .10 * Math.cos(t * 4 + len * .8)); pos.push(Q.x + x * e, Q.y + y * e, Q.z + z * e); nor.push(x, y, z); cen.push(Q.x, Q.y, Q.z); aS.push(len); col.push(k.r, k.g, k.b); }
    }
    for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + (j + 1) % RAD; idx.push(a, b, a + RAD, b, b + RAD, a + RAD); }
    const g = new T.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); F("position", pos, 3); F("normal", nor, 3); F("aCen", cen, 3); F("aS", aS, 1); F("color", col, 3); g.setIndex(idx);
    this.len = len; this.u = { uCrece: { value: 0 }, uT: { value: 0 }, uVib: { value: 0 }, uCorte: { value: 0 }, uIni: { value: this.sEn(-66.2) }, uCor: { value: this.sEn(-68.3) }, uHA: { value: new T.Color("#fff3dc") }, uHB: { value: new T.Color("#fff3dc") }, uHs: { value: new T.Vector2(this.sEn(Y.D + 2.55), this.sEn(Y.D + .5)) } };
    const m = matQueso({ color: "#fff", vertexColors: true, emissiveIntensity: .12 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = "attribute vec3 aCen;attribute float aS;uniform vec3 uHA,uHB;uniform vec2 uHs;uniform float uCrece,uT,uVib,uCorte,uIni,uCor;\n" + s.vertexShader.replace("#include <begin_vertex>", `
        vec3 off=position-aCen;vec3 cen=aCen;
        float gr=1.+.16*sin(aS*5.1)+.10*sin(aS*13.7+1.);
        gr=mix(gr,1.,smoothstep(uHs.x-.3,uHs.x+.2,aS)*(1.-smoothstep(uHs.y,uHs.y+.6,aS)));float dT=uCrece-aS;gr*=1.+1.2*smoothstep(.6,2.,uCrece)*exp(-pow((dT-.18)/.2,2.));gr*=smoothstep(0.,.12,dT);
        if(dT<0.){gr=0.;}
        float lib=smoothstep(0.,2.,abs(cen.x*0.+cen.z+.6));
        cen.x+=(sin(uT*1.1+aS*.7)*.03+sin(uT*19.+aS*2.)*.05*uVib)*lib;
        if(uCorte>0.&&aS>uIni){float q=(aS-uIni)/(uCor-uIni);
          if(aS<uCor){float e=q*q;cen.y+=uCorte*e*3.2;cen.x+=sin(q*9.+uT*9.)*.22*uCorte*q;gr*=mix(1.,.55+1.3*smoothstep(.8,1.,q),uCorte);if(q>.94)gr=0.;}
          else{float b=clamp((aS-uCor)/1.6,0.,1.);cen.y=mix(cen.y,-69.85,uCorte*(1.-b*.2));cen.x+=(1.-b)*.5*uCorte*sin(aS*6.);cen.z+=(1.-b)*.4*uCorte*cos(aS*5.);if(aS<uCor+.2)gr=0.;}}
        vec3 transformed=cen+off*gr;
        vColor.rgb=mix(vColor.rgb,mix(uHA,uHB,step(0.,normal.y*.6+dot(normalize(aCen.xz-vec2(0.,-1.9)),normal.xz)-.35)),smoothstep(uHs.x,uHs.x+.8,aS)*(1.-smoothstep(uHs.y,uHs.y+1.,aS)));`);
    };
    const vs = m.onBeforeCompile; m.onBeforeCompile = (s) => { vs(s); s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance=vColor.rgb*vec3(.34,.27,.17);"); };
    m.customProgramCacheKey = () => "hilo";
    this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = false;
  }
  sEn(y) { for (const q of this.pts) if (q[2] <= y) return q[0]; return this.len; }
}
