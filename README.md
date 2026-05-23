# Daily Game Flag Fade

External game package for `JPrier/DailyGameHarness`.

Flag Fade asks players to identify a country from staged flag clues: palette, pixelated blocks, blur, design shapes, near-full, and full flag.

## Commands

```sh
npm run generate
npm run build
npm run test
```

The package is prebuilt: `dist/runtime/index.js`, `src/GameView.svelte`, `content/manifest.json`, puzzle JSON, and SVG assets are committed for direct harness consumption.

## Deterministic Fixture

The public E2E fixture is Japan on `2026-05-22`, selected by the static-pool resolver at `content/puzzles/v1/puzzle-0748.json`. The same Japan fixture is also available at `2026-01-01` through `puzzle-0431.json`.
