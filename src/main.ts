import * as Phaser from 'phaser';
import './style.css';
import { buildArt } from './game/art';
import { StageScene, type StageHost } from './game/stage';
import { UI, type Result } from './ui/ui';
import { initAudio, music, setAudio, sfx } from './game/audio';
import { save, loadSave, store, maxHp } from './game/save';
import { initCloud, submitScore } from './game/cloud';
import { findLevel, worldOf, mainStages, isSecret, WORLDS } from './data/worlds';
import { TOOL_NAMES, type Ev, type LevelDef, type Sim, type ToolName } from './sim/sim';

class App implements StageHost {
  art = buildArt();
  scene = new StageScene();
  ui = new UI(this, this.art);
  game: Phaser.Game;
  private held: number[] = [];
  private actQ = false; private altQ = false;
  private cur: LevelDef | null = null;
  private recallArmed = 0;
  private padPrev: boolean[] = [];

  constructor() {
    loadSave();
    setAudio(save.music, save.sfx);
    this.scene.art = this.art; this.scene.host = this;
    this.game = new Phaser.Game({
      type: Phaser.AUTO, parent: 'stage', backgroundColor: '#07080f', pixelArt: true, banner: false,
      scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
      input: { keyboard: false, gamepad: false }, audio: { noAudio: true },
      scene: [this.scene],
    });
    this.bindInput();
    this.ui.title();
    initCloud(() => { if (!this.cur) this.ui.title(); });
    if (import.meta.env.DEV) {
      (window as any).__app = this;
      // dev helper: __try(`#####\n#P E#\n#####`, 3, 'hammer,hook') plays an ad-hoc map
      (window as any).__try = (map: string, world = 1, tools = '', boss = 0) => {
        const def: LevelDef = { id: world + '-0', name: 'Test', quota: 0, map, boss: boss || undefined };
        const t = { ...save.tools }; for (const n of tools.split(',').filter(Boolean)) (t as any)[n] = true;
        this.cur = def; this.ui.close(); this.ui.hudShow(true); this.ui.hudStage(def.id, def.name);
        this.scene.begin(def, t, maxHp()); this.scene.paused = false;
      };
    }
  }

  // ---------- flow ----------
  play(id: string) {
    const def = findLevel(id);
    if (!def) { this.ui.toast('That stage does not exist yet.'); return; }
    initAudio();
    const w = worldOf(id), first = mainStages(w)[0]?.id === id;
    const begin = () => {
      this.cur = def; this.ui.close(); this.ui.hudShow(true); this.ui.hudStage(def.id, def.name);
      this.scene.begin(def, { ...save.tools }, maxHp());
      this.scene.paused = true;
      music(def.boss ? 'boss' : 'w' + w.id);
      this.ui.dialogue(def.intro ?? [], () => {
        this.scene.paused = false;
        const touch = matchMedia('(pointer: coarse)').matches;
        if (def.id === '1-1' && !save.cleared['1-1']) this.ui.toast(touch ? 'Use the pad to move. Walk into leaves to dig.' : 'Arrow keys or WASD to move. Walk into leaves to dig.', 5000);
        else this.ui.toast(`${def.id.replace('S', 'Secret ')} · ${def.name}`, 1800);
      });
    };
    const scenes: string[] = [];
    if (id === '1-1' && !save.seen.includes('intro')) scenes.push('intro');
    if (first && !save.seen.includes('w' + w.id)) scenes.push('w' + w.id);
    const run = () => {
      const c = scenes.shift();
      if (!c) { begin(); return; }
      music('title'); save.seen.push(c); store();
      this.ui.cutscene(c, run);
    };
    run();
  }
  inStage() { return !!this.cur; }
  onCheckpoint() { return this.scene.onCheckpoint; }
  compassAngle() { return this.scene.compass(); }
  resume() { this.ui.close(); this.scene.paused = false; }
  quitStage() { this.scene.stop(); this.cur = null; music('title'); this.ui.map(); }
  private spendLife(): boolean {
    save.lives--; store();
    if (save.lives > 0) return true;
    save.lives = 3; save.bank = 0; store();
    this.scene.stop(); this.cur = null; music('title');
    this.ui.gameOver(() => this.ui.map());
    return false;
  }
  recall() {
    if (!this.cur) return;
    const free = this.scene.onCheckpoint;
    this.ui.close();
    if (!free && !this.spendLife()) return;
    this.scene.respawn(); this.scene.paused = false;
    this.ui.toast(free ? 'Room reset.' : `Recalled to the last checkpoint · ${save.lives} lives left`);
  }
  restartStage() {
    if (!this.cur) return;
    this.ui.close();
    if (!this.spendLife()) return;
    this.scene.restart(); this.scene.paused = false;
    this.ui.toast(`Stage restarted · ${save.lives} lives left`);
  }
  private pause() {
    if (!this.cur || this.ui.busy || this.scene.paused) return;
    this.scene.paused = true; this.held = [];
    this.ui.pause();
  }

