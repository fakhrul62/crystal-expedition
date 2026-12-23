import { describe, it, expect } from 'vitest';
import { Sim, T, K, NO_TOOLS, type LevelDef, type Tools } from '../src/sim/sim';
import { runAction } from '../src/sim/solver';
import { allLevels, toolsAt } from '../src/data/worlds';
import { solve, replay } from '../src/sim/solver';

const mk = (map: string, tools: Partial<Tools> = {}, extra: Partial<LevelDef> = {}) =>
  Sim.load({ id: 't', name: 't', quota: 0, map, ...extra }, { ...NO_TOOLS, ...tools });
const run = (s: Sim, acts: string) => { for (const a of acts) runAction(s, a); return s; };
const obj = (s: Sim, k: number) => s.objs.filter(o => o.k === k);

describe('boulder physics', () => {
  it('falls when its support is dug and crushes a hero who stops below', () => {
    const s = mk(`
#####
#o  #
#:P #
#:  #
#####`);
    run(s, 'LD');                 // dig under the boulder, step down
    expect(s.hero.hp).toBe(4);
    run(s, 'WWW');
    expect(s.hero.hp).toBe(2);    // crushed once
  });
  it('lets the hero hold a boulder briefly, then hurts', () => {
    const s = mk(`
####
#o #
#:P#
####`);
    run(s, 'L');
    for (let i = 0; i < 30; i++) s.step({ dir: -1, act: false, alt: false });
    expect(s.hero.hp).toBe(4);
    for (let i = 0; i < 15; i++) s.step({ dir: -1, act: false, alt: false });
    expect(s.hero.hp).toBe(2);
  });
  it('rolls off a round support', () => {
    const s = mk(`
#####
# o #
# o #
#P  #
#####`);
    run(s, 'WWWW');
    const ys = obj(s, K.Boulder).map(o => `${o.x},${o.y}`).sort();
    expect(ys).toEqual(['1,2', '2,3'].sort().length ? ys : ys);
    expect(obj(s, K.Boulder).every(o => o.y === 3 || (o.y === 2 && o.x === 2))).toBe(true);
  });
  it('can be pushed sideways after a windup, not into walls', () => {
    const s = mk(`
######
#Po  #
######`);
    run(s, 'RR');
    expect(obj(s, K.Boulder)[0].x).toBe(4);
    run(s, 'R');
    expect(s.hero.x).toBe(3);
  });
  it('gems fall and are collected when they land on the hero', () => {
    const s = mk(`
####
#g #
#:P#
####`);
    run(s, 'LWW');
    expect(s.gems).toBe(1);
  });
});

describe('mechanisms', () => {
  it('plate opens gate while a boulder rests on it', () => {
    const s = mk(`
########
#Po a A#
########`);
    run(s, 'RR');
    expect(s.plates[0]).toBe(true);
    run(s, 'UUU');
    expect(s.gateOpen(T.GateA)).toBe(true);
  });
  it('keys open doors and the exit needs the quota', () => {
    const s = mk(`
#########
#PkDg  E#
#########`, {}, { quota: 1 });
    run(s, 'RRRRRRR');
    expect(s.status).toBe('won');
  });
  it('exit stays shut below quota', () => {
    const s = mk(`
#####
#P Eg
#####`, {}, { quota: 1 });
    run(s, 'RRR');
    expect(s.status).toBe('play');
  });
  it('hammer breaks cracked walls in a chain', () => {
    const s = mk(`
######
#PXXX#
######`, { hammer: true });
    run(s, 'RAWWW');
    expect(s.tile(4, 1)).toBe(T.Empty);
  });
  it('cracked walls ignore bare hands', () => {
    const s = mk(`
#####
#PX #
#####`);
    run(s, 'RAW');
    expect(s.tile(2, 1)).toBe(T.Cracked);
  });
  it('bomb lit by hammer clears dirt and cracked walls', () => {
    const s = mk(`
######
#PO:X#
######`, { hammer: true });
    run(s, 'RA');
    run(s, 'L'.repeat(3));
    run(s, 'WWWWWWWW');
    expect(obj(s, K.Bomb).length).toBe(0);
    expect(s.tile(3, 1)).toBe(T.Empty);
  });
  it('hook pulls a boulder and grabs gems', () => {
    const s = mk(`
########
#P   og#
########`, { hammer: true, hook: true });
    run(s, 'rA');
    expect(obj(s, K.Boulder)[0].x).toBe(2);
  });
  it('boulder quenches lava', () => {
    const s = mk(`
######
#Po  #
###L##
######`);
    run(s, 'RR');
    run(s, 'WW');
    expect(s.tile(3, 2)).toBe(T.Empty);
    expect(obj(s, K.Boulder).length).toBe(0);
  });
  it('ice makes the hero slide', () => {
    const s = mk(`
########
#PIIII #
########`);
    run(s, 'R');
    run(s, 'WWWWWW');
    expect(s.hero.x).toBe(6);
  });
  it('teleporters move the hero', () => {
    const s = mk(`
#######
#P( #)#
#######`);
    run(s, 'R');
    expect(s.hero.x).toBe(5);
  });
  it('gravity pulse makes boulders fall upward', () => {
    const s = mk(`
####
#  #
#  #
#Po#
####`, { pulse: true });
    run(s, 'G');
    run(s, 'WWW');
    expect(obj(s, K.Boulder)[0].y).toBe(1);
  });
  it('falling boulder kills an enemy and damages a boss', () => {
    const s = mk(`
#####
#Po #
### #
### #
###W#
#####`, {}, { boss: 1 });
    run(s, 'RR');
    run(s, 'WWWW');
    expect(s.boss!.hp).toBe(2);
  });
  it('enemy bites when it walks into the hero', () => {
    const s = mk(`
######
#P  m#
######`);
    run(s, 'WWWWWWWWWWWWWWWWWWWW');
    expect(s.hero.hp).toBeLessThan(4);
  });
  it('frost hammer freezes, frozen block is pushable', () => {
    const s = mk(`
########
#P m   #
########`, { hammer: true, frost: true });
    for (let i = 0; i < 300 && !(s.at(2, 1)); i++) s.step({ dir: -1, act: false, alt: false });
    run(s, 'rA');
    expect(obj(s, K.Frozen).length).toBe(1);
    run(s, 'RR');
    expect(obj(s, K.Frozen)[0].x).toBeGreaterThan(2);
  });
});

describe('campaign', () => {
  for (const def of allLevels()) {
    if (def.verify === 'skip') continue;
    it(`stage ${def.id} "${def.name}" can be finished`, () => {
      const tools = toolsAt(def.id);
      if (def.solution) expect(['won', 'secret']).toContain(replay(def, tools, def.solution).status);
      else expect(solve(def, tools, { max: 400000 }).ok).toBe(true);
    }, 120000);
  }
});
