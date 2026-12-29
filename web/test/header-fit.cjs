// The city header fits — from a 320px phone to a desktop, with the arcade's
// shell mounted over it.
//
//   NODE_PATH=$(npm root -g) node web/test/header-fit.cjs
//
// Three faults found by filming v4.54, none of which any gate could see: the
// shell's floating HUB button sat on "2003 · AATAMI · ERA I" at every width;
// INTEL read "INTE" at 390px and every value was cut at 360px ("16" for 160);
// the wordmark ran under the day card at 320px. Measured, not eyeballed.
//
// v4.116: the header is three things floating over the picture: the way home,
// one pill (the clock and the money) and pause. The wordmark is on the title
// screen only, so what must keep clear of each other now is those three.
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

// The arcade's shell is only on the deployed site (../hub/shell.js 404s here),
// so a stand-in with the shell's OWN rule is injected after the page's sheet,
// exactly how the real one arrives. Which of the two ways home is on show is the
// game's choice. That there is exactly ONE is not: two sat on each other in
// v4.54, and none at all leaves a player with no way back to the arcade.
const SHELL_RULE = `.arcade-home{position:fixed;top:10px;left:10px;z-index:2147483000;display:inline-flex;min-height:44px;padding:10px 13px}`;

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    // 844 and 915: a phone held sideways. Its header was 920px wide until
    // v4.59 and the whole page scrolled sideways.
    for (const w of [320, 360, 390, 430, 760, 844, 915, 1280]) {
      const touch = w < 760 || w === 844 || w === 915;
      const page = await browser.newPage({ viewport: { width: w, height: touch ? 780 : 800 }, hasTouch: touch, isMobile: touch });
      const errs = watchErrors(page);
      await page.goto(`${base}/web/?skip`);
      await page.waitForFunction(() => Boolean(window.__ptv3?.data));
      await page.locator('#beginButton').click();
      await page.waitForSelector('.city-map');
      const look = () => page.evaluate(() => {
        const box = el => el.getBoundingClientRect(), shown = el => { const r = box(el); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
        const hit = (p, q) => !(p.right <= q.left || q.right <= p.left || p.bottom <= q.top || q.bottom <= p.top);
        const on = el => { const r = box(el), top = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return el.contains(top) || !!top?.closest('#goalButton'); };   // the goal's own button lies over the money it is about
        const ways = [...document.querySelectorAll('.topbar .home, .arcade-home')].filter(shown);
        const shell = document.querySelector('.arcade-home');
        const covered = shell && shown(shell) ? [...document.querySelectorAll('.topbar *')]
          .filter(e => !e.children.length && e.textContent.trim() && shown(e) && hit(box(e), box(shell))).map(e => e.textContent.trim()) : [];
        const clipped = [...document.querySelectorAll('.time-card span, .resource-strip dt, .resource-strip dd')].filter(e => shown(e) && !e.classList.contains('hour-word'))
          .filter(e => e.scrollWidth > e.clientWidth + 0.5 && getComputedStyle(e).display !== 'inline' || box(e).right > box(e.parentElement).right + 0.5).map(e => e.textContent);
        const parts = [...ways, ...document.querySelectorAll('.topbar .hud, #pauseButton')], money = document.querySelector('.res-cash dd');
        return { ways: ways.map(e => e.className), homeOk: ways.length === 1 && box(ways[0]).width >= 44 && box(ways[0]).height >= 44 && on(ways[0]), covered, clipped,
          cash: shown(money) && on(money) ? money.textContent.replace(/\s/g, '') : 'not on show',
          apart: parts.every((a, k) => box(a).left >= 0 && box(a).right <= innerWidth && box(a).top >= 0 && parts.slice(k + 1).every(b => !hit(box(a), box(b)))) && !hit(box(document.querySelector('.time-card')), box(document.querySelector('.resource-strip'))),
          where: parts.map(e => [Math.round(box(e).left), Math.round(box(e).right)].join('-')).join(' '),
          overflowX: document.documentElement.scrollWidth > innerWidth };
      });
      const own = await look();
      ok(`${w}px: one way home, at 44px+`, own.homeOk, JSON.stringify(own.ways));
      await page.evaluate(rule => {
        const s = document.createElement('style'); s.textContent = rule; document.head.appendChild(s);
        const a = document.createElement('a'); a.className = 'arcade-home'; a.textContent = '⌂ Hub'; document.body.appendChild(a);
      }, SHELL_RULE);
      const r = await look();
      ok(`${w}px: on the arcade there is still exactly one way home, at 44px+`, r.homeOk, `${r.ways.length} on show: ${r.ways}`);
      ok(`${w}px: nothing in the header sits under the shell's button`, r.covered.length === 0, r.covered.join(' | '));
      ok(`${w}px: the money is on show`, r.cash === '160', r.cash);
      ok(`${w}px: every resource label and value fits`, r.clipped.length === 0, r.clipped.join(' | '));
      ok(`${w}px: home, the pill and pause keep clear of each other and of the edge`, own.apart && r.apart, `${own.where} / ${r.where}`);
      // The first purchase. The change is named beside the money, never on top of
      // it: the few seconds it is up are the ones when you look at the money.
      await page.locator('[data-action="next-step"]').click();
      await page.locator('[data-choice="buy"]').click();
      const over = await page.evaluate(() => { const a = document.querySelector('.cash-delta')?.getBoundingClientRect(), b = document.querySelector('.res-cash dd').getBoundingClientRect();
        return a ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * (Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) ? 1 : 0) / b.width : null; });
      ok(`${w}px: the change is named and does not cover the money`, over === 0, over === null ? 'no change named' : `${Math.round(over * 100)}% of the number is under it`);
      // FIXTURE (setup only): late in a good run every number is longer.
      await page.evaluate(() => { const s = structuredClone(window.__ptv3.state); s.scheduleIndex = window.__ptv3.data.content.schedule.length - 1; s.cash = 12345; s.debt = 1250; window.__ptv3.debug.setState(s); });
      const late = await look();
      ok(`${w}px: late in the run the money is still on show and fits`, late.cash === '12345' && late.clipped.length === 0, `${late.cash} ${late.clipped.join(' | ')}`);
      ok(`${w}px: and the header still keeps clear`, late.apart, late.where);
      ok(`${w}px: no horizontal scroll`, !own.overflowX && !r.overflowX && !late.overflowX);
      ok(`${w}px: no browser errors`, errs().length === 0, errs().join(' | '));
      await page.close();
    }
    // A phone held sideways: the page must fit, or the command bar is cut
    // off (body overflow is hidden) and cannot be reached by a thumb.
    for (const vp of [{ width: 844, height: 390 }, { width: 915, height: 412 }]) {
      const page = await browser.newPage({ viewport: vp, hasTouch: true, isMobile: true });
      await page.goto(`${base}/web/?skip`);
      await page.waitForFunction(() => Boolean(window.__ptv3?.data));
      await page.locator('#beginButton').tap();
      await page.waitForSelector('.city-map');
      const r = await page.evaluate(() => ({ docH: document.scrollingElement.scrollHeight, vh: innerHeight,
        nav: document.querySelector('.mode-nav').getBoundingClientRect().bottom }));
      ok(`${vp.width}x${vp.height}: the page fits the screen`, r.docH <= r.vh + 1, JSON.stringify(r));
      ok(`${vp.width}x${vp.height}: the command bar is fully on screen`, r.nav <= r.vh + 1, JSON.stringify(r));
      await page.locator('[data-mode-target="ledger"]').tap();
      ok(`${vp.width}x${vp.height}: and answers a tap`, await page.locator('#game').getAttribute('data-mode') === 'ledger');
      // Sideways the book is one narrow sheet: nothing in it may run out past its
      // edge. Looked at after the first purchase, when it has something to say.
      await page.locator('[data-action="to-map"]').tap(); await page.locator('[data-action="next-step"]').tap();
      await page.locator('[data-choice="buy"]').tap(); await page.locator('[data-action="advance"]').tap();
      await page.locator('[data-mode-target="ledger"]').tap(); await page.waitForSelector('.sheet.book');
      const cut = await page.evaluate(() => [...document.querySelectorAll('#modeRoot *')].filter(e => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible')
        .map(e => `.${[...e.classList].join('.')} shows ${e.clientWidth} of ${e.scrollWidth}px`));
      ok(`${vp.width}x${vp.height}: and the book is not cut at the side`, cut.length === 0, cut.join(' | '));
      await page.close();
    }
  } catch (error) {
    ok('unhandled header gate error', false, error.stack || error.message);
  } finally {
    await browser.close();
    server.close();
    console.log(`\n  ${passed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
  }
});
