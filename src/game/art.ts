// All artwork is generated here at boot: pixel sprites drawn into one atlas canvas.
// No external image files, so nothing to license and nothing to load.

export interface Frame { x: number; y: number; w: number; h: number }
export interface Art { canvas: HTMLCanvasElement; frames: Record<string, Frame>; bg: HTMLCanvasElement[]; url(name: string, scale?: number): string }

export interface Pal { bgA: string; bgB: string; bgC: string; wD: string; wM: string; wL: string; wH: string; dD: string; dM: string; dL: string; acc: string; rock: string[]; foe: string[] }
export const PALS: Pal[] = [
  { bgA: '#0d1c18', bgB: '#132a23', bgC: '#1a382d', wD: '#4a3421', wM: '#8a6238', wL: '#b98a4e', wH: '#e6c27a', dD: '#174a2a', dM: '#24703a', dL: '#58ad48', acc: '#ffb52e', rock: ['#3b4046', '#70787c', '#a3aaa6', '#d6d8c6'], foe: ['#3f6e1e', '#82c834', '#c9f06a'] },
  { bgA: '#0a1322', bgB: '#101d33', bgC: '#172a47', wD: '#2a3350', wM: '#4a5a85', wL: '#7488b5', wH: '#b4c8ea', dD: '#1c4f55', dM: '#2b8580', dL: '#6fd1bd', acc: '#ffd56a', rock: ['#2b3a4e', '#56708a', '#86a3b8', '#c4dbe4'], foe: ['#7a3a8a', '#b86ad0', '#f0b4ff'] },
  { bgA: '#160c0e', bgB: '#231214', bgC: '#33181a', wD: '#2e2a33', wM: '#55505c', wL: '#807a88', wH: '#bcb5c2', dD: '#5a2a1a', dM: '#8f4a28', dL: '#cf7a3c', acc: '#ff7a2e', rock: ['#2a2226', '#5a4a4c', '#8c7772', '#c4aa9c'], foe: ['#8a5a1a', '#d89a2e', '#ffe08a'] },
  { bgA: '#0e1530', bgB: '#162046', bgC: '#1f2d5e', wD: '#343c86', wM: '#5767bd', wL: '#8da3e6', wH: '#dcebff', dD: '#8fabcf', dM: '#c3d9ee', dL: '#f6fcff', acc: '#7ff6ff', rock: ['#1c3270', '#3f66b4', '#79a8e6', '#c2e4ff'], foe: ['#3a7fa8', '#7fd0ea', '#e0fbff'] },
  { bgA: '#130c1e', bgB: '#1e132f', bgC: '#2b1b43', wD: '#4a3418', wM: '#8a6a2a', wL: '#c79a3c', wH: '#f8dc84', dD: '#3a2a6a', dM: '#6a4aa8', dL: '#ab8ef2', acc: '#ff5ad0', rock: ['#3a2a12', '#7a5a22', '#b88c38', '#f0d078'], foe: ['#8a1e6a', '#e04aa8', '#ffa8e0'] },
];
const K = '#17121e';

class G {
  constructor(public c: CanvasRenderingContext2D, public ox: number, public oy: number) {}
  r(x: number, y: number, w: number, h: number, col: string) { this.c.fillStyle = col; this.c.fillRect(this.ox + x, this.oy + y, w, h); }
  p(x: number, y: number, col: string) { this.r(x, y, 1, 1, col); }
  disc(cx: number, cy: number, rad: number, col: string) {
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.8) this.p(cx + x, cy + y, col);
  }
  line(x0: number, y0: number, x1: number, y1: number, col: string) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.p(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col);
  }
  grid(rows: string[], pal: Record<string, string>, dx = 0, dy = 0, flip = false) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const col = pal[row[i]];
        if (col) this.p(dx + (flip ? row.length - 1 - i : i), dy + j, col);
      }
    });
  }
}
let seed = 1;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const ri = (n: number) => Math.floor(rnd() * n);

// ---------------- hero ----------------
const HP: Record<string, string> = { k: K, h: '#b5482f', H: '#8a2f22', s: '#f6cfa2', S: '#d79c74', g: '#8ff0e2', c: '#eaa92c', C: '#b87420', t: '#2fc0aa', T: '#1b8a7c', p: '#57456e', b: '#2c2136', w: '#ffffff' };
const HERO_F = [
  '................',
  '.....kkkkkk.....',
  '....khhhhhhk....',
  '...khhhhhhhhk...',
  '...khgggggghk...',
  '...khsssssshk...',
  '...kskssssksk...',
  '...kssssssssk...',
  '....kttttttk....',
  '...kccttttcck...',
  '..kscccccccsk...',
  '..kscCccccCsk...',
  '...kcCccccCk....',
];
const HERO_B = [
  '................',
  '.....kkkkkk.....',
  '....khhhhhhk....',
  '...khhhhhhhhk...',
  '...khhhhhhhhk...',
  '...khhhHHhhhk...',
  '...khhhHHhhhk...',
  '...kshhHHhhsk...',
  '....kttHHttk....',
  '...kccchhccck...',
  '..ksccchhccsk...',
  '..kscCcccCcsk...',
  '...kcCccccCk....',
];
const HERO_S = [
  '................',
  '.....kkkkkk.....',
  '....khhhhhhk....',
  '...khhhhhhhhk...',
  '..khhhhhggggk...',
  '..kHhhsssssk....',
  '.kHHhssssksk....',
  '.kHkksssssssk...',
  '..k.ktttttkk....',
  '....ktcccck.....',
  '....kccssck.....',
  '....kcCccck.....',
  '....kcCccck.....',
];
const HERO_SP = HERO_S.slice(0, 9).concat([
  '....ktccccckk...',
  '....kcccsssssk..',
  '....kcCccckkk...',
  '....kcCccck.....',
]);
const LEG_F0 = ['...kppkkkppk....', '...kbbk.kbbk....', '...kkk...kkk....'];
const LEG_FA = ['...kbbkkkppk....', '...kkk..kbbk....', '.........kkk....'];
const LEG_S0 = ['.....kpppk......', '.....kbbbkk.....', '.....kkkkk......'];
const LEG_SA = ['....kppkppk.....', '...kbbk.kbbk....', '...kkk..kkk.....'];

