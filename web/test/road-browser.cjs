// The road, in a browser (Act I v4.58).
//
//   NODE_PATH=$(npm root -g) node web/test/road-browser.cjs
//
// road.mjs holds the rules in bare node; this holds the screen: a journey that
// rolls an event opens it (the preview never forecast it), every choice says
// its time, a refused choice is shown and says why, the answer pays, the
// clock reads later, the event survives a reload and blocks nothing but
// itself, and a road fight is a real battle that turns no block and reports
// to no mission. Debug hooks set up fixtures only (story block, the road's
// counter, a crew); every action under test is a real tap.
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
const fixture = (page, fn, arg) => page.evaluate(([f, a]) => { const s = structuredClone(window.__ptv3.state); new Function('s', 'a', f)(s, a); window.__ptv3.debug.setState(s); }, [fn, arg]);
// On the screen, and not under anything: the sheet scrolls by itself, so a place on the screen alone does not say it is seen.
const inView = async (page, sel) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(), on = y => el.contains(document.elementFromPoint(r.left + r.width / 2, y)); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && on(r.top + 6) && on(r.bottom - 6); }).catch(() => false);

server.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [name, vp, touch] of [['desktop', { width: 1280, height: 800 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const page = await browser.newPage({ viewport: vp, hasTouch: touch, isMobile: touch });
      const errors = watchErrors(page);
      await page.goto(`${base}/web/?skip`);
      await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.road?.events?.length));
      await page.locator('#beginButton').click(); await page.waitForSelector('.city-map');
      // FIXTURE: story block 2, three journeys since the last event — the
      // next one is the fourth and always fires.
      await fixture(page, 's.scheduleIndex = 2; s.road = { journeys: 3, since: 3, seen: [], pending: null, minutes: 0, minutesBlock: -1, last: null };');
      await page.waitForSelector('.next-step [data-action="next-step"]');
      const lead = (await S(page)).selectedAnchor;
      // Plan through the bar; the preview must not forecast the road.
      await page.locator('.next-step [data-action="next-step"]').click();
      const preview = await page.locator('.journey-preview').innerText().catch(() => '');
      ok(`${name}: the journey preview says nothing about the road (a surprise)`, preview && !/event|road|trouble|police|risk/i.test(preview), preview.slice(0, 200));
      await page.locator('.next-step [data-action="next-step"]').click();
      await page.waitForSelector('.road-card', { timeout: 5000 }).catch(() => {});
      const s1 = await S(page);
      ok(`${name}: the fourth journey opens a road event`, await page.locator('.road-card').count() === 1 && s1.mode === 'road' && s1.road.pending, JSON.stringify(s1.road));
      ok(`${name}: Aatami still arrived`, s1.selectedAnchor !== lead);
      const event = await page.evaluate(id => window.__ptv3.road.events.find(e => e.id === id), s1.road.pending.id);
      ok(`${name}: the first road event is low-end hustle (tier 0)`, event?.tier === 0, event?.id);
      // On the way the sign names what he is on; where he gets off it names the place.
      const label = await page.locator('.road-layout .sign b').innerText(), to = await page.evaluate(id => window.__ptv3.data.anchors.get(id).label, s1.selectedAnchor);
      ok(`${name}: it says where it happens`, s1.road.pending.phase === 'arrival' && event.scene !== 'tram' ? label === to.toUpperCase() : event.scene === 'tram' ? /^TRAM( \w+)?$/.test(label) : event.scene === 'ride' ? /^(METRO|TRAM \w+|ON THE WAY)$/.test(label) : label === 'ON THE WAY', `${s1.road.pending.phase}: ${label}`);
      // The money stands at the right of a choice, and nothing else: never minutes (owner, 25 December).
      const costs = await page.locator('.road-card .choice-card').evaluateAll(els => els.map(el => el.querySelector('.right')?.innerText ?? ''));
      const eur = c => c.effects.filter(f => f.startsWith('cash:')).reduce((n, f) => n + Number(f.slice(5)), 0);
      ok(`${name}: every choice says what it costs or pays`, JSON.stringify(costs) === JSON.stringify(event.choices.map(c => (eur(c) ? `${eur(c) > 0 ? '+' : '−'}€${Math.abs(eur(c))}` : ''))), costs.join('|'));
      ok(`${name}: and nothing on the screen is a time`, !/\bmin\b|minute|\d\d:\d\d/i.test(await page.locator('body').innerText()));
      ok(`${name}: the first choice is in view without scrolling`, await inView(page, '.road-card .choice-card'));
      // Reload: the event is still waiting, and the ledger cannot skip it.
      await page.reload(); await page.waitForFunction(() => Boolean(window.__ptv3?.data && window.__ptv3.road?.events?.length));
      await page.locator('#resumeButton').click().catch(() => {});
      await page.waitForSelector('.road-card', { timeout: 5000 }).catch(() => {});
      ok(`${name}: a reload comes back to the same event`, await page.locator(`.road-card[data-road="${event.id}"]`).count() === 1);
      await page.locator('[data-mode-target="ledger"]').click();
      ok(`${name}: the road waits for an answer`, await page.locator('.road-card').count() === 1);
      // Answer with the first open choice; check the pay.
      const pick = event.choices.find(c => !(c.requires ?? []).length);
      const before = await S(page);
      await page.locator(`[data-action="road-choose"][data-choice="${pick.id}"]`).click();
      const s2 = await S(page);
      const cashFx = pick.effects.filter(f => f.startsWith('cash:')).reduce((a, f) => a + Number(f.slice(5)), 0);
      ok(`${name}: the answer pays what it said`, s2.cash === before.cash + cashFx, `${before.cash} → ${s2.cash} (${cashFx})`);
      ok(`${name}: the event is seen once and gone`, !s2.road.pending && s2.road.seen.includes(event.id));
      ok(`${name}: the hour did not turn`, s2.scheduleIndex === before.scheduleIndex);
      ok(`${name}: CONTINUE is the one lit action, in view`, await page.locator('.road-layout .primary:visible').count() === 1 && await inView(page, '.road-card .option.primary[data-action="road-continue"]'));
      await page.locator('[data-action="road-continue"]').click(); await page.waitForSelector('.place-layout');
      ok(`${name}: CONTINUE puts him where he was going, with one thing lit`, await page.locator('.place-layout .option.primary').count() === 1);

      // A fight: refused without a crew (shown, with a reason); with two, a
      // real battle that reports to no mission and turns no block.
      await fixture(page, 's.scheduleIndex = 8; s.mode = "road"; s.road = { journeys: 20, since: 0, seen: [], pending: { id: "road-underpass", phase: "transit", from: "kurvi", to: s.selectedAnchor }, minutes: 0, minutesBlock: -1, last: null };');
      await page.waitForSelector('.road-card[data-road="road-underpass"]');
      const stand = page.locator('[data-action="road-choose"][data-choice="stand"]');
      ok(`${name}: without a crew the fight is shown and refused`, await stand.isDisabled() && /crew/i.test(await stand.innerText()), await stand.innerText());
      await fixture(page, 'const ids = a.slice(0, 2); s.recruited = ids; s.deployed = ids; for (const id of ids) s.crewStatus[id].status = "available";',
        await page.evaluate(() => window.__ptv3.data.content.crew.map(c => c.id)));
      // v4.77 (§6.4 step 2): a road fight goes straight to Night Shift, like a
      // door's. Night Shift is stubbed: this gate is about Act I.
      await page.route('**/web/crew-run/**', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Night Shift (stub)</title>' }));
      await page.locator('[data-action="road-choose"][data-choice="stand"]').click();
      await page.waitForURL(/\/web\/crew-run\/\?campaign=1&outing=/);
      const out = await page.evaluate(() => JSON.parse(localStorage.getItem('piritori-to-eden:v3')));
      ok(`${name}: with a crew, standing goes straight to the fight`, out.outing?.kind === 'road' && out.outing.road === 'road-underpass' && out.outing.battle === 'battle-karhupuisto-2v2' && out.outing.goal === 'fight', JSON.stringify(out.outing && { kind: out.outing.kind, road: out.outing.road, goal: out.outing.goal }));
      // v4.71: fought where it happened (in transit from no fight place: the place ahead), by the locals.
      ok(`${name}: fought on the road, by the locals`, out.outing.anchor === out.road.last.to && out.outing.by === 'piritori_independents'
        && out.outing.rivals.every(e => !/Rinne|Leko/.test(e.name)), JSON.stringify({ anchor: out.outing.anchor, by: out.outing.by }));
      // No 3D on this device: the board plays the same road fight, to no mission.
      await page.goto(`${base}/web/?outing=board`);
      await page.waitForFunction(() => Boolean(window.__ptv3?.state?.battle));
      const s3 = await S(page);
      ok(`${name}: on the board it is the same road fight`, s3.mode === 'battle' && s3.battle?.id === 'battle-karhupuisto-2v2' && s3.battle?.road === 'road-underpass' && !s3.outing);
      ok(`${name}: the road fight reports to no mission`, s3.battle?.missionId === null);
      ok(`${name}: no page errors`, errors().length === 0, errors().join(' | '));
      await page.close();
    }
  } catch (error) {
    ok('unhandled road gate error', false, error.stack || error.message);
  } finally {
    await browser.close(); server.close();
    console.log(`\n  ${passed} passed, ${failed} failed`);
    process.exit(failed ? 1 : 0);
  }
});
