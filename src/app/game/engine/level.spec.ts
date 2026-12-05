import {
  ARENA,
  CHECKPOINTS,
  ENEMIES,
  GROUND,
  PITS,
  PLATFORMS,
  POWERS,
  START_X,
  WALL_X,
  WORLD,
  overPit,
} from './level';

describe('livello', () => {
  it('overPit riconosce l’interno delle buche ma non i bordi', () => {
    const [a, b] = PITS[0];
    expect(overPit((a + b) / 2)).toBe(true);
    expect(overPit(a)).toBe(false);
    expect(overPit(b)).toBe(false);
    expect(overPit(START_X)).toBe(false);
  });

  it('ogni nemico cammina a terra o appoggiato su una piattaforma', () => {
    for (const [x1, x2, y] of ENEMIES) {
      if (y === undefined) {
        expect(overPit(x1) || overPit(x2), `bug ${x1}-${x2} parte da una buca`).toBe(false);
        continue;
      }
      const platform = PLATFORMS.find(([p1, p2]) => x1 >= p1 && x2 <= p2);
      expect(platform, `bug ${x1}-${x2} senza piattaforma`).toBeDefined();
      expect(y, `bug ${x1}-${x2} non appoggiato`).toBe(platform![2]);
    }
  });

  it('i cartelli sono in ordine, dentro il mondo e non sopra le buche', () => {
    const xs = CHECKPOINTS.map((c) => c.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    for (const x of xs) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(WORLD);
      expect(overPit(x)).toBe(false);
    }
  });

  it('l’ultimo cartello si raggiunge solo dopo il boss', () => {
    expect(CHECKPOINTS.at(-1)!.x).toBeGreaterThan(WALL_X);
    expect(WALL_X).toBeGreaterThan(ARENA[1]);
  });

  it('nell’arena del boss non ci sono buche', () => {
    expect(PITS.some(([a, b]) => b > ARENA[0] && a < ARENA[1])).toBe(false);
  });

  it('le skill sono sopra il terreno e hanno id diversi', () => {
    for (const p of POWERS) expect(p.y).toBeLessThan(GROUND);
    expect(new Set(POWERS.map((p) => p.id)).size).toBe(POWERS.length);
  });
});
