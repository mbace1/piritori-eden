// THE TRADE. Buy where it is cheap, carry it across the city, sell where it is
// dear, and do not be caught with it when the week turns.
//
// Owner, 25 December 2026: "Now, what about the Dope Warz aspect? Have you
// looked at the mini-game of buying and selling drugs in different locations
// that will boost the gearing up and earning cash aspect of each chapter."
//
// `market/model.mjs` has known since August what a pack is worth in every place
// (MARKET.md). Until v4.117 the game only showed it. Now it is the price: every
// open place sells to you and buys from you, at its own price, today's price.
// So these are the rules, and each was ruled before it was built:
//
//   · "check local prices here at each location" and both prices are shown
//     (MARKET.md §12.4). The quote is the quote: no haggling (§12.3).
//   · What you do moves it. Sell into a place and it pays less for days (§7).
//   · A buyer you have met is a CONTACT: they ring you, so you always know what
//     that place pays, and half the gap between the two prices is yours (§7e).
//   · Something happens in the city and a price jumps, and somebody says so
//     before you travel (§4, `content/market-news-v1.json`).
//   · You carry only so many. More room is the first thing money buys.
//
// Goods are packs with street names and a tier, nothing else (DESIGN_LOCKS
// §9.1). The euro figures are a game's, not anybody's prices.
//
// Pure: no DOM, no clock. The browser and bare node share this file.
import { offer, rand01, GOODS } from '../../../market/model.mjs?v=2';
import { chargeTrade, tradeBlocker, takePacks, givePacks, costOf, sayInBook, routeThisBlock } from './state.js?v=19';

/** What the street deals in, chapter by chapter, cheapest first. */
const BY_CHAPTER = [['pilvi', 'piri', 'koka'], ['pilvi', 'subu', 'piri', 'koka'], ['pilvi', 'hasis', 'subu', 'piri', 'koka'], ['pilvi', 'hasis', 'subu', 'piri', 'koka', 'hepo']];
export const goodsOf = state => BY_CHAPTER[Math.min(BY_CHAPTER.length, Math.max(1, state.chapter ?? 1)) - 1];
export const nameOfGood = good => { const name = GOODS[good]?.label ?? good; return name[0].toUpperCase() + name.slice(1); };

export const held = (state, good) => state.stock?.[good] ?? 0;
export const carried = state => Object.values(state.stock ?? {}).reduce((sum, n) => sum + n, 0);
export const room = state => Math.max(0, state.capacity - carried(state));

/** The half-day the price is for. Day 1 is a Monday: the Thursday load of the
 *  story is on day 4, and the model's week starts at 0. */
const weekday = day => day - 1;
/** The half-day it is now. */
export function clockOf(state, content) {
  const slot = content.schedule[Math.min(state.scheduleIndex, content.schedule.length - 1)];
  return { day: slot?.day ?? 1, block: slot?.block ?? 'day' };
}
/** One campaign is one city: a new game has other prices and other news. */
export const cityOf = state => (state.dice ? `${state.contentId}|${state.dice}` : state.contentId ?? 'piritori');

// ── who you know ───────────────────────────────────────────────────────────
/** Somebody at this place deals with you by name: a buyer you have met or been
 *  told of, or the seller on the square, whom everybody knows. */
export const contactAt = (state, data, anchorId) =>
  data.content.market_offers.find(o => o.anchor_id === anchorId && state.revealedOffers.includes(o.id)) ?? null;
/** How much of the gap between the two prices is yours: 0 a stranger, 1 half of it. */
export function standingAt(state, data, anchorId) {
  if (contactAt(state, data, anchorId)) return 1;
  const near = { vaasankatu: state.relationships?.toko, makelansilta: state.relationships?.jaska }[anchorId] ?? 0;
  return Math.min(1, Math.max(0, near) / 3);
}

// ── what you have done to a place ──────────────────────────────────────────
// More than nought: you have been selling. Less: you have been buying it out.
// It forgets a third of it a day.
const FORGET = Math.sqrt(2 / 3); // per half-day
export function footprint(state, anchorId, good) {
  const mark = state.market?.trod?.[`${anchorId}|${good}`];
  return mark ? mark.n * FORGET ** Math.max(0, state.scheduleIndex - mark.at) : 0;
}
function tread(state, anchorId, good, n) {
  state.market ??= {}; state.market.trod ??= {};
  state.market.trod[`${anchorId}|${good}`] = { n: Math.round((footprint(state, anchorId, good) + n) * 1000) / 1000, at: state.scheduleIndex };
}

// ── what has happened in the city ──────────────────────────────────────────
/** The things that will move a price this chapter, each on its own days: one
 *  opens on every start day the content names, drawn from this city's dice. */
export function newsOfChapter(state, data) {
  const pool = data.marketNews, goods = goodsOf(state); if (!pool) return [];
  const seed = `${cityOf(state)}|${state.chapter ?? 1}|news`, left = pool.events.filter(e => !e.good || goods.includes(e.good));
  return pool.starts.map(day => {
    if (!left.length) return null;
    const [event] = left.splice(Math.floor(rand01(seed, day) * left.length), 1);
    return { ...event, from: day, to: day + event.days - 1 };
  }).filter(Boolean);
}
/** What moves a price today. */
export function newsNow(state, data) {
  const { day } = clockOf(state, data.content);
  return newsOfChapter(state, data).filter(e => e.from <= day && day <= e.to);
}

// ── the price ──────────────────────────────────────────────────────────────
/** What a pack costs you here and what it brings you here, in this half-day,
 *  and the one thing that moves it most. */
