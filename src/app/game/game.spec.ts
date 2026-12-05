import { TestBed } from '@angular/core/testing';
import { Game } from './game';
import { GameStore } from './game.store';

function key(code: string, keyName = code): void {
  document.dispatchEvent(new KeyboardEvent('keydown', { code, key: keyName, bubbles: true }));
}

describe('Game', () => {
  beforeEach(() => localStorage.clear());

  async function setup() {
    const fixture = TestBed.createComponent(Game);
    await fixture.whenStable();
    const store = TestBed.inject(GameStore);
    const screen = fixture.nativeElement.querySelector('.screen') as HTMLElement;
    return { fixture, store, screen };
  }

  it('mostra il titolo e con START apre la scelta del personaggio', async () => {
    const { fixture, store } = await setup();
    const start = fixture.nativeElement.querySelector('.title .start') as HTMLButtonElement;
    expect(start).toBeTruthy();
    start.click();
    await fixture.whenStable();
    expect(store.state()).toBe('select');
    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(3);
  });

  it('nella scelta le frecce cambiano personaggio', async () => {
    const { store } = await setup();
    store.state.set('select');
    key('ArrowRight');
    expect(store.hero()).toBe('programmatore');
    key('ArrowLeft');
    key('ArrowLeft');
    expect(store.hero()).toBe('sportivo');
  });

  it('a fine partita Invio non apre la scelta prima del riepilogo', async () => {
    const { store, screen } = await setup();
    store.state.set('over');
    store.result.set(null);
    screen.focus();
    key('Enter');
    expect(store.state()).toBe('over');

    store.result.set({ kind: 'over', score: 100, seconds: 30, newBest: false });
    key('Enter');
    expect(store.state()).toBe('select');
    expect(store.result()).toBeNull();
  });

  it('il riepilogo mostra punti e tempo', async () => {
    const { fixture, store } = await setup();
    store.state.set('win');
    store.result.set({ kind: 'win', score: 4200, seconds: 75, newBest: true });
    await fixture.whenStable();
    const text = (fixture.nativeElement.querySelector('.over') as HTMLElement).textContent!;
    expect(text).toContain('LIVELLO COMPLETATO');
    expect(text).toContain('004200');
    expect(text).toContain('1:15');
    expect(text).toContain('NUOVO RECORD');
  });

  it('i tasti a schermo ci sono solo durante la partita', async () => {
    const { fixture, store } = await setup();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.pad').length).toBe(0);
    store.state.set('play');
    await fixture.whenStable();
    expect(el.querySelectorAll('.screen .touch .pad').length).toBe(3);
  });

  it('l’icona del tutto schermo sta dentro il riquadro del gioco', async () => {
    const { fixture } = await setup();
    expect(fixture.nativeElement.querySelector('.screen > .fs-btn')).toBeTruthy();
  });

  it('le frecce stanno insieme e il salto è separato', async () => {
    const { fixture, store } = await setup();
    store.state.set('play');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const dirs = (sel: string) =>
      [...el.querySelectorAll(`${sel} .pad`)].map((b) => b.getAttribute('data-dir'));
    expect(dirs('.move')).toEqual(['l', 'r']);
    expect(dirs('.jump')).toEqual(['j']);
  });

  it('il pulsante tutto schermo apre e chiude la modalità', async () => {
    const { fixture } = await setup();
    const el = fixture.nativeElement as HTMLElement;
    const btn = el.querySelector('.fs-btn') as HTMLButtonElement;
    const stage = el.querySelector('.stage') as HTMLElement;

    btn.click();
    await fixture.whenStable();
    expect(stage.classList).toContain('fs');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.style.overflow).toBe('hidden');

    btn.click();
    await fixture.whenStable();
    expect(stage.classList).not.toContain('fs');
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('Esc chiude il tutto schermo', async () => {
    const { fixture } = await setup();
    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('.fs-btn') as HTMLButtonElement).click();
    await fixture.whenStable();
    key('Escape');
    await fixture.whenStable();
    expect(el.querySelector('.stage')!.classList).not.toContain('fs');
  });

  it('usa il fullscreen del browser quando c’è', async () => {
    const { fixture } = await setup();
    const el = fixture.nativeElement as HTMLElement;
    const stage = el.querySelector('.stage') as HTMLElement;
    const request = vi.fn(() => Promise.resolve());
    stage.requestFullscreen = request;
    (el.querySelector('.fs-btn') as HTMLButtonElement).click();
    expect(request).toHaveBeenCalled();
  });

  it('a tutto schermo blocca lo schermo in orizzontale dove si può (Android)', async () => {
    const lock = vi.fn(() => Promise.resolve());
    const unlock = vi.fn();
    Object.defineProperty(screen, 'orientation', {
      configurable: true,
      value: { lock, unlock },
    });
    try {
      const { fixture } = await setup();
      const el = fixture.nativeElement as HTMLElement;
      (el.querySelector('.stage') as HTMLElement).requestFullscreen = () => Promise.resolve();
      const btn = el.querySelector('.fs-btn') as HTMLButtonElement;
      btn.click();
      await fixture.whenStable();
      await Promise.resolve();
      expect(lock).toHaveBeenCalledWith('landscape');
      btn.click();
      expect(unlock).toHaveBeenCalled();
    } finally {
      Reflect.deleteProperty(screen, 'orientation');
    }
  });

  it('se il browser esce dal fullscreen (Esc, gesto) la modalità si chiude', async () => {
    const { fixture } = await setup();
    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('.fs-btn') as HTMLButtonElement).click();
    await fixture.whenStable();
    document.dispatchEvent(new Event('fullscreenchange'));
    await fixture.whenStable();
    expect(el.querySelector('.stage')!.classList).not.toContain('fs');
  });
});
