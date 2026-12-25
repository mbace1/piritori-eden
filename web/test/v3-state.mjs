import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createState, currentSchedule, currentEncounter, choiceStatus, chooseEncounter,
  advanceSchedule, requirementStatus,
  canShopHere, buyOf, buyEquipment, isPurchasable, countOf,
} from '../js/v3/state.js?v=20';
import { previewJourney, commitJourney, JOURNEY_EXTRA_BLOCKS } from '../js/v3/journey.js?v=8';
import { buyPack, sellPack, sendPack, priceAt } from '../js/v3/trade.js?v=1';

const content = JSON.parse(await readFile(new URL('../../content/era1-slice-v1.json', import.meta.url)));
const map = JSON.parse(await readFile(new URL('../../map/kallio-era1-2003-v1.json', import.meta.url)));
const data = {
  content,
  encounters: new Map(content.encounters.map(item => [item.id, item])),
  missions: new Map(content.missions.map(item => [item.id, item])),
  battles: new Map(content.battles.map(item => [item.id, item])),
  crew: new Map(content.crew.map(item => [item.id, item])),
  offers: new Map(content.market_offers.map(item => [item.id, item])),
  equipment: new Map(content.equipment.map(item => [item.id, item])),
  anchors: new Map(map.anchors.map(item => [item.id, item])),
  map,
};

const state = createState(content);
assert.equal(currentSchedule(state, content).encounter_id, 'enc-first-purchase');
assert.equal(state.cash, 160);
assert.equal(state.markka, 300);
assert.deepEqual(state.revealedOffers, ['offer-piritori-buy']);

const opening = currentEncounter(state, data);
const walk = opening.choices.find(choice => choice.id === 'walk');
assert.equal(choiceStatus(walk, state, data).ok, true);
assert.equal(chooseEncounter(state, opening, walk, data).ok, true);
assert.equal(state.cash, 160, 'walking away preserves cash');
assert(state.flags.includes('first-purchase-deferred'));

const firstPrice = priceAt(state, data, 'piritori', 'piri').asks;
assert.equal(buyPack(state, data, 'piri').ok, true, 'the deferred purchase is still there on the square');
assert.equal(state.stock.piri, 1);
assert.equal(state.cash, 160 - firstPrice, 'at the price of the day');

advanceSchedule(state, data);
assert.equal(currentSchedule(state, content).encounter_id, 'enc-first-sale',
  'the first highlighted destination after Piritori is the profit tutorial');
assert.equal(state.selectedAnchor, 'piritori', 'M2: the story moves the lead, not Aatami');
assert.equal(currentSchedule(state, content).anchor_id, 'siltasaari');

