// The picture under the result (v4.153): every way a fight ends has one, and it
// never says anything the receipt does not.
import assert from 'node:assert/strict';
import { endingOf, standsHow } from '../night3d/endings.js';
import { POSES, sample } from '../fight-module/body-poses.js';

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
assert.deepEqual(line({ aatami: 'damage', reijo: 'damage', tiina: 'unchanged' }), ['tiina:null', 'aatami:spent', 'reijo:hurt'], 'two who are hurt do not stand alike');
assert.deepEqual(line({ aatami: 'carried' }, [mine[0]]), ['aatami:hurt'], 'nobody to lean on');

// Every one of those is a way to stand, both feet at the ground, and to walk.
for (const rest of ['hurt', 'spent', 'lean', 'bear']) {
  assert.ok(POSES.REST[rest], rest);
  for (const mode of ['idle', 'walk']) { const p = sample({ kind: 'fists', grip: 'fists', rest, mode, time: 1, elapsed: .4, duration: 1, walkSpeed: 1.5, coverBlend: 0, peek: 0 }); assert.ok(p.h[1] > .75 && Math.min(p.lf[1], p.rf[1]) < .04 && [...p.l, ...p.r, ...p.c].every(Number.isFinite), `${rest} ${mode}`); }
}
console.log('ENDINGS OK');
