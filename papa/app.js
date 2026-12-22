// Regalo de papá: la carretera pone la escena y la guitarra la música. El resto vive en ../regalos/.
import { REGALO } from './regalo.js';
import { CAPITULOS } from './preguntas.js';
import { pintar, boceto, suave, mezcla, lim, sale } from './carretera.js';
import { guitarra } from './guitarra.js';
import { montar } from '../regalos/cuestionario.js';

const lienzo = document.getElementById('lienzo'), ctx = lienzo.getContext('2d'), musica = guitarra();
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FIN = 17.5; // segundo en que aparece el texto
let modo = 'papel', t = 0, tm = 0, x = 0, vel = 0, piso = 0.5, pisoMeta = 0.5, corre = false, listo = null, km = 0, xIni = 0, calidad = 2, lentos = 0;

const escalaDe = () => Math.max(lienzo.width / 390, lienzo.height / 1000);
const claxon = () => {
  const c = musica.ctx; if (!c || c.state !== 'running') return;
  const g = c.createGain(), f = c.createBiquadFilter(), a = c.currentTime; f.type = 'lowpass'; f.frequency.value = 1700; f.connect(g).connect(c.destination);
  g.gain.setValueAtTime(0, a); for (const [i, d] of [[0, 0.13], [0.2, 0.34]]) { g.gain.linearRampToValueAtTime(0.09, a + i + 0.02); g.gain.setValueAtTime(0.09, a + i + d); g.gain.linearRampToValueAtTime(0, a + i + d + 0.05); }
  for (const h of [349, 440]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(a); o.stop(a + 0.7); }
};
lienzo.addEventListener('pointerdown', () => { if (modo !== 'papel' && !(modo === 'nacer' && tm < 9.4)) claxon(); });

function cuadro(dt) {
  const W = lienzo.width, H = lienzo.height, escala = escalaDe(), Wu = W / escala;
  if (!quieto) t += dt; tm += dt; piso += (pisoMeta - piso) * (1 - Math.exp(-2.4 * dt));
  if (modo === 'papel') return boceto(ctx, W, H, { traza: quieto ? 0.5 : 0.34 * sale(tm / 1.6), piso, escala });
  if (modo === 'nacer') {
    vel = 165 * suave(10.4, 14, tm); x += vel * dt * (quieto ? 0 : 1);
    if (tm < 5.6) boceto(ctx, W, H, { traza: mezcla(0.34, 1, lim(tm / 3)), piso, escala, x });
    if (tm > 2.9) {
      // El color entra desde el sol
      const r = Math.hypot(W, H) * suave(2.9, 5.6, tm);
      ctx.save(); if (tm < 5.6) { ctx.beginPath(); ctx.arc(W * 0.66, H * piso - 172 * escala, r, 0, Math.PI * 2); ctx.clip(); }
      pintar(ctx, W, H, { hora: 0.02 + 0.5 * suave(10.6, 19.5, tm), x, t, piso, escala, plantas: suave(3.6, 6.2, tm), arma: lim((tm - 5.4) / 3.9), luces: suave(9.5, 9.9, tm), andando: vel > 5, camionX: 0.45 });
      ctx.restore();
    }
    if (tm > FIN && listo) { const f = listo; listo = null; f(); }
    return;
  }
  if (modo === 'final') {
    const q = quieto ? 1 : lim(tm / 6.5), e = sale(q), meta = xIni + 1500, falta = (1 - e) * 1500; x = meta - falta;
    const llega = km === 100, hora = mezcla(Math.max(0.02, km / 100 - 0.16), llega ? 0.985 : km / 100, e);
    pintar(ctx, W, H, { hora, x, t, piso, escala, andando: q < 0.97, camionX: llega ? mezcla(0.42, 0.27, e) : 0.4, camionZ: llega ? 0.7 : 0.82, casaX: llega ? Wu * 0.72 + falta : null, km: llega ? null : km, kmX: Wu * 0.86 + falta, luces: llega ? 1 - q : 1 });
    return;
  }
  x += 150 * dt * (quieto ? 0 : 1); // 'viaje': portada de quien ya empezó
  pintar(ctx, W, H, { hora: Math.max(0.03, km / 100), x, t, piso, escala, andando: !quieto, camionX: 0.45 });
}

