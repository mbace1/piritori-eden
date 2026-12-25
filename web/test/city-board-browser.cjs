// The map screen: Toko Move's board with Piritori's places on it, and a trip
// that is SEEN. Every trip here is planned and taken with the visible buttons;
// only the starting place of a run is set.
//   NODE_PATH=$(npm root -g) node web/test/city-board-browser.cjs [phone|wide|still]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => { let f = path.resolve(ROOT, `.${decodeURIComponent(req.url.split('?')[0])}`); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
let failed = 0; const ok = (name, good, why = '') => { if (!good) failed++; console.log(`  ${good ? 'ok  ' : 'FAIL'} ${name}${good ? '' : ` → ${why}`}`); };
const RUNS = { phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, wide: { viewport: { width: 1280, height: 800 } }, still: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' } };

async function run(browser, base, name) {
  const c = await browser.newContext(RUNS[name]), page = await c.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  const map = () => page.evaluate(() => window.__ptv3.map), state = () => page.evaluate(() => structuredClone(window.__ptv3.state));
  const press = sel => page.locator(sel).first()[RUNS[name].hasTouch ? 'tap' : 'click']();
  const stand = async (at, road, block = 2) => { await page.evaluate(([at, road, block]) => { const s = structuredClone(window.__ptv3.state); s.selectedAnchor = at; s.mode = 'route'; s.scheduleIndex = block; s.road = { journeys: 3, since: road ? 3 : 0, seen: [], pending: null, minutes: 0, minutesBlock: -1, last: null }; window.__ptv3.debug.setState(s); }, [at, road, block]); await page.waitForTimeout(100); await page.waitForFunction(() => window.__ptv3.map.atRest); };
  const go = async to => { await press(`[data-anchor-group="${to}"] .map-anchor-hit`); await press('[data-action="next-step"][data-step="go"], [data-action="next-step"][data-step="plan"]'); await press('[data-action="next-step"][data-step="commit"]'); };
  await page.goto(`${base}/web/?skip`); await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.road?.events?.length)); await press('#beginButton');
  await page.waitForFunction(() => window.__ptv3.map.drawn);

  // The board is painted, and every place sits on it where the world says.
  const seen = await page.evaluate(() => {
    const stage = document.querySelector('.map-stage').getBoundingClientRect(), cam = window.__ptv3.map.cam, d = Math.min(2, devicePixelRatio), canvas = document.querySelector('.city-ground'), g = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    const tones = new Set(); for (let i = 0; i < g.length; i += 4 * 97) tones.add(`${g[i] >> 4},${g[i + 1] >> 4},${g[i + 2] >> 4}`);
    const off = [...window.__ptv3.data.anchors.values()].map(a => { const r = document.querySelector(`[data-anchor-group="${a.id}"] .map-node-dot`).getBoundingClientRect(), x = stage.left + stage.width / 2 + (a.wgs84[1] * Math.cos(60.18 * Math.PI / 180) - cam.cx) * cam.sc / d, y = stage.top + stage.height / 2 - (a.wgs84[0] - cam.cy) * cam.sc / d; return Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); });
    const shown = [...document.querySelectorAll('.map-node:not(.unnamed) .map-node-label')].map(e => ({ text: e.textContent, r: e.getBoundingClientRect() })), dots = [...document.querySelectorAll('.map-node-dot')].map(e => e.getBoundingClientRect());
    const cross = []; shown.forEach((a, i) => shown.slice(i + 1).forEach(b => { const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (w > 3 && h > 6) cross.push(`${a.text} × ${b.text}`); }));
    return { tones: tones.size, off: Math.max(...off), cross, names: shown.length, size: Math.min(...shown.map(s => s.r.height)), out: document.documentElement.scrollWidth - innerWidth, stage: stage.height, lines: [...document.querySelectorAll('.map-line text')].map(e => e.textContent) };
  });
  ok(`${name}: the ground is painted`, seen.tones > 8, `${seen.tones} tones`);
  ok(`${name}: every place stands where the board says`, seen.off < 1.5, `${seen.off.toFixed(1)} px off`);
  ok(`${name}: names do not cross (${seen.names} shown)`, !seen.cross.length && seen.names >= 10, seen.cross.join(', '));
  ok(`${name}: the lines of 2003, by name`, [...new Set(seen.lines)].sort().join() === '1,3B,6,M', seen.lines.join());
  ok(`${name}: the map is most of the screen and never wider`, seen.stage > RUNS[name].viewport.height * .55 && seen.out <= 0, `${seen.stage} px, ${seen.out} over`);

  // A trip: decided at once, then shown, and it ends.
  await stand('siltasaari'); const before = await state(); await go('piritori');
  const moved = await state(); ok(`${name}: he is there the moment TRAVEL is pressed`, moved.selectedAnchor === 'piritori' && before.selectedAnchor === 'siltasaari');
  if (name === 'still') { ok('still: with less motion there is no ride to watch', !(await map()).travelling && !(await map()).view); }
  else {
    const spots = []; for (const end = Date.now() + 15000; Date.now() < end;) { const m = await map(); if (!m.travelling) break; spots.push([m.leg?.by ?? 'foot', ...m.at, m.view]); await page.waitForTimeout(60); }
    ok(`${name}: the trip is seen, by metro, and it ends`, spots.length > 3 && spots.some(s => s[0] === 'M') && !(await map()).travelling, JSON.stringify(spots.at(-1)));
    ok(`${name}: on the metro he looks out into the tunnel, and only then`, spots.some(s => s[3] === 'metro.mp4') && spots.every(s => !s[3] || s[3] === 'metro.mp4') && !(await map()).view, JSON.stringify(spots.map(s => s[3])));
    ok(`${name}: watching changed nothing`, JSON.stringify({ ...await state(), log: 0 }) === JSON.stringify({ ...moved, log: 0 }));
    // A tap ends it.
    await stand('siltasaari'); await go('harju'); await page.waitForFunction(() => window.__ptv3.map.view, null, { timeout: 8000 }).catch(() => {}); const seat = await map(), hour = await page.evaluate(() => window.__ptv3.data.content.schedule[window.__ptv3.state.scheduleIndex].block);
    ok(`${name}: from the tram he sees the city, by ${hour}`, seat.view === `tram-${hour === 'day' ? 'day' : 'night'}.mp4`, seat.view);
    const over = await page.evaluate(() => { const v = document.querySelector('.map-view').getBoundingClientRect(), a = document.querySelector('.map-aatami circle').getBoundingClientRect(); return a.bottom > v.top + 8 && a.right > v.left && a.left < v.right; });
    ok(`${name}: and it does not cover him`, !over); await press('.map-stage .map-anchor-hit[data-anchor="harju"]').catch(() => {});
    ok(`${name}: a tap goes straight to the end`, !(await map()).travelling && !(await map()).view && (await state()).selectedAnchor === 'harju');
  }
  // On foot: a street at night, the first time and on a long way; by day, and on a short way after that, only the map.
  if (name !== 'still') {
    const walk = async (from, to, block) => { await stand(from, false, block); await go(to); const views = []; for (const end = Date.now() + 15000; Date.now() < end;) { const m = await map(); if (!m.travelling) break; views.push(m.view); await page.waitForTimeout(50); } return [...new Set(views.filter(Boolean))].join(); };
    const day = await walk('vaasankatu', 'piritori', 2), first = await walk('hakaniemi', 'karhupuisto', 3), short = await walk('vaasankatu', 'piritori', 3), far = await walk('piritori', 'suvilahti', 3);
    ok(`${name}: on foot at night he sees a street, not by day and not on every short way`, first === 'walk-night.mp4' && far === 'walk-night.mp4' && !day && !short, JSON.stringify({ day, first, short, far }));
  }
  // Something on the way: the map shows him getting that far, then it speaks.
  await stand('siltasaari', true); await go('piritori'); if (name !== 'still') ok(`${name}: trouble on the way waits until he is on the way`, await page.locator('.road-card').count() === 0 && await page.locator('.map-stage').count() === 1);
  await page.waitForSelector('.road-card', { timeout: 15000 }).catch(() => {}); ok(`${name}: and then it is on the screen`, await page.locator('.road-card').count() === 1);
  // Everything at once, and back.
  await stand('piritori'); await press('.map-wide'); await page.waitForTimeout(100); await page.waitForFunction(() => window.__ptv3.map.atRest);
  const all = await page.evaluate(() => { const b = document.querySelector('.map-stage').getBoundingClientRect(); return [...document.querySelectorAll('.map-node-dot')].every(e => { const r = e.getBoundingClientRect(); return r.left >= b.left && r.right <= b.right && r.top >= b.top && r.bottom <= b.bottom; }); });
  ok(`${name}: ALL KALLIO shows all fifteen places`, all); ok(`${name}: no errors`, !errors.length, errors.join(' | ')); await c.close();
}
server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(RUNS)) await run(browser, `http://127.0.0.1:${server.address().port}`, name).catch(e => ok(`${name}: ran to the end`, false, e.message));
  await browser.close(); server.close(); console.log(failed ? `\n  ${failed} failed` : '\n  the map: pass'); process.exit(failed ? 1 : 0);
});
