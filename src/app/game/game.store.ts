import { Injectable, computed, signal } from '@angular/core';
import { HERO_IDS, HeroId } from './engine/characters';
import { PowerId } from './engine/level';

export type GameState = 'title' | 'select' | 'play' | 'over' | 'win';

export interface Hud {
  lives: number;
  score: number;
  coins: number;
  missions: number;
  missionsTotal: number;
  bossHp: number;
  bossActive: boolean;
}
export interface Line {
  who: string;
  text: string;
}
export interface Toast {
  kind: string;
  text: string;
}
export interface Result {
  kind: 'win' | 'over';
  score: number;
  seconds: number;
  newBest: boolean;
}

/** Lettura e scrittura su localStorage che non rompe nulla se il browser lo blocca. */
function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage non disponibile */
  }
}

/**
 * Stato del gioco condiviso tra il motore (canvas) e l'interfaccia Angular (HUD, menu, scheda).
 * Il motore scrive, i componenti leggono tramite signal.
 */
@Injectable({ providedIn: 'root' })
export class GameStore {
  readonly reduceMotion =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  readonly state = signal<GameState>('title');
  readonly hero = signal<HeroId>(this.initialHero());
  readonly muted = signal(load('mario-muted') === '1');
  readonly best = signal(parseInt(load('mario-best') ?? '0', 10) || 0);
  readonly hud = signal<Hud>({
    lives: 3,
    score: 0,
    coins: 0,
    missions: 0,
    missionsTotal: 6,
    bossHp: 3,
    bossActive: false,
  });
  readonly collected = signal<ReadonlySet<PowerId>>(new Set());
  readonly result = signal<Result | null>(null);

  readonly toast = signal<Toast | null>(null);
  readonly line = signal<Line | null>(null);
  /** Testo del dialogo mostrato finora (effetto macchina da scrivere) */
  readonly typed = signal('');

  readonly playing = computed(
    () => this.state() === 'play' || this.state() === 'win' || this.state() === 'over',
  );

  private toastTimer?: ReturnType<typeof setTimeout>;
  private lineTimer?: ReturnType<typeof setTimeout>;
  private typeTimer?: ReturnType<typeof setInterval>;

  setHero(id: HeroId): void {
    this.hero.set(id);
    save('mario-char', id);
  }

  toggleMute(): void {
    this.muted.update((m) => !m);
    save('mario-muted', this.muted() ? '1' : '0');
  }

  saveBest(score: number): boolean {
    if (score <= this.best()) return false;
    this.best.set(score);
    save('mario-best', String(score));
    return true;
  }

  collect(id: PowerId): void {
    this.collected.update((set) => new Set([...set, id]));
  }

  notify(kind: string, text: string): void {
    this.toast.set({ kind, text });
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2400);
  }

  hideToast(): void {
    clearTimeout(this.toastTimer);
    this.toast.set(null);
  }

  /** Mostra un dialogo; si chiude da solo dopo il tempo che serve per leggerlo. */
  say(line: Line): void {
    this.hush();
    this.line.set(line);
    this.lineTimer = setTimeout(() => this.hush(), Math.min(9000, 2600 + line.text.length * 45));
    if (this.reduceMotion) {
      this.typed.set(line.text);
      return;
    }
    let n = 0;
    this.typed.set('');
    this.typeTimer = setInterval(() => {
      n += 2;
      this.typed.set(line.text.slice(0, n));
      if (n >= line.text.length) clearInterval(this.typeTimer);
    }, 22);
  }

  hush(): void {
    clearTimeout(this.lineTimer);
    clearInterval(this.typeTimer);
    this.line.set(null);
  }

  private initialHero(): HeroId {
    const saved = load('mario-char') as HeroId | null;
    return saved && HERO_IDS.includes(saved) ? saved : 'normale';
  }
}
