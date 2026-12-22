// Regalo de mamá: el ramo pone la escena y el piano la música. El resto vive en ../regalos/.
import { REGALO } from './regalo.js';
import { CAPITULOS } from './preguntas.js';
import { Ramo } from './ramo.js';
import { piano } from './piano.js';
import { montar } from '../regalos/cuestionario.js';

const ramo = new Ramo(document.getElementById('lienzo'));
ramo.sube = ramo.subeMeta = -0.07; // en la portada, la estrella completa
// Una flor sin respuestas se queda en botón; con diez abre por completo.
const apertura = (n) => (n ? 0.16 + 0.84 * (n / 10) : 0.04);
let espera;

const escena = {
  listo: ramo.listo,
  medir: () => ramo.medir(), arrancar: () => ramo.arrancar(), parar: () => ramo.parar(),
  portada() {},
  nacer(alTerminar) {
    ramo.subeMeta = 0; ramo.abrir(Array(10).fill(1), true); ramo.nacer();
    clearInterval(espera); espera = setInterval(() => { if (ramo.t > 18.6) { clearInterval(espera); alTerminar(); } }, 200);
  },
  saltar() { clearInterval(espera); ramo.t = Math.max(ramo.t, 20.6); },
  conTexto() { ramo.subeMeta = 0.2; },
  vineta(ctx, k, n, q = 1) { ramo.retrato(ctx, k, apertura(n), k * 0.7 - (ctx.canvas.width > 400 ? Math.pow(1 - q, 3) * 1.2 : 0)); },
  final(valores) {
    clearInterval(espera); ramo.t = Math.max(ramo.t, 30); ramo.subeMeta = 0.25;
    ramo.abrir(Array(10).fill(0.04), true); ramo.abrir(valores.map(apertura));
  },
  arte: (valores) => (ctx, W) => {
    const cuales = valores.map((_, k) => k).sort((a, b) => valores[b] - valores[a] || a - b).slice(0, 5), c = document.createElement('canvas');
    c.width = c.height = 420; ctx.imageSmoothingEnabled = false;
    cuales.forEach((k, i) => { ramo.retrato(c.getContext('2d'), k, apertura(valores[k]), k * 0.7); const d = Math.abs(i - 2), l = 330 - d * 34; ctx.drawImage(c, W / 2 + (i - 2) * 235 - l / 2, 78 + d * 26, l, l); });
  },
};

montar({
  llave: 'mama-respuestas-v1', familia: '1', REGALO, CAPITULOS, escena, musica: piano(),
  textos: {
    empezar: 'Empezar', capitulos: 'Tus diez flores', aFinal: 'Ver mi ramo y crear mi código', archivo: 'mama',
    resumenVacio: 'Cada capítulo abre una flor. Empieza por la que quieras.', resumenLleno: 'Las diez flores están abiertas. Contestaste las cien.',
    numero: (i, n) => `Pregunta ${i} de ${n}`, capLleno: 'Esta flor ya abrió por completo.', siguienteCap: 'Siguiente flor', verFinal: 'Ver mi ramo',
    vineta: [252, 252], vinetaGrande: [720, 720],
    final: (n, total) => (n === total ? [`Gracias, ${REGALO.para}`, 'Contestaste las cien. Este ramo lo abriste tú, palabra por palabra.'] : ['Así va tu ramo', `Llevas ${n} de ${total}. Puedes darme tu código hoy y seguir después.`]),
    tarjeta: { titulo: `Lo que ${REGALO.para} me contó`, pie: (n, a) => `${n} de 100 preguntas · Navidad de ${a}`, papel: '#fbf6ea', tinta: '#12312c', acento: '#a3152a', filo: '#b98a3c', letraTitulo: 'italic 500 104px Alegreya', letraTexto: '"Alegreya Sans"' },
  },
});
