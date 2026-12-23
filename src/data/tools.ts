import { NO_TOOLS, type LevelDef, type Tools, type ToolName } from '../sim/sim';

/** Tools already owned when a world begins (earned in earlier worlds). */
export const WORLD_BASE_TOOLS: Record<number, ToolName[]> = {
  1: [],
  2: ['compass', 'hammer'],
  3: ['compass', 'hammer', 'hook', 'charm'],
  4: ['compass', 'hammer', 'hook', 'charm'],
  5: ['compass', 'hammer', 'hook', 'charm', 'frost'],
};

export const isSecret = (id: string) => id.includes('S');

/** Tools the player is guaranteed to own when first reaching a stage.
 *  `levels` = all stages of that stage's world (main stages in order). */
export function toolsFor(id: string, levels: LevelDef[]): Tools {
  const tools: Tools = { ...NO_TOOLS };
  for (const t of WORLD_BASE_TOOLS[parseInt(id)] ?? []) tools[t] = true;
  const secret = isSecret(id);
  const target = secret ? levels.find(l => l.secretTo === id)?.id : id;
  for (const l of levels.filter(l => !isSecret(l.id))) {
    if (l.id === target) { if (secret && l.tool) tools[l.tool] = true; break; }
    if (l.tool) tools[l.tool] = true;
  }
  return tools;
}
