// Auto battle in a real browser (Act I v4.132): a door fight from Kallio, played by nobody but Auto. It has to finish,
// give the fight back when something is the player's to decide, stop when told to, and be paid for once back in Kallio.
const assert = require('node:assert/strict'); const { chromium } = require('playwright');
const root = process.env.PIRITORI_TEST_URL || process.env.CREW_RUN_URL?.replace(/crew-run\/$/, '') || 'http://localhost:8791/web/', only = process.argv[2];
const RUNS = [['fight', 'hit-courtyard-ledger', 'torkkelinmaki', 'buy-in', .25, 390, 780], ['getaway', 'pickup-fish-stall', 'hakaniemi', 'skim', .5, 780, 390]];
async function play(browser, [name, door, anchor, choice, odds, W, H]) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true }), p = await context.newPage(), errors = []; p.setDefaultTimeout(30000); p.on('pageerror', e => errors.push(e.stack || e.message));
  await p.addInitScript(() => localStorage.setItem('piritori-fight-sharpness', '0'));
  await p.goto(`${root}?skip&talk=off`); await p.waitForFunction(() => window.__ptv3?.data && window.__ptv3.story?.case); await p.locator('#beginButton').click(); await p.waitForTimeout(300);
  await p.evaluate(async ({ door, anchor, choice, odds }) => {
    const { deterministicRoll } = await import(performance.getEntriesByType('resource').map(e => e.name).find(n => /v3\/state\.js/.test(n))), s = structuredClone(window.__ptv3.state), crew = window.__ptv3.data.content.crew.map(c => c.id).slice(0, 2);
    Object.assign(s, { scheduleIndex: 15, selectedAnchor: anchor, recruited: crew, deployed: [...crew], cash: 200, intel: 9, dice: 1 }); s.stock.piri = 3; while (deterministicRoll(s, `escalate:${door}:${choice}`) >= odds) s.dice += 1;
    s.doors = { offers: { 15: [{ template: door, anchor }] }, taken: {} }; window.__ptv3.debug.setState(s);
  }, { door, anchor, choice, odds });
  for (const q of [`[data-action="look-door"][data-door="${door}"]`, `[data-action="take-door"][data-door="${door}"]`, '[data-action="open-encounter"]', `[data-action="choose"][data-choice="${choice}"]`]) { await p.locator(q).first().click(); await p.waitForFunction(() => !window.__ptv3?.passage && !document.querySelector('.passage, .passing')).catch(() => {}); }
  await p.waitForURL(/crew-run/); await p.waitForFunction(() => window.fightModule?.metrics().renderedFrames > 0 && !document.querySelector('.cut')); await p.locator('#crew-deploy').click();
  const rested = () => p.waitForFunction(() => { document.querySelector('.face-skip')?.click(); return !window.fightModule.metrics().busy && !document.querySelector('.face-off') && !document.body.classList.contains('scene'); }, null, { timeout: 90000, polling: 250 });
  await p.waitForTimeout(1500); await rested();
  const over = () => p.evaluate(() => !document.getElementById('crew-screen').hidden), on = () => p.evaluate(() => document.body.classList.contains('auto-on')), start = async () => { const held = await p.locator('#auto-fight').textContent() === 'Carry on'; await p.locator('#auto-fight').click(); if (name === 'fight' && !held) { assert.equal(await p.locator('#tactical-preview .order').count(), 2, 'two ways to fight'); await p.locator('#commit-preview').click(); } };
  assert.match(await p.locator('#coming').textContent(), /coming at|Nobody can|on the rails/, 'the fight says what is coming');
  await p.evaluate(() => { const box = document.getElementById('mission-goal'), was = () => document.body.classList.contains('resolving'); let before = '', playing = false; window.__early = []; window.__acting = 0; new MutationObserver(() => { const now = was(); if (now && playing && box.textContent !== before) window.__early.push(`${before} -> ${box.textContent}`); before = box.textContent; playing = now; if (document.querySelector('#selected-unit.acting h2')?.textContent.includes('→')) window.__acting += 1; }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
  await start(); assert.equal(await on(), true); assert.equal(await p.locator('#auto-fight').textContent(), 'Stop'); assert.equal(await p.locator('#auto-note').isVisible(), true);
  await p.locator('#auto-fight').click(); await rested(); assert.equal(await on(), false, 'it stops when told to'); assert.equal(await p.locator('#auto-fight').textContent(), 'Auto', 'and forgets how'); const handed = [];
  for (let i = 0; i < 12 && !await over(); i += 1) {
    await start(); await p.waitForFunction(() => !document.body.classList.contains('auto-on') || !document.getElementById('crew-screen').hidden, null, { timeout: 150000, polling: 250 }); await rested().catch(() => {});
    if (await over()) break; const why = await p.evaluate(() => document.querySelector('[data-police]') ? 'police' : document.getElementById('hint').textContent || document.getElementById('coming').textContent); assert.ok(why, 'it says why it gave the fight back'); handed.push(why);
    assert.equal(await p.locator('#auto-fight').textContent(), 'Carry on', 'one press and they go on the same way');
    if (why === 'police') { await p.locator('[data-police]').first().click(); await rested(); }
  }
  assert.equal(await over(), true, 'auto finished it');
  // Nobody had won before the last of them was seen to go down (v4.154).
  assert.deepEqual(await p.evaluate(() => window.__early ?? []), [], 'the goal box waits for the blow'); if (name !== 'getaway') assert.ok(await p.evaluate(() => window.__acting) > 0, 'a blow says whose it is and on whom');
  // The result lies under a picture of how it went, and the dark between the two has gone (v4.153).
  await p.waitForFunction(() => document.body.classList.contains('scene') && !document.getElementById('arena').classList.contains('dip') && document.querySelectorAll('.after-people li').length > 0, null, { timeout: 60000 }); await p.waitForFunction(() => !document.getElementById('crew-home').disabled); await p.locator('#crew-home').click(); await p.waitForFunction(() => window.__ptv3?.state && !/crew-run/.test(location.pathname)); await p.waitForTimeout(700);
  const after = await p.evaluate(() => ({ taken: Object.keys(window.__ptv3.state.doors.taken).length, mode: window.__ptv3.state.mode })); assert.equal(after.taken, 1, 'settled once'); assert.deepEqual(errors, []); await context.close();
  return `${name}: handed back ${handed.length} (${handed.join(' | ')}), then ${after.mode}`;
}
(async () => { const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0; for (const r of await Promise.allSettled(RUNS.filter(r => !only || r[0] === only).map(r => play(browser, r)))) { if (r.status === 'rejected') { bad = 1; console.error('FAIL', r.reason); } else console.log('auto', r.value); } await browser.close(); process.exit(bad); })();