// M2 journey contract (design/CLAUDE_MAP_MISSION_NEXT_STEPS.md §2).
{
  const j = JSON.parse(JSON.stringify(state));
  const snapshot = JSON.stringify(j);
  const plan = previewJourney(j, data, 'siltasaari');
  assert.equal(plan.ok, true);
  assert.equal(plan.path[0], 'piritori');
  assert.equal(plan.path.at(-1), 'siltasaari');
  assert.equal(plan.extraBlocks, 0);
  assert.equal(JOURNEY_EXTRA_BLOCKS, 0, 'D002 (v4.98) costs a journey 30% of a block, never a whole extra block');
  assert.equal(JSON.stringify(j), snapshot, 'a preview changes nothing');
  for (const [dest, reason] of [['piritori', 'already-here'], ['nowhere', 'unknown']]) {
    assert.equal(previewJourney(j, data, dest).reason, reason);
  }
  const sealed = map.anchors.find(a => ['locked', 'teaser'].includes(a.sliceState));
  const landmark = map.anchors.find(a => a.sliceState === 'landmark');
  for (const a of [sealed, landmark]) if (a) assert.equal(previewJourney(j, data, a.id).reason, 'sealed', a.id);
  assert.equal(JSON.stringify(j), snapshot, 'refused previews change nothing');
  assert.equal(commitJourney(j, data, null).reason, 'no-preview');
  // Stale: the story turned a block under the plan.
  const turned = JSON.parse(snapshot);
  turned.scheduleIndex += 1;
  assert.equal(commitJourney(turned, data, plan).reason, 'stale');
  assert.equal(turned.selectedAnchor, 'piritori');
  // Commit once; the same plan again (a double tap) is stale and moves nothing.
  const seenBefore = j.seen?.siltasaari;
  const cash = j.cash, stock = JSON.stringify(j.stock), index = j.scheduleIndex, logs = j.logs.length;
  assert.equal(commitJourney(j, data, plan).ok, true);
  assert.equal(j.selectedAnchor, 'siltasaari');
  assert.notEqual(j.seen?.siltasaari, undefined, 'arrival observes the destination');
  assert.equal(seenBefore, undefined, 'and nothing before arrival did');
  assert.deepEqual([j.cash, JSON.stringify(j.stock), j.scheduleIndex], [cash, stock, index], 'no money, stock or clock');
  assert.deepEqual(j.route, state.route, 'personal travel never touches the delivery route');
  assert.equal(j.logs.length, Math.min(24, logs + 1));
  const afterOnce = JSON.stringify(j);
  assert.equal(commitJourney(j, data, plan).reason, 'stale');
  assert.equal(JSON.stringify(j), afterOnce, 'a replayed plan changes nothing');
  // Disconnected: the same place with every street to it removed.
  const cut = { ...data, map: { ...map, edges: map.edges.filter(e => e.from !== 'makelansilta' && e.to !== 'makelansilta') } };
  assert.equal(previewJourney(j, cut, 'makelansilta').reason, 'disconnected');
  // Nothing incompatible going on: not mid-visit, not mid-fight.
  assert.equal(previewJourney({ ...j, activeVisit: 'x' }, data, 'hakaniemi').reason, 'in-visit');
  assert.equal(previewJourney({ ...j, battle: { status: 'active' } }, data, 'hakaniemi').reason, 'in-battle');
  assert.equal(previewJourney({ ...j, endingId: 'x' }, data, 'hakaniemi').reason, 'campaign-over');
  // Arrival survives a save round trip.
  assert.equal(JSON.parse(JSON.stringify(j)).selectedAnchor, 'siltasaari');
}

assert.equal(requirementStatus('cash>=100', state, data).ok, true);
assert.equal(requirementStatus('stock:piri>=1', state, data).ok, true);
// A pack bought from the paper book is a first purchase like the scene's is
// (v4.107): the handgun's seller used to say no to someone holding one.
assert.equal(requirementStatus('flag:first-purchase-made', state, data).ok, true);
assert.equal(requirementStatus('flag:owes-nobody', state, data).ok, false);
assert.equal(requirementStatus('no-flag:owes-nobody', state, data).ok, true);
assert.equal(requirementStatus('no-flag:first-purchase-made', state, data).ok, false);

