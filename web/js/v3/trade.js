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
//   · Something is going on where you walk in: a flood of cheap goods, a place
//     that has run dry, somebody who wants a lot at once, a tip about another
//     place (`street.js`, after Drug Wars). Some of what is cheap is not what it
//     is said to be, and then the buyer finds out.
//
// Goods are packs with street names and a tier, nothing else (DESIGN_LOCKS
// §9.1). The euro figures are a game's, not anybody's prices.
//
// Pure: no DOM, no clock. The browser and bare node share this file.
import { offer, rand01, GOODS } from '../../../market/model.mjs?v=2';
import { drawStreet, drawTip, tell } from './street.js?v=1';
import { takePacks, givePacks, costOf, sayInBook, routeThisBlock } from './state.js?v=30';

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
/** What kind of ten days this is (v4.158): one rule for the whole run, felt in the prices, on the way and in a
 *  fight. null for a campaign whose dice were never thrown. A chapter played again is another kind of week. */
export function weekOf(state, data) {
  const pool = (data.marketNews?.weeks ?? []).filter(w => w.id !== state.weekBefore);
  return state.dice && pool.length ? pool[Math.floor(rand01(`${cityOf(state)}|${state.chapter ?? 1}|week`, 0) * pool.length)] : null;
}
/** What moves a price today. */
export function newsNow(state, data) {
  const { day } = clockOf(state, data.content);
  return newsOfChapter(state, data).filter(e => e.from <= day && day <= e.to);
}

// ── the price ──────────────────────────────────────────────────────────────
/** What a pack costs you here and what it brings you here, in this half-day,
 *  and the one thing that moves it most. `usual` leaves out what is going on
 *  there right now, for somebody who has not been told. */
