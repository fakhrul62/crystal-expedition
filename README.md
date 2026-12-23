<div align="center">

# 💎 Crystal Expedition

### The Five Heartstones

**A boulder-physics puzzle adventure that runs in your browser.**
Dig, push, drop and outsmart your way through five lost worlds.

[![Play now](https://img.shields.io/badge/▶_Play_now-crystal--expedition.vercel.app-f3bf52?style=for-the-badge)](https://crystal-expedition.vercel.app)

![Phaser 4](https://img.shields.io/badge/Phaser-4-8a4af0?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-cloud_saves-3ecf8e?style=flat-square&logo=supabase&logoColor=white)
![Stages](https://img.shields.io/badge/stages-75_verified-5ff0d8?style=flat-square)

<img src="docs/title.jpg" alt="Crystal Expedition title screen" width="720">

</div>

---

## The game

Wren Calloway inherits her missing grandmother's brass compass on her sixteenth birthday, and the compass starts talking. Five Heartstones are scattered across five ruined worlds, a mining baron wants them, and the compass knows more than it is saying.

Every stage is a small machine. Soft ground holds boulders up. Boulders fall, roll off each other and crush whatever is underneath, including you. Nothing is random: if you can reason about it, you can solve it.

| | |
|---|---|
| 🌍 **5 worlds** | Emerald Ruins · Sunken Archive · Ember Foundry · Frost Hollow · The Hollow Sun |
| 🧩 **75 stages** | 60 main stages and 15 secret stages hidden behind false walls |
| 🛠️ **6 tools** | Compass, hammer, grappling hook, diving charm, frost hammer, gravity pulse |
| 👹 **5 guardians** | One boss per world, each beaten with the world's own mechanics |
| 📖 **A story** | Cutscenes between worlds and 15 journal pages to find |
| ☁️ **Cloud saves** | Play as a guest, add an email to continue on another device |
| 🏆 **Leaderboards** | Fastest clear times for every stage |
| 📱 **Any device** | Keyboard, gamepad or touch |

<div align="center">
<img src="docs/emerald-ruins.jpg" alt="Emerald Ruins: boulders, crystals and a patrolling creature" width="32%">
<img src="docs/frost-hollow.jpg" alt="Frost Hollow: an ice slide maze" width="32%">
<img src="docs/hollow-engine.jpg" alt="The final guardian, the Hollow Engine" width="32%">
</div>

## Controls

| Action | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Move / climb / dig | Arrow keys or `W` `A` `S` `D` | D-pad or stick | On-screen pad |
| Use tool | `Space`, `Z` or `Enter` | A | **ACT** |
| Flip gravity (late game) | `X` or `Shift` | B / X | **FLIP** |
| Recall to checkpoint | `R` twice | | Pause menu |
| Pause | `Esc` or `P` | Start | **II** |

Tap a direction while standing still to turn without stepping.

## Run it yourself

```bash
git clone https://github.com/fakhrul62/crystal-expedition.git
cd crystal-expedition
npm install
npm run dev        # http://localhost:5173
```

The game works fully offline with saves in the browser. To enable cloud saves and leaderboards, create a Supabase project, apply `supabase/migrations/`, turn on anonymous sign-ins, and copy `.env.example` to `.env.local` with your project URL and publishable key.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run verify` | Prove every stage can be finished |
| `npm test` | Rules tests and the campaign check |

## How it is built

```
src/
├─ sim/     Deterministic rules engine, 20 ticks per second. No DOM, runs in Node.
├─ game/    Phaser 4 scene, generated pixel art, synthesised audio, saves, Supabase client
├─ ui/      Menus, world map, shop, HUD and cutscenes
└─ data/    Worlds, stages as ASCII maps, story text
tools/      Stage verifier, solution tracer, boss check, level design guide
tests/      Rules tests and campaign structure tests
supabase/   Database schema: saves, scores, row-level security
```

- **The simulation is separate from the renderer.** Rules run at a fixed 20 ticks per second and the screen interpolates between ticks, so puzzles behave identically on every machine.
- **Every stage is machine-checked.** A solver plays each stage, or replays a recorded solution, on every test run. A rules change that breaks a stage fails the build.
- **No asset files.** All sprites are drawn in code at startup and all sound is synthesised with WebAudio.
- **Stages are text.** Each one is a small ASCII map; `tools/LEVEL_GUIDE.md` explains every character and rule if you want to design your own.

## Contributing

New stages are the easiest way in: write a map, add it to a world file in `src/data/levels/`, and run `npm run verify`. Bug reports with the stage number and what happened are very welcome in [Issues](https://github.com/fakhrul62/crystal-expedition/issues).

---

<div align="center">

**[▶ Play Crystal Expedition](https://crystal-expedition.vercel.app)**

</div>
