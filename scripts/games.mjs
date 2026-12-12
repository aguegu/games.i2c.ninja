// The games as the site sees them (src/games/registry.js), read in Node:
// Vite's import.meta.glob isn't there, so the folders are listed here
import { readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readGames } from '../src/games/registry.js';

const dir = new URL('../src/games/', import.meta.url);
const modules = {};
for (const e of await readdir(dir, { withFileTypes: true })) {
  const meta = new URL(`${e.name}/meta.js`, dir);
  if (e.isDirectory() && existsSync(meta)) modules[`./${e.name}/meta.js`] = await import(pathToFileURL(meta.pathname).href);
}
export const ALL_GAMES = readGames(modules);
