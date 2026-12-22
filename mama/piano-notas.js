// Worker: fabrica el sonido de cada tecla con matemáticas (nada que descargar).
// Modelo: parciales ligeramente desafinados hacia arriba como en una cuerda real, dos
// cuerdas por nota, caída en dos etapas y un golpe suave de fieltro.
const FS = 32000;
onmessage = ({ data: notas }) => {
  for (const midi of notas) {
    const f0 = 440 * Math.pow(2, (midi - 69) / 12);
    const dur = Math.min(8, 3.2 + (84 - midi) * 0.085), n = Math.round(dur * FS), s = new Float32Array(n);
    const B = 0.00018 * Math.pow(2, (midi - 48) / 18), cola = 2.6 * Math.pow(2, (60 - midi) / 22);
    for (let k = 1; k <= 16; k++) {
      const fk = f0 * k * Math.sqrt(1 + B * k * k);
      if (fk > 6500) break;
      const amp = Math.abs(Math.sin((k * Math.PI) / 7.6)) * Math.exp(-0.36 * (k - 1) - fk / 3400) + (k === 1 ? 0.42 : 0);
      for (const [des, peso, vida] of [[-0.00022, 0.62, 0.42], [0.00025, 0.38, 1.25]]) {
        const w = (2 * Math.PI * fk * (1 + des)) / FS, cos2 = 2 * Math.cos(w);
        const tau = (cola * vida) / (1 + 0.24 * (k - 1)), baja = Math.exp(-1 / (tau * FS));
        const fase = k * 1.7 + des * 9000;
        let a = Math.sin(fase - w), b = Math.sin(fase - 2 * w), env = amp * peso;
        for (let i = 0; i < n; i++) { const y = cos2 * a - b; b = a; a = y; s[i] += y * env; env *= baja; }
      }
    }
    let lp = 0;
    for (let i = 0; i < 0.05 * FS; i++) { lp += 0.09 * (Math.random() * 2 - 1 - lp); s[i] += lp * 0.55 * Math.exp(-i / (0.011 * FS)); }
    const sube = 0.005 * FS, baja = 0.5 * FS; let pico = 0;
    for (let i = 0; i < n; i++) { if (i < sube) s[i] *= i / sube; if (i > n - baja) s[i] *= (n - i) / baja; pico = Math.max(pico, Math.abs(s[i])); }
    for (let i = 0; i < n; i++) s[i] /= pico;
    postMessage({ midi, fs: FS, s }, [s.buffer]);
  }
  close();
};
