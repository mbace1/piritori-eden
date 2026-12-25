// The trade (v4.117) pressed the way a thumb would press it: the price on the
// button is the price he pays, the map shows what he knows, and money buys room.
//   NODE_PATH=$(npm root -g) node web/test/trade-browser.cjs
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const BASE = process.env.PIRITORI_TEST_URL || 'http://127.0.0.1:8781/web/', CAP = process.env.PIRITORI_CAPTURE_DIR;
const SIZES = [['phone', 390, 844, true], ['small', 320, 568, true], ['side', 844, 390, true], ['wide', 1280, 800, false]];
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let n = 0; const ok = (c, m) => { assert(c, m); n += 1; };
  const one = async ([name, width, height, touch]) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'en-US' }), errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.setDefaultTimeout(15000);
    const press = async sel => { const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await (touch ? el.tap() : el.click()); };
    const S = () => page.evaluate(() => { const s = window.__ptv3.state; return { cash: s.cash, stock: { ...s.stock }, capacity: s.capacity, earned: s.chapterEarned, at: s.selectedAnchor }; });
    const euro = async sel => Number((await page.locator(sel).first().innerText()).match(/€(\d+)/)[1]);
    const fits = async (sel, what) => ok(await page.evaluate(s => [...document.querySelectorAll(s)].every(b => { const r = b.getBoundingClientRect(); return !r.width || (r.height >= 43.5 && r.width >= 43.5 && r.right <= innerWidth + .5 && b.scrollWidth <= b.clientWidth + 1); }), sel), `${name}: ${what} are big enough to press and fit`);
    const shot = tag => (CAP ? page.screenshot({ path: `${CAP}/trade-${name}-${tag}.png` }) : null);
    await page.goto(`${BASE}?skip`); await page.waitForFunction(() => Boolean(window.__ptv3?.data)); await press('#beginButton'); await page.waitForSelector('.city-map');
    ok(await page.locator('.bag, .map-node-price').count() === 0, `${name}: before the first pack the map is only a map`);
    // The third morning, on the square, with the first lesson behind him.
    await page.evaluate(() => { const s = structuredClone(window.__ptv3.state); Object.assign(s, { dice: 77, scheduleIndex: 6, selectedAnchor: 'piritori', cash: 300, capacity: 4, chapterEarned: 23, seen: { piritori: 6, siltasaari: 3, harju: 1 }, revealedOffers: ['offer-piritori-buy', 'offer-siltasaari-sell'] }); s.flags.push('first-purchase-made'); s.choices = { 'enc-first-purchase': 'buy', 'enc-first-sale': 'complete' }; window.__ptv3.debug.setState(s); });
    await page.waitForSelector('.bag'); await page.waitForTimeout(900); await shot('map');
    ok(/€23 of €400/.test(await page.locator('.aim').innerText()), `${name}: and what the money is for`);
    const label = id => page.locator(`.map-node[data-anchor-group="${id}"]`);
    ok(/^\d+ \/ \d+$/.test((await label('siltasaari').locator('.map-node-price').textContent()).trim()) && (await label('torkkelinmaki').locator('.map-node-price').textContent()).trim() === '?', `${name}: the prices he knows are on the map and the others are not`);
    ok(await page.evaluate(() => [...document.querySelectorAll('.map-node.current, .map-node.present, .map-node.buyer')].every(g => !g.classList.contains('unnamed'))), `${name}: the places he deals with are named`);
    await fits('.bag .chip', 'the goods');
    const piri = await label('siltasaari').locator('.map-node-price').textContent(); await press('.bag [data-good="koka"]'); await page.waitForTimeout(250);
    ok(await label('siltasaari').locator('.map-node-price').textContent() !== piri && await page.locator('.bag [data-good="koka"]').getAttribute('aria-pressed') === 'true', `${name}: another good, other prices`);

    // Buying: the sum on the button leaves his pocket.
    await press('[data-action="open-place"]'); await press('[data-action="open-trade"]'); await page.waitForSelector('.goods'); await page.waitForTimeout(500); await shot('buy');
    await fits('.goods button', 'the prices'); let s = await S();
    for (const good of ['piri', 'koka']) { const asks = await euro(`[data-action="buy-pack"][data-good="${good}"]`); await press(`[data-action="buy-pack"][data-good="${good}"]`); const t = await S(); ok(t.cash === s.cash - asks && t.stock[good] === (s.stock[good] ?? 0) + 1, `${name}: one ${good} for €${asks}`); s = t; }
    ok(await page.locator('[data-action="sell-pack"][data-good="pilvi"]').isDisabled(), `${name}: what he has not got he cannot sell`);
    await page.evaluate(() => { const t = structuredClone(window.__ptv3.state); t.stock.pilvi = 2; t.paid.pilvi = { n: 2, eur: 30 }; window.__ptv3.debug.setState(t); }); await page.waitForSelector('.goods');
    ok(await page.locator('[data-action="buy-pack"]:not([disabled])').count() === 0 && /No room/.test(await page.locator('.sheet.trade').innerText()), `${name}: full pockets buy nothing, and it says so`);
    await press('[data-action="close-trade"]');

    // Room is for sale, at the street seller's, once.
    await page.locator('[data-action="open-shop"], [data-action="shop"], [data-action="open-street"]').first().waitFor(); await press('[data-action="open-shop"], [data-action="shop"], [data-action="open-street"]'); await page.waitForSelector('[data-action="buy-carry"]'); await page.waitForTimeout(300); await shot('coat');
    s = await S(); const coat = await euro('[data-action="buy-carry"]'); await press('[data-action="buy-carry"]'); let t = await S();
    ok(t.cash === s.cash - coat && t.capacity === s.capacity + 2, `${name}: a coat for €${coat} is room for two more`);

    // Selling where they know him: what it brings, and what of it is his.
    await page.evaluate(() => { const v = structuredClone(window.__ptv3.state); v.selectedAnchor = 'siltasaari'; v.mode = 'route'; v.scheduleIndex = 7; window.__ptv3.debug.setState(v); }); await page.waitForSelector('[data-action="open-place"]'); await press('[data-action="open-place"]'); await press('[data-action="open-trade"]'); await page.waitForSelector('.goods'); await page.waitForTimeout(400); await shot('sell');
    s = await S(); const pays = await euro('[data-action="sell-pack"][data-good="koka"]'), gain = Number((await page.locator('[data-action="sell-pack"][data-good="koka"] u').innerText()).replace('−', '-')); await press('[data-action="sell-pack"][data-good="koka"]'); t = await S();
    ok(t.cash === s.cash + pays && t.stock.koka === 0 && t.earned === Math.max(0, s.earned + gain), `${name}: €${pays} for it, and ${gain} of that counts`);
    ok(await euro('[data-action="sell-pack"][data-good="koka"]') < pays, `${name}: and the next would bring less`);
    ok(new RegExp(`€${pays}`).test(await page.locator('.sheet.trade [role="status"]').innerText()), `${name}: it says what happened`);

    // The book has the same prices, and nothing runs off the side.
    await press('[data-action="close-trade"]'); await page.evaluate(() => { const v = structuredClone(window.__ptv3.state); v.mode = 'ledger'; window.__ptv3.debug.setState(v); }); await page.waitForSelector('.board-table'); await shot('book');
    ok(await page.locator('.board-table tbody tr').count() === await page.evaluate(() => window.__ptv3.data.map.anchors.filter(a => a.sliceState === 'active').length), `${name}: the book lists every place`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing runs off the side`); assert.deepEqual(errors, [], name); await page.close();
  };
  try { await Promise.all([one(SIZES[0]), one(SIZES[3])]); await Promise.all([one(SIZES[1]), one(SIZES[2])]); console.log(`the trade: ${n} checks passed`); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
