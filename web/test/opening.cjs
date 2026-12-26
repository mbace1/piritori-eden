// The arrival and the city's sound (Act I v4.59).
//
//   NODE_PATH=$(npm root -g) node web/test/opening.cjs
//
// Owner, 2026-09-27: "sure, setting up" (an arrival on Begin) and "yes" to a
// tram bell, the till and rain. Held here: the arrival plays on a NEW run and
// not on Resume or with ?skip; it is skippable from frame one by a tap, the
// SKIP button or a key, and goes on its own; it never changes the save; under
// reduced motion it is told in stills; after it the next step is lit. Sound
// wakes on Begin, goes through one master gain, and the pause menu's SOUND
// switch really stops it and is remembered.
// v4.122: the arrival is seven pictures from the 3D places with one line at a
// time (web/js/v3/cinema.js): no video, never a black screen, pictures fetched
// two ahead, and it can be watched again from the book.
// v4.116: sellers and the ramen counter are in their place, one tap in from the
// map, and a trip ends in the place it goes to.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary',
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


const ready = page => page.waitForFunction(() => Boolean(window.__ptv3?.data));
// Every line of the arrival, in the order it is said, until it is over.
const watch = page => page.evaluate(() => new Promise(done => {
  const said = [], shots = []; let dark = 0; const go = () => {
    const f = window.__ptv3.story_scene; if (!f) return done({ said, shots, dark });
    const line = document.querySelector('#story .story-words.said p')?.textContent; if (line && said.at(-1) !== line) said.push(line);
    const all = [...document.querySelectorAll('#story .story-picture')], on = all.filter(img => img.classList.contains('on')), at = shots[f.shot] ??= { picture: f.picture, shown: 0, asked: 0, moves: false };
    if (!on.length && f.shot) dark += 1; if (on[0] === all[f.shot]) at.shown = all[f.shot].naturalWidth; at.asked = Math.max(at.asked, all.filter(img => img.src).length); at.moves ||= getComputedStyle(all[f.shot]).animationName !== 'none'; setTimeout(go, 40);
  }; go();
}));
const gone = page => page.waitForSelector('#story', { state: 'detached', timeout: 6000 }).catch(() => {});
const save = page => page.evaluate(() => JSON.stringify(window.__ptv3.state));

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const [name, vp, touch] of [['desktop', { width: 1280, height: 800 }, false], ['phone', { width: 390, height: 844 }, true]].filter(([n]) => !process.argv[2] || process.argv[2] === n)) {
      const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch });
      // Each goto leaves a page with the relief map's WebGL context, whose
      // teardown under SwiftShader can pass 30 s (CI run 1101): give it room.
      ctx.setDefaultNavigationTimeout(120000);
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      await page.goto(`${base}/web/`); await ready(page);
      await page.locator('#beginButton').click();
      ok(`${name}: Begin opens the arrival`, await page.locator('#story').isVisible());
      const s0 = await save(page);
      const sound = await page.evaluate(() => window.__ptv3.sound);
      ok(`${name}: sound woke on Begin, through one master gain`, sound.on && sound.running && sound.gain > 0, JSON.stringify(sound));
      ok(`${name}: what is under it cannot be pressed`, await page.evaluate(() => [...document.querySelector('#game').children].every(el => el.id === 'story' || el.inert)));
      // Left alone it tells the whole story, one line at a time, and ends.
      const seen = await watch(page), text = seen.said.join(' '); await gone(page);
      ok(`${name}: seven pictures, each one shown, never a black screen`, seen.shots.length === 7 && seen.shots.every(f => f?.shown >= 800) && new Set(seen.shots.map(f => f.picture)).size === 7 && !seen.dark, JSON.stringify(seen));
      ok(`${name}: the camera moves, there is no video, and they are fetched two ahead`, seen.shots.every(f => f.moves) && seen.shots[0].asked === 3 && await page.locator('#story video').count() === 0, JSON.stringify(seen.shots));
      ok(`${name}: one line at a time`, seen.said.length === 4, JSON.stringify(seen.said));
      ok(`${name}: it names the place, the year and what Aatami carries`, /Kallio, 2003/.test(text) && /Piritori/.test(text) && /€160/.test(text), text);
      ok(`${name}: the arrival is noir: rain, the debt due, the ramen sign up Vaasankatu, the man in the fur hat`,
        /rained for a week/.test(text) && /grows by €5 every night/.test(text) && !/due on day/.test(text) && /Tokon Ramen/.test(text) && /fur hat/.test(text), text);
      ok(`${name}: left alone, it ends by itself, and the city is awake`, await page.locator('#story').count() === 0 && await page.evaluate(() => [...document.querySelector('#game').children].every(el => !el.inert)));
      ok(`${name}: the arrival never changed the save`, await save(page) === s0);
      // Again, from the book. Skip by the button on desktop, by a tap anywhere on a phone.
      await page.locator('[data-mode-target="ledger"]').click(); await page.locator('.book-tabs [data-page="jobs"]').click(); const s1 = await save(page); await page.locator('[data-action="watch-arrival"]').click();
      ok(`${name}: it can be watched again from the book`, await page.locator('#story').isVisible());
      if (touch) await page.locator('#story').tap({ position: { x: 190, y: 300 } }); else await page.locator('.story-skip').click();
      await gone(page);
      ok(`${name}: skipping ends it at once`, await page.locator('#story').count() === 0);
      ok(`${name}: nor did watching it again`, await save(page) === s1);
      ok(`${name}: and the book is still open where it was`, await page.locator('[data-action="watch-arrival"]').isVisible());
      await page.locator('[data-action="to-map"]').click(); await page.waitForSelector('.city-map');
      ok(`${name}: after it, one lit next step`, await page.locator('.next-step .primary').count() === 1);
      // The Piritori street seller keeps the gear (GDD §10.2); unlit.
      await page.locator('[data-action="open-place"]').click();
      await page.waitForSelector('.place-layout[data-place="piritori"]');
      const shopBtn = page.locator('[data-action="open-shop"]');
      ok(`${name}: the street seller is at Piritori on day one, unlit`, await shopBtn.count() === 1 && /The street seller/.test(await shopBtn.innerText())
        && !(await shopBtn.evaluate(el => el.classList.contains('primary'))));
      ok(`${name}: Tokon Ramen is not at Piritori`, await page.locator('[data-action="open-ramen"]').count() === 0);
      await shopBtn.click();
      ok(`${name}: the street seller sells gear`, await page.locator('.street-layout [data-action="buy-equipment"]').count() > 0);
      await page.locator('[data-action="leave-shop"]').click();
      // Tokon Ramen, Vaasankatu (answer 16): travel there, open on day one.
      await page.locator('[data-mode-target="route"]').click(); await page.waitForSelector('.city-map');
      await page.waitForFunction(() => window.__ptv3.map.atRest); await page.locator('[data-anchor-group="vaasankatu"] .map-anchor-hit').click();
      await page.locator('.next-step[data-step="commit"] [data-action="next-step"]').click();
      await page.waitForSelector('.place-layout[data-place="vaasankatu"]');
      const ramenBtn = page.locator('[data-action="open-ramen"]');
      ok(`${name}: at Vaasankatu, Tokon Ramen is open on day one, unlit`, await ramenBtn.count() === 1 && !(await ramenBtn.evaluate(el => el.classList.contains('primary'))));
      await ramenBtn.click();
      ok(`${name}: inside, Toko Slomo speaks; the counter sells a bowl and early weapons, no gun`, await page.locator('.ramen-layout .toko-line').count() >= 1
        && await page.locator('[data-action="buy-bowl"]').count() === 1 && await page.locator('[data-action="buy-toko-weapon"]').count() >= 3
        && await page.locator('[data-action="buy-toko-weapon"][data-equipment="first-handgun"]').count() === 0);
      const cash0 = await page.evaluate(() => window.__ptv3.state.cash);
      const knew = await page.evaluate(() => [...window.__ptv3.state.revealedOffers]);
      await page.locator('[data-action="buy-bowl"]').click();
      const after = await page.evaluate(() => ({ cash: window.__ptv3.state.cash, offers: [...window.__ptv3.state.revealedOffers] }));
      const told = after.offers.filter(id => !knew.includes(id));
      ok(`${name}: a bowl costs €6 and he names one buyer`, after.cash === cash0 - 6 && told.length === 1, JSON.stringify(after));
      ok(`${name}: what he heard is said aloud, with the price`, /pays €\d+ for piri today/.test(await page.locator('.toko-told').innerText().catch(() => '')));
      const place = (await page.locator('.toko-told').innerText().catch(() => '')).match(/“(.+?)\. Somebody/)?.[1];
      const price = (await page.locator('.toko-told').innerText().catch(() => '')).match(/pays (€\d+)/)?.[1];
      ok(`${name}: one bowl a block`, await page.locator('[data-action="buy-bowl"]').isDisabled());
      await page.locator('[data-action="leave-shop"]').click();
      await page.locator('[data-mode-target="ledger"]').click(); await page.locator('.book-tabs [data-page="money"]').click();
      // The price table: a buyer he knows rings him with his price.
      const line = (await page.locator('.board-table tbody tr').allInnerTexts()).find(t => t.includes(place)) ?? '';
      ok(`${name}: that buyer is in the book, at that price`, Boolean(place && price) && line.includes(price), `${place} ${price}: ${line}`);
      await page.locator('[data-action="to-map"]').click();
      ok(`${name}: back on the map`, await page.locator('.city-map').count() === 1);
      // A key skips too, and does not press Begin again on its way up.
      await page.goto(`${base}/web/`); await ready(page);
      await page.locator('#beginButton').click();
      await page.keyboard.press('Space'); await gone(page);
      ok(`${name}: a key skips it`, await page.locator('#story').count() === 0);
      // Resume and ?skip never replay it.
      await page.goto(`${base}/web/`); await ready(page);
      await page.locator('#resumeButton').click();
      ok(`${name}: Resume goes straight to the city`, await page.locator('#story').count() === 0);
      await page.goto(`${base}/web/?skip`); await ready(page);
      await page.locator('#beginButton').click();
      ok(`${name}: ?skip goes straight to the city`, await page.locator('#story').count() === 0);
      // The pause menu's sound switch.
      await page.locator('#pauseButton').click();
      const sw = page.locator('[data-pause="sound"]');
      ok(`${name}: the pause menu has a sound switch, on`, /^Sound: on$/.test((await sw.innerText()).trim()));
      await sw.click();
      const off = await page.evaluate(() => window.__ptv3.sound);
      ok(`${name}: Sound off stops every voice`, !off.on && !off.running, JSON.stringify(off));
      ok(`${name}: and says so`, /^Sound: off$/.test((await page.locator('[data-pause="sound"]').innerText()).trim()));
      await page.goto(`${base}/web/?skip`); await ready(page);
      await page.locator('#resumeButton').click();
      const kept = await page.evaluate(() => window.__ptv3.sound);
      ok(`${name}: the switch is remembered`, !kept.on && !kept.running, JSON.stringify(kept));
      ok(`${name}: no page errors`, errors().length === 0, errors().join(' | '));
      await ctx.close();
    }
    // Reduced motion: the same story, and nothing in it moves.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    ctx.setDefaultNavigationTimeout(120000);
    const page = await ctx.newPage();
    await page.goto(`${base}/web/`); await ready(page);
    await page.locator('#beginButton').click();
    ok('reduced motion: the arrival stands still', await page.evaluate(() => window.__ptv3.story_scene.still && [...document.querySelectorAll('#story *')].every(el => { const c = getComputedStyle(el); return c.animationName === 'none' && parseFloat(c.transitionDuration) === 0; })));
    const seen = await watch(page);
    ok('reduced motion: the same lines, in pictures', seen.said.length === 4 && seen.shots.length === 7 && seen.shots.every(f => f.shown >= 800 && !f.moves), JSON.stringify(seen));
    await ctx.close();
  } catch (error) {
    ok('unhandled opening gate error', false, error.stack || error.message);
  } finally {
    await browser.close(); server.close();
    console.log(`\n  ${passed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
  }
});
