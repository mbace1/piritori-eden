// Who is at a place now, and what you can do with them. Every rule is the
// shipped game's (state.js, toko.js, visits.js); this file only sorts them by
// person, because a place is what you can do there (PRODUCER_DESIGN §4).
// Pure: no DOM. The page and the test share it.
import { availableVisits, chooseVisit, openVisit, leaveVisit } from '../js/v3/visits.js?v=13';
import { TOKO_ANCHOR, BOWL_EUR, bowlBlocker, buyBowl, buyFromToko, tokoSaid, tokoWeapons } from '../js/v3/toko.js?v=13';
import { addFootprint, markSeen } from '../js/v3/board.js?v=4';
import {
  actionsLeft, advanceSchedule, buyEquipment, buyOf, canFenceHere, canShopHere, choiceStatus, chooseEncounter, conditionWord,
  currentSchedule, hireFromPool, hiringPoolFor, isPurchasable, offerPrice, resaleAt, sellLoot, tradeBlocker, transactOffer,
} from '../js/v3/state.js?v=17';

/** The preview stops before day 5: the first meeting that can turn into a fight. */
export const LAST_SLOT = 7;
const money = n => `€${Math.round(n)}`;
const words = id => String(id).replaceAll('-', ' ').replaceAll('_', ' ').replace(/^\w/, c => c.toUpperCase());

// Names and jobs as the slice writes them. Crew slots have no authored name
// (crew names are generated, never written), so they go by their work.
const PEOPLE = {
  'seller-esa': { name: 'Esa', role: 'Street seller' },
  'buyer-leena': { name: 'Leena', role: 'Buyer', outline: 'coat' },
  jaska: { name: 'Jaska', role: 'Your brother', rig: 'jaska' },
  'crew-slot-runner': { name: 'The runner', role: 'Wants work', cast: 'runner' },
  'teller-anne': { name: 'Anne', role: 'Bank teller', outline: 'coat' },
  toko: { name: 'Toko Slomo', role: 'Tokon Ramen', rig: 'toko' },
  'crew-slot-watcher': { name: 'The watcher', role: 'Wants work', cast: 'watcher' },
  'crew-slot-muscle': { name: 'The muscle', role: 'Wants work', cast: 'muscle' },
  'sean-mccormick': { name: 'Sean McCormick', role: 'The yard is his' },
};
// The buyer a place's offer belongs to, where the slice names one.
const TRADER = { piritori: 'seller-esa', siltasaari: 'buyer-leena' };

/** "SÖRNÄINEN HARBOUR" → "Sörnäinen harbour"; the second name goes. */
export const placeName = (data, id) => data.anchors.get(id).label.split(' / ')[0].toLowerCase().replace(/^./u, c => c.toUpperCase());
export const storyHere = (state, data) => {
  const slot = currentSchedule(state, data.content), encounter = data.encounters.get(slot?.encounter_id);
  return encounter && slot.anchor_id === state.selectedAnchor && !state.choices[encounter.id] ? encounter : null;
};
const speakerOf = encounter => encounter.participants.find(id => id !== 'aatami' && PEOPLE[id]);
const offersAt = (state, data, anchorId) => data.content.market_offers.filter(o => o.anchor_id === anchorId && state.revealedOffers.includes(o.id));