const full = createState(content);
const choicePlan = [
  'buy', 'complete', 'ask-envelope', 'hire-fair', 'convert-part', 'eat-and-listen',
  'hire-watcher', 'hire-rauno', 'withdraw', 'refuse', 'push-door',
  'leave-receipts', 'ask-jaska', 'name-the-cost',
];
let journeys = 0;
for (const choiceId of choicePlan) {
  const encounter = currentEncounter(full, data);
  assert(encounter, `encounter exists at schedule ${full.scheduleIndex}`);
  const choice = encounter.choices.find(item => item.id === choiceId);
  assert(choice, `${choiceId} exists in ${encounter.id}`);
  // M2: the schedule no longer carries Aatami — he walks to every lead.
  const lead = currentSchedule(full, content).anchor_id;
  if (full.selectedAnchor !== lead) {
    const plan = previewJourney(full, data, lead);
    assert.equal(plan.ok, true, `${lead} is reachable from ${full.selectedAnchor}: ${plan.reason}`);
    const before = { cash: full.cash, index: full.scheduleIndex, stock: JSON.stringify(full.stock) };
    assert.equal(commitJourney(full, data, plan).ok, true);
    assert.deepEqual({ cash: full.cash, index: full.scheduleIndex, stock: JSON.stringify(full.stock) }, before,
      'a journey costs no money, stock or block');
    journeys += 1;
  }
  assert.equal(full.selectedAnchor, lead, `Aatami stands at ${lead} for ${encounter.id}`);
  const status = choiceStatus(choice, full, data);
  assert.equal(status.ok, true, `${choiceId} is available: ${status.reasons.join(', ')}`);
  const result = chooseEncounter(full, encounter, choice, data);
  assert.equal(result.ok, true);
  advanceSchedule(full, data);
}
// H1 (2026-09-29): day 7 no longer ends the game. The authored week plays
// through; days 8-10 (doors, web/test/doors.mjs) follow it.
assert.equal(full.scheduleIndex, 14, 'the authored week is fourteen blocks, and the chapter goes on');
assert(journeys >= 8, `the full route travels explicitly (${journeys} journeys)`);
assert(!full.endingId && full.flags.some(f => f.startsWith('memory:pasila-forecast:')), 'the last authored choice points at Pasila instead of ending there');
assert.equal(full.choices['enc-first-firearm'], 'refuse', 'firearm refusal remains viable');
assert.equal(full.missionStatus['mission-courtyard-receipts'], 'fail', 'non-combat courtyard path remains viable');


// Equipment shop (COMBAT.md §8) — market at Piritori; taken-only refused.
{
  const shop = createState(content);
  shop.selectedAnchor = 'hakaniemi';
  assert.equal(canShopHere(shop), false, 'shop closed away from Piritori');
  assert.equal(buyEquipment(shop, data, 'pipe').ok, false, 'buy refused off-site');

  shop.selectedAnchor = 'piritori';
  assert.equal(canShopHere(shop), true, 'shop open at Piritori');
  assert.equal(isPurchasable(data, 'sawn-off'), false, 'sawn-off taken-only');
  assert.equal(isPurchasable(data, 'tire-iron'), false, 'tire-iron taken-only');
  assert.equal(isPurchasable(data, 'lifted-handgun'), false, 'lifted-handgun taken-only');
  assert.equal(buyEquipment(shop, data, 'sawn-off').ok, false, 'cannot buy taken-only');

  const price = buyOf(data, 'pipe');
  assert.ok(price > 0, 'pipe has buy_eur');
  shop.cash = price - 1;
  assert.equal(buyEquipment(shop, data, 'pipe').ok, false, 'short cash refused');
  shop.cash = price;
  const before = countOf(shop, 'pipe');
  const bought = buyEquipment(shop, data, 'pipe');
  assert.equal(bought.ok, true, 'pipe buys when rich enough at Piritori');
  assert.equal(bought.paid, price);
  assert.equal(shop.cash, 0);
  assert.equal(countOf(shop, 'pipe'), before + 1);
}

console.log(`V3 STATE OK: ${content.schedule.length} blocks, deferred purchase, fixed choices and Pasila forecast ${full.flags.find(f => f.startsWith('memory:pasila-forecast:')).split(':').pop()}.`);

