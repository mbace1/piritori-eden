#!/usr/bin/env node
// From the map into the place and back (js/v3/passage.js): one movement that
// starts and ends on Aatami, never holds a tap, leaves nothing behind, and is
// not there at all for whoever asked for less motion.
//   NODE_PATH=$(npm root -g) node web/test/passage-browser.cjs
const { chromium } = require('playwright');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'))); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
let bad = 0; const ok = (name, pass, more = '') => { if (!pass) bad++; console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${name}${pass || !more ? '' : ` → ${more}`}`); };
const VIEWS = { phone: { viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }, wide: { viewport: { width: 1280, height: 800 } }, still: { viewport: { width: 412, height: 915 }, reducedMotion: 'reduce' } };

async function run(browser, base, name) {
  const page = await (await browser.newContext(VIEWS[name])).newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${base}/web/?skip`); await page.waitForFunction(() => Boolean(window.__ptv3?.data)); await page.locator('#beginButton').click();
  await page.waitForFunction(() => window.__ptv3.map.drawn); await page.waitForTimeout(100); await page.waitForFunction(() => window.__ptv3.map.atRest);
  // Held at its first and last frames, so a slow machine measures the same thing.
  const go = (selector, at) => page.evaluate(([selector, at]) => {
    const him = document.querySelector('.map-aatami circle')?.getBoundingClientRect(), root = document.querySelector('#modeRoot'), tall = root.scrollHeight - root.clientHeight;
    document.querySelector(selector).click();
    const moves = document.getAnimations().filter(a => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition)), passage = window.__ptv3.passage;
    for (const a of moves) { a.pause(); a.currentTime = at === 'end' ? a.effect.getComputedTiming().endTime - .01 : 0; }
    const mid = r => r && { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }, card = mid(document.querySelector('.scene-card')?.getBoundingClientRect()), ghost = mid(document.querySelector('canvas.passage')?.getBoundingClientRect());
    const button = document.querySelector('[data-choice-id], [data-choice]')?.getBoundingClientRect(), top = button && document.elementFromPoint(button.left + 40, button.top + 12)?.closest('button');
    return { passage, moves: moves.length, him: mid(him), card, ghost, mode: window.__ptv3.state.mode, tall, wide: root.scrollWidth - root.clientWidth, tap: Boolean(top), ids: [...document.querySelectorAll('.passage [data-anchor-group], .passage [data-action], .passage [tabindex]')].length };
  }, [selector, at]);
  const end = () => page.evaluate(() => { for (const a of document.getAnimations()) if (!(a instanceof CSSAnimation)) a.finish(); });
  const gone = () => page.waitForFunction(() => !window.__ptv3.passage && !document.querySelector('.passage, .passing'), null, { timeout: 5000 }).then(() => true, () => false);

  const into = await go('[data-action="next-step"]', 'start');
  if (name === 'still') {
    ok('still: the place is simply there', into.mode === 'encounter' && !into.passage && !into.moves, JSON.stringify(into));
    const back = await go('[data-mode-target="route"]', 'start'); ok('still: and so is the map', back.mode === 'route' && !back.passage && !back.moves, JSON.stringify(back));
  } else {
    ok(`${name}: the place comes up out of Aatami`, into.passage === 'into' && Math.hypot(into.card.x - into.him.x, into.card.y - into.him.y) < 3, JSON.stringify(into));
    ok(`${name}: and starts small`, into.card.w < (await page.evaluate(() => document.querySelector('.scene-card').offsetWidth)) * .4);
    ok(`${name}: the old map holds nothing that can be tapped`, into.ids === 0, String(into.ids));
    ok(`${name}: a choice under it can be tapped at once`, into.tap);
    ok(`${name}: the screen does not grow a scroll bar`, into.wide <= 0, String(into.wide));
    await end(); ok(`${name}: nothing is left behind`, await gone());
    const back = await go('[data-mode-target="route"]', 'end');
    ok(`${name}: leaving, the picture goes back to him`, back.passage === 'back' && Boolean(back.ghost), JSON.stringify(back));
    await end(); ok(`${name}: and is gone`, await gone());
    await page.waitForTimeout(100); await page.waitForFunction(() => window.__ptv3.map.atRest);
    const aim = await page.evaluate(() => { const r = document.querySelector('.map-aatami circle').getBoundingClientRect(), s = document.querySelector('.map-stage').getBoundingClientRect(); return r.left > s.left && r.right < s.right && r.top > s.top && r.bottom < s.bottom; });
    ok(`${name}: the map is at rest with him on it`, aim);
    // Cut short: in, out and in again before any of it has finished.
    await page.evaluate(() => { document.querySelector('[data-action="next-step"]').click(); document.querySelector('[data-mode-target="route"]').click(); document.querySelector('[data-action="next-step"]').click(); });
    ok(`${name}: hurried, it still ends clean`, await gone() && await page.evaluate(() => window.__ptv3.state.mode) === 'encounter');
    await page.evaluate(() => document.querySelector('[data-mode-target="ledger"]').click()); ok(`${name}: the ledger is not a place, so it just opens`, await page.evaluate(() => !window.__ptv3.passage));
  }
  ok(`${name}: no errors`, !errors.length, errors.join(' | ')); await page.context().close();
}
server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader'] });
  for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(VIEWS)) await run(browser, `http://127.0.0.1:${server.address().port}`, name);
  await browser.close(); server.close(); console.log(bad ? `  ${bad} failed` : '  the passage: pass'); process.exit(bad ? 1 : 0);
});
