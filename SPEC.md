# Flag Fade

Implementation notes for the `flag-fade.spec.v1` package.

- Static package contract: `daily-game.config.json`, `dist/runtime/index.js`, `src/GameView.svelte`, `content/manifest.json`, and `content/puzzles`.
- Resolver: 1000-entry static pool starting `2026-01-01`.
- Fixture: Japan on `2026-05-22`, with Canada, Bangladesh, Indonesia, South Korea, Brazil, Palau, France, Germany, and United States as valid wrong candidates.
- Public selectors: the view exposes the shared required selectors plus `flag-image`, `flag-stage-label`, `flag-color-feedback`, `flag-continent-feedback`, `flag-design-feedback`, and `flag-similar-feedback`.