// ── Growth loop (GameState.gd Phase D / COMBAT.md §9.11) ───────────────────
{
  const {
    levelOf, unspentPerkPoints, perkValue, skillsOf, skillOffer, spendPerk,
    learnSkill, spendPerkPointOnSkill, grantLevel, grantGlory, train, ageCrew,
    FIGHTS_PER_LEVEL, GLORY_PERK_POINTS, SKILL_OFFER_SIZE,
    fightsOf, careerLeft, saveState, loadState, hasAptitude, aptitudesOf,
    createState: freshState,
  } = await import('../js/v3/state.js?v=20');

  const CAREER = 10;

  const g = freshState(content);
  let who = '';
  for (const c of content.crew) {
    if (!c.named) { who = c.id; break; }
  }
  assert.ok(who, 'slice has a non-named crew member');
  if (!g.recruited.includes(who)) g.recruited.push(who);

  assert.equal(levelOf(g, who), 1, 'everyone starts at level one');
  assert.equal(unspentPerkPoints(g, who), 0, 'with nothing to spend');

  for (let i = 0; i < FIGHTS_PER_LEVEL; i += 1) ageCrew(g, data, [who]);
  assert.equal(levelOf(g, who), 2, 'fights buy a level');
  assert.ok(unspentPerkPoints(g, who) >= 1, 'and a level gives a point to spend');

  assert.equal(spendPerk(g, data, who, 'speed'), true, 'a point buys a perk');
  assert.equal(perkValue(g, who, 'speed'), 1, 'and the perk stuck');
  assert.equal(unspentPerkPoints(g, who), 0, 'spending a point costs it');
  assert.equal(spendPerk(g, data, who, 'speed'), false, 'cannot spend what you do not have');

  grantLevel(g, who);
  assert.equal(spendPerk(g, data, who, 'charisma'), false, 'unknown perk refused');
  assert.equal(unspentPerkPoints(g, who), 1, 'and the point was not eaten');

  const offer = skillOffer(g, data, who);
  assert.ok(offer.length > 0, 'there is something to learn');
  assert.ok(offer.length <= SKILL_OFFER_SIZE, 'offer no bigger than three');
  const learn = offer[0].id;
  assert.equal(learnSkill(g, data, who, learn), true, 'a skill is learned');
  assert.equal(learnSkill(g, data, who, learn), false, 'and not learned twice');
  assert.ok(skillsOf(g, who).includes(learn), 'it is on the person');

  // Aptitude gate: back-door is a driver trick — only refuse if they lack driver.
  if (!hasAptitude(g, data, who, 'driver')) {
    assert.equal(learnSkill(g, data, who, 'back-door'), false, "stranger's trick refused");
  }

  const before = unspentPerkPoints(g, who);
  grantGlory(g, who);
  assert.equal(unspentPerkPoints(g, who), before + GLORY_PERK_POINTS, 'glory pays two');
  assert.ok(g.flags.includes(`memory:glory:${who}`), 'city hears about glory');

  // Stable offer
  const again = skillOffer(g, data, who);
  assert.deepEqual(again.map(s => s.id), skillOffer(g, data, who).map(s => s.id), 'same offer comes back');

  // Save/load roundtrip
  const storage = { _d: null, setItem(_k, v) { this._d = v; }, getItem() { return this._d; } };
  saveState(g, storage);
  const blank = freshState(content);
  assert.equal(perkValue(blank, who, 'speed'), 0, 'a new campaign forgets');
  const reloaded = loadState(content, storage);
  assert.equal(perkValue(reloaded, who, 'speed'), 1, 'perk came back');
  assert.ok(skillsOf(reloaded, who).includes(learn), 'skill came back');
  assert.ok(Array.isArray(reloaded.trainedCrew), 'trainedCrew persisted shape');

  // train(): needs a retiree; +2 fights; no grantLevel; once only
  const rookieState = freshState(content);
  let veteran = '';
  let rookie = '';
  for (const c of content.crew) {
    if (c.named) continue;
    if (!veteran) veteran = c.id;
    else if (!rookie) { rookie = c.id; break; }
  }
  assert.ok(veteran && rookie, 'two non-named crew for train test');
  rookieState.recruited.push(veteran, rookie);
  // Age veteran to retirement
  for (let i = 0; i < CAREER + 2; i += 1) ageCrew(rookieState, data, [veteran]);
  assert.ok(rookieState.retiredCrew.includes(veteran), 'veteran retired');
  const fightsBefore = fightsOf(rookieState, rookie);
  const levelBefore = levelOf(rookieState, rookie);
  const pointsBefore = unspentPerkPoints(rookieState, rookie);
  assert.equal(train(rookieState, data, rookie), true, 'veteran starts the next one ahead');
  assert.equal(fightsOf(rookieState, rookie), fightsBefore + 2, '+2 fights');
  // Match Godot: train does NOT call grantLevel even if level boundary crossed.
  assert.equal(unspentPerkPoints(rookieState, rookie), pointsBefore, 'train does not grantLevel');
  assert.equal(train(rookieState, data, rookie), false, 'but only once');
  assert.ok(careerLeft(rookieState, data, rookie) < CAREER, 'shorter career left');

  // Authored crew fall back to role aptitude
  const authored = content.crew[0].id;
  assert.ok(aptitudesOf(g, data, authored).length >= 1, 'authored crew answers aptitudes');

  console.log('V3 STATE growth-loop OK');
}


