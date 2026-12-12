// GitHub Pages answers a path it has no file for with 404.html: make that
// the app (index.html), so /level and every other page opens when visited
// directly or reloaded; the router then shows the page asked for
import { copyFileSync } from 'node:fs';

const DIST = new URL('../dist/', import.meta.url);
copyFileSync(new URL('index.html', DIST), new URL('404.html', DIST));
console.log('spa404: dist/404.html = index.html');
