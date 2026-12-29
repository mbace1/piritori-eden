// The chapter turn in a browser (H7, owner greenlight 2026-09-29).
//
//   NODE_PATH=$(npm root -g) node web/test/chapter-browser.cjs
//
// chapter.mjs holds the rules; this holds the screen. Fixtures only set the
// scene (money earned, where Aatami stands); the shipment is a real tap, and
// the panel must then say what crosses into chapter 2 without applying it.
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


const S = page => page.evaluate(() => structuredClone(window.__ptv3.state));
const fixture = (page, body, arg) => page.evaluate(([b, a]) => { const s = structuredClone(window.__ptv3.state); new Function('s', 'a', b)(s, a); window.__ptv3.debug.setState(s); }, [body, arg]);
// Inside a place its lead is the first thing there; on the map it is the lit button.
const ENTER = '[data-action="open-encounter"], [data-action="next-step"][data-step="enter"]';
server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [name, vp, touch] of [['desktop', { width: 1280, height: 800 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const page = await browser.newPage({ viewport: vp, hasTouch: touch, isMobile: touch });
      const errors = watchErrors(page);
      await page.goto(`${base}/web/?skip`);
      await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.story?.case));
      await page.locator('#beginButton').click(); await page.waitForSelector('.city-map');
      // H1: the shipment is day 10's night at Sörnäinen, an encounter like any other.
      await fixture(page, 's.scheduleIndex = 19; s.selectedAnchor = "sornainen_harbour"; s.cash = 700; s.chapterEarned = 450; s.stock.piri = 2; s.equipment.push({ id: "knife", cond: 0 });');
      await page.locator(ENTER).click();
      const run = page.locator('[data-action="choose"][data-choice="run-shipment"]');
      ok(`${name}: the shipment can be run`, await run.isEnabled());
      await run.click();
      // Then the plan: who goes and which way, with the odds in sight, before anything is paid (v4.132).
      ok(`${name}: nothing is paid before the plan`, await page.evaluate(() => window.__ptv3.state.cash) === 700);
      await page.locator('[data-action="ship-run"]').click();
      await page.locator('[data-action="advance"]').click();
      // First the night itself, where it ended; then the last page of the book.
      const night = page.locator('.end-screen'); await night.waitFor({ timeout: 5000 }).catch(() => {});
      ok(`${name}: it ends at the harbour, in one line`, /Harbour/i.test(await night.locator('.sign').innerText()) && /shipment/i.test(await night.locator('.end-words').innerText()) && /made in ten days/.test(await night.innerText()), await night.innerText());
      ok(`${name}: it says the chapter is won, and what that opened`, /Chapter 1 won/.test(await night.innerText()) && /Opened: Chapter 2/.test(await night.innerText()), await night.innerText());
      ok(`${name}: the place is the live one`, await page.locator('.stage-layer').first().waitFor({ state: 'attached', timeout: 15000 }).then(() => true, () => false));
      await page.locator('[data-action="last-page"]').click();
      const close = page.locator('.chapter-close'), text = await close.innerText();
      ok(`${name}: the chapter closes, to be continued`, await close.isVisible() && /^Chapter 1:/im.test(text) && /Chapter 2 opens/.test(text), text);
      ok(`${name}: the book says what he chose, day by day`, /Day 10[\s\S]*The shipment/.test(await page.locator('.ten-days').innerText()));
      ok(`${name}: it says what goes into chapter 2`, /Into chapter 2/i.test(text));
      ok(`${name}: and where the road points`, /Where this road points/i.test(text));
      const stake = await page.evaluate(() => window.__ptv3.data.content.chapter_turn.opening_cash_eur), comes = await page.locator('.turn-carry').innerText(), stays = await page.locator('.turn-gone').innerText();
      ok(`${name}: cash stays behind, and the stake is named`, /Cash/.test(stays) && text.includes(`You start it with €${stake}.`), text);
      ok(`${name}: stock stays behind and weapons come along`, /Stock\s+2/i.test(stays) && /Weapons and gear\s+2/i.test(comes), text);
      const s = await S(page);
      ok(`${name}: shown, not applied`, s.chapter === 1 && s.chapterCleared && s.stock.piri === 2 && !s.endingId);
      ok(`${name}: chapter 2 is not authored yet, and it says so`, /later build/.test(await close.innerText()));
      ok(`${name}: no overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (name === 'phone') await page.locator('.chapter-close').screenshot({ path: path.join(require('os').tmpdir(), 'chapter-turn-phone.png') });
      // Missed: failed, and the same ten days again with the people and the gear (owner, 2026-12-29).
      await page.reload(); await page.waitForFunction(() => Boolean(window.__ptv3?.data)); await page.locator('#resumeButton').click();
      await fixture(page, 's.scheduleIndex = 20; s.chapterCleared = true; s.lastEndingOutcome = "missed"; s.recruited = ["crew-slot-runner"];');
      const failed_ = page.locator('.end-screen'); await failed_.waitFor({ timeout: 5000 }).catch(() => {});
      ok(`${name}: a missed boat is a failed chapter`, /Chapter 1 failed/.test(await failed_.innerText()) && !/Opened:/.test(await failed_.innerText()), await failed_.innerText());
      const had = (await S(page)).equipment.length;
      await page.locator('[data-action="replay-chapter"]').click(); await page.waitForSelector('.city-map');
      const n = await S(page);
      ok(`${name}: and it is played again, with the people and the gear and day 1's money`, n.scheduleIndex === 0 && !n.chapterCleared && n.recruited.includes('crew-slot-runner') && n.equipment.length === had && n.cash === 160, JSON.stringify([n.scheduleIndex, n.recruited, n.equipment.length, had, n.cash]));
      const e = errors();
      ok(`${name}: no errors`, e.length === 0, e.join(' | '));
      await page.close();
    }
  } catch (err) { failed += 1; console.log('  FAIL crashed →', err.stack); }
  await browser.close(); server.close();
  console.log(`chapter-browser: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
});
