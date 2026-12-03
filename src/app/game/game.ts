import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { HeroSprite } from '../shared/hero-sprite';
import { HEROES, HERO_IDS, HeroId } from './engine/characters';
import { GameEngine, Keys, createGameEngine } from './engine/game-engine';
import { Sfx } from './engine/sfx';
import { GameStore } from './game.store';

type Dir = keyof Keys;
const KEYMAP: Record<Dir, string[]> = {
  l: ['ArrowLeft', 'KeyA'],
  r: ['ArrowRight', 'KeyD'],
  j: ['Space', 'ArrowUp', 'KeyW'],
};
const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

@Component({
  selector: 'app-game',
  imports: [HeroSprite],
  templateUrl: './game.html',
  styleUrl: './game.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeyDown($event)',
    '(document:keyup)': 'onKeyUp($event)',
    '(window:blur)': 'releaseAll()',
    '(document:visibilitychange)': 'releaseAll()',
    '(window:pointerup)': 'onWindowPointerUp($event)',
  },
})
export class Game {
  protected readonly store = inject(GameStore);
  protected readonly heroes = HEROES;
  protected readonly statLabels = ['VITE', 'SALTO', 'VELOCITÀ'];
  protected readonly pips = [0, 1, 2, 3, 4];
  protected readonly padList: { dir: Dir; icon: string; label: string }[] = [
    { dir: 'l', icon: '◀', label: 'Vai a sinistra' },
    { dir: 'j', icon: '▲', label: 'Salta' },
    { dir: 'r', icon: '▶', label: 'Vai a destra' },
  ];

  protected readonly hearts = computed(() => {
    const lives = this.store.hud().lives;
    return lives > 0 ? '♥'.repeat(Math.min(lives, 6)) : '-';
  });

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('game');
  private readonly screen = viewChild.required<ElementRef<HTMLElement>>('screen');
  private readonly sfx = new Sfx();
  private engine?: GameEngine;

  /** Tasti tenuti premuti: tastiera per codice, tasti a schermo per pointerId */
  private kb: Record<string, boolean> = {};
  private pads: Record<Dir, Set<number | string>> = { l: new Set(), r: new Set(), j: new Set() };
  protected readonly padOn = signal({ l: false, r: false, j: false });
  private konamiPos = 0;

  constructor() {
    afterNextRender(() => {
      this.engine = createGameEngine(this.canvas().nativeElement, this.store, this.sfx);
      if (isDevMode()) (window as unknown as { __game: unknown }).__game = this.engine.debug;
    });
    inject(DestroyRef).onDestroy(() => this.engine?.destroy());
    effect(() => {
      this.sfx.muted = this.store.muted();
    });
  }

  // ---------- flusso ----------
  protected openSelect(): void {
    const s = this.store.state();
    if (s === 'play' || s === 'select') return;
    this.sfx.unlock();
    this.store.result.set(null);
    this.store.state.set('select');
    setTimeout(() => this.focusCard());
  }

  protected choose(id: HeroId): void {
    if (this.store.state() !== 'select') return;
    if (this.store.hero() === id) {
      this.begin();
      return;
    }
    this.store.setHero(id);
    this.sfx.play('coin');
    setTimeout(() => this.focusCard());
  }

  protected step(d: number): void {
    const i = HERO_IDS.indexOf(this.store.hero());
    this.store.setHero(HERO_IDS[(i + d + HERO_IDS.length) % HERO_IDS.length]);
    this.sfx.play('coin');
    setTimeout(() => this.focusCard());
  }

  protected begin(): void {
    this.engine?.begin();
    this.screen().nativeElement.focus({ preventScroll: true });
  }

  protected goToSheet(): void {
    this.engine?.toTitle();
    document
      .getElementById('scheda')
      ?.scrollIntoView({ behavior: this.store.reduceMotion ? 'auto' : 'smooth' });
  }

  protected toggleMute(): void {
    this.store.toggleMute();
    if (!this.store.muted()) {
      this.sfx.unlock();
      this.sfx.play('coin');
    }
  }

