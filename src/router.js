// the home page, then a page for each game (src/games/index.js), then
// anything else back home
import { createRouter, createWebHistory } from 'vue-router';
import { ALL_GAMES } from './games/index.js';

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./views/HomeView.vue') },
    ...ALL_GAMES.map((game) => ({ path: game.to, component: () => import('./views/GamePage.vue'), props: { game } })),
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
