/** Effetti sonori chiptune generati con Web Audio: nessun file audio da scaricare. */
export type SfxName =
  | 'jump'
  | 'djump'
  | 'coin'
  | 'stomp'
  | 'hurt'
  | 'power'
  | 'sign'
  | 'bossHit'
  | 'shot'
  | 'gameover'
  | 'win';

export class Sfx {
  muted = false;
  private ctx: AudioContext | null = null;

  /** Va chiamato dentro un gesto dell'utente (click, tasto), altrimenti il browser blocca l'audio. */
  unlock(): void {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
      } catch {
        return;
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  play(name: SfxName): void {
    const t = this.tone.bind(this);
    switch (name) {
      case 'jump':
        t(330, 0.14, 'square', 0.05, 660);
        break;
      case 'djump':
        t(520, 0.12, 'square', 0.05, 1040);
        break;
      case 'coin':
        t(988, 0.07, 'square', 0.05);
        t(1319, 0.16, 'square', 0.05, 0, 0.07);
        break;
      case 'stomp':
        t(220, 0.12, 'square', 0.07, 80);
        break;
      case 'hurt':
        t(300, 0.3, 'sawtooth', 0.06, 70);
        break;
      case 'power':
        [523, 659, 784, 1047].forEach((f, i) => t(f, 0.1, 'square', 0.05, 0, i * 0.07));
        break;
      case 'sign':
        t(784, 0.08, 'triangle', 0.07);
        t(1175, 0.18, 'triangle', 0.07, 0, 0.08);
        break;
      case 'bossHit':
        t(150, 0.25, 'sawtooth', 0.08, 60);
        t(90, 0.3, 'square', 0.05, 40, 0.05);
        break;
      case 'shot':
        t(600, 0.08, 'triangle', 0.03, 300);
        break;
      case 'gameover':
        [392, 330, 262, 196].forEach((f, i) => t(f, 0.22, 'triangle', 0.07, 0, i * 0.2));
        break;
      case 'win':
        [523, 659, 784, 1047, 784, 1047].forEach((f, i) => t(f, 0.16, 'square', 0.05, 0, i * 0.12));
        break;
    }
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    slide = 0,
    delay = 0,
  ): void {
    const ctx = this.ctx;
    if (this.muted || !ctx) return;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, at + dur);
    gain.gain.setValueAtTime(vol, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }
}
