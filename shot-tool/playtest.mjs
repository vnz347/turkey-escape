// Interactive Playwright playtest of Gobble Run:
// 1) autoplay run — drives the game, checks score/distance grow, no errors.
// 2) idle run — no input, the turkey should stumble 3 times and get caught.
// 3) warp run — starts near the end, autopilot should reach ESCAPED.
// Fails (exit 1) on any console/page error, failed request, or bad outcome.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const gameDir = join(here, '..', 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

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
let failed = false;
async function newPage() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push('reqfail ' + r.url()));
  page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1')) errors.push('external ' + r.url()); });
  return { page, errors };
}
const state = (page) => page.evaluate(() => ({
  state: window.__gobble.state,
  score: window.__gobble.score,
  distance: window.__gobble.distance,
  lives: window.__gobble.lives,
  gap: window.__gobble.farmerGap,
  entities: window.__gobble.entities,
}));

// --- Test 1: autoplay run for 20 s ---
{
  const { page, errors } = await newPage();
  await page.goto(`http://127.0.0.1:${port}/index.html?autoplay=1&seed=1`, { waitUntil: 'load' });
  await page.keyboard.press('Space');
  await page.waitForTimeout(20000);
  const s = await state(page);
  console.log('test1 autoplay 20s:', JSON.stringify(s));
  if (s.state !== 'playing') { console.log('FAIL test1: not playing'); failed = true; }
  if (s.distance < 150) { console.log('FAIL test1: distance too small'); failed = true; }
  if (s.score < 150) { console.log('FAIL test1: score too small'); failed = true; }
  if (errors.length) { console.log('FAIL test1 errors:', errors); failed = true; }
  // Pause / resume via P.
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  const paused = await state(page);
  if (paused.state !== 'paused') { console.log('FAIL test1: pause did not work'); failed = true; }
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(300);
  const resumed = await state(page);
  if (resumed.state !== 'playing') { console.log('FAIL test1: resume did not work'); failed = true; }
  await page.close();
}

// --- Test 2: idle run, no input — should end CAUGHT ---
{
  const { page, errors } = await newPage();
  await page.goto(`http://127.0.0.1:${port}/index.html?seed=1`, { waitUntil: 'load' });
  await page.keyboard.press('Space');
  await page.waitForTimeout(500); // let the game loop consume the start
  let s = await state(page);
  for (let i = 0; i < 40 && (s.state === 'playing' || s.state === 'title'); i++) {
    await page.waitForTimeout(1000);
    s = await state(page);
  }
  console.log('test2 idle:', JSON.stringify(s));
  if (s.state !== 'caught') { console.log('FAIL test2: expected caught, got ' + s.state); failed = true; }
  if (errors.length) { console.log('FAIL test2 errors:', errors); failed = true; }
  // Restart via R.
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(500);
  const r = await state(page);
  if (r.state !== 'playing' || r.lives !== 3) { console.log('FAIL test2: restart did not work', JSON.stringify(r)); failed = true; }
  await page.close();
}

// --- Test 3: warp near the end, autopilot should ESCAPE ---
{
  const { page, errors } = await newPage();
  await page.goto(`http://127.0.0.1:${port}/index.html?autoplay=1&seed=1&warp=1420`, { waitUntil: 'load' });
  await page.keyboard.press('Space');
  await page.waitForTimeout(500); // let the game loop consume the start
  let s = await state(page);
  for (let i = 0; i < 45 && (s.state === 'playing' || s.state === 'title'); i++) {
    await page.waitForTimeout(1000);
    s = await state(page);
  }
  console.log('test3 warp escape:', JSON.stringify(s));
  if (s.state !== 'escaped') { console.log('FAIL test3: expected escaped, got ' + s.state); failed = true; }
  if (errors.length) { console.log('FAIL test3 errors:', errors); failed = true; }
  await page.close();
}

await browser.close();
server.close();
console.log(failed ? 'PLAYTEST FAILED' : 'PLAYTEST PASSED');
process.exit(failed ? 1 : 0);
