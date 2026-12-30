// What is going on where he walks in (js/v3/street.js, content/street-events-v1.json).
// Bare node: the draw, the prices it moves, the tips, the bad packs, the buyer who sees them.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../js/v3/state.js?v=28';
import * as T from '../js/v3/trade.js?v=10';
import { board, known, INFO } from '../js/v3/board.js?v=14';
import { forceRoad, pendingRoad, resolveRoad, choiceOpen } from '../js/v3/road.js?v=24';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const content = read('../../content/era1-slice-v1.json'), map = read('../../map/kallio-era1-2003-v1.json'), street = read('../../content/street-events-v1.json'), roads = read('../../content/road-events-v1.json');
const data = { content, map, street, marketNews: read('../../content/market-news-v1.json'), encounters: new Map(content.encounters.map(e => [e.id, e])), offers: new Map(content.market_offers.map(o => [o.id, o])), equipment: new Map(content.equipment.map(e => [e.id, e])), anchors: new Map(map.anchors.map(a => [a.id, a])), crew: new Map(content.crew.map(c => [c.id, c])) };
const quiet = { ...data, street: null }, markets = map.anchors.filter(T.isMarket).map(a => a.id);
let checks = 0; const ok = (v, m) => { checks += 1; assert.ok(v, m); }, eq = (a, b, m) => { checks += 1; assert.deepEqual(a, b, m); };
const city = (dice, at = 4, more = {}) => Object.assign(S.createState(content), { dice, scheduleIndex: at, cash: 500, capacity: 8 }, more);
/** The first city with this going on somewhere: [state, event], with him standing there. */
function find(kind, want = () => true, at = [4, 5, 6, 7]) {
  for (let dice = 1; dice < 2000; dice += 1) for (const i of at) for (const id of markets) { const s = city(dice, i, { selectedAnchor: id }), e = T.streetAt(s, data, id); if (e?.kind === kind && want(e, s)) return [s, e]; }
  throw Error(`no ${kind}`);
}

// ── the content ──
for (const kind of Object.keys(street.kinds)) ok(street.lines[kind]?.length, `${kind} has something to say`);
const lines = Object.values(street.lines).flat().map(l => l.text).concat([street.tips.flood, street.tips.dry].flat().map(t => t.text));
for (const text of lines) { ok(text.length < 150, text); ok(!/\b(cut with|mix|swallow|hide|hidden|inject|smoke it|gram)/i.test(text), `packs and prices only: ${text}`); }
for (const l of street.lines.flood) ok(l.bad <= .2 || l.bad >= .5, 'a line either gives a reason or it does not');

// ── the draw ──
{
  const s = city(5), all = {}; let n = 0, places = 0;
  for (let dice = 1; dice <= 200; dice += 1) for (let at = 0; at < 20; at += 1) for (const id of markets) { const e = T.streetAt(city(dice, at), data, id); if (at < street.from_block) { assert.equal(e, null, 'the first lesson is left alone'); continue; } places += 1; if (e) { n += 1; all[e.kind] = (all[e.kind] ?? 0) + 1; } }
  ok(Math.abs(n / places - street.chance) < .04, `about ${street.chance} of the places: ${n / places}`);
  eq(Object.keys(all).sort(), Object.keys(street.kinds).sort(), 'everything happens somewhere');
  ok(all.flood > all.find && all.dry > all.carry, JSON.stringify(all));
  eq(T.streetAt(s, data, 'hakaniemi', 9), T.streetAt(structuredClone(s), data, 'hakaniemi', 9), 'the same city deals the same hand');
  eq(T.streetAt(city(0, 6), data, 'hakaniemi'), null, 'without dice nothing is random'); eq(T.streetAt(s, quiet, 'hakaniemi'), null, 'nor without the file');
  eq(T.streetAt(s, data, 'pasila'), null, 'nor where nobody trades');
}

