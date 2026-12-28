// A deal gone wrong, as a player meets it (Act I v4.110): the choice shows the
// people moving in the place itself, a deal goes bad where it was made, the
// others step out, and the fight starts with everybody where the rules have
// them, whether you watch it or tap through it.
//
//   NODE_PATH=$(npm root -g) node web/test/deal-browser.cjs [a door|still]
const { chromium } = require('playwright'), assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..'), out = process.env.DEAL_OUTPUT || ''; if (out) fs.mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  let file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])));
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
const RUNS = [
  { name: 'sale-park-bench', door: 'sale-park-bench', anchor: 'karhupuisto', choice: 'sell', odds: .25, kind: 'sale', size: { width: 412, height: 915 }, touch: true },
  { name: 'pickup-yard-van', door: 'pickup-yard-van', anchor: 'linjat_yard', choice: 'look', odds: .35, kind: 'pickup', size: { width: 1280, height: 800 }, hurry: true },
  { name: 'favour-mccormick-name', door: 'favour-mccormick-name', anchor: 'linjat_yard', choice: 'wrong-name', odds: .3, kind: 'favour', size: { width: 412, height: 915 }, touch: true },
  { name: 'pickup-boiler-hall', door: 'pickup-boiler-hall', anchor: 'suvilahti', choice: 'slip-in', odds: .35, kind: 'pickup', size: { width: 412, height: 915 }, touch: true },
  { name: 'sale-quay-shift', door: 'sale-quay-shift', anchor: 'sornainen_harbour', choice: 'sell-two', odds: .4, kind: 'sale', size: { width: 412, height: 915 }, touch: true },
  { name: 'pickup-fish-stall', door: 'pickup-fish-stall', anchor: 'hakaniemi', choice: 'skim', odds: .5, kind: 'pickup', size: { width: 412, height: 915 }, touch: true },
  { name: 'watch-back-door', door: 'watch-back-door', anchor: 'hakaniemi', choice: 'watch-for-sale', odds: .3, kind: 'watch', size: { width: 412, height: 915 }, touch: true },
  { name: 'hit-bear-debt', door: 'hit-bear-debt', anchor: 'karhupuisto', choice: 'talk', odds: .2, kind: 'hit', size: { width: 412, height: 915 }, touch: true },
  { name: 'hit-courtyard-ledger', door: 'hit-courtyard-ledger', anchor: 'torkkelinmaki', choice: 'buy-in', odds: .25, kind: 'hit', size: { width: 412, height: 915 }, touch: true },
  { name: 'still', door: 'sale-quay-shift', anchor: 'sornainen_harbour', choice: 'sell-two', odds: .4, kind: 'sale', size: { width: 412, height: 915 }, touch: true, still: true },
];
async function one(browser, base, run) {
  const { name, door, anchor, choice, odds, kind, size, touch, hurry, still } = run;
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: .5, hasTouch: !!touch, isMobile: !!touch, reducedMotion: still ? 'reduce' : 'no-preference' }), page = await context.newPage(), errors = [], tap = async selector => { const el = page.locator(selector); await el.scrollIntoViewIfNeeded(); await el[touch ? 'tap' : 'click'](); };
  context.setDefaultTimeout(120000); page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  const missing = []; page.on('response', r => { if (r.status() === 404 && !new URL(r.url()).pathname.endsWith('/hub/shell.js') && !/favicon/.test(r.url())) missing.push(r.url()); });
  // Night Shift is played by this test's own clock, so a slow machine sees the same opening.
  // And the words wait to be read: on a slow machine they would have gone on by themselves before they are looked at.
  await page.addInitScript(() => { if (!/crew-run/.test(location.pathname)) return; const wait = window.setTimeout; window.setTimeout = (f, ms, ...rest) => wait(f, ms > 1000 && /face-talk/.test(new Error().stack) ? 6e5 : ms, ...rest); let now = 0, waiting = [], id = 0; window.__go = ms => { now += ms; const due = waiting; waiting = []; for (const f of due) f.run(now); }; performance.now = () => now; window.requestAnimationFrame = run => { waiting.push({ run, id: ++id }); return id; }; window.cancelAnimationFrame = i => { waiting = waiting.filter(f => f.id !== i); }; });
  await page.goto(`${base}/web/?skip`); await page.evaluate(() => { localStorage.setItem('piritori-people', 'new'); localStorage.setItem('piritori-fight-sharpness', '1'); });
  await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.story?.case)); await tap('#beginButton'); await page.waitForSelector('.city-map');
  assert.equal(await page.evaluate(() => window.__ptv3.state.dice), 0, `${name}: ?skip keeps the rolls every gate was written on`);
  await page.evaluate(async ({ door, anchor, choice, odds }) => {
    const { deterministicRoll } = await import(performance.getEntriesByType('resource').map(e => e.name).find(n => /v3\/state\.js/.test(n))), s = structuredClone(window.__ptv3.state), crew = window.__ptv3.data.content.crew.map(c => c.id).slice(0, 2);
    Object.assign(s, { scheduleIndex: 15, selectedAnchor: anchor, recruited: crew, deployed: [...crew], cash: 200, intel: 9, dice: 1 }); s.stock.piri = 3; while (deterministicRoll(s, `escalate:${door}:${choice}`) >= odds) s.dice += 1;
    s.doors = { offers: { 15: [{ template: door, anchor }] }, taken: {} }; window.__ptv3.debug.setState(s);
  }, { door, anchor, choice, odds });
  // A job is read before it is taken; taken where he stands, it is the first thing in the place.
  await tap(`[data-action="look-door"][data-door="${door}"]`); await tap(`[data-action="take-door"][data-door="${door}"]`); await tap('[data-action="open-encounter"]');
  // The picture on the choice, once it has grown out of the map (js/v3/passage.js).
  await page.waitForFunction(() => !window.__ptv3.passage && !document.querySelector('.passage, .passing'));
  const picture = page.locator('#modeRoot .scene-viewport .scene-image'), tag = await picture.evaluate(e => e.tagName);
  assert.equal(tag, still ? 'IMG' : 'VIDEO', `${name}: moving, unless less motion was asked for`);
  const shown = await picture.evaluate(async e => { const src = e.currentSrc || e.src, poster = e.poster || e.src, i = new Image(); i.src = poster; await i.decode(); const r = e.getBoundingClientRect(); return { poster: [i.naturalWidth, i.naturalHeight], loop: e.tagName === 'VIDEO' ? (await fetch(src)).status : 200, muted: e.muted ?? true, inline: e.playsInline ?? true, loops: e.loop ?? true, box: [r.width, r.height], label: e.getAttribute('alt') || e.getAttribute('aria-label') }; });
  assert.deepEqual(shown.poster, [960, 576], name); assert.equal(shown.loop, 200, name); assert.ok(shown.muted && shown.inline && shown.loops, `${name}: plays by itself, in its place, without sound`); assert.ok(shown.box[0] > 300 && shown.box[1] > 180, `${name}: ${shown.box}`); assert.ok(shown.label, `${name}: says where it is`);
  if (out) await page.screenshot({ path: `${out}/${name}-choice.png` });
  await tap(`[data-action="choose"][data-choice="${choice}"]`); await page.waitForURL(/crew-run/);
  // And the fight it turns into.
  const go = (ms, n = 1) => page.evaluate(async ([ms, n]) => { for (let i = 0; i < n; i++) { window.__go(ms); await new Promise(r => setTimeout(r, 0)); } }, [ms, n]), busy = () => page.evaluate(() => !window.fightModule || fightModule.metrics().busy || !document.getElementById('loading').hidden);
  for (let i = 0; await busy(); i++) { assert.ok(i < 900, `${name}: Night Shift never loaded`); await go(50); await page.waitForTimeout(60); }
  const outing = await page.evaluate(() => Object.keys(localStorage).map(k => localStorage.getItem(k)).join('')); assert.ok(outing.includes(`turned\\":\\"${kind}`) || outing.includes(`"turned":"${kind}"`), `${name}: the fight knows it was a ${kind}`);
  await tap('#crew-deploy'); await go(50, 3);
  const places = () => page.evaluate(() => { const v = fightModule.view(), all = fightModule.snapshot().units.filter(u => u.alive); return all.map(u => { const p = v.points.find(q => q.id === u.id), c = v.cells.find(q => q.cell === u.cell); return { id: u.id, off: p && c ? Math.hypot(p.feet.x - c.x, p.feet.y - c.y) : null }; }); });
  // Then one of theirs and Aatami say it, with the ground under them (crew-run/face-talk.js, v4.127).
  let faced = false;
  const faces = async () => {
    if (!await page.locator('.face-off:not(.leaving)').count()) return; faced = true; const text = () => page.locator('.face-words').innerText();
    await go(50, 4); const first = await text(), clear = await page.evaluate(() => { const top = document.querySelector('.face-words').getBoundingClientRect().top; return fightModule.view().points.every(p => p.feet.y < top && p.head.y > 0); });
    assert.ok(await page.locator('.face-off .talk-figure').count() >= 1, `${name}: somebody has a face`); assert.ok(clear, `${name}: everybody on the ground is clear of the words`);
    assert.equal(await page.locator('#panel').evaluate(e => getComputedStyle(e).pointerEvents), 'none', `${name}: nothing to press but the words`);
    // It fades, and on a machine that draws a frame now and then a fade takes as long as it likes: go to the end of it and look at what is left.
    await page.locator('#panel').evaluate(e => { getComputedStyle(e).opacity; for (const a of e.getAnimations()) a.finish(); });
    assert.ok(+await page.locator('#panel').evaluate(e => getComputedStyle(e).opacity) <= .02, `${name}: and the panel is out of sight (body: ${await page.evaluate(() => document.body.className)})`);
    if (out) await page.screenshot({ path: `${out}/${name}-faces.png` });
    for (let i = 0; i < 4 && await text() === first; i++) { await go(300); await page.keyboard.press('Enter'); await go(50, 2); } assert.notEqual(await text(), first, `${name}: a key goes on`);
    await page.locator('.face-skip').evaluate(b => b.click()); await go(50, 4); assert.equal(await page.locator('.face-off:not(.leaving)').count(), 0, `${name}: and Skip ends it`);
  };
  if (still) { for (let i = 0; i < 120 && !faced; i++) { await go(50); await page.waitForTimeout(20); await faces(); } assert.ok(faced, `${name}: with less motion there are still words`); await go(50, 4); assert.equal(await busy(), false, `${name}: and then the fight simply starts`); }
  else {
    assert.equal(await busy(), true, `${name}: it opens on the deal`); await go(50, 14);
    if (out) await page.screenshot({ path: `${out}/${name}-deal.png` });
    // Only the two who are dealing have come together; that is not where they fight.
    assert.ok((await places()).filter(u => u.off > 12).length >= 1, `${name}: somebody is at the deal, not on their square`);
    if (hurry) { const box = await page.locator('#arena').boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height * .55); }
    let steps = 0; while (await busy()) { steps += 1; assert.ok(steps < 260, `${name}: the opening ends`); await go(50); await faces(); const through = await page.evaluate(() => fightModule.view().points.filter(p => p.within).map(p => p.id)); assert.deepEqual(through, [], `${name}: they walk round what is in the way (${steps * 50} ms)`); }
    if (hurry) assert.ok(steps < 70, `${name}: a tap hurries it (${steps} steps)`); else assert.ok(steps > 40, `${name}: and it is long enough to see (${steps} steps)`);
  }
  assert.ok(faced, `${name}: they spoke before the first turn`); await go(50, 12); const home = await places(); assert.ok(home.length >= 4 && home.every(u => u.off !== null && u.off < 6), `${name}: everybody is on their own square ${JSON.stringify(home)}`);
  if (out) await page.screenshot({ path: `${out}/${name}-fight.png` });
  const m = await page.evaluate(() => fightModule.metrics()); assert.equal(m.renderError || '', '', name); assert.equal(m.characterProvider, 'fight bodies', name);
  if (size.width < 500) { const police = page.locator('#mission-pressure'); if (await police.isVisible()) { const box = await police.boundingBox(); assert.ok(box.height < 26, `${name}: POLICE stays on one line (${box.height} px)`); } }
  assert.deepEqual(errors, [], name); assert.deepEqual(missing, [], name); await context.close();
}
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}`, only = process.argv[2];
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let failed = 0;
  for (const run of RUNS.filter(r => !only || r.name === only)) { const t = Date.now(); try { await one(browser, base, run); console.log(`ok    ${run.name} (${((Date.now() - t) / 1000).toFixed(0)} s)`); } catch (e) { failed += 1; console.error(`FAIL  ${run.name}\n${e.stack}`); } }
  await browser.close(); server.close(); if (failed) process.exit(1); console.log('a deal gone wrong: pass');
})().catch(e => { console.error(e); process.exit(1); });
