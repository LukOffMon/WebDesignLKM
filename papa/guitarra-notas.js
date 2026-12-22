// Worker: cuerda de guitarra pulsada (Karplus-Strong con afinación fina y caja de madera).
const FS = 32000;
onmessage = ({ data: notas }) => {
  for (const midi of notas) {
    const f0 = 440 * Math.pow(2, (midi - 69) / 12), n = Math.round(Math.min(5.5, 2.4 + (76 - midi) * 0.06) * FS), s = new Float32Array(n);
    const periodo = FS / f0 - 0.5, N = Math.floor(periodo), frac = periodo - N, C = (1 - frac) / (1 + frac), L = new Float32Array(N);
    // Pulsación: ruido suavizado por la yema del dedo, con el hueco del punto donde se pulsa
    let y = 0; const ruido = Float32Array.from({ length: N }, () => (y += 0.42 * (Math.random() * 2 - 1 - y)));
    const toque = Math.max(1, Math.round(N * 0.19)); let media = 0;
    for (let i = 0; i < N; i++) { L[i] = ruido[i] - 0.85 * ruido[(i - toque + N) % N]; media += L[i] / N; }
    for (let i = 0; i < N; i++) L[i] -= media;
    const baja = Math.pow(0.001, 1 / (f0 * (3.6 * Math.pow(2, (52 - midi) / 20) + 1)));
    let p = 0, ant = 0, ax = 0, ay = 0;
    for (let i = 0; i < n; i++) {
      const v = L[p]; s[i] = v;
      const lp = baja * (0.5 * v + 0.5 * ant); ant = v;
      const ap = C * lp + ax - C * ay; ax = lp; ay = ap; // retardo fraccionario: afina la cuerda
      L[p] = ap; if (++p === N) p = 0;
    }
    // Resonancias de la caja (aire ~105 Hz, tapa ~210 Hz)
    for (const [f, q, g] of [[105, 7, 0.55], [212, 9, 0.4], [420, 6, 0.18]]) {
      const w = (2 * Math.PI * f) / FS, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = (-2 * Math.cos(w)) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < n; i++) { const x = s[i], r = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = r; s[i] = x + g * 4 * r; }
    }
    const fin = 0.4 * FS; let pico = 0;
    for (let i = 0; i < n; i++) { if (i < 40) s[i] *= i / 40; if (i > n - fin) s[i] *= (n - i) / fin; pico = Math.max(pico, Math.abs(s[i])); }
    for (let i = 0; i < n; i++) s[i] /= pico;
    postMessage({ midi, fs: FS, s }, [s.buffer]);
  }
  close();
};
