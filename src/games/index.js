// The site's games: every src/games/<slug>/ folder, through Vite's
// import.meta.glob (a plain call: Vite rewrites it at build time), read by
// registry.js's readGames (which Node can use alone: scripts/games.mjs)
import { readGames } from './registry.js';

// every game, hidden ones too (each gets a page)
export const ALL_GAMES = readGames(import.meta.glob('./*/meta.js', { eager: true }));
// the home page's games
export const GAMES = ALL_GAMES.filter((g) => !g.hidden);
// each game's screen, loaded when its page opens
const screens = import.meta.glob('./*/GameScreen.vue');
export const gameView = (slug) => screens[`./${slug}/GameScreen.vue`];
