// Plays boss stages in the REAL (non-relaxed) rules with a scripted route and reports the outcome.
import { Sim } from '../src/sim/sim';
import { runAction, solve } from '../src/sim/solver';
import { findLevel, toolsAt } from '../src/data/worlds';
const extra: Record<string, string> = {};
for (const id of ['1-12', '2-12', '3-12', '4-12', '5-12']) {
  const def = findLevel(id)!, tools = toolsAt(id);
  const sol = extra[id] ?? def.solution ?? solve(def, tools, { max: 300000 }).solution;
  const s = Sim.load(def, tools, 4, false); s.ev = null;
  let minHp = 4;
  for (const a of sol) { if (s.status !== 'play') break; runAction(s, a); minHp = Math.min(minHp, s.hero.hp); }
  console.log(id, def.name, '->', s.status, 'boss hp', s.boss?.hp ?? 'dead', 'hero hp', s.hero.hp, 'hits taken', s.hits, 'ticks', s.tick);
}
