// A meeting is a talk (js/v3/talk.js; owner, 25 December: "a conversation scene where 2d faces are talking like a
// jrpg"). Played with the real buttons on a phone, a phone on its side and a wide screen; then every other one is opened.
const { chromium } = require('playwright'), assert = require('node:assert/strict'), path = require('node:path');
const BASE = process.env.PIRITORI_TEST_URL || 'http://127.0.0.1:8781/web/', KEY = 'piritori-to-eden:v3';
const on = '[data-action="talk-on"]', here = '.talk-figure.here:not(.gone)';

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  const open = async (options, reduced = false) => {
    const page = await (await browser.newContext({ ...options, reducedMotion: reduced ? 'reduce' : 'no-preference' })).newPage();
    page.on('pageerror', e => errors.push(e.message)); await page.goto(BASE); return page;
  };
  const to = async (page, id) => {
    await page.evaluate(async ({ id, KEY }) => {
      const { createState } = await import('./js/v3/state.js'); const c = await (await fetch('../content/era1-slice-v1.json')).json(), s = createState(c);
      s.scheduleIndex = c.schedule.findIndex(x => (x.encounter_id ?? x.scene?.encounter_id) === id); s.mode = 'encounter'; const slot = c.schedule[s.scheduleIndex]; s.selectedAnchor = slot.anchor_id ?? slot.scene.anchor_id; if (slot.scene) s.doors = { offers: {}, taken: { [s.scheduleIndex]: { template: id, anchor: slot.scene.anchor_id, encounterId: id } } }; s.cash = 900; s.stock.piri = 3; s.intel = 3;
      localStorage.setItem(KEY, JSON.stringify(s));
    }, { id, KEY });
    await page.reload(); await page.getByRole('button', { name: /^Go on/ }).click(); await page.locator('.talk-paper').waitFor();
  };
  const faces = page => page.locator(here).evaluateAll(list => list.map(f => f.dataset.face).sort());
  // Said to the end, and the camera has come to rest: on a slow machine the swing from one to the other takes seconds.
  const still = page => page.waitForFunction(() => !document.querySelector('.stage-layer.panning'));
  const settled = async page => { await page.waitForFunction(() => !document.querySelector('.unsaid')?.textContent); await page.waitForTimeout(80); await still(page); };
  /** The whole face over the words, on the screen, and the words no taller than half of it and a bit. */
  const seen = page => page.evaluate(here => {
    const sheet = document.querySelector('.encounter-copy').getBoundingClientRect();
    return { sheet: sheet.height / innerHeight, wide: document.documentElement.scrollWidth <= innerWidth + 1, faces: [...document.querySelectorAll(here)].map(f => {
      const mouth = f.querySelector('.mouth1').getBoundingClientRect(), head = f.querySelector('.talk-head > :first-child').getBoundingClientRect();
      return { who: f.dataset.face, mouth: mouth.bottom < sheet.top, left: head.left, right: head.right, on: head.left > -1 && head.right < innerWidth + 1 && head.top > -1 };
    }) };
  }, here);
  const read = async page => { for (let i = 0; i < 24 && await page.locator('[data-action="talk-skip"]').count(); i++) await page.locator(on).click(); };

  for (const [name, viewport, pair] of [['phone', { width: 390, height: 844 }, false], ['small phone', { width: 360, height: 640 }, false], ['sideways', { width: 844, height: 390 }, true], ['wide', { width: 1280, height: 760 }, true], ['tablet', { width: 768, height: 1024 }, false]]) {
    const page = await open({ viewport }); await to(page, 'enc-first-purchase');
    // The square is a live place (stage.js): the man who stays is standing in it before anybody has said a word.
    await page.locator('.talk-figure.staged.here').first().waitFor({ state: 'attached' });
    assert.deepEqual(await faces(page), ['esa'], `${name}: the place first, and who is waiting in it`); assert(await page.locator('.sign').isVisible(), `${name}: with its name`);
    // Every shape his mouth takes over the whole line, not the ones a slow machine's few pictures happen to show.
    await page.evaluate(() => { window.__mouths = new Set(); new MutationObserver(list => { for (const m of list) if (m.target.dataset.face === 'esa') window.__mouths.add(m.target.dataset.mouth); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-mouth'] }); });
    await settled(page); await page.locator(on).click();
    assert.equal(await page.locator('.who').textContent(), 'Esa');
    await page.waitForFunction(() => document.querySelector('[data-said="all"]')); const talking = await page.evaluate(() => [...window.__mouths]);
    assert(talking.length >= 2, `${name}: his mouth opens and closes with the words (${talking})`);
    await settled(page); await page.waitForTimeout(500);
    assert.deepEqual(await faces(page), pair ? ['aatami', 'esa'] : ['esa'], `${name}: ${pair ? 'the two of them' : 'whoever speaks'}`);
    let look = await seen(page); assert(look.wide, `${name}: nothing hangs over the side`);
    for (const f of look.faces) assert(f.mouth && f.on, `${name}: ${f.who}'s whole face is on the picture ${JSON.stringify(f)}`);
    if (pair) assert(look.faces[0].left > look.faces[1].right || look.faces[1].left > look.faces[0].right, `${name}: side by side, not one in front of the other`);
    assert(look.sheet < .42, `${name}: the picture has the screen (${look.sheet.toFixed(2)})`);
    await page.screenshot({ path: path.resolve(process.env.PIRITORI_CAPTURE_DIR || '.', `talk-${name.replace(' ', '-')}.png`) });

    // A quick press says the rest of the line; the next one goes on.
    const line = await page.evaluate(on => { const press = () => document.querySelector(on).click(); press(); const said = document.querySelector('.talk-line').textContent; press(); return said; }, on);   // both in one breath: a slow machine must not finish the line first
    assert.equal(await page.locator('.unsaid').count(), 0, `${name}: a press finishes the line`); assert.equal(await page.locator('.talk-line').textContent(), line, `${name}: and stays on it`);
    await read(page); await page.locator('.choice-card').first().waitFor(); assert.equal(await page.locator('.choice-card').count(), 3);
    await page.waitForTimeout(500); await still(page); look = await seen(page); await page.screenshot({ path: '/tmp/cap/ask-'+name.replace(' ','-')+'.png' }); for (const f of look.faces) assert(f.mouth && f.on, `${name}: still there while he thinks ${JSON.stringify(f)}`); assert(look.sheet < (name === 'small phone' ? .65 : .6), `${name}: ${look.sheet.toFixed(2)} of the screen for the choices`);
    await page.locator('[data-choice]:not([disabled])').first().click(); assert.equal(await page.locator('.who').textContent(), 'Aatami', `${name}: he says it himself`);
    assert.equal(await page.evaluate(KEY => JSON.parse(localStorage.getItem(KEY)).cash, KEY), 855, `${name}: paid once, at the choice`);
    await settled(page); await page.locator(on).click(); assert.equal(await page.locator('.who').textContent(), 'Esa', `${name}: and is answered`);
    assert(await page.locator('.talk-came').textContent(), `${name}: then what it came to`);
    if (name === 'phone') { // Gone and come back: the talk is where it ended, and nothing is paid twice.
      await page.reload(); await page.getByRole('button', { name: /^Go on/ }).click(); await page.locator('.outcome-card').waitFor();
      assert.equal(await page.evaluate(KEY => JSON.parse(localStorage.getItem(KEY)).cash, KEY), 855); assert.equal(await page.locator(on).count(), 0);
    }
    await page.locator('.outcome-card [data-action="advance"]').click(); await page.waitForFunction(() => !document.querySelector('.talk-layer') && !document.querySelector('#game').dataset.talk);
    console.log('ok', name); await page.context().close();
  }

  // A telephone that cannot draw the live place still has the meeting: the still square, and the drawn face over it.
  const plain = await open({ viewport: { width: 390, height: 844 } }); await plain.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); }; });
  await to(plain, 'enc-first-purchase'); await settled(plain); await plain.locator(on).click(); await settled(plain); await plain.waitForTimeout(500);
  assert.deepEqual(await faces(plain), ['esa'], 'no live place: whoever speaks'); assert.equal(await plain.locator('.staged').count(), 0); for (const f of (await seen(plain)).faces) assert(f.mouth && f.on, 'no live place: his whole face');
  await read(plain); assert.equal(await plain.locator('.choice-card').count(), 3); console.log('ok without a live place'); await plain.context().close();

  // With motion turned down the line is simply there, and a tap on the picture is as good as the button.
  const page = await open({ viewport: { width: 390, height: 844 } }, true); await to(page, 'enc-jaska-receipt');
  assert.equal(await page.locator('.unsaid').count(), 0, 'nothing is typed out'); const first = await page.locator('.talk-line').textContent();
  await page.mouse.click(195, 380); assert.notEqual(await page.locator('.talk-line').textContent(), first, 'the picture itself goes on');
  await page.keyboard.press('Tab'); await page.locator('[data-action="talk-skip"]').focus(); await page.keyboard.press('Enter'); await page.locator('.choice-card').first().waitFor();
  assert(await page.evaluate(() => document.activeElement?.closest('.sheet-in') != null), 'keys stay in the talk');

  // Toko in his bar (v4.125): he is behind the counter before a word is said, and on a phone Aatami is seen from behind it.
  await to(page, 'enc-toko-quiet-voice'); await page.locator('.stage-layer.here .staged.here').first().waitFor({ state: 'attached' });
  while (await page.locator('[data-action="talk-skip"]').count()) { assert.equal((await faces(page)).length, 1, 'one of the two at the counter'); await page.locator(on).click(); }
  // His own screen is the same room, and what he heard is said there.
  const bar = await open({ viewport: { width: 411, height: 780 } }); await to(bar, 'enc-toko-quiet-voice');
  await bar.evaluate(() => window.__ptv3.debug.setState({ ...window.__ptv3.state, mode: 'ramen', selectedAnchor: 'vaasankatu' }));
  await bar.locator('.ramen-layout .stage-layer.here .staged.here').first().waitFor({ state: 'attached' }); assert.deepEqual(await faces(bar), ['toko']);
  await bar.waitForFunction(() => document.querySelector('.ramen-layout [data-said="all"]')); await bar.locator('[data-action="buy-bowl"]').click(); await bar.locator('.toko-told').waitFor(); assert.deepEqual(await faces(bar), ['toko'], 'he is still there when you have eaten');
  await bar.locator('[data-action="leave-shop"]').click(); await bar.waitForFunction(() => !document.querySelector('.talk-layer')); console.log('ok Toko'); await bar.context().close();

  // Every meeting of the chapter opens as a talk and comes to all its choices.
  const all = await page.evaluate(async () => { const c = await (await fetch('../content/era1-slice-v1.json')).json(); return c.schedule.map(x => x.encounter_id ?? x.scene?.encounter_id).filter(Boolean).map(id => [id, c.encounters.find(e => e.id === id).choices.length]); });
  for (const [id, choices] of all) {
    await to(page, id); await page.locator('[data-action="talk-skip"]').click(); await page.locator('.choice-card').first().waitFor(); await page.waitForTimeout(80); await still(page);
    assert.equal(await page.locator('.choice-card').count(), choices, `${id}: every choice`); const look = await seen(page); assert(look.wide, id); for (const f of look.faces) assert(f.on && f.mouth, `${id}: ${JSON.stringify(f)}`);
  }
  assert.deepEqual(errors, []); await browser.close(); console.log(`TALK OK: five screens, ${all.length} meetings`);
})().catch(e => { console.error(e); process.exit(1); });
