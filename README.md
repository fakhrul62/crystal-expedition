# Crystal Expedition

A boulder-physics puzzle adventure for the browser: 5 worlds, 75 stages, 6 tools, 5 guardians and a story told through cutscenes and hidden journal pages.

## Run
```
npm install
npm run dev        # play at http://localhost:5173
npm run verify     # prove every stage can be finished
npm test           # rules tests + campaign check
npm run build      # production build in dist/
```

## Stack
- **Phaser 4 + TypeScript + Vite** for rendering, built to static files (Vercel-ready).
- **`src/sim/`**: the deterministic 20-ticks-per-second rules engine. No DOM, runs in Node for tests and the solver.
- **`src/game/`**: Phaser scene, generated pixel art, synthesised audio, saves, Supabase client.
- **`src/ui/`**: menus, world map, shop, HUD, dialogue and cutscenes (DOM).
- **`src/data/`**: worlds, stages (ASCII maps), story.
- **Supabase** (optional): guest sign-in, cloud saves, per-stage leaderboards. Schema in `supabase/migrations/`. Anonymous sign-ins must be enabled in the project's Auth settings.

Stage authoring is documented in `tools/LEVEL_GUIDE.md`.

## Controls
Arrows / WASD move · Space, Z or Enter use tools · X or Shift gravity pulse · R twice recalls to the checkpoint · Esc pauses. Gamepad and touch are supported.
