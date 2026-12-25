// A deal gone wrong (Act I v4.110). Bare node, real content: a choice that says
// it can go bad does, as often as it says; a campaign keeps its own dice; the
// fight knows which deal it came from; the people at a door keep their faces;
// and every such door has its moving picture.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';

const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url)));
const content = read('../../content/era1-slice-v1.json'), doors = read('../../content/doors-v1.json');
const { createState, loadState, throwDice, deterministicRoll, SAVE_KEY } = await import('../js/v3/state.js?v=18');
const { doorOuting } = await import('../js/v3/outing.js?v=12');
const { round } = await import('../night3d/round.js?v=1');
const { castFight } = await import('../fight-module/people.js?v=2');

// ── the dice ──────────────────────────────────────────────────────────────
const risky = doors.templates.flatMap(t => t.choices.filter(c => c.escalates).map(c => ({ door: t, choice: c })));
assert.ok(risky.length >= 9, `${risky.length} choices can go bad`);
let seed = 7; const chance = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) || 1;
const blocks = content.schedule.map((s, i) => (s.door ? i : -1)).filter(i => i >= 0);
for (const { door, choice } of risky) for (const index of blocks) {
  let bad = 0; const N = 6000;
  for (let i = 0; i < N; i += 1) if (deterministicRoll({ contentId: content.id, scheduleIndex: index, dice: chance() }, `escalate:${door.id}:${choice.id}`) < choice.escalates) bad += 1;
  assert.ok(Math.abs(bad / N - choice.escalates) < .03, `${door.id}/${choice.id} on block ${index}: says ${choice.escalates}, goes bad ${(bad / N).toFixed(3)} of the time`);
}
// ── the way round what is standing there ────────────────────────────────────
for (let n = 0; n < 60; n += 1) {
  const boxes = Array.from({ length: 6 }, () => [chance() % 7 - 3, chance() % 9 - 4]), open = (x, z) => boxes.every(([a, b]) => Math.abs(x - a) >= .6 || Math.abs(z - b) >= .6), spot = () => { for (;;) { const p = { x: chance() % 700 / 100 - 3.5, z: chance() % 900 / 100 - 4.5 }; if (open(p.x, p.z)) return p; } };
  const from = spot(), to = spot(), way = round(from, to, open), straight = Math.hypot(to.x - from.x, to.z - from.z); let long = 0;
  assert.deepEqual([way[0], way.at(-1)], [from, to]);
  for (let i = 1; i < way.length; i += 1) { const [a, b] = [way[i - 1], way[i]], d = Math.hypot(b.x - a.x, b.z - a.z); long += d; for (let k = 0; k <= d; k += .05) assert.ok(open(a.x + (b.x - a.x) * k / (d || 1), a.z + (b.z - a.z) * k / (d || 1)), `way ${n} goes through a box`); }
  assert.ok(long < straight + 6, `way ${n} is ${long.toFixed(1)} for ${straight.toFixed(1)}`);
}
const state = createState(content);
assert.equal(state.dice, null, 'a new campaign has not thrown its dice yet');
const label = 'escalate:sale-park-bench:sell', old = deterministicRoll({ contentId: state.contentId, scheduleIndex: state.scheduleIndex }, label);
assert.equal(throwDice(state, 0), 0); assert.equal(deterministicRoll(state, label), old, '0 keeps the rolls every gate was written on');
assert.equal(throwDice(state, 99), 0, 'thrown once, never again');
const other = createState(content); throwDice(other, 4000000001); assert.equal(other.dice, 4000000001); assert.notEqual(deterministicRoll(other, label), old);
assert.equal(deterministicRoll(other, label), deterministicRoll(structuredClone(other), label), 'the same campaign rolls the same after a reload');
{ // A save from before v4.110 has no dice; it gets some when it is next opened.
  const before = createState(content); delete before.dice; store.set(SAVE_KEY, JSON.stringify(before));
  const back = loadState(content); assert.ok(back.dice == null); throwDice(back, 12); assert.equal(back.dice, 12);
}

// ── the fight knows what it was ───────────────────────────────────────────
{
  const encounter = { id: 'door-15-sale-park-bench', door: 'sale-park-bench' }, staged = { id: 'battle-karhupuisto-2v2', opponents: [], place: { anchor: 'karhupuisto', kit: 'park' } };
  const make = extra => doorOuting(state, encounter, staged, [], extra);
  assert.equal(make({ turned: 'sale' }).turned, 'sale'); assert.equal(make({}).turned, null, 'a fight you asked for is not a deal gone wrong');
}

// ── the same faces ────────────────────────────────────────────────────────
for (const t of doors.templates.filter(t => t.fight)) {
  const face = index => { const rivals = [1, 2, 3].map(n => ({ id: `opp-door-${index}-${t.id}-${n}`, role: 'local', tough: n === 2 })), cast = castFight({ crew: [{ id: 'aatami' }], rivals, lead: 'aatami' }); return rivals.map(r => cast.get(r.id)).join(); };
  assert.equal(new Set(blocks.map(face)).size, 1, `${t.id}: the same people whatever day it is, so its picture stays true`);
}

// ── the pictures ──────────────────────────────────────────────────────────
const folder = new URL('../../art/v3/doors/', import.meta.url), register = JSON.parse(fs.readFileSync(new URL('doors.json', folder)));
assert.equal(register.status, 'on-trial', 'nobody has approved these as final art');
assert.deepEqual(Object.keys(register.pictures).sort(), [...new Set(risky.map(r => r.door.id))].sort(), 'a picture for every door whose deal can go bad: web/tools/build-door-pictures.cjs');
let weight = 0;
for (const [id, p] of Object.entries(register.pictures)) for (const kind of ['loop', 'poster']) {
  const bytes = fs.readFileSync(new URL(p[kind], folder)); weight += bytes.length;
  assert.equal(createHash('sha256').update(bytes).digest('hex'), p.sha256[kind], `${id}: ${kind} is the one in the register`);
  assert.ok(bytes.length < 220 * 1024, `${id}: ${kind} is ${(bytes.length / 1024).toFixed(0)} KB; a phone waits for it`);
  if (kind === 'loop') { const at = tag => bytes.indexOf(tag); assert.ok(at('avc1') > 0 && at('moov') < at('mdat'), `${id}: H.264, and it starts before it has all arrived`); assert.ok(p.moves > .2, `${id}: moves ${p.moves}; a still with film grain reads up to 0.15`); }
}
assert.deepEqual(fs.readdirSync(folder).sort(), ['doors.json', ...Object.values(register.pictures).flatMap(p => [p.loop, p.poster])].sort(), 'nothing else is shipped with them');
console.log(`PASS: ${risky.length} risky choices go bad as often as they say; ${Object.keys(register.pictures).length} moving pictures, ${(weight / 1024).toFixed(0)} KB in all`);
