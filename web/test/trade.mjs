// THE TRADE (v4.117): what a pack costs, what it brings, what moves it, and what
// it may never do. Bare node: trade.js has no page and no clock.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createState, restoreState, advanceSchedule, applyEffects, requirementStatus, chapterProgress, commitRoute, costOf, saveState, loadState } from '../js/v3/state.js?v=30';
import * as T from '../js/v3/trade.js?v=13';
import { known, board, bestTrade, markSeen, INFO } from '../js/v3/board.js?v=17';
import { GOODS } from '../../market/model.mjs?v=2';

const read = async p => JSON.parse(await readFile(new URL(p, import.meta.url), 'utf8'));
const content = await read('../../content/era1-slice-v1.json'), map = await read('../../map/kallio-era1-2003-v1.json'), marketNews = await read('../../content/market-news-v1.json');
const data = { content, map, marketNews, encounters: new Map(content.encounters.map(e => [e.id, e])), offers: new Map(content.market_offers.map(o => [o.id, o])), equipment: new Map(content.equipment.map(e => [e.id, e])), crew: new Map(content.crew.map(c => [c.id, c])), missions: new Map(content.missions.map(m => [m.id, m])), anchors: new Map(map.anchors.map(a => [a.id, a])) };
const open = map.anchors.filter(T.isMarket).map(a => a.id), blocks = content.schedule.length;
let n = 0; const ok = (v, m) => { n += 1; assert.ok(v, m); }, eq = (a, b, m) => { n += 1; assert.deepEqual(a, b, m); };
const city = (dice = 7, extra = {}) => Object.assign(createState(content), { dice }, extra), copy = s => JSON.parse(JSON.stringify(s));

// ── every open place, every half-day, every good ───────────────────────────
{
  ok(open.length >= 10, `${open.length} places trade`);
  eq(T.goodsOf(city()), ['pilvi', 'piri', 'koka'], 'chapter 1 deals in three');
  let gaps = 0, moved = new Set();
  for (const dice of [1, 2, 3]) for (let i = 0; i < blocks; i += 1) for (const id of open) for (const good of T.goodsOf(city())) {
    const p = T.priceAt(city(dice, { scheduleIndex: i }), data, id, good);
    if (!(Number.isInteger(p.asks) && Number.isInteger(p.pays) && p.pays >= 1 && p.asks > p.pays && p.why)) gaps += 1;
    if (id === 'piritori' && good === 'piri') moved.add(p.asks);
  }
  eq(gaps, 0, 'whole euros, a place always asks more than it pays, and always says why');
  ok(moved.size > 5, 'and the same corner is not the same price all chapter');
  eq(T.priceAt(city(4), data, 'harju', 'koka'), T.priceAt(city(4), data, 'harju', 'koka'), 'the price is the price: asking twice does not change it');
  const all = d => open.flatMap(id => T.goodsOf(city()).map(g => T.priceAt(city(d), data, id, g).asks)).join();
  ok(all(4) !== all(5), 'another campaign is another city');
}

// ── nothing comes from nothing ─────────────────────────────────────────────
// Buying makes a place dearer and selling makes it cheaper, so buy-buy-buy then
// sell-sell-sell on one corner must always lose, or the city is a money pump.
{
  let best = -Infinity;
  for (const dice of [1, 2, 3, 4]) for (const id of open) for (const good of T.goodsOf(city())) for (const load of [1, 2, 4, 8]) {
    const s = city(dice, { cash: 1e5, capacity: 8, selectedAnchor: id, revealedOffers: content.market_offers.map(o => o.id) }), had = s.cash;
    for (let i = 0; i < load; i += 1) assert.ok(T.buyPack(s, data, good).ok);
    for (let i = 0; i < load; i += 1) assert.ok(T.sellPack(s, data, good).ok);
    best = Math.max(best, s.cash - had);
  }
  ok(best < 0, `buying out a corner and selling it back always loses (best €${best})`);
}

