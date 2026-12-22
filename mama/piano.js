// Pieza original para piano en re mayor, tocada en vivo por el navegador. No se descarga
// ningún audio: las teclas se sintetizan (piano-notas.js) y aquí está la partitura.
// Cada vuelta cambia un poco, así no cansa durante las cien preguntas.

import { Musico, tocarNota } from '../regalos/musico.js';

const TECLAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return TECLAS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };

// Mano izquierda: ocho corcheas por compás
const IZQ = {
  D: 'D2 A2 D3 F#3 A3 F#3 D3 A2', AC: 'C#2 A2 E3 A3 C#4 A3 E3 A2', Bm: 'B1 F#2 D3 F#3 A3 F#3 D3 F#2', Fm: 'F#2 C#3 F#3 A3 C#4 A3 F#3 C#3',
  G: 'G2 D3 F#3 B3 D4 B3 F#3 D3', DF: 'F#2 D3 A3 D4 A3 D3 A2 D3', Em: 'E2 B2 G3 B3 D4 B3 G3 B2', As: 'A1 E2 A2 D3 E3 D3 C#3 E2',
  Gm: 'G2 D3 G3 Bb3 D4 Bb3 G3 D3', D9: 'D2 A2 E3 F#3 A3 F#3 E3 A2',
};
// Mano derecha: [tiempo, nota]
const DER = {
  a1: [[0, 'F#5'], [3, 'E5']], a2: [[0, 'E5'], [2, 'C#5'], [3, 'D5']], a3: [[0, 'D5'], [2, 'F#5'], [3, 'A5']], a4: [[0, 'A5'], [2, 'F#5']],
  a5: [[0, 'B5'], [2, 'A5'], [3, 'G5']], a6: [[0, 'A5'], [2, 'F#5'], [3, 'D5']], a7: [[0, 'G5'], [1.5, 'F#5'], [2, 'E5']], a8: [[0, 'D5'], [2, 'C#5']],
  b1: [[0, 'D5'], [1, 'C#5'], [2, 'B4']], b2: [[0, 'B4'], [2, 'D5'], [3, 'G5']], b3: [[0, 'F#5'], [3, 'E5']], b4: [[0, 'E5'], [2, 'C#5'], [3, 'A4']],
  b5: [[0, 'G4'], [1, 'B4'], [2, 'E5'], [3, 'G5']], b6: [[0, 'F#5'], [2, 'D5']], b7: [[0, 'D5'], [2, 'Bb4']], b8: [[0, 'A4']], v: [],
};
const A = [['D', 'a1'], ['AC', 'a2'], ['Bm', 'a3'], ['Fm', 'a4'], ['G', 'a5'], ['DF', 'a6'], ['Em', 'a7'], ['As', 'a8']];
const Bz = [['Bm', 'b1'], ['G', 'b2'], ['DF', 'b3'], ['AC', 'b4'], ['Em', 'b5'], ['Bm', 'b6'], ['Gm', 'b7'], ['D9', 'b8']];
const calla = (parte) => parte.map(([i]) => [i, 'v']);
const FORMA = [...calla(A.slice(0, 4)), ...A, ...A, ...Bz, ...calla(A.slice(4)), ...A, ...Bz, ...calla([['D9'], ['G'], ['D9'], ['G']])];
const PULSO = 60 / 56;

const MUESTRAS = Array.from({ length: 17 }, (_, i) => 35 + i * 3); // de si1 a si5, cada tercera menor

export function compas(ctx, teclas, destino, k, t0, azar = Math.random) {
  const [izq, der] = FORMA[k % FORMA.length], cresc = 0.85 + 0.15 * Math.sin((k / 8) * Math.PI * 2 - 1);
  const toca = (m, t, v) => tocarNota(ctx, teclas, MUESTRAS, destino, m, t, v);
  IZQ[izq].split(' ').forEach((n, i) => {
    if (i && azar() < 0.06) return;
    toca(midi(n), t0 + i * PULSO * 0.5 + azar() * 0.022, (i === 0 ? 0.2 : 0.095 + 0.018 * Math.sin(i)) * cresc * (0.9 + azar() * 0.2));
  });
  DER[der].forEach(([b, n], i) => {
    const v = (0.24 - i * 0.022) * cresc * (0.92 + azar() * 0.16), t = t0 + b * PULSO + 0.012 + azar() * 0.03;
    toca(midi(n), t, v);
    if (b === 0 && azar() < 0.4) toca(midi(n) - 12, t + 0.02, v * 0.42);
  });
  return PULSO * 4;
}

export const piano = () => new Musico({ worker: new URL('piano-notas.js', import.meta.url), muestras: MUESTRAS, compas });
