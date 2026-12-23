// Phaser scene that draws a running Sim and feeds it input. All rules live in sim.ts.
import * as Phaser from 'phaser';
import { Sim, T, K, DIRS, HOLD_T, type LevelDef, type Tools, type Ev, type Obj } from '../sim/sim';
import { PALS, type Art } from './art';
import { sfx } from './audio';

const TS = 16;
type Img = Phaser.GameObjects.Image;
interface Part { img: Img; vx: number; vy: number; g: number; life: number; max: number; spin: number }

export interface StageHost {
  dir(): number;                 // currently held direction or -1
  takeAct(): boolean; takeAlt(): boolean;
  onTick(sim: Sim): void;        // HUD refresh
  onEvent(ev: Ev, sim: Sim): void;
  onDeath(): void;               // hero died (after the death animation)
  onFinish(sim: Sim, secret: boolean): void;
}

export class StageScene extends Phaser.Scene {
  art!: Art;
  host!: StageHost;
  sim: Sim | null = null;
  def: LevelDef | null = null;
  snapshot: Sim | null = null;
  startTools!: Tools; startHp = 4;
  world = 1;
  paused = true;
  restarts = 0;
  private acc = 0;
  private phase: 'idle' | 'play' | 'dying' | 'done' = 'idle';
  private phaseT = 0;
  private cells: (Img | null)[] = [];
  private over: (Img | null)[] = [];
  private shown = new Uint8Array(0);
  private dyn: number[] = [];
  private sprites = new Map<number, Img>();
  private rolls = new Map<number, { a: number; from: number; mt: number }>();
  private hero!: Img; private tool!: Img; private hookHead!: Img;
  private gfx!: Phaser.GameObjects.Graphics;
  private bg!: Phaser.GameObjects.TileSprite;
  private pool: Img[] = []; private poolUsed = 0;
  private parts: Part[] = [];
  private hook: { x: number; y: number; t: number } | null = null;
  private camX = 0; private camY = 0; private zoom = 3;
  private actLatch = 0; private altLatch = 0;
  private strikeFx: { x: number; y: number; kind: number; t: number }[] = [];
  private frameN = 0;

  constructor() { super('stage'); }

  create() {
    const tex = this.textures.addCanvas('atlas', this.art.canvas)!;
    for (const [name, f] of Object.entries(this.art.frames)) tex.add(name, 0, f.x, f.y, f.w, f.h);
    this.art.bg.forEach((cv, i) => this.textures.addCanvas('bg' + (i + 1), cv));
    this.bg = this.add.tileSprite(0, 0, 64, 64, 'bg1').setOrigin(0).setDepth(0);
    this.hero = this.add.image(0, 0, 'atlas', 'hero_d0').setDepth(6).setVisible(false);
    this.tool = this.add.image(0, 0, 'atlas', 'hammer').setDepth(7).setVisible(false).setOrigin(0.5, 0.9);
    this.hookHead = this.add.image(0, 0, 'atlas', 'hookhead').setDepth(7).setVisible(false);
    this.gfx = this.add.graphics().setDepth(8);
    this.scale.on('resize', () => this.fit());
    this.fit();
  }

  private fit() {
    const w = this.scale.width, h = this.scale.height;
    this.zoom = Math.max(2, Math.min(6, Math.round(Math.min(h / (TS * 11), w / (TS * 13)))));
    this.cameras.main.setZoom(this.zoom);
  }