  // ---------- StageHost ----------
  dir() {
    const gp = navigator.getGamepads?.()[0];
    if (gp) {
      const [ax, ay] = gp.axes;
      if (gp.buttons[12]?.pressed || ay < -0.5) return 0;
      if (gp.buttons[15]?.pressed || ax > 0.5) return 1;
      if (gp.buttons[13]?.pressed || ay > 0.5) return 2;
      if (gp.buttons[14]?.pressed || ax < -0.5) return 3;
    }
    return this.held.length ? this.held[this.held.length - 1] : -1;
  }
  takeAct() { const a = this.actQ; this.actQ = false; return a; }
  takeAlt() { const a = this.altQ; this.altQ = false; return a; }
  onTick(sim: Sim) {
    this.ui.hud(sim);
    const gp = navigator.getGamepads?.()[0];
    if (gp) {
      const b = gp.buttons.map(x => x.pressed), hit = (i: number) => b[i] && !this.padPrev[i];
      if (hit(0)) this.actQ = true;
      if (hit(1) || hit(2)) this.altQ = true;
      if (hit(9)) this.pause();
      this.padPrev = b;
    }
  }
  onEvent(e: Ev, sim: Sim) {
    const t = (m: string) => this.ui.toast(m);
    switch (e.k) {
      case 'needgems': t(sim.boss ? 'The guardian still stands.' : `The exit needs ${e.n} more crystal${e.n === 1 ? '' : 's'}.`); break;
      case 'locked': t(`Locked. It needs a ${e.n ? 'silver' : 'gold'} key.`); break;
      case 'checkpoint': t('Checkpoint.'); break;
      case 'secret': t('A hidden passage!'); break;
      case 'hold': t('Too heavy! Get out from under it!'); break;
      case 'bossdead': t('The guardian falls. The way out is open.'); music('w' + this.scene.world); break;
      case 'hurt': if (e.s === 'drown') t('Out of breath!'); break;
      case 'key': t(e.n ? 'Silver key.' : 'Gold key.'); break;
      case 'blocked': t('This gate needs something heavy on its plate.'); break;
      case 'chest':
        if (e.s === 'ruby') t('A ruby!');
        else if (e.s === 'life') { save.lives++; store(); t('Spare rope: +1 life.'); }
        else if (e.s === 'heart') t('Field rations: +2 health.');
        else if (e.s === 'page') t('A page of Odile\'s journal.');
        else if (TOOL_NAMES.includes(e.s as ToolName)) {
          const tool = e.s as ToolName;
          save.tools[tool] = true; store();
          this.scene.paused = true; this.held = [];
          $alt().hidden = !save.tools.pulse;
          this.ui.toolGet(tool, () => { this.scene.paused = false; });
        }
        break;
    }
  }
  onDeath() {
    if (!this.spendLife()) return;
    this.scene.respawn();
    this.ui.toast(`${this.scene.snapshot ? 'Back at the checkpoint' : 'Back at the start'} · ${save.lives} ${save.lives === 1 ? 'life' : 'lives'} left`);
  }
  onFinish(sim: Sim, secret: boolean) {
    const def = this.cur!; this.cur = null;
    const prev = save.cleared[def.id], got = sim.gems + sim.bonus;
    const gain = Math.max(0, got - (prev?.gems ?? 0));
    const perfect = sim.gems >= sim.totalGems && (!sim.hasRuby || sim.ruby) && this.scene.restarts === 0 && sim.hits === 0;
    const newLife = perfect && !prev?.perfect;
    save.bank += gain;
    if (newLife) save.lives = Math.min(9, save.lives + 1);
    if (sim.ruby && !save.rubies.includes(def.id)) save.rubies.push(def.id);
    const page = sim.page && !save.pages.includes(def.id);
    if (page) save.pages.push(def.id);
    let found: string | null = null;
    if (secret && def.secretTo && !save.secrets.includes(def.secretTo)) { save.secrets.push(def.secretTo); found = def.secretTo; }
    for (const t of TOOL_NAMES) if (sim.tools[t]) save.tools[t] = true;
    save.cleared[def.id] = { gems: Math.max(got, prev?.gems ?? 0), ticks: Math.min(sim.tick, prev?.ticks ?? 1e9), perfect: perfect || !!prev?.perfect };
    store();
    submitScore(def.id, sim.tick, got, perfect).catch(() => {});
    this.scene.stop();
    const w = worldOf(def.id), main = mainStages(w), i = main.findIndex(l => l.id === def.id);
    let next: string | null = null;
    if (!isSecret(def.id)) next = main[i + 1]?.id ?? (WORLDS[w.id]?.levels[0]?.id ?? null);
    const r: Result = { id: def.id, gems: got, total: sim.totalGems, gain, ruby: sim.ruby, hasRuby: sim.hasRuby, page, ticks: sim.tick, perfect, newLife, secret: found, best: prev?.ticks ?? null };
    const show = () => this.ui.result(r, next, () => {
      const nw = next ? worldOf(next) : null;
      if (next && nw && nw.id !== w.id && save.rubies.length < nw.rubyGate) { this.ui.map(nw.id); this.ui.toast(`${nw.name} needs ${nw.rubyGate} rubies. You have ${save.rubies.length}.`, 4000); }
      else if (next) this.play(next);
    });
    const cs = def.boss ? (w.id === 5 ? 'ending' : 'b' + w.id) : '';
    music('title');
    if (cs && !save.seen.includes(cs)) { save.seen.push(cs); store(); this.ui.cutscene(cs, show); } else show();
  }