  protected pad(n: number, len: number): string {
    return String(n).padStart(len, '0');
  }

  protected time(seconds: number): string {
    return Math.floor(seconds / 60) + ':' + this.pad(seconds % 60, 2);
  }

  private focusCard(): void {
    this.screen()
      .nativeElement.querySelector<HTMLElement>('.card[aria-checked="true"]')
      ?.focus({ preventScroll: true });
  }

  // ---------- tastiera ----------
  protected onKeyDown(e: KeyboardEvent): void {
    this.trackKonami(e.key);
    const state = this.store.state();
    const screen = this.screen().nativeElement;

    if (state === 'select') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.step(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.step(1);
      else if (['Enter', 'Space', 'ArrowUp', 'KeyW'].includes(e.code)) this.begin();
      else if (e.code === 'Escape') this.store.state.set('title');
      else return;
      e.preventDefault();
      return;
    }
    if (state !== 'play' && e.key === 'Enter' && document.activeElement === screen) {
      e.preventDefault();
      this.openSelect();
      return;
    }
    const inGame = state === 'play' && screen.contains(document.activeElement);
    if (!inGame) return;
    const all = [...KEYMAP.l, ...KEYMAP.r, ...KEYMAP.j, 'ArrowDown'];
    if (all.includes(e.code)) {
      e.preventDefault();
      this.kb[e.code] = true;
      this.syncKeys();
    }
  }

  protected onKeyUp(e: KeyboardEvent): void {
    this.kb[e.code] = false;
    this.syncKeys();
  }

  private trackKonami(key: string): void {
    const want = KONAMI[this.konamiPos];
    this.konamiPos =
      key === want || key.toLowerCase() === want ? this.konamiPos + 1 : key === KONAMI[0] ? 1 : 0;
    if (this.konamiPos === KONAMI.length) {
      this.konamiPos = 0;
      this.engine?.konami();
      this.store.notify('Codice segreto', 'Vecchia scuola: +1 vita e arrivano le rondini');
    }
  }

  // ---------- tasti a schermo ----------
  protected padDown(dir: Dir, e: PointerEvent): void {
    e.preventDefault();
    if (this.padMenu(dir)) return;
    this.pads[dir].add(e.pointerId);
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* pointer già rilasciato */
    }
    this.syncKeys();
  }

  protected padUp(dir: Dir, e: PointerEvent): void {
    this.pads[dir].delete(e.pointerId);
    this.syncKeys();
  }

  protected padKey(dir: Dir, e: KeyboardEvent, down: boolean): void {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    e.stopPropagation();
    if (down && this.padMenu(dir)) return;
    if (down) this.pads[dir].add('kbd');
    else this.pads[dir].delete('kbd');
    this.syncKeys();
  }

  protected padBlur(dir: Dir): void {
    this.pads[dir].delete('kbd');
    this.syncKeys();
  }

  protected onWindowPointerUp(e: PointerEvent): void {
    (Object.keys(this.pads) as Dir[]).forEach((d) => this.pads[d].delete(e.pointerId));
    this.syncKeys();
  }

  protected releaseAll(): void {
    this.kb = {};
    this.pads = { l: new Set(), r: new Set(), j: new Set() };
    this.syncKeys();
  }

  /** Nei menu i tasti a schermo servono a navigare invece che a muoversi. */
  private padMenu(dir: Dir): boolean {
    const state = this.store.state();
    if (state === 'title') {
      this.openSelect();
      return true;
    }
    if (state === 'select') {
      if (dir === 'j') this.begin();
      else this.step(dir === 'l' ? -1 : 1);
      return true;
    }
    return false;
  }

  private syncKeys(): void {
    const keys = this.engine?.keys;
    (Object.keys(KEYMAP) as Dir[]).forEach((d) => {
      if (keys) keys[d] = KEYMAP[d].some((code) => this.kb[code]) || this.pads[d].size > 0;
    });
    this.padOn.set({ l: this.pads.l.size > 0, r: this.pads.r.size > 0, j: this.pads.j.size > 0 });
  }
}
