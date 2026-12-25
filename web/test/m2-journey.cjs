// M2 — Paper Bag travel (design/CLAUDE_MAP_MISSION_NEXT_STEPS.md §2).
//
//   NODE_PATH=$(npm root -g) node web/test/m2-journey.cjs
//
// Aatami moves only by a JOURNEY the player plans and then commits. Every
// action under test is a visible control (click, double tap, touch tap,
// reload); no debug hook is used at all. The opening money is checked to the
// euro: 160 → 115 → 183, one €23 profit, and no second clock charge.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};
const server = http.createServer((req, res) => {
  const requestPath = decodeURIComponent(req.url.split('?')[0]);
  let file = path.resolve(ROOT, `.${requestPath}`);
  if (!file.startsWith(`${ROOT}${path.sep}`) && file !== ROOT) { res.writeHead(403); res.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end('missing'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

let passed = 0, failed = 0;
function ok(name, condition, detail = '') {
  if (condition) { passed += 1; console.log(`  ok   ${name}`); return; }
  failed += 1;
  console.log(`  FAIL ${name}${detail ? ` → ${String(detail).slice(0, 400)}` : ''}`);
}

// ── page helpers ────────────────────────────────────────────────────
function watchErrors(page) {
  const errors = []; let shellMisses = 0;
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  // ../hub/shell.js only exists once deployed under the arcade: one known,
  // harmless 404 per load (v3-playthrough.cjs explains why it is forgiven
  // precisely rather than by loosening the check).
  page.on('response', r => { if (r.status() === 404 && new URL(r.url()).pathname.endsWith('/hub/shell.js')) shellMisses += 1; });
  // A failed request is an error too — except that same one known resource.
  page.on('requestfailed', r => { const why = r.failure()?.errorText ?? ''; if (!new URL(r.url()).pathname.endsWith('/hub/shell.js') && why !== 'net::ERR_ABORTED') errors.push(`requestfailed: ${r.url()} (${why})`); });
  return () => {
    let forgive = shellMisses;
    return errors.filter(e => !(forgive > 0 && /Failed to load resource: .*404/.test(e) && forgive--));
  };
}
// "No visit open" is written two ways, missing or null. That is one meaning, so
// it is read as one here; the save is compared as it is, to the letter.
const snap = page => page.evaluate(() => {
  const state = structuredClone(window.__ptv3.state); state.activeVisit ??= null;
  return {
    state: JSON.stringify(state),
    // What the game keeps, not the play log (v4.103), which records every tap
    // and look by design, so it changes when nothing in the game does.
    save: JSON.stringify(Object.entries(localStorage).filter(([key]) => key !== 'piritori-playlog:v1').sort()),
  };
});
const S = page => page.evaluate(() => { const s = structuredClone(window.__ptv3.state); s.activeVisit ??= null; return s; });
const screen = page => page.locator('#game').getAttribute('data-screen');
const panel = page => page.locator('.inspect-panel');
// v4.116: a place's card, and the place itself, say who is where. With nothing
// tapped the sheet is about now and says none of it, so it is read where the
// player reads it: off the pins (he is here / the story is here / looked at).
const PIN = { 'data-present': 'present', 'data-lead': 'current', 'data-inspected': 'selected' };
const attr = async (page, name) => {
  if (await panel(page).count()) return panel(page).getAttribute(name);
  const pins = await page.locator(`.map-node.${PIN[name]}`).evaluateAll(els => els.map(e => e.dataset.anchorGroup));
  return pins.length === 1 ? pins[0] : `${pins.length} pins: ${pins}`;
};
async function boot(page, base, { resume = false } = {}) {
  await page.goto(`${base}/web/?skip`);
  await page.waitForFunction(() => Boolean(window.__ptv3?.data));
  await page.locator(resume ? '#resumeButton' : '#beginButton').click();
  await page.waitForSelector('.city-map');
}
const atRest = page => page.waitForFunction(() => window.__ptv3.map.atRest); // the map may still be pulling out of the place he left
// M2: moving is a JOURNEY. v4.116: a place's card has worked the way out before
// you ask, "Go to X" is the one deliberate move, and it ends in the place.
const GO = '.next-step[data-step="commit"] [data-action="next-step"]', ENTER = '[data-action="open-encounter"]';
const arrive = (page, id) => page.waitForSelector(`.place-layout[data-place="${id}"]`);
async function travel(page, id) {
  await tapAnchor(page, id);
  await page.locator(GO).click();
  await arrive(page, id);
}
// A finger on the middle of the pin. If the pin is off the picture or under
// something, do what a player does: close the card, pull the map all the way out.
async function tapAnchor(page, id, how = 'click') {
  if (await screen(page) !== 'route') await toRoute(page);
  await atRest(page);
  const hit = page.locator(`[data-anchor-group="${id}"] .map-anchor-hit`), press = l => (how === 'tap' ? l.tap() : l.click());
  if (how === 'key') { await hit.focus(); await page.keyboard.press('Enter'); return; }
  const free = () => hit.evaluate(el => { const r = el.getBoundingClientRect(); return document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2) === el; });
  if (!await free()) {
    const close = page.locator('[data-action="cancel-journey"]'), wide = page.locator('[data-action="map-wide"][aria-pressed="false"]');
    if (await close.count()) { await press(close); await atRest(page); }
    if (!await free() && await wide.count()) { await press(wide); await atRest(page); }
  }
  // By touch it is a bare finger on that spot: whatever is on top there gets it.
  if (how === 'tap') { const b = await hit.boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await atRest(page); }
  else await press(hit);
}
// Back to the map by whatever control is actually on screen: the book has its
// own way out, a visit is left first, and everything else has the map chip.
async function toRoute(page) {
  if (await screen(page) === 'ledger') await page.locator('[data-action="to-map"]').click();
  if (await page.locator('[data-action="leave-visit"]').count()) await page.locator('[data-action="leave-visit"]').click();
  if (await screen(page) !== 'route') await page.locator('[data-mode-target="route"]').click();
  await page.waitForSelector('.city-map');
}
// v4.116: the route planner opens from the book.
async function planRoute(page) {
  await page.locator('[data-mode-target="ledger"]').click();
  await page.locator('[data-action="plan-route"]').click();
  await page.waitForSelector('.sheet.planner');
}

const J = page => page.locator('.journey-preview');
async function reloadResume(page) {
  await page.reload(); await page.waitForFunction(() => Boolean(window.__ptv3?.data));
  await page.locator('#resumeButton').click();
}
// Into the encounter by the lit way in: from the map's sheet, or in the place.
async function choose(page, id) {
  if (await screen(page) !== 'encounter') await page.locator(`${ENTER}, .next-step[data-step="enter"] [data-action="next-step"]`).click();
  await page.locator(`[data-choice="${id}"]`).click();
}
async function advance(page) {
  await page.locator('[data-action="advance"]').click();
  await page.waitForSelector('.city-map');
}

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const shots = process.env.M2_CAPTURE_DIR || process.env.M1_CAPTURE_DIR || '/tmp';
  try {
    // ── A. the Paper Bag: purchase → preview → cancel → preview → commit → sale → reload
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const page = await ctx.newPage();
    const errs = watchErrors(page);
    await boot(page, base);
    await choose(page, 'buy');
    ok('A buying: €160 → €115, stock 0 → 1', (await S(page)).cash === 115 && (await S(page)).stock.piri === 1);
    await advance(page);
    let s = await S(page);
    ok('A after the purchase the LEAD is Siltasaari', await attr(page, 'data-lead') === 'siltasaari');
    ok('A and Aatami is still at Piritori', s.selectedAnchor === 'piritori' && await attr(page, 'data-present') === 'piritori');
    const now = await page.locator('.sheet.now').innerText();
    ok('A the sheet names both', /Piritori\s+You are here/.test(now) && /Next is .*at Siltasaari/.test(now), now);
    ok('A the sale is not offered from Piritori', await page.locator('[data-action="open-encounter"]').count() === 0);
    ok('A Siltasaari prices are not yet known', s.seen?.siltasaari == null);
    const blockBefore = s.scheduleIndex;

    // v4.116: the card works the way out at once, so the look IS the preview.
    let before = await snap(page), after;
    await tapAnchor(page, 'siltasaari');
    ok('A inspecting Siltasaari offers to go there', await page.locator(GO).isVisible() && /Go to Siltasaari/.test(await page.locator(GO).innerText()));
    ok('A the preview names a connected path from Piritori to Siltasaari',
      await J(page).getAttribute('data-journey') === 'piritori>siltasaari' && await page.locator('.map-journey').count() === 1);
    // v4.58: the road can cost minutes, so the copy promises only what holds.
    // v4.116: it says what the trip does take of the block, and how much is left.
    ok('A the preview says what it costs: no money, and one of the three trips of the block',
      /costs no money/i.test(await J(page).innerText()) && /one of the three trips or trades you have time for: 3 left now/i.test(await J(page).innerText()), await J(page).innerText());
    ok('A the preview is drawn apart from the delivery route', await page.locator('.map-route').count() === 0);
    after = await snap(page);
    ok('A previewing changes neither campaign nor save', after.state === before.state && after.save === before.save);
    await page.screenshot({ path: path.join(shots, 'm2-preview-desktop.png') });
    await page.locator('[data-action="cancel-journey"]').click();
    after = await snap(page);
    ok('A cancel removes the preview', await page.locator('.sheet.now').isVisible() && await J(page).count() === 0 && await page.locator('.map-journey').count() === 0);
    ok('A preview then cancel changes neither campaign nor save', after.state === before.state && after.save === before.save);

    // A preview is local: a reload before commit throws it away.
    await tapAnchor(page, 'siltasaari');
    ok('A the preview is up before the reload', await J(page).isVisible());
    await reloadResume(page);
    ok('A a reload before commit drops the preview and moves nobody',
      await page.locator('.sheet.now').isVisible() && await J(page).count() === 0 && (await S(page)).selectedAnchor === 'piritori');
    // A preview goes stale when the inspection moves.
    // v4.116: every place has its own, so the old plan must give way to it whole.
    const plan = async () => [await J(page).evaluateAll(els => els.map(e => e.dataset.journey).join()), await page.locator('.map-journey').count(), await page.locator(GO).innerText()];
    await tapAnchor(page, 'siltasaari');
    await tapAnchor(page, 'hakaniemi');
    let shown = await plan();
    ok('A looking elsewhere discards the plan', shown[0] === 'piritori>hakaniemi' && shown[1] === 1 && /Go to Hakaniemi/.test(shown[2]), JSON.stringify(shown));
    await tapAnchor(page, 'siltasaari');
    shown = await plan();
    ok('A and only the place looked at now can be gone to', shown[0] === 'piritori>siltasaari' && shown[1] === 1 && /Go to Siltasaari/.test(shown[2]), JSON.stringify(shown));

    // Commit — with a double tap on "Go to Siltasaari".
    await atRest(page);
    await page.locator(GO).scrollIntoViewIfNeeded();
    const box = await page.locator(GO).boundingBox();
    const pre = await S(page);
    await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
    await arrive(page, 'siltasaari');
    ok('A a double tap goes there and presses nothing more', await screen(page) === 'place', await screen(page));
    s = await S(page);
    ok('A TRAVEL arrives at Siltasaari', s.selectedAnchor === 'siltasaari' && await attr(page, 'data-present') === 'siltasaari');
    ok('A a double tap arrives once: one log line', s.logs.filter(l => l.startsWith('Aatami goes')).length === 1
      && s.logs[0].startsWith('Aatami goes'), s.logs.slice(0, 3).join(' | '));
    ok('A no clock charge: the same block', s.scheduleIndex === blockBefore && s.scheduleIndex === pre.scheduleIndex);
    ok('A no fare: cash and stock unchanged (€115, 1)', s.cash === 115 && s.stock.piri === 1);
    ok('A arrival observes Siltasaari', s.seen?.siltasaari != null);
    ok('A the delivery route is untouched', JSON.stringify(s.route) === JSON.stringify(pre.route));
    ok('A still the same encounter, now enterable', await page.locator(ENTER).isVisible());
    await reloadResume(page); await toRoute(page);
    ok('A reload after arrival keeps Aatami at Siltasaari, €115, one pack',
      (await S(page)).selectedAnchor === 'siltasaari' && (await S(page)).cash === 115 && (await S(page)).stock.piri === 1);
    ok('A reload after arrival offers no TRAVEL here', await page.locator('.sheet.now').isVisible() && await page.locator(`${GO}, .journey-preview`).count() === 0
      && !/Go to Siltasaari/.test(await page.locator('.sheet.now').innerText()));

    await choose(page, 'complete');
    s = await S(page);
    ok('A selling: €115 → €183, stock 1 → 0 — one €23 profit, not two', s.cash === 183 && s.stock.piri === 0);
    await reloadResume(page);
    ok('A reload after the sale keeps €183 and no pack', (await S(page)).cash === 183 && (await S(page)).stock.piri === 0);
    ok('A the sale cannot be settled twice', await page.locator('[data-choice="complete"]').count() === 0);
    await advance(page);
    s = await S(page);
    ok('A onward: the next lead is Mäkelänsilta, Aatami stays at Siltasaari',
      await attr(page, 'data-lead') === 'makelansilta' && s.selectedAnchor === 'siltasaari');
    await travel(page, 'makelansilta');
    ok('A onward: travel to the next lead enables it', await page.locator(ENTER).isVisible());

    // Sealed and landmark: look, never go.
    const anchors = await page.evaluate(() => [...window.__ptv3.data.anchors.values()].map(a => ({ id: a.id, s: a.sliceState })));
    for (const a of anchors.filter(x => x.s !== 'active' && x.s !== 'training')) {
      await tapAnchor(page, a.id);
      const offers = await page.locator('[data-action="next-step"], .journey-preview').count();
      ok(`A ${a.id} (${a.s}) is looked at and offers no TRAVEL`, await attr(page, 'data-inspected') === a.id && offers === 0, `${await attr(page, 'data-inspected')} ${offers}`);
    }
    ok('A no browser errors', errs().length === 0, errs().join(' | '));
    await ctx.close();

    // ── B. the authored decline: walk away, buy later in the square, sell.
    const b = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const bp = await b.newPage();
    const berr = watchErrors(bp);
    await boot(bp, base);
    await choose(bp, 'walk');
    ok('B walking away keeps €160, no pack', (await S(bp)).cash === 160 && (await S(bp)).stock.piri === 0);
    await advance(bp);
    ok('B the lead still moves on, and Aatami stays', await attr(bp, 'data-lead') === 'siltasaari' && (await S(bp)).selectedAnchor === 'piritori');
    // v4.116: a pack is bought where the seller stands, not in the book.
    await bp.locator('[data-action="open-place"]').click();
    await arrive(bp, 'piritori');
    // v4.117: at the street's own price that half-day, which the button says before it is pressed.
    await bp.locator('[data-action="open-trade"]').first().click();
    const pack = bp.locator('[data-action="buy-pack"][data-good="piri"]');
    ok('B the deferred purchase is offered where Aatami stands', await pack.count() === 1 && await pack.isEnabled());
    const asks = Number((await pack.locator('b').innerText()).replace(/\D/g, ''));
    await pack.click();
    ok('B buying late costs what the button said, stock 0 → 1', asks > 0 && (await S(bp)).cash === 160 - asks && (await S(bp)).stock.piri === 1, `€${asks}`);
    await bp.locator('[data-action="close-trade"]').click();
    await travel(bp, 'siltasaari');
    await choose(bp, 'complete');
    ok('B the late sale pays €68, stock 1 → 0', (await S(bp)).cash === 160 - asks + 68 && (await S(bp)).stock.piri === 0);
    ok('B no browser errors', berr().length === 0, berr().join(' | '));
    await b.close();

    // ── C. decline everything: walk, travel, abort — the story still goes on.
    const c = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const cp = await c.newPage();
    const cerr = watchErrors(cp);
    await boot(cp, base);
    await choose(cp, 'walk'); await advance(cp);
    await travel(cp, 'siltasaari');
    await choose(cp, 'abort');
    ok('C aborting the sale spends nothing', (await S(cp)).cash === 160 && (await S(cp)).stock.piri === 0);
    await advance(cp);
    ok('C onward: the next lead is reachable by TRAVEL', await (async () => {
      const lead = await attr(cp, 'data-lead');
      await travel(cp, lead);
      return (await S(cp)).selectedAnchor === lead && await cp.locator(ENTER).isVisible();
    })());
    ok('C no browser errors', cerr().length === 0, cerr().join(' | '));
    await c.close();

    // ── D. a delivery route does not pay for, or perform, personal travel.
    const d = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const dp = await d.newPage();
    await boot(dp, base);
    await planRoute(dp);
    await tapAnchor(dp, 'hakaniemi');
    await dp.locator('[data-action="commit-route"]').click();
    const pinned = await S(dp);
    // The end of the route is still looked at. He can walk there, so its card has to say so.
    ok('D the place a route ends in can still be gone to', await dp.locator(GO).count() === 1, await dp.locator('.sheet').innerText());
    await toRoute(dp); await dp.locator('[data-action="cancel-journey"]').click();
    await travel(dp, 'hakaniemi');
    const walked = await S(dp);
    ok('D a journey leaves the pinned delivery route exactly as it was', JSON.stringify(walked.route) === JSON.stringify(pinned.route));
    ok('D and costs what a journey costs (nothing), route or no route', walked.cash === pinned.cash && walked.scheduleIndex === pinned.scheduleIndex);
    await d.close();

    // ── E. touch, portrait and landscape: the preview is usable by thumb.
    for (const [name, viewport] of [['portrait', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]]) {
      const tctx = await browser.newContext({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
      const tp = await tctx.newPage();
      const terr = watchErrors(tp);
      await boot(tp, base);
      await tapAnchor(tp, 'siltasaari', 'tap');
      await tp.locator('.journey-preview').scrollIntoViewIfNeeded();
      await tp.screenshot({ path: path.join(shots, `m2-preview-${name}.png`) });
      ok(`E ${name}: the finger finds the place it is on`, await attr(tp, 'data-inspected') === 'siltasaari' && await tp.locator('.journey-preview[data-journey="piritori>siltasaari"]').isVisible(), `it opened ${await attr(tp, 'data-inspected')}`);
      await tp.locator('[data-action="cancel-journey"]').tap();
      ok(`E ${name}: cancel by tap moves nobody`, (await S(tp)).selectedAnchor === 'piritori' && await tp.locator('.journey-preview').count() === 0);
      ok(`E ${name}: no browser errors`, terr().length === 0, terr().join(' | '));
      await tctx.close();
    }
  } catch (error) {
    ok('unhandled M2 gate error', false, error.stack || error.message);
  } finally {
    await browser.close();
    server.close();
    console.log(`\n  ${passed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
  }
});
