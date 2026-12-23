import { describe, it, expect } from 'vitest';
import { WORLDS, mainStages, secretStages, allLevels, findLevel } from '../src/data/worlds';
import { PAGES } from '../src/data/story';

describe('campaign structure', () => {
  it('has unique stage ids', () => {
    const ids = allLevels().map(l => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  for (const w of WORLDS) {
    it(`world ${w.id} has 12 main stages, 3 secrets and a boss finale`, () => {
      const main = mainStages(w), sec = secretStages(w);
      expect(main.map(l => l.id)).toEqual(Array.from({ length: 12 }, (_, i) => `${w.id}-${i + 1}`));
      expect(sec.map(l => l.id).sort()).toEqual([1, 2, 3].map(i => `${w.id}-S${i}`));
      expect(main[11].boss).toBe(w.id);
      for (const s of sec) {
        expect(main.some(l => l.secretTo === s.id), `${s.id} is reachable from a secret exit`).toBe(true);
        expect(s.map.includes('J'), `${s.id} has a journal chest`).toBe(true);
        expect(PAGES[s.id], `${s.id} has journal text`).toBeTruthy();
      }
    });
  }
  it('places tool chests where the story expects them', () => {
    const want: Record<string, string> = { '1-1': 'compass', '1-4': 'hammer', '2-3': 'hook', '2-8': 'charm', '4-3': 'frost', '5-2': 'pulse' };
    for (const [id, tool] of Object.entries(want)) expect(findLevel(id)?.tool, id).toBe(tool);
    expect(allLevels().filter(l => l.tool).length).toBe(6);
  });
});
