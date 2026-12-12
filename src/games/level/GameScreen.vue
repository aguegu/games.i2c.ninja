<script setup>
// The demo game, and the example to copy: a spirit level. Keep the bubble in the ring; the
// longest time held there is kept as the best. It shows what a game gets
// from its page (views/GamePage.vue) and how it uses it:
//   control.read()  the tilt now, { x, y } in g, read once a frame
//   slug            for lib/scores.js
//   full            true while full screen
// A game draws on its own (a canvas here; Three.js for a 3D one) and stops
// its frame loop when it's unmounted.
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { MAX_TILT_G } from '../../lib/useControl.js';
import { bestOf, offerBest } from '../../lib/scores.js';

const props = defineProps({
  slug: { type: String, required: true },
  control: { type: Object, required: true },
  full: { type: Boolean, default: false },
});

const RING = 0.15; // of the level's radius: the ring the bubble is kept in
const canvas = ref(null);
const held = ref(0); // seconds in the ring now
const best = ref(bestOf(props.slug, 'held') ?? 0);
let frame = 0;
let last = 0;

function draw(t) {
  const c = canvas.value;
  const w = (c.width = c.clientWidth * devicePixelRatio);
  const h = (c.height = c.clientHeight * devicePixelRatio);
  const g = c.getContext('2d');
  const r = Math.min(w, h) * 0.45;
  // the theme as the page has it (lib/theme.js): the header's pick, else the device's
  const theme = document.documentElement.dataset.theme;
  const dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  g.clearRect(0, 0, w, h);
  g.lineWidth = 2 * devicePixelRatio;
  g.strokeStyle = dark ? '#94a3b8' : '#64748b';
  for (const k of [1, RING]) {
    g.beginPath();
    g.arc(w / 2, h / 2, r * k, 0, 2 * Math.PI);
    g.stroke();
  }
  // the bubble rises: it goes the way the board is raised, against the tilt
  const bx = w / 2 - (t.x / MAX_TILT_G) * r, by = h / 2 - (t.y / MAX_TILT_G) * r;
  g.fillStyle = held.value > 0 ? '#10b981' : '#f59e0b';
  g.beginPath();
  g.arc(bx, by, r * 0.08, 0, 2 * Math.PI);
  g.fill();
}

function tick(now) {
  frame = requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - (last || now)) / 1000);
  last = now;
  const t = props.control.read();
  if (Math.hypot(t.x, t.y) / MAX_TILT_G < RING) {
    held.value += dt;
  } else if (held.value > 0) {
    if (offerBest(props.slug, 'held', held.value, { lower: false })) best.value = held.value;
    held.value = 0;
  }
  draw(t);
}

onMounted(() => { frame = requestAnimationFrame(tick); });
onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex gap-4 text-sm">
      <span class="font-mono">{{ held.toFixed(1) }} s</span>
      <span class="text-slate-500 dark:text-slate-400">best {{ best.toFixed(1) }} s</span>
    </div>
    <canvas ref="canvas" :class="full ? 'h-[calc(100vh-3rem)] w-full' : 'aspect-[4/3] w-full rounded-xl bg-white dark:bg-slate-800'" />
  </div>
</template>
