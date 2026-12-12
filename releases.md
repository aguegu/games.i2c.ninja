# Releases

## 0.1.1

- **Published on GitHub Pages** at games.i2c.ninja, as i2c.ninja: every
  push to `main` lints, tests, builds and runs the smoke test (the runner's
  Chrome) before it deploys (`.github/workflows/pages.yml`); `404.html` is
  the app, so any game's page opens directly (`scripts/spa404.mjs`).
- **The icon in the header**, before the name.
- **Updates** (npm-check-updates): Vue 3.5.47, Vue Router 5.7.1, Vite
  8.4.2, Tailwind 4.3.5, ESLint 10.17.0 and its plugins, atiic 1.9.2.
  `@stylistic/eslint-plugin` stays on 5: its 6 deprecates a rule of the
  lint config i2c.ninja shares, so it goes with i2c.ninja.

## 0.1.0

- **The platform**: Vite, Vue, Vue Router and Tailwind as i2c.ninja,
  Three.js for 3D games; PolyForm Noncommercial, as i2c.ninja.
- **Games by folder**: `src/games/<slug>/` (`meta.js`, `GameScreen.vue`)
  is a card on the home page and a page at `/<slug>`; a `_slug` folder a
  page without a card. `meta.js` checked (`src/games/registry.js`).
- **One page round every game** (`src/views/GamePage.vue`): the title,
  connecting a sensor (i2c.ninja's bridge code: MCP2221A, CH347/CH341, a
  Dart over Bluetooth), the controls hint, full screen; the game gets
  `control.read()`, the tilt from the sensor or the arrow keys/WASD alike,
  and best results per game in the browser (`src/lib/scores.js`).
- **`?fake`**: a fake MPU-6050 tilting in a slow circle, for playing and
  testing without a sensor.
- **The icon**: [game](https://iconscout.com/icons/game) by
  [Piqo Studio](https://iconscout.com/contributors/piqodesign) on
  [IconScout](https://iconscout.com), credited in the footer, the README
  and `CREDITS.md`; every size made from its SVG by `scripts/icons.py`
  (the favicons as it is, the app icons on the theme's dark).
- **A PWA**, as i2c.ninja: a manifest, a
  Workbox service worker precaching the app (pages network first, the app
  shell offline), registered on games.i2c.ninja only, a reload offered
  when a new release is ready.
- **A tiny demo, the spirit level**: keep the bubble in the ring.
- **Checks**: lint, unit tests (`node --test`), and `npm run smoke`, the
  built site in headless Chromium: every game with the fake sensor, then
  the PWA (installed, and offline the home page and a game open).
- **Skills** for whoever builds the games: `add-a-game`, `check-a-game`
  (`.claude/skills/`), and `CLAUDE.md`.
