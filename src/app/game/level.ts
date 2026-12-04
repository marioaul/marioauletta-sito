/**
 * Il livello: Sarno al tramonto, una tappa della carriera per cartello.
 * Coordinate in pixel del mondo (lo schermo è 320x180, il mondo è largo WORLD).
 */
export const VIEW_W = 320;
export const VIEW_H = 180;
export const GROUND = 150;
export const WORLD = 1960;
export const START_X = 40;
/** Altezza della hitbox del personaggio (lo sprite è 16x24) */
export const PLAYER_H = 22;

export interface Checkpoint {
  x: number;
  name: string;
  col: string;
  who: string;
  text: string;
}

export const CHECKPOINTS: Checkpoint[] = [
  {
    x: 90,
    name: 'LAUREA',
    col: '#5fa8ff',
    who: 'TUTORIAL',
    text: 'Tutorial completato: laurea in Informatica (L-31). Salta sui bug e raccogli le skill!',
  },
  {
    x: 380,
    name: 'DA VINCI',
    col: '#5fa8ff',
    who: 'LIVELLO 1 · BMW ZIM-H',
    text: 'Da Vinci Italia, team di diagnostica BMW ZIM-H. Requisiti e test su DOORS, test su CANoe e SWATT, configurazione Tresos.',
  },
  {
    x: 700,
    name: 'DA VINCI',
    col: '#5fa8ff',
    who: 'LIVELLO 2 · MOTHERSON (HKMC)',
    text: 'Microcontrollori per Motherson (HKMC): sviluppo su AURIX con winIDEA, E-Sys e pipeline Jenkins.',
  },
  {
    x: 1010,
    name: 'DA VINCI',
    col: '#5fa8ff',
    who: 'LIVELLO 3 · PROGETTO BRM',
    text: 'Progetto interno BRM: sito .NET in team, frontend in Blazor e MudBlazor, servizi Azure. Fine della fase Da Vinci: marzo 2022 – agosto 2025.',
  },
  {
    x: 1350,
    name: 'IRISCUBE',
    col: '#b57bff',
    who: 'LIVELLO 4 · BANKING',
    text: 'Frontend developer in Iriscube Reply: componenti Angular per ISYBank e l’ecosistema ISY di Intesa Sanpaolo. Attento: più avanti c’è del codice legacy…',
  },
  {
    x: 1885,
    name: 'INFOTEL',
    col: '#ffcf4a',
    who: 'MISSIONE IN CORSO',
    text: 'NetworkGTC-Infotel, progetto Inforef: piattaforma IoT di sicurezza e localizzazione. Full stack tra backend Java, edge, frontend React e app React Native. Livello completato!',
  },
];

/** Buche: [inizio, fine] */
export const PITS: [number, number][] = [
  [520, 560],
  [850, 890],
  [1180, 1220],
  [1470, 1505],
];

/** Piattaforme: [inizio, fine, quota] */
export const PLATFORMS: [number, number, number][] = [
  [175, 225, 122],
  [245, 290, 100],
  [600, 650, 121],
  [760, 805, 120],
  [818, 850, 99],
  [935, 985, 121],
  [1060, 1110, 121],
  [1122, 1158, 100],
  [1250, 1300, 121],
  [1395, 1440, 121],
];

export type PowerId = 'TS' | 'C' | 'RX' | 'A';
export interface PowerDef {
  x: number;
  y: number;
  id: PowerId;
  glyph: string;
  col: string;
  name: string;
  desc: string;
}

export const POWERS: PowerDef[] = [
  {
    x: 268,
    y: 84,
    id: 'TS',
    glyph: 'TS',
    col: '#b57bff',
    name: 'TypeScript',
    desc: 'Doppio salto sbloccato',
  },
  { x: 834, y: 83, id: 'C', glyph: 'C', col: '#5fa8ff', name: 'C', desc: 'Vita extra' },
  {
    x: 960,
    y: 104,
    id: 'RX',
    glyph: 'RX',
    col: '#b57bff',
    name: 'RxJS',
    desc: 'Invincibile per 8 secondi',
  },
  {
    x: 1140,
    y: 84,
    id: 'A',
    glyph: 'A',
    col: '#b57bff',
    name: 'Angular',
    desc: 'Velocità aumentata',
  },
];

/** Bug: [da, a] dove camminano, con quota opzionale se stanno su una piattaforma */
export const ENEMIES: [number, number, number?][] = [
  [300, 470],
  [575, 690],
  [700, 840],
  [900, 1050],
  [1062, 1108, 120],
  [1230, 1460],
];

/** Arena del boss e muro che si apre quando è sconfitto */
export const ARENA: [number, number] = [1505, 1800];
export const WALL_X = 1812;

export function overPit(x: number): boolean {
  return PITS.some(([a, b]) => x > a && x < b);
}
