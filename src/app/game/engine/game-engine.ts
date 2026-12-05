/* eslint-disable prefer-const */
/**
 * Motore del gioco: fisica, nemici, boss e disegno sul canvas 320x180.
 * Scritto in stile procedurale (funzioni e stato locale dentro una factory) per restare
 * leggero a 60 fps; comunica con Angular solo tramite GameStore.
 */
import { GameStore, GameState } from '../game.store';
import { drawHero, HeroId, Pose } from './characters';
import {
  ARENA,
  CHECKPOINTS,
  ENEMIES,
  GROUND,
  PITS,
  PLATFORMS,
  PLAYER_H,
  POWERS,
  PowerDef,
  START_X,
  VIEW_H,
  VIEW_W,
  WALL_X,
  WORLD,
  overPit,
} from './level';
import { pixText } from './pixel-font';
import { Sfx } from './sfx';

export interface Keys {
  l: boolean;
  r: boolean;
  j: boolean;
}

export interface GameEngine {
  /** Tasti premuti: li imposta il componente (tastiera e tasti a schermo) */
  readonly keys: Keys;
  /** Inizia una partita con il personaggio scelto */
  begin(): void;
  /** Torna alla schermata del titolo */
  toTitle(): void;
  /** Codice segreto: +1 vita e rondini */
  konami(): void;
  destroy(): void;
  /** Solo per i test end-to-end */
  readonly debug: {
    keys: Keys;
    player: () => any;
    boss: () => any;
    score: () => number;
    lives: () => number;
    teleport: (x: number) => void;
  };
}

