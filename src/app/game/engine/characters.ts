/**
 * Personaggi pixel di Mario: normale, programmatore, sportivo.
 * Ogni personaggio è 16x24 pixel: testa + busto + gambe, più le braccia alzate
 * per salto, saluto ed esultanza. Le lettere delle griglie sono chiavi della palette.
 */
export type HeroId = 'normale' | 'programmatore' | 'sportivo';
export type Pose = 'idle' | 'w1' | 'w2' | 'jump' | 'wave1' | 'wave2' | 'cheer';

export interface HeroInfo {
  id: HeroId;
  name: string;
  tag: string;
  perk: string;
  /** Vite, salto, velocità (da 1 a 5) */
  stats: [number, number, number];
}

export const HEROES: HeroInfo[] = [
  {
    id: 'normale',
    name: 'NORMALE',
    tag: 'Maglietta, jeans e sneakers: il Mario di tutti i giorni.',
    perk: 'PARTE CON 4 VITE',
    stats: [4, 3, 3],
  },
  {
    id: 'programmatore',
    name: 'PROGRAMMATORE',
    tag: 'Occhiali, felpa e codice in testa.',
    perk: 'DOPPIO SALTO DA SUBITO',
    stats: [3, 5, 3],
  },
  {
    id: 'sportivo',
    name: 'SPORTIVO',
    tag: 'Fascia, canotta e scarpe da basket.',
    perk: 'PIÙ VELOCE, SALTA PIÙ IN ALTO',
    stats: [3, 4, 5],
  },
];

export const HERO_IDS: HeroId[] = HEROES.map((h) => h.id);

const HEADS: Record<HeroId, string[]> = {
  normale: [
    '................',
    '.....kkkkkk.....',
    '....kHhhHHHkk...',
    '...kHHHHhhHHHk..',
    '..kHHHHHHHHHHHk.',
    '..kHHHHHHhHHHHk.',
    '..kHHHSHSSSHHHk.',
    '..kHSSkSSSSkSSk.',
    '..ksSSkSSSSkSsk.',
    '..ksSSSSSSSSSsk.',
    '...kSSSSMMSSSk..',
    '....kksSSSSkk...',
  ],
  programmatore: [
    '................',
    '.....kkkkkk.....',
    '....kHhhHHHkk...',
    '...kHHHHhhHHHk..',
    '..kHHHHHHHHHHHk.',
    '..kHHHHHHhHHHHk.',
    '..kHHHSHSSSHHHk.',
    '..kHGGGGSGGGGHk.',
    '..ksGLkGGGLkGsk.',
    '..ksGLkGSGLkGsk.',
    '...kSSSSMMSSSk..',
    '....kksSSSSkk...',
  ],
  sportivo: [
    '................',
    '.....kkkkkk.....',
    '....kHhhHHHkk...',
    '...kHHHHhhHHHk..',
    '..kXXXXXXXXXXXk.',
    '..kxXXXXXXXXXxk.',
    '..kHHSSSSSSSHHk.',
    '..kHSSkSSSSkSSk.',
    '..ksSSkSSSSkSsk.',
    '..ksSSSSSSSSSsk.',
    '...kSSSsMMsSSk..',
    '....kksSSSSkk...',
  ],
};

const TORSO: Record<HeroId, string[]> = {
  normale: [
    '....kkAAAAkk....',
    '..kkAAAAAAAAkk..',
    '.kaAAAAAAAAAAak.',
    '.kaAkAAAAWYkAak.',
    '.kSkaAAAAYWakSk.',
    '.kSkaaaaaaaakSk.',
    '..kkkPPPPPPkkk..',
  ],
  programmatore: [
    '...kCCYkkYCCk...',
    '..kAkCCAACCkAk..',
    '.kaAAkYAAYkAAak.',
    '.kaAAAYAAYAAAak.',
    '.kSkaAAAAAAakSk.',
    '.kSkaAaaaaAakSk.',
    '..kkkPPPPPPkkk..',
  ],
  sportivo: [
    '....kkSSSSkk....',
    '...kAAkSSkAAk...',
    '..kSkAAXAXAkSk..',
    '..kSkAAXXXAkSk..',
    '..kSkAAAAXAkSk..',
    '..kSkaaaaaakSk..',
    '...kkPPPPPPkkk..',
  ],
};

type LegPose = 'idle' | 'w1' | 'w2' | 'jump';
const LEGS: Record<'pants' | 'shorts', Record<LegPose, string[]>> = {
  pants: {
    idle: [
      '....kPPPPPPk....',
      '....kPPkkPPk....',
      '....kppk.kppk...',
      '...kBBBk.kBBBk..',
      '...kbbbk.kbbbk..',
    ],
    w1: [
      '....kPPPPPPk....',
      '...kPPk..kPPk...',
      '..kppk....kppk..',
      '..kBBBk...kBBBk.',
      '..kbbbk...kbbbk.',
    ],
    w2: [
      '....kPPPPPPk....',
      '....kPPPPPk.....',
      '.....kppPk......',
      '....kBBBBBk.....',
      '....kbbbbbk.....',
    ],
    jump: [
      '....kPPPPPPk....',
      '...kPPk.kPPk....',
      '..kBBBk.kppk....',
      '..kbbbk.kBBBk...',
      '........kbbbk...',
    ],
  },
  shorts: {
    idle: [
      '....kPPPPPPk....',
      '....kpPkkPpk....',
      '....kSSk.kSSk...',
      '...kBBBk.kBBBk..',
      '...kbbbk.kbbbk..',
    ],
    w1: [
      '....kPPPPPPk....',
      '...kpPk..kPpk...',
      '..kSSk....kSSk..',
      '..kBBBk...kBBBk.',
      '..kbbbk...kbbbk.',
    ],
    w2: [
      '....kPPPPPPk....',
      '....kpPPPpk.....',
      '.....kSSSk......',
      '....kBBBBBk.....',
      '....kbbbbbk.....',
    ],
    jump: [
      '....kPPPPPPk....',
      '...kpPk.kPpk....',
      '..kBBBk.kSSk....',
      '..kbbbk.kBBBk...',
      '........kbbbk...',
    ],
  },
};

