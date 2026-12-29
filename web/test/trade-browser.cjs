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
    // The place he stands in, whether or not it is open already.
    const inside = async () => { await page.locator('[data-action="open-place"], [data-action="open-trade"]').first().waitFor(); if (await page.locator('[data-action="open-place"]').count()) await press('[data-action="open-place"]'); };
    const S = () => page.evaluate(() => { const s = window.__ptv3.state; return { cash: s.cash, stock: { ...s.stock }, capacity: s.capacity, earned: s.chapterEarned, at: s.selectedAnchor }; });
    const euro = async sel => Number((await page.locator(sel).first().innerText()).match(/€(\d+)/)[1]);
    const fits = async (sel, what) => ok(await page.evaluate(s => [...document.querySelectorAll(s)].every(b => { const r = b.getBoundingClientRect(); return !r.width || (r.height >= 43.5 && r.width >= 43.5 && r.right <= innerWidth + .5 && b.scrollWidth <= b.clientWidth + 1); }), sel), `${name}: ${what} are big enough to press and fit`);
    const shot = tag => (CAP ? page.screenshot({ path: `${CAP}/trade-${name}-${tag}.png` }) : null);
    await page.goto(`${BASE}?skip`); await page.waitForFunction(() => Boolean(window.__ptv3?.data)); await press('#beginButton'); await page.waitForSelector('.city-map');
    ok(await page.locator('.bag, .map-node-price').count() === 0, `${name}: before the first pack the map is only a map`);
    // The third morning, on the square, with the first lesson behind him.
    await page.evaluate(() => { const s = structuredClone(window.__ptv3.state); Object.assign(s, { dice: 77, scheduleIndex: 6, selectedAnchor: 'piritori', cash: 300, capacity: 4, chapterEarned: 23, seen: { piritori: 6, siltasaari: 3, harju: 1 }, revealedOffers: ['offer-piritori-buy', 'offer-siltasaari-sell'] }); s.flags.push('first-purchase-made'); s.choices = { 'enc-first-purchase': 'buy', 'enc-first-sale': 'complete' }; window.__ptv3.debug.setState(s); });
    await page.waitForSelector('.bag'); await page.waitForTimeout(900); await shot('map');
    ok(/€100 to go/.test(await page.locator('.aim').innerText()), `${name}: and what the money is for`);
    const label = id => page.locator(`.map-node[data-anchor-group="${id}"]`);
    const tip = page.locator('.deal[data-good]'); if (await tip.count()) ok(await page.locator(`.bag [data-good="${await tip.first().getAttribute('data-good')}"]`).getAttribute('aria-pressed') === 'true', `${name}: the map shows the prices of the good in the tip`);
    if (await page.locator('.bag [data-good="piri"]').getAttribute('aria-pressed') !== 'true') { await press('.bag [data-good="piri"]'); await page.waitForTimeout(250); }
    ok(/^\d+ \/ \d+$/.test((await label('siltasaari').locator('.map-node-price').textContent()).trim()) && await label('torkkelinmaki').locator('.map-node-price').count() === 0, `${name}: the prices he knows are on the map and the others are not`);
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
    await page.evaluate(() => { const v = structuredClone(window.__ptv3.state); v.selectedAnchor = 'siltasaari'; v.mode = 'route'; v.scheduleIndex = 7; window.__ptv3.debug.setState(v); }); await inside(); await press('[data-action="open-trade"]'); await page.waitForSelector('.goods'); await page.waitForTimeout(400); await shot('sell');
    s = await S(); const pays = await euro('[data-action="sell-pack"][data-good="koka"]'), gain = Number((await page.locator('[data-action="sell-pack"][data-good="koka"] u').innerText()).replace('−', '-')); await press('[data-action="sell-pack"][data-good="koka"]'); t = await S();
    ok(t.cash === s.cash + pays && t.stock.koka === 0 && t.earned === Math.max(0, s.earned + gain), `${name}: €${pays} for it, and ${gain} of that counts`);
    ok(await euro('[data-action="sell-pack"][data-good="koka"]') < pays, `${name}: and the next would bring less`);
    ok(new RegExp(`€${pays}`).test(await page.locator('.sheet.trade [role="status"]').innerText()), `${name}: it says what happened`);

    // Something is going on (street.js). A cheap bag that is not what he says it is: ask, and you know; buy it anyway, and somebody opens one.
    await press('[data-action="close-trade"]');
    const going = async kind => { const found = await page.evaluate(async kind => {
      const url = performance.getEntriesByType('resource').map(e => e.name), T = await import(url.find(n => /v3\/trade\.js/.test(n))), d = window.__ptv3.data;
      for (let dice = 1; dice < 600; dice += 1) for (const at of [5, 6, 7]) for (const a of d.map.anchors.filter(T.isMarket)) {
        const v = structuredClone(window.__ptv3.state); Object.assign(v, { dice, scheduleIndex: at, selectedAnchor: a.id, mode: 'route', cash: 400, capacity: 9 }); v.market = {}; for (const g of Object.keys(v.stock)) { v.stock[g] = 0; delete v.paid[g]; }
        const e = T.streetAt(v, d, a.id); if (e?.kind !== kind || kind === 'flood' && !e.bad) continue;
        if (kind === 'bulk') { v.stock[e.good] = e.n; v.paid[e.good] = { n: e.n, eur: e.n * 10 }; } window.__ptv3.debug.setState(v); return e; }
      return null; }, kind); await inside(); await page.waitForSelector('.going-on'); await page.waitForTimeout(300); return found; };
    let e = await going('flood'); await shot('flood');
    ok(new RegExp(`€${await euro('.going-on [data-action="open-trade"]')}`).test(await page.locator('.going-on').innerText()), `${name}: what he asks for it is said`); await fits('.going-on button', 'what is going on');
    await press('[data-action="ask-around"]'); ok(/It is not/.test(await page.locator('.found-out').innerText()) && await page.evaluate(() => window.__ptv3.state.market.street.asked.length) === 1, `${name}: he asked, and it is bad`);
    await press('.going-on [data-action="open-trade"]'); await press(`[data-action="buy-pack"][data-good="${e.good}"]`); ok(/bad/.test(await page.locator('.sheet.trade').innerText()), `${name}: the pack he bought anyway is marked`);
    await press('[data-action="throw-away"]'); ok((await S()).stock[e.good] === 0, `${name}: and can be thrown away`); await press('[data-action="close-trade"]');
    // Sold on instead: over a few cities somebody sees it, and that is a scene with a way out.
    await page.evaluate(async good => { const T = await import(performance.getEntriesByType('resource').map(r => r.name).find(n => /v3\/trade\.js/.test(n))), d = window.__ptv3.data;
      for (let dice = 1; dice < 400; dice += 1) { const v = structuredClone(window.__ptv3.state); Object.assign(v, { dice, selectedAnchor: 'harju' }); v.stock[good] = 1; v.paid[good] = { n: 1, eur: 20 }; v.market = { bad: { [good]: { n: 1, known: false } } }; if (T.sellPack(structuredClone(v), d, good).trouble) { window.__ptv3.debug.setState(v); return; } } }, e.good);
    await inside(); await press('[data-action="open-trade"]'); s = await S(); await press(`[data-action="sell-pack"][data-good="${e.good}"]`); await page.waitForSelector('[data-road="road-bad-pack"]'); await page.waitForTimeout(300); await shot('soured');
    ok((await S()).cash === s.cash && await page.locator('[data-action="road-choose"]:not([disabled])').count() >= 1, `${name}: he does not pay, and there is a way out of it`);
    await press('[data-choice="go"]'); await press('[data-action="road-continue"]'); ok((await S()).at === 'harju', `${name}: he is still where he was`);
    e = await going('bulk'); s = await S(); await shot('bulk'); await press('[data-action="sell-bulk"]'); t = await S(); ok(t.stock[e.good] === 0 && t.cash > s.cash, `${name}: all of it at once`);
    e = await going('find'); await press('[data-action="take-find"]'); ok((await S()).stock[e.good] === e.n, `${name}: what somebody dropped is his`);

    // The book has the same prices, and nothing runs off the side.
    await page.evaluate(() => { const v = structuredClone(window.__ptv3.state); v.mode = 'ledger'; window.__ptv3.debug.setState(v); }); await page.waitForSelector('.board-table'); await shot('book');
    ok(await page.locator('.board-table tbody tr').count() === await page.evaluate(() => window.__ptv3.data.map.anchors.filter(a => a.sliceState === 'active').length), `${name}: the book lists every place`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing runs off the side`); assert.deepEqual(errors, [], name); await page.close();
  };
  try { await Promise.all([one(SIZES[0]), one(SIZES[3])]); await Promise.all([one(SIZES[1]), one(SIZES[2])]); console.log(`the trade: ${n} checks passed`); } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