/** Everybody you can talk to where Aatami stands: [{ id, name, role, rig|cast, story, short }]. */
export function peopleAt(state, data) {
  const here = state.selectedAnchor, out = new Map();
  const add = (id, extra) => out.set(id, { ...out.get(id), ...PEOPLE[id], id, ...extra });
  const encounter = storyHere(state, data);
  if (encounter) add(speakerOf(encounter), { story: encounter.id, short: 'Wants to talk' });
  for (const offer of offersAt(state, data, here)) {
    const id = TRADER[here] ?? `buyer-${here}`;
    if (out.has(id)) continue; // the story comes first; the trade is open again after it
    add(id, { name: PEOPLE[id]?.name ?? 'A buyer', role: PEOPLE[id]?.role ?? 'Buyer', offer: offer.id, short: `${offer.side === 'buy' ? 'Sells' : 'Buys'} at ${money(offerPrice(offer))}` });
  }
  if (here === TOKO_ANCHOR && !out.has('toko')) add('toko', { counter: true, short: 'Ramen and rumours' });
  for (const visit of availableVisits(state, data)) {
    const id = visit.participants.find(p => p !== 'aatami' && PEOPLE[p]);
    if (id && !out.get(id)?.story) add(id, { visit: visit.id, short: 'Has a minute' });
  }
  // New faces come to the square (GDD §10.2: "cheap recruits"); two at a time.
  if (canShopHere(state)) for (const c of hiringPoolFor(state, data).slice(0, 2)) out.set(c.id, { id: c.id, name: c.name.split(' ')[0], role: words(c.role), cast: c.role, hire: c, short: `${words(c.role)} · ${money(c.wage_eur)} a night` });
  return [...out.values()];
}

// What a choice costs and gives, from its own effects. Flags stay hidden.
const signed = (n, unit = '') => `${n > 0 ? '+' : '−'}${unit}${Math.abs(n)}`;
// A crew slot's own name is generated, so its bond is only called trust.
const FAMILY = { piritori_independents: 'Piritori', mccormick_family: 'McCormicks', jade_lantern_network: 'Jade Lantern', mira: 'Their trust', 'karhupuisto-contact': 'Their trust' };
export function stakesOf(choice) {
  const out = []; let price = '';
  for (const effect of choice.effects ?? []) {
    const [kind, a, b] = String(effect).split(':'), n = Number(b ?? a);
    if (kind === 'cash') price = signed(n, '€');
    else if (kind === 'markka') out.push(`${signed(n)} old mk`);
    else if (kind === 'convert-markka') out.push('Old markka to euros');
    else if (kind === 'stock') out.push(`${signed(n)} pack`);
    else if (kind === 'intel') out.push(`${signed(n)} intel`);
    else if (kind === 'equipment') out.push(words(a.replace(/^\+/, '')));
    else if (kind === 'recruit') out.push('Joins you');
    else if (kind === 'recruit-temporary') out.push('Joins for one job');
    else if (kind === 'relationship' && n) out.push(`${FAMILY[a] ?? words(a)} ${signed(n)}`);
    else if (kind === 'obligation' && n > 0) out.push('You owe a favour');
    else if (kind === 'pressure' && n) out.push(`Heat ${signed(n)}`);
  }
  return { price, note: out.slice(0, 3).join(' · ') };
}
/** An authored label without the price it repeats: "Buy one pack — €45". */
export const plainLabel = label => label.replace(/ — €\d+( per night)?$/, '');
const WHY = [[/^cash>=(\d+)/, 'Needs €$1'], [/^stock:piri>=/, 'Needs a pack on you'], [/^markka/, 'Needs old markka'], [/^relationship:toko/, 'Needs Toko’s trust'], [/^relationship:jaska/, 'Needs Jaska’s trust'], [/^intel/, 'Needs more intel']];
const whyNot = (choice, state, data) => {
  const failed = (choice.requirements ?? []).filter(r => !choiceStatus({ requirements: [r] }, state, data).ok)[0];
  const hit = failed && WHY.find(([re]) => re.test(failed));
  return hit ? failed.match(hit[0])[0].replace(hit[0], hit[1]) : 'Not yet';
};

const quote = offer => offer.quote.kind === 'exact' ? money(offer.quote.eur) : `${money(offer.quote.min_eur)}–${money(offer.quote.max_eur)}`;
// The wage and the price tag of a thing are on the right; the left is what happens.
const row = (id, label, { price = '', note = '', no = '', icon = '' } = {}) => ({ id, label, price, note: no || note, ok: !no, icon });