// ── the book ───────────────────────────────────────────────────────────────
{
  const s = city(9, { cash: 1000, capacity: 6 }), a = T.buyPack(s, data, 'piri'), b = T.buyPack(s, data, 'piri');
  ok(a.ok && b.ok && b.eur >= a.eur, 'the second pack is not cheaper than the first');
  eq(s.cash, 1000 - a.eur - b.eur, 'he pays what it said');
  eq(costOf(s, 'piri'), (a.eur + b.eur) / 2, 'the book knows what each cost him');
  ok(s.flags.includes('first-purchase-made'), 'and that he has started');
  eq(s.chapterEarned, 0, 'buying earns nothing');
  // Carried to where it is worth more.
  s.scheduleIndex = 1;
  const there = open.map(id => [id, T.priceAt(s, data, id, 'piri').pays]).sort((x, y) => y[1] - x[1])[0];
  s.selectedAnchor = there[0]; const cost = costOf(s, 'piri'), had = s.cash, sold = T.sellPack(s, data, 'piri');
  eq([sold.eur, s.cash], [there[1], had + there[1]], 'the place pays what it said');
  eq([sold.made, s.chapterEarned], [Math.round(there[1] - cost), Math.max(0, Math.round(there[1] - cost))], 'and what counts is what he made, not what he took');
  // A bad sale takes some of it back, and never below nothing.
  const poor = city(9, { selectedAnchor: 'piritori', chapterEarned: 30, stock: { piri: 2 }, paid: { piri: { n: 2, eur: 400 } } }), bad = T.sellPack(poor, data, 'piri');
  ok(bad.made < 0 && poor.chapterEarned === 0, 'a loss is taken off the chapter, down to nothing and no further');
}
// ── what he does to a place, and that it forgets ───────────────────────────
{
  const s = city(3, { selectedAnchor: 'harju', stock: { piri: 6 }, paid: { piri: { n: 6, eur: 60 } } }), before = T.priceAt(s, data, 'harju', 'piri').pays, got = [];
  for (let i = 0; i < 6; i += 1) got.push(T.sellPack(s, data, 'piri').eur);
  ok(got.every((e, i) => !i || e <= got[i - 1]) && got.at(-1) < got[0], `each one after the first brings less (${got.join(', ')})`);
  ok(T.priceAt(s, data, 'harju', 'pilvi').pays === T.priceAt(city(3), data, 'harju', 'pilvi').pays, 'one good does not spoil another');
  const later = at => { const l = copy(s); l.scheduleIndex = at; return T.priceAt(l, data, 'harju', 'piri').pays / T.priceAt(city(3, { scheduleIndex: at }), data, 'harju', 'piri').pays; };
  ok(later(1) < later(5) && later(5) < later(12) && later(12) > .93, 'it is still low the next half-day, and nearly itself again in six days');
  ok(before > 0);
}
// ── who he knows ───────────────────────────────────────────────────────────
{
  const stranger = city(5, { revealedOffers: [] }), friend = city(5, { revealedOffers: ['offer-harju-sell'] });
  const a = T.priceAt(stranger, data, 'harju', 'piri'), b = T.priceAt(friend, data, 'harju', 'piri');
  ok(b.pays > a.pays && b.asks < a.asks && b.asks > b.pays, 'a buyer he has met gives him the better half of the gap');
  ok(T.contactAt(friend, data, 'harju') && !T.contactAt(friend, data, 'hakaniemi'));
}

// ── what he may not do, and that a refusal changes nothing ─────────────────
{
  const refuse = (s, act, say) => { const was = JSON.stringify(s), r = act(s); ok(!r.ok && say.test(r.message), `${say}: ${r.message}`); eq(JSON.stringify(s), was, 'and nothing has changed'); };
  refuse(city(1, { cash: 5 }), s => T.buyPack(s, data, 'koka'), /money/);
  refuse(city(1, { cash: 900, capacity: 2, stock: { piri: 1, pilvi: 1 } }), s => T.buyPack(s, data, 'piri'), /room/i);
  refuse(city(1), s => T.sellPack(s, data, 'koka'), /You have no koka/);
  refuse(city(1), s => T.buyPack(s, data, 'hepo'), /Nobody sells that here/);
  const locked = map.anchors.find(a => a.sliceState !== 'active').id;
  refuse(city(1, { selectedAnchor: locked, stock: { piri: 1 } }), s => T.sellPack(s, data, 'piri'), /Nobody buys here/);
  refuse(city(1, { selectedAnchor: 'harju', cash: 900 }), s => T.buyCarry(s), /nothing like that/);
  // Nothing here waits for a clock: four places in one half-day, and back again.
  const s = city(1, { cash: 2000, capacity: 8 });
  T.buyPack(s, data, 'pilvi'); T.buyPack(s, data, 'piri'); T.sellPack(s, data, 'pilvi');
  for (const id of ['harju', 'vaasankatu', 'hakaniemi', 'piritori', 'harju']) { s.selectedAnchor = id; ok(T.buyPack(s, data, 'pilvi').ok, `${id} sells whenever he stands there`); }
}
// ── room for more ──────────────────────────────────────────────────────────
{
  const s = city(1, { cash: 500 }), was = s.capacity;
  for (const item of T.CARRY) { const had = s.cash; eq(T.nextCarry(s).id, item.id); ok(T.buyCarry(s).ok); eq(had - s.cash, item.eur, item.title); }
  eq([s.capacity, T.nextCarry(s)], [was + T.CARRY.reduce((sum, i) => sum + i.more, 0), null], 'each is bought once');
}