const vineta = (c, k, n, q = 1) => {
  const { width: W, height: H } = c.canvas, hora = Math.min(0.985, (k + n / 10) / 10 + 0.015), base = { x: k * 1370 + n * 85 + 200, t: k + q * 2 };
  if (W === H) { // lista: el paisaje se va coloreando conforme contesta
    const o = { ...base, x: k * 1370 + 240, hora: Math.min(0.985, k / 10 + 0.05), escala: W / 150, piso: 0.74, camionX: 0.5, camionZ: 0.48 };
    boceto(c, W, H, { ...o, traza: 1 }); if (!n) return;
    c.save(); c.beginPath(); c.arc(W * 0.5, H * 0.7, W * 0.92 * Math.sqrt(n / 10), 0, Math.PI * 2); c.clip(); pintar(c, W, H, o); c.restore(); return;
  }
  const llega = k === 9 && n > 9.99, escala = H / (H / W > 0.5 ? 300 : 170);
  pintar(c, W, H, { ...base, hora, escala, piso: H / W > 0.5 ? 0.7 : 0.57, camionX: 0.2 + 0.5 * (n / 10), camionZ: 0.66, andando: q < 1, km: llega ? null : k * 10 + 10, kmX: (W / escala) * 0.92, casaX: llega ? (W / escala) * 0.9 : null });
};

const escena = {
  listo: Promise.all([document.fonts.load('800 20px Overpass', 'K0')]).catch(() => {}),
  medir() { const d = Math.min(devicePixelRatio || 1, calidad), w = Math.round(lienzo.clientWidth * d), h = Math.round(lienzo.clientHeight * d); if (w && h && (lienzo.width !== w || lienzo.height !== h)) { lienzo.width = w; lienzo.height = h; } },
  arrancar() { if (corre) return; corre = true; let antes = performance.now(); const paso = (a) => { if (!corre) return; const dt = Math.min(0.05, (a - antes) / 1000); antes = a; cuadro(dt);
    // En celulares lentos baja la resolución en vez de trabarse
    lentos = dt > 0.026 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 24 && calidad > 1) { calidad = Math.max(1, Math.min(calidad, devicePixelRatio || 1) - 0.35); lentos = 0; escena.medir(); }
    requestAnimationFrame(paso); }; requestAnimationFrame(paso); },
  parar() { corre = false; },
  portada(valores, primera) { km = valores.reduce((a, b) => a + b, 0); modo = primera ? 'papel' : 'viaje'; document.body.classList.toggle('en-papel', primera); tm = 0; },
  nacer(f) { document.body.classList.remove('en-papel'); modo = 'nacer'; listo = f; tm = quieto ? 30 : 0; x = 0; pisoMeta = 0.66; },
  saltar() { listo = null; if (modo === 'nacer') tm = Math.max(tm, 20); },
  conTexto() { pisoMeta = 0.48; },
  vineta,
  final(valores, n) { document.body.classList.remove('en-papel'); km = n; modo = 'final'; tm = 0; xIni = 3000 + n * 90; pisoMeta = 0.44; },
  arte: (valores) => (c, W, alto) => { const n = valores.reduce((a, b) => a + b, 0), escala = 2.15, Wu = W / escala, lleno = n === 100; c.beginPath(); c.rect(36, 36, W - 72, alto - 36); c.clip(); pintar(c, W, alto, { hora: lleno ? 0.965 : Math.max(0.03, n / 100), x: 5200, t: 2, escala, piso: 0.68, camionX: lleno ? 0.34 : 0.45, camionZ: 0.8, casaX: lleno ? Wu * 0.76 : null, km: lleno ? null : n, kmX: Wu * 0.82 }); },
};

montar({
  llave: 'papa-respuestas-v1', familia: '2', REGALO, CAPITULOS, escena, musica,
  textos: {
    empezar: 'Arrancar', capitulos: 'El camino', aFinal: 'Ver dónde voy y crear mi código', archivo: 'papa',
    resumenVacio: 'Diez tramos de diez kilómetros. Empieza por el que quieras.', resumenLleno: 'Recorriste los cien kilómetros.',
    numero: (i, n) => `Kilómetro ${i} de ${n}`, capLleno: 'Tramo completo.', siguienteCap: 'Siguiente tramo', verFinal: 'Ver a dónde llegamos',
    vineta: [1080, 330], vinetaGrande: [1080, 720],
    final: (n, total) => (n === total ? [`Ya llegamos, ${REGALO.para}`, 'Cien kilómetros completos. Gracias por contarme el camino.'] : [`Vas en el kilómetro ${n}`, `Faltan ${total - n}. Puedes darme tu código hoy y seguir después.`]),
    tarjeta: { titulo: `Lo que ${REGALO.para} me contó`, pie: (n, a) => `${n} de 100 kilómetros, Navidad de ${a}`, papel: '#f4e8d0', tinta: '#1f2640', acento: '#1f2640', filo: '#1f2640', letraTitulo: '800 88px Overpass', letraTexto: 'Overpass' },
  },
});
