// Una función por tipo de imagen. (h, g, e, t, d): herramientas, lienzo, escena, segundos dentro de ella, duración.
import { createCanvas, W, H, CAL, CAL2, ANIL, TINTA, ROJO, AMA, GRIS, NOCHE, AZUL, NAR, VERDE, PART, cl, sua, sal, reb, rnd, num, letra, una, muro, rotulo, vela, haz } from './trazo.mjs';
import { ILUS } from './ilus.mjs';
import { CASOS } from '../datos/mexico.mjs';
import { ESTADOS_MX } from '../datos/extras.mjs';
import { CAPITULOS } from './guion.mjs';

const COL = { anil: ANIL, tinta: TINTA, rojo: ROJO, ama: AMA, cal: CAL, noche: NOCHE };
const doce = (t) => Math.floor(t * 12 + 1e-6) / 12; // el papel recortado se mueve a doce cuadros, como en la mesa
const fondo = (g, c, s) => g.drawImage(muro(c, s), 0, 0);
const M = 110; // margen
// cuánto de la frase se ha dicho (0 a 1)
const dicho = (p, t0, t) => cl((t0 + t - p.t0 - .12) / Math.max(.5, (p.dv || p.d) - .1));
const pasoDe = (e, t) => { let i = 0; for (let k = 0; k < e.pasos.length; k++) if (e.t0 + t >= e.pasos[k].t0) i = k; return i; };
// palabras que entran conforme se dicen, con su lugar ya calculado
const palabras = (h, g, txt, x, y, w, a, u, c, o = {}) => {
  const q = una(['pal', txt, w, a, o.p, o.max, o.f].join('~'), () => h.cabe(txt, w, a, o.p || 800, o.max || 190, o.inter || .96, o.f || 'Pared')), s = q.s, inter = o.inter || .96, tot = txt.length; let n = 0;
  const al = q.r.length * s * inter, y0 = o.va === 'c' ? y + (a - al) / 2 : y; g.font = letra(o.p || 800, s, o.f || 'Pared'); g.textAlign = 'left'; const esp = g.measureText(' ').width;
  q.r.forEach((l, i) => { let X = x; for (const p of l.split(' ')) { const v = sal((u - n / tot) * tot / 7); if (v > 0) { g.globalAlpha = v; g.fillStyle = c; g.fillText(p, X, y0 + s * .82 + i * s * inter + (1 - v) * 14); } n += p.length + 1; X += g.measureText(p).width + esp; } }); g.globalAlpha = 1; return { s, al, y0 };
};
const sello = (h, g, x, y, r, t, c, u) => { if (u <= 0) return; const s = 1 + (1 - sal(u)) * .7; h.al(u * 3, () => h.en(x, y, s, r, () => { g.font = letra(900, 210); const w = g.measureText(t).width; g.lineWidth = 16; g.strokeStyle = c; g.strokeRect(-w / 2 - 44, -118, w + 88, 226); h.T(t, 0, 74, 210, c, { a: 'center' }); })); };
const cinta = (h, g, t, x, y, c, f, u = 1, s = 46) => { g.font = letra(800, s); const w = g.measureText(t).width + s * .9; g.save(); g.beginPath(); g.rect(x - 10, y - s * 1.1, (w + 20) * sal(u), s * 1.8); g.clip(); h.R(x, y - s, w, s * 1.42, c, 3); h.T(t, x + s * .45, y + s * .02, s, f, { p: 800 }); g.restore(); };
const JUST = { impune: ['SIN CASTIGO', ROJO], parcial: ['CASTIGO A MEDIAS', NAR], proceso: ['EN PROCESO', ANIL], disputa: ['EN DISPUTA', GRIS], sentencia: ['CON SENTENCIA', VERDE] };
const NOMBRES = ['Tlatelolco', 'Aguas Blancas', 'Acteal', 'Yaquis', 'Cananea', 'Río Blanco', 'Rubén Jaramillo', 'San Juanico', 'Ayotzinapa', 'Guardería ABC', 'Atenco', 'San Fernando', 'Rosendo Radilla', 'Digna Ochoa', 'Tlatlaya', 'Pasta de Conchos', 'Tlahuelilpan', 'Campo Algodonero', 'Villas de Salvárcar', 'Samir Flores', 'Zapata', 'El Halconazo', 'Cherán', 'Las costureras', 'Línea 12', 'Guadalajara', 'Torreón', 'La Alameda', 'Tanhuato', 'Nochixtlán'];
const capaNombres = (c, col) => una('nombres' + c + col, () => { const k = createCanvas(W, H), g = k.getContext('2d'), h = haz(g); g.drawImage(muro(c, 5), 0, 0); let n = 0; for (let f = 0; f < 9; f++) { let x = -rnd(f) * 260; while (x < W) { const t = NOMBRES[(n++ * 7) % NOMBRES.length]; g.font = letra(900, 140); h.T(t, x, 118 + f * 121, 140, col[n % col.length]); x += g.measureText(t).width + 46; } } return k; });
const gentio = (n, col, tipo = '') => { // n personas, todas; hasta 500 son siluetas, después son marcas
  return una(['gentio', n, col, tipo].join('~'), () => { const k = createCanvas(W, 560), g = k.getContext('2d'), h = haz(g), w = W - 2 * M; const pr = n <= 500 ? 2.5 : 1.2; const f = Math.max(1, Math.round(Math.sqrt(n * 520 / w / pr))), c = Math.ceil(n / f), s = Math.min(480 / f, w / c * 2.6, 380), pasoX = n > 500 ? w / c : Math.min(w / c, s * .5); for (let i = 0; i < n; i++) { const F = i / c | 0, C = i % c, x = M + (C + .5) * pasoX, y = 545 - (f - 1 - F) * Math.min(490 / f, s * 1.02); if (n <= 500) h.per(x, y, s * .92, col, { fal: tipo === 'm' || (tipo !== 'c' && rnd(i) < .45), som: tipo === 'c' ? rnd(i + 50) < .8 : !tipo && rnd(i + 50) < .16 }); else { g.fillStyle = col; const q = Math.max(1.6, pasoX * .5); g.fillRect(x - q / 2, y - s * .62, q, s * .5); g.beginPath(); g.arc(x, y - s * .8, q * .5, 0, 7); g.fill(); } } return k; }); };