// ── a flood ──
{
  const [s, e] = find('flood', v => !v.bad && v.n >= 4), at = e.place, usual = T.priceAt(s, data, at, e.good, { usual: true }), now = T.priceAt(s, data, at, e.good);
  ok(now.asks < usual.asks * .75, `cheap: ${now.asks} for ${usual.asks}`); ok(now.pays < usual.pays, 'and he cannot sell it back there'); ok(/flood/.test(now.why), now.why);
  ok(T.streetSays(s, data, e).includes(`€${now.asks}`), 'the line quotes the price you pay'); ok(!/[{}]/.test(T.streetSays(s, data, e)), 'with every blank filled in');
  for (let i = 0; i < e.n; i += 1) ok(T.buyPack(s, data, e.good).ok);
  eq(s.stock[e.good], e.n); eq(T.streetAt(s, data, at), null, 'his bag is empty'); eq(T.priceAt(s, data, at, e.good).asks, usual.asks, 'and the price is what it was, not higher');
  eq(T.badOf(s, e.good), 0, 'all of it was right');
  const later = structuredClone(s); later.scheduleIndex += 1; ok(T.streetAt(later, data, at)?.key !== e.key, 'gone when the clock turns');
}
// ── dry ──
{
  const [s, e] = find('dry'), usual = T.priceAt(s, data, e.place, e.good, { usual: true }), now = T.priceAt(s, data, e.place, e.good);
  ok(now.pays > usual.pays * 1.2, `${now.pays} for ${usual.pays}`); S.takePacks(s, e.good, 1, 10); eq(T.sellPack(s, data, e.good).eur, now.pays, 'the quote is what he gets');
}
// ── what the board knows ──
{
  const [s, e] = find('flood', (v, st) => !T.contactAt(st, data, v.place)), away = markets.find(id => id !== e.place); s.selectedAnchor = away; s.seen = { [e.place]: s.scheduleIndex };
  eq(known(s, data, e.place, e.good).asks, T.priceAt(s, data, e.place, e.good, { usual: true }).asks, 'from across the city he sees the usual price: the flood is found by going, or told');
  s.revealedOffers = content.market_offers.filter(o => o.anchor_id === e.place).map(o => o.id);
  if (s.revealedOffers.length) eq(known(s, data, e.place, e.good).asks, T.priceAt(s, data, e.place, e.good).asks, 'somebody he knows there rings him');
  ok(board(s, data, e.good).rows.length === markets.length); ok(INFO.QUOTE !== undefined);
}
// ── asking, and what is bad ──
{
  const [s, e] = find('flood', v => v.bad), left = s.cash = 60, asked = T.askAround(s, data);
  ok(asked.ok && asked.bad, asked.message); eq(s.cash, left - T.ASK_EUR, 'it costs somebody\'s coffee'); ok(T.streetAt(s, data, e.place).asked); eq(T.askAround(s, data).ok, false, 'asked once'); eq(s.cash, left - T.ASK_EUR);
  T.buyPack(s, data, e.good); eq(T.badOf(s, e.good), 1); ok(T.knowsBad(s, e.good), 'he was told, and he knows');
  eq(T.throwAway(s, e.good).n, 1); eq(T.held(s, e.good), 0); eq(T.badOf(s, e.good), 0);
}
{
  // Not asked: he does not know until somebody opens one. Over many cities, six in ten do.
  let seen = 0, paid = 0;
  for (let dice = 1; dice < 1500; dice += 1) {
    const s = city(dice, 6, { selectedAnchor: 'harju' }); s.market.bad = { piri: { n: 1, known: false } }; S.takePacks(s, 'piri', 1, 20);
    ok(!T.knowsBad(s, 'piri') && T.badOf(s, 'piri') === 1); const cash = s.cash, sold = T.sellPack(s, data, 'piri');
    eq(T.held(s, 'piri'), 0); eq(T.badOf(s, 'piri'), 0);
    if (sold.trouble) { seen += 1; eq(s.cash, cash, 'he does not pay'); eq(sold.eur, 0); } else { paid += 1; ok(s.cash > cash); ok(T.footprint(s, 'harju', 'piri') > 2.5, 'but by tomorrow they know'); }
  }
  ok(Math.abs(seen / (seen + paid) - .6) < .05, `${seen} of ${seen + paid}`);
}
{
  // Among good ones: those he knows about go last, and what is stolen from him is not still counted.
  const s = city(9, 6, { selectedAnchor: 'harju', capacity: 12 }); S.takePacks(s, 'piri', 4, 80); s.market.bad = { piri: { n: 2, known: true } };
  ok(!T.sellPack(s, data, 'piri').trouble && !T.sellPack(s, data, 'piri').trouble, 'the good ones first'); eq(T.badOf(s, 'piri'), 2);
  S.givePacks(s, 'piri', 2); S.takePacks(s, 'piri', 2, 40); eq(T.badOf(s, 'piri'), 0, 'gone with the packs that went');
}
// ── the buyer who sees it: a deal gone wrong ──
{
  const s = city(3, 6, { selectedAnchor: 'harju' }), before = T.footprint(s, 'harju', 'koka');
  ok(forceRoad(s, roads, 'road-bad-pack', 'harju')); const event = pendingRoad(s, roads); eq(event.trigger, 'trade');
  ok(event.choices.some(c => c.effects.some(f => f.startsWith('start-battle:'))), 'it can become a fight'); ok(event.choices.some(c => choiceOpen(c, s, data).ok), 'and there is always a way out of it');
  const fight = event.choices.find(c => c.id === 'stand'); s.recruited = []; s.deployed = []; ok(!choiceOpen(fight, s, data).ok, 'not alone');
  ok(resolveRoad(s, data, roads, 'go').ok); T.talkedAbout(s, 'harju'); ok(T.footprint(s, 'harju', 'koka') > before + 2, 'the place talks'); eq(s.pressure.harju, 1);
  ok(forceRoad(s, roads, 'road-bad-pack', 'harju'), 'it can happen again');
  const plain = roads.events.filter(e => !e.trigger).map(e => e.id); ok(!plain.includes('road-bad-pack'), 'and never by itself on the road');
}
// ── a lot at once, a bag, something to carry it in ──
{
  const [s, e] = find('bulk'), o = T.bulkOffer(s, data); eq(o.short, e.n); ok(!T.sellBulk(s, data).ok);
  S.takePacks(s, e.good, e.n, e.n * 10); const cash = s.cash, sold = T.sellBulk(s, data); eq(sold.eur, o.pays * e.n); eq(s.cash, cash + sold.eur); eq(T.held(s, e.good), 0); eq(T.streetAt(s, data, e.place), null, 'one time only');
  ok(o.pays > T.priceAt(s, data, e.place, e.good, { usual: true }).pays, 'better than the street');
}
{
  const [s, e] = find('find', v => !v.bad && v.n === 2); s.capacity = 1; eq(T.takeFind(s, data).n, 1, 'what fits'); eq(T.takeFind(s, data).ok, false, 'and then it is gone'); eq(S.costOf(s, e.good), 0);
  ok(e.good !== T.goodsOf(s).at(-1), 'nobody forgets the dearest behind the bins');
}
{
  const [s, e] = find('carry'), next = T.nextCarry(s), cash = s.cash; ok(T.buyCarry(s, data).ok); eq(cash - s.cash, Math.round(next.eur * e.factor), 'at his price'); eq(s.capacity, 8 + next.more); eq(T.streetAt(s, data, e.place), null);
}
// ── tips ──
{
  let told = 0, right = 0, friends = 0;
  for (let dice = 1; dice <= 400; dice += 1) for (const id of markets) {
    const s = city(dice, 7, { selectedAnchor: id }), tip = T.hear(s, data); if (!tip) continue; ok(tip.place !== id && tip.at >= 7 && tip.at <= 8);
    ok(!/[{}]/.test(T.tipSays(s, data, tip))); eq(T.hear(s, data), tip, 'said once'); eq(T.heardNow(s).length, 1);
    const so = T.streetAt(s, data, tip.place, tip.at)?.kind === tip.kind; if (tip.friend) { friends += 1; ok(so, 'somebody he knows is right'); ok(/^They tell you/.test(T.tipSays(s, data, tip))); } else { told += 1; right += so; ok(/stranger/.test(T.tipSays(s, data, tip)), 'and he is told who is talking'); }
    s.scheduleIndex = 9; eq(T.heardNow(s).length, 0, 'old talk is forgotten');
  }
  ok(told > 200 && Math.abs(right / told - street.tips.sure) < .08, `a stranger is right ${right} times of ${told}`); ok(friends > 5, `${friends} from friends`);
}
// ── a save from before ──
{
  const s = city(4, 6); delete s.market; ok(T.hear(s, data) === null || s.market.street.heard.length === 1); eq(T.badOf(s, 'piri'), 0); T.streetAt(s, data, 'harju');
  const back = S.restoreState ? S.restoreState(JSON.parse(JSON.stringify(s)), content) : s; ok(back);
}
console.log(`street: ${checks} checks`);
