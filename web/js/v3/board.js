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
import { priceAt, contactAt, isMarket, cityOf, clockOf } from './trade.js?v=2';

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

/** Called when the clock moves or a place is entered: you saw it, so you know it. */
export function markSeen(state, anchorId) {
  if (!anchorId) return;
  state.seen = state.seen ?? {};
  state.seen[anchorId] = state.scheduleIndex;
}
