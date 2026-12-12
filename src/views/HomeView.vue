<script setup>
// The games, each a card
import { GAMES } from '../games/index.js';
</script>

<template>
  <main class="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4">
    <h1 class="mt-2 text-2xl font-bold">Games</h1>
    <p class="leading-relaxed text-slate-500 dark:text-slate-400">
      Played with a sensor in your hand: an MPU-6050 or MPU-6500 on a
      USB-to-I²C bridge, or on a Dart over Bluetooth. Setting the bridge up
      is on <a href="https://i2c.ninja/get-started" class="text-emerald-700 underline dark:text-emerald-400">i2c.ninja's Get started</a>.
      No sensor? The arrow keys play too.
    </p>
    <p v-if="!GAMES.length" class="text-slate-500 dark:text-slate-400">The first game is on its way.</p>
    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <RouterLink v-for="g in GAMES" :key="g.to" :to="g.to" class="rounded-xl bg-white p-4 shadow-sm hover:ring-2 hover:ring-emerald-500 dark:bg-slate-800">
        <h2 class="font-semibold">{{ g.name }}</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">{{ g.note }}</p>
      </RouterLink>
    </div>
  </main>
</template>