/** What this person says, and the rows under it. `tab` is '' | 'buy' | 'sell'. */
export function talk(state, data, person, tab = '') {
  if (person.story) {
    const encounter = data.encounters.get(person.story);
    return { line: encounter.opening, rows: encounter.choices.map(c => {
      const ok = choiceStatus(c, state, data).ok;
      return row(`story:${c.id}`, plainLabel(c.label), { ...stakesOf(c), no: ok ? '' : whyNot(c, state, data) });
    }) };
  }
  const late = tradeBlocker(state, state.selectedAnchor);
  if (tab === 'buy') {
    const ids = person.id === 'toko' ? tokoWeapons(data) : [...data.equipment.values()].filter(e => isPurchasable(data, e.id) && buyOf(data, e.id) > 0 && !(/firearm/.test(e.hold ?? '') && !state.choices['enc-first-firearm'])).map(e => e.id); // the gun has its own meeting on day 5
    const shut = person.id === 'toko' ? '' : late && 'No time left today';
    return { line: '', rows: ids.map(id => { const p = buyOf(data, id); return row(`gear:${id}`, words(id), { price: money(p), icon: data.equipment.get(id).asset_id, no: shut || (state.cash < p ? `Needs ${money(p)}` : '') }); }) };
  }
  if (tab === 'sell') return { line: '', rows: state.equipment.map((item, i) => row(`fence:${item.id}:${i}`, words(item.id), { price: money(resaleAt(state, data, i)), note: words(conditionWord(item.cond)), icon: data.equipment.get(item.id)?.asset_id, no: late && 'No time left today' })) };
  if (person.visit) {
    const visit = data.content.optional_visits.find(v => v.id === person.visit);
    const rows = visit.choices.map(c => row(`visit:${c.id}`, c.label, stakesOf(c)));
    return { line: visit.opening, rows: person.counter ? [...rows, ...counterRows(state, data)] : rows };
  }
  if (person.hire) {
    const c = person.hire;
    return { line: c.traits?.[0]?.text ? `${words(c.traits[0].text)}.` : '', rows: [row(`hire:${c.id}`, `Hire ${person.name}`, { price: money(c.wage_eur), note: `Now, and ${money(c.wage_eur)} every night`, no: state.cash < c.wage_eur ? `Needs ${money(c.wage_eur)}` : '' })] };
  }
  if (person.counter) return { line: tokoLine(state, data), rows: counterRows(state, data) };
  const offer = data.offers.get(person.offer), price = offerPrice(offer), packs = state.stock.piri ?? 0;
  const rows = [offer.side === 'buy'
    ? row(`trade:${offer.id}`, 'Buy one pack', { price: money(price), note: `You carry ${packs} of ${state.capacity}`, no: packs >= state.capacity ? `You carry ${packs} of ${state.capacity}` : state.cash < price ? `Needs ${money(price)}` : late && 'No time left today' })
    : row(`trade:${offer.id}`, 'Sell one pack', { price: money(price), note: `You carry ${packs}${offer.quote.kind === 'exact' ? '' : ` · pays ${quote(offer)}`}`, no: packs < 1 ? 'No pack on you' : late && 'No time left today' })];
  if (canShopHere(state)) rows.push(row('tab:buy', 'Buy gear'));
  if (canFenceHere(state) && state.equipment.length) rows.push(row('tab:sell', 'Sell gear'));
  return { line: '', rows };
}
const counterRows = (state, data) => {
  const no = { 'already-this-block': 'You have eaten', cash: `Needs ${money(BOWL_EUR)}` }[bowlBlocker(state)] ?? '';
  return [row('bowl', 'A bowl and what he heard', { price: money(BOWL_EUR), no }), row('tab:buy', 'Under the counter')];
};
function tokoLine(state, data) {
  const said = tokoSaid(state);
  if (!said.bowl) return '';
  const offer = said.anchorId && data.content.market_offers.find(o => o.side === 'sell' && o.anchor_id === said.anchorId);
  return offer ? `“${placeName(data, said.anchorId)}. Somebody there is paying ${quote(offer)} for a pack. That is all I heard.”` : '“Nothing new tonight. Eat.”';
}

