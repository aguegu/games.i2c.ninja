# games.i2c.ninja

A site of games played by tilting an I2C sensor (an MPU-6050 or MPU-6500
on a USB-to-I2C bridge, or on a Dart over Bluetooth), or with the arrow
keys. A PWA: it works offline once visited. A sister of i2c.ninja, on the
same drivers (atiic). Vue, Vue Router, Tailwind, Vite; Three.js for 3D
games. Licence: PolyForm Noncommercial.

## Where things are

- `src/games/<slug>/`: one game each (`meta.js`, `GameScreen.vue`, its own
  logic); `src/games/level/` is the demo and the example to copy.
- `src/games/registry.js`: reads and checks the games (plain JS, used by
  Node too); `src/games/index.js`: the site's list, through Vite's
  `import.meta.glob`.
- `src/views/GamePage.vue`: the page round every game (title, sensor,
  hint, full screen).
- `src/lib/useControl.js`: the tilt a game reads; `useTilt.js`: the
  sensor; `dongle.js`: the bridges (i2c.ninja's, kept the same);
  `fakeImu.js`: `?fake`; `scores.js`: best results; `theme.js`,
  `fullscreen.js`: i2c.ninja's.
- `assets/icon/game.svg` → `scripts/icons.py` (rsvg-convert) → every icon
  in `public/`; the icon is Piqo Studio's (`CREDITS.md`): keep its credit
  in the footer.
- `scripts/smoke.mjs`: the headless browser check, the PWA's offline too.
- The PWA: `public/site.webmanifest`, `scripts/sw.mjs` (Workbox, run after
  `vite build`), `src/lib/pwa.js` (registers on games.i2c.ninja only, and
  offers a reload when a new release is ready). Both i2c.ninja's.

## Skills

- `add-a-game`: making a new game on the platform.
- `check-a-game`: lint, tests, build and the smoke test, before calling a
  change done.

## Rules

- A game reads the tilt through `control.read()` only, never the sensor.
- Every change: `npm run lint`, `npm test`, `npm run build`,
  `npm run smoke` all pass, and the screenshots looked at.
- Nothing from other people's games without a licence that allows it.
- Note each change in `releases.md`; the version in `package.json`.
- Branches, as i2c.ninja: work on `next`; a release bumps `package.json`
  and `releases.md`, passes every check, then fast-forwards `main` to
  `next`. The repo is public.
- A push to `main` deploys to https://games.i2c.ninja (GitHub Pages,
  `.github/workflows/pages.yml`, after lint, tests, build and smoke).
- Push and releases only on the owner's go.