  // ---------- stage control ----------
  begin(def: LevelDef, tools: Tools, maxhp: number) {
    this.def = def; this.startTools = { ...tools }; this.startHp = maxhp;
    this.world = Math.max(1, Math.min(5, parseInt(def.id)));
    this.restarts = 0; this.snapshot = null;
    this.setSim(Sim.load(def, tools, maxhp));
  }
  /** back to the checkpoint (or the stage start) with full health */
  respawn() {
    if (!this.def || !this.sim) return;
    this.restarts++;
    let s: Sim;
    if (this.snapshot) { s = this.snapshot.clone(); s.hero.hp = s.hero.maxhp; s.hero.inv = 40; s.hero.breath = 200; s.status = 'play'; }
    else { const t = { ...this.startTools, ...this.sim.tools }; s = Sim.load(this.def, t, this.startHp); }
    this.setSim(s);
  }
  restart() {
    if (!this.def || !this.sim) return;
    this.restarts++; this.snapshot = null;
    this.setSim(Sim.load(this.def, { ...this.startTools, ...this.sim.tools }, this.startHp));
  }
  private setSim(s: Sim) {
    this.sim = s; s.ev = [];
    this.phase = 'play'; this.acc = 0; this.hook = null; this.strikeFx = [];
    this.rebuild();
    const h = s.hero;
    this.camX = h.x * TS + 8; this.camY = h.y * TS + 8;
    this.host.onTick(s);
  }
  stop() {
    this.phase = 'idle'; this.sim = null; this.paused = true;
    this.clear(); this.hero.setVisible(false); this.tool.setVisible(false); this.hookHead.setVisible(false); this.gfx.clear();
  }
  get onCheckpoint(): boolean { const s = this.sim; return !!s && s.tile(s.hero.x, s.hero.y) === T.CheckOn; }

  private clear() {
    for (const a of [this.cells, this.over]) for (const i of a) i?.destroy();
    this.cells = []; this.over = [];
    for (const s of this.sprites.values()) s.destroy();
    this.sprites.clear(); this.rolls.clear();
    for (const p of this.parts) p.img.destroy();
    this.parts = [];
    for (const p of this.pool) p.setVisible(false);
  }
  private rebuild() {
    const s = this.sim!;
    this.clear();
    this.cells = new Array(s.w * s.h).fill(null); this.over = new Array(s.w * s.h).fill(null);
    this.shown = s.tiles.slice(); this.dyn = [];
    this.bg.setTexture('bg' + this.world).setPosition(-40 * TS, -40 * TS).setSize((s.w + 80) * TS, (s.h + 80) * TS);
    for (let i = 0; i < s.tiles.length; i++) this.drawCell(i);
    this.hero.setVisible(true).setAlpha(1).setScale(1).setAngle(0);
  }