// ---------------- creatures (a = body, A = shade, e = glow, k outline) ----------------
const BEETLE = [[
  '................', '................', '................', '.....kkkkkk.....', '...kkaaaaaakk...', '..kaaeaaaaaaak..',
  '.kaaaaaaaAAaaak.', '.kaaaaaaAAAAaak.', 'kwwkaaaaAAAAaaAk', 'kwkkaaaaaAAaaAAk', 'kaaaaaaaaaaaAAAk', '.kkAAAAAAAAAAkk.',
  '..kkkkkkkkkkkk..', '..k.k..k..k.k...', '.k..k..k...k.k..', '................'],
[
  '................', '................', '................', '.....kkkkkk.....', '...kkaaaaaakk...', '..kaaeaaaaaaak..',
  '.kaaaaaaaAAaaak.', '.kaaaaaaAAAAaak.', 'kwwkaaaaAAAAaaAk', 'kwkkaaaaaAAaaAAk', 'kaaaaaaaaaaaAAAk', '.kkAAAAAAAAAAkk.',
  '..kkkkkkkkkkkk..', '...k.k.k.k..k...', '...k..k..k.k....', '................']];
const WISP = [[
  '................', '.......k........', '......kek.......', '.....keeek..k...', '..k..kaeak.kek..', '.kek.kaaaakeak..',
  '.kaakaaaaaaaak..', '.kaaaaaaaaaaak..', 'kaaawkaaawkaaak.', 'kaaakkaaakkaaak.', 'kaaaaaaaaaaaaak.', 'kAaaaakkkaaaaAk.',
  '.kAAaaaaaaaAAk..', '..kkAAAAAAAkk...', '....kkkkkkk.....', '................'],
[
  '................', '.........k......', '...k....kek.....', '..kek..keeek....', '..keak.kaeak.k..', '..kaakkaaaakek..',
  '..kaaaaaaaaaak..', '.kaaaaaaaaaaak..', 'kaaawkaaawkaaak.', 'kaaakkaaakkaaak.', 'kaaaaaaaaaaaaak.', 'kAaaaakkkaaaaAk.',
  '.kAAaaaaaaaAAk..', '..kkAAAAAAAkk...', '....kkkkkkk.....', '................']];
const HUNTER = [[
  '................', '....kkkkkkkk....', '...kAAAAAAAAk...', '..kAaaaaaaaaAk..', '.kAaaaaaaaaaaAk.', '.kAakkaaaakkaAk.',
  '.kAakeeaaeekaAk.', '.kAaakkaakkaaAk.', '.kAaaaaaaaaaaAk.', '.kAaakwkwkwkaAk.', '..kAaakkkkkaAk..', '..kAAaaaaaaAAk..',
  '.kAAkAAAAAAkAAk.', '.kAk.kAkkAk.kAk.', '.kk..kk..kk..kk.', '................'],
[
  '................', '................', '....kkkkkkkk....', '...kAAAAAAAAk...', '..kAaaaaaaaaAk..', '.kAakkaaaakkaAk.',
  '.kAakeeaaeekaAk.', '.kAaakkaakkaaAk.', '.kAaaaaaaaaaaAk.', '.kAaakwkwkwkaAk.', '..kAaakkkkkaAk..', '.kAAAaaaaaaAAAk.',
  'kAAkkAAAAAAkkAAk', 'kAk..kAkkAk..kAk', 'kk...kk..kk...kk', '................']];
const FISH = [[
  '................', '................', '................', '.......kkkk.....', 'kk...kkaaaakk...', 'kak.kaaaaaaaak..',
  'kaakaaaaaaawkak.', 'kaaaaaAaaaakkaak', 'kaakaaaAaaaaaaak', 'kak.kaaaaaaaakk.', 'kk...kkAAAAkk...', '.......kkkk.....',
  '................', '................', '................', '................'],
[
  '................', '................', '................', '.......kkkk.....', '.kk..kkaaaakk...', '.kak.kaaaaaaak..',
  '.kaakaaaaaaawkak', '.kaaaaaAaaaakkak', '.kaakaaaAaaaaaak', '.kak.kaaaaaaakk.', '.kk..kkAAAAkk...', '.......kkkk.....',
  '................', '................', '................', '................']];
const TURRET = [
  '...kkkkkkkkkk...', '..kLLLLLLLLLLk..', '.kLMMMMMMMMMMDk.', '.kLMkkMMMMkkMDk.', '.kLMkekMMkekMDk.', '.kLMkkMMMMkkMDk.',
  '.kLMMMMkkMMMMDk.', '.kLMMMkMMkMMMDk.', '.kLMMkkkkkkMMDk.', '.kLMMkeeeekMMDk.', '.kLMMkkkkkkMMDk.', '..kDMMMMMMMMDk..',
  '..kkDDDDDDDDkk..', '.kLLMMMMMMMMDDk.', '.kDDDDDDDDDDDDk.', '.kkkkkkkkkkkkkk.'];