// Chapter income must include the main market loop, not only fenced weapons.
{
  const { chapterProgress, chapterEndingAvailable, commitRoute, restoreState } = await import('../js/v3/state.js?v=20');
  const trader = createState(content), at = (place, good = 'piri') => { trader.selectedAnchor = place; return priceAt(trader, data, place, good); };
  const cost = at('piritori').asks;
  assert.equal(buyPack(trader, data, 'piri').ok, true);
  assert.equal(chapterProgress(trader), 0, 'purchases do not count as income');
  const price = at('siltasaari').pays;
  assert(price > cost, 'the first lesson holds: across the bridge it is worth more');
  assert.equal(sellPack(trader, data, 'piri').ok, true);
  assert.equal(chapterProgress(trader), price - cost, 'what he made counts once: the price less what it cost');
  const afterSale = JSON.stringify(trader);
  assert.equal(sellPack(trader, data, 'piri').ok, false);
  assert.equal(JSON.stringify(trader), afterSale, 'failed sale changes nothing');
  const buyer = content.market_offers.find(offer => offer.id === 'offer-siltasaari-sell');
  const carry = n => { trader.stock.piri = n; trader.paid.piri = { n, eur: 30 * n }; };
  carry(1);
  trader.revealedOffers.push(buyer.id);
  commitRoute(trader, ['piritori', buyer.anchor_id]);
  const beforeDelivery = chapterProgress(trader), far = priceAt(trader, data, buyer.anchor_id, 'piri').pays;
  assert.equal(sendPack(trader, data, 'piri').ok, true);
  assert.equal(chapterProgress(trader), beforeDelivery + far - 30, 'and so does a pack sent, at the far end\'s price');
  // And the chapter panel says so. Until v4.97 it told the player that
  // market sales did not count, the opposite of the rule just checked.
  const panel = await readFile(new URL('../js/v3/app.js', import.meta.url), 'utf8');
  assert(/What you make counts: a pack’s price less what it cost you, wherever you sell it, and what you took and sold to the street seller\. Pay for a job does not\./.test(panel)
    && !/market sales and mission payouts do not count/.test(panel), 'the chapter panel names every way of earning that counts');
  const afterDelivery = JSON.stringify(trader);
  assert.equal(sendPack(trader, data, 'piri').ok, false);
  assert.equal(JSON.stringify(trader), afterDelivery, 'failed delivery changes nothing');
  trader.selectedAnchor = 'hakaniemi';
  const last = priceAt(trader, data, 'hakaniemi', 'piri').pays - 30;
  trader.chapterEarned = trader.chapterThreshold - last;
  carry(1);
  assert.equal(chapterEndingAvailable(trader, data), false);
  assert.equal(sellPack(trader, data, 'piri').ok, true);
  assert.equal(chapterEndingAvailable(trader, data), true, 'trade unlocks the existing climax');
  assert.equal(trader.chapterCleared, false, 'earning the threshold does not force an ending');
  const restored = restoreState(JSON.parse(JSON.stringify(trader)), content);
  assert.equal(chapterProgress(restored), trader.chapterThreshold, 'progress survives save/load');
}
console.log('PASS chapter progress through sales and route deliveries');