  // ---------- input ----------
  private press(d: number) { this.held = this.held.filter(x => x !== d); this.held.push(d); }
  private release(d: number) { this.held = this.held.filter(x => x !== d); }
  private bindInput() {
    const keys: Record<string, number> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
    document.addEventListener('keydown', e => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      initAudio();
      if (this.ui.busy) { if (this.ui.key(k) && k !== 'Tab') e.preventDefault(); return; }
      if (!this.cur) return;
      if (k in keys) { e.preventDefault(); if (!e.repeat) this.press(keys[k]); return; }
      if (k === ' ' || k === 'z' || k === 'Enter') { e.preventDefault(); if (!e.repeat) this.actQ = true; }
      else if (k === 'x' || k === 'Shift') { if (!e.repeat) this.altQ = true; }
      else if (k === 'Escape' || k === 'p') this.pause();
      else if (k === 'r' && !e.repeat) {
        if (this.scene.onCheckpoint || performance.now() - this.recallArmed < 1800) { this.recallArmed = 0; this.recall(); }
        else { this.recallArmed = performance.now(); this.ui.toast('Press R again to recall to the checkpoint (−1 life)'); sfx('ui'); }
      }
    });
    document.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k in keys) this.release(keys[k]); });
    document.querySelectorAll<HTMLElement>('#touch [data-d]').forEach(b => {
      const d = Number(b.dataset.d);
      b.addEventListener('pointerdown', e => { e.preventDefault(); initAudio(); b.setPointerCapture(e.pointerId); b.classList.add('pressed'); this.press(d); });
      for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { b.classList.remove('pressed'); this.release(d); });
    });
    document.getElementById('t-act')!.addEventListener('pointerdown', e => { e.preventDefault(); initAudio(); this.actQ = true; });
    $alt().addEventListener('pointerdown', e => { e.preventDefault(); this.altQ = true; });
    $alt().hidden = !save.tools.pulse;
    window.addEventListener('blur', () => { this.held = []; this.pause(); });
    document.addEventListener('contextmenu', e => e.preventDefault());
    const wake = () => { initAudio(); if (!this.cur && this.ui.busy) music('title'); };
    document.addEventListener('pointerdown', wake, { once: true });
    document.addEventListener('keydown', wake, { once: true });
  }
}
const $alt = () => document.getElementById('t-alt') as HTMLElement;
new App();
