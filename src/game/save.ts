import { NO_TOOLS, type Tools } from '../sim/sim';
import { WORLDS, mainStages, isSecret, worldOf } from '../data/worlds';

export interface StageRecord { gems: number; ticks: number; perfect: boolean }
export interface Save {
  v: 1; name: string;
  cleared: Record<string, StageRecord>;
  rubies: string[]; pages: string[]; secrets: string[]; seen: string[];
  tools: Tools; armor: number; bank: number; lives: number;
  music: boolean; sfx: boolean; updated: number;
}
const KEY = 'crystal-expedition-save-v1';
export const fresh = (): Save => ({
  v: 1, name: '', cleared: {}, rubies: [], pages: [], secrets: [], seen: [],
  tools: { ...NO_TOOLS }, armor: 0, bank: 0, lives: 3, music: true, sfx: true, updated: 0,
});
export let save: Save = fresh();
const listeners: (() => void)[] = [];
export const onSave = (fn: () => void) => listeners.push(fn);

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) save = { ...fresh(), ...JSON.parse(raw) };
  } catch { /* corrupted or unavailable: start fresh */ }
}
export function store(silent = false) {
  save.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ }
  if (!silent) listeners.forEach(fn => fn());
}
export function adopt(s: Save) { save = { ...fresh(), ...s }; store(true); }
export function resetSave() { save = fresh(); store(); }

/** progress score used to decide which of two saves is further along */
export const progress = (s: Save) => Object.keys(s.cleared).length * 100 + s.rubies.length * 10 + s.pages.length * 10 + s.armor * 5 + s.bank / 1000;

export function worldUnlocked(w: number): boolean {
  if (w <= 1) return true;
  const prev = WORLDS[w - 2], boss = mainStages(prev).at(-1);
  return !!boss && !!save.cleared[boss.id] && save.rubies.length >= WORLDS[w - 1].rubyGate;
}
export function stageUnlocked(id: string): boolean {
  const w = worldOf(id);
  if (!w || !worldUnlocked(w.id)) return false;
  if (isSecret(id)) return save.secrets.includes(id);
  const main = mainStages(w), i = main.findIndex(l => l.id === id);
  return i === 0 || (i > 0 && !!save.cleared[main[i - 1].id]);
}
/** the next stage the player has not cleared yet */
export function nextStage(): string {
  for (const w of WORLDS) for (const l of mainStages(w)) if (!save.cleared[l.id]) return stageUnlocked(l.id) ? l.id : mainStages(w)[0].id;
  return WORLDS[0].levels[0]?.id ?? '1-1';
}
export const maxHp = () => 4 + save.armor;
export const ARMOR = [
  { name: 'Padded Coat', price: 20 }, { name: 'Brass Cuirass', price: 45 },
  { name: 'Runed Mantle', price: 80 }, { name: 'Starglass Plate', price: 130 },
];
export const LIFE_PRICE = 12;
