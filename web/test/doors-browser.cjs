// Doors in a browser (H2, owner greenlight 2026-09-29; answer 23).
//
//   NODE_PATH=$(npm root -g) node web/test/doors-browser.cjs
//
// doors.mjs holds the rules; this holds the screens. Fixtures only set the
// scene (which block it is, the crew, and, for the fight, which doors are
// on the board); taking a door, the walk, the choice and the fight are taps.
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
// v4.75: a door fight leaves Act I straight for Night Shift. This test is about
// Act I, so Night Shift is a stub page here (outing-browser.cjs plays it).
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('piritori-to-eden:v3')));
async function backToKallio(page, base) {
  await page.goto(`${base}/web/?skip`);
  await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.story?.case));
  await page.locator('#resumeButton').click();
}
const fixture = (page, body, arg) => page.evaluate(([b, a]) => { const s = structuredClone(window.__ptv3.state); new Function('s', 'a', b)(s, a); window.__ptv3.debug.setState(s); }, [body, arg]);
// Inside a place its lead is the first thing there; on the map it is the lit button.
const ENTER = '[data-action="open-encounter"], [data-action="next-step"][data-step="enter"]';
// The jobs lie on the map, and a job is read before it is taken: its name opens it, then "Take it".
async function toMap(page) { if (await page.locator('.map-chip').isVisible()) await page.locator('.map-chip').click(); }
async function takeDoor(page, id) {
  await toMap(page);
  await page.locator(`[data-action="look-door"][data-door="${id}"]`).click();
  await page.locator(`[data-action="take-door"][data-door="${id}"]`).click();
}
async function walkToLead(page) {
  for (let i = 0; i < 8; i += 1) {
    // The trip is seen first; whatever waits on the way speaks after it.
    await page.waitForFunction(() => !window.__ptv3.map.travelling);
    if (await page.locator('[data-action="road-choose"]').count()) {
      const open = page.locator('[data-action="road-choose"]:not([disabled])');
      await open.last().click(); await page.locator('[data-action="road-continue"]').click(); continue;
    }
    if (await page.locator(ENTER).count()) return true;
    const step = await page.locator('[data-action="next-step"]').getAttribute('data-step', { timeout: 2000 }).catch(() => null);
    if (!['plan', 'go', 'commit'].includes(step)) return false;
    await page.locator('[data-action="next-step"]').click();
  }
  return false;
}

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [name, vp, touch] of [['desktop', { width: 1280, height: 800 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const page = await browser.newPage({ viewport: vp, hasTouch: touch, isMobile: touch });
      const errors = watchErrors(page);
      // Leaving the Act I relief map tears down a WebGL context, which under
      // SwiftShader can take over 30 s (v4.87 site check): give navigation room.
      page.setDefaultNavigationTimeout(120000);
      await page.route('**/web/crew-run/**', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Night Shift (stub)</title>' }));
      await page.goto(`${base}/web/?skip`);
      await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.story?.case));
      await page.locator('#beginButton').click(); await page.waitForSelector('.city-map');
      await fixture(page, 's.scheduleIndex = 15; s.selectedAnchor = "piritori"; s.stock.piri = 2; const ids = a.slice(0, 3); s.recruited = ids; s.deployed = [...ids];',
        await page.evaluate(() => window.__ptv3.data.content.crew.map(c => c.id)));
      const board = page.locator('.door-board');
      ok(`${name}: a free block shows its doors`, await board.isVisible());
      const cards = await page.locator('.door-card').count();
      ok(`${name}: two or three doors (${cards})`, cards >= 2 && cards <= 3);
      // A job says it can become a fight before it is taken: read each one.
      const says = [];
      for (const id of await page.locator('.door-card').evaluateAll(els => els.map(e => e.dataset.door))) {
        await page.locator(`[data-action="look-door"][data-door="${id}"]`).click();
        says.push(await page.locator(`.door-card[data-door="${id}"] .door-more`).innerText());
      }
      ok(`${name}: one of them can become a fight`, says.some(t => /fight/i.test(t)), says.join(' | '));
      ok(`${name}: only the job being read is open`, await page.locator('.door-more').count() === 1);
      const anchors = new Set(await page.locator('.door-card').evaluateAll(els => els.map(e => e.dataset.anchor)));
      ok(`${name}: every door is pinned on the map`, await page.locator('.door-pin').count() === anchors.size);
      ok(`${name}: the next step says to choose one`, /time for one of these/.test(await page.locator('.sheet.now .say').innerText()) && !(await page.locator('[data-action="next-step"]').count()));
      // Take a door that cannot become a fight, walk there, do it.
      // Most doors can go bad now (answer 25); pin one that cannot, so the walk is about walking.
      await fixture(page, 's.doors.offers[15] = [{ template: "gig-rauno-cart", anchor: "harju" }, { template: "hit-bear-debt", anchor: "karhupuisto" }];');
      const doorId = 'gig-rauno-cart';
      await takeDoor(page, doorId);
      let s = await S(page);
      ok(`${name}: the door is taken`, s.doors.taken[15]?.template === doorId && !(await board.count()));
      ok(`${name}: and Aatami can walk to it`, await walkToLead(page));
      await page.locator(ENTER).click();
      // The UI diet (design/UI_DIET.md): a door plays as a scene with its choices, and no step list.
      ok(`${name}: the door plays as a scene, choices first`, await page.locator('.encounter-copy .choice-card').count() >= 2 && await page.locator('.encounter-copy .mission-steps').count() === 0);
      await page.locator('[data-action="choose"]:not([disabled])').last().click();
      await page.locator('[data-action="advance"]').click();
      s = await S(page);
      ok(`${name}: it cost the block`, s.scheduleIndex === 16);
      await toMap(page);
      ok(`${name}: the next free block has its own doors`, await page.locator('.door-card').count() >= 2
        && !(await page.locator('.door-card').evaluateAll(els => els.map(e => e.dataset.door))).includes(doorId));
      // A door fight (answer 23): the bear debt, with a crew.
      await fixture(page, 's.scheduleIndex = 15; s.selectedAnchor = "karhupuisto"; s.doors = { offers: { 15: [{ template: "hit-bear-debt", anchor: "karhupuisto" }, { template: "gig-rauno-cart", anchor: "harju" }] }, taken: {} }; s.fightsByDay = {};');
      await takeDoor(page, 'hit-bear-debt');
      await page.locator(ENTER).click();
      const lean = page.locator('[data-action="choose"][data-choice="lean"]');
      ok(`${name}: the fight is offered with a crew`, await lean.isEnabled());
      await lean.click();
      // v4.75: the choice goes straight to Night Shift, in the door's place.
      await page.waitForURL(/\/web\/crew-run\/\?campaign=1&outing=/);
      s = await saved(page);
      ok(`${name}: it is a door fight, fought in Night Shift`, s.outing?.door === 'hit-bear-debt' && s.outing.status === 'open' && !s.battle && s.outing.goal === 'fight');
      ok(`${name}: straight there, in its place`, page.url().endsWith(`crew-run/?campaign=1&outing=${s.outing.id}&arena=park`));
      ok(`${name}: and it counts toward today's two`, s.fightsByDay?.[8] === 1);
      // v4.71: it is fought where the door is, against the people the door names.
      ok(`${name}: fought at the door, by its side`, s.outing.anchor === 'karhupuisto' && s.outing.by === 'piritori_independents' && s.outing.kit === 'park');
      // Back in Act I with it unfinished: the fight is still on, and nothing else opens.
      await backToKallio(page, base);
      ok(`${name}: back unfinished, the fight is still on`, /The clearing in Karhupuisto/i.test(await page.locator('.sign b').innerText())
        && (await page.locator('.outing-panel a.option.primary').getAttribute('href')) === `crew-run/?campaign=1&outing=${s.outing.id}&arena=park`);
      ok(`${name}: nothing else opens past it`, !(await page.locator('.door-board').count()) && !(await page.locator('[data-action="advance"]').count()));
      // The board fallback, for a device without 3D: the same fight, counted once.
      await page.locator('[data-action="outing-board"]').click();
      s = await S(page);
      ok(`${name}: no 3D: the same fight on the board, counted once`, s.battle?.door === 'hit-bear-debt' && s.battle.missionId === null && s.mode === 'battle' && !s.outing && s.fightsByDay?.[8] === 1);
      ok(`${name}: at the door, by its side`, s.battle.place?.anchor === 'karhupuisto' && s.battle.place.by === 'piritori_independents'
        && s.battle.sceneAssetId === 'scene-karhupuisto-clearing-v01' && await page.locator('.battle-stage[data-place="karhupuisto"]').count() === 1);
      // v4.72: the fighters' depth z-index once rose above the pause veil and took its taps.
      await page.locator('#pauseButton').click();
      ok(`${name}: the pause menu is above the fighters`, await page.locator('[data-pause="resume"]').first().evaluate(el => {
        const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return hit === el || el.contains(hit);
      }));
      await page.keyboard.press('Escape');
      await page.waitForSelector('#pause', { state: 'hidden', timeout: 8000 }).catch(() => {});
      // Answer 25: a bad deal escalates. Selling two at the quay goes bad on this block's roll.
      const quay = (crew) => `s.battle = null; s.outing = null; s.mode = "route"; s.scheduleIndex = 15; s.selectedAnchor = "sornainen_harbour"; s.stock.piri = 2; s.recruited = ${crew}; s.deployed = [...s.recruited]; s.doors = { offers: { 15: [{ template: "sale-quay-shift", anchor: "sornainen_harbour" }, { template: "gig-rauno-cart", anchor: "harju" }] }, taken: {} }; s.fightsByDay = {}; s.choices = {};`;
      await fixture(page, quay('a.slice(0, 3)'), await page.evaluate(() => window.__ptv3.data.content.crew.map(c => c.id)));
      await takeDoor(page, 'sale-quay-shift');
      await page.locator(ENTER).click();
      const ahead = page.waitForRequest(r => /kallio-kit-v02\.glb\.gz/.test(r.url()), { timeout: 20000 }).then(() => true, () => false);
      ok(`${name}: a bad deal says it can go bad`, /40% it goes bad/.test(await page.locator('[data-choice="sell-two"]').innerText()));
      ok(`${name}: and the fight's scenery is fetched while it is read`, await ahead);
      await page.locator('[data-action="choose"][data-choice="sell-two"]').click();
      await page.waitForURL(/\/web\/crew-run\/\?campaign=1&outing=/);
      s = await saved(page);
      ok(`${name}: it goes bad, and it is a fight`, s.outing?.door === 'sale-quay-shift' && s.outing.battle === 'battle-kattilahalli-3v3' && s.fightsByDay?.[8] === 1
        && /The deal goes bad\. It is a fight now\./.test(s.outing.opening));
      // v4.78: the quay is a Night Shift place of its own (it fell back to the courtyard).
      ok(`${name}: a getaway, on the quay, not in the boiler hall`, s.outing.goal === 'getaway' && s.outing.anchor === 'sornainen_harbour' && s.outing.kit === 'quay' && s.outing.place === 'The Sörnäinen quay');
      await backToKallio(page, base);
      await fixture(page, quay('[]'));
      await takeDoor(page, 'sale-quay-shift');
      await page.locator(ENTER).click();
      await page.locator('[data-action="choose"][data-choice="sell-two"]').click();
      s = await S(page);
      ok(`${name}: alone, it goes bad without a fight and costs the door`, !s.battle && /too few of you/.test(await page.locator('.outcome-card').innerText()));
      ok(`${name}: no overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const e = errors();
      ok(`${name}: no errors`, e.length === 0, e.join(' | '));
      await page.close();
    }
  } catch (err) { failed += 1; console.log('  FAIL crashed →', err.stack); }
  await browser.close(); server.close();
  console.log(`doors-browser: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
});