const GENTE = /^(muert|mujeres|migrant|campesin|trabajador|periodis|yaquis|actas)/;

/* encuadres para cuando la misma ilustración sigue varios renglones */
const TOMAS = [[960, 540, 1], [800, 620, 1.26], [1130, 600, 1.3], [960, 640, 1.45], [820, 540, 1.34], [1110, 660, 1.36]];

export const E = {
  negro(h, g, e, t, d) { h.bg(NOCHE); const q = una('neg' + e.t, () => h.cabe(e.t, 1300, 420, 500, 78, 1.28, 'Texto')); h.al(Math.min(sua((t - .3) / .9), sua((d - t) / .7)), () => q.r.forEach((l, i) => h.T(l, 960, 540 + (i - (q.r.length - 1) / 2) * q.s * 1.28 + q.s * .3, q.s, CAL, { p: 500, f: 'Texto', a: 'center' }))); },
  cap(h, g, e, t, d) {
    const c = [ROJO, ANIL, AMA, TINTA, ROJO, ANIL, TINTA][e.i % 7], cl2 = c === AMA ? TINTA : CAL; fondo(g, CAL, 1); g.save(); g.clip(h.broche(t / 1.15, { n: 6 })); fondo(g, c, 2); g.restore();
    const q = una('cap' + e.t, () => h.cabe(e.t.toUpperCase(), W - 2 * M - 60, 640, 900, 470)), r = rotulo(q.r.map((x) => x), q.s, cl2), al = q.r.length * q.s * .84; g.save(); g.clip(h.broche((t - .9) / 1.3, { n: q.r.length * 2, y: 500 - al / 2, h: al + 60 })); g.drawImage(r, M - 24, 520 - al / 2 - q.s * .12); g.restore();
    const n = CAPITULOS.length; for (let i = 0; i < n; i++) { const u = sal((t - .9 - i * .05) / .4), x = M + i * (W - 2 * M) / n; g.globalAlpha = (i <= e.i ? 1 : .3) * u; g.fillStyle = cl2; g.fillRect(x, 960, (W - 2 * M) / n - 12, i === e.i ? 26 : 12); } g.globalAlpha = 1;
  },
  frase(h, g, e, t, d) { const i = pasoDe(e, t), p = e.pasos[i], [f, c] = [[CAL, TINTA], [TINTA, CAL], [CAL, ANIL], [ANIL, CAL], [CAL, TINTA], [CAL2, TINTA]][(e.k + i) % 6]; fondo(g, f, 1 + (e.k + i) % 3); palabras(h, g, p.txt, M, 150, W - 2 * M, 780, dicho(p, e.t0, t), c, { va: 'c', max: 215, p: 900, inter: .93 }); },
  muro(h, g, e, t, d) { const f = COL[e.c] || CAL, osc = f !== CAL && f !== AMA; fondo(g, f, 1 + (e.k % 3)); const i = pasoDe(e, t), p = e.pasos[i]; if (p.txt) palabras(h, g, p.txt, M, 150, W - 2 * M, 780, dicho(p, e.t0, t), osc ? CAL : TINTA, { va: 'c', max: 235, p: 900, inter: .92 }); },
  tx(h, g, e, t, d) {
    const pal = [[CAL, TINTA], [ROJO, CAL], [AMA, TINTA], [ANIL, CAL], [TINTA, CAL]][(e.k * 3 + e.cap) % 5]; fondo(g, pal[0], 2 + e.k % 2); const l = e.l.map((x) => x.toUpperCase()), q = una('tx' + l.join('|'), () => h.cabe('', W - 2 * M, 860, 900, 430, .88, 'Pared', l)), al = l.length * q.s * .88, y0 = 540 - al / 2, tot = l.join(' ').length, hab = e.pasos.reduce((a, p) => a + (p.dv || 0), 0) || 2; let n = 0;
    l.forEach((x, i) => { const u = i < (e.ya || 0) ? 9 : t - .1 - (e.ya ? 0 : n / tot * hab * .92); n += x.length + 1; if (u <= 0) return; const v = cl(u / .16), s = 1 + (1 - sal(v)) * .22; g.globalAlpha = v; const r = rotulo([x], q.s, i === l.length - 1 && l.length > 1 && pal[1] === TINTA && pal[0] === CAL ? ROJO : pal[1]); h.en(M, y0 + (i + .5) * q.s * .88, s, 0, () => g.drawImage(r, -24, -q.s * .62)); g.globalAlpha = 1; });
  },
  ilu(h, g, e, t, d) {
    const T = doce(t), i = (e.tomas || []).filter((x) => e.t0 + t >= x).length, a = TOMAS[i ? 1 + (e.k + i) % 5 : 0], v = i ? T - doce(e.tomas[i - 1] - e.t0) : T, z = a[2] * (1 + .0045 * v), cx = Math.max(W / 2 / z, Math.min(W - W / 2 / z, a[0])), cy = Math.max(H / 2 / z, Math.min(H - H / 2 / z, a[1]));
    g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); ILUS[e.n](h, T, d, e.s); g.restore(); g.drawImage(vela, 0, 0);
    if (e.eti && t > .5) cinta(h, g, `${e.eti[0]}, ${e.eti[1][0].toLowerCase()}${e.eti[1].slice(1)}`, 70, 112, CAL, TINTA, (t - .5) / .6);
  },
  caso(h, g, e, t, d) {
    const c = PART[e.partido] || ANIL, a = (String(e.cuando).match(/\d{4}/) || [''])[0]; fondo(g, CAL, 1 + e.k % 3);
    g.save(); g.clip(h.broche(t / .55, { n: 5, h: 520 })); g.fillStyle = c; g.fillRect(0, 0, W, 490); h.P([[-20, 480], [W + 20, 470], [W + 20, 500], [-20, 512]], c, 20);
    const r = rotulo([a], 620, CAL); h.al((t - .25) / .15, () => g.drawImage(r, M - 40, -62 + (1 - sal((t - .25) / .35)) * 50)); g.restore();
    // mapa chico con el lugar
    const eds = una('edo' + e.lugar, () => ESTADOS_MX.filter(([, n]) => String(e.lugar).includes(n)).map((x) => x[0])); if (eds.length) for (const [k, , , x, y] of ESTADOS_MX) { const on = eds.includes(k), u = sal((t - .5 - x * .03) / .3); g.globalAlpha = (on ? 1 : .26) * u; g.fillStyle = on ? AMA : CAL; const s = on ? 46 * (1 + .16 * Math.sin(Math.min(t, 3) * 7)) : 46; g.fillRect(1240 + x * 54 + (46 - s) / 2, 60 + y * 54 + (46 - s) / 2, s, s); } g.globalAlpha = 1;
    const q = una('cas' + e.t, () => h.cabe(e.t.toUpperCase(), W - 2 * M, 370, 900, 235, .86)), R = rotulo(q.r, q.s, TINTA, .86), al = q.r.length * q.s * .86; g.save(); g.clip(h.broche((t - .7) / .9, { n: q.r.length + 1, y: 530, h: al + 70 })); g.drawImage(R, M - 24, 525); g.restore();
    h.al((t - 1.4) / .4, () => { const q2 = una('cl' + e.lugar + e.cuando, () => h.cabe(`${e.lugar}. ${e.cuando}`, W - 2 * M, 80, 500, 58, 1, 'Texto')); h.T(q2.r[0], M, 1010, q2.s, c, { p: 600, f: 'Texto' }); });
  },
  lema(h, g, e, t, d) {
    const c = PART[e.partido] || GRIS; fondo(g, CAL, 1); g.save(); g.clip(h.broche(t / 1.0, { n: 8 })); fondo(g, c, 3); g.restore();
    const q = una('lem' + e.lema, () => h.cabe(e.lema.toUpperCase(), W - 2 * M, 640, 900, 420)), R = rotulo(q.r, q.s, CAL), al = q.r.length * q.s * .84; g.save(); g.clip(h.broche((t - .7) / 1.5, { n: q.r.length * 2, y: 120, h: al + 90 })); g.drawImage(R, M - 24, 130); g.restore();
    h.al((t - 1.7) / .5, () => { h.R(0, 850, W, 240, CAL, 5); h.T(e.quien, M, 965, 92, c, { p: 900 }); h.T(e.anos, W - M, 965, 92, c, { p: 500, a: 'right' }); });
  },
  of(h, g, e, t, d) { // atril y micrófonos: las barras son la onda real de la voz
    h.bg(CAL2); fondo(g, CAL2, 4); h.R(-20, 0, W + 40, 170, TINTA, 3); h.T('VERSIÓN OFICIAL', M, 128, 120, CAL); const p = e.pasos[0], T = doce(t), en = p.e || [];
    for (let i = 0; i < 26; i++) { const v = en[Math.floor((t - .12) * 12) - i] || 0, x = W - M - i * 27; g.fillStyle = ROJO; const a = 6 + v * 1.25; g.fillRect(x - 15, 86 - a / 2, 15, a); }
    palabras(h, g, p.txt, M, 220, W - 2 * M, 465, dicho(p, e.t0, t), TINTA, { p: 800, max: 190, inter: .94 });
    h.P([[640, 1100], [690, 900], [1230, 900], [1280, 1100]], TINTA, 6); h.R(650, 868, 620, 44, NOCHE, 4); for (let i = 0; i < 7; i++) { const x = 760 + i * 66, y = 800 - (i % 3) * 22, a = (i - 3) * 16; h.L(x - a, 870, x, y, 9, NOCHE); h.O(x, y - 12, 20, [GRIS, ROJO, NOCHE, ANIL, AMA, GRIS, ROJO][i], 30); }
  },
  num(h, g, e, t, d) {
    const osc = e.k % 2, f = osc ? TINTA : CAL, c = osc ? CAL : TINTA, gen = GENTE.test(e.s) && e.n < 20000; fondo(g, f, 2); const u = sal(t / 1.5), v = e.n % 1 ? (e.n * u).toFixed(1) : num(Math.round(e.n * u)), tx = `${(e.pre || '').replace('~', '')}${v}${e.mas ? '+' : ''}`, fin = `${(e.pre || '').replace('~', '')}${e.n % 1 ? e.n : num(e.n)}${e.mas ? '+' : ''}`;
    const s = una('num' + fin + gen, () => h.cabe(fin, W - 2 * M, gen ? 300 : 620, 900, gen ? 340 : 720).s), y = gen ? s * .8 + 30 : 560; if (e.pre === '~') h.T('Unos', M, gen ? 90 : 130, 84, ROJO, { p: 800 });
    const Y = y + (e.pre === '~' ? (gen ? 72 : 60) : 0); if (t > 1.5) g.drawImage(rotulo([fin], s, ROJO), M - 24, Y - s * .98); else h.T(tx, M, Y, s, ROJO); h.al((t - .5) / .5, () => { const q = una('ns' + e.s, () => h.cabe(e.s, W - 2 * M, 130, 800, gen ? 96 : 120)); h.T(e.s, M, Y + q.s * 1.16 + s * .05, q.s, c, { p: 800 }); });
    if (gen) { const k = gentio(e.n, c, /^mujeres/.test(e.s) ? 'm' : /^campes/.test(e.s) ? 'c' : ''); const w = cl((t - .4) / Math.min(4, d * .42)); g.save(); g.beginPath(); if (e.n <= 60) g.rect(0, 0, M + (W - M) * (Math.floor(w * 60) / 60), H); else g.rect(0, 0, W * w, H); g.clip(); g.drawImage(k, 0, 515); g.restore(); }
  },
  fin(h, g, e, t, d) { const [tx, c] = JUST[e.e]; fondo(g, CAL, 3); const q = una('fin' + e.t, () => h.cabe(e.t.toUpperCase(), W - 2 * M, 440, 900, 400)); g.drawImage(rotulo(q.r, q.s, TINTA), M - 24, 110); const T = e.pasos[0], x = Math.max(.7, Math.min(d - 1.6, (T.dv || 2) * .45)); g.save(); const q2 = t > x && t < x + .25 ? (rnd(t * 24 | 0) - .5) * 14 : 0; g.translate(q2, q2); sello(h, g, 1130, 800, -.055, tx, c, (t - x) / .16); g.restore(); },
  tarda(h, g, e, t, d) {
    fondo(g, AMA, 2); const D = Math.min(3.2, d * .7), u = cl((t - .2) / D), n = Math.floor(e.n * u + .001); h.T(String(n), M, 520, 560, TINTA); g.font = letra(900, 560); const w = g.measureText(String(e.n)).width; h.T('años', M + w + 40, 520, 230, TINTA); h.T(e.t, M + w + 48, 270, 120, ROJO, { p: 800 });
    const c = Math.ceil(e.n / 5), pf = Math.min(12, c), an = (W - 2 * M) / pf, f = Math.ceil(c / pf), al = Math.min(330, 440 / f); for (let i = 0; i < n; i++) { const G = i / 5 | 0, k = i % 5, x = M + (G % pf) * an, y = 600 + (G / pf | 0) * (al + 18), q = Math.min(26, an / 6); k < 4 ? h.L(x + k * q, y, x + k * q + 3, y + al, 9, TINTA) : h.L(x - 12, y + al * .82, x + 3 * q + 14, y + al * .16, 9, ROJO); }
  },
  barda(h, g, e, t, d) { // la cuadrilla: primero cal, luego letra
    const base = e.f ? COL[e.f] : CAL, c = e.c || TINTA; if (e.f) fondo(g, CAL, 1); else g.drawImage(capaNombres('#d8c9a8', [GRIS, '#8a4a2a', '#6d2f3a']), 0, 0);
    const lar = e.pasos.reduce((a, p) => a + (p.dv || p.d), 0), t1 = Math.min(3, lar * .3), t2 = Math.min(4.5, lar * .52), u1 = cl(t / t1); g.save(); g.clip(h.broche(u1, { n: 6 })); fondo(g, base, 1); g.restore();
    const q = una('bar' + e.t, () => h.cabe(e.t, W - 2 * M, 900, 900, 640)), al = q.r.length * q.s * .84, y0 = 540 - al / 2, R = rotulo(q.r, q.s, c), u2 = cl((t - t1 * .92) / t2); g.save(); g.clip(h.broche(u2, { n: q.r.length * 3, y: y0 - 20, h: al + 70 })); g.drawImage(R, M - 24, y0 - q.s * .1); g.restore();
    const ro = (u, n, y, a, col) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const v = cl(u * (1 + (n - 1) * .13) - i * .13); if (v <= 0 || v >= 1) continue; const iz = i % 2 === 0, x = iz ? -130 + (W + 260) * sua(v) : W + 130 - (W + 260) * sua(v), Y = y + (i + .5) * a / n; h.R(x - 32, Y - a / n * .56, 64, a / n * 1.12, col, 4); h.L(x, Y, x + (iz ? -90 : 90), Y + 210, 13, GRIS); break; } };
    ro(u1, 6, 0, H, CAL2); ro(u2, q.r.length * 3, y0 - 20, al + 70, c);
  },
  rasca(h, g, e, t, d) {
    const q = una('bar' + e.t, () => h.cabe(e.t, W - 2 * M, 900, 900, 640)), al = q.r.length * q.s * .84, y0 = 540 - al / 2; g.drawImage(muro(CAL, 1), 0, 0); g.drawImage(rotulo(q.r, q.s, TINTA), M - 24, y0 - q.s * .1);
    const p = una('rasg' + (e.k % 3), () => Array.from({ length: 46 }, (_, i) => { const x = 140 + rnd(i * 5 + e.k) * 1640, y = 90 + rnd(i * 9 + e.k) * 900, a = -.5 + rnd(i) * .5 + (i % 5 === 0 ? 1.4 : 0), l = 220 + rnd(i * 3) * 560; return Array.from({ length: 9 }, (_, k) => { const u = k / 8 - .5; return [x + Math.cos(a) * l * u + (rnd(i * 50 + k) - .5) * 26, y + Math.sin(a) * l * u + (rnd(i * 70 + k) - .5) * 26]; }); }));
    const T = doce(t), D = Math.max(3, d * .82), n = 3 + 43 * Math.pow(cl(T / D), 1.5); const k = una('mascara', () => createCanvas(W, H)), m = k.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, W, H); const hm = haz(m); for (let i = 0; i < Math.ceil(n); i++) { const v = cl(n - i); hm.C(p[i % 46], 20 + rnd(i) * 26 + cl(T / D) * 36, '#000', v); hm.C(p[i % 46].map(([a, b]) => [a + 30, b + 34 + rnd(i) * 20]), 9 + rnd(i) * 9, '#000', v); }
    m.globalCompositeOperation = 'source-in'; m.drawImage(capaNombres(ROJO, [CAL, AMA, CAL, '#ffd9df']), 0, 0); g.drawImage(k, 0, 0);
  },
  nom(h, g, e, t, d) { fondo(g, ROJO, 5); const l = e.l.map((x) => x.toUpperCase()), D = Math.max(3, d - 1), pas = D / l.length; const f = 250, i0 = t / pas; for (let i = 0; i < l.length; i++) { const u = i0 - i; if (u < -.2) continue; const y = 640 + (i - Math.max(0, i0 - .8)) * f; if (y < -300) continue; const q = una('nm' + l[i], () => h.cabe(l[i], W - 2 * M, 300, 900, 290)); g.save(); g.clip(h.broche((u + .2) / .5, { n: 2, y: y - 130, h: 280 })); g.drawImage(rotulo([l[i]], q.s, u < 1.05 ? AMA : CAL), M - 24, y - q.s * .5); g.restore(); } },
  nomfijo(h, g, e, t, d) { fondo(g, TINTA, 5); const l = e.l.map((x) => x), q = una('nf' + l.join(), () => h.cabe('', W - 2 * M, 800, 900, 230, 1.02, 'Pared', l)), al = l.length * q.s * 1.02, D = (e.pasos[0].dv || d) / l.length; l.forEach((x, i) => { const u = t - .2 - i * D; h.al(u / .5, () => g.drawImage(rotulo([x], q.s, i ? CAL : AMA), M - 24, 540 - al / 2 + i * q.s * 1.02 - q.s * .12)); }); },
  bandas(h, g, e, t, d) { fondo(g, CAL, 1); const l = [GRIS, PART.pri, PART.pan, PART.morena], D = Math.min(d, e.pasos[0].dv || d) / 4; l.forEach((c, i) => { const u = (t - i * D * .95) / Math.min(1.5, D); if (u <= 0) return; g.save(); g.clip(h.broche(u, { n: 2, y: i * 270 - 6, h: 282 })); g.drawImage(muro(c, 3), 0, 0); g.restore(); }); },
  velas(h, g, e, t, d) {
    h.bg(NOCHE); const T = doce(t); if (e.n === 1) { h.vela(960, 880, 460, T, sua((t - .4) / .6)); return; } const ap = e.n === 0, n = ap ? 43 : e.n, c = n === 43 ? 11 : n === 45 ? 9 : 10, f = Math.ceil(n / c), D = Math.min(d * .6, 5.5);
    for (let i = 0; i < n; i++) { const F = i / c | 0, en = Math.min(c, n - F * c), x = 960 + ((i % c) - (en - 1) / 2) * 158, y = 250 + F * (760 / f) + 60, o = rnd(i * 7) * D; h.vela(x, y, 116, T + i, ap ? 1 - sua((t - .5 - o * 1.2) / .7) : sua((t - .2 - o) / .6)); }
  },
  mapa(h, g, e, t, d) {
    fondo(g, CAL, 1); const s = 158, ox = 60, oy = 60, P = {}; for (const [k, , ab, x, y] of ESTADOS_MX) { const on = e.e.includes(k), X = ox + (x - 1) * (s + 12) + 60, Y = oy + (y - 1) * s + 6, i = e.e.indexOf(k), u = on ? sal((t - .5 - i * 1.1) / .4) : 0; P[k] = [X + s / 2, Y + s / 2 - 6]; h.R(X, Y, s, s - 12, CAL2, 2); if (u > 0) h.al(u, () => h.R(X - 6 * u, Y - 6 * u, s + 12 * u, s - 12 + 12 * u, ROJO, 3)); h.T(ab, X + s / 2, Y + 100, 78, on && u > .5 ? CAL : HU, { p: 800, a: 'center' }); }
    if (e.ruta) { const [a, b] = [P[e.e[0]], P[e.e[1]]], q = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * 3.14) * 190]; }); g.setLineDash([34, 26]); h.C(q, 13, TINTA, (t - 1) / Math.max(2, d * .5)); g.setLineDash([]); }
  },
  barras(h, g, e, t, d) {
    fondo(g, CAL, 2); const l = [['Fox', 60, '#1b4fc0', '60 mil'], ['Calderón', 120.463, '#1b4fc0', '120 mil'], ['Peña Nieto', 156, '#0b6a3f', '156 mil'], ['López Obrador', 199.619, '#84203f', '199 mil']]; h.T('Homicidios por sexenio', M, 150, 120, TINTA); l.forEach(([n, v, c, tx], i) => { const u = sal((t - .8 - i * 1.1) / 1.2), x = M + i * 430, a = v * 3.15 * u; h.R(x, 940 - a, 360, a, c, 5); if (u > .02) { h.T(tx, x + 4, 940 - a - 20, 110, c); h.T(n, x + 4, 1015, 66, TINTA, { p: 800 }); } }); h.L(M - 20, 943, W - M + 20, 943, 8, TINTA);
  },
  puntos(h, g, e, t, d) { // una marca por persona; la cámara se aleja hasta que caben todas
    h.bg(NOCHE); const N = e.n, A = e.de ?? (N === 1 ? 0 : N === 43 ? 1 : N === 11883 ? 43 : N === 130008 ? 11883 : 0); if (N === 0) return; const paso = 4, esc = (n) => Math.min(1920 / (Math.sqrt(n * 16 / 9) * paso), 1080 / (Math.sqrt(n * 9 / 16) * paso), 60), P = una('pts', () => { const c = 484, f = 274, l = []; for (let y = 0; y < f; y++) for (let x = 0; x < c; x++) { const X = x - c / 2 + .5, Y = y - f / 2 + .5; l.push([X * paso, Y * paso, Math.max(Math.abs(X) * 9 / 16, Math.abs(Y)) + rnd(x + y * 977) * (Math.abs(X) + Math.abs(Y) > 30 ? .9 : .02)]); } l.sort((a, b) => a[2] - b[2]); return l; });
    const largo = N > 5000, u = sua((t - .2) / Math.min(d * .75, largo ? 7 : 2.2)), s0 = Math.exp(Math.log(esc(Math.max(1, A)) * (A === 43 ? .7 : .92)) * (1 - u) + Math.log(Math.max(.985, esc(N) * (N === 43 ? .7 : .92))) * u), s = s0 * 4 < 40 ? Math.max(4, Math.round(s0 * 4)) / 4 : s0, cy = N === 43 ? 540 - 110 * u : 540 - (A === 43 ? 110 * (1 - u) : 0), vis = Math.floor(A + (N - A) * Math.pow(u, largo ? 1.6 : 1)), r = s * 4 < 40 ? Math.max(2, Math.round(s * 2)) : s * 2.1, lx = 960 / s + 3, ly = 540 / s + 3;
    g.fillStyle = AMA; const redondo = r > 7; if (N === 1) g.globalAlpha = sua(t / .8); for (let i = 0; i < Math.min(vis, P.length); i++) { const q = P[i]; if (Math.abs(q[0]) > lx || Math.abs(q[1]) > ly) continue; if (redondo) { g.beginPath(); g.arc(960 + q[0] * s, cy + q[1] * s, r / 2, 0, 7); g.fill(); } else g.fillRect(Math.round(960 + q[0] * s - r / 2), Math.round(cy + q[1] * s - r / 2), r, r); } g.globalAlpha = 1;
    if (N > 40 && t > .6) { const tx = num(vis); g.font = letra(900, 210); const w = g.measureText(num(N)).width; h.R(M - 30, 838, w + 60, 190, NOCHE, 4); h.T(tx, M, 1005, 210, CAL); }
  },
  man(h, g, e, t, d) {
    const cs = [[ROJO, CAL], [AMA, TINTA], [ANIL, CAL], [CAL, TINTA], [TINTA, CAL]][e.i % 5]; fondo(g, cs[0], 1 + e.i % 3); const R = rotulo([String(e.i)], 780, cs[1]); h.al(.96 * cl(t / .12), () => g.drawImage(R, 0, 0, W, R.height, 60, 130 + (1 - reb(t / .35)) * 90, W, R.height)); g.font = letra(900, 780); const x = M + g.measureText(String(e.i)).width + 40;
    const q = una('man' + e.t, () => h.cabe(e.t.toUpperCase(), W - M - x, 640, 900, 330, .88)), al = q.r.length * q.s * .88, RR = rotulo(q.r, q.s, cs[1], .88); g.save(); g.clip(h.broche((t - .35) / .8, { n: q.r.length * 2, y: 500 - al / 2, h: al + 80 })); g.drawImage(RR, x - 24, 520 - al / 2 - q.s * .1); g.restore(); for (let i = 1; i <= 10; i++) { g.globalAlpha = i <= e.i ? 1 : .28; g.fillStyle = cs[1]; g.fillRect(M + (i - 1) * (W - 2 * M) / 10, 985, (W - 2 * M) / 10 - 14, 20); } g.globalAlpha = 1;
  },
  cuadros(h, g, e, t, d) {
    fondo(g, CAL, 1); const l = [['impune', ROJO, 'sin castigo'], ['parcial', NAR, 'castigo a medias'], ['disputa', GRIS, 'en disputa'], ['proceso', ANIL, 'en proceso'], ['sentencia', VERDE, 'con sentencia']].map(([k, c, n]) => [CASOS.filter((x) => x.estado === k).length, c, n]), tot = CASOS.length; let i = 0; const c = 17, s = 98, hab = (e.pasos.at(-1).t0 + (e.pasos.at(-1).dv || 1) - e.t0) * .8;
    for (let k = 0; k < tot; k++) h.R(M + (k % c) * 100, 70 + (k / c | 0) * 100, 88, 88, CAL2, 2); l.forEach(([n, col, tx], j) => { const u0 = i / tot; for (let k = 0; k < n; k++, i++) { const u = sal((t - .5 - i / tot * hab) / .25); if (u > 0) h.al(u, () => h.R(M + (i % c) * 100, 70 + (i / c | 0) * 100, 88, 88, col, 2)); } const v = (t - .5 - u0 * hab) / .4; h.al(v, () => { const x = M + (j % 3) * 580, y = 640 + (j / 3 | 0) * 235; h.T(String(n), x, y, 210, col); g.font = letra(900, 210); const w = g.measureText(String(n)).width; h.T(tx, x + w + 22, y, 62, TINTA, { p: 800 }); }); });
  },
  tel(h, g, e, t, d) { fondo(g, AMA, 1); h.T('Si alguien no aparece, no esperes.', M, 190, 118, TINTA, { p: 800 }); const p = e.pasos[0], u = dicho(p, e.t0, t), q = una('tel', () => h.cabe('800 028 77 83', W - 2 * M, 520, 900, 560)); g.save(); g.clip(h.broche((u - .38) * 2.4, { n: 4, y: 260, h: 540 })); g.drawImage(rotulo(['800 028 77 83'], q.s, ROJO), M - 24, 270); g.restore(); h.al(Math.min(u / .06, (.44 - u) / .05), () => { const z = rotulo(['72 HORAS'], 470, TINTA); g.drawImage(z, M - 24, 270); h.C([[M - 20, 590], [M + 1330, 500]], 46, ROJO, (u - .24) / .06); }); h.al((u - .7) * 5, () => { h.T('Comisión Nacional de Búsqueda. De día y de noche.', M, 930, 92, TINTA, { p: 800 }); h.T('Emergencias: 911', M, 1025, 74, TINTA, { p: 500 }); }); },
  portada(h, g, e, t, d) { g.drawImage(capaNombres('#16206e', ['#2436a6', '#2b3fb8']), 0, 0); g.save(); g.clip(h.broche(t / 1.1, { n: 5 })); fondo(g, ANIL, 2); g.restore(); const q = una('port', () => h.cabe('NO SE OLVIDA', W - 2 * M, 900, 900, 560, .8)), al = q.r.length * q.s * .8, R = rotulo(q.r, q.s, CAL, .8); g.save(); g.clip(h.broche((t - .8) / 1.9, { n: q.r.length * 3, y: 540 - al / 2 - 20, h: al + 80 })); g.drawImage(R, M - 24, 500 - al / 2 - q.s * .08); g.restore(); },
  creditos(h, g, e, t, d) {
    h.bg(NOCHE); const L = una('cred', () => { const l = []; const T = (x) => l.push(['t', x], ), P = (x) => l.push(['p', x]), E = () => l.push(['e', '']);
      T('No se olvida'); P('Una hora debajo de la cal'); E(); T('Los casos'); for (const c of CASOS) P(`${c.t}. ${c.cuando}`); E(); T('Las fuentes'); P('Cada caso tiene sus enlaces en el sitio:'); const f = [...new Set(CASOS.flatMap((c) => c.fuentes.map((x) => x[0])))]; for (let i = 0; i < f.length; i += 4) P(f.slice(i, i + 4).join('   ')); E();
      T('Las voces'); P('Son sintéticas. Nadie prestó la suya.'); P('Supertonic, modelo de voz abierto'); P('La versión oficial resume lo que dijo la autoridad.'); P('No es una grabación ni una cita textual.'); E(); T('La imagen'); P('Todo está dibujado para este documental.'); P('No hay fotografías, víctimas retratadas ni escenas reales.'); E(); T('La música y los sonidos'); P('Compuestos para este documental con código'); P('Instrumentos: GeneralUser GS, de S. Christian Collins'); E();
      T('Si encuentras un error'); P('Dínoslo. Se corrige y se apunta en la bitácora.'); E(); T('Cópialo, pásalo, proyéctalo'); P('Es libre. No le pidas permiso a nadie.'); return l; });
    const al = L.reduce((a, [k]) => a + (k === 't' ? 120 : k === 'p' ? 62 : 90), 0), fin = 9, v = (al + 1100) / Math.max(5, d - fin); let y = 1130 - t * v; for (const [k, x] of L) { const q = k === 't' ? 120 : k === 'p' ? 62 : 90; y += q; if (y > -20 && y < 1180 && x) k === 't' ? h.T(x, 960, y, 100, AMA, { a: 'center' }) : h.T(x, 960, y, 42, CAL, { p: 500, f: 'Texto', a: 'center' }); }
    const q = t - (d - fin); if (q > 0) h.al(Math.min(q / 1.2, (d - t) / 1.6), () => { h.vela(960, 640, 300, doce(t), 1); h.T('No se olvida.', 960, 850, 130, CAL, { a: 'center' }); });
  },
};
const HU = '#6b748f';