// ── a board battle survives a reload (v4.79) ────────────────────────────────
// Its cover is a Map and the round's hits a Set; plain JSON flattened both and
// every load after a reload mid-battle failed on `cover.has`.
{
  const { saveState, loadState, createState: freshState } = await import('../js/v3/state.js?v=20');
  const storage = { _d: null, setItem(_k, v) { this._d = v; }, getItem() { return this._d; } };
  const g = freshState(content);
  g.mode = 'battle';
  g.battle = { id: 'battle-karhupuisto-2v2', cover: new Map([['2,3', { propId: 'bench', effect: 'soft' }]]), syncHitsThisRound: new Set(['opp-1']) };
  saveState(g, storage);
  const back = loadState(content, storage);
  assert.ok(back.battle.cover instanceof Map && back.battle.cover.get('2,3')?.propId === 'bench', 'the cover comes back as the Map it was');
  assert.ok(back.battle.syncHitsThisRound instanceof Set && back.battle.syncHitsThisRound.has('opp-1'), 'and the round\'s hits as a Set');
  // A save written before the fix: both already flattened to {}.
  const raw = JSON.parse(storage._d); raw.battle.cover = {}; raw.battle.syncHitsThisRound = {}; storage._d = JSON.stringify(raw);
  const legacy = loadState(content, storage);
  assert.ok(legacy.battle.cover instanceof Map && legacy.battle.syncHitsThisRound instanceof Set, 'an old save loads without its cover rather than locking');
  assert.equal(legacy.mode, 'battle', 'and the battle is still there');
}
console.log('PASS a board battle survives a reload');


// D002, built in v4.98 (owner, 2026-10-26: "30%"): a trip, or a visit to a
// seller however much changes hands, uses 30% of a block, so three fit. Trips
// always go (the block's story may be at the far end); trades wait for the
// block to turn. The shipment's €400 stopped being one block's work.
{
  const { TIME, timeSpent, actionsLeft, tradeBlocker, sellLoot, addEquipment, commitRoute, chapterProgress } = await import('../js/v3/state.js?v=20');
  const t = createState(content);
  t.cash = 400;
  const sell = content.market_offers.find(o => o.id === 'offer-siltasaari-sell');
  t.revealedOffers.push(sell.id);
  assert.deepEqual([TIME.block, TIME.trip, TIME.visit], [10, 3, 3], 'a trip and a visit are each 30% of a block');
  assert.equal(actionsLeft(t), 3, 'three fit in a fresh block');
  const look = previewJourney(t, data, 'siltasaari');
  assert.equal(timeSpent(t), 0, 'planning a journey costs nothing');
  assert.equal(buyPack(t, data, 'piri').ok, true);
  assert.equal(timeSpent(t), 3, 'the first trade at a place is a visit');
  assert.equal(buyPack(t, data, 'piri').ok, true);
  assert.equal(timeSpent(t), 3, 'and every trade in the same visit is free');
  assert.equal(commitJourney(t, data, look).ok, true);
  assert.equal(timeSpent(t), 6, 'a trip is 30%');
  assert.equal(sellPack(t, data, 'piri').ok, true);
  assert.equal(sellPack(t, data, 'piri').ok, true);
  assert.equal(timeSpent(t), 9, 'selling both is one visit');
  assert.equal(actionsLeft(t), 0, 'three used: nothing more fits');
  const back = previewJourney(t, data, 'piritori');
  assert.equal(back.ok, true, 'a walk is never refused for time');
  assert.equal(commitJourney(t, data, back).ok, true);
  const before = JSON.stringify({ cash: t.cash, stock: t.stock, progress: chapterProgress(t) });
  const refused = buyPack(t, data, 'piri');
  assert.equal(refused.ok, false, 'but the next trade waits for the block to turn');
  assert.match(refused.message, /No time left to trade this block/);
  assert.equal(JSON.stringify({ cash: t.cash, stock: t.stock, progress: chapterProgress(t) }), before, 'and a refused trade changes nothing');
  addEquipment(t, 'pipe');
  assert.equal(sellLoot(t, data, 'pipe'), 0, 'the fence waits too');
  assert.match(tradeBlocker(t, 'piritori'), /No time left/);
  t.scheduleIndex += 1;
  assert.equal(timeSpent(t), 0, 'a new block has its own time');
  assert.equal(actionsLeft(t), 3);
  assert.ok(sellLoot(t, data, 'pipe') > 0, 'the fence is a seller visit');
  assert.equal(buyPack(t, data, 'piri').ok, true, 'and the market at the same place is the same visit');
  assert.equal(timeSpent(t), 3);
  commitRoute(t, ['piritori', sell.anchor_id]);
  assert.equal(sendPack(t, data, 'piri').ok, true);
  assert.equal(timeSpent(t), 3, 'a pack sent down a route is not Aatami\'s time');
  // The loop that cleared the shipment's €400 in one block (ROADMAP §8 item 7):
  // one piri walk back and forth over the same bridge. With time, and with each
  // sale leaving its mark on the corner, that is not a chapter's work any more:
  // the goal wants more goods and more places (web/tools/chapter-bot.mjs).
  const u = createState(content);
  u.revealedOffers.push(sell.id);
  const made = [];
  for (let i = 0; i < 6; i += 1) {
    u.selectedAnchor = 'piritori'; while (buyPack(u, data, 'piri').ok);
    commitJourney(u, data, previewJourney(u, data, 'siltasaari')); while (sellPack(u, data, 'piri').ok);
    made.push(chapterProgress(u)); u.scheduleIndex += 1;
  }
  assert.ok(made[0] > 0 && Math.max(...made) < 60 && made.at(-1) < made[0], `the first trip pays and the sixth over the same bridge does not (${made.join(', ')})`);
}
console.log('PASS D002: a trip or a seller visit is 30% of a block');

