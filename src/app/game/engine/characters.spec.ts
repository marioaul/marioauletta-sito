import { HERO_IDS, HEROES, PALETTES, Pose, buildPose } from './characters';

const POSES: Pose[] = ['idle', 'w1', 'w2', 'jump', 'wave1', 'wave2', 'cheer'];

describe('personaggi', () => {
  it('HERO_IDS segue l’ordine di HEROES', () => {
    expect(HERO_IDS).toEqual(HEROES.map((h) => h.id));
  });

  it('le statistiche vanno da 1 a 5', () => {
    for (const h of HEROES) for (const s of h.stats) expect(s >= 1 && s <= 5).toBe(true);
  });

  for (const hero of HERO_IDS) {
    for (const pose of POSES) {
      it(`${hero}/${pose}: ogni pixel ha un colore e sta nel canvas 20x26 dello sprite`, () => {
        const px = buildPose(hero, pose);
        expect(px.length).toBeGreaterThan(100);
        for (const [c, r, key] of px) {
          // HeroSprite disegna con un margine di 2 a sinistra e 1 in alto
          expect(c + 2, `colonna ${c}`).toBeGreaterThanOrEqual(0);
          expect(c + 2, `colonna ${c}`).toBeLessThan(20);
          expect(r + 1, `riga ${r}`).toBeGreaterThanOrEqual(0);
          expect(r + 1, `riga ${r}`).toBeLessThan(26);
          expect(PALETTES[hero][key], `colore "${key}"`).toBeDefined();
        }
      });
    }
  }

  it('la stessa posa viene riusata dalla cache', () => {
    expect(buildPose('normale', 'idle')).toBe(buildPose('normale', 'idle'));
  });
});
