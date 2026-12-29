// The whole way with nothing but a (pretend) DualSense: start, film, map, a
// talk, the book, the pause, a job, and one round of its fight. Not one click.
//   CREW_RUN_URL=http://127.0.0.1:8783/web/crew-run/ node web/test/pad-browser.cjs
const { chromium } = require('playwright'), path = require('node:path');
const WEB = (process.env.CREW_RUN_URL || 'http://127.0.0.1:8783/web/crew-run/').replace(/crew-run\/$/, ''), OUT = process.env.PAD_OUTPUT;
const N = ['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'l3', 'r3', 'up', 'down', 'left', 'right'];
let failed = 0, n = 0; const ok = (what, yes) => { if (yes) console.log('  ok', what); else { failed++; console.log('  FAIL', what); } };
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await browser.newPage({ viewport: { width: 411, height: 780 } }); p.setDefaultTimeout(120000);
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('piritori-fight-sharpness', '0'); window.felt = 0; window.polls = 0;
    window.dev = { index: 0, id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', mapping: 'standard', connected: true, buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0], vibrationActuator: { playEffect: () => { window.felt++; return Promise.resolve(); } } };
    Object.defineProperty(navigator, 'getGamepads', { value: () => { window.polls++; return [window.dev]; } });
  });
  const polls = async k => { const a = await p.evaluate(() => window.polls); await p.waitForFunction(v => window.polls >= v, a + k); };
  // Let go as soon as it has been noticed: on a slow machine a press measured from
  // out here lasts so long that a stick repeats and Options is the arcade's "go home".
  const tap = (button, x = 0, y = 0) => p.evaluate(([i, x, y]) => new Promise(done => {
    const d = window.dev, from = window.polls, set = on => { if (i >= 0) d.buttons[i] = { pressed: on, value: on ? 1 : 0 }; else { d.axes[0] = on ? x : 0; d.axes[1] = on ? y : 0; } };
    set(true); const go = () => { if (window.polls > from) { set(false); done(); } else setTimeout(go, 4); }; go();
  }), [button, x, y]);
  const press = async (name, after = 150) => { await tap(N.indexOf(name)); await polls(2); await p.waitForTimeout(after); };
  const stick = async (x, y) => { await tap(-1, x, y); await polls(2); };
  const lit = sel => p.evaluate(s => !!document.activeElement?.matches(s), sel), screen = () => p.evaluate(() => document.getElementById('game').dataset.screen);
  const where = () => p.evaluate(() => { const e = document.activeElement; return e?.id + (e?.outerHTML ?? '').slice(0, 160); }), back = { up: 'down', down: 'up', left: 'right', right: 'left' };
  // Nothing further that way: turn round, as anybody would (where the highlight begins depends on how fast the screen came).
  const until = async (sel, dir, most = 16) => { let turned = 0; for (let i = 0; i < most && !await lit(sel); i++) { const was = await where(); await press(dir, 60); if (await where() === was && !turned++) dir = back[dir]; } return lit(sel); };
  const shot = name => (OUT ? p.screenshot({ path: path.join(OUT, `pad-${n++}-${name}.png`) }) : null);
  const seen = async () => { await polls(12); await p.waitForTimeout(460); }; // long enough to have read what is lit

  await p.goto(WEB); await p.waitForFunction(() => window.__ptv3?.data && window.__ptv3.story?.case); await p.waitForTimeout(500);
  await press('cross'); ok('the first press shows where the highlight is', await lit('#beginButton') && await p.evaluate(() => document.documentElement.dataset.pad) === 'ps');
  await seen(); await press('cross', 900); await p.waitForFunction(() => document.getElementById('splash').hidden);
  for (let i = 0; i < 6 && await p.locator('#story').count(); i++) await press('cross', 900);
  ok('past the film to the map', await screen() === 'route' && !await p.locator('#story').count()); await shot('map');
  await press('r1'); ok('R1 walks the places', await lit('.map-anchor-hit'));
  const cam = () => p.evaluate(() => { const c = window.__ptv3.map?.cam ?? {}; return JSON.stringify(c); }), was = await cam();
  await p.evaluate(() => { window.dev.axes[2] = 1; window.dev.buttons[7] = { pressed: true, value: 1 }; }); await polls(12); await p.evaluate(() => { window.dev.axes[2] = 0; window.dev.buttons[7] = { pressed: false, value: 0 }; }); await polls(2);
  if (was !== '{}') ok('the right stick and R2 move the map', await cam() !== was);
  await press('triangle', 500); ok('triangle opens the book', await p.locator('[data-action="book-page"]').first().isVisible());
  await press('r1', 300); ok('R1 turns to the people', await p.locator('[data-action="book-page"][data-page="people"]').getAttribute('aria-selected') === 'true');
  await press('circle', 500); ok('circle closes it', await screen() === 'route');
  await press('options', 300); ok('Options pauses', await p.locator('#pause').isVisible() && await p.locator('.pad-legend').isVisible()); await shot('pause');
  await press('circle', 300); ok('and circle goes on', await p.locator('#pause').isHidden());
  ok('back on the way on', await until('[data-action="next-step"], .option.primary, .paper-button.primary', 'down')); await seen(); await press('cross', 1200);
  await p.waitForFunction(() => document.getElementById('game').dataset.screen === 'encounter'); await p.waitForTimeout(800); await shot('talk');
  // The instant the choice is there, an impatient thumb: pressed again before anybody can have seen it.
  await p.evaluate(() => { let step = 0; const b = window.dev.buttons, go = () => { if (!step && document.querySelector('[data-action="choose"]') && !b[0].pressed) { step = 1; b[0] = { pressed: true, value: 1 }; window.hasty = true; } else if (step && ++step === 5) { b[0] = { pressed: false, value: 0 }; return; } requestAnimationFrame(go); }; go(); });
  let pressed = 0; for (; pressed < 25 && !await p.locator('[data-action="choose"]').first().isVisible().catch(() => false); pressed++) await press('cross', 350);
  ok('through the talk to the choice', await p.locator('[data-action="choose"]').first().isVisible());
  await polls(8);
  ok('pressing on does not choose for him', await p.evaluate(() => window.hasty && !Object.keys(window.__ptv3.state.choices).length));

  // A job, and its fight.
  await p.evaluate(() => { const s = structuredClone(window.__ptv3.state), a = window.__ptv3.data.content.crew.map(c => c.id); for (const k of Object.keys(s.choices)) delete s.choices[k]; s.scheduleIndex = 15; s.selectedAnchor = 'torkkelinmaki'; s.recruited = a.slice(0, 2); s.deployed = [...s.recruited]; s.mode = 'route';
    for (const id of s.recruited) s.crewStatus[id] = { condition: 8, maxCondition: 8, nerve: 6, status: 'available', critical: false }; s.doors = { offers: { 15: [{ template: 'hit-courtyard-ledger', anchor: 'torkkelinmaki' }] }, taken: {} }; window.__ptv3.debug.setState(s); });
  await p.waitForTimeout(600); await shot('job'); ok('to the job', await until('[data-action="look-door"]', 'down')); await seen(); await press('cross', 500);
  ok('it opens, and taking it is lit', await lit('[data-action="take-door"]')); await seen(); await press('cross', 700);
  ok('going there', await until('[data-action="open-encounter"]', 'down')); await seen(); await press('cross', 1500);
  for (let i = 0; i < 25 && !await p.locator('[data-choice="take-it"]').isVisible().catch(() => false); i++) await press('cross', 350);   // a job is talked over first
  await p.waitForSelector('[data-choice="take-it"]'); await p.evaluate(() => { Date.now = () => 1761900000000; });
  ok('to the hard way', await until('[data-choice="take-it"]', 'down')); await seen(); await tap(0).catch(() => {}); // the page goes with the press
  for (let i = 0; i < 25 && !/crew-run/.test(p.url()); i++) await press('cross', 400).catch(() => {});   // and they answer him before it starts
  await p.waitForURL(/crew-run/); const idle = () => p.waitForFunction(() => window.fightModule && !window.fightModule.metrics().busy && window.fightModule.metrics().renderedFrames > 0); await idle(); await p.waitForTimeout(1200);
  await polls(3); ok('the first thing lit is the fight, not the way home', await lit('#crew-deploy')); await shot('brief'); await press('cross', 1200); await idle();
  for (let i = 0; i < 12 && await p.locator('.face-off:not(.leaving)').count(); i++) await press('cross', 700); await idle(); await p.waitForTimeout(500);
  const at = () => p.evaluate(() => window.fightModule.pointer()), unit = id => p.evaluate(i => window.fightModule.snapshot().units.find(u => u.id === i || u.id.endsWith(i)), id);
  const goTo = async cell => { for (let i = 0; i < 20; i++) { const now = await at(); if (now === cell) return true; if (!now) { await stick(1, 0); continue; } const [c, r] = now.split(',').map(Number), [x, y] = cell.split(',').map(Number); if (c !== x) await stick(Math.sign(x - c), 0); else await stick(0, Math.sign(r - y)); } return false; };
  ok('the stick walks the marker', await goTo('5,7')); await press('cross', 300); ok('too far says so', /Too far/.test(await p.evaluate(() => document.getElementById('hint').textContent)));
  ok('to a square in reach', await goTo('2,3')); await press('cross', 400); ok('it asks first', await p.locator('#commit-preview').isVisible() && (await unit('aatami')).cell !== '2,3'); await shot('step'); await press('cross', 200); await idle(); ok('and he goes', (await unit('aatami')).cell === '2,3');
  await press('square', 400); ok('square aims at the nearest', await p.locator('#commit-preview').isVisible()); await shot('aim'); await press('circle', 300); ok('circle thinks again', !await p.locator('#commit-preview').isVisible().catch(() => false));
  await press('square', 400); await press('cross', 200); await idle(); ok('and he strikes', (await p.evaluate(() => window.fightModule.snapshot().acted)).includes('aatami')); ok('felt in the hands', await p.evaluate(() => window.felt > 0));
  await press('r1', 300); ok('R1 is the next of yours', (await p.evaluate(() => window.fightModule.snapshot().selectedId)) !== 'aatami');
  await press('up'); await until('#end', 'up', 3); if (!await lit('#end')) await until('#end', 'right', 8); ok('the arrows reach End round', await lit('#end'));
  await press('options', 300); ok('Options opens the menu', await p.locator('#help-dialog').isVisible()); ok("the way to go on is lit, not the way out", await lit("form[method=dialog] button")); await shot("menu"); await press('circle', 300); ok('circle closes it', !await p.locator('#help-dialog').isVisible());
  ok('nothing broke', !errors.length); if (errors.length) console.log(errors);
  await browser.close(); console.log(failed ? `${failed} failed` : 'pad-browser: all good'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
