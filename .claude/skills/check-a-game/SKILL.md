---
name: check-a-game
description: Check games.i2c.ninja before calling a change done: lint, unit tests, build, then the headless browser smoke test that opens every game with the fake sensor. Use after adding or changing a game or the platform.
---

# Check a game

Run all four; each must pass. A build that succeeds proves nothing about a
page that shows the wrong thing: the smoke test is the one that does.

```
npm run lint
npm test
npm run build
npm run smoke
```

## What `npm run smoke` does

`scripts/smoke.mjs` serves `dist/` (Vite's preview), opens Chromium
headless and:

- checks the home page lists every game not hidden;
- opens every game's page (hidden ones too) with `?fake`, holds the right
  arrow, clicks **Connect a sensor**, and waits for "readings/s";
- fails on any page error or console error;
- then, as the live site (the preview reached as `games.i2c.ninja`, the
  only name the service worker registers on), checks the PWA: the service
  worker installs and takes the page, and offline the home page and a game
  still open;
- leaves screenshots in `$SHOTS` (default `/tmp`): `games-home.png`,
  `games-<slug>.png`. **Look at them**: a game can run and still draw
  nothing.

It needs a Chromium: `CHROMIUM=/path/to/chromium npm run smoke` (default
`/usr/bin/chromium`; `playwright-core` brings no browser). On a machine
without one, run it where there is one.

## The fake sensor

`?fake` on any page (never on the live sites: `src/lib/dongle.js`) makes
**Connect a sensor** open `src/lib/fakeImu.js` instead of a real bridge: an
MPU-6050 at 0x68, tilted in a slow circle (0.25 g, 8 s round), answering
atiic's driver as a real one does. Use it to watch a game react to a
sensor, by hand (`npm run dev`, then `/<slug>?fake`) or in the smoke test.

## A real sensor

Before a game is called finished, play it with a real one: an MPU-6050 or
MPU-6500 on a USB-to-I2C bridge (MCP2221A, CH347, CH341) or on a Dart over
Bluetooth, in a Chromium browser. Setting a bridge up is on
[i2c.ninja's Get started](https://i2c.ninja/get-started). Hold it chip face
up, x arrow away from you; tilting it should move the game the way the
arrow keys do.