// ── the news ───────────────────────────────────────────────────────────────
{
  const ids = new Set(); const days = content.schedule.at(-1).day;
  for (const e of marketNews.events) {
    ok(e.id && !ids.has(e.id) && GOODS[e.good] && e.factor > 0 && e.factor !== 1 && e.days >= 1 && e.line && e.why && e.from, `${e.id} is whole`); ids.add(e.id);
    ok(!e.place || open.includes(e.place), `${e.id} happens where he can go`);
    ok(e.line.length <= 130 && !/[—!]/.test(e.line) && !/\b(gram|dose|mg|cut with|mix)\b/i.test(`${e.line} ${e.why}`), `${e.id}: short, and never what is in it`);
  }
  for (const dice of [1, 2, 3, 4, 5]) {
    const all = T.newsOfChapter(city(dice), data);
    eq(all.length, marketNews.starts.length, 'one for every day that opens one'); eq(new Set(all.map(e => e.id)).size, all.length, 'never the same twice');
    ok(all.every(e => e.from >= 1 && e.from <= days));
    for (const e of all) {
      const at = content.schedule.findIndex(b => b.day === e.from), s = city(dice, { scheduleIndex: at }), quiet = { ...data, marketNews: { ...marketNews, events: [] } }, id = e.place ?? 'harju';
      ok(T.newsNow(s, data).some(x => x.id === e.id), 'it is said on the day it happens');
      const a = T.priceAt(s, quiet, id, e.good).pays, b = T.priceAt(s, data, id, e.good).pays;
      ok(e.factor > 1 ? b > a : b < a, `${e.id}: €${a} becomes €${b}`);
    }
  }
}

// ── the week: one rule for the whole run ───────────────────────────────────
{
  const drawn = new Set();
  for (let dice = 1; dice <= 60; dice += 1) {
    const s = city(dice), w = T.weekOf(s, data); drawn.add(w.id);
    eq(T.weekOf({ ...s, scheduleIndex: 15 }, data).id, w.id, 'the same week to the last day');
    ok(T.weekOf({ ...s, weekBefore: w.id }, data).id !== w.id, 'and another one when the ten days are played again');
  }
  eq(drawn.size, marketNews.weeks.length, 'every kind of week comes up');
  eq(T.weekOf(city(0), data), null, 'a campaign without dice has an ordinary week');
  for (const w of marketNews.weeks) {
    ok(w.name && w.line && w.short.length <= 44 && w.means && w.why && w.road && w.police && w.prices.length, `${w.id} is felt in the trade, on the way and in a fight`);
    ok(w.prices.every(([places]) => !places || places.every(p => open.includes(p))), `${w.id}: places he can go to`);
    ok((w.police < 0) === /police come sooner/.test(w.means) && (w.police > 0) === /police come later/.test(w.means) && (w.road < 0) === /More happens on the way/.test(w.means), `${w.id} says what it does`);
  }
}

