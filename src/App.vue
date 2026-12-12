<script setup>
// The frame round every page: a header (home, i2c.ninja, light/dark), a
// footer, and the offer to reload when a new release is ready (lib/pwa.js)
import { useTheme } from './lib/theme.js';
import { updateReady, applyUpdate } from './lib/pwa.js';
import { version } from '../package.json';

const { dark, toggle } = useTheme();
</script>

<template>
  <div class="flex min-h-screen flex-col bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100">
    <header class="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div class="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <RouterLink to="/" class="flex items-center gap-1.5 text-lg font-bold"><img src="/favicon.svg" alt="" class="h-7 w-7">games.i2c.ninja</RouterLink>
        <span class="flex-1" />
        <a href="https://i2c.ninja/" class="text-sm text-slate-500 hover:text-emerald-600 dark:text-slate-400">i2c.ninja</a>
        <button type="button" class="-mr-1 rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100" :title="dark ? 'Light mode' : 'Dark mode'" :aria-label="dark ? 'Switch to light mode' : 'Switch to dark mode'" @click="toggle">
          <svg viewBox="0 0 20 20" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
            <g v-if="dark"><circle cx="10" cy="10" r="3.5" /><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" /></g>
            <path v-else d="M16.5 12.5A7 7 0 0 1 7.5 3.5a7 7 0 1 0 9 9z" />
          </svg>
        </button>
      </div>
    </header>
    <RouterView class="flex-1" />
    <footer class="mx-auto w-full max-w-5xl px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
      games.i2c.ninja {{ version }} · drivers by <a href="https://github.com/aguegu/atiic" class="underline">atiic</a>
      · icon: <a href="https://iconscout.com/icons/game" class="underline" target="_blank" rel="noopener">game</a>
      by <a href="https://iconscout.com/contributors/piqodesign" class="underline" target="_blank" rel="noopener">Piqo Studio</a>
      on <a href="https://iconscout.com" class="underline" target="_blank" rel="noopener">IconScout</a>
    </footer>
    <div v-if="updateReady" class="fixed right-4 bottom-4 z-30 flex items-center gap-3 rounded-xl bg-slate-800 px-4 py-3 text-sm text-white shadow-lg" role="status">
      A new version of games.i2c.ninja is ready.
      <button type="button" class="rounded-lg bg-emerald-600 px-3 py-1.5 font-medium hover:bg-emerald-700" @click="applyUpdate">Reload</button>
    </div>
  </div>
</template>
