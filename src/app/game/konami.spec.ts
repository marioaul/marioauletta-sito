import { KONAMI_CODE, KonamiTracker } from './konami';

function pressAll(t: KonamiTracker, keys: readonly string[]): boolean[] {
  return keys.map((k) => t.press(k));
}

describe('KonamiTracker', () => {
  it('riconosce la sequenza esatta solo all’ultimo tasto', () => {
    const results = pressAll(new KonamiTracker(), KONAMI_CODE);
    expect(results.slice(0, -1).every((r) => !r)).toBe(true);
    expect(results.at(-1)).toBe(true);
  });

  it('accetta le lettere maiuscole (Caps Lock o Shift)', () => {
    const keys = [...KONAMI_CODE.slice(0, 8), 'B', 'A'];
    expect(pressAll(new KonamiTracker(), keys).at(-1)).toBe(true);
  });

  it('funziona anche con tre ↑ all’inizio', () => {
    const keys = ['ArrowUp', ...KONAMI_CODE];
    expect(pressAll(new KonamiTracker(), keys).at(-1)).toBe(true);
  });

  it('funziona dopo tasti a caso', () => {
    const keys = ['x', 'ArrowLeft', 'Enter', ...KONAMI_CODE];
    expect(pressAll(new KonamiTracker(), keys).at(-1)).toBe(true);
  });

  it('non scatta con una sequenza sbagliata', () => {
    const keys = [...KONAMI_CODE.slice(0, 9), 'b'];
    expect(pressAll(new KonamiTracker(), keys).some(Boolean)).toBe(false);
  });

  it('dopo aver completato il codice riparte da zero', () => {
    const t = new KonamiTracker();
    pressAll(t, KONAMI_CODE);
    expect(t.press('a')).toBe(false);
    expect(pressAll(t, KONAMI_CODE).at(-1)).toBe(true);
  });
});
