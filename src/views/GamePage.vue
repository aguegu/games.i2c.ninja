<script setup>
// Every game's page: its title, the sensor's connect control and status, the
// controls hint, full screen, and the game itself below, given what it
// needs as props:
//   slug     the game's (for its best results: lib/scores.js)
//   control  { read }: the tilt now (lib/useControl.js), read each frame
//   full     true while full screen (the game fills the screen then)
import { computed, defineAsyncComponent, ref } from 'vue';
import ConnectButton from '../components/ConnectButton.vue';
import { useTilt } from '../lib/useTilt.js';
import { useControl } from '../lib/useControl.js';
import { canConnect } from '../lib/dongle.js';
import { canFullscreen, useFullscreen } from '../lib/fullscreen.js';
import { gameView } from '../games/index.js';

const props = defineProps({ game: { type: Object, required: true } });

const Game = defineAsyncComponent(gameView(props.game.slug));
const tilt = useTilt();
const control = useControl(tilt);
const stage = ref(null);
const { full, toggle } = useFullscreen(stage);
const hint = computed(() => (tilt.state.value === 'running'
  ? 'Tilt the sensor: chip face up, its x arrow away from you.'
  : 'Arrow keys or WASD tilt it; or connect a sensor.'));
const button = 'rounded-lg px-3 py-1.5 text-sm ring-1 ring-slate-300 hover:bg-slate-100 dark:ring-slate-600 dark:hover:bg-slate-800';
</script>

<template>
  <main class="mx-auto flex w-full max-w-5xl flex-col gap-3 p-4">
    <div class="flex flex-wrap items-center gap-3">
      <h1 class="text-2xl font-bold">{{ game.name }}</h1>
      <span class="flex-1" />
      <template v-if="canConnect">
        <ConnectButton v-if="tilt.state.value === 'idle'" @connect="tilt.connect">Connect a sensor</ConnectButton>
        <span v-else-if="tilt.state.value === 'connecting'" class="text-sm text-slate-500 dark:text-slate-400">Connecting…</span>
        <template v-else>
          <span class="text-sm text-slate-500 dark:text-slate-400">{{ tilt.chipName.value }}, {{ Math.round(tilt.rate.value) }} readings/s</span>
          <button type="button" :class="button" @click="tilt.disconnect">Disconnect</button>
        </template>
      </template>
      <button v-if="canFullscreen" type="button" :class="button" @click="toggle">{{ full ? 'Exit full screen' : 'Full screen' }}</button>
    </div>
    <p v-if="tilt.failure.value" class="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      <b>{{ tilt.failure.value.title }}</b> {{ tilt.failure.value.detail }}
      <span v-if="tilt.failure.value.error" class="block font-mono text-xs opacity-70">{{ tilt.failure.value.error }}</span>
    </p>
    <p class="text-sm text-slate-500 dark:text-slate-400">{{ hint }}</p>
    <div ref="stage" :class="full ? 'flex h-full w-full bg-slate-50 dark:bg-slate-900' : 'relative'">
      <Game :slug="game.slug" :control="control" :full="full" class="w-full" />
    </div>
  </main>
</template>
