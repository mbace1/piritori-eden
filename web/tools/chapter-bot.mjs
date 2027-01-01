// The ten-day chapter, played by a bot on the web's own rules (ROADMAP G4).
//
//   node web/tools/chapter-bot.mjs            # every policy, one table
//   POLICY=trader TRACE=1 node web/tools/chapter-bot.mjs
//   SEEDS=200 node web/tools/chapter-bot.mjs   # the shipment's outcome over 200 seeds
//   CHECK=1 SEEDS=60 node …                    # the same, and fail if the money goal is broken (CI)
//   WEEK=pay-day SEEDS=60 node …            # only one kind of week, or WEEK=none for the city without one (v4.158)
//   PATIENCE=60 node web/tools/chapter-bot.mjs # how long he goes on in one half-day (8)
//
// A measuring tool, like fight-balance.mjs, not a gate. It walks every block
// the way the app does (web/js/v3/app.js): journeys are real journeys, so
// the road rolls its events, and nothing costs time (v4.118); a free block takes
// a door; the scene is played where it stands; a choice is followed by the
// block turning, and a night by Kello's cut and the families' books. What it
// cannot do is fight: every policy prefers a choice that starts no fight, and
// a fight it cannot avoid (a bad deal turning, a road event) is settled on the
// door's or event's own stakes as a WIN (FIGHTS=lose to see the other side),
// with no loot. The careless fight rate is fight-balance.mjs's question.
//
// Policies (each plays every scene; only the choice differs):
//   forward  the first open quiet choice: buy, complete, hire, take the deal
//   decline  the last open quiet choice: walk away from everything
//   cash     whatever pays most in cash now
//   trader   forward's choices, and it goes on
//            buying at Piritori and selling at the best buyer it knows
//   lean     the trader, but it hires nobody and pays for nothing it can
//            refuse: the cheapest way to hold the €400 stake
//   hint     forward's choices, and between them only what the map's own line
//            tells it to buy and sell (board.js bestTrade): a player who presses
//            what is offered
//   saver    the trader that hires everyone it can but pays for nothing else
import { readFile } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const json = async p => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const S = await import('../js/v3/state.js?v=30');
const J = await import('../js/v3/journey.js?v=26');
const B = await import('../js/v3/board.js?v=17');
const T = await import('../js/v3/trade.js?v=13');
const { nodeProfile } = await import('../../market/model.mjs?v=2');
const D = await import('../js/v3/doors.js?v=24');
const R = await import('../js/v3/road.js?v=27');
const { shortestPath } = await import('../js/v3/content.js?v=12');
const { settleCut } = await import('../js/v3/story.js?v=24');
const { settleStanding } = await import('../js/v3/standing.js?v=2');

const content = await json('content/era1-slice-v1.json');
const map = await json('map/kallio-era1-2003-v1.json');
const roadEvents = await json('content/road-events-v1.json');
const story = await json('content/act1-story-v1.json');
const doors = await json('content/doors-v1.json');
const families = await json('content/families-v1.json');
const marketNews = await json('content/market-news-v1.json');
if (process.env.WEEK) marketNews.weeks = marketNews.weeks.filter(w => w.id === process.env.WEEK);
const street = process.env.STREET === 'off' ? null : await json('content/street-events-v1.json');
const data = {
  content, map, families, marketNews, street,
  encounters: new Map(content.encounters.map(e => [e.id, e])),
  missions: new Map(content.missions.map(m => [m.id, m])),
  battles: new Map(content.battles.map(b => [b.id, b])),
  equipment: new Map(content.equipment.map(e => [e.id, e])),
  offers: new Map(content.market_offers.map(o => [o.id, o])),
  anchors: new Map(map.anchors.map(a => [a.id, a])),
  sites: new Map(map.sites.map(s => [s.id, s])),
  crew: new Map(content.crew.map(c => [c.id, c])),
};
const FIGHT_RESULT = process.env.FIGHTS === 'lose' ? 'lose' : 'win';
const PATIENCE = Number(process.env.PATIENCE ?? 8);
const TRACE = Boolean(process.env.TRACE);
const fights = fx => (fx ?? []).some(f => /^(start-battle|start-negotiation|battle-on-failure):/.test(f));
// Which mission a mission battle reports to: battle.js's BATTLE_MISSION, which
// it does not export. A won one pays the mission's success_effects, a lost one
// its failure_effects, as resultEffects() does.
const MISSION_OF = { 'battle-karhupuisto-2v2': 'mission-bear-path', 'battle-courtyard-3v3': 'mission-courtyard-receipts', 'battle-kattilahalli-3v3': 'mission-courtyard-receipts' };
const missionStakes = battleId => { const m = data.missions.get(MISSION_OF[battleId]); return (FIGHT_RESULT === 'win' ? m?.success_effects : m?.failure_effects) ?? []; };
const cashOf = fx => (fx ?? []).filter(f => f.startsWith('cash:')).reduce((n, f) => n + Number(f.slice(5)), 0);

