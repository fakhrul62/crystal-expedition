import type { LevelDef, Tools } from '../sim/sim';
import { toolsFor, isSecret } from './tools';
import { W1 } from './levels/w1';
import { W2 } from './levels/w2';
import { W3 } from './levels/w3';
import { W4 } from './levels/w4';
import { W5 } from './levels/w5';

export { isSecret };

export interface WorldDef {
  id: number; name: string; tagline: string;
  rubyGate: number;      // rubies needed to enter this world
  heart: string;         // the Heartstone won from the boss
  levels: LevelDef[];    // main stages in order, then secret stages ("1-S1")
}

export const WORLDS: WorldDef[] = [
  { id: 1, name: 'Emerald Ruins', tagline: 'A jungle that swallowed a kingdom', rubyGate: 0, heart: 'Verdant Heart', levels: W1 },
  { id: 2, name: 'Sunken Archive', tagline: 'Every book here drowned mid-sentence', rubyGate: 4, heart: 'Tide Heart', levels: W2 },
  { id: 3, name: 'Ember Foundry', tagline: 'The forge that never cooled', rubyGate: 10, heart: 'Ember Heart', levels: W3 },
  { id: 4, name: 'Frost Hollow', tagline: 'A city asleep inside a glacier', rubyGate: 17, heart: 'Rime Heart', levels: W4 },
  { id: 5, name: 'The Hollow Sun', tagline: 'The engine beneath the world', rubyGate: 25, heart: 'Dawn Heart', levels: W5 },
];

export const worldOf = (id: string) => WORLDS[parseInt(id) - 1];
export const allLevels = (): LevelDef[] => WORLDS.flatMap(w => w.levels);
export const findLevel = (id: string): LevelDef | undefined => allLevels().find(l => l.id === id);
export const mainStages = (w: WorldDef) => w.levels.filter(l => !isSecret(l.id));
export const secretStages = (w: WorldDef) => w.levels.filter(l => isSecret(l.id));
export const parentOf = (id: string): LevelDef | undefined => allLevels().find(l => l.secretTo === id);
export const toolsAt = (id: string): Tools => toolsFor(id, worldOf(id)?.levels ?? []);