export function priceAt(state, data, anchorId, good, { usual = false } = {}) {
  const anchor = data.anchors.get(anchorId);
  if (!anchor) return null;
  const { day, block } = clockOf(state, data.content), street = usual ? null : streetAt(state, data, anchorId), moved = street?.good === good && ['flood', 'dry'].includes(street.kind) ? street : null;
  const o = offer(anchor, good, { day: weekday(day), block }, {
    seed: cityOf(state), rapport: standingAt(state, data, anchorId),
    shocks: newsNow(state, data).map(e => ({ id: e.id, good: e.good, node: e.place, factor: e.factor, from: weekday(e.from), to: weekday(e.to), text: e.why })).concat((weekOf(state, data)?.prices ?? []).filter(([places]) => !places || places.includes(anchorId)).map(([, factor]) => ({ id: 'week', factor, from: -99, to: 999, text: weekOf(state, data).why })), moved ? { id: `street-${moved.kind}`, good, node: anchorId, factor: moved.factor, from: weekday(day), to: weekday(day), text: moved.kind === 'flood' ? 'somebody is flooding this place' : 'nobody else has any' } : []),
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
  return state.cash < priceAt(state, data, here, good).asks ? 'Not enough money.' : '';
}
export function sellBlocker(state, data, good) {
  const here = state.selectedAnchor;
  if (!isMarket(data.anchors.get(here))) return 'Nobody buys here.';
  return held(state, good) ? '' : `You have no ${GOODS[good]?.label ?? good}.`;
}
/** One pack, from this place to him. */
export function buyPack(state, data, good) {
  const why = buyBlocker(state, data, good), here = state.selectedAnchor;
  if (why) return { ok: false, message: why };
  const { asks } = priceAt(state, data, here, good), street = streetAt(state, data, here), flood = street?.kind === 'flood' && street.good === good;
  state.cash -= asks;
  takePacks(state, good, 1, asks);
  // Out of his bag it does not make the place dearer, and it may not be right.
  if (flood) { use(state, street, 1); if (street.bad) spoil(state, good, 1, street.asked); } else tread(state, here, good, -1);
  if (!state.flags.includes('first-purchase-made')) state.flags.push('first-purchase-made');
  sayInBook(state, `Bought one ${GOODS[good].label} for €${asks}.`);
  return { ok: true, eur: asks, message: `One ${GOODS[good].label} for €${asks}.` };
}
/** One pack, from him to this place. `made` is what is left when what it cost is taken off. */
export function sellPack(state, data, good) {
  const why = sellBlocker(state, data, good), here = state.selectedAnchor;
  if (why) return { ok: false, message: why };
  const { pays } = priceAt(state, data, here, good), made = Math.round(pays - costOf(state, good));
  if (foundOut(state, good, 1, here)) return refused(state, good, 1);
  state.cash += pays;
  givePacks(state, good, 1, pays);
  tread(state, here, good, 1);
  sayInBook(state, `Sold one ${GOODS[good].label} for €${pays}${made >= 0 ? `, €${made} of it yours` : `, €${-made} less than it cost`}.`);
  return { ok: true, eur: pays, made, message: `€${pays}. ${made >= 0 ? `€${made} of it is yours.` : `It cost you €${-made} more than that.`}` };
}

// ── what is going on ───────────────────────────────────────────────────────
// Kept in the save only when he does something about it: `used` (packs taken
// out of it), `asked` (what he found out), `heard` (what he was told).
const streetBook = state => { state.market ??= {}; return state.market.street ??= { used: {}, asked: [], heard: [] }; };
const use = (state, event, n) => { const book = streetBook(state); book.used[event.key] = (book.used[event.key] ?? 0) + n; };
const seedOf = state => `${cityOf(state)}|${state.chapter ?? 1}|street`;
/** What is going on at a place in this half-day (or another one), or null. A
 *  campaign without dice is the rehearsal every test was written on: nothing. */
export function streetAt(state, data, anchorId, at = state.scheduleIndex) {
  if (!state.dice || !data.street || !isMarket(data.anchors.get(anchorId))) return null;
  const event = drawStreet(data.street, seedOf(state), at, anchorId, goodsOf(state)); if (!event) return null;
  const book = state.market?.street, used = book?.used?.[event.key] ?? 0, left = event.n - used;
  if (event.kind === 'carry') return used || anchorId === 'piritori' || !nextCarry(state) ? null : event;
  if (event.kind === 'bulk' || event.kind === 'find' ? used : event.kind === 'flood' && left <= 0) return null;
  return { ...event, left, asked: Boolean(book?.asked?.includes(event.key)) };
}
/** Its line, with today's prices in it. */
export function streetSays(state, data, event) {
  const good = event.good && GOODS[event.good].label, p = event.good && priceAt(state, data, event.place, event.good), carry = nextCarry(state);
  return tell(event.text, { good, Good: event.good && nameOfGood(event.good), n: event.left || event.n, asks: p && `€${p.asks}`, pays: p && `€${event.kind === 'bulk' ? bulkPays(state, data, event) : p.pays}`,
    title: carry?.title, eur: carry && `€${Math.round(carry.eur * event.factor)}` });
}
const bulkPays = (state, data, event) => Math.round(priceAt(state, data, event.place, event.good, { usual: true }).pays * event.factor);
/** He walks in, or the clock turns where he stands: what he is told there. */
export function hear(state, data, anchorId = state.selectedAnchor) {
  if (!state.dice || !data.street || !isMarket(data.anchors.get(anchorId))) return null;
  const book = streetBook(state), had = book.heard.find(t => t.heardAt === state.scheduleIndex && t.from === anchorId); if (had) return had;
  book.heard = book.heard.filter(t => t.at >= state.scheduleIndex);
  const places = [...data.anchors.values()].filter(isMarket).map(a => a.id), tip = drawTip(data.street, seedOf(state), state.scheduleIndex, anchorId, goodsOf(state), places, standingAt(state, data, anchorId) >= 1);
  if (!tip || tip.at >= data.content.schedule.length || book.heard.some(t => t.place === tip.place && t.at === tip.at)) return null;
  book.heard.push(tip); return tip;
}
/** What he has been told that is still to come, or is now. */
export const heardNow = state => (state.market?.street?.heard ?? []).filter(t => t.at >= state.scheduleIndex);
export function tipSays(state, data, tip, nameOf = id => data.anchors.get(id)?.label ?? id) {
  const night = data.content.schedule[state.scheduleIndex]?.block === 'night', when = tip.at === state.scheduleIndex ? (night ? 'tonight' : 'today') : night ? 'tomorrow' : 'tonight';
  return tell(tip.text, { place: nameOf(tip.place), good: GOODS[tip.good].label, when });
}
/** Ask around before you put money in it: somebody gets a coffee and a bun out of it, and then you know. */
export const ASK_EUR = 5;
export function askAround(state, data) {
  const event = streetAt(state, data, state.selectedAnchor);
  if (!event || !['flood', 'find'].includes(event.kind) || event.asked) return { ok: false, message: 'There is nothing to ask about.' };
  if (state.cash < ASK_EUR) return { ok: false, message: 'Not enough money.' };
  state.cash -= ASK_EUR; streetBook(state).asked.push(event.key);
  return { ok: true, bad: event.bad, message: event.bad ? `It is not ${GOODS[event.good].label}. Leave it.` : `It is what he says it is.` };
}
/** The bag nobody is looking at. */
export function takeFind(state, data) {
  const event = streetAt(state, data, state.selectedAnchor), n = event?.kind === 'find' ? Math.min(event.n, room(state)) : 0;
  if (event?.kind !== 'find') return { ok: false, message: 'There is nothing here.' };
  if (!n) return { ok: false, message: 'No room for more.' };
  takePacks(state, event.good, n, 0); use(state, event, event.n); if (event.bad) spoil(state, event.good, n, event.asked);
  sayInBook(state, `Found ${n} ${GOODS[event.good].label}.`);
  return { ok: true, n, message: `${n} ${GOODS[event.good].label}, for nothing.` };
}
/** All of it at once, to somebody who wants that many and no fewer. */
export function bulkOffer(state, data) {
  const event = streetAt(state, data, state.selectedAnchor);
  return event?.kind === 'bulk' ? { ...event, pays: bulkPays(state, data, event), eur: bulkPays(state, data, event) * event.n, short: Math.max(0, event.n - held(state, event.good)) } : null;
}
export function sellBulk(state, data) {
  const o = bulkOffer(state, data), here = state.selectedAnchor;
  if (!o) return { ok: false, message: 'Nobody is asking for that.' };
  if (o.short) return { ok: false, message: `You are ${o.short} short.` };
  use(state, o, o.n);
  if (foundOut(state, o.good, o.n, here)) return refused(state, o.good, badOf(state, o.good));
  const made = Math.round(o.eur - costOf(state, o.good) * o.n);
  state.cash += o.eur; givePacks(state, o.good, o.n, o.eur);
  sayInBook(state, `Sold ${o.n} ${GOODS[o.good].label} at once for €${o.eur}.`);
  return { ok: true, eur: o.eur, made, message: `€${o.eur}. ${made >= 0 ? `€${made} of it is yours.` : `They cost you €${-made} more than that.`}` };
}

// ── what is not what it was said to be ─────────────────────────────────────
/** How many of the packs he carries are bad, and whether he knows it. */
export const badOf = (state, good) => Math.min(held(state, good), state.market?.bad?.[good]?.n ?? 0);
export const knowsBad = (state, good) => badOf(state, good) > 0 && Boolean(state.market.bad[good].known);
function spoil(state, good, n, known) {
  state.market ??= {}; const bad = state.market.bad ??= {}, had = badOf(state, good) - n;
  bad[good] = { n: Math.max(0, had) + n, known: Boolean(known) || (had > 0 && Boolean(bad[good]?.known)) };
}
/** Whether a bad one is among the `n` he hands over, and the buyer sees it: six
 *  times in ten. When he knows which they are, the good ones go first. */
const SEEN = .6;
function foundOut(state, good, n, where) {
  const bad = badOf(state, good), all = held(state, good); if (!bad) return false;
  state.market.dealt = (state.market.dealt ?? 0) + 1;
  const roll = what => rand01(seedOf(state), state.scheduleIndex, state.market.dealt, what);
  const among = knowsBad(state, good) ? n > all - bad : roll('which') < 1 - (1 - bad / all) ** n;
  if (!among) return false;
  if (roll('seen') < SEEN) return true;
  // He paid. By tomorrow he knows, and so does everybody he knows.
  state.market.bad[good].n = bad - 1; tread(state, where, good, 2);
  return false;
}
/** He saw it. They are thrown away, nothing is paid, and now Aatami knows about the rest. */
function refused(state, good, n) {
  const gone = Math.max(1, Math.min(n, badOf(state, good)));
  const left = badOf(state, good) - gone; givePacks(state, good, gone); state.market.bad[good] = { n: Math.max(0, left), known: true };
  sayInBook(state, `It was not ${GOODS[good].label}. He did not pay.`);
  return { ok: true, eur: 0, made: 0, bad: true, trouble: true, message: `It is not ${GOODS[good].label}. He does not pay.` };
}
/** Into the canal with them. */
export function throwAway(state, good) {
  const n = knowsBad(state, good) ? badOf(state, good) : 0; if (!n) return { ok: false, message: 'There is nothing wrong with them.' };
  givePacks(state, good, n); delete state.market.bad[good];
  sayInBook(state, `Threw away ${n} ${GOODS[good].label}.`);
  return { ok: true, n, message: `${n} thrown away.` };
}
/** He said he did not know, and went. The place talks about it. */
export function talkedAbout(state, anchorId) {
  for (const good of goodsOf(state)) tread(state, anchorId, good, 3);
  state.pressure[anchorId] = Math.min(3, (state.pressure[anchorId] ?? 0) + 1);
}

// ── room for more ──────────────────────────────────────────────────────────
/** What the street seller has to carry things in. Each is bought once, in order. */
export const CARRY = [
  { id: 'deep-pockets', eur: 40, more: 2, title: 'A coat with deep pockets' },
  { id: 'gym-bag', eur: 110, more: 4, title: 'A gym bag' },
];
export const nextCarry = state => CARRY.find(item => !(state.market?.carry ?? []).includes(item.id)) ?? null;
export function buyCarry(state, data = null) {
  const next = nextCarry(state), street = data && streetAt(state, data, state.selectedAnchor), second = street?.kind === 'carry' ? street : null;
  if (!next || state.selectedAnchor !== 'piritori' && !second) return { ok: false, message: 'He has nothing like that.' };
  const item = { ...next, eur: second ? Math.round(next.eur * second.factor) : next.eur };
  if (state.cash < item.eur) return { ok: false, message: 'Not enough money.' };
  state.cash -= item.eur; state.capacity += item.more; if (second) use(state, second, 1);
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
  route.hidden += 1;
  // At the far end there is nobody to shout at.
  if (foundOut(state, good, 1, end)) return { ...refused(state, good, 1), trouble: false };
  state.cash += pays;
  givePacks(state, good, 1, pays);
  tread(state, end, good, 1);
  if (route.ordinary < 2) state.pressure[end] = Math.min(3, (state.pressure[end] ?? 0) + 1);
  sayInBook(state, `Sent one ${GOODS[good].label} down the route for €${pays}.`);
  return { ok: true, eur: pays, message: `€${pays} from the far end.` };
}