/** Braccio alzato (lato destro): h = mano, f = avambraccio, u = spalla. */
const ARM_UP = ['.kk.', 'khhk', 'khhk', 'kffk', 'kffk', 'kffk', 'kuuk', 'kuuk', 'kuuk'];
const ARM_TILT = ['..kk', '.khh', 'kfhk', 'kffk', 'kffk', 'kffk', 'kuuk', 'kuuk', 'kuuk'];

interface BodyInfo {
  legs: 'pants' | 'shorts';
  edge: [number, number];
  armX: number;
  f: string;
  u: string;
}
const BODY: Record<HeroId, BodyInfo> = {
  normale: { legs: 'pants', edge: [3, 12], armX: 13, f: 'S', u: 'A' },
  programmatore: { legs: 'pants', edge: [3, 12], armX: 13, f: 'A', u: 'A' },
  sportivo: { legs: 'shorts', edge: [4, 11], armX: 12, f: 'S', u: 'S' },
};

const SKIN = { k: '#1a1024', H: '#3a2418', h: '#6b4430', S: '#f0b98d', s: '#d08e66', M: '#b5524a' };
export const PALETTES: Record<HeroId, Record<string, string>> = {
  normale: {
    ...SKIN,
    A: '#3fb6a8',
    a: '#2a7f78',
    W: '#f4ecdf',
    Y: '#ffcf4a',
    P: '#3c5a99',
    p: '#2b4170',
    B: '#f4ecdf',
    b: '#c94f5f',
  },
  programmatore: {
    ...SKIN,
    A: '#7d5fb8',
    a: '#5b3f8f',
    C: '#2b2142',
    Y: '#f4ecdf',
    G: '#3a2c52',
    L: '#bfe6ff',
    P: '#2d3557',
    p: '#1f2540',
    B: '#3fb6a8',
    b: '#f4ecdf',
  },
  sportivo: {
    ...SKIN,
    X: '#ff5d73',
    x: '#c94f5f',
    A: '#ffcf4a',
    a: '#d9a520',
    P: '#5b3f8f',
    p: '#3b2766',
    B: '#ff5d73',
    b: '#f4ecdf',
  },
};

/** Un pixel: colonna, riga, chiave della palette. */
type Px = [number, number, string];
const cache = new Map<string, Px[]>();

export function buildPose(hero: HeroId, pose: Pose): Px[] {
  const key = hero + pose;
  const hit = cache.get(key);
  if (hit) return hit;

  const body = BODY[hero];
  const legPose: LegPose =
    pose === 'jump'
      ? 'jump'
      : pose === 'w1' || pose === 'w2'
        ? pose
        : pose === 'cheer'
          ? 'w1'
          : 'idle';
  const rows = [...HEADS[hero], ...TORSO[hero], ...LEGS[body.legs][legPose]].map((r) =>
    r.split(''),
  );
  const up = {
    L: pose === 'cheer',
    R: pose === 'wave1' || pose === 'wave2' || pose === 'cheer' || pose === 'jump',
  };

  // con il braccio alzato si toglie quello lungo il fianco
  (['L', 'R'] as const).forEach((side) => {
    if (!up[side]) return;
    const e = side === 'L' ? body.edge[0] : body.edge[1];
    for (let r = 14; r <= 17; r++) {
      for (let c = 0; c < 16; c++)
        if ((side === 'L' && c < e) || (side === 'R' && c > e)) rows[r][c] = '.';
      rows[r][e] = 'k';
    }
  });

  const px: Px[] = [];
  rows.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v !== '.') px.push([c, r, v]);
    }),
  );

  (['L', 'R'] as const).forEach((side) => {
    if (!up[side]) return;
    const grid = pose === 'wave2' ? ARM_TILT : ARM_UP;
    grid.forEach((row, r) =>
      [...row].forEach((v, c) => {
        if (v === '.') return;
        const key2 = v === 'h' ? 'S' : v === 'f' ? body.f : v === 'u' ? body.u : v;
        let x = body.armX + c;
        if (side === 'L') x = 15 - x;
        px.push([x, 5 + r, key2]);
      }),
    );
  });

  cache.set(key, px);
  return px;
}

/** Disegna il personaggio: (x, y) è l'angolo in alto a sinistra del riquadro 16x24. */
export function drawHero(
  ctx: CanvasRenderingContext2D,
  hero: HeroId,
  pose: Pose,
  x: number,
  y: number,
  flip = false,
  scale = 1,
): void {
  const pal = PALETTES[hero];
  for (const [c, r, key] of buildPose(hero, pose)) {
    const cx = flip ? 15 - c : c;
    ctx.fillStyle = pal[key];
    ctx.fillRect(Math.round(x + cx * scale), Math.round(y + r * scale), scale, scale);
  }
}
