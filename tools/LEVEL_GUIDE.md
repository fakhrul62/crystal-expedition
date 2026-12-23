# Crystal Expedition: stage design guide

Stages are ASCII maps in `src/data/levels/wN.ts` (`LevelDef[]`). The rules engine is `src/sim/sim.ts`; read it if a rule here is unclear, it is the source of truth.

## How the world works
- Side-view grid. **Gravity pulls loose objects down** (boulders, gems, bombs, frozen enemies). The hero is not affected by gravity and walks/climbs freely in 4 directions through any open cell.
- 20 ticks per second. The hero takes 4 ticks per step; falling objects take 4 ticks per cell.
- The hero digs dirt by walking into it. Dirt supports objects, so digging under a boulder releases it.
- A boulder that **falls** onto the hero deals 2 damage (hero has 4 HP). If the hero digs out the cell directly under a resting boulder and stands there, the hero holds it for 2 seconds, then takes 2 damage, repeatedly. Stepping away lets it fall.
- A loose **round** object (boulder, gem, bomb) resting on another round object rolls off sideways if the side cell and the cell below the side cell are both free (left is tried first).
- Boulders/bombs/frozen blocks can be pushed **sideways only**, one at a time, into a free cell. Never up or down.
- Gems are loose objects: they fall and roll. A gem that falls onto the hero is collected.
- A heavy object that falls onto an enemy kills it (+1 bonus gem).
- The exit `E` opens when collected gems ≥ `quota` (and the boss, if any, is dead).

## Map characters
| Char | Meaning |
|---|---|
| `#` | wall |
| space or `.` | empty |
| `:` | dirt (diggable, supports objects, blocks enemies and flames) |
| `X` | cracked wall: hammer breaks it (chain reaction through touching cracked walls); bombs break it |
| `%` | false wall: looks like wall, hero can walk in (reveals the connected false-wall region). Solid for objects/enemies |
| `P` | hero start (exactly one) |
| `E` | exit (exactly one) |
| `Q` | secret exit: finishing through it unlocks stage `secretTo` |
| `S` | checkpoint flag (snapshot of the room when first touched) |
| `g` | gem |
| `o` | boulder |
| `O` | bomb: pushable, falls. Explodes (3x3) when it lands after falling ≥1 cell, when hammered (1.5 s fuse), or when a flame touches it. Destroys dirt, cracked walls, boulders, enemies; 2 damage to hero |
| `k` / `D` | gold key / gold door |
| `j` / `d` | silver key / silver door |
| `+` | heart pickup (+1 HP) |
| `a b c` | pressure plates; `A B C` gates. Gate X is open while any plate x is held down by the hero, a loose object, or an enemy |
| `y` | lever (use ACT facing it). `Y` gate closed until lever on. `N` gate open until lever on |
| `s` / `w` | timed spikes (2 s cycle); `w` is the opposite phase of `s` |
| `^ > v <` | flame jet block (solid) firing 3 cells in that direction for 1 s every 3 s |
| `~` | water. Hero swims freely; without the Diving Charm breath lasts 10 s then drowns slowly. Objects sink through water |
| `L` | lava: 1 damage per ~1 s to the hero. A boulder/bomb/frozen block entering lava is consumed and **removes that lava cell**. Gems rest on lava |
| `I` | ice: hero entering keeps sliding in that direction until blocked or off the ice. A pushed block on ice keeps sliding |
| `( )` and `[ ]` | teleporter pairs (hero only) |
| `R` | ruby chest (exactly one in every main non-boss stage) |
| `H` | chest with +2 HP, `U` chest with an extra life |
| `T` | tool chest (gives `def.tool`) |
| `J` | journal page chest (one in every secret stage) |
| `m` / `n` | patroller walking horizontally / vertically, turns around when blocked. Placed next to water it is a fish and stays in water |
| `r` | crawler: follows walls (left-hand rule), fast |
| `h` | hunter: 2 HP, chases the hero within 6 cells for 12 steps, then rests 2 s |
| `t` | turret statue: solid, fires a bolt along its row/column when the hero is in line within 9 cells |
| `W` | boss (needs `boss: N`) |

An object/hero/enemy char gets water under it if the char to its left or right is `~`.
Chests are opened by walking into them. Enemies never enter dirt, water (unless fish), lava or false walls. Enemies hurt the hero only by walking into the hero.

## Tools (ACT button)
- **Hammer**: breaks `X`, kills/stuns enemies in the facing cell, lights bombs. Does nothing to boulders.
- **Hook**: if the facing cell is empty, reaches up to 6 cells in a straight line through open cells. Grabs gems/keys/hearts; pulls the first boulder/bomb/frozen block/enemy to the cell next to the hero.
- **Diving Charm**: unlimited breath.
- **Frost hammer**: hammer freezes enemies into pushable blocks that fall, hold plates, and slide on ice. Hitting a frozen block again shatters it.
- **Gravity pulse** (second button): flips gravity for all loose objects (toggle).

