// Deterministic simulation core. No rendering, no DOM: runs in the browser and in Node.
// 20 ticks per second. All game rules live here.

export const T = {
  Empty: 0, Wall: 1, Dirt: 2, Cracked: 3, False: 4, Water: 5, Lava: 6, Ice: 7,
  Spike: 8, SpikeB: 9, EmitU: 10, EmitR: 11, EmitD: 12, EmitL: 13,
  Check: 14, CheckOn: 15, Exit: 16, Secret: 17, DoorG: 18, DoorS: 19,
  KeyG: 20, KeyS: 21, Heart: 22, PlateA: 23, PlateB: 24, PlateC: 25,
  GateA: 26, GateB: 27, GateC: 28, Lever: 29, LGate: 30, LGateN: 31,
  TeleA: 32, TeleA2: 33, TeleB: 34, TeleB2: 35,
  ChestRuby: 36, ChestHeart: 37, ChestLife: 38, ChestTool: 39, ChestPage: 40,
} as const;

export const K = {
  Boulder: 1, Gem: 2, Bomb: 3, Frozen: 4,
  Patrol: 5, Crawler: 6, Hunter: 7, Turret: 8, Boss: 9,
} as const;

export const DIRS: readonly [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export const MOVE_T = 4, FALL_T = 4, PUSH_T = 3, TURN_T = 2, HOLD_T = 40, BREATH_MAX = 200;
export const SPIKE_PERIOD = 40, SPIKE_ON = 18, EMIT_PERIOD = 60, EMIT_ON = 20, EMIT_WARN = 12;

export type ToolName = 'compass' | 'hammer' | 'hook' | 'charm' | 'frost' | 'pulse';
export type Tools = Record<ToolName, boolean>;
export const NO_TOOLS: Tools = { compass: false, hammer: false, hook: false, charm: false, frost: false, pulse: false };

export interface LevelDef {
  id: string;            // "1-3", "2-S1"
  name: string;
  map: string;
  quota: number;         // gems needed to open the exit
  tool?: ToolName;       // contents of the tool chest 'T'
  boss?: number;         // boss kind 1..5 for the 'W' marker
  secretTo?: string;     // stage id unlocked by the secret exit 'Q'
  intro?: string[];      // dialogue shown when the stage starts
  hint?: string;
  solution?: string;     // optional recorded solution (see tools/verify.ts)
  verify?: 'solver' | 'solution' | 'skip';
}

export interface Obj {
  id: number; k: number; x: number; y: number; px: number; py: number;
  mt: number; md: number; cd: number; fall: boolean; slide: number; dir: number;
  hp: number; stun: number; fuse: number; st: number; n: number; water: boolean; inv: number;
}

export interface Hero {
  x: number; y: number; px: number; py: number; mt: number; md: number;
  dir: number; cd: number; hp: number; maxhp: number; inv: number; hold: number;
  breath: number; push: number; turn: number; idle: number; slide: number;
  keysG: number; keysS: number; actT: number; actCd: number; pulseCd: number;
}

export interface Shot { x: number; y: number; px: number; py: number; dx: number; dy: number; mt: number; life: number }
export interface Warn { x: number; y: number; t: number; kind: number } // kind 0 column, 1 cross
export interface Ev { k: string; x?: number; y?: number; n?: number; s?: string }
export interface Input { dir: number; act: boolean; alt: boolean }

const CH: Record<string, number> = {
  ' ': T.Empty, '.': T.Empty, '#': T.Wall, ':': T.Dirt, 'X': T.Cracked, '%': T.False,
  '~': T.Water, 'L': T.Lava, 'I': T.Ice, 's': T.Spike, 'w': T.SpikeB,
  '^': T.EmitU, '>': T.EmitR, 'v': T.EmitD, '<': T.EmitL,
  'S': T.Check, 'E': T.Exit, 'Q': T.Secret, 'D': T.DoorG, 'd': T.DoorS,
  'k': T.KeyG, 'j': T.KeyS, '+': T.Heart,
  'a': T.PlateA, 'b': T.PlateB, 'c': T.PlateC, 'A': T.GateA, 'B': T.GateB, 'C': T.GateC,
  'y': T.Lever, 'Y': T.LGate, 'N': T.LGateN,
  '(': T.TeleA, ')': T.TeleA2, '[': T.TeleB, ']': T.TeleB2,
  'R': T.ChestRuby, 'H': T.ChestHeart, 'U': T.ChestLife, 'T': T.ChestTool, 'J': T.ChestPage,
};
const OBJ_CH: Record<string, number> = {
  'o': K.Boulder, 'g': K.Gem, 'O': K.Bomb, 'm': K.Patrol, 'n': K.Patrol, 'r': K.Crawler,
  'h': K.Hunter, 't': K.Turret, 'W': K.Boss,
};
export const LEGEND_CHARS = Object.keys(CH).join('') + Object.keys(OBJ_CH).join('') + 'P';

const isEnemy = (k: number) => k === K.Patrol || k === K.Crawler || k === K.Hunter;
const isHeavy = (k: number) => k === K.Boulder || k === K.Bomb || k === K.Frozen;
const isLoose = (k: number) => k <= K.Frozen;
const isRound = (k: number) => k === K.Boulder || k === K.Gem || k === K.Bomb;

export const TOOL_NAMES: ToolName[] = ['compass', 'hammer', 'hook', 'charm', 'frost', 'pulse'];
const HERO_F = ['x', 'y', 'dir', 'cd', 'hp', 'maxhp', 'inv', 'hold', 'breath', 'push', 'turn', 'idle', 'slide', 'keysG', 'keysS', 'actCd', 'pulseCd'];
const OBJ_F = ['id', 'k', 'x', 'y', 'cd', 'fall', 'slide', 'dir', 'hp', 'stun', 'fuse', 'st', 'n', 'water', 'inv'];

export function parseMap(map: string): string[] {
  const rows = map.replace(/\r/g, '').split('\n');
  while (rows.length && !rows[0].trim()) rows.shift();
  while (rows.length && !rows[rows.length - 1].trim()) rows.pop();
  const w = Math.max(...rows.map(r => r.length));
  return rows.map(r => r.padEnd(w, '#'));
}

export class Sim {
  w = 0; h = 0;
  tiles!: Uint8Array;
  objs: Obj[] = [];
  occ: (Obj | null)[] = [];
  hero!: Hero;
  shots: Shot[] = [];
  warns: Warn[] = [];
  crumble: { x: number; y: number; t: number }[] = [];
  tick = 0; gems = 0; bonus = 0; quota = 0; totalGems = 0;
  ruby = false; page = false; lifeGot = 0; toolGot: ToolName | null = null;
  hasRuby = false; hasPage = false; hasSecret = false;
  gdir = 1; plates = [false, false, false]; lever = false;
  tools: Tools = { ...NO_TOOLS };
  status: 'play' | 'dead' | 'won' | 'secret' = 'play';
  hits = 0; seed = 1; nextId = 1; relaxed = false; snapReq = false;
  bossKind = 0; bossMax = 0; defTool: ToolName | null = null;
  ev: Ev[] | null = [];
  exitX = -1; exitY = -1;
  private plateCells: number[][] = [[], [], []];
  private emitters: number[] = [];

  static load(def: LevelDef, tools: Tools, maxhp = 4, relaxed = false): Sim {
    const s = new Sim();
    const rows = parseMap(def.map);
    s.h = rows.length; s.w = rows[0].length;
    s.tiles = new Uint8Array(s.w * s.h);
    s.occ = new Array(s.w * s.h).fill(null);
    s.quota = def.quota; s.tools = { ...tools }; s.relaxed = relaxed;
    s.bossKind = def.boss ?? 0; s.defTool = def.tool ?? null;
    s.seed = 7 + def.id.length * 131 + def.name.length * 17;
    let hx = 1, hy = 1;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const c = rows[y][x], i = y * s.w + x;
      if (c in CH) { s.tiles[i] = CH[c]; continue; }
      const wet = rows[y][x - 1] === '~' || rows[y][x + 1] === '~';
      s.tiles[i] = wet ? T.Water : T.Empty;
      if (c === 'P') { hx = x; hy = y; continue; }
      const k = OBJ_CH[c];
      if (!k) throw new Error(`Stage ${def.id}: unknown map char '${c}' at ${x},${y}`);
      if (relaxed && isEnemy(k)) continue;
      if (relaxed && k === K.Turret) { s.tiles[i] = T.Wall; continue; }
      const o = s.spawn(k, x, y);
      o.water = wet;
      if (k === K.Patrol) o.dir = c === 'n' ? 2 : 1;
      if (k === K.Hunter) o.hp = 2;
      if (k === K.Boss) { o.hp = [0, 3, 4, 4, 3, 5][s.bossKind] ?? 3; s.bossMax = o.hp; o.dir = 1; o.cd = 40; }
      if (k === K.Gem) s.totalGems++;
    }
    for (let i = 0; i < s.tiles.length; i++) {
      const t = s.tiles[i];
      if (t >= T.PlateA && t <= T.PlateC) s.plateCells[t - T.PlateA].push(i);
      if (t >= T.EmitU && t <= T.EmitL) s.emitters.push(i);
      if (t === T.Exit) { s.exitX = i % s.w; s.exitY = (i / s.w) | 0; }
      if (t === T.ChestRuby) s.hasRuby = true;
      if (t === T.ChestPage) s.hasPage = true;
      if (t === T.Secret) s.hasSecret = true;
    }
    s.hero = {
      x: hx, y: hy, px: hx, py: hy, mt: -99, md: MOVE_T, dir: 2, cd: 0, hp: maxhp, maxhp, inv: 0, hold: 0,
      breath: BREATH_MAX, push: 0, turn: 0, idle: 5, slide: -1, keysG: 0, keysS: 0, actT: -99, actCd: 0, pulseCd: 0,
    };
    return s;
  }

  clone(): Sim {
    const s = new Sim();
    Object.assign(s, this);
    s.tiles = this.tiles.slice();
    s.objs = this.objs.map(o => ({ ...o }));
    s.occ = new Array(this.occ.length).fill(null);
    for (const o of s.objs) s.occ[o.y * s.w + o.x] = o;
    s.hero = { ...this.hero };
    s.shots = this.shots.map(o => ({ ...o }));
    s.warns = this.warns.map(o => ({ ...o }));
    s.crumble = this.crumble.map(o => ({ ...o }));
    s.plates = this.plates.slice();
    s.tools = { ...this.tools };
    s.ev = this.ev ? [] : null;
    return s;
  }

  hash(): number {
    let a = 2166136261, b = 5381;
    const mix = (v: number) => { a = Math.imul(a ^ v, 16777619); b = (Math.imul(b, 33) + v) | 0; };
    const t = this.tiles;
    for (let i = 0; i < t.length; i++) mix(t[i]);
    const os = this.objs.slice().sort((p, q) => (p.y - q.y) || (p.x - q.x));
    for (const o of os) { mix(o.k); mix(o.x); mix(o.y); mix(o.fall ? 1 : 0); mix(o.fuse); mix(o.slide + 2); mix(o.cd); mix(o.hp); }
    const h = this.hero;
    mix(h.x); mix(h.y); mix(h.dir); mix(h.hold); mix(h.keysG); mix(h.keysS); mix(this.gems + this.bonus);
    mix(this.gdir + 1); mix(this.lever ? 1 : 0); mix(this.ruby ? 1 : 0); mix(h.hp); mix(h.slide + 1);
    mix(this.plates[0] ? 1 : 0); mix(this.plates[1] ? 1 : 0); mix(this.plates[2] ? 1 : 0);
    return (a >>> 0) * 2097152 + ((b >>> 0) & 2097151);
  }

  /** compact snapshot for the solver's open list (cosmetic fields dropped) */
  pack(): { t: Uint8Array; d: Int32Array } {
    const d: number[] = [this.tick, this.gems, this.bonus, +this.ruby, +this.page, this.lifeGot, this.gdir, +this.plates[0], +this.plates[1], +this.plates[2],
      +this.lever, this.hits, this.seed | 0, this.nextId, TOOL_NAMES.reduce((a, n, i) => a | (this.tools[n] ? 1 << i : 0), 0)];
    const h = this.hero as any;
    for (const f of HERO_F) d.push(h[f]);
    d.push(this.objs.length);
    for (const o of this.objs as any[]) for (const f of OBJ_F) d.push(+o[f]);
    d.push(this.crumble.length);
    for (const c of this.crumble) d.push(c.x, c.y, c.t);
    return { t: this.tiles.slice(), d: Int32Array.from(d) };
  }
  unpack(p: { t: Uint8Array; d: Int32Array }): Sim {
    const s = new Sim();
    Object.assign(s, this);
    const d = p.d; let i = 0;
    s.tiles = p.t.slice();
    s.tick = d[i++]; s.gems = d[i++]; s.bonus = d[i++]; s.ruby = !!d[i++]; s.page = !!d[i++]; s.lifeGot = d[i++]; s.gdir = d[i++];
    s.plates = [!!d[i++], !!d[i++], !!d[i++]]; s.lever = !!d[i++]; s.hits = d[i++]; s.seed = d[i++] >>> 0; s.nextId = d[i++];
    const tb = d[i++]; s.tools = { ...NO_TOOLS }; TOOL_NAMES.forEach((n, j) => { s.tools[n] = !!(tb & (1 << j)); });
    const h: any = { ...this.hero };
    for (const f of HERO_F) h[f] = d[i++];
    h.px = h.x; h.py = h.y; s.hero = h;
    s.objs = []; s.occ = new Array(s.w * s.h).fill(null);
    for (let n = d[i++]; n > 0; n--) {
      const o: any = { px: 0, py: 0, mt: -99, md: 1 };
      for (const f of OBJ_F) o[f] = d[i++];
      o.fall = !!o.fall; o.water = !!o.water; o.px = o.x; o.py = o.y;
      s.objs.push(o); s.occ[o.y * s.w + o.x] = o;
    }
    s.crumble = [];
    for (let n = d[i++]; n > 0; n--) s.crumble.push({ x: d[i++], y: d[i++], t: d[i++] });
    s.shots = []; s.warns = []; s.status = 'play'; s.ev = null;
    return s;
  }

  // ---------- helpers ----------
  tile(x: number, y: number): number { return x < 0 || y < 0 || x >= this.w || y >= this.h ? T.Wall : this.tiles[y * this.w + x]; }
  at(x: number, y: number): Obj | null { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.occ[y * this.w + x]; }
  get boss(): Obj | null { return this.bossKind ? this.objs.find(o => o.k === K.Boss) ?? null : null; }
  get exitOpen(): boolean { return this.gems + this.bonus >= this.quota && !this.boss; }
  private emit(k: string, x?: number, y?: number, n?: number, s?: string) { if (this.ev) this.ev.push({ k, x, y, n, s }); }
  private rnd(n: number): number { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return Math.floor(this.seed / 4294967296 * n); }

  private spawn(k: number, x: number, y: number): Obj {
    const o: Obj = { id: this.nextId++, k, x, y, px: x, py: y, mt: -99, md: 1, cd: 0, fall: false, slide: 0, dir: 1, hp: 1, stun: 0, fuse: 0, st: 0, n: 0, water: false, inv: 0 };
    this.objs.push(o); this.occ[y * this.w + x] = o;
    return o;
  }
  private remove(o: Obj) {
    const i = this.objs.indexOf(o);
    if (i >= 0) this.objs.splice(i, 1);
    if (this.occ[o.y * this.w + o.x] === o) this.occ[o.y * this.w + o.x] = null;
  }
  private moveObj(o: Obj, x: number, y: number, md: number) {
    this.occ[o.y * this.w + o.x] = null;
    o.px = o.x; o.py = o.y; o.x = x; o.y = y; o.mt = this.tick; o.md = md;
    this.occ[y * this.w + x] = o;
  }
  gateOpen(t: number): boolean {
    if (t >= T.GateA && t <= T.GateC) return this.plates[t - T.GateA];
    if (t === T.LGate) return this.lever;
    if (t === T.LGateN) return !this.lever;
    return true;
  }
  private objTerrainOk(t: number): boolean {
    return t === T.Empty || t === T.Water || t === T.Ice || t === T.Spike || t === T.SpikeB || t === T.Lava ||
      (t >= T.PlateA && t <= T.PlateC) || ((t >= T.GateA && t <= T.GateC || t === T.LGate || t === T.LGateN) && this.gateOpen(t));
  }
  /** can a loose object occupy this cell right now */
  private free(x: number, y: number): boolean {
    return this.objTerrainOk(this.tile(x, y)) && !this.at(x, y) && !(this.hero.x === x && this.hero.y === y);
  }
  private heroBlocked(t: number): boolean {
    return t === T.Wall || t === T.Cracked || (t >= T.EmitU && t <= T.EmitL) || t === T.Lever ||
      ((t >= T.GateA && t <= T.GateC || t === T.LGate || t === T.LGateN) && !this.gateOpen(t));
  }
  private enemyOk(o: Obj, x: number, y: number): boolean {
    const t = this.tile(x, y);
    if (this.at(x, y)) return false;
    if (o.water) return t === T.Water;
    return t === T.Empty || t === T.Ice || t === T.Spike || t === T.SpikeB || t === T.CheckOn || t === T.Check ||
      (t >= T.PlateA && t <= T.PlateC) || ((t >= T.GateA && t <= T.GateC || t === T.LGate || t === T.LGateN) && this.gateOpen(t));
  }
  spikeOn(t: number): boolean { return (this.tick + (t === T.SpikeB ? SPIKE_PERIOD / 2 : 0)) % SPIKE_PERIOD < SPIKE_ON; }
  emitPhase(): number { // 0 off, 1 warning, 2 firing
    const p = this.tick % EMIT_PERIOD;
    return p >= EMIT_PERIOD - EMIT_ON ? 2 : p >= EMIT_PERIOD - EMIT_ON - EMIT_WARN ? 1 : 0;
  }
  /** cells currently covered by flame jets (also used by the renderer) */
  flameCells(): number[] {
    const out: number[] = [];
    for (const i of this.emitters) {
      const [dx, dy] = DIRS[this.tiles[i] - T.EmitU];
      let x = i % this.w, y = (i / this.w) | 0;
      for (let n = 0; n < 3; n++) {
        x += dx; y += dy;
        const t = this.tile(x, y), o = this.at(x, y);
        if (this.heroBlocked(t) || t === T.Dirt || (o && o.k !== K.Bomb && o.k !== K.Gem && !isEnemy(o.k))) break;
        out.push(y * this.w + x);
      }
    }
    return out;
  }

  hit(n: number, cause = 'hurt', force = false) {
    const h = this.hero;
    if (this.status !== 'play' || (h.inv > 0 && !force)) return;
    if (this.relaxed && cause !== 'crush' && cause !== 'boom') return;
    h.hp -= n; h.inv = 24; this.hits++;
    this.emit('hurt', h.x, h.y, n, cause);
    if (h.hp <= 0) { h.hp = 0; this.status = 'dead'; this.emit('dead', h.x, h.y); }
  }

  // ---------- main tick ----------
  step(inp: Input) {
    if (this.status !== 'play') return;
    if (this.ev) this.ev.length = 0;
    this.tick++;
    const h = this.hero;
    if (h.inv > 0) h.inv--;
    if (h.actCd > 0) h.actCd--;
    if (h.pulseCd > 0) h.pulseCd--;
    this.heroStep(inp);
    if (this.status !== 'play') return;
    this.looseStep();
    this.hazardStep();
    this.enemyStep();
    this.bossStep();
    this.shotStep();
    this.triggerStep();
  }

  private heroStep(inp: Input) {
    const h = this.hero;
    if (h.cd > 0) { h.cd--; if (h.cd > 0) return; }
    if (h.slide >= 0) {
      if (this.tile(h.x, h.y) === T.Ice && this.tryMove(h.slide, true)) return;
      h.slide = -1;
    }
    if (inp.act && h.actCd === 0) { this.doAct(); return; }
    if (inp.alt && this.tools.pulse && h.pulseCd === 0) {
      this.gdir = -this.gdir; h.pulseCd = 30;
      for (const o of this.objs) if (isLoose(o.k)) { o.fall = false; o.cd = Math.max(o.cd, 2); }
      this.emit('pulse', h.x, h.y, this.gdir);
      return;
    }
    if (h.idle > 9000) h.idle = 1000;
    if (inp.dir < 0) { h.push = 0; h.turn = 0; h.idle++; return; }
    if (inp.dir !== h.dir) {
      h.dir = inp.dir; h.push = 0;
      if (h.idle > 0) { h.turn = TURN_T; h.idle++; return; }
    }
    if (h.turn > 0) { h.turn--; h.idle++; return; }
    if (!this.tryMove(inp.dir, false)) h.idle++;
  }

  private tryMove(d: number, sliding: boolean): boolean {
    const h = this.hero, [dx, dy] = DIRS[d];
    const x = h.x + dx, y = h.y + dy, t = this.tile(x, y);
    if (this.heroBlocked(t)) { if (!sliding && t >= T.GateA && h.idle % 20 === 0) this.emit('blocked', x, y); return false; }
    if (t >= T.ChestRuby && t <= T.ChestPage) { if (!sliding) this.openChest(x, y, t); return false; }
    if (t === T.DoorG || t === T.DoorS) {
      const gold = t === T.DoorG;
      if (gold ? h.keysG > 0 : h.keysS > 0) {
        if (gold) h.keysG--; else h.keysS--;
        this.tiles[y * this.w + x] = T.Empty; h.cd = MOVE_T; this.emit('door', x, y);
      } else if (h.idle % 20 === 0) this.emit('locked', x, y, gold ? 0 : 1);
      return false;
    }
    if (t === T.Exit) {
      if (this.exitOpen) { this.stepTo(x, y); this.status = 'won'; this.emit('won', x, y); return true; }
      if (h.idle % 20 === 0) this.emit('needgems', x, y, this.quota - this.gems - this.bonus);
      return false;
    }
    if (t === T.Lava && this.relaxed) return false;
    const o = this.at(x, y);
    if (o) {
      if (o.k === K.Gem) this.collect(o);
      else if (isHeavy(o.k)) {
        if (sliding || dy !== 0 || o.fall || !this.free(x + dx, y)) { h.push = 0; return false; }
        if (++h.push < PUSH_T) { if (h.push === 1) this.emit('strain', x, y); return false; }
        h.push = 0;
        this.moveObj(o, x + dx, y, MOVE_T); o.cd = MOVE_T; o.slide = dx;
        this.emit('push', x, y);
        if (this.tile(o.x, o.y) === T.Lava) {
          this.remove(o); this.tiles[o.y * this.w + o.x] = T.Empty; this.emit('quench', o.x, o.y);
        }
      } else return false;
    }
    this.stepTo(x, y);
    if (t === T.Secret) { this.status = 'secret'; this.emit('won', x, y, 1); return true; }
    this.enter(x, y, t, d);
    return true;
  }

  private stepTo(x: number, y: number) {
    const h = this.hero;
    h.px = h.x; h.py = h.y; h.x = x; h.y = y; h.mt = this.tick; h.md = MOVE_T; h.cd = MOVE_T; h.idle = 0; h.push = 0;
  }

  private enter(x: number, y: number, t: number, d: number) {
    const h = this.hero, i = y * this.w + x;
    switch (t) {
      case T.Dirt: this.tiles[i] = T.Empty; this.emit('dig', x, y); break;
      case T.False: this.reveal(x, y); break;
      case T.KeyG: h.keysG++; this.tiles[i] = T.Empty; this.emit('key', x, y, 0); break;
      case T.KeyS: h.keysS++; this.tiles[i] = T.Empty; this.emit('key', x, y, 1); break;
      case T.Heart: h.hp = Math.min(h.maxhp, h.hp + 1); this.tiles[i] = T.Empty; this.emit('heart', x, y); break;
      case T.Check: this.tiles[i] = T.CheckOn; this.snapReq = true; this.emit('checkpoint', x, y); break;
      case T.Ice: h.slide = d; break;
      case T.Water: if (this.tile(h.px, h.py) !== T.Water) this.emit('splash', x, y); break;
      case T.TeleA: case T.TeleA2: case T.TeleB: case T.TeleB2: {
        const other = t === T.TeleA ? T.TeleA2 : t === T.TeleA2 ? T.TeleA : t === T.TeleB ? T.TeleB2 : T.TeleB;
        const j = this.tiles.indexOf(other);
        if (j >= 0 && !this.occ[j]) {
          h.x = h.px = j % this.w; h.y = h.py = (j / this.w) | 0;
          this.emit('tele', h.x, h.y);
        }
        break;
      }
    }
  }

  private reveal(x: number, y: number) {
    const stack = [[x, y]];
    let n = 0;
    while (stack.length) {
      const [cx, cy] = stack.pop()!;
      if (this.tile(cx, cy) !== T.False) continue;
      this.tiles[cy * this.w + cx] = T.Empty; n++;
      for (const [dx, dy] of DIRS) stack.push([cx + dx, cy + dy]);
    }
    this.emit('secret', x, y, n);
  }

  private collect(o: Obj) {
    this.remove(o); this.gems++;
    this.emit('gem', o.x, o.y, this.gems);
  }

  private openChest(x: number, y: number, t: number) {
    const h = this.hero;
    this.tiles[y * this.w + x] = T.Empty; h.cd = 8;
    if (t === T.ChestRuby) { this.ruby = true; this.emit('chest', x, y, 0, 'ruby'); }
    else if (t === T.ChestHeart) { h.hp = Math.min(h.maxhp, h.hp + 2); this.emit('chest', x, y, 0, 'heart'); }
    else if (t === T.ChestLife) { this.lifeGot++; this.emit('chest', x, y, 0, 'life'); }
    else if (t === T.ChestPage) { this.page = true; this.emit('chest', x, y, 0, 'page'); }
    else if (t === T.ChestTool) {
      if (this.defTool) { this.toolGot = this.defTool; this.tools[this.defTool] = true; }
      this.emit('chest', x, y, 0, this.defTool ?? 'heart');
    }
  }

  private doAct() {
    const h = this.hero, [dx, dy] = DIRS[h.dir];
    const x = h.x + dx, y = h.y + dy, t = this.tile(x, y), o = this.at(x, y);
    h.actT = this.tick; h.actCd = 6; h.cd = 3; h.idle++;
    if (t === T.Lever) { this.lever = !this.lever; this.emit('lever', x, y, this.lever ? 1 : 0); return; }
    if (this.tools.hammer) {
      this.emit('swing', x, y);
      if (o && isEnemy(o.k)) {
        if (this.tools.frost) { o.n = o.k; o.k = K.Frozen; o.fall = false; o.cd = 2; o.slide = 0; this.emit('freeze', x, y); }
        else {
          o.hp--; o.stun = 30; this.emit('bonk', x, y);
          if (o.hp <= 0) { this.remove(o); this.bonus++; this.emit('kill', x, y); }
        }
        return;
      }
      if (o && o.k === K.Frozen) { this.remove(o); this.bonus++; this.emit('shatter', x, y); return; }
      if (o && o.k === K.Bomb) { if (!o.fuse) { o.fuse = 30; this.emit('fuse', x, y); } return; }
      if (o && (o.k === K.Boss || o.k === K.Turret || o.k === K.Boulder)) { this.emit('clang', x, y); return; }
      if (t === T.Cracked) { this.breakWall(x, y); return; }
    } else this.emit('reach', x, y);
    if (this.tools.hook && !o && !this.heroBlocked(t)) {
      for (let i = 1; i <= 6; i++) {
        const cx = h.x + dx * i, cy = h.y + dy * i, ct = this.tile(cx, cy), co = this.at(cx, cy);
        if (ct === T.KeyG || ct === T.KeyS || ct === T.Heart) {
          this.emit('hook', cx, cy, i); h.px = h.x; h.py = h.y;
          const keep = { x: h.x, y: h.y };
          this.enter(cx, cy, ct, h.dir); h.x = keep.x; h.y = keep.y;
          return;
        }
        if (co) {
          this.emit('hook', cx, cy, i);
          if (co.k === K.Gem) { this.collect(co); return; }
          if (co.k === K.Turret || co.k === K.Boss || i === 1) return;
          this.moveObj(co, h.x + dx, h.y + dy, 3); co.cd = 4; co.fall = false; co.slide = 0;
          if (isEnemy(co.k)) co.stun = 25;
          return;
        }
        if (!this.objTerrainOk(ct) || ct === T.Lava) { this.emit('hook', cx - dx, cy - dy, i - 1); return; }
      }
      this.emit('hook', h.x + dx * 6, h.y + dy * 6, 6);
    }
  }

  private breakWall(x: number, y: number) {
    this.tiles[y * this.w + x] = T.Empty;
    this.emit('break', x, y);
    for (const [dx, dy] of DIRS) if (this.tile(x + dx, y + dy) === T.Cracked) this.crumble.push({ x: x + dx, y: y + dy, t: this.tick + 3 });
  }

  private explode(o: Obj) {
    this.remove(o);
    this.emit('boom', o.x, o.y);
    let bossHit = false;
    for (let y = o.y - 1; y <= o.y + 1; y++) for (let x = o.x - 1; x <= o.x + 1; x++) {
      const t = this.tile(x, y);
      if (t === T.Cracked || t === T.Dirt) this.tiles[y * this.w + x] = T.Empty;
      const q = this.at(x, y);
      if (q) {
        if (q.k === K.Bomb) q.fuse = q.fuse ? Math.min(q.fuse, 3) : 3;
        else if (q.k === K.Boulder || q.k === K.Frozen) this.remove(q);
        else if (isEnemy(q.k)) { this.remove(q); this.bonus++; this.emit('kill', x, y); }
        else if (q.k === K.Boss) bossHit = true;
      }
      if (this.hero.x === x && this.hero.y === y) this.hit(2, 'boom');
    }
    if (bossHit) this.bossHit();
  }

  private bossHit() {
    const b = this.boss;
    if (!b || b.inv > 0) return;
    b.hp--; b.inv = 30; b.stun = 20;
    this.emit('bosshit', b.x, b.y, b.hp);
    if (b.hp <= 0) {
      this.remove(b); this.shots.length = 0; this.warns.length = 0;
      for (const o of this.objs.slice()) if (isEnemy(o.k) || o.k === K.Turret) this.remove(o);
      this.emit('bossdead', b.x, b.y);
    }
  }

  private looseStep() {
    const g = this.gdir, h = this.hero;
    const list = this.objs.filter(o => isLoose(o.k)).sort((a, b) => g * (b.y - a.y) || a.x - b.x);
    let held = false;
    for (const o of list) {
      if (this.occ[o.y * this.w + o.x] !== o) continue; // removed this tick
      if (o.fuse > 0 && --o.fuse === 0) { this.explode(o); continue; }
      if (o.cd > 0) { o.cd--; if (o.cd > 0) continue; }
      const bx = o.x, by = o.y + g;
      if (h.x === bx && h.y === by) {
        if (o.k === K.Gem) { this.collect(o); continue; }
        if (o.fall) {
          o.fall = false;
          if (o.k === K.Bomb) { this.explode(o); continue; }
          this.hit(2, 'crush'); h.hold = 0; held = true;
        } else {
          held = true;
          if (h.hold === 0) this.emit('hold', h.x, h.y);
          if (++h.hold >= HOLD_T) { h.hold = 0; this.hit(2, 'crush', true); }
        }
        continue;
      }
      const bt = this.tile(bx, by), below = this.at(bx, by);
      let rest = true;
      if (this.objTerrainOk(bt)) {
        if (!below) {
          if (bt === T.Lava) {
            if (o.k !== K.Gem) { this.remove(o); this.tiles[by * this.w + bx] = T.Empty; this.emit('quench', bx, by); continue; }
          } else {
            this.moveObj(o, bx, by, FALL_T); o.fall = true; o.n++; o.slide = 0;
            o.cd = bt === T.Water ? 6 : FALL_T; if (bt === T.Water) o.md = 6;
            rest = false;
          }
        } else if (o.fall && isHeavy(o.k) && isEnemy(below.k)) {
          this.remove(below); this.bonus++; this.emit('squash', bx, by);
          this.moveObj(o, bx, by, FALL_T); o.cd = FALL_T; rest = false;
        } else if (isHeavy(o.k) && below.k === K.Boss) {
          this.emit('thud', o.x, o.y);
          if (o.k === K.Bomb) this.explode(o); else { this.remove(o); this.bossHit(); }
          continue;
        }
      }
      if (!rest) continue;
      if (o.fall) {
        o.fall = false; this.emit(o.k === K.Gem ? 'clink' : 'thud', o.x, o.y);
        if (o.k === K.Bomb && o.n > 0) { this.explode(o); continue; }
      }
      o.n = 0;
      // sliding along ice after a push
      if (o.slide && this.tile(o.x, o.y) === T.Ice) {
        const nx = o.x + o.slide, q = this.at(nx, o.y);
        if (q && q.k === K.Boss) { this.remove(o); this.emit('shatter', o.x, o.y); this.bossHit(); continue; }
        if (this.free(nx, o.y) && this.tile(nx, o.y) !== T.Lava) { this.moveObj(o, nx, o.y, 3); o.cd = 3; continue; }
      }
      o.slide = 0;
      // roll off round supports
      if (below && isRound(below.k) && isRound(o.k) && !below.fall) {
        for (const dx of [-1, 1]) {
          if (this.free(o.x + dx, o.y) && this.free(o.x + dx, o.y + g) && this.tile(o.x + dx, o.y) !== T.Lava) {
            this.moveObj(o, o.x + dx, o.y, FALL_T); o.cd = FALL_T; o.fall = true; o.dir = dx;
            this.emit('roll', o.x, o.y);
            break;
          }
        }
      }
    }
    if (!held) h.hold = 0;
  }

  private hazardStep() {
    const h = this.hero, t = this.tile(h.x, h.y);
    if ((t === T.Spike || t === T.SpikeB) && this.spikeOn(t)) this.hit(1, 'spike');
    if (t === T.Lava) this.hit(1, 'lava');
    if (t === T.Water && !this.tools.charm && !this.relaxed) {
      if (--h.breath <= 0) { h.breath = 0; if (this.tick % 20 === 0) this.hit(1, 'drown', true); }
    } else if (h.breath < BREATH_MAX) h.breath = Math.min(BREATH_MAX, h.breath + 5);
    if (this.emitters.length) {
      const ph = this.emitPhase();
      if (ph === 2) {
        if (this.tick % EMIT_PERIOD === EMIT_PERIOD - EMIT_ON) this.emit('flame');
        for (const i of this.flameCells()) {
          if (h.y * this.w + h.x === i) this.hit(1, 'flame');
          const o = this.occ[i];
          if (o && o.k === K.Bomb && !o.fuse) { o.fuse = 6; this.emit('fuse', o.x, o.y); }
        }
      }
    }
    for (let i = this.crumble.length - 1; i >= 0; i--) {
      const c = this.crumble[i];
      if (c.t <= this.tick) { this.crumble.splice(i, 1); if (this.tile(c.x, c.y) === T.Cracked) this.breakWall(c.x, c.y); }
    }
  }

  private enemyStep() {
    const h = this.hero;
    for (const o of this.objs.slice()) {
      if (!isEnemy(o.k) && o.k !== K.Turret) continue;
      if (this.occ[o.y * this.w + o.x] !== o) continue;
      if (o.stun > 0) { o.stun--; continue; }
      if (o.cd > 0) { o.cd--; if (o.k !== K.Turret || o.cd > 0) continue; }
      const go = (d: number): boolean => {
        const x = o.x + DIRS[d][0], y = o.y + DIRS[d][1];
        if (h.x === x && h.y === y) { o.dir = d; this.hit(1, 'bite'); this.emit('bite', o.x, o.y); return true; }
        if (!this.enemyOk(o, x, y)) return false;
        this.moveObj(o, x, y, o.cd); o.dir = d; return true;
      };
      if (o.k === K.Patrol) {
        o.cd = 8;
        if (!go(o.dir)) o.dir = (o.dir + 2) % 4;
      } else if (o.k === K.Crawler) {
        o.cd = 6;
        for (const d of [(o.dir + 3) % 4, o.dir, (o.dir + 1) % 4, (o.dir + 2) % 4]) if (go(d)) break;
      } else if (o.k === K.Hunter) {
        o.cd = 7;
        const dist = Math.abs(h.x - o.x) + Math.abs(h.y - o.y);
        if (o.st === 0 && dist <= 6) { o.st = 1; o.n = 12; this.emit('alert', o.x, o.y); }
        if (o.st === 1) {
          const ds = [0, 1, 2, 3].sort((a, b) =>
            (Math.abs(o.x + DIRS[a][0] - h.x) + Math.abs(o.y + DIRS[a][1] - h.y)) -
            (Math.abs(o.x + DIRS[b][0] - h.x) + Math.abs(o.y + DIRS[b][1] - h.y)));
          for (const d of ds.slice(0, 2)) if (go(d)) break;
          if (--o.n <= 0) { o.st = 0; o.stun = 40; }
        } else if (!go(o.dir)) o.dir = (o.dir + 2) % 4;
      } else if (o.k === K.Turret) {
        if (o.st === 1) {
          if (--o.n <= 0) {
            o.st = 0; o.cd = 44;
            const [dx, dy] = DIRS[o.dir];
            this.shots.push({ x: o.x, y: o.y, px: o.x, py: o.y, dx, dy, mt: this.tick, life: 30 });
            this.emit('shoot', o.x, o.y);
          }
          continue;
        }
        const d = this.lineTo(o.x, o.y, 9);
        if (d >= 0) { o.st = 1; o.n = 10; o.dir = d; this.emit('charge', o.x, o.y); }
      }
    }
  }

  /** direction from (x,y) to the hero if on a clear row/column within range, else -1 */
  private lineTo(x: number, y: number, range: number): number {
    const h = this.hero;
    for (let d = 0; d < 4; d++) {
      const [dx, dy] = DIRS[d];
      let cx = x, cy = y;
      for (let i = 0; i < range; i++) {
        cx += dx; cy += dy;
        if (cx === h.x && cy === h.y) return d;
        const t = this.tile(cx, cy);
        if (this.heroBlocked(t) || t === T.Dirt || t === T.False || this.at(cx, cy)) break;
      }
    }
    return -1;
  }

  private bossStep() {
    const b = this.boss;
    if (!b) return;
    const h = this.hero, kind = this.bossKind, rage = this.bossMax - b.hp;
    if (b.inv > 0) b.inv--;
    for (let i = this.warns.length - 1; i >= 0; i--) {
      const w = this.warns[i];
      if (w.t > this.tick) continue;
      this.warns.splice(i, 1);
      this.emit('strike', w.x, w.y, w.kind);
      if (w.kind === 0 ? h.x === w.x : (h.x === w.x || h.y === w.y) && Math.abs(h.x - w.x) + Math.abs(h.y - w.y) <= 7) this.hit(1, 'strike');
    }
    if (b.stun > 0) { b.stun--; return; }
    b.n++;
    const colStrike = (x: number) => { this.warns.push({ x, y: 0, t: this.tick + 24, kind: 0 }); this.emit('warn', x, 0); };
    const radial = () => {
      for (const [dx, dy] of DIRS) this.shots.push({ x: b.x, y: b.y, px: b.x, py: b.y, dx, dy, mt: this.tick, life: 30 });
      this.emit('shoot', b.x, b.y);
    };
    const walk = (d: number): boolean => {
      const x = b.x + DIRS[d][0], y = b.y + DIRS[d][1];
      if (h.x === x && h.y === y) { this.hit(1, 'bite'); return true; }
      const t = this.tile(x, y);
      if (this.at(x, y) || !(t === T.Empty || t === T.Water || t === T.Dirt || t === T.Ice || (t >= T.PlateA && t <= T.PlateC))) return false;
      if (t === T.Dirt) { this.tiles[y * this.w + x] = T.Empty; this.emit('dig', x, y); }
      this.moveObj(b, x, y, 6); b.dir = d; return true;
    };
    if (kind === 1) { // Root Warden: column lashes
      if (b.n % Math.max(36, 70 - rage * 12) === 0) { colStrike(h.x); if (rage >= 2) colStrike(h.x + (this.rnd(2) ? 2 : -2)); }
    } else if (kind === 2) { // Tide Eel: sweeps the floor, spits ink
      if (b.n % 6 === 0 && !walk(b.dir)) b.dir = (b.dir + 2) % 4;
      if (b.n % Math.max(34, 60 - rage * 8) === 0) radial();
    } else if (kind === 3) { // Forge Colossus: relentless walker, cross blast
      if (b.n % Math.max(7, 11 - rage) === 0) {
        const ds = [0, 1, 2, 3].sort((p, q) =>
          (Math.abs(b.x + DIRS[p][0] - h.x) + Math.abs(b.y + DIRS[p][1] - h.y)) -
          (Math.abs(b.x + DIRS[q][0] - h.x) + Math.abs(b.y + DIRS[q][1] - h.y)));
        for (const d of ds.slice(0, 2)) if (walk(d)) break;
      }
      if (b.n % 90 === 0) { this.warns.push({ x: b.x, y: b.y, t: this.tick + 22, kind: 1 }); this.emit('warn', b.x, b.y, 1); b.stun = 22; }
    } else if (kind === 4) { // Glacier Matriarch: icicles and frost imps
      if (b.n % Math.max(40, 64 - rage * 10) === 0) { colStrike(h.x); colStrike(1 + this.rnd(this.w - 2)); colStrike(1 + this.rnd(this.w - 2)); }
      if (b.n % 140 === 20 && this.objs.filter(o => o.k === K.Hunter).length < 2) {
        for (const d of [1, 3, 2, 0]) {
          const x = b.x + DIRS[d][0], y = b.y + DIRS[d][1];
          if (this.tile(x, y) !== T.Wall && !this.heroBlocked(this.tile(x, y)) && !this.at(x, y) && !(h.x === x && h.y === y)) {
            const o = this.spawn(K.Hunter, x, y); o.hp = 2; o.cd = 12; this.emit('summon', x, y); break;
          }
        }
      }
    } else if (kind === 5) { // The Hollow Engine: everything at once
      if (b.n % Math.max(36, 56 - rage * 5) === 0) radial();
      if (b.n % Math.max(50, 84 - rage * 8) === 30) { colStrike(h.x); if (rage >= 2) colStrike(h.x + (this.rnd(2) ? 1 : -1)); }
    }
  }

  private shotStep() {
    if (!this.shots.length || this.tick % 2) return;
    const h = this.hero;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.px = s.x; s.py = s.y; s.x += s.dx; s.y += s.dy; s.mt = this.tick;
      const t = this.tile(s.x, s.y), o = this.at(s.x, s.y);
      if (s.x === h.x && s.y === h.y) { this.hit(1, 'shot'); this.shots.splice(i, 1); continue; }
      if (--s.life <= 0 || this.heroBlocked(t) || t === T.Dirt || t === T.False || (o && o.k !== K.Boss && o.k !== K.Turret && !isEnemy(o.k))) this.shots.splice(i, 1);
    }
  }

  private triggerStep() {
    const h = this.hero, hi = h.y * this.w + h.x;
    for (let p = 0; p < 3; p++) {
      let down = false;
      for (const i of this.plateCells[p]) if (this.occ[i] || hi === i) { down = true; break; }
      if (down !== this.plates[p]) { this.plates[p] = down; this.emit(down ? 'plate' : 'unplate', 0, 0, p); }
    }
  }
}
