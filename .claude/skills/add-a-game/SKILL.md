---
name: add-a-game
description: Add a new game to games.i2c.ninja (a folder under src/games/ with meta.js and GameScreen.vue), played by tilting an I2C sensor or with the arrow keys. Use when asked to make, start or scaffold a game on this site.
---

# Add a game

A game is a folder, `src/games/<slug>/`. The site finds it by itself
(`src/games/index.js`): a card on the home page, a page at `/<slug>`. The
page around the game (`src/views/GamePage.vue`) already does the title,
connecting a sensor, the controls hint, full screen and errors. The game
only plays.

The spirit level (`src/games/level/`) is the example: copy it.

## Steps

1. **Pick the slug**: lowercase words joined by `-` (`marble-maze`). A slug
   starting with `_` (`_marble-maze`) gets a page but no card: use that
   while the game isn't ready, and rename the folder when it is.
2. **Copy** `src/games/level/` to `src/games/<slug>/`.
3. **`meta.js`**: the default export `{ name, note, order, controls }`.
   `name` is the page title and card, `note` one line on the card, `order`
   the place on the home page (low first; the demo is 100), `controls`
   `['tilt']` (the only kind so far: `src/games/registry.js` refuses others).
4. **`GameScreen.vue`**: the game. It gets three props:
   - `control`: `control.read()` returns the tilt now, `{ x, y }` in g, x
     right and y down the screen, each within ±0.6 (`MAX_TILT_G`). Read it
     once a frame. It's the sensor's while one is connected, else the arrow
     keys' and WASD's (±0.3, `KEY_TILT_G`): the game doesn't know which.
   - `slug`: the game's, for `lib/scores.js`: `bestOf(slug, key)` and
     `offerBest(slug, key, value, { lower })` (a time: `lower: true`;
     points: `lower: false`). `key` is the game's own (a level, a mode).
   - `full`: true while full screen; fill the screen then.
5. **Draw and loop on your own**: a 2D canvas (as the demo) or Three.js
   (a dependency already) for 3D. Run the frame loop with
   `requestAnimationFrame`, cap a frame's time step (the demo: 0.05 s, so a
   tab in the background doesn't jump), and stop the loop and free the
   renderer in `onBeforeUnmount`.
6. **Keep the logic testable**: rules, physics and levels in plain `.js`
   files beside the screen, with no Vue or DOM, tested in
   `test/<slug>.test.js` (`node --test`). Seed anything random, so a level
   is the same every time and a test can prove it can be finished.
7. **Follow the theme**: light or dark as `lib/theme.js` sets it
   (`data-theme` on `<html>`, else the device's): the demo's `draw()` shows
   how to read it for a canvas. Use Tailwind for anything outside it.
8. **Keep it offline-ready**: the site is a PWA; everything the build
   puts in `dist/` (scripts, styles, images, `.js`/`.css`/`.svg`/`.png`)
   is precached, so a game works offline once visited. Load nothing from
   other sites at run time; put assets in the game's folder and import
   them, so the build bundles them. Sounds or other file types: add their
   extension to `scripts/sw.mjs`'s `globPatterns`.
9. **Check it**: the `check-a-game` skill.
10. **Note it** in `releases.md` under the next version.

## The tilt, physically

The sensor (an MPU-6050 or MPU-6500) is held flat, chip face up, its x
arrow pointing away from the player. Its accelerometer reads the support's
push, so `lib/useControl.js` turns it into the gravity left in the board's
plane: dip the board's top edge and `y < 0` (things roll up the screen),
dip its left edge and `x < 0`. Don't read the sensor yourself: always
`control.read()`, so keys and sensor stay the same to the game.

## Don'ts

- No code, art, sounds or look from other people's games without a licence
  that allows it (Schematik Skyflight, for one, has none: it is not ours to
  copy). Credit anything used under a licence (CC0, CC BY) in the game's
  folder.
- Don't change `src/lib/dongle.js` for a game: it's i2c.ninja's, kept the
  same.
- Don't add a game-only dependency without asking.
