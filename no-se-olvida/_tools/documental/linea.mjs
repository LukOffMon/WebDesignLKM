// Arma la línea de tiempo: junta guion y duración real de cada voz. node linea.mjs carpeta-voces salida.json [segundos] [trailer]
import fs from 'node:fs';
import { CAPITULOS, TRAILER } from './guion.mjs';
import { CASOS, ERAS } from '../datos/mexico.mjs';
const [dirV, sal, meta = '3600', tr] = process.argv.slice(2), META = +meta, FPS = 24;
const caps = tr ? [TRAILER] : CAPITULOS;
const limpia = (t) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const onda = (f) => { const b = fs.readFileSync(f); let p = 12, sr = 44100, ch = 1; for (;;) { const id = b.toString('latin1', p, p + 4), n = b.readUInt32LE(p + 4); if (id === 'fmt ') { ch = b.readUInt16LE(p + 10); sr = b.readUInt32LE(p + 12); } if (id === 'data') { const m = Math.min(n, b.length - p - 8) & ~1, d = new Int16Array(new Uint8Array(b.subarray(p + 8, p + 8 + m)).buffer); const w = Math.round(sr / 12), e = []; for (let i = 0; i < d.length; i += w) { let s = 0; for (let k = i; k < Math.min(d.length, i + w); k += 4) s += Math.abs(d[k]); e.push(Math.min(99, Math.round(s / (w / 4) / 60))); } return { dur: d.length / sr / ch, e }; } p += 8 + n + (n & 1); } };
const casoDe = Object.fromEntries(CASOS.map((c) => [c.id, c]));
// segundos de silencio después de cada renglón, según lo que se acaba de decir
const pausa = (txt) => /[?]$/.test(txt) ? .75 : txt.length < 45 ? .7 : .5;
// en qué frase cae la cifra cuando no es la primera (por escena y número)
const DONDE_CAE = { num: { 75: 1, 9000: 1, 52: 1, 687844: 1, 460: 2 }, tarda: { 52: 2, 21: 3 } };
const plano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]{4,}/g) || [];
// frases con su momento: se calcula por letras y se ajusta al silencio más cercano de la onda
const frases = (p) => {
  const fs0 = p.txt.match(/[^.?!]+[.?!»]+(?=\s|$)|[^.?!]+$/g).map((x) => x.trim()), f = []; for (const x of fs0) { if (f.length && (f.at(-1).length < 26 || x.length < 14)) f[f.length - 1] += ' ' + x; else f.push(x); }
  const n = p.txt.length, o = []; let c = 0; for (const x of f) { let t = c / n * p.dv; if (c) { let m = 1e9, q = t; for (let i = Math.max(2, Math.floor((t - 1.3) * 12)); i < Math.min(p.e.length - 2, (t + 1.3) * 12); i++) { const v = p.e[i - 1] + p.e[i] + p.e[i + 1] + Math.abs(i / 12 - t) * 3; if (v < m) { m = v; q = (i + 1) / 12; } } t = q; } o.push({ txt: x, t: Math.max(t, (o.at(-1)?.t ?? -1) + .8) }); c += x.length + 1; } return o;
};
// ninguna pantalla se queda quieta mientras alguien habla: parte las largas en frases que se escriben y un remate
const respira = (esc) => {
  const out = []; esc.forEach((e) => {
    const p = e.pasos[0], d = e.t1 - e.t0;
    if (e.v === 'ilu') { e.tomas = []; for (const q of e.pasos) { if (q !== p) e.tomas.push(q.t0); if (q.voz && q.d > 8.5) for (const f of frases(q).slice(1)) { const t = q.t0 + .12 + f.t; if (t - (e.tomas.at(-1) ?? e.t0) > 4.2 && e.t1 - t > 3.2) e.tomas.push(t); } } out.push(e); return; }
    if (e.pasos.length > 1 || !p.voz || d < 8.5 || !['tx', 'num', 'tarda', 'fin'].includes(e.v)) { out.push(e); return; }
    const F = frases(p); let i = 0, j = F.length; const fin = p.dv + .12;
    if (e.v === 'num' || e.v === 'tarda') { i = DONDE_CAE[e.v][e.n] ?? (e.v === 'tarda' && e.t === 'Digna Ochoa' ? 2 : 0); i = Math.min(i, F.length - 1); j = i + 1; while (j < F.length && F[j].t - F[i].t < 4.6) j++; if (j < F.length && d - F[j].t < 3) j = F.length; }
    else { const w = e.v === 'tx' ? plano(e.l.join(' ')) : []; i = w.length ? F.findIndex((f) => { const q = plano(f.txt); return w.filter((x) => q.some((y) => y.slice(0, 5) === x.slice(0, 5))).length >= w.length * .5; }) : -1; if (i < 0) { i = F.length - 1; while (i > 0 && d - F[i].t < 4) i--; } }
    if (i > 0 && F[i].t < 2) i = 0; if (i === 0 && j === F.length) { out.push(e); return; }
    const t = (k) => k <= 0 ? e.t0 : k >= F.length ? e.t1 : e.t0 + .06 + F[k].t, bloque = (a, b) => { if (a >= b) return; out.push({ v: 'frase', cap: e.cap, m: e.m, k: e.k * 7 + a, eti: e.eti, partido: e.partido, t0: t(a), t1: t(b), pasos: F.slice(a, b).map((f, q) => ({ t0: t(a + q), txt: f.txt, voz: p.voz, dv: ((F[a + q + 1]?.t ?? p.dv) - f.t) * .94, d: t(a + q + 1) - t(a + q) })) }); };
    bloque(0, i); const a = t(i), b = t(j); out.push({ ...e, t0: a, t1: b, pasos: [{ ...p, t0: a, txt: F.slice(i, j).map((f) => f.txt).join(' '), dv: Math.min(b, e.t0 + fin) - a, d: b - a }] }); bloque(j, F.length);
  }); return out;
};
const arma = (k) => {
  const esc = [], voces = [], ind = []; let t = 0, caso = null, era = null, n = 0;
  caps.forEach((c, ci) => {
    ind.push({ id: c.id, t: c.t, m: c.m, t0: t }); caso = null;
    if (ci && !tr) { esc.push({ v: 'cap', i: ci, t: c.t, m: c.m, cap: ci, t0: t, pasos: [{ t0: t, d: 5.4, txt: '' }] }); t += 5.4; }
    c.b.forEach(([voz, txt, vis, ex], bi) => {
      let d;
      if (vis?.v === 'caso') { const q = casoDe[vis.id]; if (!q) throw new Error('caso ' + vis.id); caso = q; era = ERAS.find((e) => e.id === q.era); vis = { ...vis, t: q.t, lugar: q.lugar, cuando: q.cuando, partido: era.partido }; }
      if (vis?.v === 'lema') { const e = ERAS.find((x) => x.id === vis.era); caso = null; vis = { ...vis, lema: e.lema, quien: e.quien, anos: e.anos, partido: e.partido }; }
      const p = { t0: t, txt: limpia(txt), voz };
      if (voz) { const id = `${c.id}-${String(bi).padStart(3, '0')}`, o = onda(`${dirV}/${id}.wav`); p.dv = o.dur; p.e = o.e; d = o.dur + (pausa(p.txt) + (ex || 0)) * k + .12; voces.push({ id, voz, t0: +(t + .12).toFixed(3), d: +o.dur.toFixed(3), txt: p.txt }); }
      else d = (vis?.v === 'caso' || vis?.v === 'lema') ? ex : ex * (tr ? 1 : 1);
      if (vis?.v === 'creditos') d = Math.max(20, META - t);
      p.d = d;
      if (vis || !esc.length || bi === 0) esc.push({ ...(vis || { v: 'muro' }), n: vis?.n ?? undefined, cap: ci, m: c.m, k: n++, eti: caso && vis?.eti !== null ? [caso.t, caso.cuando] : null, partido: vis?.partido || era?.partido || 'anil', t0: t, pasos: [p] }); else esc.at(-1).pasos.push(p);
      if (vis?.v === 'fin' || vis?.v === 'tarda') caso = null; // el caso ya cerró
      t += d;
    });
  });
  esc.forEach((e, i) => { e.t1 = esc[i + 1]?.t0 ?? t; }); return { esc, voces, ind, dur: t };
};
let k = 1, L = arma(1);
if (!tr) { let a = .3, b = 5; const cred = 75; for (let i = 0; i < 40; i++) { k = (a + b) / 2; L = arma(k); (L.esc.at(-1).t0 + cred > META) ? b = k : a = k; } L = arma(k); }
L.esc = respira(L.esc); for (const e of L.esc) for (const p of e.pasos) if (e.v !== 'of') delete p.e; L.fps = FPS; L.cuadros = Math.round(L.dur * FPS); fs.writeFileSync(sal, JSON.stringify(L));
const r = (s) => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
console.log(`pausas x${k.toFixed(2)}, ${r(L.dur)}, ${L.esc.length} escenas, ${L.voces.length} voces, voz ${r(L.voces.reduce((a, v) => a + v.d, 0))}`); L.ind.forEach((c) => console.log(r(c.t0), c.t));