/* ---------- montaje ---------- */
const TAPA = { ilu: .5, caso: 0, lema: 0, cap: 0, barda: 0, muro: .42, portada: 0, tarda: .3, mapa: .4, nom: .4, cuadros: .4, tel: .4 };
export const cuadro = (g, L, n) => {
  const h = haz(g), t = n / L.fps; let i = L._i || 0; while (i && L.esc[i].t0 > t) i--; while (i < L.esc.length - 1 && L.esc[i + 1].t0 <= t) i++; L._i = i; const e = L.esc[i], a = L.esc[i - 1], u = t - e.t0;
  const pinta = (x, q) => { g.save(); E[x.v](h, g, x, q, x.t1 - x.t0); g.restore(); };
  let dt = a && !['negro', 'creditos', 'velas', 'puntos'].includes(a.v) && a.v !== e.v ? TAPA[e.v] ?? 0 : 0; if (e.v === 'ilu' && a?.v === 'ilu') dt = .5;
  if (dt && u < dt) { pinta(a, a.t1 - a.t0); g.save(); g.clip(h.broche(u / dt, { n: 5 })); pinta(e, u); g.restore(); }
  else if (['cap', 'lema', 'caso', 'portada'].includes(e.v) && a && u < .6 && !['negro'].includes(a.v) && e.v !== 'portada') { pinta(a, a.t1 - a.t0); g.save(); g.clip(h.broche(u / .5, { n: 5 })); fondo(g, CAL, 1); g.restore(); if (u >= .5) pinta(e, u - .5 + .0); }
  else pinta(e, ['cap', 'lema', 'caso'].includes(e.v) && a ? Math.max(0, u - .5) : u);
  const f = t < .01 ? 0 : t > L.dur - .04 ? 0 : 1; if (!f) h.bg(NOCHE);
};
// lo dibujado cambia a doce cuadros: el segundo de cada par es igual al anterior
export const repite = (L, n) => { const e = L.esc[L._i || 0], t = n / L.fps, u = t - e.t0; return ['ilu', 'velas'].includes(e.v) && u > 1.3 && t < L.dur - .1 && doce(u) === doce(u - 1 / L.fps); };
// prefijos: si la lista crece, solo entra lo nuevo
export const prepara = (L) => { L.esc.forEach((e, i) => { const a = L.esc[i - 1]; if (e.v === 'tx' && a?.v === 'tx' && a.l.every((x, k) => x === e.l[k])) { e.ya = a.l.length; e.k = a.k; e.cap = a.cap; } }); return L; };
