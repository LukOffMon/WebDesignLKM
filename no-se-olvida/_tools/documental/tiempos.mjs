// De la línea de tiempo salen los subtítulos, los capítulos y la transcripción de la página.
// node tiempos.mjs linea.json linea-trailer.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SAL = path.join(AQUI, '../../documental'), [a, b] = process.argv.slice(2);
const r = (s) => { const m = Math.max(0, Math.round(s * 1000)); return `${String(m / 3600000 | 0).padStart(2, '0')}:${String((m / 60000 | 0) % 60).padStart(2, '0')}:${String((m / 1000 | 0) % 60).padStart(2, '0')}.${String(m % 1000).padStart(3, '0')}`; };
// parte en trozos de dos renglones de 42 letras, de preferencia en punto o coma
const parte = (t, max = 80) => { const o = []; let f = ''; for (const p of t.split(' ')) { if (f && (f + ' ' + p).length > max) { const q = Math.max(f.lastIndexOf('. '), f.lastIndexOf('? '), f.lastIndexOf(', '), f.lastIndexOf(': ')); if (q > max * .35) { o.push(f.slice(0, q + 1)); f = f.slice(q + 2) + ' ' + p; } else { o.push(f); f = p; } } else f = f ? f + ' ' + p : p; } o.push(f); return o; };
const dos = (t) => { if (t.length <= 42) return t; let m = -1; for (let i = 0; i < t.length; i++) if (t[i] === ' ' && Math.abs(i - t.length / 2) < Math.abs(m - t.length / 2)) m = i; return t.slice(0, m) + '\n' + t.slice(m + 1); };
const vtt = (L) => 'WEBVTT\n\n' + L.voces.flatMap((v) => { const ps = parte(v.txt, v.voz === 'O' ? 42 : 80), n = ps.reduce((x, p) => x + p.length, 0); let t = v.t0; return ps.map((p, i) => { const d = v.d * p.length / n, x = `${r(t)} --> ${r(t + d + (i === ps.length - 1 ? .35 : -.04))}\n${v.voz === 'O' ? (i ? '' : '<i>Versión oficial:</i>\n') : ''}${dos(p)}\n`; t += d; return x; }); }).join('\n');
const L = JSON.parse(fs.readFileSync(a)), T = JSON.parse(fs.readFileSync(b)); fs.mkdirSync(SAL, { recursive: true });
fs.writeFileSync(path.join(SAL, 'subtitulos.vtt'), vtt(L)); fs.writeFileSync(path.join(SAL, 'avance.vtt'), vtt(T));
fs.writeFileSync(path.join(SAL, 'capitulos.vtt'), 'WEBVTT\n\n' + L.ind.map((c, i) => `${r(c.t0)} --> ${r(L.ind[i + 1]?.t0 ?? L.dur)}\n${c.t}\n`).join('\n'));
fs.writeFileSync(path.join(AQUI, 'tiempos.json'), JSON.stringify({ dur: Math.round(L.dur), avance: Math.round(T.dur), caps: L.ind.map((c, i) => ({ t: c.t, t0: Math.round(c.t0 * 10) / 10, l: L.voces.filter((v) => v.t0 >= c.t0 && v.t0 < (L.ind[i + 1]?.t0 ?? 1e9)).map((v) => [v.voz, v.txt]) })) }));
