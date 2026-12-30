/**
 * THE BOARD: what you KNOW about the prices, which is not the same as what they
 * are. The prices are trade.js's, out of `market/model.mjs`; this decides how
 * much of each you are shown.
 *
 * YOU DO NOT SEE PRICES YOU HAVE NOT EARNED (MARKET.md §5, §12.5): a price is
 * exact in the half-day you saw it and the next, a range until the fourth, a
 * direction after that, and nothing at all for a place you have never stood in.
 * That empty place is the reason to go. Somebody you know there rings you, so a
 * place with a contact is always exact (v4.117).
 *
 * The model is imported from OUTSIDE `web/`, the same way the app already
 * imports `../../content/`. A deploy of this build must therefore carry
 * `market/model.mjs` beside it; `web/test/v3-contract.mjs` asserts the import
 * so nobody discovers that by shipping a blank panel.
 */
import { present, INFO, GOODS } from '../../../market/model.mjs?v=2';
import { priceAt, contactAt, isMarket, cityOf, clockOf, goodsOf, held } from './trade.js?v=12';

import { costOf } from './state.js?v=30';

export { INFO, GOODS };

/** What you know of one good at one place, now:
 *  { level, age, asks, pays } when it is exact, { asksFrom, asksTo, paysFrom,
 *  paysTo } when it is a range, { direction } when it is only talk. */
export function known(state, data, anchorId, good) {
  const seenAt = state.seen?.[anchorId], here = state.selectedAnchor === anchorId, contact = Boolean(contactAt(state, data, anchorId));
  if (!here && !contact && !Number.isInteger(seenAt)) return { level: INFO.NONE, age: null };
  const age = here || contact ? 0 : Math.max(0, state.scheduleIndex - seenAt), truth = priceAt(state, data, anchorId, good, { usual: !here && !contact });
  const s = present({ buy: truth.asks, sell: truth.pays, mid: (truth.asks + truth.pays) / 2, cause: truth.cause, causeText: truth.why }, INFO.QUOTE, age, cityOf(state), anchorId, good, { visited: true });
  const base = { level: s.level, age, contact, why: truth.why, cause: truth.cause };
  if (s.level === INFO.QUOTE) return { ...base, asks: truth.asks, pays: truth.pays };
  if (s.level === INFO.RANGE) return { ...base, asksFrom: Math.round(s.lowBuy), asksTo: Math.round(s.highBuy), paysFrom: Math.round(s.lowSell), paysTo: Math.round(s.highSell) };
  return { ...base, direction: s.direction };
}

/** One row for every place that trades, the ones you know most about first. */
export function board(state, data, good = 'piri') {
  const rows = [...data.anchors.values()].filter(isMarket).map(anchor => ({
    id: anchor.id, label: anchor.label, roles: anchor.roles ?? [], here: state.selectedAnchor === anchor.id,
    visited: Number.isInteger(state.seen?.[anchor.id]), shown: known(state, data, anchor.id, good), truth: priceAt(state, data, anchor.id, good),
  }));
  rows.sort((a, b) => (a.shown.level === INFO.NONE) - (b.shown.level === INFO.NONE) || (a.shown.age ?? 99) - (b.shown.age ?? 99) || (b.shown.pays ?? 0) - (a.shown.pays ?? 0));
  return { clock: clockOf(state, data.content), rows };
}

/** The best trade he can see from what he KNOWS: where to take what he carries,
 *  or what to buy where and who pays most for it. A range counts at its worse end,
 *  a place he knows nothing about not at all, so going to look is still worth it.
 *  Null when nothing he knows makes money. */
export function bestTrade(state, data) {
  const places = [...data.anchors.values()].filter(isMarket).map(a => a.id), see = (id, good) => { const k = known(state, data, id, good); return { id, about: k.asks === undefined, asks: k.asks ?? k.asksTo, pays: k.pays ?? k.paysFrom }; };
  const plans = [];
  for (const good of goodsOf(state)) {
    const all = places.map(id => see(id, good)).filter(p => p.pays !== undefined), n = held(state, good);
    if (n) { for (const to of all) plans.push({ do: 'sell', good, to: to.id, pays: to.pays, about: to.about, each: to.pays - costOf(state, good), n }); continue; }
    for (const from of all) if (from.asks <= state.cash) for (const to of all) if (to !== from) plans.push({ do: 'buy', good, from: from.id, to: to.id, asks: from.asks, pays: to.pays, about: from.about || to.about, each: to.pays - from.asks, n: 1 });
  }
  // What is in his pocket goes first: it is money already spent.
  const sell = plans.filter(p => p.do === 'sell'), worth = p => p.each * p.n - (p.do === 'sell' && p.to !== state.selectedAnchor ? 3 : 0);
  return (sell.length ? sell : plans).filter(p => p.each >= 4).sort((a, b) => worth(b) - worth(a))[0] ?? null;
}

/** Called when the clock moves or a place is entered: you saw it, so you know it. */
export function markSeen(state, anchorId) {
  if (!anchorId) return;
  state.seen = state.seen ?? {};
  state.seen[anchorId] = state.scheduleIndex;
}
