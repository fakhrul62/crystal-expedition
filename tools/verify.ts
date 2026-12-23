// Stage verifier.  npm run verify -- [idPrefix] [--perfect] [--max=N] [--show] [--file=path]
//   --file=path  verify the LevelDef[] exported from another file (any export that is an array)
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { Sim, T, K, LEGEND_CHARS, parseMap, NO_TOOLS, type LevelDef, type Tools } from '../src/sim/sim';
import { solve, replay } from '../src/sim/solver';
import { toolsFor, isSecret } from '../src/data/tools';

const args = process.argv.slice(2);
const flag = (n: string) => args.find(a => a.startsWith('--' + n));
const prefix = args.find(a => !a.startsWith('--')) ?? '';
const max = Number(flag('max')?.split('=')[1] ?? 120000);
const perfect = !!flag('perfect'), show = !!flag('show');
const file = flag('file')?.split('=')[1];
const toolsArg = flag('tools')?.split('=')[1];

function structure(def: LevelDef): string[] {
  const errs: string[] = [];
  const rows = parseMap(def.map);
  const raw = def.map.replace(/\r/g, '').split('\n').filter(r => r.trim());
  if (new Set(raw.map(r => r.length)).size > 1) errs.push('rows have different lengths');
  const flat = rows.join('');
  for (const ch of flat) if (!LEGEND_CHARS.includes(ch)) { errs.push(`unknown char '${ch}'`); break; }
  const count = (c: string) => flat.split(c).length - 1;
  if (count('P') !== 1) errs.push(`needs exactly one P (has ${count('P')})`);
  if (count('E') !== 1) errs.push(`needs exactly one E (has ${count('E')})`);
  if (count('g') < def.quota && !def.boss) errs.push(`quota ${def.quota} > gems ${count('g')}`);
  if (!isSecret(def.id) && !def.boss && count('R') !== 1) errs.push('main stage needs exactly one ruby chest R');
  if (count('T') > 0 && !def.tool) errs.push('tool chest T but no tool set');
  if (def.tool && count('T') !== 1) errs.push('tool set but no single T chest');
  if (count('Q') > 0 && !def.secretTo) errs.push('secret exit Q but no secretTo');
  if (def.secretTo && count('Q') < 1) errs.push('secretTo set but no Q on the map');
  if (count('W') > 0 !== !!def.boss) errs.push('boss marker W and boss field must go together');
  for (const [a, b] of [['(', ')'], ['[', ']']]) if (count(a) !== count(b) || count(a) > 1) errs.push(`teleporter ${a}${b} must be one pair`);
  const w = rows[0].length, h = rows.length;
  for (let x = 0; x < w; x++) if (rows[0][x] !== '#' || rows[h - 1][x] !== '#') { errs.push('top/bottom border must be #'); break; }
  for (let y = 0; y < h; y++) if (rows[y][0] !== '#' || rows[y][w - 1] !== '#') { errs.push('left/right border must be #'); break; }
  if (w > 44 || h > 28) errs.push(`too big (${w}x${h}, max 44x28)`);
  return errs;
}

async function main() {
  let levels: LevelDef[];
  if (file) {
    const mod = await import(pathToFileURL(resolve(file)).href);
    levels = (Object.values(mod).filter(Array.isArray) as LevelDef[][]).flat();
  } else levels = (await import('../src/data/worlds')).allLevels();
  const all = levels;
  levels = levels.filter(l => l.id.startsWith(prefix));
  let bad = 0;
  for (const def of levels) {
    let tools: Tools;
    if (toolsArg) { tools = { ...NO_TOOLS }; for (const t of toolsArg.split(',')) (tools as any)[t] = true; }
    else tools = toolsFor(def.id, all.filter(l => parseInt(l.id) === parseInt(def.id)));
    const errs = structure(def);
    let line = '';
    if (!errs.length) {
      const mode = def.verify ?? (def.solution ? 'solution' : 'solver');
      const t0 = Date.now();
      if (mode === 'skip') line = 'skipped (verify: skip)';
      else if (mode === 'solution') {
        const s = replay(def, tools, def.solution ?? '');
        if (s.status === 'won' || s.status === 'secret') line = `solution OK (${def.solution!.replace(/\s/g, '').length} moves, gems ${s.gems + s.bonus}/${s.quota}${s.ruby ? ', ruby' : ''})`;
        else errs.push(`recorded solution fails: ends ${s.status} at ${s.hero.x},${s.hero.y} gems ${s.gems + s.bonus}/${s.quota}`);
      } else {
        const r = solve(def, tools, { max, perfect });
        if (r.ok) line = `solved in ${r.solution.length} moves (${r.expanded} states, ${Date.now() - t0}ms)` + (show ? `\n      ${r.solution}` : '');
        else errs.push(`solver: ${r.reason} after ${r.expanded} states`);
      }
    }
    if (errs.length) { bad++; console.log(`FAIL ${def.id.padEnd(6)} ${def.name}\n      ` + errs.join('\n      ')); }
    else console.log(`ok   ${def.id.padEnd(6)} ${def.name.padEnd(28)} ${line}`);
  }
  console.log(`\n${levels.length - bad}/${levels.length} stages pass${perfect ? ' (perfect mode)' : ''}`);
  process.exit(bad ? 1 : 0);
}
main();
