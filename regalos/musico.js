// Toca una partitura en vivo con un instrumento sintetizado en un worker. Sin archivos de audio.
export function sala(ctx, { brillo = 4200, humedad = 0.5, largo = 3.4 } = {}) {
  const entrada = ctx.createGain(), seco = ctx.createGain(), humedo = ctx.createGain(), eco = ctx.createConvolver(), filtro = ctx.createBiquadFilter(), sal = ctx.createGain();
  const n = Math.round(ctx.sampleRate * largo), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, k = 0.5 * (1 - t) + 0.04; y += k * (Math.random() * 2 - 1 - y); d[i] = y * Math.pow(1 - t, 3.2) * Math.min(1, i / 700); } }
  eco.buffer = ir; filtro.type = 'lowpass'; filtro.frequency.value = brillo; seco.gain.value = 0.8; humedo.gain.value = humedad;
  entrada.connect(filtro); filtro.connect(seco).connect(sal); filtro.connect(eco).connect(humedo).connect(sal);
  return { entrada, sal };
}

export function tocarNota(ctx, teclas, muestras, destino, m, t, v, ancho = 45) {
  let base = null;
  for (const b of muestras) if (teclas.has(b) && (base === null || Math.abs(b - m) < Math.abs(base - m))) base = b;
  if (base === null) return;
  const f = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.();
  f.buffer = teclas.get(base); f.playbackRate.value = Math.pow(2, (m - base) / 12); g.gain.value = v;
  if (p) { p.pan.value = Math.max(-0.45, Math.min(0.45, (m - 60) / ancho)); f.connect(g).connect(p).connect(destino); } else f.connect(g).connect(destino);
  f.start(Math.max(ctx.currentTime, t));
}

export class Musico {
  constructor({ worker, muestras, compas, volumen = 1.5, sala: ajustes }) { Object.assign(this, { worker, muestras, compas, volumen, ajustes }); this.teclas = new Map(); this.k = 0; this.activo = false; }

  // Debe llamarse desde un toque: los celulares no permiten sonido sin permiso.
  tocar() {
    if (this.activo) return;
    this.activo = true;
    if (!this.ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* solo iOS reciente */ }
      const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const s = sala(ctx, this.ajustes); this.entrada = s.entrada; this.vol = ctx.createGain(); this.vol.gain.value = 0; s.sal.connect(this.vol).connect(ctx.destination);
      const w = new Worker(this.worker);
      w.onmessage = ({ data }) => { const b = ctx.createBuffer(1, data.s.length, data.fs); b.copyToChannel(data.s, 0); this.teclas.set(data.midi, b); };
      w.postMessage([...this.muestras].sort((a, b) => Math.abs(a - 52) - Math.abs(b - 52)));
      document.addEventListener('visibilitychange', () => { if (!this.activo) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
    }
    this.ctx.resume();
    this.#sube(this.volumen, 2.5);
    clearInterval(this.reloj); this.reloj = setInterval(() => this.#sigue(), 400); this.#sigue();
  }

  callar() {
    if (!this.activo) return;
    this.activo = false; this.#sube(0, 0.4); clearInterval(this.reloj);
    setTimeout(() => { if (!this.activo) this.ctx.suspend(); }, 600);
  }

  #sube(v, seg) { const g = this.vol.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + seg); }

  #sigue() {
    const ahora = this.ctx.currentTime;
    if (this.teclas.size < Math.min(10, this.muestras.length)) { this.prox = 0; return; }
    if (!this.prox || this.prox < ahora - 0.3) this.prox = ahora + 0.15;
    while (this.prox < ahora + 1.5) { this.prox += this.compas(this.ctx, this.teclas, this.entrada, this.k, this.prox); this.k++; }
  }
}