export function buildArt(): Art {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const c = canvas.getContext('2d')!;
  const frames: Record<string, Frame> = {};
  let sx = 1, sy = 1, rowH = 0;
  const add = (name: string, w: number, h: number, draw: (g: G) => void) => {
    if (sx + w + 1 > canvas.width) { sx = 1; sy += rowH + 2; rowH = 0; }
    frames[name] = { x: sx, y: sy, w, h };
    draw(new G(c, sx, sy));
    sx += w + 2; rowH = Math.max(rowH, h);
  };
  const t16 = (name: string, draw: (g: G) => void) => add(name, 16, 16, draw);

  // ---- hero frames ----
  const hero = (name: string, top: string[], legs: string[], flip = false) => t16(name, g => g.grid(top.concat(legs), HP, 0, 0, flip));
  hero('hero_d0', HERO_F, LEG_F0); hero('hero_d1', HERO_F, LEG_FA); hero('hero_d2', HERO_F, LEG_FA, true);
  hero('hero_u0', HERO_B, LEG_F0); hero('hero_u1', HERO_B, LEG_FA); hero('hero_u2', HERO_B, LEG_FA, true);
  hero('hero_s0', HERO_S, LEG_S0); hero('hero_s1', HERO_S, LEG_SA); hero('hero_sp', HERO_SP, LEG_SA);

  // ---- per-world tiles and creatures ----
  PALS.forEach((P, wi) => {
    const n = wi + 1;
    // 16 wall variants by exposed sides (bit0 N, bit1 E, bit2 S, bit3 W)
    for (let m = 0; m < 16; m++) for (let v = 0; v < 2; v++) t16(`w${n}_wall${m}_${v}`, g => {
      seed = 100 + n * 31 + v * 7;
      g.r(0, 0, 16, 16, P.wM);
      if (n === 1 || n === 3) { // cut stone blocks
        g.r(0, 7, 16, 1, P.wD); g.r(0, 15, 16, 1, P.wD);
        g.r(v ? 5 : 9, 0, 1, 7, P.wD); g.r(v ? 12 : 3, 8, 1, 7, P.wD);
        g.r(0, 0, 16, 1, P.wL); g.r(0, 8, 16, 1, P.wL);
        for (let i = 0; i < 5; i++) g.p(ri(16), ri(16), P.wD);
        if (n === 3) { g.p(4 + v * 6, 3, P.acc); g.p(5 + v * 6, 4, '#7a2a14'); }
      } else if (n === 2) { // shelves of drowned books
        g.r(0, 0, 16, 16, P.wD); g.r(0, 7, 16, 1, P.wM); g.r(0, 15, 16, 1, P.wM);
        for (let row = 0; row < 2; row++) for (let x = 0; x < 16;) {
          const w = 1 + ri(3), col = [P.wM, P.wL, '#6a4a6a', '#3f6a6f', P.wM][ri(5)];
          g.r(x, row * 8 + 1 + ri(2), w, 6, col); x += w + (ri(4) ? 0 : 1);
        }
      } else if (n === 4) { // glacier ice
        g.r(0, 0, 16, 16, P.wM);
        for (let i = 0; i < 4; i++) { const x = ri(14), y = ri(12); g.line(x, y + 4, x + 3, y, P.wL); }
        for (let i = 0; i < 6; i++) g.p(ri(16), ri(16), P.wD);
        g.p(3 + v * 5, 4, P.wH); g.p(11 - v * 4, 11, P.wH);
      } else { // brass plates and rivets
        g.r(0, 0, 16, 16, P.wM); g.r(1, 1, 14, 14, P.wL); g.r(2, 2, 12, 12, P.wM);
        for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) { g.p(x, y, P.wH); }
        if (v) { g.disc(8, 8, 3, P.wD); g.disc(8, 8, 1, P.wL); } else { g.r(4, 7, 8, 2, P.wD); g.r(7, 4, 2, 8, P.wD); }
      }
      if (m & 1) { g.r(0, 0, 16, 2, P.wH); g.r(0, 2, 16, 1, P.wL);
        if (n === 1) for (let x = 0; x < 16; x += 2) g.r(x, 0, 2, 1 + ((x * 7 + v * 3) % 3), x % 4 ? P.dM : P.dL);
        if (n === 4) for (let x = 0; x < 16; x++) g.r(x, 0, 1, 2 + ((x * 5 + v) % 2), '#f6fcff'); }
      if (m & 4) { g.r(0, 14, 16, 2, P.wD); g.r(0, 15, 16, 1, K); }
      if (m & 8) { g.r(0, 0, 1, 16, P.wL); }
      if (m & 2) { g.r(15, 0, 1, 16, P.wD); }
    });
    t16(`w${n}_crack`, g => {
      const f = frames[`w${n}_wall0_0`]; c.drawImage(canvas, f.x, f.y, 16, 16, g.ox, g.oy, 16, 16);
      g.line(7, 0, 9, 4, K); g.line(9, 4, 6, 8, K); g.line(6, 8, 9, 12, K); g.line(9, 12, 7, 15, K);
      g.line(9, 4, 13, 6, K); g.line(6, 8, 2, 10, K); g.p(8, 1, P.wH); g.p(8, 9, P.wH);
    });
    for (let v = 0; v < 2; v++) t16(`w${n}_dirt${v}`, g => {
      seed = 500 + n * 13 + v * 5;
      g.r(0, 0, 16, 16, P.dD);
      if (n === 1) { // leaves
        for (let i = 0; i < 8; i++) { const x = ri(13), y = ri(13); g.r(x, y + 1, 3, 2, P.dM); g.r(x + 1, y, 2, 2, P.dM); if (i % 2) g.p(x + 2, y, P.dL); }
      } else if (n === 2) { // kelp and silt
        for (let x = 1; x < 16; x += 3) { const h = 6 + ri(8); for (let y = 0; y < h; y++) g.p(x + ((y >> 1) & 1), 15 - y, y % 3 ? P.dM : P.dL); }
      } else if (n === 3) { // cinders
        for (let i = 0; i < 14; i++) { const x = ri(15), y = ri(15); g.r(x, y, 2, 2, P.dM); if (ri(3) === 0) g.p(x, y, P.dL); }
        g.p(4, 9, P.acc); g.p(11, 4, P.acc);
      } else if (n === 4) { // packed snow
        g.r(0, 0, 16, 16, P.dM);
        for (let i = 0; i < 10; i++) { const x = ri(14), y = ri(14); g.r(x, y, 3, 2, P.dL); }
        for (let i = 0; i < 8; i++) g.p(ri(16), ri(16), P.dD);
      } else { // star dust
        for (let i = 0; i < 12; i++) { const x = ri(15), y = ri(15); g.p(x, y, P.dL); if (ri(2)) { g.p(x + 1, y, P.dM); g.p(x, y + 1, P.dM); } }
        g.p(5, 5, '#fff'); g.p(12, 10, '#fff');
      }
    });
    // boulder: carved stone with a spiral glyph
    t16(`w${n}_boulder`, g => {
      const [d, m, l, h] = P.rock;
      g.disc(8, 8, 7, K); g.disc(8, 8, 6, m);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const dx = x - 8, dy = y - 8, r2 = dx * dx + dy * dy;
        if (r2 <= 40 && dx + dy > 4) g.p(x, y, d);
        if (r2 <= 40 && r2 > 14 && dx + dy < -5) g.p(x, y, l);
      }
      g.p(5, 4, h); g.p(4, 5, h); g.p(6, 3, h);
      g.line(6, 8, 6, 6, d); g.line(6, 6, 10, 6, d); g.line(10, 6, 10, 10, d); g.line(10, 10, 7, 10, d); g.p(8, 8, n === 3 ? P.acc : h);
    });
    const foe = { k: K, a: P.foe[1], A: P.foe[0], e: P.foe[2], w: '#ffffff' };
    for (let f = 0; f < 2; f++) {
      t16(`w${n}_patrol${f}`, g => g.grid(BEETLE[f], foe));
      t16(`w${n}_crawler${f}`, g => g.grid(WISP[f], { ...foe, a: P.acc, A: '#b33a1e', e: '#fff3b0' }));
      t16(`w${n}_hunter${f}`, g => g.grid(HUNTER[f], { ...foe, a: '#d8524a', A: '#7a1f2e', e: '#ffe36a' }));
      t16(`w${n}_fish${f}`, g => g.grid(FISH[f], foe));
      t16(`w${n}_turret${f}`, g => g.grid(TURRET, { k: K, L: P.wL, M: P.wM, D: P.wD, e: f ? '#ff4d6a' : P.wD }));
    }
  });

  // ---- shared tiles ----
  for (let f = 0; f < 2; f++) t16(`water${f}`, g => {
    g.r(0, 0, 16, 16, '#2a7fd0');
    for (let i = 0; i < 3; i++) g.r((i * 6 + f * 3) % 14, 3 + i * 5, 4, 1, '#8fdcff');
  });
  for (let f = 0; f < 2; f++) t16(`watertop${f}`, g => {
    g.r(0, 3, 16, 13, '#2a7fd0');
    for (let x = 0; x < 16; x++) { const y = ((x + f * 4) % 8 < 4) ? 2 : 3; g.r(x, y, 1, 2, '#c8f4ff'); }
  });
  for (let f = 0; f < 3; f++) t16(`lava${f}`, g => {
    g.r(0, 0, 16, 16, '#d8401a'); g.r(0, 0, 16, 3, '#ffb53a');
    for (let x = 0; x < 16; x++) g.r(x, 0, 1, 2 + ((x + f * 3) % 6 < 3 ? 1 : 0), '#ffe27a');
    for (let i = 0; i < 4; i++) g.r((i * 5 + f * 2) % 13, 6 + (i * 3) % 8, 3, 2, '#ff7a2a');
    g.p((3 + f * 5) % 16, 8, '#fff2b0');
  });
  t16('ice', g => {
    g.r(0, 0, 16, 16, '#9fdcf5'); g.r(0, 0, 16, 2, '#f2fdff'); g.r(0, 14, 16, 2, '#5aa6d6');
    g.line(3, 11, 8, 4, '#e8fbff'); g.line(5, 12, 9, 7, '#e8fbff'); g.line(11, 10, 13, 6, '#cdf3ff');
  });
  for (let f = 0; f < 2; f++) t16(`spike${f}`, g => {
    g.r(1, 13, 14, 3, '#4b4652'); g.r(1, 13, 14, 1, '#7d7787');
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 4, h = f ? 11 : 2;
      for (let y = 0; y < h; y++) { const w = y < h / 2 ? 1 : 2; g.r(x - (w - 1), 13 - h + y, w + (w - 1), 1, f ? '#e8ecf2' : '#a7a2b0'); }
      if (f) g.p(x, 13 - h, '#ffffff');
    }
  });
  t16('emit', g => { // points up; rotated in the scene
    g.r(0, 0, 16, 16, '#3a3340'); g.r(1, 1, 14, 14, '#6a6272'); g.r(2, 2, 12, 12, '#4a4352');
    g.r(4, 0, 8, 5, '#1c1620'); g.r(5, 0, 6, 3, '#ff7a2e'); g.r(6, 0, 4, 1, '#ffe27a');
    g.p(3, 12, '#9a92a2'); g.p(12, 12, '#9a92a2');
  });
  for (let f = 0; f < 2; f++) t16(`flame${f}`, g => { // pointing up
    g.r(4, 2 + f, 8, 14 - f, '#ff5a1e'); g.r(5, 4, 6, 12, '#ffa62e'); g.r(6, 7, 4, 9, '#ffe98a');
    g.p(4 + f * 6, 1, '#ff5a1e'); g.p(7, f, '#ffa62e'); g.r(3, 8 + f * 2, 1, 4, '#ff5a1e'); g.r(12, 6 + f * 3, 1, 4, '#ff5a1e');
  });
  for (let f = 0; f < 2; f++) t16(`check${f}`, g => {
    g.r(3, 14, 10, 2, '#6b5a3a'); g.r(3, 14, 10, 1, '#c8a85a'); g.r(7, 2, 2, 12, '#e8d08a'); g.r(7, 2, 1, 12, '#fff3c0');
    const col = f ? '#4ff0a0' : '#e85a3a', sh = f ? '#1fa868' : '#9a2f22';
    g.r(9, 3, 6, 5, sh); g.r(9, 3, 5, 4, col); g.p(14, 5, col); g.p(10, 4, '#ffffff');
  });
  for (let f = 0; f < 2; f++) t16(`exit${f}`, g => {
    g.r(1, 2, 14, 14, '#c9a55a'); g.r(2, 1, 12, 2, '#e8cf8a'); g.r(1, 2, 1, 14, '#f5e3a8'); g.r(14, 3, 1, 13, '#7a5a2a');
    g.r(3, 4, 10, 12, '#0a0f18'); g.r(4, 3, 8, 2, '#0a0f18');
    if (f) { g.r(4, 5, 8, 11, '#157a70'); g.r(6, 5, 4, 11, '#5ff0d8'); g.r(7, 6, 2, 9, '#e6fff8'); }
    else { for (let x = 4; x < 12; x += 3) g.r(x, 4, 1, 12, '#6f7680'); g.r(6, 8, 4, 5, '#ffc33e'); g.r(7, 10, 2, 2, '#50251f'); }
  });
  t16('secret', g => {
    g.r(2, 3, 12, 13, '#2a1f3a'); g.r(3, 2, 10, 2, '#2a1f3a'); g.r(4, 5, 8, 11, '#0a0612');
    g.r(6, 7, 4, 7, '#6a3ad0'); g.r(7, 8, 2, 5, '#d8b4ff'); g.p(5, 4, '#ffd56a'); g.p(10, 4, '#ffd56a');
  });
  const door = (name: string, a: string, b: string, d: string) => t16(name, g => {
    g.r(1, 0, 14, 16, K); g.r(2, 1, 12, 15, b); g.r(2, 1, 12, 2, a); g.r(2, 1, 2, 15, a); g.r(12, 3, 2, 13, d);
    g.r(7, 1, 1, 15, d); g.disc(8, 8, 2, K); g.p(8, 8, a); g.r(8, 9, 1, 2, K);
  });
  door('door0', '#ffe27a', '#d89a2a', '#8a5a14'); door('door1', '#eef4ff', '#a7b4c8', '#5c6880');
  const key = (name: string, a: string, b: string) => t16(name, g => {
    g.disc(5, 5, 3, K); g.disc(5, 5, 2, b); g.p(5, 5, K); g.p(4, 4, a);
    g.line(7, 7, 13, 13, K); g.line(7, 6, 13, 12, b); g.r(11, 12, 2, 2, b); g.r(13, 10, 2, 2, b); g.p(6, 6, a);
  });
  key('key0', '#fff3b0', '#ffc832'); key('key1', '#ffffff', '#b8c6da');
  t16('heart', g => {
    g.disc(5, 6, 3, K); g.disc(10, 6, 3, K); for (let i = 0; i < 6; i++) g.r(3 + i, 8 + i, 10 - i * 2, 1, K);
    g.disc(5, 6, 2, '#f04a5a'); g.disc(10, 6, 2, '#f04a5a'); for (let i = 0; i < 5; i++) g.r(4 + i, 8 + i, 8 - i * 2, 1, '#f04a5a');
    g.p(4, 5, '#ffb4b8'); g.p(5, 5, '#ffb4b8');
  });
  const PC = [['#ff6a5a', '#a82a2a'], ['#5aa8ff', '#2a4aa8'], ['#6af08a', '#1f8a48']];
  PC.forEach(([a, d], i) => {
    for (let f = 0; f < 2; f++) t16(`plate${i}_${f}`, g => {
      g.r(1, 14, 14, 2, '#3a3340'); g.r(2, f ? 14 : 12, 12, f ? 1 : 2, a); g.r(2, f ? 15 : 14, 12, 1, d); if (!f) g.r(4, 12, 8, 1, '#ffffff');
    });
    for (let f = 0; f < 2; f++) t16(`gate${i}_${f}`, g => {
      if (f) { g.r(0, 0, 16, 2, d); g.r(0, 0, 2, 16, d); g.r(14, 0, 2, 16, d); for (let x = 3; x < 14; x += 4) g.r(x, 2, 2, 2, a); return; }
      g.r(0, 0, 16, 16, K); for (let x = 1; x < 16; x += 4) { g.r(x, 0, 3, 16, a); g.r(x + 2, 0, 1, 16, d); }
      g.r(0, 3, 16, 2, d); g.r(0, 11, 16, 2, d); g.disc(8, 8, 2, K); g.p(8, 8, a);
    });
  });
  for (let f = 0; f < 2; f++) t16(`lever${f}`, g => {
    g.r(2, 2, 12, 12, '#3a3340'); g.r(3, 3, 10, 10, '#6a6272'); g.r(7, 5, 2, 7, '#1c1620');
    const y = f ? 9 : 4; g.r(5, y, 6, 3, f ? '#6af08a' : '#ff6a5a'); g.r(5, y, 6, 1, '#ffffff');
  });
  for (let f = 0; f < 2; f++) t16(`lgate${f}`, g => {
    if (f) { g.r(0, 0, 16, 2, '#8a7a4a'); g.r(0, 0, 2, 16, '#8a7a4a'); g.r(14, 0, 2, 16, '#8a7a4a'); return; }
    g.r(0, 0, 16, 16, K); for (let y = 1; y < 16; y += 4) { g.r(0, y, 16, 3, '#d8c27a'); g.r(0, y + 2, 16, 1, '#8a7a4a'); }
    g.r(3, 0, 2, 16, '#8a7a4a'); g.r(11, 0, 2, 16, '#8a7a4a');
  });
  [['#ff8ae0', '#8a2a9a'], ['#8affea', '#1f8a9a']].forEach(([a, d], i) => t16(`tele${i}`, g => {
    g.disc(8, 8, 7, d); g.disc(8, 8, 5, K); g.disc(8, 8, 3, a); g.disc(8, 8, 1, '#ffffff');
    g.p(8, 1, a); g.p(15, 8, a); g.p(8, 15, a); g.p(1, 8, a);
  }));
  const chest = (name: string, trim: string, gem: string) => t16(name, g => {
    g.r(1, 5, 14, 11, K); g.r(2, 6, 12, 9, '#b5562a'); g.r(2, 6, 12, 3, '#e08a3a'); g.r(2, 10, 12, 1, K);
    g.r(2, 6, 2, 9, trim); g.r(12, 6, 2, 9, trim); g.r(2, 5, 12, 1, trim); g.r(7, 9, 2, 4, gem); g.p(7, 9, '#ffffff'); g.r(3, 14, 10, 1, '#7a3418');
  });
  chest('chest_ruby', '#ffd56a', '#ff3a5a'); chest('chest_heart', '#ffb4b8', '#f04a5a'); chest('chest_life', '#b8ffb0', '#3ad06a');
  chest('chest_tool', '#fff3b0', '#5ad8ff'); chest('chest_page', '#e8dcc0', '#b08a5a');

  // ---- loose objects and effects ----
  const gem = (name: string, cols: string[], f: number) => t16(name, g => {
    const [d, m, l, h] = cols;
    const shape = [[5, 2, 6], [3, 3, 10], [2, 4, 12], [1, 5, 14], [1, 6, 14], [2, 7, 12], [3, 8, 10], [4, 9, 8], [5, 10, 6], [6, 11, 4], [7, 12, 2]];
    for (const [x, y, w] of shape) { g.r(x - 1, y, w + 2, 1, K); }
    g.r(5, 1, 6, 1, K); g.r(7, 13, 2, 1, K);
    for (const [x, y, w] of shape) { g.r(x, y, w, 1, m); g.r(x + (w >> 1), y, w - (w >> 1), 1, d); }
    g.r(4, 3, 4, 3, l); g.r(5, 2, 3, 1, h); g.r(3, 5, 2, 1, h); g.r(8, 3, 3, 2, l);
    if (f === 1) { g.r(4, 0, 1, 5, '#fff'); g.r(2, 2, 5, 1, '#fff'); }
    if (f === 2) { g.r(11, 6, 1, 5, '#fff'); g.r(9, 8, 5, 1, '#fff'); }
  });
  for (let f = 0; f < 3; f++) { gem(`gem${f}`, ['#5a1f9a', '#a04af0', '#d79aff', '#ffffff'], f); gem(`ruby${f}`, ['#8a1030', '#f03a5a', '#ff9aa8', '#ffffff'], f); }
  for (let f = 0; f < 2; f++) t16(`bomb${f}`, g => {
    g.disc(8, 9, 6, K); g.disc(8, 9, 5, '#2a2a3a'); g.disc(6, 7, 1, '#6a6a8a'); g.r(7, 2, 2, 3, '#8a7a5a');
    g.line(8, 2, 11, 0, '#c8b88a'); g.p(11 + f, f, f ? '#ffe27a' : '#ff7a2e'); if (f) { g.p(12, 1, '#ff7a2e'); g.p(10, 0, '#fff'); }
    g.r(5, 11, 6, 1, '#e8404a');
  });
  t16('frozen', g => {
    g.r(0, 0, 16, 16, '#3f7fc0'); g.r(1, 1, 14, 14, '#9fdcf5'); g.r(1, 1, 14, 2, '#f2fdff'); g.r(1, 1, 2, 14, '#e0f8ff');
    g.r(4, 5, 8, 8, '#6fb4e0'); g.r(5, 7, 2, 2, K); g.r(9, 7, 2, 2, K); g.line(3, 12, 6, 9, '#f2fdff');
  });
  t16('shot', g => { g.disc(8, 8, 4, '#ff3a6a'); g.disc(8, 8, 2, '#ffd0a0'); g.p(8, 8, '#fff'); });
  t16('hammer', g => { g.r(7, 5, 2, 11, '#8a5a2a'); g.r(7, 5, 1, 11, '#c8924a'); g.r(2, 1, 12, 6, K); g.r(3, 2, 10, 4, '#b8c0c8'); g.r(3, 2, 10, 1, '#f0f4f8'); g.r(11, 2, 2, 4, '#7a848e'); });
  t16('frosthammer', g => { g.r(7, 5, 2, 11, '#4a6a9a'); g.r(7, 5, 1, 11, '#9ac8f0'); g.r(2, 1, 12, 6, '#1c3270'); g.r(3, 2, 10, 4, '#8fe6ff'); g.r(3, 2, 10, 1, '#ffffff'); g.r(11, 2, 2, 4, '#4aa8d8'); g.p(5, 0, '#fff'); g.p(10, 0, '#fff'); });
  t16('hookhead', g => { g.r(6, 8, 4, 8, '#8a7a5a'); g.r(3, 3, 10, 2, '#d8dce0'); g.r(3, 3, 2, 6, '#d8dce0'); g.r(11, 3, 2, 6, '#d8dce0'); g.r(7, 5, 2, 4, '#d8dce0'); g.p(3, 9, '#fff'); g.p(12, 9, '#fff'); });
  t16('dot', g => g.r(6, 6, 4, 4, '#ffffff'));
  t16('spark', g => { g.r(7, 3, 2, 10, '#fff'); g.r(3, 7, 10, 2, '#fff'); });
  t16('leaf', g => { g.r(5, 6, 6, 4, '#fff'); g.r(7, 5, 4, 1, '#fff'); g.r(4, 8, 4, 1, '#fff'); });
  // tool icons for the HUD
  t16('ico_compass', g => { g.disc(8, 8, 7, K); g.disc(8, 8, 6, '#d8a83a'); g.disc(8, 8, 4, '#fff7dc'); g.line(8, 8, 11, 4, '#e8404a'); g.line(8, 8, 5, 12, '#3a4a6a'); g.p(8, 8, K); });
  t16('ico_charm', g => { g.line(3, 1, 8, 6, '#d8c27a'); g.line(13, 1, 8, 6, '#d8c27a'); g.disc(8, 10, 4, K); g.disc(8, 10, 3, '#3ac8e0'); g.p(7, 9, '#fff'); g.p(9, 12, '#1f7a9a'); });
  t16('ico_pulse', g => { g.disc(8, 8, 7, '#8a2a9a'); g.disc(8, 8, 5, K); g.r(7, 3, 2, 10, '#ff8ae0'); g.r(5, 5, 6, 1, '#ff8ae0'); g.r(5, 10, 6, 1, '#ff8ae0'); g.p(6, 4, '#ff8ae0'); g.p(9, 4, '#ff8ae0'); g.p(6, 11, '#ff8ae0'); g.p(9, 11, '#ff8ae0'); });
  t16('ico_page', g => { g.r(3, 1, 10, 14, K); g.r(4, 2, 8, 12, '#f0e6c8'); for (let y = 4; y < 12; y += 2) g.r(5, y, 6, 1, '#8a6a4a'); g.p(11, 2, '#c8b890'); });
  t16('ico_life', g => g.grid(HERO_F.slice(1, 9), HP, 0, 4));

  // ---- bosses (32x32) ----
  const boss = (n: number, draw: (g: G, f: number) => void) => { for (let f = 0; f < 2; f++) add(`boss${n}_${f}`, 32, 32, g => draw(g, f)); };
  boss(1, (g, f) => { // Root Warden
    g.disc(16, 17, 13, K); g.disc(16, 17, 12, '#3f6e2a'); g.disc(13, 13, 7, '#5a9a3a');
    for (let i = 0; i < 5; i++) { g.line(6 + i * 5, 5, 4 + i * 6, 0 + (i % 2) * 2 + f, '#2a4a1a'); g.p(4 + i * 6, f + (i % 2) * 2, '#c9f06a'); }
    g.r(8, 11, 16, 14, K); g.r(9, 12, 14, 12, '#8a5a2a'); g.r(9, 12, 14, 2, '#c8924a'); g.r(15, 12, 2, 12, '#5a3a1a');
    g.r(10, 15, 4, 3, K); g.r(18, 15, 4, 3, K); g.r(11, 16, 2, 1 + f, '#ffb52e'); g.r(19, 16, 2, 1 + f, '#ffb52e');
    g.r(11, 20, 10, 2, K); for (let x = 12; x < 21; x += 2) g.p(x, 20, '#fff3b0');
    g.line(3, 22, 0, 30, '#2a4a1a'); g.line(28, 22, 31, 30, '#2a4a1a'); g.line(10, 28, 8, 31, '#2a4a1a'); g.line(22, 28, 24, 31, '#2a4a1a');
  });
  boss(2, (g, f) => { // Tide Eel
    for (let i = 0; i < 6; i++) g.disc(27 - i * 3, 22 - Math.round(Math.sin(i + f) * 2), 5 - (i >> 1), '#1f3a7a');
    g.disc(13, 15, 11, K); g.disc(13, 15, 10, '#2f5ab0'); g.disc(11, 12, 6, '#4a86d8');
    for (let i = 0; i < 5; i++) g.line(8 + i * 3, 6, 9 + i * 3, 1 + (i + f) % 2, '#8ff0e2');
    g.disc(8, 13, 3, K); g.disc(8, 13, 2, '#ffe27a'); g.p(8, 13 + f, K); g.disc(17, 12, 2, K); g.p(17, 12, '#ffe27a');
    g.r(3, 19, 16, 3 + f, K); for (let x = 4; x < 18; x += 3) { g.p(x, 19, '#fff'); g.p(x + 1, 21 + f, '#fff'); }
    g.line(22, 8, 27, 4, '#8ff0e2'); g.line(23, 10, 29, 8, '#8ff0e2');
  });
  boss(3, (g, f) => { // Forge Colossus
    g.r(3, 4, 26, 26, K); g.r(4, 5, 24, 24, '#4a4652'); g.r(4, 5, 24, 3, '#8a8494'); g.r(4, 5, 3, 24, '#6a6474'); g.r(25, 8, 3, 21, '#2a2630');
    g.r(1, 12, 3, 12, '#2a2630'); g.r(28, 12, 3, 12, '#2a2630'); g.r(9, 0, 4, 5, '#6a6474'); g.r(19, 0, 4, 5, '#6a6474');
    g.r(7, 11, 7, 4, K); g.r(18, 11, 7, 4, K); g.r(8, 12, 5, 2, f ? '#ffe27a' : '#ff7a2e'); g.r(19, 12, 5, 2, f ? '#ffe27a' : '#ff7a2e');
    g.r(8, 19, 16, 7, K); g.r(9, 20, 14, 5, '#d8401a'); g.r(10, 21 + f, 12, 3, '#ffb53a'); for (let x = 10; x < 23; x += 3) g.r(x, 19, 1, 7, K);
    g.line(6, 8, 10, 10, '#ff7a2e'); g.line(26, 16, 22, 18, '#ff7a2e');
  });
  boss(4, (g, f) => { // Glacier Matriarch
    for (let i = 0; i < 5; i++) { const x = 4 + i * 6, h = [6, 10, 13, 10, 6][i]; for (let y = 0; y < h; y++) g.r(x - (y >> 2), 12 - y, 1 + (y >> 1), 1, y % 3 ? '#9fdcf5' : '#f2fdff'); }
    g.disc(16, 19, 11, K); g.disc(16, 19, 10, '#c3d9ee'); g.disc(13, 16, 6, '#f6fcff');
    g.r(9, 16, 5, 3, K); g.r(18, 16, 5, 3, K); g.r(10, 17, 3, 1 + f, '#3ac8ff'); g.r(19, 17, 3, 1 + f, '#3ac8ff');
    g.r(12, 23, 8, 2, K); g.p(13, 25, '#f6fcff'); g.p(18, 25, '#f6fcff'); g.line(5, 26, 2, 31, '#8fabcf'); g.line(27, 26, 30, 31, '#8fabcf');
  });
  boss(5, (g, f) => { // Hollow Engine
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + f * 0.26; g.disc(Math.round(16 + Math.cos(a) * 14), Math.round(16 + Math.sin(a) * 14), 2, '#c79a3c'); }
    g.disc(16, 16, 13, K); g.disc(16, 16, 12, '#8a6a2a'); g.disc(16, 16, 10, '#f8dc84'); g.disc(16, 16, 8, K); g.disc(16, 16, 7, '#2b1b43');
    g.disc(16, 16, 4, f ? '#ff8ae0' : '#ff5ad0'); g.disc(16, 16, 2, '#fff'); g.p(16, 16, K);
    for (const [x, y] of [[16, 5], [27, 16], [16, 27], [5, 16]]) g.p(x, y, '#fff');
  });

  // ---- backgrounds: one 64x64 tile per world ----
  const bg = PALS.map((P, wi) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const g = new G(cv.getContext('2d')!, 0, 0);
    seed = 900 + wi * 77;
    g.r(0, 0, 64, 64, P.bgA);
    if (wi === 0 || wi === 2) { // old masonry
      for (let y = 0; y < 64; y += 16) for (let x = -16; x < 64; x += 32) { const o = (y / 16) % 2 ? 16 : 0; g.r(x + o + 1, y + 1, 30, 14, P.bgB); if (ri(3) === 0) g.r(x + o + 4, y + 4, 8, 3, P.bgC); }
      if (wi === 0) for (let i = 0; i < 5; i++) { const x = ri(60), y = ri(40); g.line(x, y, x + 2, y + 18, P.bgC); g.p(x + 2, y + 18, '#2a5a34'); }
      else for (let i = 0; i < 6; i++) g.p(ri(64), ri(64), '#6a2a14');
    } else if (wi === 1) { // drowned shelves
      for (let y = 0; y < 64; y += 16) { g.r(0, y + 14, 64, 2, P.bgC); for (let x = 0; x < 64;) { const w = 2 + ri(4); if (ri(5)) g.r(x, y + 3 + ri(3), w, 11, ri(2) ? P.bgB : P.bgC); x += w + 1; } }
    } else if (wi === 3) { // deep ice
      for (let i = 0; i < 14; i++) { const x = ri(64), y = ri(64); g.line(x, y, x + 6 + ri(8), y - 8 - ri(8), i % 2 ? P.bgB : P.bgC); }
      for (let i = 0; i < 10; i++) g.p(ri(64), ri(64), '#3a4a8a');
    } else { // gears and stars
      for (const [x, y, r] of [[16, 18, 12], [48, 46, 14]]) { g.disc(x, y, r, P.bgB); g.disc(x, y, r - 3, P.bgA); g.disc(x, y, 3, P.bgC); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.disc(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, P.bgB); } }
      for (let i = 0; i < 12; i++) g.p(ri(64), ri(64), i % 3 ? '#5a3a8a' : '#c8a8ff');
    }
    return cv;
  });

  const cache: Record<string, string> = {};
  const url = (name: string, scale = 3) => {
    const k = name + '@' + scale;
    if (cache[k]) return cache[k];
    const f = frames[name];
    if (!f) return '';
    const cv = document.createElement('canvas'); cv.width = f.w * scale; cv.height = f.h * scale;
    const x = cv.getContext('2d')!; x.imageSmoothingEnabled = false;
    x.drawImage(canvas, f.x, f.y, f.w, f.h, 0, 0, cv.width, cv.height);
    return (cache[k] = cv.toDataURL());
  };
  return { canvas, frames, bg, url };
}
