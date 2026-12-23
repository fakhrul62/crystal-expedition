// npx tsx tools/trace.ts <file> <stageId> <solution>  : print hero position after each move
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { Sim, type LevelDef } from '../src/sim/sim';
import { runAction } from '../src/sim/solver';
import { toolsFor } from '../src/data/tools';
const [file, id, solArg] = process.argv.slice(2);
const mod = await import(pathToFileURL(resolve(file)).href);
const levels = (Object.values(mod).filter(Array.isArray) as LevelDef[][]).flat();
const def = levels.find(l => l.id === id)!;
const s = Sim.load(def, toolsFor(id, levels), 4, true); s.ev = null;
let out = '';
for (const a of (solArg ?? def.solution ?? '')) { runAction(s, a); out += `${a}(${s.hero.x},${s.hero.y}${s.gems ? ' g' + s.gems : ''}${s.hero.keysS ? ' kS' : ''}${s.hero.keysG ? ' kG' : ''}${s.hero.hp < 4 ? ' hp' + s.hero.hp : ''}) `; }
console.log(out, s.status);
