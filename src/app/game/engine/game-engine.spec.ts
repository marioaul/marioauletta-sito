import { TestBed } from '@angular/core/testing';
import { GameStore } from '../game.store';
import { GameEngine, createGameEngine } from './game-engine';
import { ARENA, START_X } from './level';
import { Sfx } from './sfx';

/** Il ciclo del motore gira su requestAnimationFrame: qui i fotogrammi li avanziamo a mano. */
let frames: FrameRequestCallback[] = [];
function step(n = 1): void {
  for (let i = 0; i < n; i++) {
    const queue = frames;
    frames = [];
    queue.forEach((cb) => cb(performance.now()));
  }
}

describe('motore del gioco', () => {
  let store: GameStore;
  let engine: GameEngine;

  beforeEach(() => {
    localStorage.clear();
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', () => (frames = []));
    store = TestBed.inject(GameStore);
    engine = createGameEngine(document.createElement('canvas'), store, new Sfx());
  });

  afterEach(() => {
    engine.destroy();
    vi.unstubAllGlobals();
  });

  /** Porta il giocatore dentro l'arena e aspetta che il boss si svegli. */
  function enterArena(): void {
    engine.begin();
    engine.debug.teleport(ARENA[0] + 50);
    step(30);
    expect(engine.debug.boss().active).toBe(true);
  }

  it('begin avvia la partita dal punto di partenza', () => {
    engine.begin();
    expect(store.state()).toBe('play');
    expect(engine.debug.player().x).toBe(START_X);
    expect(store.hud().lives).toBe(4); // il personaggio normale ha 4 vite
  });

  it('il personaggio si muove a destra con il tasto premuto', () => {
    engine.begin();
    engine.keys.r = true;
    step(20);
    expect(engine.debug.player().x).toBeGreaterThan(START_X + 10);
  });

  it('con il boss attivo non si può uscire dall’arena a sinistra', () => {
    enterArena();
    engine.keys.l = true;
    for (let i = 0; i < 120 && store.state() === 'play'; i++) {
      step();
      expect(engine.debug.player().x).toBeGreaterThanOrEqual(ARENA[0]);
    }
  });

  it('cadendo con il boss attivo si riparte dentro l’arena, non fuori inquadratura', () => {
    enterArena();
    engine.debug.player().y = 400;
    step();
    expect(engine.debug.player().x).toBeGreaterThanOrEqual(ARENA[0]);
    expect(engine.debug.player().x).toBeLessThan(ARENA[1]);
  });

  it('il programmatore parte con TypeScript già raccolto', () => {
    store.setHero('programmatore');
    engine.begin();
    expect(store.collected().has('TS')).toBe(true);
  });

  it('gli altri personaggi partono senza skill raccolte', () => {
    store.setHero('sportivo');
    engine.begin();
    expect(store.collected().size).toBe(0);
  });

  it('il codice segreto in partita dà una vita in più', () => {
    engine.begin();
    const before = store.hud().lives;
    engine.konami();
    expect(store.hud().lives).toBe(before + 1);
  });

  it('toTitle riporta al titolo e azzera la partita', () => {
    engine.begin();
    engine.keys.r = true;
    step(20);
    engine.toTitle();
    expect(store.state()).toBe('title');
    expect(engine.debug.player().x).toBe(START_X);
    expect(store.hud().score).toBe(0);
  });
});
