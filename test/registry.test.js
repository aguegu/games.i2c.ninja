import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readGames } from '../src/games/registry.js';

const game = (over = {}) => ({ default: { name: 'A game', note: 'one line', order: 1, controls: ['tilt'], ...over } });

test('a folder is a game: its slug, page and order', () => {
  const games = readGames({ './b-game/meta.js': game({ order: 2, name: 'B' }), './a/meta.js': game({ order: 1, name: 'A' }) });
  assert.deepEqual(games.map((g) => [g.slug, g.to, g.hidden]), [['a', '/a', false], ['b-game', '/b-game', false]]);
});

test('a folder starting with _ has a page but is hidden', () => {
  const [g] = readGames({ './_draft/meta.js': game() });
  assert.equal(g.to, '/_draft');
  assert.equal(g.hidden, true);
});

test('the same order: by name', () => {
  const games = readGames({ './z/meta.js': game({ name: 'Zed' }), './y/meta.js': game({ name: 'Ann' }) });
  assert.deepEqual(games.map((g) => g.name), ['Ann', 'Zed']);
});

test('a bad game is refused, saying why', () => {
  assert.throws(() => readGames({ './Bad_Name/meta.js': game() }), /slug/);
  assert.throws(() => readGames({ './a/meta.js': game({ name: '' }) }), /no name/);
  assert.throws(() => readGames({ './a/meta.js': game({ order: undefined }) }), /no order/);
  assert.throws(() => readGames({ './a/meta.js': game({ controls: ['joystick'] }) }), /controls/);
  assert.throws(() => readGames({ './a/meta.js': game({ controls: [] }) }), /controls/);
});

test('the demo reads as a game, on the home page', async () => {
  const meta = await import('../src/games/level/meta.js');
  const [g] = readGames({ './level/meta.js': meta });
  assert.equal(g.to, '/level');
  assert.equal(g.hidden, false);
});
