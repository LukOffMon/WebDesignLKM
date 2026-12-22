// Respuestas inventadas para el modo de prueba (mama/?prueba y papa/?prueba). Nunca se guardan.
const TEXTOS = [
  'Esta es una respuesta de ejemplo, corta.',
  'Respuesta de ejemplo. Aquí te contaría un recuerdo con calma: quién estaba, qué se oía, qué comían y por qué no se le ha olvidado en tantos años.',
  'Ejemplo de una respuesta larga. Se podría empezar por el principio y dar muchas vueltas antes de llegar a lo importante, como cuando uno platica en la cocina.\n\nTambién puede separar en párrafos, usar acentos, eñes, comillas «así» y signos: ¿verdad que sí? ¡Claro! Todo eso llega igual hasta el lector.',
  'Ejemplo: no me acuerdo bien, pregúntale a tu tía.',
  'Respuesta de ejemplo de largo normal. Dos o tres frases que cuentan algo sencillo. Así se verá en tu libro cuando conteste de verdad.',
  'Ejemplo dictado con el micrófono pues mira yo creo que uno habla así de corrido sin puntos ni comas y también se entiende muy bien',
  'Ejemplo con dibujitos 🌹🎄 y risas, jajaja.',
];
export const respuestasDeEjemplo = (preguntas) => Object.fromEntries(preguntas.map((q, i) =>
  [i, i % 23 === 8 ? { t: '', p: 1 } : { t: `${TEXTOS[(i * 5 + Math.floor(i / 7)) % TEXTOS.length]} (Pregunta ${i + 1}: ${q})` }]));
