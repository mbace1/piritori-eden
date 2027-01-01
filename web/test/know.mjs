// What somebody has learned works in a fight (v4.152): every skill in the content has a
// rule here and does what its line says, every rule has a skill, and a point in each of
// the five is worth something. An outing saved before that replays as if nobody knew.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.location = { search: '' };
const content = JSON.parse(fs.readFileSync(new URL('../../content/era1-slice-v1.json', import.meta.url)));
const R = await import('../crew-run/run.js?v=47');
const T = await import('../fight-module/tactics.js?v=19');
const G = await import('../js/v3/state.js?v=30');

const hero = content.protagonist.id, bat = 'baseball-bat', gun = 'first-handgun', knife = 'folding-knife';
const P = (id, equipment = bat, kit = 'light') => ({ id, name: id, role: 'runner', equipment, kit, color: 1, perks: {}, skills: [], appearanceSeed: 7 });
const V = id => ({ id, name: id, role: 'runner', cell: null, equipment: bat, carries: bat, tough: false });
let n = 0;
/** A fight with `who[i]` changed for each of three of yours, everybody well apart. */
function fight(who = [{}], { goal = 'fight', know = 1 } = {}) {
  const crew = [P(hero), P('two'), P('three')].map((p, i) => ({ ...p, ...who[i] })), id = `know-${n++}`;
  const s = R.makeMission(content, { id, night: 1, objective: goal, crew, target: null, site: 'north', loose: true, ...(know ? { know } : {}), outing: { id, kind: 'door', goal, heat: 0, kit: 'courtyard', place: 'The yard', wayOut: null, side: null, fighters: crew.map(p => p.id), rivals: [V('a'), V('b'), V('c')] } });
  return { s, b: s.battle, u: s.battle.players[0], mate: s.battle.players[1], third: s.battle.players[2], t: s.battle.enemies[0], t2: s.battle.enemies[1] };
}
const apart = f => { f.b.players.forEach((p, i) => { p.cell = `${i * 2},0`; }); f.b.enemies.forEach((e, i) => { e.cell = `${i * 2 + 1},7`; e.guard = 0; }); f.b.plans = []; return f; };
const know = (...ids) => ({ skills: ids });
/** The same thing with it and without it. */
const both = (skill, set, read) => [[skill], []].map(skills => { const f = apart(fight([{ skills }])); set(f); return read(f); });
const sure = f => { f.b.accuracy = { [bat]: 100, [gun]: 100, [knife]: 100 }; }, never = f => { f.b.accuracy = { [bat]: 5, [gun]: 5 }; f.b.rng = 0; };
/** A command until the dice miss, on a fresh board each time. */
const missing = make => { for (let seed = 1; seed < 60; seed++) { const f = make(); f.b.rng = seed * 7919; const e = f.swing(); if (e && !e.hit) return f; } throw new Error('never missed'); };

