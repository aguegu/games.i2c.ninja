import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tiltOfAccel, tiltOfKeys, MAX_TILT_G, KEY_TILT_G } from '../src/lib/useControl.js';

test('flat: no tilt', () => {
  assert.deepEqual(tiltOfAccel(0, 0), { x: 0, y: 0 });
  assert.deepEqual(tiltOfKeys(new Set()), { x: 0, y: 0 });
});

test('top edge dipped (chip x < 0): up the screen; left edge dipped (chip y < 0): left', () => {
  assert.ok(tiltOfAccel(-0.2, 0).y < 0);
  assert.ok(tiltOfAccel(0, -0.2).x < 0);
});

test('the keys tilt the same way as the sensor', () => {
  assert.deepEqual(tiltOfKeys(new Set(['up'])), { x: 0, y: -KEY_TILT_G });
  assert.deepEqual(tiltOfKeys(new Set(['left', 'down'])), { x: -KEY_TILT_G, y: KEY_TILT_G });
  assert.deepEqual(tiltOfKeys(new Set(['left', 'right'])), { x: 0, y: 0 });
});

test('more tilt than the most counts as the most', () => {
  assert.deepEqual(tiltOfAccel(-3, 3), { x: MAX_TILT_G, y: -MAX_TILT_G });
});
