// Toko Slomo's counter — Tokon Ramen, Vaasankatu (Act I v4.61).
//
// GDD §14.3: Toko "offers insider fragments, introductions and uncertain
// sabotage wagers"; he is "a contact, not a faction army". GDD §7.4 (locked
// progression): "Toko Slomo unlocks price ranges and information purchases."
// Owner, 2026-09-27: Tokon Ramen is on Vaasankatu (answer 16) and Toko can be
// the first shop (the same day's message), so the counter opens on day one.
//
// A BOWL is the purchase: it buys a BUYER you do not know yet, the best payer
// first, and what they pay. Until v4.107 he read the price model
// (`market/model.mjs`), which nobody in the city trades at yet: he could send
// you to a place with no buyer, and quote a price no one would pay. Now he
// names one of the slice's own `market_offers`, and the offer is yours from
// then on. One bowl a block — he has other customers.
//
// EARLY WEAPONS (owner, 2026-09-27: "Slo-mo can sell early weapons as well"):
// the purchasable melee gear, at the street price. The first handgun stays
// with the Piritori street seller and its day-5 scene (GDD §10.2's weapon
// gate); so do the fence and the rest of the gear.
//
// Pure: no DOM, no clock. The browser and bare node share this file.
import { usable } from './arms.js?v=10';
import { addEquipment, buyOf, isPurchasable, offerPrice, CONDITION } from './state.js?v=30';

export const BOWL_EUR = 6;
export const TOKO_ANCHOR = 'vaasankatu';

/** Why a bowl cannot be bought right now, or ''. */
export function bowlBlocker(state) {
  if (state.selectedAnchor !== TOKO_ANCHOR) return 'not-here';
  if (state.tokoBowlAt === state.scheduleIndex) return 'already-this-block';
  if ((state.cash ?? 0) < BOWL_EUR) return 'cash';
  return '';
}

/** The buyer Toko would talk about: of those you do not know, the one who
 *  pays best. An offer of `market_offers`, or null when you know them all. */
export function tokoTip(state, data) {
  return data.content.market_offers
    .filter(o => o.side === 'sell' && !state.revealedOffers.includes(o.id))
    .sort((a, b) => offerPrice(b) - offerPrice(a) || a.id.localeCompare(b.id))[0] ?? null;
}

/** Buy a bowl and hear of one buyer. Returns { ok, anchorId, reason }. */
export function buyBowl(state, data) {
  const reason = bowlBlocker(state);
  if (reason) return { ok: false, reason };
  const tip = tokoTip(state, data);
  state.cash = Math.round((state.cash - BOWL_EUR) * 100) / 100;
  state.tokoBowlAt = state.scheduleIndex;
  state.tokoLine = { at: state.scheduleIndex, anchorId: tip?.anchor_id ?? null };
  if (!tip) return { ok: true, anchorId: null };
  state.revealedOffers.push(tip.id);
  return { ok: true, anchorId: tip.anchor_id };
}

/** What Toko said over this block's bowl: `bowl` whether there was one, and
 *  `anchorId` the place he talked about (null: nothing new). It is the
 *  save's, per block (v4.102). Before, a page variable kept the last bowl's
 *  line for good, so after one empty bowl he said "Nothing new tonight" in
 *  every later block, and a reload forgot what he had just said. */
export function tokoSaid(state) {
  const line = state.tokoLine;
  return line?.at === state.scheduleIndex ? { bowl: true, anchorId: line.anchorId ?? null } : { bowl: false, anchorId: null };
}

/** The early weapons under Toko's counter: purchasable, a weapon, not a gun,
 *  and something a fight has a use for (v4.116; the flare has none yet). */
export function tokoWeapons(data) {
  return [...data.equipment.values()]
    .filter(e => e.kind === 'weapon' && usable(e.id) && !/firearm/.test(e.hold ?? '') && isPurchasable(data, e.id) && buyOf(data, e.id) > 0)
    .map(e => e.id);
}

/** Buy one early weapon from Toko. Returns { ok, paid, reason }. */
export function buyFromToko(state, data, equipmentId) {
  if (state.selectedAnchor !== TOKO_ANCHOR) return { ok: false, paid: 0, reason: 'not-here' };
  if (!tokoWeapons(data).includes(equipmentId)) return { ok: false, paid: 0, reason: 'not-sold-here' };
  const price = buyOf(data, equipmentId);
  if ((state.cash ?? 0) < price) return { ok: false, paid: 0, reason: 'cash' };
  state.cash -= price;
  addEquipment(state, equipmentId, CONDITION.NEW);
  state.logs = Array.isArray(state.logs) ? state.logs : [];
  state.logs.unshift(`Bought a ${equipmentId.replaceAll('-', ' ')} from Toko for €${price}.`);
  state.logs.length = Math.min(24, state.logs.length);
  return { ok: true, paid: price };
}
