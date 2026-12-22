// node regalos/_tools/prueba-codec.mjs — ida y vuelta del empaquetado con varios tamaños.
import assert from 'node:assert/strict';
import { empacar, desempacar, leerParte, BYTES_POR_QR } from '../codec.js';
const frases = ['Me acuerdo de la cocina de mi abuela, olía a canela y a leña.', 'Tu papá llegó tarde y yo ya estaba llorando 😊.', 'No sé qué decirte; fue un año muy pesado, m’ijo.', '¡Ay, qué risa! Nos escapamos a la feria de San Marcos.', 'Aprendí a coser, a manejar y a quedarme callada cuando tocaba.', 'Todavía guardo la carta en el cajón de las sábanas.', 'Lo que más quiero es que tengas paz.', 'Vendíamos tamales los domingos afuera del templo.'];
let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
const palabras = frases.join(' ').split(' ');
const texto = (n) => { let t = ''; while (t.length < n) t += palabras[Math.floor(azar() * palabras.length)] + ' '; return t.slice(0, n).trim(); };
for (const largo of [0, 12, 60, 150, 300, 800]) {
  const respuestas = Array.from({ length: 100 }, (_, i) => ({ t: texto(Math.round(largo * (0.4 + azar() * 1.2))), p: i % 17 === 0 }));
  const q = empacar({ respuestas, fecha: '2026-12-24' });
  const partes = q.partes.map((p) => leerParte('https://x.y/z/#' + p));
  assert.ok(partes.every((p) => p && p.id === q.id && p.total === q.total));
  assert.deepEqual(desempacar(q.id, partes.map((p) => p.digitos)).respuestas, respuestas);
  console.log(`~${largo} letras por respuesta → ${q.total} QR`);
}
for (let n = 1; n < 70; n++) { const r = [{ t: 'ñ'.repeat(n), p: false }]; const q = empacar({ respuestas: r, fecha: '' }); assert.deepEqual(desempacar(q.id, q.partes.map((p) => leerParte(p).digitos)).respuestas, r); }
assert.equal(leerParte('https://otra.cosa/'), null);
const q = empacar({ respuestas: [{ t: 'hola', p: false }], fecha: '' });
assert.throws(() => desempacar('00000000', q.partes.map((p) => leerParte(p).digitos)));
assert.equal(leerParte(empacar({ respuestas: [{ t: 'a' }], fecha: '', familia: '2' }).partes[0]).familia, '2');
console.log('bien', BYTES_POR_QR);
