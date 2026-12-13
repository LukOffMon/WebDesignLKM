#!/usr/bin/env node
// Uso: node desarrollo-web/diagnostico.mjs <carpeta-del-cliente>/entorno.json [--json] > <carpeta-del-cliente>/HERRAMIENTAS.md
// Lee el entorno del lugar y escribe la ficha: qué herramientas aplican, cuáles después y cuáles no, con su razón.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const LKMR = createRequire(import.meta.url)('./herramientas.js');
const [ruta, modo] = process.argv.slice(2);
if (!ruta) { console.error('Uso: node desarrollo-web/diagnostico.mjs <entorno.json> [--json]'); process.exit(1); }
const entorno = JSON.parse(fs.readFileSync(ruta, 'utf8'));
const desconocidas = Object.keys(entorno).filter((k) => !LKMR.PREGUNTAS.some((q) => q.k === k) && k !== 'notas');
if (desconocidas.length) console.error('Aviso: claves que el motor no usa: ' + desconocidas.join(', '));
const r = LKMR.asignar(entorno);
process.stdout.write(modo === '--json' ? JSON.stringify(r, null, 2) + '\n' : LKMR.ficha(r) + (entorno.notas ? `\n## Notas\n\n${entorno.notas}\n` : ''));
