// What a tilt game reads each frame: the board's tilt as the gravity left in
// its plane, { x, y } in g, x right and y down the screen, from a sensor
// while one is connected, else from the arrow keys (and WASD). The sensor is
// held flat, chip face up, its x arrow away from the player (i2c.ninja's
// lib/tilt.js holds a board so); a top edge dipped reads y < 0.
import { onMounted, onBeforeUnmount } from 'vue';

export const MAX_TILT_G = 0.6; // more tilt than this counts as this
export const KEY_TILT_G = 0.3;
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };

const clamp = (v) => Math.max(-MAX_TILT_G, Math.min(MAX_TILT_G, v));

// the sensor's accelerometer (g, the chip's axes) as the tilt: it reads the
// support's push, so a top edge dipped (the chip's x < 0) gives y < 0
export const tiltOfAccel = (ax, ay) => ({ x: clamp(ay), y: clamp(ax) });

// the keys held as the tilt
export const tiltOfKeys = (held) => ({
  x: (held.has('right') ? KEY_TILT_G : 0) - (held.has('left') ? KEY_TILT_G : 0),
  y: (held.has('down') ? KEY_TILT_G : 0) - (held.has('up') ? KEY_TILT_G : 0),
});

// tilt: a useTilt(); returns { read }, read() the tilt now
export function useControl(tilt) {
  const held = new Set();
  const onKey = (e) => {
    const k = KEYS[e.key];
    if (!k || e.target.closest?.('input, textarea, select')) return;
    e.preventDefault();
    if (e.type === 'keydown') held.add(k);
    else held.delete(k);
  };
  const onBlur = () => held.clear();
  onMounted(() => {
    addEventListener('keydown', onKey);
    addEventListener('keyup', onKey);
    addEventListener('blur', onBlur);
  });
  onBeforeUnmount(() => {
    removeEventListener('keydown', onKey);
    removeEventListener('keyup', onKey);
    removeEventListener('blur', onBlur);
  });
  const read = () => (tilt.state.value === 'running' ? tiltOfAccel(tilt.accel.x, tilt.accel.y) : tiltOfKeys(held));
  return { read };
}
