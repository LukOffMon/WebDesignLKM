// Dibuja cuadros y los manda a ffmpeg. node cuadros.mjs linea.json salida.mp4 desde hasta | node cuadros.mjs linea.json hoja.jpg --hoja 12.5,30,41
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { createCanvas, W, H } from './trazo.mjs';
import { cuadro, prepara, repite } from './escenas.mjs';
const [lj, sal, a, b, crf = '27'] = process.argv.slice(2), L = prepara(JSON.parse(fs.readFileSync(lj))), k = createCanvas(W, H), g = k.getContext('2d');
if (a === '--hoja') {
  const ts = b.split(',').map(Number), c = Math.min(+crf === 27 ? 4 : +crf, ts.length), A = c > 4 ? 400 : 640, B = A * 9 / 16, S = createCanvas(c * A, Math.ceil(ts.length / c) * B), G = S.getContext('2d');
  ts.forEach((t, i) => { const q = Date.now(); cuadro(g, L, Math.round(t * L.fps)); const m = Date.now() - q; if (m > 400) console.log(t, m + 'ms'); G.drawImage(k, (i % c) * A, (i / c | 0) * B, A - 4, B - 4); }); fs.writeFileSync(sal, S.toBuffer('image/jpeg', 86)); process.exit();
}
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(L.fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-qp', '12', '-threads', '1', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-g', '240', sal], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now(), d = +a, h = Math.min(+b, L.cuadros); let ant = null;
for (let n = d; n < h; n++) { const x = ant && n < (L.esc[L._i + 1]?.t0 ?? 1e9) * L.fps && repite(L, n) ? ant : (cuadro(g, L, n), Buffer.from(k.data())); ant = x; if (!ff.stdin.write(x)) await new Promise((r) => ff.stdin.once('drain', r)); if ((n - d) % 480 === 479) fs.writeFileSync(sal + '.txt', `${n - d + 1}/${h - d} ${((n - d + 1) / (Date.now() - t0) * 1000).toFixed(1)} c/s\n`); }
ff.stdin.end(); await new Promise((r) => ff.on('close', r)); fs.writeFileSync(sal + '.txt', `listo ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
