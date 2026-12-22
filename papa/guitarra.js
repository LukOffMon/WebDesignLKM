// Pieza original para guitarra en sol mayor, punteada con el pulgar alternando bajos, como
// quien toca de copiloto. Se sintetiza en el celular (guitarra-notas.js): no descarga audio.
import { Musico, tocarNota } from '../regalos/musico.js';

// Posiciones reales de guitarra, de la sexta a la primera cuerda (null = no se toca)
const ACORDES = {
  G: [43, 47, 50, 55, 59, 67], Em: [40, 47, 52, 55, 59, 64], C: [null, 48, 52, 55, 60, 64], D: [null, 45, 50, 57, 62, 66], Am: [null, 45, 52, 57, 60, 64],
  Bm: [null, 47, 54, 59, 62, 66], DF: [42, 45, 50, 57, 62, 66], Cm: [null, 48, 55, 60, 63, 67], G4: [43, 47, 50, 55, 60, 67],
};
const BAJOS = { G: [0, 2, 1, 2], Em: [0, 2, 1, 2], C: [1, 2, 1, 2], D: [2, 3, 1, 3], Am: [1, 2, 1, 2], Bm: [1, 3, 1, 3], DF: [0, 2, 1, 2], Cm: [1, 2, 1, 2], G4: [0, 2, 1, 2] };
// Melodía: [tiempo, nota midi], encima del punteo
const FORMA = [
  ['G'], ['C'], ['G'], ['D'],
  ['G', [0, 71], [1.5, 69], [2, 67]], ['Em', [0, 64], [2, 67], [3, 69]], ['C', [0, 71], [1, 72], [2, 71]], ['D', [0, 69], [2.5, 66]],
  ['G', [0, 67], [1.5, 69], [2, 71]], ['Bm', [0, 74], [2, 71], [3, 69]], ['C', [0, 67], [2, 64], [3, 67]], ['D', [0, 69]],
  ['Em', [0, 71], [1, 74], [2, 76]], ['C', [0, 74], [2, 72], [3, 71]], ['G', [0, 71], [2, 67]], ['D', [0, 69], [1.5, 71], [2, 69]],
  ['Am', [0, 72], [2, 71], [3, 69]], ['Cm', [0, 67], [2, 63]], ['G', [0, 67], [2, 71]], ['G4', [0, 72], [1, 71]],
  ['Em'], ['C'], ['G'], ['DF'],
  ['Em', [0, 64], [1.5, 67], [2, 71]], ['C', [0, 72], [2, 67]], ['G', [0, 71], [2, 74], [3, 71]], ['D', [0, 69], [2, 66]],
  ['Am', [0, 64], [1, 67], [2, 69]], ['C', [0, 71], [2, 72]], ['G', [0, 67]], ['G4', [2, 72], [3, 71]],
];
const PULSO = 60 / 76;
const MUESTRAS = Array.from({ length: 14 }, (_, i) => 40 + i * 3);

export function compas(ctx, teclas, destino, k, t0, azar = Math.random) {
  const [nombre, ...mel] = FORMA[k % FORMA.length], ac = ACORDES[nombre], bajos = BAJOS[nombre];
  const toca = (m, t, v) => tocarNota(ctx, teclas, MUESTRAS, destino, m, t + azar() * 0.012, v * (0.88 + azar() * 0.24), 70);
  for (let b = 0; b < 4; b++) toca(ac[bajos[b]], t0 + b * PULSO, b % 2 ? 0.17 : 0.25);
  // Dedos en contratiempo, con un poco de «swing»
  for (const [b, c] of [[0.54, 4], [1.54, 3], [2.04, 5], [2.54, 4], [3.54, 3]]) if (azar() > 0.08) toca(ac[c], t0 + b * PULSO, 0.115);
  for (const [b, m] of mel) toca(m, t0 + b * PULSO + 0.008, 0.29);
  return PULSO * 4;
}
export const COMPASES = FORMA.length;
export const guitarra = () => new Musico({ worker: new URL('guitarra-notas.js', import.meta.url), muestras: MUESTRAS, compas, volumen: 2.4, sala: { brillo: 5200, humedad: 0.3, largo: 2.2 } });
