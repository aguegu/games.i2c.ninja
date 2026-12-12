# games.i2c.ninja

https://games.i2c.ninja

Games played with an I2C sensor in your hand, as a PWA that works offline once visited: tilt a board with an
MPU-6050 or MPU-6500 on it, over a USB-to-I²C bridge (an MCP2221A, a CH347
or a CH341) or a Dart over Bluetooth. A sister of [i2c.ninja](https://i2c.ninja/),
on the same drivers, [atiic](https://github.com/aguegu/atiic); setting a
bridge up is on i2c.ninja's [Get started](https://i2c.ninja/get-started).

## Run it

```
npm install
npm run dev        # then open the page; ?fake plays with a fake sensor
npm run lint
npm test
npm run build      # dist/
npm run smoke      # dist/ in headless Chromium: every game with ?fake, then offline
```

## Games

Each game is a folder, `src/games/<slug>/` (`meta.js` and
`GameScreen.vue`): the site lists it and gives it a page at `/<slug>`. The
spirit level (`src/games/level/`) is the demo and the example to copy. The
steps are in the skill [add-a-game](.claude/skills/add-a-game/SKILL.md),
the checks in [check-a-game](.claude/skills/check-a-game/SKILL.md);
[CLAUDE.md](CLAUDE.md) maps the code.

## Credits

The icon: [game](https://iconscout.com/icons/game) by
[Piqo Studio](https://iconscout.com/contributors/piqodesign) on
[IconScout](https://iconscout.com) ([CREDITS.md](CREDITS.md)).

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE), as i2c.ninja.
