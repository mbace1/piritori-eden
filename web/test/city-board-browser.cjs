// The map screen: Toko Move's board with Piritori's places on it, and a trip
// that is SEEN. Every trip here is taken with the visible buttons: the place on
// the map, then the one button on its card;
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
  const stand = async (at, road, block = 2) => { await page.evaluate(([at, road, block]) => { const s = structuredClone(window.__ptv3.state); s.selectedAnchor = at; s.mode = 'route'; s.scheduleIndex = block; s.road = { journeys: 3, since: road ? 3 : 0, seen: [], pending: null, minutes: 0, minutesBlock: -1, last: null }; window.__ptv3.debug.setState(s); }, [at, road, block]); if (await page.locator('.map-chip').isVisible()) await press('.map-chip'); await page.waitForTimeout(100); await page.waitForFunction(() => window.__ptv3.map.atRest); };
  // A phone shows the places that matter now; the corner button brings in the rest, as it does for a player.
  const onMap = to => page.locator(`[data-anchor-group="${to}"] .map-anchor-hit`).evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[data-anchor-group]') === e.parentElement; });
  const go = async to => { if (!await onMap(to)) { await press('.map-wide'); await page.waitForTimeout(50); await page.waitForFunction(() => window.__ptv3.map.atRest); } await press(`[data-anchor-group="${to}"] .map-anchor-hit`); await press(`.place-card[data-inspected="${to}"] [data-action="next-step"][data-step="commit"]`); };
  // How much of the view from the seat the sheet leaves open, 0 to 1, and how many names are written over their own place.
  const open = () => page.evaluate(() => { const v = document.querySelector('.map-view').getBoundingClientRect(), s = document.querySelector('.sheet')?.getBoundingClientRect(), gone = !s || Number(getComputedStyle(document.querySelector('.sheet')).opacity) < .1; const w = gone ? 0 : Math.max(0, Math.min(v.right, s.right) - Math.max(v.left, s.left)), h = gone ? 0 : Math.max(0, Math.min(v.bottom, s.bottom) - Math.max(v.top, s.top)); return 1 - w * h / (v.width * v.height); });
  const onPins = () => page.evaluate(() => [...document.querySelectorAll('.map-node:not(.unnamed)')].filter(n => { const label = n.querySelector('.map-node-label'), l = label.getBoundingClientRect(), d = n.querySelector('.map-node-dot').getBoundingClientRect(), css = getComputedStyle(label); return css.visibility !== 'hidden' && Number(css.opacity) > .1 && Math.min(l.right, d.right) - Math.max(l.left, d.left) > 6 && Math.min(l.bottom, d.bottom) - Math.max(l.top, d.top) > 6; }).map(n => n.dataset.anchorGroup));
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
  const moved = await state(); ok(`${name}: he is there the moment the trip is taken`, moved.selectedAnchor === 'piritori' && before.selectedAnchor === 'siltasaari');
  if (name === 'still') { ok('still: with less motion there is no ride to watch', !(await map()).travelling && !(await map()).view); }
  else {
    const spots = [], over = new Set(); let free = 0; for (const end = Date.now() + 15000; Date.now() < end;) { const m = await map(); if (!m.travelling) break; spots.push([m.leg?.by ?? 'foot', ...m.at, m.view]); if (m.view) free = Math.max(free, await open()); for (const id of await onPins()) over.add(id); await page.waitForTimeout(60); }
    ok(`${name}: the trip is seen, by metro, and it ends`, spots.length > 3 && spots.some(s => s[0] === 'M') && !(await map()).travelling, JSON.stringify(spots.at(-1)));
    ok(`${name}: and it ends in the place he went to`, await page.locator('.place-layout[data-place="piritori"]').count() === 1);
    ok(`${name}: on the metro he looks out into the tunnel, and only then`, spots.some(s => /^metro\.mp4\?v=\d+$/.test(s[3])) && spots.every(s => !s[3] || /^metro\.mp4\?v=\d+$/.test(s[3])) && !(await map()).view, JSON.stringify(spots.map(s => s[3])));
    ok(`${name}: and the sheet does not lie over what he sees`, free > .9, `${Math.round(free * 100)}% of it is open`);
    ok(`${name}: on the way no name is written over its own place`, !over.size, [...over].join(', '));
    ok(`${name}: watching changed nothing`, JSON.stringify({ ...await state(), log: 0 }) === JSON.stringify({ ...moved, log: 0 }));
    // A tap ends it.
    await stand('siltasaari'); await go('harju'); await page.waitForFunction(() => window.__ptv3.map.view, null, { timeout: 8000 }).catch(() => {}); const seat = await map(), hour = await page.evaluate(() => window.__ptv3.data.content.schedule[window.__ptv3.state.scheduleIndex].block);
    ok(`${name}: from the tram he sees the city, by ${hour}`, (seat.view ?? '').split('?')[0] === `tram-${hour === 'day' ? 'day' : 'night'}.mp4`, seat.view);
    const hides = await page.evaluate(() => { const a = document.querySelector('.map-aatami circle').getBoundingClientRect(); return ['.map-view', '.sheet'].filter(s => { const v = document.querySelector(s)?.getBoundingClientRect(); return v && a.bottom > v.top + 8 && a.right > v.left && a.left < v.right; }); });
    ok(`${name}: and neither it nor the sheet covers him`, !hides.length, hides.join(', ')); await press('.map-stage .map-anchor-hit[data-anchor="harju"]').catch(() => {});
    ok(`${name}: a tap goes straight to the end`, !(await map()).travelling && !(await map()).view && (await state()).selectedAnchor === 'harju');
  }
  // A walk is the big map and nothing over it, by day and by night; a line shows its view the first time only.
  if (name !== 'still') {
    const watch = async (from, to, block) => { await stand(from, false, block); await go(to); const by = new Set(), views = new Set(); for (const end = Date.now() + 15000; Date.now() < end;) { const m = await map(); if (!m.travelling) break; by.add(m.leg?.by ?? 'foot'); if (m.view) views.add(m.view); await page.waitForTimeout(50); } return { by: [...by].join(), views: [...views].join() }; };
    const day = await watch('vaasankatu', 'piritori', 2), night = await watch('hakaniemi', 'karhupuisto', 3), far = await watch('piritori', 'suvilahti', 3), again = await watch('siltasaari', 'piritori', 2);
    ok(`${name}: on foot there is only the map, by day and by night`, [day, night, far].every(w => w.by === 'foot' && !w.views), JSON.stringify({ day, night, far }));
    ok(`${name}: the second time on the metro there is only the map`, /M/.test(again.by) && !again.views, JSON.stringify(again));
  }
  // Something on the way: the map shows him getting that far, then it speaks.
  await stand('siltasaari', true); await go('piritori'); if (name !== 'still') ok(`${name}: trouble on the way waits until he is on the way`, await page.locator('.road-card').count() === 0 && await page.locator('.map-stage').count() === 1);
  await page.waitForSelector('.road-card', { timeout: 15000 }).catch(() => {}); ok(`${name}: and then it is on the screen`, await page.locator('.road-card').count() === 1);
  // Everything at once, and back.
  await stand('piritori'); if (!(await map()).wide) await press('.map-wide'); await page.waitForTimeout(100); await page.waitForFunction(() => window.__ptv3.map.atRest);
  // On the map, and not under the sheet or the bar that lie over it.
  const all = await page.evaluate(() => { const b = document.querySelector('.map-stage').getBoundingClientRect(), lies = ['.sheet', '.hud'].map(s => document.querySelector(s).getBoundingClientRect()), hit = (r, o) => r.left < o.right && o.left < r.right && r.top < o.bottom && o.top < r.bottom; return [...document.querySelectorAll('.map-node')].filter(n => { const r = n.querySelector('.map-node-dot').getBoundingClientRect(); return !(r.left >= b.left && r.right <= b.right && r.top >= b.top && r.bottom <= b.bottom) || lies.some(o => hit(r, o)); }).map(n => n.dataset.anchorGroup); });
  ok(`${name}: "All of Kallio" shows all fifteen places`, !all.length, `not to be seen: ${all.join(', ')}`);
  // By hand: the map goes with the finger, and the end of a drag is not a tap on what lies there.
  const was = await page.evaluate(() => { const r = document.querySelector('[data-anchor-group="karhupuisto"] .map-node-dot').getBoundingClientRect(); return { at: window.__ptv3.map.at, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (RUNS[name].hasTouch) { const cdp = await c.newCDPSession(page), touch = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: was.x + d, y: was.y - d / 2 }] }); await touch('touchStart', 0); for (const d of [12, 30, 48, 60]) await touch('touchMove', d); await touch('touchEnd'); }
  else { await page.mouse.move(was.x, was.y); await page.mouse.down(); await page.mouse.move(was.x + 60, was.y - 30, { steps: 5 }); await page.mouse.up(); }
  await page.waitForTimeout(300); const now = (await map()).at; ok(`${name}: the map goes with the hand, and nothing is opened by it`, Math.abs(now[0] - was.at[0] - 60) < 4 && Math.abs(now[1] - was.at[1] + 30) < 4 && !await page.locator('.place-card, .place-layout').count(), JSON.stringify({ was: was.at, now }));
  ok(`${name}: no errors`, !errors.length, errors.join(' | ')); await c.close();
}
server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(RUNS)) await run(browser, `http://127.0.0.1:${server.address().port}`, name).catch(e => ok(`${name}: ran to the end`, false, e.message));
  await browser.close(); server.close(); console.log(failed ? `\n  ${failed} failed` : '\n  the map: pass'); process.exit(failed ? 1 : 0);
});
