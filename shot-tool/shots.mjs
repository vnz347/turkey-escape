// Takes the 4 staged screenshots of Gobble Run with Playwright.
// Serves game/ locally, opens each ?shot= state, saves a JPEG.
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const entry = join(here, '..');
const gameDir = join(entry, 'game');
const shots = JSON.parse(readFileSync(join(entry, 'shots.json'), 'utf8'));
const outDir = join(entry, 'screenshots');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };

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
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
page.on('requestfailed', (r) => errors.push('reqfail ' + r.url()));

for (const s of shots) {
  await page.goto(`http://127.0.0.1:${port}/index.html${s.query}`, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const buf = await page.screenshot({ type: 'jpeg', quality: 85 });
  writeFileSync(join(outDir, s.name), buf);
  console.log(s.name, buf.length, 'bytes');
}

console.log('console/page errors:', errors.length ? errors : 'none');
await browser.close();
server.close();
