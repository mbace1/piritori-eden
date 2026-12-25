// The title screen keeps the campaign you had (shelf.js, v4.115), pressed the
// way a thumb would press it, on a phone.
//   NODE_PATH=$(npm root -g) node web/test/shelf-browser.cjs
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const BASE = process.env.PIRITORI_TEST_URL || 'http://127.0.0.1:8781/web/', KEY = 'piritori-to-eden:v3';
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let n = 0; const ok = (c, m) => { assert(c, m); n += 1; };
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), errors = [], asked = []; let answer = false;
    page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => { asked.push(d.message()); return answer ? d.accept() : d.dismiss(); });
    const title = async () => { await page.goto(`${BASE}?skip`); await page.waitForFunction(() => Boolean(window.__ptv3?.data)); };
    const buttons = () => page.evaluate(() => [...document.querySelectorAll('.splash-actions button')].filter(b => !b.hidden).map(b => (b.classList.contains('primary') ? '*' : '') + b.textContent.trim()));
    const day = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)).scheduleIndex, KEY), to = i => page.evaluate(i => { const s = structuredClone(__ptv3.state); s.scheduleIndex = i; s.logs.push('x'); __ptv3.debug.setState(s); }, i);
    await title(); assert.deepEqual(await buttons(), ['*BEGIN ERA I']); n += 1; await page.locator('#beginButton').tap(); await page.waitForSelector('.city-map');
    await to(17); await title();
    assert.deepEqual(await buttons(), ['*RESUME DAY 9 · NIGHT', 'START OVER'], 'what you were doing comes first'); n += 1;
    const box = await page.evaluate(() => [...document.querySelectorAll('.splash-actions button')].filter(b => !b.hidden).every(b => { const r = b.getBoundingClientRect(); return r.height >= 44 && r.bottom <= innerHeight && r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1; })); ok(box, 'every button fits the phone');
    await page.locator('#beginButton').tap(); await page.waitForSelector('.city-map'); ok(await day() === 0 && !asked.length, 'START OVER begins at once: nothing is lost');
    await title(); assert.deepEqual((await buttons()).at(-1), 'BRING BACK DAY 9 · NIGHT'); n += 1;
    await Promise.all([page.waitForNavigation(), page.locator('#restoreButton').tap()]); await page.waitForFunction(() => Boolean(window.__ptv3?.data));
    ok(await day() === 17, 'day 9 is back'); ok((await buttons())[0] === '*RESUME DAY 9 · NIGHT', 'and it is the one to resume');
    // A third campaign would push one off, so it asks, and no means no.
    await page.locator('#beginButton').tap(); await page.waitForSelector('.city-map'); await to(4); await title(); await page.locator('#beginButton').tap(); await page.waitForTimeout(300);
    ok(asked.length === 1 && /DAY 9 · NIGHT.*DAY 3 · DAY will be gone/.test(asked[0]), `it names the one that goes: ${asked}`); ok(await day() === 4 && await page.locator('#splash').isVisible(), 'and NO changes nothing');
    answer = true; await page.locator('#beginButton').tap(); await page.waitForSelector('.city-map'); ok(await day() === 0, 'YES begins');
    await title(); ok((await buttons()).at(-1) === 'BRING BACK DAY 9 · NIGHT', 'day 9 is still on the shelf'); assert.deepEqual(errors, []);
    if (process.env.PIRITORI_CAPTURE_DIR) { await page.evaluate(() => 0); await page.screenshot({ path: `${process.env.PIRITORI_CAPTURE_DIR}/title.png` }); }
    console.log(`the shelf: ${n} checks passed`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