function play(policy, seed) {
  const s = S.createState(content);
  if (seed) { s.seed = seed; S.throwDice(s, seed); }
  const log = [], tally = { journeys: 0, roadEvents: 0, refusedTrades: 0, trades: 0, goods: {}, room: 2, street: {}, bad: 0, trouble: 0, unavoidableFights: 0, scenes: 0, doors: 0, routed: 0, goalDay: '', unplayable: [] };
  const say = line => { if (TRACE) log.push(`[${S.formatBlock(s, content)}] ${line}`); };

  // The road: resolve whatever is pending with the first open choice that
  // starts no fight, or settle the fight on its stakes.
  function answerRoad() {
    const event = R.pendingRoad(s, roadEvents);
    if (!event) return;
    tally.roadEvents += 1;
    const open = event.choices.filter(c => R.choiceOpen(c, s, data).ok);
    const quiet = open.find(c => !c.fight && !fights(c.effects)) ?? open[0];
    const result = R.resolveRoad(s, data, roadEvents, quiet.id);
    if (result.startBattle) {
      tally.unavoidableFights += 1;
      const stakes = event.fight?.[FIGHT_RESULT] ?? [];
      S.applyEffects(s, stakes, data, `road:${event.id}:${FIGHT_RESULT}`);
    }
    if (s.road) s.road.last = null;
    say(`road ${event.id}: ${quiet.id}`);
  }
  function walk(to) {
    if (s.selectedAnchor === to) return true;
    const result = J.commitJourney(s, data, J.previewJourney(s, data, to));
    if (!result.ok) return false;
    tally.journeys += 1;
    if (R.rollRoad(s, data, roadEvents, result)) answerRoad();
    return true;
  }
  // The trader's spare time, at the market's own prices (trade.js). Carrying
  // something: go where it brings most, and sell it all there. Carrying nothing:
  // the good, the place to buy it and the place to sell it that leave most for the
  // time they take. `knows` is what the policy may look at: `dealer` sees every
  // price in the city, the others only a place they have a contact in or have
  // stood in within the last four half-days, as the map shows it to a player.
  const anchors = map.anchors.filter(T.isMarket);
  const knows = id => policy === 'dealer' || id === s.selectedAnchor || T.contactAt(s, data, id) || s.scheduleIndex - (s.seen?.[id] ?? -99) <= 4;
  /** What `n` packs would bring at a place, each one a little less. */
  // What he thinks a place charges and pays: its usual price, unless he stands
  // there, knows somebody there, or has been told what is going on (street.js).
  const thinks = (id, good) => {
    if (policy === 'dealer' || id === s.selectedAnchor || T.contactAt(s, data, id)) return T.priceAt(s, data, id, good);
    const p = T.priceAt(s, data, id, good, { usual: true }), tip = T.heardNow(s).find(t => t.place === id && t.good === good && t.at === s.scheduleIndex), f = tip ? street.kinds[tip.kind].factor * (tip.friend ? 1 : tip.kind === 'dry' ? .85 : 1.15) : 1;
    return { asks: p.asks * f, pays: p.pays * f };
  };
  const brings = (id, good, n) => { const p = thinks(id, good).pays, k = nodeProfile(data.anchors.get(id)).liquidity * 4.5; let sum = 0; for (let i = 0; i < n; i += 1) sum += Math.max(p * .55, p * Math.exp(-i / k)); return sum; };
  function trade() {
    const last = S.currentSchedule(s, content).day >= content.campaign.days;
    // Nothing in the rules stops him: a person has had enough of it after a while.
    for (let step = 0; step < PATIENCE; step += 1) {
      T.hear(s, data);
      const on = T.streetAt(s, data, s.selectedAnchor); if (on) tally.street[on.kind] = (tally.street[on.kind] ?? 0) + 1;
      if (on?.kind === 'find' && T.room(s)) { T.takeFind(s, data); continue; }
      if (on?.kind === 'bulk' && T.sellBulk(s, data).ok) { tally.trades += on.n; continue; }
      if (on?.kind === 'carry' && s.cash > T.nextCarry(s).eur && T.buyCarry(s, data).ok) { tally.room = s.capacity; continue; }
      // Too cheap, and the line says why: he asks when he has money for a coffee, or leaves it.
      if (on?.kind === 'flood' && !on.asked && on.doubt > .3 && s.cash > 40) T.askAround(s, data);
      for (const g of T.goodsOf(s)) if (T.knowsBad(s, g)) { tally.bad += T.badOf(s, g); T.throwAway(s, g); }
      const goods = T.goodsOf(s).filter(g => T.held(s, g));
      if (goods.length) {
        const worth = id => goods.reduce((n, g) => n + brings(id, g, T.held(s, g)) - S.costOf(s, g) * T.held(s, g), 0);
        const best = anchors.filter(a => knows(a.id)).map(a => ({ id: a.id, eur: worth(a.id) - (a.id === s.selectedAnchor ? 0 : 6) })).sort((x, y) => y.eur - x.eur)[0];
        if (!best || best.eur <= 0 && !last) return;
        walk(best.id); if (s.selectedAnchor !== best.id || s.road?.pending) return;
        for (const g of goods) for (let sold; (sold = T.sellPack(s, data, g)).ok;) { tally.trades += 1; if (sold.trouble) { tally.trouble += 1; s.cash = Math.max(0, s.cash - 30); } }
        continue;
      }
      if (last) return;
      // The first bag a player buys, then the second, when there is money to spare.
      const more = T.nextCarry(s);
      if (more && s.selectedAnchor === 'piritori' && s.cash > more.eur * 2 && T.buyCarry(s).ok) { tally.room = s.capacity; continue; }
      const plans = [];
      for (const from of anchors) for (const g of T.goodsOf(s)) for (const to of anchors) {
        if (from === to || !knows(from.id) || !knows(to.id)) continue;
        const { asks } = thinks(from.id, g), shady = T.streetAt(s, data, s.selectedAnchor), n = Math.min(T.room(s), Math.floor(s.cash / asks)); if (n < 1) continue;
        if (from.id === s.selectedAnchor && shady?.kind === 'flood' && shady.good === g && (shady.asked ? shady.bad : shady.doubt > .3)) continue;
        plans.push({ from: from.id, to: to.id, g, n, eur: (brings(to.id, g, n) - asks * n) / (from.id === s.selectedAnchor ? 9 : 12) });
      }
      const plan = plans.sort((x, y) => y.eur - x.eur)[0];
      if (!plan || plan.eur * 9 < 8) return;
      walk(plan.from); if (s.selectedAnchor !== plan.from || s.road?.pending) return;
      let bought = 0; while (bought < plan.n && T.buyPack(s, data, plan.g).ok) { bought += 1; tally.trades += 1; }
      if (!bought) return;
      tally.goods[plan.g] = (tally.goods[plan.g] ?? 0) + bought;
    }
  }
  function follow() {
    const last = S.currentSchedule(s, content).day >= content.campaign.days;
    for (let step = 0; step < PATIENCE; step += 1) {
      const t = B.bestTrade(s, data); if (!t || last && t.do === 'buy') return;
      const at = t.do === 'sell' ? t.to : t.from; walk(at); B.markSeen(s, at); if (s.selectedAnchor !== at || s.road?.pending) return;
      let n = 0; while ((t.do === 'sell' ? T.sellPack : T.buyPack)(s, data, t.good).ok) { n += 1; tally.trades += 1; } if (!n) return;
      if (t.do === 'buy') { tally.goods[t.good] = (tally.goods[t.good] ?? 0) + n; walk(t.to); if (s.selectedAnchor !== t.to || s.road?.pending) return; B.markSeen(s, t.to); }
    }
  }
  function choose(encounter) {
    const open = encounter.choices.filter(c => S.choiceStatus(c, s, data).ok);
    const quiet = open.filter(c => !fights(c.effects));
    const pool = quiet.length ? quiet : open;
    if (!pool.length) return null;
    if (encounter.id === 'enc-shipment-night') return open.find(c => c.id === 'run-shipment' && S.chapterEndingAvailable(s, data) && s.cash >= 400) ?? open.find(c => c.id === 'sell-the-slot') ?? pool.at(-1);
    if (policy === 'cash') return [...pool].sort((a, b) => cashOf(b.effects) - cashOf(a.effects))[0];
    if (policy === 'decline') return pool.at(-1);
    if (policy === 'lean') return pool.find(c => cashOf(c.effects) >= 0 && !c.effects.some(f => f.startsWith('recruit'))) ?? pool[0];
    if (policy === 'saver') return pool.find(c => cashOf(c.effects) >= 0) ?? pool[0];
    return pool[0];
  }
  // The app's advanceAndSettle: the block turns, and a night settles.
  function turn() {
    const ended = S.currentSchedule(s, content);
    if (!tally.goalDay && S.chapterGoalMet(s)) tally.goalDay = `day ${ended.day} ${ended.block}`;
    if (ended?.block === 'night') say(`night ends: cash €${Math.round(s.cash)}, earned €${s.chapterEarned}, stock ${s.stock.piri ?? 0}, crew ${s.recruited.length}`);
    S.advanceSchedule(s, data);
    if (ended?.block !== 'night') return;
    const cut = settleCut(s, story);
    if (cut.foundOut) R.forceRoad(s, roadEvents, story.case.cut.found_out_event, s.selectedAnchor);
    const settled = settleStanding(s, families, { slotFree: !s.road?.pending });
    if (settled.raise) R.forceRoad(s, roadEvents, settled.raise, s.selectedAnchor);
    answerRoad();
  }

  for (let guard = 0; guard < 40 && S.currentSchedule(s, content) && !s.chapterCleared; guard += 1) {
    const slot = S.currentSchedule(s, content);
    if (['trader', 'lean', 'saver', 'dealer'].includes(policy)) trade();
    if (policy === 'hint') follow();
    if (D.isDoorBlock(s, content) && !s.doors.taken[s.scheduleIndex]) {
      const offers = D.offerDoors(s, data, doors);
      const pick = offers.find(o => !D.templateOf?.(doors, o.template)?.fight) ?? offers[0];
      if (!pick) { tally.unplayable.push(s.scheduleIndex); S.advanceSchedule(s, data); continue; }
      const taken = D.takeDoor(s, data, doors, pick.template);
      if (!taken.ok) { tally.unplayable.push(s.scheduleIndex); S.advanceSchedule(s, data); continue; }
      tally.doors += 1;
    }
    const lead = S.currentSchedule(s, content).anchor_id;
    if (!walk(lead)) { tally.unplayable.push(s.scheduleIndex); }
    const encounter = S.currentEncounter(s, data);
    const choice = encounter && choose(encounter);
    if (!choice) { tally.unplayable.push(s.scheduleIndex); turn(); continue; }
    const result = S.chooseEncounter(s, encounter, choice, data);
    if (!result.ok) { tally.unplayable.push(s.scheduleIndex); turn(); continue; }
    tally.scenes += 1;
    say(`${encounter.id}: ${choice.id}${slot.door ? ' (door)' : ''}`);
    if (result.startBattle) {
      tally.unavoidableFights += 1;
      const stakes = encounter.door ? D.doorFightEffects(doors, encounter.door, FIGHT_RESULT) : missionStakes(result.startBattle);
      S.applyEffects(s, stakes, data, `fight:${encounter.id}:${FIGHT_RESULT}`);
    } else if (encounter.door) {
      const bad = D.escalation(s, data, doors, encounter.door, choice.id);
      if (bad?.battle) { tally.unavoidableFights += 1; S.applyEffects(s, D.doorFightEffects(doors, encounter.door, FIGHT_RESULT), data, `door:${encounter.door}:${FIGHT_RESULT}`); }
      else if (bad?.effects) S.applyEffects(s, bad.effects, data, `door:${encounter.door}:alone`);
    }
    if (s.chapterCleared) break;
    turn();
  }
  return {
    policy, earned: s.chapterEarned, goal: s.chapterThreshold, goalMet: S.chapterGoalMet(s),
    cash: s.cash, debt: s.debt, outcome: s.lastEndingOutcome ?? 'not reached', blocks: s.scheduleIndex,
    forecast: S.forecastEnding(s, data)?.id ?? '', ...tally, log,
  };
}