Tools owned at the start of each world: W1 none; W2 compass+hammer; W3 and W4 compass+hammer+hook+charm; W5 adds frost. Tool chests: compass 1-1, hammer 1-4, hook 2-3, charm 2-8, frost 4-3, pulse 5-2. A stage may only rely on tools owned before it (or found in its own `T` chest).

## Bosses (stage N-12, `boss: N`, place one `W`, no ruby chest, quota 0 is fine)
All bosses are hurt by: a heavy object falling onto them or resting on them, a bomb blast, or a block sliding on ice into them. The hammer does nothing.
1. **Root Warden** (3 HP): never moves. Lashes the hero's whole column after a 1.2 s warning.
2. **Tide Eel** (4 HP): patrols left-right along its row, spits 4 bolts in a cross.
3. **Forge Colossus** (4 HP): walks toward the hero (digs through dirt, cannot pass walls). Lure it under boulders held up by gates and step on the plate.
4. **Glacier Matriarch** (3 HP): never moves, icicle column strikes, summons hunters next to itself. Freeze a hunter and slide it into her over ice, or drop boulders.
5. **Hollow Engine** (5 HP): never moves, bolts and column strikes. Use everything, including upward-falling boulders.

## LevelDef fields
```ts
{ id: '2-5', name: 'Short Evocative Name', quota: 6, map: `...`,
  tool?: 'hook', boss?: 2, secretTo?: '2-S1',
  intro?: ['ECHO: one or two short lines', 'WREN: a reply'],   // optional, max 3 lines, max 90 chars each
  hint?: 'One sentence shown in the pause menu',
  solution?: 'RRDD...', verify?: 'solver' | 'solution' | 'skip' }
```

## Verifying
```
npx tsx tools/verify.ts --file=src/data/levels/wN.ts            # all stages in the file
npx tsx tools/verify.ts --file=src/data/levels/wN.ts 3-7 --show # one stage, print the solution
npx tsx tools/verify.ts --file=src/data/levels/wN.ts --perfect  # can every gem + the ruby be collected?
npx tsx tools/verify.ts --file=... --max=400000                 # larger search budget
```
The solver plays a **relaxed** stage: enemies removed, turrets become walls, spikes/flames/bolts harmless, lava impassable for the hero, breath unlimited. So:
- Never make an enemy an unavoidable blocker: before the hammer exists (1-1 to 1-3) enemies must be avoidable in open space or crushable. Do not place enemies in mandatory 1-wide corridors unless the hero has the hammer.
- Keep mandatory swims without the charm under 12 cells.
- Timed hazards need a safe cell before and after.
If the solver hits its limit on a stage you are sure is solvable, record a `solution` string (U/R/D/L hold a direction until one step happens, u/r/d/l turn in place, A = act, G = gravity pulse, W = wait 4 ticks). Solutions are replayed on the relaxed stage. Only use `verify: 'skip'` for a boss stage, and then explain the intended solution in `hint`.

## Design rules
1. **Introduce → twist → synthesize.** Each new element appears first in a safe spot, then with a complication, then combined with older elements.
2. Every main stage needs a real decision: order of digging, which boulder to release, what to hold a plate with. Avoid stages that are only walking. Dirt fields with boulders above are the core toy: use them.
3. Sightline teasing: show the ruby chest or a secret room behind a 1-cell wall before the player can reach it.
4. Quota is about 60–75% of the gems on the map. The ruby is an optional, harder side challenge. All gems + ruby should be collectable in one run (check `--perfect`; if it only fails on the search limit, reason it through by hand).
5. Softlocks are allowed (the player can recall to a checkpoint) but do not make them likely on the main path. Place a checkpoint `S` before each big puzzle; later worlds use fewer.
6. Size: early stages about 22x12, later up to 40x24. The camera scrolls. Closed border of `#`. All rows the same length.
7. Solver solution length is a rough difficulty measure: aim for 40–90 moves in stages 1–4, 80–200 in the middle, 150+ late.
8. Each world has exactly 3 secret exits `Q` (in three different main stages, behind `%` false walls or an optional puzzle) leading to `N-S1`, `N-S2`, `N-S3`. Secret stages are short, clever one-idea puzzles with a `J` chest and no `R`.
9. Put one `U` (extra life) chest in about 2 stages per world and `+`/`H` before hard sections.
10. Names: short and evocative. Intros: optional flavour or a nudge, in the voices below.

## Story voices
- **WREN**: Wren Calloway, apprentice mapmaker, curious, stubborn, a little sarcastic.
- **ECHO**: the voice inside the Lodestar, Wren's brass compass. Dry, fond, knows more than it says, sometimes slips and calls Wren "little wren".
- The Gilded Company (Baron Cassius Vane) is strip-mining the ruins for the five Heartstones to relight the Hollow Sun. Wren's grandmother Odile vanished looking for it 20 years ago. Do not resolve these mysteries in stage intros; hint at them.