export function priceAt(state, data, anchorId, good) {
  const anchor = data.anchors.get(anchorId);
  if (!anchor) return null;
  const { day, block } = clockOf(state, data.content);
  const o = offer(anchor, good, { day: weekday(day), block }, {
    seed: cityOf(state), rapport: standingAt(state, data, anchorId),
    shocks: newsNow(state, data).map(e => ({ id: e.id, good: e.good, node: e.place, factor: e.factor, from: weekday(e.from), to: weekday(e.to), text: e.why })),
    saturation: { units: footprint(state, anchorId, good) },
  });
  const pays = Math.max(1, Math.round(o.sell));
  return { asks: Math.max(pays + 1, Math.round(o.buy)), pays, cause: o.cause, why: o.causeText };
}
/** Where there is somebody to trade with: the places that are open. */
export const isMarket = anchor => anchor?.sliceState === 'active';

/** Why a pack cannot be bought or sold where he stands, or ''. */
export function buyBlocker(state, data, good) {
  const here = state.selectedAnchor;
  if (!isMarket(data.anchors.get(here)) || !goodsOf(state).includes(good)) return 'Nobody sells that here.';
  if (!room(state)) return 'No room for more.';
  if (state.cash < priceAt(state, data, here, good).asks) return 'Not enough money.';
  return tradeBlocker(state, here);
}
export function sellBlocker(state, data, good) {
  const here = state.selectedAnchor;
  if (!isMarket(data.anchors.get(here))) return 'Nobody buys here.';
  if (!held(state, good)) return `You have no ${GOODS[good]?.label ?? good}.`;
  return tradeBlocker(state, here);
}
/** One pack, from this place to him. */
export function buyPack(state, data, good) {
  const why = buyBlocker(state, data, good), here = state.selectedAnchor;
  if (why) return { ok: false, message: why };
  const { asks } = priceAt(state, data, here, good);
  chargeTrade(state, here);
  state.cash -= asks;
  takePacks(state, good, 1, asks);
  tread(state, here, good, -1);
  if (!state.flags.includes('first-purchase-made')) state.flags.push('first-purchase-made');
  sayInBook(state, `Bought one ${GOODS[good].label} for €${asks}.`);
  return { ok: true, eur: asks, message: `One ${GOODS[good].label} for €${asks}.` };
}
/** One pack, from him to this place. `made` is what is left when what it cost is taken off. */
export function sellPack(state, data, good) {
  const why = sellBlocker(state, data, good), here = state.selectedAnchor;
  if (why) return { ok: false, message: why };
  const { pays } = priceAt(state, data, here, good), made = Math.round(pays - costOf(state, good));
  chargeTrade(state, here);
  state.cash += pays;
  givePacks(state, good, 1, pays);
  tread(state, here, good, 1);
  sayInBook(state, `Sold one ${GOODS[good].label} for €${pays}${made >= 0 ? `, €${made} of it yours` : `, €${-made} less than it cost`}.`);
  return { ok: true, eur: pays, made, message: `€${pays}. ${made >= 0 ? `€${made} of it is yours.` : `It cost you €${-made} more than that.`}` };
}

// ── room for more ──────────────────────────────────────────────────────────
/** What the street seller has to carry things in. Each is bought once, in order. */
export const CARRY = [
  { id: 'deep-pockets', eur: 40, more: 2, title: 'A coat with deep pockets' },
  { id: 'gym-bag', eur: 110, more: 4, title: 'A gym bag' },
];
export const nextCarry = state => CARRY.find(item => !(state.market?.carry ?? []).includes(item.id)) ?? null;
export function buyCarry(state) {
  const item = nextCarry(state);
  if (!item || state.selectedAnchor !== 'piritori') return { ok: false, message: 'He has nothing like that.' };
  if (state.cash < item.eur) return { ok: false, message: 'Not enough money.' };
  const late = tradeBlocker(state, state.selectedAnchor); if (late) return { ok: false, message: late };
  chargeTrade(state, state.selectedAnchor);
  state.cash -= item.eur; state.capacity += item.more;
  state.market ??= {}; (state.market.carry ??= []).push(item.id);
  sayInBook(state, `Bought ${item.title.toLowerCase()} for €${item.eur}.`);
  return { ok: true, eur: item.eur, message: `Room for ${state.capacity} packs.` };
}

// ── down a route ───────────────────────────────────────────────────────────
/** One pack among the ordinary journeys of a pinned route, to somebody you know
 *  at the far end, at that place's price. It is not Aatami's time. */
export function sendPack(state, data, good) {
  const route = routeThisBlock(state), end = route?.path.at(-1);
  if (!route) return { ok: false, message: 'Pin a route first.' };
  if (!held(state, good)) return { ok: false, message: `You have no ${GOODS[good]?.label ?? good}.` };
  if (route.ordinary + route.hidden >= route.capacity) return { ok: false, message: 'The route is full until the next half of the day.' };
  if (!contactAt(state, data, end)) return { ok: false, message: 'You know nobody at the far end.' };
  const { pays } = priceAt(state, data, end, good);
  state.cash += pays;
  givePacks(state, good, 1, pays);
  tread(state, end, good, 1);
  route.hidden += 1;
  if (route.ordinary < 2) state.pressure[end] = Math.min(3, (state.pressure[end] ?? 0) + 1);
  sayInBook(state, `Sent one ${GOODS[good].label} down the route for €${pays}.`);
  return { ok: true, eur: pays, message: `€${pays} from the far end.` };
}
