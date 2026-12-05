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
});
