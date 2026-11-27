// Debug: run the autopilot and log every hit with the surrounding state.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const gameDir = join(here, '..', 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const path = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = join(gameDir, path === '/' ? 'index.html' : path);
  if (!file.startsWith(gameDir) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({
  executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1187/chrome-linux/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`http://127.0.0.1:${port}/index.html?autoplay=1&seed=1`, { waitUntil: 'load' });
await page.keyboard.press('Space');
let lastLives = 3;
for (let i = 0; i < 120; i++) {
  await page.waitForTimeout(150);
  const s = await page.evaluate(() => ({
    state: window.__gobble.state,
    d: +window.__gobble.distance.toFixed(1),
    lives: window.__gobble.lives,
    t: window.__gobble.turkey,
    ents: window.__gobble.ents.filter((e) => e.x > 100 && e.x < 1400),
  }));
  if (s.lives < lastLives) {
    console.log(`HIT at ${s.d}m lives ${lastLives}->${s.lives} turkey=${JSON.stringify(s.t)} ents=${JSON.stringify(s.ents)}`);
    lastLives = s.lives;
  }
  if (s.state !== 'playing') {
    console.log(`END state=${s.state} d=${s.d} lives=${s.lives}`);
    break;
  }
}
await browser.close();
server.close();
