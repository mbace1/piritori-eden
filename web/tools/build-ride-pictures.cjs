#!/usr/bin/env node
// The loops the map shows while he rides (art/v3/rides/), filmed from
// art-src/ride/ on our own clock. See the README there.
//   NODE_PATH=$(npm root -g) node web/tools/build-ride-pictures.cjs [night|day|metro]
// Needs Playwright's Chromium and ffmpeg; about a minute each without a graphics card.
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.join(ROOT, 'art/v3/rides'), FPS = 24, SECONDS = 4, BLEND = .5;
const NAME = { night: 'tram-night', day: 'tram-day', metro: 'metro' }, MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const server = http.createServer((req, res) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0]))); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
async function shoot(browser, base, mode) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ride-${mode}-`)), page = await browser.newPage({ viewport: { width: 960, height: 576 } });
  page.on('pageerror', e => { console.error(mode, e.message); process.exitCode = 1; });
  await page.goto(`${base}/art-src/ride/ride.html?m=${mode}`); await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  if (process.env.STILL) { await page.evaluate(() => view(2.2)); await page.screenshot({ path: `${process.env.STILL}-${mode}.png` }); return page.close(); }
  for (let i = 0; i < (SECONDS + BLEND) * FPS; i++) { await page.evaluate(t => view(t), 1 + i / FPS); await page.screenshot({ path: path.join(dir, `${String(i).padStart(3, '0')}.png`) }); }
  await page.close();
  // The end melts into the beginning, so the loop has no seam.
  const file = path.join(OUT, `${NAME[mode]}.mp4`), run = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, '%03d.png'), '-filter_complex', `[0]scale=800:480:flags=lanczos,split[a][b];[a]trim=start=${BLEND}:end=${SECONDS + BLEND},setpts=PTS-STARTPTS[main];[b]trim=end=${BLEND},setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=${BLEND}:offset=${SECONDS - BLEND},format=yuv420p[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '28', '-preset', 'veryslow', '-movflags', '+faststart', '-an', file]);
  if (run.status) throw Error(String(run.stderr)); fs.rmSync(dir, { recursive: true, force: true }); console.log(`${NAME[mode]}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}
server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(OUT, { recursive: true });
  for (const mode of process.argv[2] ? [process.argv[2]] : Object.keys(NAME)) await shoot(browser, `http://127.0.0.1:${server.address().port}`, mode);
  await browser.close(); server.close();
});
