// Renders store/edge/src/*.html into store/edge/images/*.png with headless Chrome.
//   node store/edge/render-images.mjs        (needs Google Chrome; macOS path below, or set CHROME_BIN)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const chromeBin = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JOBS = [
  ['logo', 300, 300, 'store-logo-300x300'],
  ['tile-small', 440, 280, 'promo-small-440x280'],
  ['tile-large', 1400, 560, 'promo-large-1400x560'],
  ['shot-1', 1280, 800, 'screenshot-1-1280x800'],
  ['shot-2', 1280, 800, 'screenshot-2-1280x800'],
  ['shot-3', 1280, 800, 'screenshot-3-1280x800'],
  ['shot-4', 1280, 800, 'screenshot-4-1280x800'],
  ['shot-5', 1280, 800, 'screenshot-5-1280x800'],
];
const port = 9500 + (process.pid % 400);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(join(here, 'images'), { recursive: true });
const chrome = spawn(chromeBin, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/tg-store-${process.pid}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
try {
  let page;
  for (let i = 0; i < 40 && !page; i += 1) {
    try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch { /* not up yet */ }
    if (!page) await sleep(250);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((r) => { id += 1; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  for (const [name, width, height, out] of JOBS) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `file://${join(here, 'src', `${name}.html`)}` });
    await sleep(1800);
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height, scale: 1 } });
    writeFileSync(join(here, 'images', `${out}.png`), Buffer.from(shot.data, 'base64'));
    console.log(`${out}.png`);
  }
  ws.close();
} finally {
  chrome.kill();
}