// ── what he knows is not what is ───────────────────────────────────────────
{
  const s = city(6, { selectedAnchor: 'vaasankatu', scheduleIndex: 1, revealedOffers: ['offer-piritori-buy'] }); markSeen(s, 'vaasankatu'); s.seen.harju = 1;
  const level = (id, at) => known({ ...s, scheduleIndex: at, selectedAnchor: 'hakaniemi' }, data, id, 'piri').level;
  eq(known(s, data, 'torkkelinmaki', 'piri').level, INFO.NONE, 'a place he has never been to is dark');
  eq([1, 2, 3, 5, 6, 19].map(at => level('harju', at)), [INFO.QUOTE, INFO.QUOTE, INFO.RANGE, INFO.RANGE, INFO.RUMOUR, INFO.RUMOUR], 'exact, then about, then only talk');
  eq(level('piritori', 19), INFO.QUOTE, 'somebody he knows rings him');
  const k = known(s, data, 'vaasankatu', 'piri'), p = T.priceAt(s, data, 'vaasankatu', 'piri');
  eq([k.asks, k.pays], [p.asks, p.pays], 'the price he is shown is the price he is charged');
  for (const at of [3, 4]) { const l = { ...s, scheduleIndex: at, selectedAnchor: 'hakaniemi' }, r = known(l, data, 'harju', 'koka'), t = T.priceAt(l, data, 'harju', 'koka'); ok(r.asksFrom <= t.asks + 1 && t.asks <= r.asksTo + 1 && r.paysFrom <= t.pays + 1 && t.pays <= r.paysTo + 1, 'and “about” is honest: the price is inside it'); }
  const rows = board(s, data, 'koka').rows; eq(rows.length, open.length); ok(rows[0].shown.level === INFO.QUOTE && rows.at(-1).shown.level === INFO.NONE, 'the book lists what he knows best first');
}

// ── down a route, in a scene, and through a save ───────────────────────────
{
  const s = city(2, { stock: { koka: 1 }, paid: { koka: { n: 1, eur: 90 } }, revealedOffers: ['offer-harju-sell'] });
  ok(!T.sendPack(s, data, 'koka').ok, 'not without a route');
  commitRoute(s, ['piritori', 'vaasankatu', 'harju']); const pays = T.priceAt(s, data, 'harju', 'koka').pays, had = s.cash;
  eq([T.sendPack(s, data, 'koka').eur, s.cash], [pays, had + pays], 'a pack sent is sold at the far end, at the far end\'s price');
  eq(s.chapterEarned, Math.max(0, pays - 90), 'and what he made counts');
}
{
  // "Any" is any: the dearest goes first, because that is what they look for.
  const s = city(2, { stock: { pilvi: 1, piri: 2, koka: 1 }, paid: { pilvi: { n: 1, eur: 18 }, piri: { n: 2, eur: 90 }, koka: { n: 1, eur: 110 } } });
  ok(requirementStatus('stock:any>=4', s, data).ok && !requirementStatus('stock:any>=5', s, data).ok);
  applyEffects(s, ['stock:any:-2'], data); eq([s.stock.koka, s.stock.piri, s.stock.pilvi], [0, 1, 1]);
  eq(s.chapterEarned, 0, 'and what is taken from him is not a sale');
  const store = { getItem() { return this.v ?? null; }, setItem(k, v) { this.v = v; } }; s.market.trod['harju|piri'] = { n: 3, at: 0 }; saveState(s, store);
  const back = loadState(content, store); eq([back.paid, back.market, costOf(back, 'piri')], [s.paid, s.market, 45], 'a save keeps what he paid and where he has been selling');
  const old = copy(createState(content)); delete old.paid; delete old.market; old.stock.piri = 2;
  const kept = restoreState(old, content); eq(costOf(kept, 'piri'), 45, 'a save from before the trade: his packs cost what a pack cost then');
  kept.selectedAnchor = 'siltasaari'; ok(T.sellPack(kept, data, 'piri').ok, 'and he can sell them');
}
// The best trade he knows of: only from what he knows, and what is in his pocket first.
{
  const s = city(5, { cash: 200 }), blind = bestTrade(s, data);
  ok(!blind || known(s, data, blind.from, blind.good).asks !== undefined || known(s, data, blind.from, blind.good).asksTo !== undefined, 'no place he has never seen');
  for (const id of open.map(a => a.id ?? a)) markSeen(s, id);
  const t = bestTrade(s, data); ok(t.do === 'buy' && t.pays > t.asks && t.asks <= s.cash, 'somewhere cheap, somewhere dear');
  s.selectedAnchor = t.from; ok(T.buyPack(s, data, t.good).ok); const then = bestTrade(s, data); ok(!then || then.do === 'sell' && then.good === t.good, 'then what he holds, and nothing else');
  s.cash = 0; for (const g of Object.keys(s.stock)) s.stock[g] = 0; eq(bestTrade(s, data), null, 'no money, no advice');
}
// The half-day turning changes the prices and nothing he holds.
{ const s = city(8, { cash: 400 }); T.buyPack(s, data, 'koka'); const had = copy(s.stock); advanceSchedule(s, data); eq(s.stock, had); }
console.log(`TRADE OK: ${n} checks, ${open.length} places, ${blocks} half-days`);
