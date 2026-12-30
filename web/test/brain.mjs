// Auto battle's head (Act I v4.132): it only gives legal orders, never touches the battle it reads, finishes every
// fight it starts, and its two orders really are two different fights.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const store = new Map(); globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
let search = ''; globalThis.location = { get search() { return search; } };
const version = (file, name) => fs.readFileSync(new URL(file, import.meta.url), 'utf8').match(new RegExp(`${name}\\.m?js\\?v=(\\d+)`))[1];
const tool = '../tools/fight-balance.mjs', B = await import(`../fight-module/brain.js?v=${version(tool, 'brain')}`);
const { execFileSync } = await import('node:child_process');
const { fileURLToPath } = await import('node:url');
const run = only => { const t = execFileSync(process.execPath, [fileURLToPath(new URL(tool, import.meta.url))], { env: { ...process.env, SEEDS: '6', OFFER: '0', ONLY: only }, maxBuffer: 1e8 }).toString(); return JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)); };
const rows = run('auto-win,auto-safe,auto-out'), mean = (p, k) => { const q = rows.filter(r => r.policy === p); assert.ok(q.length, p); return q.reduce((n, r) => n + Number(r[k]), 0) / q.length; };
assert.ok(rows.every(r => Number(r.stuck) === 0), 'auto finishes every fight it starts');
assert.ok(rows.every(r => Number(r.loss) === 0), 'auto never loses the whole crew');
assert.ok(mean('auto-win', 'win') > mean('auto-safe', 'win') + 6, 'Win it wins more often');
assert.ok(mean('auto-win', 'hpLost') > mean('auto-safe', 'hpLost') + .8, 'Nobody gets hurt costs less');
assert.ok(mean('auto-out', 'win') > 70, 'Everybody out gets out');
for (const o of Object.values(B.ORDERS)) assert.ok(o.name.length < 20 && o.says.length < 70);

// One battle, read closely.
const unit = (id, side, cell, more = {}) => ({ id, side, cell, label: id, name: id, hp: 4, maxHp: 4, guard: 0, alive: true, evacuated: false, equipment: ['hands'], ...more });
const field = (players, enemies, more = {}) => ({ status: 'active', round: 1, columns: 6, rows: 6, players, enemies, cover: new Map(), moved: [], acted: [], plans: [], log: [], mission: { goal: 'fight' }, ...more });
{
  const a = unit('a', 'player', '2,1'), r = unit('r', 'enemy', '2,4'), b = field([a], [r]);
  const step = B.stepUp(b, a, r);
  assert.ok(step && step.cell !== a.cell && step.f.valid, 'a rival three squares off can be stepped up to');
  const was = JSON.stringify(b), n = B.next(b); assert.equal(JSON.stringify(b), was, 'reading the battle leaves it as it was'); assert.ok(n && n.id === 'a');
  b.moved = ['a']; assert.equal(B.stepUp(b, a, r), null, 'no step without a move'); b.acted = ['a']; assert.equal(B.next(b), null, 'nobody left to go');
  assert.equal(B.coming(b).calm, true);
}
{ // Thinking about a throw must not stop anybody for real (v4.148): the idea used to stay on him.
  const a = unit('a', 'player', '2,1'), r = unit('r', 'enemy', '2,3'), b = field([a], [r], { cover: new Map([['1,1', { hardBlock: true }]]), loose: ['1,1'], plans: [{ id: 'r', type: 'attack', target: 'a', path: ['2,2'], to: '2,2' }] }), was = JSON.stringify(b);
  for (const order of Object.keys(B.ORDERS)) B.best(b, a, { order }); assert.equal(JSON.stringify(b), was, 'reading a throw leaves him as he was');
}
{ // The tram (v4.149): it is said first, and nobody is told to stand there. Somebody lying on the rails holds it.
  const a = unit('a', 'player', '2,4'), r = unit('r', 'enemy', '2,7'), b = field([a], [r], { rows: 8, place: { id: 'street', rails: [4, 5], leaves: 1 } });
  assert.match(B.coming(b).text, /a is on the rails.*jump/); const to = B.next(b); assert.ok(to.type !== 'move' || !['4', '5'].includes(to.cell?.[2] ?? to.value?.[2]), 'off the rails');
  a.cell = '2,1'; assert.match(B.coming(b).text, /tram goes when this round ends/); r.cell = '2,5'; r.hp = 0; r.alive = false; assert.doesNotMatch(B.coming(b).text, /on the rails/);
}
console.log(`brain OK: win ${mean('auto-win', 'win').toFixed(0)}% at ${mean('auto-win', 'hpLost').toFixed(1)} health, safe ${mean('auto-safe', 'win').toFixed(0)}% at ${mean('auto-safe', 'hpLost').toFixed(1)}, out ${mean('auto-out', 'win').toFixed(0)}%`);
