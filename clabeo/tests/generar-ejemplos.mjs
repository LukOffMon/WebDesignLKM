// Genera t/data/<slug>.json para los ejemplos publicados: node tests/generar-ejemplos.mjs
import { writeFileSync } from 'node:fs';
import { EJEMPLOS } from '../ejemplos.js';

const PUBLICADOS = ['taqueria-don-chuy-7k3q', 'cafe-la-esquina-x8rt', 'xv-sofia-c4nz'];
for (const ej of EJEMPLOS.filter((e) => PUBLICADOS.includes(e.slug))) {
  const datos = { ...structuredClone(ej), publicado: true, sinMarca: true, ejemplo: true };
  writeFileSync(new URL(`../t/data/${ej.slug}.json`, import.meta.url), JSON.stringify(datos, null, 2) + '\n');
  console.log('t/data/' + ej.slug + '.json');
}

// Ejemplos de tarjetas personales (personas ficticias)
const { EJEMPLOS_P } = await import('../personales.js');
for (const ej of EJEMPLOS_P) {
  const { id, ...datos } = ej;
  writeFileSync(new URL(`../p/data/${ej.slug}.json`, import.meta.url), JSON.stringify(datos, null, 2) + '\n');
  console.log('p/data/' + ej.slug + '.json');
}