  // ---------- tiles ----------
  private wallish(x: number, y: number): boolean {
    const t = this.sim!.tile(x, y);
    return t === T.Wall || t === T.Cracked || t === T.False;
  }
  private frameOf(i: number): { f: string; angle?: number; tint?: number; dyn?: boolean } | null {
    const s = this.sim!, t = s.tiles[i], x = i % s.w, y = (i / s.w) | 0, n = this.world, v = (x * 7 + y * 13) % 2;
    switch (t) {
      case T.Wall: case T.False: {
        const m = (this.wallish(x, y - 1) ? 0 : 1) | (this.wallish(x + 1, y) ? 0 : 2) | (this.wallish(x, y + 1) ? 0 : 4) | (this.wallish(x - 1, y) ? 0 : 8);
        return { f: `w${n}_wall${m}_${v}`, tint: t === T.False ? 0xe2e2e2 : undefined };
      }
      case T.Cracked: return { f: `w${n}_crack` };
      case T.Dirt: return { f: `w${n}_dirt${v}` };
      case T.Lava: return { f: `lava${((s.tick >> 3) + x) % 3}`, dyn: true };
      case T.Ice: return { f: 'ice' };
      case T.Spike: case T.SpikeB: return { f: `spike${s.spikeOn(t) ? 1 : 0}`, dyn: true };
      case T.EmitU: case T.EmitR: case T.EmitD: case T.EmitL: return { f: 'emit', angle: (t - T.EmitU) * 90 };
      case T.Check: return { f: 'check0' };
      case T.CheckOn: return { f: 'check1' };
      case T.Exit: return { f: `exit${s.exitOpen ? 1 : 0}`, dyn: true };
      case T.Secret: return { f: 'secret' };
      case T.DoorG: return { f: 'door0' };
      case T.DoorS: return { f: 'door1' };
      case T.KeyG: return { f: 'key0' };
      case T.KeyS: return { f: 'key1' };
      case T.Heart: return { f: 'heart' };
      case T.PlateA: case T.PlateB: case T.PlateC: return { f: `plate${t - T.PlateA}_${s.plates[t - T.PlateA] ? 1 : 0}`, dyn: true };
      case T.GateA: case T.GateB: case T.GateC: return { f: `gate${t - T.GateA}_${s.gateOpen(t) ? 1 : 0}`, dyn: true };
      case T.Lever: return { f: `lever${s.lever ? 1 : 0}`, dyn: true };
      case T.LGate: case T.LGateN: return { f: `lgate${s.gateOpen(t) ? 1 : 0}`, dyn: true };
      case T.TeleA: case T.TeleA2: return { f: 'tele0' };
      case T.TeleB: case T.TeleB2: return { f: 'tele1' };
      case T.ChestRuby: return { f: 'chest_ruby' };
      case T.ChestHeart: return { f: 'chest_heart' };
      case T.ChestLife: return { f: 'chest_life' };
      case T.ChestTool: return { f: 'chest_tool' };
      case T.ChestPage: return { f: 'chest_page' };
    }
    return null;
  }
  private drawCell(i: number) {
    const s = this.sim!, x = i % s.w, y = (i / s.w) | 0, t = s.tiles[i];
    this.cells[i]?.destroy(); this.cells[i] = null;
    this.over[i]?.destroy(); this.over[i] = null;
    const di = this.dyn.indexOf(i); if (di >= 0) this.dyn.splice(di, 1);
    if (t === T.Water) {
      const top = s.tile(x, y - 1) !== T.Water;
      this.over[i] = this.add.image(x * TS + 8, y * TS + 8, 'atlas', top ? 'watertop0' : 'water0').setDepth(7).setAlpha(0.42).setData('top', top);
      this.dyn.push(i);
      return;
    }
    const fr = this.frameOf(i);
    if (!fr) return;
    const img = this.add.image(x * TS + 8, y * TS + 8, 'atlas', fr.f).setDepth(t === T.Wall || t === T.False || t === T.Cracked || t === T.Dirt ? 1 : 2);
    if (fr.angle) img.setAngle(fr.angle);
    if (fr.tint !== undefined) img.setTint(fr.tint);
    this.cells[i] = img;
    if (fr.dyn) this.dyn.push(i);
  }
  private syncTiles() {
    const s = this.sim!, w = s.w;
    for (let i = 0; i < s.tiles.length; i++) {
      if (s.tiles[i] === this.shown[i]) continue;
      const was = this.shown[i];
      this.shown[i] = s.tiles[i];
      this.drawCell(i);
      if (was === T.Cracked || was === T.False || was === T.Wall) for (const n of [i - w, i + 1, i + w, i - 1]) if (n >= 0 && n < s.tiles.length && (s.tiles[n] === T.Wall || s.tiles[n] === T.False)) this.drawCell(n);
    }
    const wf = (s.tick >> 3) & 1;
    for (const i of this.dyn) {
      const o = this.over[i];
      if (o) { const f = (o.getData('top') ? 'watertop' : 'water') + wf; if (o.frame.name !== f) o.setFrame(f); continue; }
      const img = this.cells[i], fr = this.frameOf(i);
      if (img && fr && img.frame.name !== fr.f) img.setFrame(fr.f);
    }
  }