const RULE = {
  'hold-them-there'() { assert.deepEqual(both('hold-them-there', f => { f.u.cell = '2,2'; f.t.cell = '2,3'; f.t.guard = 2; f.s.command('hold', f.t.id); }, f => f.t.guard), [0, 2]); },
  shoulder() {
    assert.deepEqual(both('shoulder', f => { f.u.cell = '2,1'; f.t.cell = '2,2'; f.t.guard = 2; f.s.command('shove', f.t.id); }, f => [f.t.maxHp - f.t.hp, f.t.guard, f.t.cell]), [[1, 2, '2,3'], [0, 2, '2,3']]);
    const f = apart(fight([know('shoulder')])); f.u.cell = '2,1'; f.t.cell = '2,2'; f.t2.cell = '2,3'; f.s.command('shove', f.t.id); assert.deepEqual([f.t.maxHp - f.t.hp, f.t2.maxHp - f.t2.hp], [2, 1], 'the one he falls against takes the ordinary 1');
  },
  wall() { assert.deepEqual(both('wall', f => { f.u.cell = '2,1'; f.mate.cell = '3,1'; f.third.cell = '5,1'; f.mate.guard = f.third.guard = 1; f.s.command('brace'); }, f => [f.mate.guard, f.third.guard]), [[2, 1], [1, 1]]); },
  planted() { assert.deepEqual([know('planted'), {}].map(w => fight([w]).u.guard), [4, 2]); },
  'in-the-gap'() { assert.deepEqual(both('in-the-gap', f => { f.t.guard = 3; f.u.cell = '2,2'; f.t.cell = '2,3'; }, f => T.forecast(f.b, f.u, f.t).guardDamage), [2, 3]); const f = apart(fight([{ skills: ['in-the-gap'], equipment: gun }])); f.u.cell = '2,2'; f.t.cell = '2,3'; f.t.guard = 3; assert.equal(T.forecast(f.b, f.u, f.t).guardDamage, 3, 'not a shot'); },
  'quick-hands'() { assert.deepEqual(both('quick-hands', f => { sure(f); f.u.cell = '2,2'; f.t.cell = '2,3'; f.t.hp = 1; f.s.command('attack', f.t.id); }, f => f.b.acted.includes(f.u.id)), [false, true]); const f = apart(fight([know('quick-hands')])); sure(f); f.u.cell = '2,2'; f.t.cell = '2,3'; f.t.guard = 4; f.s.command('attack', f.t.id); assert.ok(f.b.acted.includes(f.u.id), 'only when he goes down'); },
  'steady-hand'() { const at = f => { f.u.equipment = gun; f.u.ammo = 4; f.u.cell = '1,5'; f.t.cell = '1,3'; }; const [w, wo] = both('steady-hand', at, f => T.forecast(f.b, f.u, f.t)); assert.equal(wo.cover, 'partial'); assert.deepEqual([w.chance - wo.chance, w.cover], [25, 'exposed']); },
  'hold-fire'() { const make = skills => { const f = apart(fight([{ skills, equipment: gun }])); f.b.cover = new Map(); f.u.cell = '2,2'; f.t.cell = '2,4'; f.t.guard = 4; f.t.hp = 9; return f; }; const heat = skills => { const f = make(skills), out = []; for (let i = 0; i < 2; i++) { const was = f.b.mission.heat; f.b.acted = []; f.s.command('attack', f.t.id); out.push(f.b.mission.heat - was); } return out; }; assert.deepEqual([heat(['hold-fire']), heat([])], [[0, 1], [1, 1]]); },
  'call-it'() { const f = apart(fight([{}, know('call-it')])); f.u.cell = '2,2'; f.t.cell = '2,3'; const was = T.forecast(f.b, f.u, f.t).chance; f.mate.cell = '1,2'; assert.equal(T.forecast(f.b, f.u, f.t).chance - was, 10); f.b.selectedId = f.mate.id; f.t.cell = '1,3'; assert.equal(T.forecast(f.b, f.mate, f.t).chance, was, 'not for the one who calls it'); },
  'watch-the-hands'() { const [w, wo] = both('watch-the-hands', f => { f.u.cell = '2,2'; f.t.cell = '2,3'; }, f => T.forecast(f.b, f.t, f.u).chance); assert.equal(wo - w, 15); },
  carry() { assert.deepEqual(both('carry', f => { f.u.cell = '2,1'; f.mate.cell = '2,2'; f.mate.hp = 0; f.mate.alive = false; f.s.command('help', f.mate.id); }, f => f.mate.hp), [3, 1]); },
  'out-of-the-way'() { assert.deepEqual(both('out-of-the-way', f => { sure(f); f.u.cell = '2,1'; f.t.cell = '2,3'; f.t.guard = 4; f.s.command('move', '2,2'); f.s.command('attack', f.t.id); }, f => f.s.command('move', '2,1').ok), [true, false]); },
  shrug() { const f = apart(fight([know('shrug')])); f.u.guard = 0; f.u.cell = '2,2'; f.t.cell = '2,3'; const first = T.forecast(f.b, f.t, f.u).hpDamage; f.b.accuracy = { [bat]: 100 }; f.b.plans = [{ id: f.t.id, type: 'attack', target: f.u.id, path: [], to: '2,3' }]; f.s.command('end'); assert.equal(f.u.maxHp - f.u.hp, first, 'it took what it said'); f.u.hp = f.u.maxHp; assert.equal(T.forecast(f.b, f.t, f.u).hpDamage, first + 1, 'once'); },
  loud() { assert.deepEqual(both('loud', f => { f.u.cell = '2,2'; f.t.cell = '2,4'; f.t2.cell = '3,4'; f.t.hp = 1; }, f => T.goView(f.b, f.u, f.t).reason), ['Clear', 'His friends are near']); },
  pockets() { assert.deepEqual([know('pockets'), {}].map(w => fight([{ ...w, kit: 'boots' }]).u.itemIds.length), [1, 0]); const f = apart(fight([know('pockets')])); f.u.hp = 1; f.s.command('item'); f.b.acted = []; f.s.command('item'); assert.deepEqual([f.u.hp, f.u.itemIds.length], [5, 0], 'one at a time'); },
  'long-legs'() { assert.deepEqual([know('long-legs'), {}].map(w => fight([{}, w], { goal: 'getaway' }).mate.reach ?? 4), [5, 3], 'with the take on them too'); assert.equal(fight([know('long-legs')]).u.reach, 5); },
  patterns() { const f = missing(() => { const f = apart(fight([know('patterns')])); never(f); f.t.guard = 2; f.u.cell = '2,2'; f.t.cell = '2,3'; f.b.plans = [{ id: f.t.id, type: 'attack', target: f.u.id, path: [], to: '2,3' }]; f.swing = () => f.s.command('end').record.events.find(e => e.type === 'attack'); return f; }); assert.equal(f.t.guard, 0); },
  'bad-feeling'() { assert.deepEqual([know('bad-feeling'), {}].map(w => fight([w]).b.mission.police.at), [7, 6]); },
  reasonable() { const at = hp => both('reasonable', f => { f.u.cell = '2,2'; f.t.cell = '2,4'; f.t.hp = f.t.maxHp - hp; }, f => T.goView(f.b, f.u, f.t).valid); assert.deepEqual([at(1), at(0)], [[true, false], [false, false]]); },
  'split-the-difference'() { assert.deepEqual(both('split-the-difference', f => { f.u.cell = '2,2'; f.t.cell = '2,4'; f.t.hp = 1; f.s.command('go', f.t.id); }, f => [f.t.fled, !!f.t.left]), [[true, true], [true, false]]); },
  'spare-keys'() { const [w, wo] = both('spare-keys', f => { for (const p of [f.mate, f.third]) { p.hp = 0; p.alive = false; } f.b.mission.police.y = 0; }, f => R.policeOutcome(f.b, 'BACK_OFF').taken.length); assert.deepEqual([w, wo], [1, 2]); },
  'side-street'() { assert.deepEqual(both('side-street', f => { f.u.cell = '2,2'; f.mate.cell = '2,3'; f.third.cell = '5,5'; for (const p of [f.mate, f.third]) { p.hp = 0; p.alive = false; } f.s.command('withdraw'); }, f => [f.mate.evacuated, f.third.evacuated]), [[true, false], [false, false]]); },
  'the-yard'() { const at = f => { f.b.loose = ['2,1']; f.b.cover = new Map(); f.u.cell = '2,2'; f.t.cell = '2,4'; f.t.guard = 1; }; assert.deepEqual(both('the-yard', at, f => { const v = T.throwView(f.b, f.u, f.t); return [v.guardDamage, v.hpDamage]; }), [[1, 1], [1, 0]]); },
  'everyone-knows'() { assert.deepEqual(both('everyone-knows', f => { f.b.loose = ['2,1']; f.b.cover = new Map(); f.u.cell = '2,2'; f.t.cell = '2,4'; f.t.guard = 1; f.was = f.b.mission.heat; f.s.command('throw', f.t.id); }, f => f.b.mission.heat - f.was), [0, 1]); },
};
assert.deepEqual(content.skills.map(k => k.id).sort(), Object.keys(RULE).sort(), 'every skill has a rule and every rule a skill');
for (const [id, rule] of Object.entries(RULE)) { try { rule(); } catch (e) { e.message = `${id}: ${e.message}`; throw e; } }
for (const k of content.skills) { assert.ok(k.label && k.note && k.note.length <= 74, `${k.id} says what it does in one line`); assert.ok(!/\byou\b/i.test(k.note.replace('When you pull out', '')), `${k.id}: it is somebody else's`); }
for (const a of new Set(content.skills.map(k => k.aptitude))) assert.deepEqual(content.skills.filter(k => k.aptitude === a).map(k => k.tier).sort(), [1, 2], `${a} has one to start with and one for later`);