export function createGameEngine(cv: HTMLCanvasElement, store: GameStore, sfx: Sfx): GameEngine {
  const g = cv.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  const W = VIEW_W,
    H = VIEW_H,
    PH = PLAYER_H;
  const rm = store.reduceMotion;

  let P: any,
    enemies: any[],
    coinsArr: any[],
    powers: { x: number; y: number; def: PowerDef; got: boolean }[],
    boss: any,
    shots: any[],
    parts: any[];
  let done: Record<number, boolean>,
    revealed: Record<number, number>,
    activeCp: number,
    cam = 0,
    frame = 0;
  let state: GameState = 'title',
    score = 0,
    coinCount = 0,
    lives = 3,
    startTime = 0,
    lastCheck = START_X;
  let has: Partial<Record<'TS' | 'C' | 'RX' | 'A', boolean>> = {},
    invT = 0,
    hurtT = 0,
    wallOpen = false,
    shake = 0,
    winT = 0;
  let hero: HeroId = store.hero();
  const keys: Keys = { l: false, r: false, j: false };
  let prevJ = false;

  function setState(s: GameState): void {
    state = s;
    store.state.set(s);
  }
  function hud(): void {
    store.hud.set({
      lives,
      score,
      coins: coinCount,
      missions: Object.keys(done).length,
      missionsTotal: CHECKPOINTS.length,
      bossHp: boss ? boss.hp : 3,
      bossActive: !!(boss && boss.active && !boss.dead),
    });
  }

  const STARS: { x: number; y: number; t: number }[] = [];
  for (let i = 0; i < 70; i++) STARS.push({ x: (i * 97) % W, y: (i * 53) % 92, t: i * 0.7 });
  const HOUSES: { x: number; w: number; h: number; lit: number }[] = [];
  for (let hx = 10; hx < WORLD * 0.55 + W; hx += 37)
    HOUSES.push({ x: hx, w: 10 + ((hx * 7) % 8), h: 8 + ((hx * 3) % 7), lit: hx % 3 });

  function reset() {
    P = { x: START_X, y: GROUND - PH, vx: 0, vy: 0, face: false, onGround: true, t: 0, jumps: 0 };
    enemies = ENEMIES.map(function (e) {
      return {
        x1: e[0],
        x2: e[1],
        x: (e[0] + e[1]) / 2,
        y: (e[2] || GROUND) - 7,
        dir: -1,
        alive: true,
        dead: 0,
      };
    });
    coinsArr = [];
    for (let cx = 130; cx < ARENA[0] - 10; cx += 44) {
      if (overPit(cx) || overPit(cx - 6) || overPit(cx + 6)) continue;
      if (
        CHECKPOINTS.some(function (c) {
          return Math.abs(c.x - cx) < 24;
        })
      )
        continue;
      coinsArr.push({ x: cx, y: GROUND - 22, got: false });
    }
    PLATFORMS.forEach(function (p) {
      for (let x = p[0] + 8; x <= p[1] - 8; x += 14)
        coinsArr.push({ x: x, y: p[2] - 14, got: false });
    });
    PITS.forEach(function (p) {
      coinsArr.push({ x: (p[0] + p[1]) / 2, y: GROUND - 40, got: false });
    });
    powers = POWERS.map(function (p) {
      return { x: p.x, y: p.y, def: p, got: false };
    });
    boss = {
      x: 1720,
      y: GROUND - 26,
      vx: 0,
      vy: 0,
      hp: 3,
      active: false,
      dead: false,
      hitT: 0,
      jumpT: 90,
      shotT: 120,
      deadT: 0,
    };
    shots = [];
    parts = [];
    done = {};
    revealed = {};
    activeCp = -1;
    cam = 0;
    score = 0;
    coinCount = 0;
    lives = hero === 'normale' ? 4 : 3;
    lastCheck = START_X;
    has = hero === 'programmatore' ? { TS: true } : {};
    invT = 0;
    hurtT = 0;
    wallOpen = false;
    shake = 0;
    winT = 0;
    store.collected.set(new Set());
    hud();
  }

  // =====================================================================
  //  HUD, dialoghi, notifiche
  function addScore(n: number, x?: number, y?: number) {
    score += n;
    if (x !== undefined) parts.push({ x: x, y: y, vx: 0, vy: -0.5, life: 40, text: '+' + n });
    hud();
  }
  function burstParts(x: number, y: number, cols: string[], n?: number) {
    if (rm) return;
    for (let i = 0; i < (n || 10); i++)
      parts.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -Math.random() * 2.4,
        life: 30 + Math.random() * 20,
        col: cols[i % cols.length],
      });
  }

  // =====================================================================
  //  DISEGNO
  // =====================================================================
  function sky() {
    let bands = [
        '#1a1033',
        '#24154a',
        '#33195a',
        '#4b1f62',
        '#6e2a6c',
        '#a8467a',
        '#d9667a',
        '#f3a35c',
      ],
      bh = 13;
    for (let b = 0; b < bands.length; b++) {
      g.fillStyle = bands[b];
      g.fillRect(0, b * bh, W, bh + 1);
    }
    for (let b2 = 1; b2 < bands.length; b2++) {
      g.fillStyle = bands[b2];
      for (let x = b2 % 2; x < W; x += 2) g.fillRect(x, b2 * bh - 1, 1, 1);
    }
    g.fillStyle = '#f3a35c';
    g.fillRect(0, bands.length * bh, W, H);
    for (let s = 0; s < STARS.length; s++) {
      let st = STARS[s];
      if (st.y > 60) continue;
      if (!rm && Math.sin(frame * 0.05 + st.t) <= -0.4) continue;
      g.fillStyle = st.y < 30 ? '#ffffff' : '#ffd9e8';
      g.fillRect((st.x - cam * 0.03 + W * 8) % W, st.y, 1, 1);
    }
    g.fillStyle = '#fff3d6';
    g.fillRect(262, 18, 10, 10);
    g.fillRect(260, 20, 14, 6);
    g.fillRect(264, 16, 6, 14);
    g.fillStyle = '#e8d6b0';
    g.fillRect(265, 21, 2, 2);
    g.fillRect(268, 25, 2, 1);
  }
  function vesuvio() {
    let ox = 200 - cam * 0.08,
      pts = [
        [-170, 150],
        [-120, 118],
        [-80, 98],
        [-56, 90],
        [-40, 94],
        [-26, 84],
        [-8, 72],
        [6, 70],
        [14, 74],
        [24, 71],
        [44, 82],
        [90, 112],
        [150, 150],
      ];
    g.fillStyle = '#2b1d4a';
    g.beginPath();
    g.moveTo(ox + pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(ox + pts[i][0], pts[i][1]);
    g.closePath();
    g.fill();
    g.fillStyle = '#5a3170';
    g.fillRect(ox - 8, 72, 16, 2);
    g.fillRect(ox - 26, 84, 10, 2);
    g.fillRect(ox - 56, 90, 14, 2);
    if (rm) return;
    for (let k = 0; k < 4; k++) {
      let tt2 = (frame * 0.3 + k * 14) % 56,
        sx = ox + 10 + Math.sin((frame + k * 30) * 0.03) * 4 + tt2 * 0.25,
        sy = 68 - tt2 * 0.55,
        r = 1 + Math.floor(tt2 / 20);
      g.fillStyle = 'rgba(214,190,226,' + (0.35 * (1 - tt2 / 56)).toFixed(2) + ')';
      g.fillRect(Math.round(sx - r), Math.round(sy - r), r * 2, r * 2);
    }
  }
  function hillY(x: number) {
    return 124 + Math.round(Math.sin(x * 0.021) * 7 + Math.sin(x * 0.057) * 3);
  }
  function hills() {
    let off = cam * 0.45;
    g.fillStyle = '#231a3d';
    for (let x = 0; x < W; x++) {
      let h = hillY(x + off);
      g.fillRect(x, h, 1, H - h);
    }
    for (let i = 0; i < HOUSES.length; i++) {
      let hs = HOUSES[i],
        hx = Math.round(hs.x - off);
      if (hx < -20 || hx > W) continue;
      let base = hillY(hs.x) + 4;
      g.fillStyle = '#1b1430';
      g.fillRect(hx, base - hs.h, hs.w, hs.h);
      g.fillStyle = '#2c2148';
      g.fillRect(hx - 1, base - hs.h - 2, hs.w + 2, 2);
      if (hs.lit) {
        g.fillStyle = '#ffcf4a';
        g.fillRect(hx + 3, base - hs.h + 3, 2, 2);
        if (hs.w > 13) g.fillRect(hx + hs.w - 5, base - hs.h + 3, 2, 2);
      }
    }
  }
  function ground() {
    let off = Math.floor(cam) % 16;
    g.fillStyle = '#2b2238';
    g.fillRect(0, GROUND, W, H - GROUND);
    g.fillStyle = '#231b2f';
    for (let y = GROUND + 6; y < H; y += 8) {
      let sh = ((y - GROUND) / 8) % 2 ? 8 : 0;
      for (let x = -16 - off + sh; x < W; x += 16) {
        g.fillRect(x, y, 15, 1);
        g.fillRect(x + 15, y - 7, 1, 7);
      }
    }
    g.fillStyle = '#3e7b4f';
    g.fillRect(0, GROUND, W, 3);
    g.fillStyle = '#5fd38d';
    for (let gx = -off; gx < W; gx += 4) g.fillRect(gx, GROUND - 1, 1, 1);
    // buche
    PITS.forEach(function (p) {
      let x1 = Math.round(p[0] - cam),
        x2 = Math.round(p[1] - cam);
      if (x2 < 0 || x1 > W) return;
      g.fillStyle = '#0b0616';
      g.fillRect(x1, GROUND - 1, x2 - x1, H - GROUND + 1);
      g.fillStyle = '#3a2c52';
      g.fillRect(x1, GROUND, 2, H - GROUND);
      g.fillRect(x2 - 2, GROUND, 2, H - GROUND);
    });
  }
  function platforms() {
    PLATFORMS.forEach(function (p) {
      let x = Math.round(p[0] - cam),
        w = p[1] - p[0];
      if (x > W || x + w < 0) return;
      g.fillStyle = '#0b0616';
      g.fillRect(x, p[2], w, 7);
      g.fillStyle = '#5b3f8f';
      g.fillRect(x + 1, p[2] + 1, w - 2, 5);
      g.fillStyle = '#7d5fb8';
      g.fillRect(x + 1, p[2] + 1, w - 2, 1);
      g.fillStyle = '#3b2766';
      for (let b = x + 8; b < x + w - 2; b += 8) g.fillRect(b, p[2] + 2, 1, 4);
    });
  }
  function checkpoints() {
    for (let i = 0; i < CHECKPOINTS.length; i++) {
      let c = CHECKPOINTS[i],
        x = Math.round(c.x - cam);
      if (x < -40 || x > W + 40) continue;
      g.fillStyle = '#6b4a2e';
      g.fillRect(x - 1, GROUND - 30, 3, 30);
      g.fillStyle = '#0b0616';
      g.fillRect(x - 22, GROUND - 42, 44, 15);
      g.fillStyle = done[i] ? c.col : '#4a3a63';
      g.fillRect(x - 21, GROUND - 41, 42, 13);
      if (done[i]) {
        g.fillStyle = '#0b0616';
        pixText(g, c.name, x, GROUND - 37);
        let age = frame - (revealed[i] || 0);
        if (age < 18 && !rm) {
          g.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - age / 18)).toFixed(2) + ')';
          g.fillRect(x - 21, GROUND - 41, 42, 13);
        }
        g.fillStyle = '#d9d3e6';
        g.fillRect(x + 1, GROUND - 58, 1, 16);
        g.fillStyle = '#ffcf4a';
        g.fillRect(x + 2, GROUND - 58, 8, 5);
      } else {
        g.fillStyle = '#b3a5c9';
        pixText(g, '???', x, GROUND - 37);
        let bob = rm ? 0 : Math.round(Math.sin(frame * 0.08 + i) * 2);
        g.fillStyle = '#0b0616';
        pixText(g, '?', x + 1, GROUND - 60 + bob + 1, 3);
        g.fillStyle = '#ffcf4a';
        pixText(g, '?', x, GROUND - 60 + bob, 3);
      }
    }
  }
  function coinsDraw() {
    for (let i = 0; i < coinsArr.length; i++) {
      let c = coinsArr[i];
      if (c.got) continue;
      let x = Math.round(c.x - cam);
      if (x < -8 || x > W + 8) continue;
      let bob = rm ? 0 : Math.round(Math.sin(frame * 0.08 + i) * 1.5),
        wide = rm ? 6 : [6, 4, 2, 4][(frame >> 3) % 4];
      g.fillStyle = '#b8861c';
      g.fillRect(x - wide / 2, c.y + bob, wide, 8);
      g.fillStyle = '#ffcf4a';
      g.fillRect(x - wide / 2 + (wide > 2 ? 1 : 0), c.y + bob + 1, Math.max(1, wide - 2), 6);
    }
  }
  function powersDraw() {
    powers.forEach(function (p, i) {
      if (p.got) return;
      let x = Math.round(p.x - cam);
      if (x < -12 || x > W + 12) return;
      let bob = rm ? 0 : Math.round(Math.sin(frame * 0.07 + i) * 2),
        y = p.y + bob;
      if (!rm && (frame >> 4) % 2) {
        g.fillStyle = 'rgba(255,255,255,.25)';
        g.fillRect(x - 8, y - 1, 16, 14);
      }
      g.fillStyle = '#0b0616';
      g.fillRect(x - 7, y, 14, 12);
      g.fillStyle = p.def.col;
      g.fillRect(x - 6, y + 1, 12, 10);
      g.fillStyle = '#0b0616';
      g.fillRect(x - 5, y + 2, 10, 8);
      g.fillStyle = p.def.col;
      pixText(g, p.def.glyph, x, y + 3);
    });
  }
  // bug: 10x7
  let BUG = [
    [
      '.A......A.',
      '..A....A..',
      '..GGGGGG..',
      '.GGWGGWGG.',
      'GGGGGGGGGG',
      '.GDGGGGDG.',
      '.D.D..D.D.',
    ],
    [
      '..A....A..',
      '..A....A..',
      '..GGGGGG..',
      '.GGWGGWGG.',
      'GGGGGGGGGG',
      '.GDGGGGDG.',
      'D.D....D.D',
    ],
  ];
  const BUGPAL: Record<string, string> = { A: '#120a1e', G: '#4caf6a', D: '#1f5c34', W: '#ffffff' };
  function enemiesDraw() {
    enemies.forEach(function (e) {
      if (!e.alive && e.dead <= 0) return;
      let x = Math.round(e.x - 5 - cam);
      if (x < -12 || x > W + 12) return;
      if (!e.alive) {
        g.fillStyle = '#4caf6a';
        g.fillRect(x, e.y + 5, 10, 2);
        g.fillStyle = '#1f5c34';
        g.fillRect(x + 1, e.y + 4, 8, 1);
        return;
      }
      let rows = BUG[(frame >> 3) % 2];
      for (let r = 0; r < rows.length; r++)
        for (let c = 0; c < 10; c++) {
          let ch = rows[r][e.dir > 0 ? 9 - c : c];
          if (ch === '.') continue;
          g.fillStyle = BUGPAL[ch];
          g.fillRect(x + c, e.y + r, 1, 1);
        }
      g.fillStyle = '#120a1e';
      g.fillRect(x + (e.dir > 0 ? 6 : 3), e.y + 3, 1, 1);
      g.fillRect(x + (e.dir > 0 ? 3 : 6), e.y + 3, 1, 1);
    });
  }
  function bossDraw() {
    if (boss.dead && boss.deadT <= 0) return;
    let x = Math.round(boss.x - 14 - cam),
      y = Math.round(boss.y);
    if (x < -40 || x > W + 40) return;
    if (boss.dead) {
      // si sgretola
      g.globalAlpha = Math.max(0, boss.deadT / 60);
    }
    let flash = boss.hitT > 0 && (frame >> 2) % 2;
    // corpo: blocco di codice aggrovigliato
    g.fillStyle = '#0b0616';
    g.fillRect(x - 1, y - 1, 30, 28);
    g.fillStyle = flash ? '#ffffff' : '#6b5b8a';
    g.fillRect(x, y, 28, 26);
    if (!flash) {
      g.fillStyle = '#4a3a63';
      for (let r = 0; r < 6; r++) {
        let ly = y + 4 + r * 4,
          lw = 6 + ((r * 7 + (frame >> 4)) % 14);
        g.fillRect(x + 3 + (r % 3) * 2, ly, lw, 1);
        g.fillRect(x + 12 + (r % 2) * 3, ly + 2, 9 - (r % 3) * 2, 1);
      }
      g.fillStyle = '#8f7fb0';
      g.fillRect(x, y, 28, 2);
      // occhi arrabbiati
      g.fillStyle = '#ffffff';
      g.fillRect(x + 5, y + 6, 6, 5);
      g.fillRect(x + 17, y + 6, 6, 5);
      g.fillStyle = '#ff5d73';
      let look = P.x < boss.x ? 0 : 2;
      g.fillRect(x + 6 + look, y + 8, 2, 2);
      g.fillRect(x + 18 + look, y + 8, 2, 2);
      g.fillStyle = '#0b0616';
      g.fillRect(x + 4, y + 5, 8, 1);
      g.fillRect(x + 16, y + 5, 8, 1);
      // bocca con denti
      g.fillStyle = '#0b0616';
      g.fillRect(x + 7, y + 16, 14, 5);
      g.fillStyle = '#e8e2f4';
      for (let d = 0; d < 4; d++) g.fillRect(x + 8 + d * 3, y + 16, 2, 2);
      // zampe
      g.fillStyle = '#0b0616';
      let st = (frame >> 3) % 2;
      g.fillRect(x + 3, y + 26, 5, 2 + st);
      g.fillRect(x + 20, y + 26, 5, 3 - st);
    }
    g.fillStyle = '#0b0616';
    pixText(g, 'LEGACY', x + 15, y - 9);
    g.fillStyle = '#ff5d73';
    pixText(g, 'LEGACY', x + 14, y - 10);
    g.globalAlpha = 1;
  }
  function wallDraw() {
    let x = Math.round(WALL_X - cam);
    if (x < -10 || x > W + 10) return;
    if (wallOpen && shake <= 0) return;
    for (let y = GROUND - 64; y < GROUND; y += 6) {
      let off = (y / 6) % 2 ? 3 : 0;
      g.fillStyle = '#0b0616';
      g.fillRect(x - 1, y, 9, 6);
      g.fillStyle = (frame >> 3) % 2 ? '#ff5d73' : '#e2456a';
      g.fillRect(x, y + 1, 7, 4);
      g.fillStyle = '#ffcf4a';
      g.fillRect(x + off + 1, y + 2, 2, 1);
    }
    g.fillStyle = '#0b0616';
    pixText(g, 'FIREWALL', x + 4, GROUND - 72);
    g.fillStyle = '#ffcf4a';
    pixText(g, 'FIREWALL', x + 3, GROUND - 73);
  }
  function shotsDraw() {
    shots.forEach(function (s) {
      let x = Math.round(s.x - cam);
      if (x < -10 || x > W + 10) return;
      g.fillStyle = '#0b0616';
      pixText(g, '{}', x + 1, s.y + 1);
      g.fillStyle = '#ff5d73';
      pixText(g, '{}', x, s.y);
    });
  }
  function partsDraw() {
    parts.forEach(function (p) {
      let x = Math.round(p.x - cam),
        y = Math.round(p.y);
      if (p.text) {
        g.fillStyle = '#0b0616';
        pixText(g, p.text, x + 1, y + 1);
        g.fillStyle = '#ffcf4a';
        pixText(g, p.text, x, y);
      } else {
        g.fillStyle = p.col;
        g.fillRect(x, y, 2, 2);
      }
    });
  }
  let BIRD_N = 3,
    burst = 0;
  function birds() {
    let n = burst > 0 ? 9 : BIRD_N;
    for (let i = 0; i < n; i++) {
      let o = i * 1.37,
        bx = 1300 + i * 40 + ((frame * 0.6 + i * 30) % 260) - cam,
        by = 46 + i * 6 + Math.round(Math.sin(frame * 0.06 + o) * 6);
      if (burst > 0) {
        bx = ((frame * 1.4 + i * 36) % (W + 40)) - 20;
        by = 30 + ((i * 13) % 60) + Math.round(Math.sin(frame * 0.1 + o) * 5);
      }
      if (bx < -10 || bx > W + 10) continue;
      let up = (frame >> 3) % 2;
      g.fillStyle = '#120a1e';
      g.fillRect(bx, by, 3, 1);
      g.fillRect(bx - 2, by - (up ? 1 : -1), 2, 1);
      g.fillRect(bx + 3, by - (up ? 1 : -1), 2, 1);
      g.fillRect(bx - 3, by - (up ? 2 : -1), 1, 1);
      g.fillRect(bx + 5, by - (up ? 2 : -1), 1, 1);
      g.fillStyle = '#ff5d73';
      g.fillRect(bx + 1, by + 1, 1, 1);
    }
    if (burst > 0) burst--;
  }
  function hurt() {
    if (invT > 0 || hurtT > 0 || state !== 'play') return;
    lives--;
    hurtT = 90;
    shake = 10;
    sfx.play('hurt');
    hud();
    P.vy = -2.6;
    P.vx = P.face ? 1.6 : -1.6;
    if (lives <= 0) gameOver();
  }
  function fallDeath() {
    lives--;
    sfx.play('hurt');
    hud();
    if (lives <= 0) {
      gameOver();
      return;
    }
    // con il boss attivo si riparte dentro l'arena, altrimenti si sarebbe fuori inquadratura
    P.x = boss.active && !boss.dead ? ARENA[0] + 10 : lastCheck;
    P.y = GROUND - 40;
    P.vx = 0;
    P.vy = 0;
    hurtT = 90;
    if (boss.active && !boss.dead) {
      boss.x = 1720;
      boss.y = GROUND - 26;
      boss.vx = 0;
      boss.vy = 0;
      shots = [];
    }
  }
  function stompCheck(top: number) {
    return P.vy > 0.3 && P.y + PH - P.vy <= top + 3;
  }

  function update() {
    let sport = hero === 'sportivo',
      max = (has.A ? 2.3 : 1.6) + (sport ? 0.4 : 0),
      acc = (has.A ? 0.45 : 0.35) + (sport ? 0.06 : 0);
    if (keys.l) {
      P.vx = Math.max(P.vx - acc, -max);
      P.face = true;
    } else if (keys.r) {
      P.vx = Math.min(P.vx + acc, max);
      P.face = false;
    } else P.vx *= 0.7;
    if (Math.abs(P.vx) < 0.05) P.vx = 0;
    let jp = keys.j && !prevJ;
    prevJ = keys.j;
    if (jp) {
      if (P.onGround) {
        P.vy = hero === 'sportivo' ? -3.75 : -3.4;
        P.onGround = false;
        P.jumps = 1;
        sfx.play('jump');
      } else if (has.TS && P.jumps < 2) {
        P.vy = -3.1;
        P.jumps = 2;
        sfx.play('djump');
        burstParts(P.x + 6, P.y + PH, ['#b57bff', '#ffffff'], 6);
      }
    }
    if (!keys.j && P.vy < -1.2) P.vy += 0.12; // salto più corto se rilasci subito
    let prevBottom = P.y + PH;
    P.vy = Math.min(P.vy + 0.17, 5);
    P.x += P.vx;
    P.y += P.vy;
    P.x = Math.max(4, Math.min(WORLD - 16, P.x));
    if (!wallOpen && P.x + 12 > WALL_X) {
      P.x = WALL_X - 12;
      P.vx = 0;
    }
    // durante il boss la telecamera è bloccata sull'arena: non si può uscire a sinistra
    if (boss.active && !boss.dead && P.x < ARENA[0]) {
      P.x = ARENA[0];
      P.vx = 0;
    }

    // atterraggi
    P.onGround = false;
    let feet = [P.x + 3, P.x + 9],
      bottom = P.y + PH;
    if (P.vy >= 0) {
      if (bottom >= GROUND && prevBottom <= GROUND + 4 && !(overPit(feet[0]) && overPit(feet[1]))) {
        P.y = GROUND - PH;
        P.vy = 0;
        P.onGround = true;
      }
      PLATFORMS.forEach(function (p) {
        if (feet[1] > p[0] && feet[0] < p[1] && prevBottom <= p[2] && bottom >= p[2]) {
          P.y = p[2] - PH;
          P.vy = 0;
          P.onGround = true;
        }
      });
    }
    if (P.onGround) P.jumps = 0;
    if (P.y > H + 20) {
      fallDeath();
    }
    P.t += Math.abs(P.vx);

    let target = Math.max(0, Math.min(WORLD - W, P.x - 130));
    if (boss.active && !boss.dead) target = Math.max(target, ARENA[0] - 10);
    cam += (target - cam) * 0.12;
    if (invT > 0) invT--;
    if (hurtT > 0) hurtT--;
    if (shake > 0) shake--;

    // monete
    coinsArr.forEach(function (c) {
      if (!c.got && Math.abs(c.x - (P.x + 6)) < 7 && Math.abs(c.y + 4 - (P.y + 11)) < 13) {
        c.got = true;
        coinCount++;
        sfx.play('coin');
        addScore(10);
      }
    });
    // power-up
    powers.forEach(function (p) {
      if (p.got || Math.abs(p.x - (P.x + 6)) > 10 || Math.abs(p.y + 6 - (P.y + 11)) > 15) return;
      p.got = true;
      has[p.def.id] = true;
      sfx.play('power');
      addScore(200, p.x, p.y - 6);
      burstParts(p.x, p.y + 6, [p.def.col, '#ffffff', '#ffcf4a'], 16);
      if (p.def.id === 'C') {
        lives++;
        hud();
      }
      if (p.def.id === 'RX') {
        invT = 480;
      }
      store.notify('Skill: ' + p.def.name, p.def.desc);
      store.collect(p.def.id);
    });
    // nemici
    enemies.forEach(function (e) {
      if (!e.alive) {
        if (e.dead > 0) e.dead--;
        return;
      }
      e.x += e.dir * 0.45;
      if (e.x < e.x1 + 5) {
        e.x = e.x1 + 5;
        e.dir = 1;
      }
      if (e.x > e.x2 - 5) {
        e.x = e.x2 - 5;
        e.dir = -1;
      }
      if (Math.abs(e.x - (P.x + 6)) < 9 && P.y + PH > e.y + 1 && P.y < e.y + 7) {
        if (stompCheck(e.y) || invT > 0) {
          e.alive = false;
          e.dead = 40;
          sfx.play('stomp');
          addScore(100, e.x, e.y - 8);
          burstParts(e.x, e.y + 3, ['#4caf6a', '#1f5c34', '#ffffff'], 10);
          if (invT <= 0) {
            P.vy = keys.j ? -3.6 : -2.4;
            P.jumps = 1;
          }
        } else hurt();
      }
    });
    // boss
    if (!boss.active && !boss.dead && P.x > ARENA[0] + 30) {
      boss.active = true;
      store.say({
        who: 'BOSS · LEGACY CODE',
        text: 'Codice legacy senza test né documentazione! Saltagli in testa tre volte e attento alle graffe.',
      });
      hud();
    }
    if (boss.active && !boss.dead) {
      let spd = 0.5 + (3 - boss.hp) * 0.3;
      boss.vx = (P.x < boss.x ? -1 : 1) * spd;
      if (boss.hitT > 0) {
        boss.hitT--;
        boss.vx *= -0.6;
      }
      boss.x = Math.max(ARENA[0] + 18, Math.min(ARENA[1] - 14, boss.x + boss.vx));
      boss.vy += 0.17;
      boss.y += boss.vy;
      if (boss.y >= GROUND - 26) {
        boss.y = GROUND - 26;
        boss.vy = 0;
        if (--boss.jumpT <= 0) {
          boss.vy = -3.2 - (3 - boss.hp) * 0.3;
          boss.jumpT = 120 + Math.random() * 60 - (3 - boss.hp) * 20;
        }
      }
      if (--boss.shotT <= 0) {
        boss.shotT = 110 - (3 - boss.hp) * 20;
        shots.push({
          x: boss.x,
          y: GROUND - 10 - (Math.random() < 0.4 ? 14 : 0),
          vx: P.x < boss.x ? -1.6 : 1.6,
        });
        sfx.play('shot');
      }
      let bx1 = boss.x - 14,
        bx2 = boss.x + 14;
      if (P.x + 10 > bx1 && P.x + 2 < bx2 && P.y + PH > boss.y + 2 && P.y < boss.y + 26) {
        if (boss.hitT <= 0 && stompCheck(boss.y)) {
          boss.hp--;
          boss.hitT = 60;
          shake = 12;
          sfx.play('bossHit');
          addScore(300, boss.x, boss.y - 14);
          burstParts(boss.x, boss.y, ['#6b5b8a', '#ffffff', '#ff5d73'], 14);
          P.vy = -3.8;
          P.jumps = 1;
          hud();
          if (boss.hp <= 0) {
            boss.dead = true;
            boss.deadT = 60;
            wallOpen = true;
            shake = 30;
            shots = [];
            addScore(1000, boss.x, boss.y - 20);
            burstParts(boss.x, boss.y + 10, ['#6b5b8a', '#4a3a63', '#ffcf4a', '#ff5d73'], 40);
            for (let k = 0; k < 8; k++)
              coinsArr.push({ x: boss.x - 28 + k * 8, y: GROUND - 22 - (k % 2) * 12, got: false });
            store.notify('Boss sconfitto', 'Legacy Code rifattorizzato!');
            hud();
            store.say({
              who: 'FIREWALL',
              text: 'Il firewall è giù: la strada per la missione in corso è libera.',
            });
          }
        } else if (boss.hitT <= 0) hurt();
      }
    }
    if (boss.deadT > 0) boss.deadT--;
    shots.forEach(function (s) {
      s.x += s.vx;
      if (Math.abs(s.x - (P.x + 6)) < 6 && Math.abs(s.y + 2 - (P.y + 11)) < 12) {
        s.hit = true;
        if (invT <= 0) hurt();
      }
    });
    shots = shots.filter(function (s) {
      return !s.hit && s.x > ARENA[0] - 20 && s.x < ARENA[1] + 20;
    });

    // cartelli
    let cp = -1;
    for (let j = 0; j < CHECKPOINTS.length; j++)
      if (Math.abs(CHECKPOINTS[j].x - (P.x + 6)) < 18) cp = j;
    if (cp !== activeCp) {
      activeCp = cp;
      if (cp >= 0) {
        store.say(CHECKPOINTS[cp]);
        if (!done[cp]) {
          done[cp] = true;
          revealed[cp] = frame;
          lastCheck = CHECKPOINTS[cp].x;
          sfx.play('sign');
          addScore(50);
          store.notify(
            'Missione registrata',
            CHECKPOINTS[cp].who
              .split(' · ')[0]
              .toLowerCase()
              .replace(/^./, function (m) {
                return m.toUpperCase();
              }),
          );
          if (cp === CHECKPOINTS.length - 1) win();
        }
      } else if (!(boss.active && !boss.dead)) store.hush();
    }
  }
  function partsUpdate() {
    parts.forEach(function (p) {
      p.x += p.vx;
      p.y += p.vy;
      if (!p.text) p.vy += 0.12;
      p.life--;
    });
    parts = parts.filter(function (p) {
      return p.life > 0;
    });
  }

  function characterFrame(): Pose {
    if (state === 'title') return (frame >> 4) % 2 ? 'wave2' : 'wave1';
    if (state === 'win') return (frame >> 3) % 4 < 2 ? 'cheer' : 'idle';
    if (state === 'select') return 'idle';
    if (!P.onGround) return 'jump';
    return Math.abs(P.vx) > 0.2 ? (Math.floor(P.t / 6) % 2 ? 'w1' : 'w2') : 'idle';
  }
  function render() {
    g.save();
    if (shake > 0 && !rm)
      g.translate(Math.round((Math.random() - 0.5) * 3), Math.round((Math.random() - 0.5) * 3));
    sky();
    vesuvio();
    hills();
    birds();
    ground();
    platforms();
    checkpoints();
    wallDraw();
    coinsDraw();
    powersDraw();
    enemiesDraw();
    bossDraw();
    shotsDraw();
    let blink = hurtT > 0 && (frame >> 2) % 2;
    if (!blink) {
      let py = P.y;
      if (state === 'win' && (frame >> 3) % 4 < 2) py -= 2;
      if (invT > 0 && !rm) {
        let hue = ['#ff5d73', '#ffcf4a', '#5fd38d', '#5fa8ff', '#b57bff'][(frame >> 2) % 5];
        g.fillStyle = hue;
        g.globalAlpha = 0.45;
        g.fillRect(Math.round(P.x - cam) - 4, Math.round(py) - 3, 20, PH + 4);
        g.globalAlpha = 1;
      }
      drawHero(
        g,
        hero,
        characterFrame(),
        P.x - 2 - cam,
        py + PH - 24,
        P.face && state === 'play',
        1,
      );
    }
    partsDraw();
    g.restore();
  }

  // =====================================================================
  //  FLUSSO DELLA PARTITA
  // =====================================================================
  function begin(): void {
    if (state === 'play') return;
    hero = store.hero();
    sfx.unlock();
    sfx.play('power');
    store.result.set(null);
    reset();
    // il programmatore parte con il doppio salto: si illumina anche nell'inventario
    if (has.TS) store.collect('TS');
    hud();
    setState('play');
    startTime = performance.now();
    setTimeout(() => {
      if (activeCp < 0 && state === 'play')
        store.say({
          who: 'MARIO',
          text: 'Vai verso destra: salta sui bug, raccogli le skill e scopri le tappe del mio percorso.',
        });
    }, 250);
  }
  function finish(kind: 'win' | 'over'): void {
    keys.l = keys.r = keys.j = false;
    const seconds = Math.round((performance.now() - startTime) / 1000);
    if (kind === 'win') score += Math.max(0, 3000 - seconds * 20) + lives * 500;
    const newBest = store.saveBest(score);
    hud();
    store.hideToast();
    setTimeout(
      () => {
        store.hideToast();
        store.result.set({ kind, score, seconds, newBest });
      },
      kind === 'win' ? 1600 : 900,
    );
  }
  function gameOver(): void {
    setState('over');
    sfx.play('gameover');
    store.hush();
    finish('over');
  }
  function win(): void {
    setState('win');
    store.hush();
    P.vx = 0;
    sfx.play('win');
    burst = 300;
    finish('win');
  }
  function toTitle(): void {
    store.result.set(null);
    store.hush();
    reset();
    hud();
    setState('title');
  }

  let raf = 0;
  function loop(): void {
    frame++;
    state = store.state();
    if (state === 'play') update();
    else if (state === 'title' || state === 'select') {
      hero = store.hero();
      cam = rm ? 0 : (Math.sin(frame * 0.004) * 0.5 + 0.5) * 40;
    } else if (state === 'win') {
      winT++;
      if (!rm && frame % 4 === 0)
        burstParts(
          P.x + 6 + (Math.random() - 0.5) * 60,
          20 + Math.random() * 20,
          ['#ff5d73', '#ffcf4a', '#5fd38d', '#5fa8ff', '#b57bff'],
          3,
        );
    }
    partsUpdate();
    render();
    raf = requestAnimationFrame(loop);
  }

  reset();
  raf = requestAnimationFrame(loop);

  return {
    keys,
    begin,
    toTitle,
    konami(): void {
      burst = 600;
      if (state === 'play') {
        lives++;
        hud();
      }
    },
    destroy(): void {
      cancelAnimationFrame(raf);
    },
    debug: {
      keys,
      player: () => P,
      boss: () => boss,
      score: () => score,
      lives: () => lives,
      teleport: (x: number) => {
        P.x = x;
        P.y = GROUND - 30;
        cam = Math.max(0, x - 130);
      },
    },
  };
}
