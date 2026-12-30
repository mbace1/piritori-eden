// The picture under the result (v4.153): every way a fight ends has one, and it
// never says anything the receipt does not.
import assert from 'node:assert/strict';
import { endingOf, standsHow } from '../night3d/endings.js';
import { POSES, sample } from '../fight-module/body-poses.js';
import { readFile } from 'node:fs/promises';
// The names' places need no drawing library, only the file they live in does.
const framing = (await readFile(new URL('../fight-module/framing.js', import.meta.url), 'utf8')).split('\n').filter(l => !/^import /.test(l)).join('\n');
const { placeLabels } = await import('data:text/javascript,' + encodeURIComponent(framing));

const unit = (id, o = {}) => ({ id, alive: true, evacuated: false, ...o }), ids = list => list.map(u => u.id);
const mine = [unit('aatami'), unit('reijo'), unit('tiina')], them = [unit('r1', { alive: false }), unit('r2')];
const last = (end, effects, o = {}) => ({ end, goal: 'fight', success: true, down: ['r1'], changes: Object.entries(effects).map(([id, campaignEffect]) => ({ id, campaignEffect })), ...o });

let e = endingOf(last('win', { aatami: 'unchanged', reijo: 'damage', tiina: 'carried' }), mine, them);
assert.deepEqual([ids(e.crew), ids(e.rivals), ids(e.fallen)], [['aatami', 'reijo', 'tiina'], [], ['r1']], 'won: everybody who comes home, and who they put down');
e = endingOf(last('walk', { aatami: 'unchanged' }), mine, them);
assert.deepEqual([ids(e.crew), ids(e.fallen)], [['aatami'], []], 'they walked, and took their own: nobody lies there');
e = endingOf(last('withdraw', { aatami: 'unchanged', reijo: 'missing' }, { success: false }), [unit('aatami', { evacuated: true, alive: false }), unit('reijo', { alive: false })], them);
assert.deepEqual([ids(e.crew), ids(e.rivals), ids(e.fallen)], [[], ['r2'], ['reijo']], 'pulled out: the ones who have the place, and whoever was left');
e = endingOf(last('loss', { aatami: 'carried', reijo: 'missing' }, { success: false }), [unit('aatami', { alive: false }), unit('reijo', { alive: false })], them);
assert.deepEqual([ids(e.rivals), ids(e.fallen)], [['r2'], ['aatami', 'reijo']], 'lost: both of them lie there');
e = endingOf(last('win', { aatami: 'unchanged' }, { goal: 'getaway' }), [unit('aatami', { evacuated: true, alive: false })], them);
assert.deepEqual([ids(e.crew), ids(e.rivals)], [[], ['r2']], 'got away: they are the ones left standing there');
e = endingOf(last('police', { aatami: 'unchanged', reijo: 'arrested' }), mine, them);
assert.deepEqual([e.crew, e.rivals, e.fallen], [[], [], []], 'the police: nobody stays');

const how = o => new Map(Object.entries(o)), line = (o, crew = mine) => standsHow(crew, how(o)).map(([u, rest]) => `${u.id}:${rest}`);
assert.deepEqual(line({ aatami: 'carried', reijo: 'damage', tiina: 'unchanged' }), ['tiina:bear', 'aatami:lean', 'reijo:hurt'], 'the one unhurt has the one who cannot walk');
assert.deepEqual(line({ aatami: 'damage', reijo: 'damage', tiina: 'unchanged' }), ['tiina:null', 'aatami:hurt', 'reijo:spent'], 'two who are hurt do not stand alike');
assert.deepEqual(line({ aatami: 'carried' }, [mine[0]]), ['aatami:hurt'], 'nobody to lean on');

// Every one of those is a way to stand, both feet at the ground, and to walk.
for (const rest of ['hurt', 'spent', 'lean', 'bear']) {
  assert.ok(POSES.REST[rest], rest);
  for (const mode of ['idle', 'walk']) { const p = sample({ kind: 'fists', grip: 'fists', rest, mode, time: 1, elapsed: .4, duration: 1, walkSpeed: 1.5, coverBlend: 0, peek: 0 }); assert.ok(p.h[1] > .75 && Math.min(p.lf[1], p.rf[1]) < .04 && [...p.l, ...p.r, ...p.c].every(Number.isFinite), `${rest} ${mode}`); }
}

// Four in a knot (v4.154): every name is nearer to its own person than to anybody else.
const man = (id, x, y, tall = 78) => ({ id, anchor: { x, y }, width: 46, height: 24, body: null, person: { head: { x: x - tall * .1, y: y + tall * .1, width: tall * .2, height: tall * .19 }, body: { x: x - tall * .15, y: y + tall * .29, width: tall * .3, height: tall * .5 }, feet: { x: x - tall * .12, y: y + tall * .98, width: tall * .24, height: tall * .06 } } });
const far = (r, h) => Math.hypot(r.x + r.width / 2 - (h.x + h.width / 2), Math.max(0, h.y - r.y - r.height, r.y - h.y - h.height));
for (const [w, h, knot] of [[411, 720, [man('coat', 296, 170, 120), man('leather', 176, 205, 120), man('aatami', 262, 225, 120), man('reijo', 146, 265, 120)]], [780, 360, [man('coat', 414, 120), man('leather', 330, 118), man('aatami', 378, 146), man('reijo', 288, 160)]]]) {
  const placed = placeLabels(knot, w, h); assert.equal(placed.length, 4);
  for (const r of placed) { const me = knot.find(k => k.id === r.id).person, mine = Math.min(far(r, me.head), far(r, me.feet)); for (const o of knot) if (o.id !== r.id) assert.ok(mine < far(r, o.person.head), `${r.id}'s name hangs by ${o.id} (${w} px)`); }
}
console.log('ENDINGS OK');