  // ---------- particles ----------
  private burst(x: number, y: number, color: number, n: number, speed = 1.2, frame = 'dot', grav = 0.08, life = 26) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random());
      const img = this.add.image(x, y, 'atlas', frame).setDepth(9).setTint(color).setScale((frame === 'dot' ? 0.5 : 0.28) + Math.random() * (frame === 'dot' ? 0.5 : 0.3));
      this.parts.push({ img, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.5, g: grav, life: life * (0.6 + Math.random() * 0.6), max: life, spin: (Math.random() - 0.5) * 12 });
    }
  }
  private ambient() {
    const cam = this.cameras.main, s = this.sim!;
    if (this.parts.length > 140 || Math.random() > 0.12) return;
    const vw = cam.width / this.zoom, vh = cam.height / this.zoom;
    const x = this.camX - vw / 2 + Math.random() * vw, y = this.camY - vh / 2 + Math.random() * vh;
    if (s.tile(Math.floor(x / TS), Math.floor(y / TS)) === T.Wall) return;
    const cfg = [
      { c: 0x9be06a, f: 'leaf', vx: 0.25, vy: 0.25, g: 0.002 }, { c: 0xbfefff, f: 'dot', vx: 0, vy: -0.3, g: -0.002 },
      { c: 0xff9a3a, f: 'dot', vx: 0.1, vy: -0.45, g: -0.004 }, { c: 0xffffff, f: 'dot', vx: -0.2, vy: 0.35, g: 0 },
      { c: 0xd8b4ff, f: 'spark', vx: 0, vy: -0.05, g: 0 },
    ][this.world - 1];
    const img = this.add.image(x, y, 'atlas', cfg.f).setDepth(9).setTint(cfg.c).setScale(0.35 + Math.random() * 0.3).setAlpha(0.7);
    this.parts.push({ img, vx: cfg.vx * (0.5 + Math.random()), vy: cfg.vy * (0.5 + Math.random()), g: cfg.g, life: 90, max: 90, spin: cfg.f === 'leaf' ? 3 : 0 });
  }

  /** small screen shake: `px` is the maximum offset in screen pixels */
  private shake(px: number) {
    const cam = this.cameras.main;
    cam.shake(110, px / (Math.max(320, cam.width) * this.zoom));
  }

  // ---------- events ----------
  private onEv(e: Ev) {
    const s = this.sim!, x = (e.x ?? 0) * TS + 8, y = (e.y ?? 0) * TS + 8, P = PALS[this.world - 1];
    const hex = (c: string) => parseInt(c.slice(1), 16);
    const cam = this.cameras.main;
    switch (e.k) {
      case 'dig': sfx('dig'); this.burst(x, y, hex(P.dL), 6, 0.9, this.world === 1 ? 'leaf' : 'dot'); break;
      case 'gem': sfx('gem', e.n); this.burst(x, y, 0xe6b4ff, 8, 1.3, 'spark', 0.02); break;
      case 'thud': { const near = Math.abs((e.x ?? 0) - s.hero.x) + Math.abs((e.y ?? 0) - s.hero.y) <= 5; if (s.tick > 30 || near) sfx('thud'); this.burst(x, y + 6, hex(P.rock[2]), 5, 0.8); if (near && s.tick > 30) this.shake(0.6); break; }
      case 'hurt': sfx('hurt'); this.burst(x, y, 0xff5a4a, 12, 1.6); this.shake(1.5); cam.flash(90, 120, 20, 20); break;
      case 'dead': sfx('dead'); this.burst(x, y, 0xffd56a, 24, 2.2, 'spark'); break;
      case 'break': sfx('break'); this.burst(x, y, hex(P.wL), 14, 1.8); this.shake(1); break;
      case 'boom': sfx('boom'); this.burst(x, y, 0xffb53a, 30, 3, 'dot', 0.03); this.burst(x, y, 0x555555, 14, 1.5, 'dot', -0.02, 40); this.shake(2.5); cam.flash(80, 110, 90, 60); break;
      case 'kill': case 'squash': sfx('kill'); this.burst(x, y, hex(P.foe[1]), 14, 1.8); this.burst(x, y, 0xe6b4ff, 5, 1, 'spark'); break;
      case 'shatter': sfx('shatter'); this.burst(x, y, 0xbfefff, 16, 2); break;
      case 'freeze': sfx('freeze'); this.burst(x, y, 0xdff8ff, 10, 1.2, 'spark', 0); break;
      case 'chest': sfx('chest'); this.burst(x, y, 0xffe27a, 18, 1.8, 'spark', 0.02); break;
      case 'key': sfx('key'); this.burst(x, y, 0xffe27a, 8, 1.2, 'spark', 0); break;
      case 'heart': sfx('heart'); this.burst(x, y, 0xff7a8a, 8, 1.2); break;
      case 'checkpoint': sfx('checkpoint'); this.burst(x, y, 0x4ff0a0, 16, 1.6, 'spark', 0); break;
      case 'secret': sfx('secret'); this.burst(x, y, 0xd8b4ff, 20, 2, 'spark', 0); break;
      case 'quench': sfx('quench'); this.burst(x, y, 0xdddddd, 16, 1.2, 'dot', -0.03, 44); break;
      case 'splash': sfx('splash'); this.burst(x, y - 6, 0xbfefff, 10, 1.4); break;
      case 'tele': sfx('tele'); this.burst(x, y, 0xff8ae0, 16, 1.6, 'spark', 0); this.camX = x; this.camY = y; break;
      case 'pulse': sfx('pulse'); cam.flash(120, 80, 40, 110); this.burst(x, y, 0xff8ae0, 20, 2.4, 'spark', 0); break;
      case 'hook': sfx('hook'); this.hook = { x: e.x!, y: e.y!, t: s.tick }; break;
      case 'bosshit': sfx('bosshit'); this.burst(x, y, 0xffffff, 26, 2.6, 'spark'); this.shake(2); break;
      case 'bossdead': sfx('bossdead'); for (let i = 0; i < 5; i++) this.burst(x + (Math.random() - 0.5) * 24, y + (Math.random() - 0.5) * 24, [0xffe27a, 0xff7a2e, 0xffffff][i % 3], 20, 3, 'spark'); this.shake(2.5); break;
      case 'strike': sfx('strike'); this.strikeFx.push({ x: e.x!, y: e.y!, kind: e.n ?? 0, t: s.tick }); this.shake(1.2); break;
      case 'won': sfx('won'); break;
      case 'door': sfx('door'); this.burst(x, y, 0xffe27a, 10, 1.4); break;
      case 'push': sfx('push'); this.burst(x, y + 7, hex(P.rock[2]), 3, 0.6); break;
      case 'swing': case 'reach': sfx('swing'); break;
      default: sfx(e.k);
    }
    this.host.onEvent(e, s);
  }

  // ---------- frame loop ----------
  update(_t: number, dt: number) {
    const s = this.sim;
    if (!s || this.phase === 'idle') return;
    this.frameN++;
    if (!this.paused) {
      this.acc += Math.min(dt, 250);
      while (this.acc >= 50) { this.acc -= 50; this.tickOnce(); if (!this.sim) return; }
    }
    this.draw(this.paused ? 0 : this.acc / 50);
  }

  private tickOnce() {
    const s = this.sim!;
    if (this.phase === 'play') {
      if (this.host.takeAct()) this.actLatch = 5;
      if (this.host.takeAlt()) this.altLatch = 5;
      const before = s.hero.actT, pc = s.hero.pulseCd;
      s.step({ dir: this.host.dir(), act: this.actLatch > 0, alt: this.altLatch > 0 });
      if (this.actLatch > 0 && (s.hero.actT !== before || --this.actLatch <= 0)) this.actLatch = 0;
      if (this.altLatch > 0 && (s.hero.pulseCd > pc || --this.altLatch <= 0)) this.altLatch = 0;
      if (s.hero.mt === s.tick && s.tick % 2 === 0) sfx('step');
      for (const e of s.ev!) this.onEv(e);
      if (s.snapReq) { s.snapReq = false; this.snapshot = s.clone(); }
      this.syncTiles();
      this.host.onTick(s);
      if (s.status === 'dead') { this.phase = 'dying'; this.phaseT = 0; }
      else if (s.status !== 'play') { this.phase = 'done'; this.phaseT = 0; }
    } else if (this.phase === 'dying') {
      if (++this.phaseT === 22) { this.phase = 'idle'; this.host.onDeath(); }
    } else if (this.phase === 'done') {
      if (++this.phaseT === 16) { this.phase = 'idle'; this.host.onFinish(s, s.status === 'secret'); }
    }
  }

  private lerpPos(o: { x: number; y: number; px: number; py: number; mt: number; md: number }, rt: number): [number, number] {
    const f = Math.max(0, Math.min(1, (rt - o.mt) / Math.max(1, o.md)));
    return [(o.px + (o.x - o.px) * f) * TS + 8, (o.py + (o.y - o.py) * f) * TS + 8];
  }
  private pooled(frame: string): Img {
    let img = this.pool[this.poolUsed];
    if (!img) { img = this.add.image(0, 0, 'atlas', frame).setDepth(8); this.pool.push(img); }
    this.poolUsed++;
    return img.setFrame(frame).setVisible(true).setAlpha(1).setAngle(0).setScale(1);
  }

  private objFrame(o: Obj, s: Sim): string {
    const n = this.world, f = (s.tick >> 2) & 1;
    switch (o.k) {
      case K.Boulder: return `w${n}_boulder`;
      case K.Gem: { const ph = (s.tick + o.id * 37) % 90; return ph < 4 ? 'gem1' : ph > 44 && ph < 48 ? 'gem2' : 'gem0'; }
      case K.Bomb: return o.fuse ? `bomb${(s.tick >> 1) & 1}` : 'bomb0';
      case K.Frozen: return 'frozen';
      case K.Patrol: return o.water ? `w${n}_fish${f}` : `w${n}_patrol${f}`;
      case K.Crawler: return `w${n}_crawler${f}`;
      case K.Hunter: return `w${n}_hunter${o.st === 1 ? f : 0}`;
      case K.Turret: return `w${n}_turret${o.st === 1 ? 1 : 0}`;
      case K.Boss: return `boss${s.bossKind}_${(s.tick >> 3) & 1}`;
    }
    return 'dot';
  }

  private draw(alpha: number) {
    const s = this.sim!, rt = s.tick + alpha, h = s.hero;
    // loose objects, enemies, boss
    const live = new Set<number>();
    for (const o of s.objs) {
      live.add(o.id);
      let sp = this.sprites.get(o.id);
      const fr = this.objFrame(o, s);
      if (!sp) { sp = this.add.image(0, 0, 'atlas', fr).setDepth(o.k === K.Boss ? 5.5 : 5); this.sprites.set(o.id, sp); }
      if (sp.frame.name !== fr) sp.setFrame(fr);
      let [x, y] = this.lerpPos(o, rt);
      if (o.k === K.Boulder || o.k === K.Bomb) {
        let r = this.rolls.get(o.id);
        if (!r) { r = { a: 0, from: 0, mt: -99 }; this.rolls.set(o.id, r); }
        if (o.mt !== r.mt) { r.mt = o.mt; r.from = r.a; if (o.x !== o.px) r.a += (o.x > o.px ? 90 : -90) * Math.abs(o.x - o.px); }
        const f = Math.max(0, Math.min(1, (rt - o.mt) / Math.max(1, o.md)));
        sp.setAngle(r.from + (r.a - r.from) * f);
        if (o.k === K.Bomb && o.fuse) sp.setScale(1 + Math.sin(rt * 1.4) * 0.08);
      } else if (o.k === K.Gem) y += Math.sin((rt + o.id * 9) / 9) * 0.6;
      else if (o.k === K.Patrol || o.k === K.Hunter || o.k === K.Crawler) {
        sp.setFlipX(o.dir === 3);
        if (o.stun > 0) { sp.setTint(0x8fdcff); x += Math.sin(rt * 2) * 0.6; } else sp.clearTint();
        if (o.k === K.Crawler) y += Math.sin((rt + o.id) / 3) * 0.8;
      } else if (o.k === K.Boss) {
        y += Math.sin(rt / 7) * 1.5;
        if (o.inv > 0 && (this.frameN & 2)) sp.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL); else sp.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        sp.setScale(1 + (o.inv > 0 ? 0.1 : 0));
      } else if (o.k === K.Turret && o.st === 1) x += Math.sin(rt * 3) * 0.5;
      sp.setPosition(x, y);
    }
    for (const [id, sp] of this.sprites) if (!live.has(id)) { sp.destroy(); this.sprites.delete(id); this.rolls.delete(id); }

    // hero
    let [hx, hy] = this.lerpPos(h, rt);
    const moving = rt - h.mt < h.md, step = Math.floor(rt / 3) % 4;
    let fr = h.dir === 0 ? 'hero_u' : h.dir === 2 ? 'hero_d' : 'hero_s';
    if (h.dir === 1 || h.dir === 3) fr = h.push > 0 ? 'hero_sp' : fr + (moving ? step % 2 : 0);
    else fr += moving ? [0, 1, 0, 2][step] : 0;
    if (this.hero.frame.name !== fr) this.hero.setFrame(fr);
    this.hero.setFlipX(h.dir === 3);
    if (this.phase === 'dying') { this.hero.setAngle(this.phaseT * 24).setScale(Math.max(0, 1 - this.phaseT / 22)); }
    else if (this.phase === 'done') { hy -= Math.abs(Math.sin(this.phaseT / 2.5)) * 6; }
    else {
      const sq = h.hold > 0 ? 0.82 + Math.sin(rt * 2) * 0.03 : 1;
      this.hero.setScale(h.hold > 0 ? 1.08 : 1, sq);
      if (h.hold > 0) { hx += Math.sin(rt * 3) * 0.6; hy += 1.5; }
      else if (moving) hy -= Math.abs(Math.sin(rt * 0.8)) * 1.2;
      else hy += Math.sin(rt / 12) * 0.4;
      this.hero.setAlpha(h.inv > 0 && (this.frameN & 4) ? 0.35 : 1);
    }
    this.hero.setPosition(hx, hy);

    // tool swing
    const since = rt - h.actT;
    if (since < 5 && s.tools.hammer && this.phase === 'play') {
      const base = [0, 90, 180, 270][h.dir], sw = -70 + (since / 5) * 140;
      this.tool.setVisible(true).setFrame(s.tools.frost ? 'frosthammer' : 'hammer').setPosition(hx + DIRS[h.dir][0] * 5, hy + DIRS[h.dir][1] * 5).setAngle(base + sw).setScale(0.8);
    } else this.tool.setVisible(false);

    // overlays
    const g = this.gfx; g.clear();
    this.poolUsed = 0;
    if (this.hook) {
      const age = rt - this.hook.t;
      if (age > 5) { this.hook = null; this.hookHead.setVisible(false); }
      else {
        const f = age < 2.5 ? age / 2.5 : 1 - (age - 2.5) / 2.5;
        const tx = hx + (this.hook.x * TS + 8 - hx) * f, ty = hy + (this.hook.y * TS + 8 - hy) * f;
        g.lineStyle(1, 0xd8dce0, 1).lineBetween(hx, hy, tx, ty);
        this.hookHead.setVisible(true).setPosition(tx, ty).setAngle([0, 90, 180, 270][h.dir]).setScale(0.7);
      }
    }
    if (h.hold > 0) {
      g.fillStyle(0x17121e, 1).fillRect(hx - 8, hy - 13, 16, 3);
      g.fillStyle(h.hold > HOLD_T * 0.6 ? 0xff4a3a : 0xffd56a, 1).fillRect(hx - 7, hy - 12, 14 * (1 - h.hold / HOLD_T), 1);
    }
    const ph = s.emitPhase();
    if (ph) for (const i of s.flameCells()) {
      const x = i % s.w, y = (i / s.w) | 0;
      const img = this.pooled(`flame${(this.frameN >> 2) & 1}`).setPosition(x * TS + 8, y * TS + 8);
      // orient along the jet: find the emitter direction from neighbours
      for (let d = 0; d < 4; d++) { let cx = x, cy = y, hit = false; for (let k = 0; k < 3; k++) { cx -= DIRS[d][0]; cy -= DIRS[d][1]; if (s.tile(cx, cy) === T.EmitU + d) { hit = true; break; } } if (hit) { img.setAngle(d * 90); break; } }
      img.setAlpha(ph === 2 ? 0.95 : 0.22 + Math.sin(rt) * 0.1).setScale(ph === 2 ? 1 : 0.6);
    }
    for (const sh of s.shots) {
      const f = Math.max(0, Math.min(1, (rt - sh.mt) / 2));
      this.pooled('shot').setPosition((sh.px + (sh.x - sh.px) * f) * TS + 8, (sh.py + (sh.y - sh.py) * f) * TS + 8).setScale(0.8 + Math.sin(rt) * 0.15);
    }
    for (const w of s.warns) {
      const a = 0.12 + 0.18 * Math.abs(Math.sin(rt * 0.8));
      g.fillStyle(0xff3a4a, a);
      if (w.kind === 0) g.fillRect(w.x * TS, 0, TS, s.h * TS);
      else { g.fillRect((w.x - 7) * TS, w.y * TS, 15 * TS, TS); g.fillRect(w.x * TS, (w.y - 7) * TS, TS, 15 * TS); }
    }
    for (let i = this.strikeFx.length - 1; i >= 0; i--) {
      const f = this.strikeFx[i], age = rt - f.t;
      if (age > 6) { this.strikeFx.splice(i, 1); continue; }
      g.fillStyle(this.world === 4 ? 0xdff8ff : 0xffe27a, 0.8 * (1 - age / 6));
      if (f.kind === 0) g.fillRect(f.x * TS + 2, 0, TS - 4, s.h * TS);
      else { g.fillRect((f.x - 7) * TS, f.y * TS + 3, 15 * TS, TS - 6); g.fillRect(f.x * TS + 3, (f.y - 7) * TS, TS - 6, 15 * TS); }
    }
    for (let i = this.poolUsed; i < this.pool.length; i++) this.pool[i].setVisible(false);

    // particles
    if (!this.paused) this.ambient();
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      if (!this.paused) { p.img.x += p.vx; p.img.y += p.vy; p.vy += p.g; p.img.angle += p.spin; p.life--; }
      p.img.setAlpha(Math.min(1, p.life / (p.max * 0.4)));
      if (p.life <= 0) { p.img.destroy(); this.parts.splice(i, 1); }
    }

    // camera
    const cam = this.cameras.main, vw = cam.width / this.zoom, vh = cam.height / this.zoom, lw = s.w * TS, lh = s.h * TS;
    const clamp = (v: number, half: number, size: number) => size <= half * 2 ? size / 2 : Math.max(half, Math.min(size - half, v));
    const tx = clamp(hx + DIRS[h.dir][0] * 12, vw / 2, lw), ty = clamp(hy + DIRS[h.dir][1] * 8, vh / 2, lh);
    this.camX += (tx - this.camX) * 0.12; this.camY += (ty - this.camY) * 0.12;
    cam.centerOn(Math.round(this.camX * this.zoom) / this.zoom, Math.round(this.camY * this.zoom) / this.zoom);
  }

  /** angle (radians, 0 = right) from the hero to the current objective, for the compass */
  compass(): number {
    const s = this.sim!; const h = s.hero;
    let tx = s.exitX, ty = s.exitY;
    if (s.gems + s.bonus < s.quota) {
      let best = 1e9;
      for (const o of s.objs) if (o.k === K.Gem) { const d = Math.abs(o.x - h.x) + Math.abs(o.y - h.y); if (d < best) { best = d; tx = o.x; ty = o.y; } }
    } else if (s.boss) { tx = s.boss.x; ty = s.boss.y; }
    return Math.atan2(ty - h.y, tx - h.x);
  }
}
