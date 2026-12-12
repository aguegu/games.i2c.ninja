import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { bestOf, offerBest } from '../src/lib/scores.js';

beforeEach(() => {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
});

test('a time: lower is better', () => {
  assert.equal(bestOf('maze', '1'), undefined);
  assert.equal(offerBest('maze', '1', 12.5), true);
  assert.equal(offerBest('maze', '1', 13), false);
  assert.equal(offerBest('maze', '1', 9), true);
  assert.equal(bestOf('maze', '1'), 9);
});

test('points: higher is better; games and keys apart', () => {
  offerBest('level', 'held', 3, { lower: false });
  assert.equal(offerBest('level', 'held', 2, { lower: false }), false);
  offerBest('maze', '1', 20);
  assert.equal(bestOf('level', 'held'), 3);
  assert.equal(bestOf('maze', '2'), undefined);
});

test('no storage: nothing kept, nothing thrown', () => {
  delete globalThis.localStorage;
  assert.equal(bestOf('maze', '1'), undefined);
  assert.equal(offerBest('maze', '1', 5), true);
});
