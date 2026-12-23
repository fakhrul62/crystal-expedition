// Greedy best-first solver used by tools/verify.ts to prove a stage can be finished.
// It plays the "relaxed" stage: enemies removed, timed hazards harmless, lava impassable.
import { Sim, T, K, DIRS, type LevelDef, type Tools } from './sim';

const NONE = { dir: -1, act: false, alt: false };

/** Apply one macro action. U/R/D/L hold a direction until the hero steps (max 9 ticks),
 *  u/r/d/l turn in place, A = action button, G = gravity pulse, W = wait 4 ticks. */
export function runAction(s: Sim, a: string) {
  const di = 'URDL'.indexOf(a);
  if (di >= 0) {
    for (let i = 0; i < 9 && s.status === 'play'; i++) {
      const before = s.hero.cd;
      s.step({ dir: di, act: false, alt: false });
      if (s.hero.mt === s.tick || s.hero.cd > before) break;
    }
    return;
  }
  const ti = 'urdl'.indexOf(a);
  if (ti >= 0) { if (s.hero.cd > 0) for (let i = 0; i < 4 && s.hero.cd > 1; i++) s.step(NONE); s.step({ dir: ti, act: false, alt: false }); s.step(NONE); return; }
  if (a === 'A') { for (let i = 0; i < 6 && s.status === 'play'; i++) { const t = s.hero.actT; s.step({ dir: -1, act: true, alt: false }); if (s.hero.actT !== t) break; } }
  else if (a === 'G') { for (let i = 0; i < 6 && s.status === 'play'; i++) { s.step({ dir: -1, act: false, alt: true }); if (s.hero.pulseCd > 0) break; } }
  for (let i = 0; i < 4 && s.status === 'play'; i++) s.step(NONE);
}

export function replay(def: LevelDef, tools: Tools, solution: string): Sim {
  const s = Sim.load(def, tools, 4, true); s.ev = null;
  for (const a of solution.replace(/\s/g, '')) { if (s.status !== 'play') break; runAction(s, a); }
  return s;
}

export interface SolveResult { ok: boolean; expanded: number; solution: string; reason?: string }

export function solve(def: LevelDef, tools: Tools, opts: { max?: number; perfect?: boolean } = {}): SolveResult {
  const max = opts.max ?? 120000;
  const root = Sim.load(def, tools, 4, true); root.ev = null;
  const W = root.w, H = root.h;
  const blocked = (t: number) => t === T.Wall || (t >= T.EmitU && t <= T.EmitL) || t === T.Lava;
  const maps = new Map<number, Int16Array>();
  const distMap = (cell: number): Int16Array => {
    let m = maps.get(cell);
    if (m) return m;
    m = new Int16Array(W * H).fill(9999);
    m[cell] = 0;
    const q = [cell];
    for (let qi = 0; qi < q.length; qi++) {
      const c = q[qi], cx = c % W, cy = (c / W) | 0;
      for (const [dx, dy] of DIRS) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const n = y * W + x;
        if (m[n] !== 9999 || blocked(root.tiles[n])) continue;
        m[n] = m[c] + 1; q.push(n);
      }
    }
    maps.set(cell, m);
    return m;
  };
  const exitCell = root.tiles.indexOf(T.Exit);
  if (exitCell < 0) return { ok: false, expanded: 0, solution: '', reason: 'no exit' };
  const rubyCell = root.tiles.indexOf(T.ChestRuby);
  const heur = (s: Sim): number => {
    const hc = s.hero.y * W + s.hero.x;
    let need = Math.max(0, s.quota - s.gems - s.bonus);
    let best = 9999, extra = 0;
    if (opts.perfect) {
      need = 0;
      for (const o of s.objs) if (o.k === K.Gem) need++;
      if (rubyCell >= 0 && !s.ruby) { extra = 1; best = Math.min(best, distMap(rubyCell)[hc]); }
    }
    if (need > 0) for (const o of s.objs) if (o.k === K.Gem) best = Math.min(best, distMap(o.y * W + o.x)[hc]);
    const boss = s.bossKind ? (s.boss?.hp ?? 0) * 2000 : 0;
    if (need + extra === 0) return boss + distMap(exitCell)[hc];
    return boss + (need + extra) * 300 + best;
  };
  const acts = ['U', 'R', 'D', 'L', 'A', 'W'];
  type Node = { p: ReturnType<Sim['pack']>; parent: number; a: string; g: number };
  const nodes: Node[] = [{ p: root.pack(), parent: -1, a: '', g: 0 }];
  const seen = new Set<number>([root.hash()]);
  // binary heap of [f, nodeIndex]
  const hf: number[] = [heur(root)], hi: number[] = [0];
  const push = (f: number, i: number) => {
    let n = hf.length; hf.push(f); hi.push(i);
    while (n > 0) { const p = (n - 1) >> 1; if (hf[p] <= f) break; hf[n] = hf[p]; hi[n] = hi[p]; n = p; }
    hf[n] = f; hi[n] = i;
  };
  const pop = (): number => {
    const top = hi[0], f = hf.pop()!, i = hi.pop()!;
    if (hf.length) {
      let n = 0; const len = hf.length;
      for (;;) { let c = n * 2 + 1; if (c >= len) break; if (c + 1 < len && hf[c + 1] < hf[c]) c++; if (hf[c] >= f) break; hf[n] = hf[c]; hi[n] = hi[c]; n = c; }
      hf[n] = f; hi[n] = i;
    }
    return top;
  };
  const path = (i: number): string => { let s = ''; for (; i > 0; i = nodes[i].parent) s = nodes[i].a + s; return s; };
  let expanded = 0;
  while (hf.length && expanded < max) {
    const ni = pop(), node = nodes[ni];
    expanded++;
    const base = root.unpack(node.p);
    const list = base.tools.hook ? acts.concat(['u', 'r', 'd', 'l']) : acts;
    if (base.tools.pulse) list.push('G');
    for (const a of list) {
      const s = base.clone(); s.ev = null;
      runAction(s, a);
      if (s.status === 'dead') continue;
      if (s.status === 'won') {
        if (opts.perfect && (s.objs.some(o => o.k === K.Gem) || (rubyCell >= 0 && !s.ruby))) continue;
        nodes.push({ p: node.p, parent: ni, a, g: node.g + 1 });
        return { ok: true, expanded, solution: path(nodes.length - 1) };
      }
      if (s.status !== 'play') continue;
      const k = s.hash();
      if (seen.has(k)) continue;
      seen.add(k);
      nodes.push({ p: s.pack(), parent: ni, a, g: node.g + 1 });
      push(heur(s) * 8 + node.g + 1, nodes.length - 1);
    }
    (node as any).p = null;
  }
  return { ok: false, expanded, solution: '', reason: hf.length ? 'search limit reached' : 'no solution exists' };
}