/** Do one row. Returns { ok, said, choice }: `choice` when the story moved. */
export function act(state, data, person, rowId) {
  const [kind, a, b] = rowId.split(':');
  if (kind === 'story') {
    const encounter = data.encounters.get(person.story), choice = encounter.choices.find(c => c.id === a);
    const done = chooseEncounter(state, encounter, choice, data);
    return done.ok ? { ok: true, choice, said: choice.forecast ?? '' } : { ok: false, said: '' };
  }
  if (kind === 'visit') {
    if (!openVisit(state, data, person.visit)) return { ok: false, said: '' };
    const choice = data.content.optional_visits.find(v => v.id === person.visit).choices.find(c => c.id === a), done = chooseVisit(state, data, a);
    leaveVisit(state);
    return { ok: Boolean(done.ok), choice, visit: true, said: choice.forecast ?? '' };
  }
  if (kind === 'trade') {
    const offer = data.offers.get(a); if (offer.anchor_id !== state.selectedAnchor) return { ok: false, said: '' };
    const done = transactOffer(state, offer); if (done.ok) { addFootprint(state, offer.anchor_id, offer.side === 'sell' ? 1 : -1); markSeen(state, offer.anchor_id); }
    return { ok: done.ok, said: done.ok ? (offer.side === 'buy' ? 'One pack. Now find who pays more.' : 'Sold.') : done.message };
  }
  if (kind === 'gear') { const done = person.id === 'toko' ? buyFromToko(state, data, a) : buyEquipment(state, data, a); return { ok: done.ok, said: done.ok ? `${words(a)} is yours.` : '' }; }
  if (kind === 'fence') { const paid = sellLoot(state, data, a, Number(b)); return { ok: paid > 0, said: paid ? `${money(paid)} for it.` : '' }; }
  if (kind === 'hire') return hireFromPool(state, data, a) ? { ok: true, said: `${person.name} works for you now.` } : { ok: false, said: '' };
  if (kind === 'bowl') { const done = buyBowl(state, data); return { ok: done.ok, said: '' }; }
  return { ok: false, said: '' };
}

/** The story's block is over: the clock turns, Aatami stays where he is. */
export const turnBlock = (state, data) => { if (state.scheduleIndex >= LAST_SLOT) return false; advanceSchedule(state, data); return true; };

/** What a walk costs, in words: time is the only fare (D002, 30% of a block). */
export function walkCost(state, data) {
  const { block } = currentSchedule(state, data.content), left = actionsLeft(state), when = block === 'night' ? 'night' : 'day';
  return left > 1 ? `About a third of the ${when}` : left ? `The last of the ${when}` : 'Too late to trade when you get there';
}

/** What the map can say about a place before you go: only what you know. */
export function knownAt(state, data, anchorId) {
  const out = [], slot = currentSchedule(state, data.content), encounter = data.encounters.get(slot?.encounter_id);
  if (encounter && slot.anchor_id === anchorId && !state.choices[encounter.id]) out.push({ kind: 'story', tag: 'Meeting', text: `${PEOPLE[speakerOf(encounter)].name} is waiting` });
  for (const o of offersAt(state, data, anchorId)) out.push({ kind: o.side, tag: `${o.side === 'buy' ? 'Buy' : 'Sell'} ${money(offerPrice(o))}`, text: `${PEOPLE[TRADER[anchorId]]?.name ?? 'A buyer'} ${o.side === 'buy' ? 'sells packs at' : 'pays'} ${quote(o)}` });
  if (anchorId === TOKO_ANCHOR) out.push({ kind: 'toko', tag: 'Toko', text: 'Tokon Ramen is open' });
  return out;
}
