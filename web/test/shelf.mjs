// Nobody loses a game (shelf.js, v4.115): whatever you press, a campaign you
// had begun is either still there or was named before it went.
//   node web/test/shelf.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAVE_KEY } from '../js/v3/state.js?v=29';
import { KEPT_KEY, ASIDE_KEY, PLAY_KEY, wouldLose, makeRoom, setAside, onShelf, bringBack, started, dayOf } from '../js/v3/shelf.js?v=10';

const { schedule } = JSON.parse(readFileSync(new URL('../../content/era1-slice-v1.json', import.meta.url), 'utf8'));
const shop = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; };
const at = (scheduleIndex, more = {}) => ({ scheduleIndex, logs: ['Day 1.'], ...more }), save = (s, v, key = SAVE_KEY) => s.setItem(key, JSON.stringify(v)), load = (s, key = SAVE_KEY) => JSON.parse(s.getItem(key));
/** What BEGIN does: ask if it must, make room, save the new one. */
const begin = s => { const { loses } = wouldLose(s); makeRoom(s); save(s, at(0)); return loses; };

{ const s = shop(); assert.equal(begin(s), null); assert.equal(onShelf(s), null, 'the first campaign has nothing to keep');
  assert.equal(begin(s), null); assert.equal(onShelf(s), null, 'and one nobody played is not kept');
  save(s, at(0, { logs: ['Day 1.', 'Went to Hakaniemi.'] })); assert.ok(started(load(s))); begin(s); assert.equal(onShelf(s).logs.length, 2, 'one step in it is enough'); }

{ const s = shop(); save(s, at(17, { cash: 900 })); assert.equal(begin(s), null, 'nothing is lost, so nothing is asked');
  assert.equal(onShelf(s).cash, 900); assert.equal(dayOf(onShelf(s), schedule), 'Day 9 · Night');
  save(s, at(4)); bringBack(s); assert.equal(load(s).cash, 900, 'day 9 is back'); assert.equal(onShelf(s).scheduleIndex, 4, 'and day 3 took its place on the shelf');
  bringBack(s); assert.equal(load(s).scheduleIndex, 4, 'as often as you like');
  // A third one: the shorter would go, and it is named.
  save(s, at(6)); const { keeps, loses } = wouldLose(s); assert.deepEqual([keeps.scheduleIndex, loses.scheduleIndex], [17, 6]); begin(s); assert.equal(onShelf(s).scheduleIndex, 17); }

{ const s = shop(); save(s, at(19, { endingId: 'ending-a' })); begin(s); assert.equal(dayOf(onShelf(s), schedule), 'Finished'); save(s, at(2)); assert.equal(begin(s).endingId, 'ending-a', 'an unfinished campaign is the one worth keeping'); assert.equal(onShelf(s).scheduleIndex, 2); }

{ // Playtest links, with a campaign already on the shelf.
  const s = shop(); save(s, at(17), KEPT_KEY); save(s, at(8, { cash: 5 }));
  assert.ok(setAside(s)); save(s, at(12, { cash: 1 })); assert.ok(!setAside(s), 'a second playtest does not set the first aside'); save(s, at(13, { cash: 2 }));
  assert.equal(onShelf(s).cash, 5, 'yours first'); bringBack(s); assert.equal(load(s).cash, 5); assert.equal(s.getItem(PLAY_KEY), null); assert.equal(s.getItem(ASIDE_KEY), null);
  assert.equal(onShelf(s).scheduleIndex, 17, 'and the one on the shelf never moved');
  // BEGIN out of a playtest: the one it had set aside goes on the shelf, not the playtest's own.
  setAside(s); save(s, at(12, { cash: 1 })); s.removeItem(KEPT_KEY); assert.equal(begin(s), null); assert.equal(onShelf(s).cash, 5); assert.equal(s.getItem(ASIDE_KEY), null); }

{ const s = shop(); s.setItem(SAVE_KEY, '{broken'); s.setItem(KEPT_KEY, 'null'); assert.equal(onShelf(s), null); assert.equal(begin(s), null, 'a broken save stops nobody'); }
console.log('PASS: a campaign you had begun is kept, brought back, or named before it goes');