const policies = process.env.POLICY ? [process.env.POLICY] : ['forward', 'decline', 'cash', 'hint', 'trader', 'lean', 'saver', 'dealer'];
const SEEDS = Number(process.env.SEEDS) || 0;
if (SEEDS) {
  // Every seed is another city: other prices, other news, other luck on the
  // road (v4.110 dice, v4.117 trade). The middle and the tenths at each end.
  const at = (list, q) => [...list].sort((x, y) => x - y)[Math.min(list.length - 1, Math.floor(q * list.length))];
  const seen = {};
  for (const policy of policies) {
    const runs = Array.from({ length: SEEDS }, (_, i) => play(policy, i + 1)), count = {}, goods = {};
    for (const r of runs) { count[r.outcome] = (count[r.outcome] ?? 0) + 1; for (const [g, n] of Object.entries(r.goods)) goods[g] = (goods[g] ?? 0) + n; }
    const spread = key => [.1, .5, .9].map(q => `€${Math.round(at(runs.map(r => r[key]), q))}`).join(' / ');
    console.log(`${policy.padEnd(7)} made ${spread('earned')} · goal ${Math.round(100 * runs.filter(r => r.goalMet).length / SEEDS)}% · cash ${spread('cash')} · room ${at(runs.map(r => r.room), .5)} · ${Object.entries(count).map(([o, n]) => `${o} ${Math.round(100 * n / SEEDS)}%`).join(', ')} · bought ${Object.entries(goods).map(([g, n]) => `${g} ${(n / SEEDS).toFixed(1)}`).join(', ') || 'nothing'}`);
    // The goal is the boat: having the €400 in his pocket on the last night, however it got there (v4.132).
    const goal = 1 - (count.missed ?? 0) / SEEDS, most = at(runs.map(r => r.earned), .5);
    seen[policy] = { goal, most };
  }
  // CHECK=1 (CI): the money goal is there to be traded for. Somebody who only
  // follows the story never makes it; somebody who trades with what they know
  // mostly does, not always; knowing every price is worth more than luck.
  if (process.env.CHECK) {
    const wrong = [seen.forward?.goal > .1 && 'the story alone pays for the shipment', !(seen.trader?.goal >= .6 && seen.trader.goal < 1) && 'trading should mostly reach the goal and not always',
      !(seen.hint?.goal >= .6) && 'the line on the map should lead to the boat',
      !(seen.dealer?.most > seen.trader?.most * 1.5) && 'knowing the prices should be worth a lot'].filter(Boolean);
    if (wrong.length) { console.error(`CHAPTER BOT: ${wrong.join('; ')}`); process.exit(1); }
    console.log('CHAPTER BOT OK');
  }
  process.exit(0);
}
for (const policy of policies) {
  const r = play(policy);
  console.log(`${policy.padEnd(7)} earned €${r.earned}/${r.goal}${r.goalMet ? ` ✓ (${r.goalDay})` : ''} · cash €${Math.round(r.cash)} · debt €${Math.round(r.debt)} · shipment: ${r.outcome}`
    + ` · ${r.scenes} scenes, ${r.doors} doors, ${r.journeys} journeys, ${r.roadEvents} road events, ${r.trades} trades and ${r.routed} sent down a route, ${r.unavoidableFights} fights settled as ${FIGHT_RESULT}`
    + (r.unplayable.length ? ` · UNPLAYABLE blocks ${r.unplayable.join(',')}` : ''));
  if (TRACE) for (const line of r.log) console.log('   ', line);
}
