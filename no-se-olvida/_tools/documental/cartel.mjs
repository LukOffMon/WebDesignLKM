// Portadas del video y la imagen para compartir. node cartel.mjs linea.json
import fs from 'node:fs';
import { createCanvas, W, H, haz, muro, rotulo, vela, CAL, ROJO, AMA, TINTA, ANIL, letra } from './trazo.mjs';
import { E, prepara } from './escenas.mjs';
const L = prepara(JSON.parse(fs.readFileSync(process.argv[2]))), e = L.esc.find((x) => x.v === 'rasca'), D = new URL('../../', import.meta.url).pathname;
const base = (u) => { const k = createCanvas(W, H), g = k.getContext('2d'), h = haz(g), d = e.t1 - e.t0; E.rasca(h, g, e, d * u, d); return [k, g, h]; };
{ const [k, g, h] = base(.62); g.drawImage(muro(TINTA, 5), 0, 800, W, 280, 0, 800, W, 280); h.R(-20, 788, W + 40, 30, TINTA, 22); h.T('No se olvida', 110, 985, 200, AMA); h.T('El documental', W - 110, 940, 92, CAL, { p: 800, a: 'right' }); h.T('60 minutos', W - 110, 1015, 66, CAL, { p: 500, a: 'right' }); fs.writeFileSync(D + 'documental/portada.jpg', k.toBuffer('image/jpeg', 80)); }
{ const [k, g, h] = base(.5); g.drawImage(muro(TINTA, 5), 0, 780, W, 300, 0, 780, W, 300); h.R(-20, 768, W + 40, 30, TINTA, 22); h.T('No se olvida', 80, 975, 220, AMA); h.T('Documental. 60 minutos.', W - 80, 965, 104, CAL, { p: 800, a: 'right' }); const c = createCanvas(1200, 630), x = c.getContext('2d'); x.drawImage(k, 0, 0, W, 1008, 0, 0, 1200, 630); fs.writeFileSync(D + 'img/og/documental.jpg', c.toBuffer('image/jpeg', 80)); }
{ const k = createCanvas(W, H), g = k.getContext('2d'), h = haz(g), x = L.esc.find((q) => q.v === 'velas' && q.n === 43); E.velas(h, g, x, 30, 31); g.fillStyle = '#0b0e29'; fs.writeFileSync(D + 'documental/avance.jpg', k.toBuffer('image/jpeg', 78)); }