// A route's capacity is a block's. Re-pinning used to empty its count, so one
// Piritori visit could buy, send and re-pin without end (the chapter bot, G4).
{
  const { commitRoute, advanceSchedule, chapterProgress } = await import('../js/v3/state.js?v=20');
  const sell = data.offers.get('offer-hakaniemi-sell');
  const r = createState(content);
  r.revealedOffers.push(sell.id);
  r.cash = 2000;
  const path = ['piritori', 'kallio_church', 'hakaniemi'];
  let sent = 0;
  for (let i = 0; i < 10; i += 1) {
    while (buyPack(r, data, 'piri').ok);
    commitRoute(r, path);
    while (sendPack(r, data, 'piri').ok) sent += 1;
  }
  const free = 4 - r.route.ordinary;
  assert.equal(sent, free, `re-pinning does not empty the count: ${sent} sent, ${free} free this block`);
  assert.equal(r.route.hidden, free);
  commitRoute(r, ['piritori', 'hakaniemi']);
  assert.equal(r.route.hidden, free, 'a new route in the same block still counts what was sent');
  advanceSchedule(r, data);
  assert.equal(r.route.hidden, 0, 'the block turning frees the route');
  assert.equal(r.route.block, r.scheduleIndex);
  assert.ok(r.route.ordinary >= 1 && r.route.ordinary <= 3, 'and rolls its ordinary traffic for the new block');
  const before = chapterProgress(r);
  r.stock.piri = 1; r.paid.piri = { n: 1, eur: 30 };
  assert.equal(sendPack(r, data, 'piri').ok, true, 'the new block sends again');
  assert.ok(chapterProgress(r) > before, 'a pack goes down it again');
  const old = createState(content);
  old.revealedOffers.push(sell.id);
  old.route = { path, capacity: 4, ordinary: 1, hidden: 3 };
  old.stock.piri = 1; old.paid.piri = { n: 1, eur: 45 };
  assert.equal(sendPack(old, data, 'piri').ok, true, 'a save from before v4.99 starts the block with its route free');
}
console.log('PASS route capacity: hidden loads are counted per block, re-pinned or not');
