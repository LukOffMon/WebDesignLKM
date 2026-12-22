// Botón «Dictar»: usa el reconocimiento de voz del navegador, si lo tiene.
// Escucha frase por frase (continuous = false) porque en Android el modo continuo repite texto.
const Voz = window.SpeechRecognition || window.webkitSpeechRecognition;
export const hayDictado = !!Voz;

export class Dictado {
  // frase(texto): ya entendida; oyendo(texto): lo que va escuchando; fin(motivo): terminó.
  constructor({ frase, oyendo, fin }) { this.cb = { frase, oyendo, fin }; this.activo = false; }

  empezar() {
    if (this.activo) return;
    this.activo = true; this.vacios = 0; this.#escucha();
  }

  #escucha() {
    const v = this.voz = new Voz(); let hubo = false, error = '';
    v.lang = 'es-MX'; v.interimResults = true; v.continuous = false; v.maxAlternatives = 1;
    v.onresult = (e) => {
      if (this.voz !== v) return;
      const r = e.results[0]; if (!r) return;
      const t = r[0].transcript.trim();
      if (r.isFinal) { if (!hubo && t) { hubo = true; this.cb.frase(t); } } else this.cb.oyendo(t);
    };
    v.onerror = (e) => { error = e.error; };
    v.onend = () => {
      if (this.voz !== v) return;
      this.vacios = hubo ? 0 : this.vacios + 1;
      const grave = error && error !== 'no-speech' && error !== 'aborted';
      // Sigue escuchando mientras hable; tras tres silencios seguidos se apaga solo.
      if (this.activo && !grave && this.vacios < 3) { try { this.#escucha(); return; } catch { error = 'start'; } }
      this.activo = false; this.voz = null; this.cb.fin(grave || error === 'start' ? error : '');
    };
    v.start();
  }

  // Espera la última frase: stop() entrega lo que falte antes de terminar.
  terminar() { if (!this.activo) return; this.activo = false; try { this.voz?.stop(); } catch { /* ya había terminado */ } }
  // Corta en seco y descarta lo que falte (al cambiar de pregunta).
  cancelar() { if (!this.voz) return; const v = this.voz; this.activo = false; this.voz = null; try { v.abort(); } catch { /* ya había terminado */ } this.cb.fin(''); }
}