// ── the five ───────────────────────────────────────────────────────────────
{
  const with_ = perks => fight([{ perks }]).u, plain = with_({});
  assert.deepEqual([with_({ strength: 1 }).harmBonus - plain.harmBonus, with_({ toughness: 1 }).maxHp - plain.maxHp, with_({ nerve: 1 }).guard - plain.guard, with_({ speed: 1 }).reach - (plain.reach ?? 4), with_({ wits: 1 }).wits], [1, 1, 1, 1, 1]);
  const f = apart(fight([{ perks: { wits: 2 } }])); f.u.cell = '2,2'; f.t.cell = '2,3'; assert.equal(T.forecast(f.b, f.u, f.t).chance, 80, 'ten more with a bat');
  assert.deepEqual([with_({ toughness: 9 }).maxHp, with_({ strength: 9 }).harmBonus], [5 + T.PERK_MOST, T.PERK_MOST], 'no more than two of one thing');
}
// ── nobody knew anything before ────────────────────────────────────────────
{
  const all = content.skills.map(k => k.id), f = fight([{ skills: all, perks: { nerve: 2, speed: 2, wits: 2 } }], { know: 0 });
  assert.deepEqual([f.u.guard, f.u.reach ?? 4, f.b.mission.police.at], [2, 4, 6]); assert.equal(T.knows(f.b, f.u, 'wall'), false);
}
// ── saved with all of it, it comes back exactly ────────────────────────────
{
  const crew = [{ ...P(hero), skills: ['shoulder', 'out-of-the-way', 'the-yard'], perks: { speed: 1 } }, { ...P('two'), skills: ['wall', 'quick-hands', 'shrug'] }, { ...P('three', gun), skills: ['hold-fire', 'pockets', 'patterns'] }];
  const config = { id: 'know-save', night: 1, objective: 'fight', crew, target: null, site: 'north', loose: true, know: 1, ground: 'yard', lay: 1, outing: { id: 'know-save', kind: 'door', goal: 'fight', heat: 0, kit: 'yard', place: 'The yard', wayOut: null, side: null, fighters: crew.map(p => p.id), rivals: [V('a'), V('b'), V('c')] } };
  const s = R.makeMission(content, config), b = s.battle;
  for (let i = 0; i < 8 && b.status === 'active' && !b.mission.police.arrived; i++) { for (const p of b.players.filter(p => p.alive)) { if (b.status !== 'active') break; s.command('select', p.id); const t = b.enemies.find(e => T.shoveView(b, p, e).valid || T.forecast(b, p, e).valid); if (t) s.command(T.shoveView(b, p, t).valid && i % 2 ? 'shove' : 'attack', t.id); else { const to = [...T.routes(b, p).keys()].at(-1); s.command('move', to); } } if (b.status === 'active') s.command('end'); }
  assert.deepEqual(R.restoreMission(content, config, JSON.parse(JSON.stringify(R.missionCheckpoint(s)))).snapshot(), s.snapshot());
}
// ── the campaign: no third point, and what is gone gives its point back ────
{
  const state = G.createState(content), data = { content }, id = 'crew-slot-runner';
  state.crewPerkPoints[id] = 5; assert.deepEqual([1, 2, 3].map(() => G.spendPerk(state, data, id, 'speed')), [true, true, false]); assert.equal(state.crewPerkPoints[id], 3);
  state.crewSkills[id] = ['pockets', 'no-goodbyes']; state.crewPerks[id].wits = 4;
  assert.equal(G.giveBack(state, data), 3); assert.deepEqual([state.crewSkills[id], state.crewPerks[id].wits, state.crewPerkPoints[id]], [['pockets'], 2, 6]); assert.equal(G.giveBack(state, data), 0);
}
console.log(`what somebody knows works: ${Object.keys(RULE).length} skills, five kinds of point`);
