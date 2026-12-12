// The site in a real browser, headless: serves dist/ (vite preview), opens
// the home page, then every game's page (hidden ones too) with ?fake,
// connects the fake sensor, holds an arrow key, and fails on any page error
// or a game that doesn't run; then, as the live site, that it works
// offline once visited (the PWA). Screenshots to SHOTS (default /tmp).
//
//   npm run build && npm run smoke
//   CHROMIUM=/usr/bin/chromium npm run smoke   (playwright-core brings no browser)
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { ALL_GAMES } from './games.mjs';

const CHROMIUM = process.env.CHROMIUM ?? '/usr/bin/chromium';
const SHOTS = process.env.SHOTS ?? '/tmp';
const RUN_MS = 1500;
const LIVE_HOST = 'games.i2c.ninja';

// on 127.0.0.1 (the live name is mapped there below), the live name allowed
const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: false, allowedHosts: [LIVE_HOST] }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0].replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
let failed = 0;
const check = (ok, what) => {
  console.log(`${ok ? 'ok    ' : 'FAIL  '} ${what}`);
  if (!ok) failed++;
};

try {
  await page.goto(`${base}/`);
  const cards = await page.locator('main a').allTextContents();
  for (const g of ALL_GAMES.filter((x) => !x.hidden)) check(cards.some((c) => c.includes(g.name)), `home lists ${g.name}`);
  await page.screenshot({ path: `${SHOTS}/games-home.png` });

  for (const g of ALL_GAMES) {
    await page.goto(`${base}${g.to}?fake`);
    check(await page.locator('h1', { hasText: g.name }).isVisible(), `${g.to} opens`);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(RUN_MS / 2);
    await page.keyboard.up('ArrowRight');
    await page.getByRole('button', { name: 'Connect a sensor' }).click();
    const running = await page.getByText(/readings\/s/).waitFor({ timeout: 10000 }).then(() => true, () => false);
    check(running, `${g.to} reads the fake sensor`);
    await page.waitForTimeout(RUN_MS);
    await page.screenshot({ path: `${SHOTS}/games${g.to.replace('/', '-')}.png` });
  }
  check(!errors.length, `no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);

  // the PWA: the service worker registers on the live site's name only
  // (lib/pwa.js), so the preview is reached as games.i2c.ninja (mapped to
  // it, and taken as a secure origin); once it controls the page, offline
  // still opens the home page and a game
  const port = new URL(base).port;
  const site = `http://${LIVE_HOST}:${port}`;
  const pwa = await chromium.launch({
    executablePath: CHROMIUM,
    args: [`--host-resolver-rules=MAP ${LIVE_HOST} 127.0.0.1`, `--unsafely-treat-insecure-origin-as-secure=${site}`],
  });
  try {
    const ctx = await pwa.newContext();
    const p = await ctx.newPage();
    await p.goto(`${site}/`);
    const controlled = await p.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 }).then(() => true, () => false);
    check(controlled, 'the service worker installs and takes the page');
    await ctx.setOffline(true);
    await p.reload();
    const game = ALL_GAMES.find((x) => !x.hidden);
    check(await p.locator('main a', { hasText: game.name }).isVisible(), 'offline: the home page opens');
    await p.goto(`${site}${game.to}`);
    check(await p.locator('h1', { hasText: game.name }).isVisible({ timeout: 5000 }), `offline: ${game.to} opens`);
  } finally {
    await pwa.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
process.exit(failed ? 1 : 0);
