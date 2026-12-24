// node web/kallio-portrait/test-places.mjs — days 1–4 through the people at each
// place. Every row on every card is tried on a copy: a row that can be pressed
// must work and move only what the shipped rules move, and one that cannot must
// say why. Nothing here is a second set of rules.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.fetch = async u => ({ ok: true, json: async () => JSON.parse(readFileSync(new URL(u).pathname)) });
const { loadGameData } = await import('../js/v3/content.js?v=2');
const { createState, currentSchedule, actionsLeft, offerPrice } = await import('../js/v3/state.js?v=17');
const { previewJourney, commitJourney } = await import('../js/v3/journey.js?v=1');
const P = await import('./places.js'), { SETS, plateFor, seat } = await import('./sets.js');
const data = await loadGameData(), { places } = JSON.parse(readFileSync(new URL('../../content/places-v1.json', import.meta.url)));
const open = [...data.anchors.values()].filter(a => a.sliceState === 'active').map(a => a.id);
let rows = 0, shut = 0; const seen = new Set();

function tryAll(state) {
  const people = P.peopleAt(state, data), set = SETS[plateFor(places, state.selectedAnchor)];
  assert.equal(new Set(people.map(p => p.id)).size, people.length, 'one person stands once');
  if (people.length) {
    assert(set, `${state.selectedAnchor} has people and no set`);
    const at = seat(set, people).map(s => s.at.join()); assert.equal(new Set(at).size, at.length, `${state.selectedAnchor}: two people on one spot`);
  }
  for (const p of people) {
    seen.add(p.id.replace(/^hire-.*/, 'hire')); assert(p.name && p.role && p.short, `${p.id} has no words`);
    assert(!/undefined|NaN|_/.test(p.name + p.role + p.short), p.name + p.role + p.short);
    for (const tab of ['', 'buy', 'sell']) {
      if (tab && !P.talk(state, data, p).rows.some(r => r.id === `tab:${tab}`)) continue;
      const before = JSON.stringify(state), card = P.talk(state, data, p, tab); assert.equal(JSON.stringify(state), before, 'reading a card changes nothing');
      for (const r of card.rows) {
        rows++; assert(r.label && !/undefined|NaN|_|\bMira\b/.test(r.label + r.note + r.price), JSON.stringify(r));
        if (r.id.startsWith('tab:')) continue;
        const copy = structuredClone(state), done = P.act(copy, data, p, r.id);
        if (!r.ok) { shut++; assert(r.note, `${r.id} is shut without a reason`); assert(!done.ok, `${r.id} is drawn shut but works`); continue; }
        assert(done.ok, `${p.id} ${r.id} is drawn open and is refused: ${done.said}`);
        const price = Number(r.price.replace(/[^\d−-]/g, '').replace('−', '-')), moved = copy.cash - state.cash;
        if (r.price) assert.equal(Math.abs(Math.round(moved)), Math.abs(price), `${r.id} says ${r.price} and moves €${moved}`);
        assert.equal(copy.selectedAnchor, state.selectedAnchor); assert.equal(copy.scheduleIndex, state.scheduleIndex, 'a card does not turn the clock');
      }
    }
  }
  return people;
}

for (let line = 0; line < 3; line++) { // the first, the middle and the last open choice of every meeting
  const state = createState(data.content);
  for (let slot = 0; slot <= P.LAST_SLOT; slot++) {
    const here = currentSchedule(state, data.content); assert.equal(state.scheduleIndex, slot);
    // Everywhere he could go instead: the cards there must hold too.
    for (const id of open) { const copy = structuredClone(state), j = previewJourney(copy, data, id); if (j.ok) { assert(commitJourney(copy, data, j).ok); tryAll(copy); } }
    if (state.selectedAnchor !== here.anchor_id) {
      const known = P.knownAt(state, data, here.anchor_id); assert.equal(known[0].kind, 'story', 'the map shows where the meeting is');
      const left = actionsLeft(state); assert(commitJourney(state, data, previewJourney(state, data, here.anchor_id)).ok); assert.equal(actionsLeft(state), left - 1);
    }
    const people = tryAll(state), who = people.find(p => p.story); assert(who, `nobody to meet at ${here.anchor_id}`);
    assert(people[0] === who, 'the meeting gets the first spot');
    const choices = P.talk(state, data, who).rows.filter(r => r.ok); assert(choices.length, 'a meeting always has a way on');
    assert(P.act(state, data, who, choices[[0, choices.length >> 1, choices.length - 1][line]].id).ok);
    assert(!P.storyHere(state, data)); tryAll(state);
    assert.equal(P.turnBlock(state, data), slot < P.LAST_SLOT);
  }
}
// A bowl tells you a buyer, a place, and what they pay.
const s = createState(data.content); s.selectedAnchor = 'vaasankatu'; const toko = P.peopleAt(s, data).find(p => p.id === 'toko');
assert(P.act(s, data, toko, 'bowl').ok); assert.match(P.talk(s, data, toko).line, /€/);
const news = s.revealedOffers.find(id => id !== 'offer-piritori-buy'), sold = data.offers.get(news); assert(P.knownAt(s, data, sold.anchor_id)[0].tag.includes(Math.round(offerPrice(sold))), 'and the map remembers it');
console.log(`people: ${[...seen].join(', ')}\n${rows} rows tried on copies, ${shut} of them shut with a reason`);
