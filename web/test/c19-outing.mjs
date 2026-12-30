// Act I v4.75: a door fight is a C.19 outing (design/C19_CAMPAIGN_FIGHTS.md §6).
// Bare node, real content: Act I writes the outing with its job, Night Shift
// builds it, and the rules the owner asked for hold — fighting 75%, escape 25%,
// Withdraw in every fight, and the police — with the receipt applied once.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
let search = '';
globalThis.location = { get search() { return search; } };

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url)));
const content = read('../../content/era1-slice-v1.json');
const places = read('../../content/places-v1.json');
const doors = read('../../content/doors-v1.json');
const { createState, SAVE_KEY, fighters, recordFight, fightsToday } = await import('../js/v3/state.js?v=30');
const { stageFight, doorFightStage, roadFightStage } = await import('../js/v3/places.js?v=2');
const { doorFightEffects, templateOf } = await import('../js/v3/doors.js?v=24');
const O = await import('../js/v3/outing.js?v=19');
const R = await import('../crew-run/run.js?v=46');
const { missionCue } = await import('../fight-module/readability.js?v=8');
const { coordinate, routes, forecast, shoveView, throwView, holdView, goView, planView, threats, WEAPONS } = await import('../fight-module/tactics.js?v=19');
const { nameFrom } = await import('../../people/roster.mjs?v=1');

// As content.js loads it: an authored slot is named by the generator.
const crewData = { content, crew: new Map(content.crew.map(c => [c.id, { ...c, name: c.name ?? nameFrom(c.id) }])) };
const rowOf = cell => Number(cell.split(',')[1]);

// ── the job is data, and three in four fights are fights ──────────────────
const fights = doors.templates.filter(t => t.fight);
assert.ok(fights.every(t => ['fight', 'getaway'].includes(t.fight.goal)), 'every door fight carries its job');
const getaways = fights.filter(t => t.fight.goal === 'getaway').map(t => t.id).sort();
assert.deepEqual(getaways, ['pickup-fish-stall', 'pickup-yard-van', 'sale-quay-shift', 'watch-back-door'], 'the four getaways the plan names');
assert.equal(fights.length - getaways.length, 5, 'the other five doors are fights (with the four road fights and two missions: 11 of 15)');

// ── the pure rules ─────────────────────────────────────────────────────────
assert.equal(O.cPlace('street'), 'street', 'a street fight is fought on the street (v4.77)');
assert.equal(O.cPlace('quay'), 'quay', 'the quay fight is fought on the quay (v4.78)');
assert.equal(O.cPlace('nowhere'), 'courtyard', 'a place C has not built falls back to the courtyard');
// Everybody fights with the thing itself. A phone is not a weapon.
for (const thing of ['lifted-handgun', 'pipe', 'baton', 'tire-iron', 'chain', 'folding-knife']) assert.equal(O.cWeapon(thing), thing);
assert.equal(O.cWeapon('feature-phone'), 'hands');

// ── Act I raises a fight ───────────────────────────────────────────────────
function actOne(templateId, anchor, { crew = ['crew-slot-runner', 'crew-slot-muscle'], nonce = 'test', heat = 0 } = {}) {
  const state = createState(content);
  state.scheduleIndex = 15;
  state.recruited = [...crew];
  state.deployed = [...crew];
  state.pressure[anchor] = heat;
  const template = templateOf(doors, templateId);
  const encounter = { id: `door-15-${templateId}`, door: template.id, anchor_override_id: anchor };
  const team = fighters(state, crewData);
  const authored = content.battles.find(b => b.id === template.fight.battle);
  const staged = stageFight(authored, doorFightStage(encounter, template), places, team.map(m => m.name));
  const outing = O.doorOuting(state, encounter, staged, team.slice(0, authored.player_deployed).map(m => m.id),
    { opening: 'The deal goes bad.', nonce, when: 'DAY 8 · NIGHT', goal: template.fight.goal });
  state.outing = outing;
  recordFight(state, content);
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  return { state, template, outing };
}
/** Night Shift, as the browser opens it: the outing's own save key and URL. */
function nightShift(outing) {
  search = `?campaign=1&outing=${outing.id}&arena=${outing.kit}`;
  localStorage.removeItem(R.OUTING_SAVE_KEY);
  const run = R.loadRun(localStorage.getItem(R.OUTING_SAVE_KEY), content);
  const config = R.launch(run);
  return { run, config, fight: R.makeMission(content, config) };
}
const campaign = () => JSON.parse(localStorage.getItem(SAVE_KEY));
const down = (b, id) => { const u = [...b.players, ...b.enemies].find(x => x.id === id); u.hp = 0; u.alive = false; return u; };

// A fight job: the courtyard ledger, three a side, Aatami in front.
{
  const { state, template, outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { heat: 2 });
  assert.equal(outing.goal, 'fight');
  assert.equal(outing.heat, 2, 'the place starts hot');
  assert.equal(outing.when, 'DAY 8 · NIGHT');
  assert.equal(outing.fighters[0], 'aatami', 'Aatami is in the fight while he still fights (owner, 2026-10-24)');
  assert.equal(fightsToday(state, content), 1, 'the fight counts toward the day\'s two when it starts');
  assert.equal(O.outingUrl(outing), `crew-run/?campaign=1&outing=${outing.id}&arena=courtyard`);

  const { run, config, fight } = nightShift(outing);
  const b = fight.battle, m = b.mission;
  void config;
  assert.equal(R.saveKey(), R.OUTING_SAVE_KEY, 'an outing never writes over the ordinary Night Shift roster');
  assert.deepEqual(run.selected, outing.fighters, 'who fights is Act I\'s answer');
  assert.equal(R.toggleCrew(run, outing.fighters[0]), false, 'nobody is chosen in Night Shift');
  assert.equal(config.objective, 'fight');
  assert.ok(b.players.every(p => rowOf(p.cell) === 1), 'a fight: the crew stand by their own way out');
  assert.ok(b.enemies.every(e => rowOf(e.cell) >= 4), 'and they stand across the yard in their own formation');
  assert.equal(b.enemies.filter(e => e.waiting).length, 0, 'no rival arrivals: the noise brings the police');
  assert.ok(b.players.every(p => !p.carrying && p.reach === undefined), 'a fight job: nobody carries anything, everyone moves 4 (v4.89)');
  assert.equal(m.heat, 2, 'pressure starts at the place\'s heat');
  assert.match(missionCue(b, coordinate).goal, /^Make them back off · 3 still standing/);
  assert.equal(fight.command('auto').ok, false);
  assert.equal(fight.command('talk').ok, false, 'talking is a later step');

  // They break: two-thirds of their weight down (RULES.rout, v4.88), and the rest run.
  const tough = b.enemies.find(e => e.tough), other = b.enemies.find(e => !e.tough);
  assert.ok(tough && other, 'the courtyard has a tough one');
  down(b, other.id);
  assert.ok(fight.command('brace').ok);
  assert.equal(b.status, 'active', 'one of three down (1 of 4 weight) and they hold');
  down(b, tough.id);
  fight.command('select', 'crew-slot-runner');
  assert.ok(fight.command('brace').ok);
  assert.equal(m.routed, true, 'the tough one down too (3 of 4): the rest break and run');
  assert.ok(b.enemies.filter(e => e.fled).length === 1 && b.enemies.every(e => !e.alive));
  assert.equal(b.status, 'complete');
  assert.equal(b.result, 'win', 'none of them standing is the win');
  assert.ok(b.players.every(p => p.home), 'and the crew go home together');

  assert.ok(R.settle(run, fight));
  assert.equal(run.last.title, 'They ran');
  assert.equal(run.last.end, 'win');
  const after = campaign();
  assert.equal(after.outing.status, 'settled');
  assert.equal(after.outing.result, 'win');
  assert.equal(after.outing.routed, true);
  assert.deepEqual(doorFightEffects(doors, after.outing.door, after.outing.result), template.fight.win, 'the door\'s winning stakes');
  assert.deepEqual(O.outingLines(after.outing), ['They ran. A Torkkelinmäki courtyard is yours.']);
  assert.equal(R.settle(run, fight), false, 'settled exactly once');

  // G2 (v4.93): the receipt names who was put down, not who ran, and a win
  // takes the fallen's own weapons, the board's rule (COMBAT.md §8).
  assert.deepEqual(after.outing.rivals.map(r => r.carries), ['tire-iron', 'feature-phone', 'baton'], 'each rival keeps their own Act I weapon beside C\'s stand-in');
  assert.deepEqual([...after.outing.down].sort(), [tough.id, other.id].sort(), 'the receipt names who went down, not who ran');
  const kindOf = id => content.equipment.find(e => e.id === id)?.kind;
  assert.deepEqual(O.outingSpoils(after.outing, kindOf), ['tire-iron'], 'a win takes the tough one\'s tire iron; a phone is no weapon, and the one who ran kept their baton');
  assert.deepEqual(O.outingSpoils({ ...after.outing, result: 'withdraw' }, kindOf), [], 'pulling out takes nothing');
  assert.deepEqual(O.outingSpoils({ ...after.outing, result: 'loss' }, kindOf), [], 'nor does losing');
  assert.deepEqual(O.outingSpoils({ ...after.outing, rivals: after.outing.rivals.map(({ carries, ...r }) => r) }, kindOf), [], 'an outing opened before v4.93 has nothing to take');
  assert.equal(O.outingLines({ ...after.outing, took: ['tire-iron', 'lifted-handgun'] }).at(-1), 'Took a tire iron and a lifted handgun off them. The fence on Piritori buys.');
  const record = after.battleHistory.at(-1);
  assert.equal(record.kit, 'courtyard', 'the history keeps the set the fight was in (v4.87)');
  assert.equal(record.end, 'win');
  assert.equal(typeof record.hurt, 'number', 'and how many came home hurt, missing or taken');
}

// Withdraw is in every fight: the standing leave, the downed are missing, the job is lost.
{
  const { outing, template } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'withdraw' });
  const { run, fight } = nightShift(outing), b = fight.battle;
  down(b, 'crew-slot-runner');
  assert.ok(fight.command('withdraw').ok, 'Withdraw is back');
  assert.equal(b.result, 'withdraw');
  assert.equal(b.log[0], 'The crew pulls out. The job is lost.', 'the log says what it costs');
  assert.ok(R.settle(run, fight));
  assert.equal(run.last.title, 'You pulled out');
  const camp = campaign();
  assert.equal(camp.crewStatus['crew-slot-runner'].status, 'missing', 'left on the ground, and no police on the way: missing');
  assert.equal(camp.outing.end, 'withdraw');
  assert.deepEqual(doorFightEffects(doors, camp.outing.door, camp.outing.result), template.fight.lose, 'pulling out pays the losing stakes');
  assert.equal(O.outingLines(camp.outing)[0], 'You pulled out of a Torkkelinmäki courtyard. The job is lost.');
}

// The police: announced at the threshold (RULES.policeAt, 6 since v4.88), in after the next
// enemy turn, and the fight stops on one question.
{
  const { outing, template } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'police', heat: 3 });
  const { run, fight } = nightShift(outing), b = fight.battle, m = b.mission;
  // The muscle goes down; so does Aatami.
  const lan = down(b, 'crew-slot-muscle');
  down(b, 'aatami');
  assert.ok(fight.command('select', 'crew-slot-runner').ok);
  // This block is about the police, not the swing: since v4.88 rivals hit
  // harder (RULES.rivalHarm), and the runner alone used to go down before the
  // sirens arrived. Stand them up sturdy so the rule, not the dice, decides it.
  const runner = b.players.find(p => p.id === 'crew-slot-runner');
  runner.hp = runner.maxHp = 99;
  m.heat = R.RULES.policeAt - 1;
  assert.ok(fight.command('end').ok);
  assert.ok(m.heat >= R.RULES.policeAt && m.police.afterRound !== null, 'pressure reached the threshold: the police are announced');
  assert.ok(m.police.cells.length >= 2, 'their entry is marked on the board');
  assert.match(b.log.join(' '), /Sirens\. The police come in at the (south|north) end after enemy turn \d+\./);
  assert.equal(m.police.arrived, false, 'announced a round early, never a surprise');
  assert.ok(fight.command('end').ok);
  assert.equal(m.police.arrived, true, 'in after the next enemy turn');
  assert.equal(fight.command('brace').ok, false, 'nothing else until they are answered');
  assert.equal(fight.command('withdraw').ok, false);
  assert.match(missionCue(b, coordinate).goal, /^The police are here/);
  // The question names what each answer costs. Aatami is never taken.
  const backOff = R.policeOutcome(b, 'BACK_OFF');
  assert.ok(backOff.taken.includes(lan.id) && !backOff.taken.includes('aatami'), 'back off: the downed are taken, never Aatami');
  lan.cell = `2,${m.police.y}`;
  const help = R.policeOutcome(b, 'HELP_FRIENDS');
  assert.deepEqual(help.saved, [lan.id], 'help your friends: the standing pull the downed out');
  assert.deepEqual(help.taken, ['crew-slot-runner'], 'and one too close to the police is taken going in');
  assert.ok(fight.command('police', 'HELP_FRIENDS').ok, 'answering costs no one\'s action');
  assert.equal(b.status, 'complete');
  assert.equal(m.end, 'police');
  assert.ok(R.settle(run, fight));
  assert.equal(run.last.title, 'The police came');
  const changes = Object.fromEntries(run.last.changes.map(c => [c.id, c.campaignEffect]));
  assert.deepEqual(changes, { aatami: 'carried', 'crew-slot-runner': 'arrested', 'crew-slot-muscle': 'carried' });
  const camp = campaign();
  assert.ok(camp.arrestedCrew.includes('crew-slot-runner') && !camp.recruited.includes('crew-slot-runner'), 'arrested: gone from the roster, as Act I does it');
  assert.equal(camp.crewStatus.aatami.status, 'wounded', 'Aatami carried out, hurt');
  assert.deepEqual(doorFightEffects(doors, camp.outing.door, camp.outing.result), template.fight.lose, 'the police ending it pays the losing stakes');
  const lines = O.outingLines(camp.outing);
  assert.equal(lines[0], 'The police came to a Torkkelinmäki courtyard.');
  assert.ok(lines.some(l => /^The police took .+\.$/.test(l)));
}

// Withdraw with the police already on the way: the downed are found.
{
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'found' });
  const { run, fight } = nightShift(outing), b = fight.battle, m = b.mission;
  down(b, 'crew-slot-muscle');
  fight.command('select', 'crew-slot-runner');
  m.heat = R.RULES.policeAt - 1;
  fight.command('end');
  assert.ok(m.police.afterRound !== null && !m.police.arrived);
  assert.ok(fight.command('withdraw').ok, 'you can still pull out before they walk in');
  R.settle(run, fight);
  assert.equal(run.last.changes.find(c => c.id === 'crew-slot-muscle').campaignEffect, 'arrested', 'left on the ground with the police coming: taken');
}

// Blows can miss (owner, 2026-10-31): a bat or a knife lands RULES.accuracy in
// an Act I fight, and the dice are the outing's own, seeded from its id.
{
  const one = nightShift(actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'dice-a' }).outing).fight.battle;
  const aatami = one.players.find(p => p.id === 'aatami'), tough = one.enemies.find(e => e.tough);
  assert.equal(aatami.equipment, 'hands', 'he has bought nothing yet');
  aatami.equipment = 'baseball-bat';
  assert.equal(forecast(one, aatami, tough, tough.cell.replace(/,(\d+)$/, (_, y) => `,${y - 1}`)).chance, R.RULES.accuracy['baseball-bat'], 'a bat swing is quoted at the outing\'s accuracy');
  assert.ok(R.RULES.accuracy['baseball-bat'] < 100 && WEAPONS['baseball-bat'].accuracy === 100, 'below the 100 the lab keeps');
  const two = nightShift(actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'dice-b' }).outing).fight.battle;
  assert.notEqual(one.rng, two.rng, 'two outings do not roll the same fight');
  assert.notEqual(one.rng, 104729, 'and neither rolls the lab\'s fixed dice');
}

// The shove (COMBAT.md §9.11, v4.118): one step straight back, or as far as what
// is behind him lets him. No dice, one Action, and he keeps the plan he announced.
{
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'shove' }), fresh = () => nightShift(outing).fight;
  const set = (s, cells) => { const b = s.battle; b.cover.clear(); b.enemies.forEach((e, i) => { e.cell = cells.enemies[i] ?? `${i},7`; }); b.players.forEach((p, i) => { p.cell = cells.players[i] ?? `${i},0`; }); b.selectedId = b.players[0].id; b.plans = []; return [b, b.players[0], b.enemies[0]]; };
  {
    const s = fresh(), [b, u, t] = set(s, { players: ['2,3'], enemies: ['2,4'] }), dice = b.rng, hp = t.hp, was = JSON.stringify(s.snapshot());
    b.plans = [{ id: t.id, type: 'attack', target: u.id, path: [], to: t.cell }];
    const view = shoveView(b, u, t); assert.equal(view.to, '2,5'); assert.equal(threats(b).totals[u.id].attacks, 1, 'he is about to hit');
    assert.equal(threats(b, { id: t.id, cell: view.to }).views.find(v => v.id === t.id).valid, false, 'and from one step back he cannot');
    assert.ok(was.length); const e = s.command('shove', t.id).record.events[0];
    assert.deepEqual([e.type, t.cell, t.hp, b.rng], ['shove', '2,5', hp, dice], 'back a step, unhurt, and no dice');
    assert.equal(b.plans[0].to, '2,4', 'his plan is the one he announced'); assert.ok(b.acted.includes(u.id) && !b.moved.includes(u.id), 'it is the Action, not the Move'); 
    assert.equal(s.command('shove', t.id).ok, false, 'once');
  }
  {
    const s = fresh(), [b, u, t] = set(s, { players: ['2,3'], enemies: ['2,4'] }); b.cover.set('2,5', { hardBlock: true }); t.guard = 3; t.hp = 2;
    assert.ok(s.command('shove', t.id).ok); assert.deepEqual([t.cell, t.hp, t.guard], ['2,4', 1, 3], 'into the wall: 1, and guard does not help');
  }
  for (const [who, cells] of [['his own', { players: ['2,3'], enemies: ['2,4', '2,5'] }], ['one of yours', { players: ['2,3', '2,5'], enemies: ['2,4'] }]]) {
    const s = fresh(), [b, , t] = set(s, cells), o = who === 'his own' ? b.enemies[1] : b.players[1], hp = o.hp; t.hp = 1; const heat = b.mission.heat;
    const e = s.command('shove', t.id).record.events[0]; assert.deepEqual([e.down, t.alive, o.hp], [true, false, hp - 1], `into ${who}: both feel it, and it can put him down`);
    assert.ok(b.mission.heat >= heat + 2, 'somebody down is heard, however he got there');
  }
  {
    const s = fresh(), [b, u, t] = set(s, { players: ['2,3'], enemies: ['2,4'] });
    for (const [cell, reason] of [['2,5', 'Out of reach'], ['3,4', 'Out of reach']]) { t.cell = cell; assert.equal(shoveView(b, u, t).reason, reason); }
    u.cell = '4,3'; t.cell = '5,3'; assert.equal(shoveView(b, u, t).reason, 'Nowhere for him to go', 'nobody is pushed off the board'); assert.equal(s.command('shove', t.id).ok, false);
    assert.equal(b.acted.length, 0, 'and a refused shove costs nothing');
  }
  { // A fight with shoves in it comes back from its save exactly.
    const { run, fight: s } = nightShift(outing), b = s.battle; let shoved = 0;
    for (let n = 0; n < 40 && b.status === 'active' && !b.mission.police.arrived; n++) {
      for (const p of b.players.filter(p => p.alive)) { s.command('select', p.id); const near = c => Math.min(...b.enemies.filter(e => e.alive).map(e => Math.abs(+e.cell[0] - +c[0]) + Math.abs(+e.cell[2] - +c[2])));
        const to = [...routes(b, p).keys()].sort((x, y) => near(x) - near(y))[0]; if (to && to !== p.cell) s.command('move', to); const t = b.enemies.find(e => shoveView(b, p, e).valid); if (t && s.command('shove', t.id).ok) shoved++; }
      if (b.status === 'active') s.command('end');
    }
    assert.ok(shoved > 0); assert.deepEqual(R.restoreMission(content, run.active.config, JSON.parse(JSON.stringify(R.missionCheckpoint(s)))).snapshot(), s.snapshot());
  }
}

// Hold him (v4.151): neither of you steps, and his guard is no use to him.
// Tell him to go: hurt, and none of his beside him, he leaves.
{
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'hold' }), fresh = () => nightShift(outing).fight;
  const set = (s, players, enemies) => { const b = s.battle; b.enemies.forEach((e, i) => { e.cell = enemies[i] ?? `${i + 3},7`; }); b.players.forEach((p, i) => { p.cell = players[i] ?? `${i + 3},0`; }); b.selectedId = b.players[0].id; b.plans = []; return [b, b.players[0], b.enemies[0], b.players[1]]; };
  { // He was going to walk up to somebody else: he cannot, and the picture says so before you agree to it.
    const s = fresh(), [b, u, t, mate] = set(s, ['2,3', '2,6'], ['2,4']), dice = b.rng, hp = t.hp; t.guard = 3; t.equipment = 'folding-knife'; mate.cell = '4,4';
    b.plans = [{ id: t.id, type: 'attack', target: mate.id, path: ['3,4'], to: '3,4' }];
    assert.equal(threats(b).totals[mate.id]?.attacks, 1); assert.equal(threats(b, { id: t.id, held: u.id }).totals[mate.id], undefined, 'held, he does not get there');
    assert.ok(forecast(b, u, t).guardDamage > 0, 'a bat meets his guard');
    const heat = b.mission.heat, e = s.command('hold', t.id).record.events[0];
    assert.deepEqual([e.type, t.held, t.hp, t.guard, b.rng, b.mission.heat], ['grab', u.id, hp, 3, dice, heat], 'no dice, no harm, no noise');
    assert.ok(b.moved.includes(u.id) && b.acted.includes(u.id), 'it takes both of yours: whoever holds him stands there');
    assert.deepEqual([forecast(b, mate, t, '3,4').guardDamage, forecast(b, mate, t, '3,4').hpDamage], [0, Math.min(t.hp, forecast(b, mate, { ...t, guard: 0 }, '3,4').hpDamage)], 'and the next one goes past his guard');
    assert.equal(holdView(b, mate, t, '3,4').reason, 'Somebody has him already'); const at = t.cell; s.command('end'); assert.deepEqual([t.cell, t.held], [at, undefined], 'he stood still, and it lasts one round');
  }
  { // He can still hit whoever has him.
    const s = fresh(), [b, u, t] = set(s, ['2,3'], ['2,4']); b.plans = [{ id: t.id, type: 'attack', target: u.id, path: [], to: '2,4' }]; t.held = u.id; assert.equal(threats(b).totals[u.id].attacks, 1);
    // It ends when he is moved, or whoever has him goes down.
    b.players[1].cell = '1,4'; s.command('select', b.players[1].id); assert.ok(s.command('shove', t.id).ok); assert.equal(t.held, undefined, 'shoved out of it');
  }
  { const s = fresh(), [b, u, t] = set(s, ['2,3'], ['2,5']); assert.equal(holdView(b, u, t).reason, 'Out of reach'); assert.equal(s.command('hold', t.id).ok, false); assert.equal(b.acted.length, 0, 'a refused one costs nothing'); }
  { // Tell him to go.
    const s = fresh(), [b, u, t, mate] = set(s, ['2,2'], ['2,5']); t.tough = false; const say = () => goView(b, u, t).reason, heat = b.mission.heat;
    t.hp = t.maxHp; assert.equal(say(), 'Not hurt enough'); t.hp = Math.floor(t.maxHp / 2); assert.equal(say(), 'Clear');
    b.enemies[1].cell = '3,5'; assert.equal(say(), 'His friends are near'); b.enemies[1].cell = '4,5'; assert.equal(say(), 'Clear'); t.tough = true; assert.equal(say(), 'He does not scare'); t.tough = false;
    t.cell = '2,6'; assert.equal(say(), 'Out of reach'); t.cell = '2,5';
    const e = s.command('go', t.id).record.events[0]; assert.deepEqual([e.type, t.alive, t.fled, t.evacuated, b.mission.heat], ['go', false, true, true, heat], 'he leaves, and nobody hears it');
    assert.equal(mate.alive, true);
  }
  { // One who left counts as one of theirs gone: the rest break when enough of them are; and he took his things with him.
    const s = fresh(), [b, , t] = set(s, ['2,2'], ['2,5', '5,6', '5,7']); for (const x of b.enemies) { x.tough = false; x.hp = 1; } for (const x of b.enemies.slice(1, b.enemies.length - 1)) { x.alive = false; x.hp = 0; }
    s.command('go', t.id); assert.ok(b.mission.routed || b.status === 'complete', 'the last of them does not stay for it alone');
  }
  { // Saved with both in it, it comes back exactly.
    const { run, fight: s } = nightShift(outing), b = s.battle; const n = { hold: 0, go: 0 };
    for (let k = 0; k < 14 && b.status === 'active' && !b.mission.police.arrived; k++) { for (const p of b.players.filter(p => p.alive)) { if (b.status !== 'active') break; s.command('select', p.id); const near = c => Math.min(...b.enemies.filter(e => e.alive).map(e => { const [x, y] = e.cell.split(',').map(Number), [u, v] = c.split(',').map(Number); return Math.abs(x - u) + Math.abs(y - v); })), to = [...routes(b, p).keys()].sort((x, y) => near(x) - near(y))[0];
      if (to && to !== p.cell) s.command('move', to); const g = b.enemies.find(e => goView(b, p, e).valid), h = b.enemies.find(e => holdView(b, p, e).valid), f = b.enemies.find(e => forecast(b, p, e).valid && (e.held || n.hold > 1)); if (g && s.command('go', g.id).ok) n.go++; else if (f) s.command('attack', f.id); else if (h && s.command('hold', h.id).ok) n.hold++; } if (b.status === 'active') s.command('end'); }
    assert.ok(n.hold > 0, JSON.stringify(n)); assert.deepEqual(R.restoreMission(content, run.active.config, JSON.parse(JSON.stringify(R.missionCheckpoint(s)))).snapshot(), s.snapshot());
  }
}

// The throw (v4.148): what stands loose on the full cover, once, three squares.
// It takes 1, guard first, and he does not walk this turn.
{
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'throw' }), fresh = () => nightShift(outing).fight;
  const set = (s, players, enemies) => { const b = s.battle; b.enemies.forEach((e, i) => { e.cell = enemies[i] ?? `${i + 3},7`; }); b.players.forEach((p, i) => { p.cell = players[i] ?? `${i + 3},0`; }); b.selectedId = b.players[0].id; b.plans = []; return [b, b.players[0], b.enemies[0]]; };
  const first = fresh().battle; assert.deepEqual([...first.loose].sort(), [...first.cover].filter(([, c]) => c.hardBlock).map(([c]) => c).sort(), 'one on every piece of full cover');
  {
    const s = fresh(), [b, u, t] = set(s, ['0,2'], ['2,2']), dice = b.rng, hp = t.hp; t.guard = 1; t.equipment = 'folding-knife';
    b.plans = [{ id: t.id, type: 'attack', target: u.id, path: ['1,2'], to: '1,2' }];
    assert.equal(threats(b).totals[u.id].attacks, 1, 'he is about to walk up and hit');
    assert.equal(threats(b, { id: t.id, halted: true }).totals[u.id], undefined, 'stopped where he is, he cannot');
    assert.equal(throwView(b, u, t).thing, '0,3'); const e = s.command('throw', t.id).record.events[0];
    assert.deepEqual([e.type, t.guard, t.hp, t.halted, b.rng, b.loose.includes('0,3')], ['throw', 0, hp, true, dice, false], 'the guard takes it, no dice, and it is gone');
    assert.ok(b.acted.includes(u.id) && !b.moved.includes(u.id), 'it is the Action, not the Move');
    const was = u.hp; s.command('end'); assert.deepEqual([t.halted, u.hp], [undefined, was], 'his turn went by; next round he walks again');
  }
  {
    const s = fresh(), [b, u, t] = set(s, ['0,2'], ['2,2']); t.guard = 0; t.hp = 1; const heat = b.mission.heat, e = s.command('throw', t.id).record.events[0];
    assert.deepEqual([e.down, t.alive, t.halted], [true, false, undefined], 'it can put him down'); assert.ok(b.mission.heat >= heat + 3, 'and that is heard too');
    assert.equal(throwView(b, u, b.enemies[1]).reason, 'Nothing to throw', 'once');
  }
  {
    const s = fresh(), [b, u, t] = set(s, ['0,2'], ['0,6']);
    for (const [at, to, reason] of [['0,2', '4,2', 'Out of range'], ['0,2', '0,4', 'Line blocked'], ['3,0', '3,2', 'Nothing to throw']]) { u.cell = at; t.cell = to; assert.equal(throwView(b, u, t).reason, reason); }
    u.cell = '0,2'; t.cell = '2,2'; b.players[1].cell = '1,2'; assert.equal(throwView(b, u, t).reason, 'Line blocked', 'never over a friend');
    t.cell = '4,2'; assert.equal(s.command('throw', t.id).ok, false); assert.deepEqual([b.acted.length, b.loose.length], [0, first.loose.length], 'a refused one costs nothing');
  }
  { // It is loud, like a shot: one nearer the police.
    const s = fresh(), [b, , t] = set(s, ['0,2'], ['2,2']); t.guard = 1; const heard = b.mission.heat; s.command('throw', t.id); assert.equal(b.mission.heat, heard + 1);
  }
  { // Saved with one thrown, it comes back exactly; saved before v4.148, it has none.
    const { run, fight: s } = nightShift(outing), b = s.battle; let thrown = 0;
    for (let n = 0; n < 12 && b.status === 'active' && !b.mission.police.arrived; n++) { for (const p of b.players.filter(p => p.alive)) { s.command('select', p.id); const to = [...routes(b, p).keys()].find(c => b.enemies.some(e => throwView(b, p, e, c).valid)); if (to && to !== p.cell) s.command('move', to); const t = b.enemies.find(e => throwView(b, p, e).valid); if (t && s.command('throw', t.id).ok) thrown++; } if (b.status === 'active') s.command('end'); }
    assert.ok(thrown > 0); assert.deepEqual(R.restoreMission(content, run.active.config, JSON.parse(JSON.stringify(R.missionCheckpoint(s)))).snapshot(), s.snapshot());
    const { loose, ...before } = run.active.config; assert.equal(loose, true); assert.equal('loose' in R.makeMission(content, before).snapshot(), false, 'an older save knows nothing of it');
  }
}

// The place joins in (v4.149, fight-module/ground.js): what is there to fall
// into, and the tram. Said before, no dice, and an older save knows none of it.
{
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'ground' }), config = nightShift(outing).run.active.config, at = ground => R.makeMission(content, { ...config, ground });
  const set = (s, players, enemies) => { const b = s.battle; b.players.forEach((p, i) => { p.cell = players[i] ?? `${i + 2},0`; }); b.enemies.forEach((e, i) => { e.cell = enemies[i] ?? `${i + 1},7`; e.guard = 1; }); b.selectedId = b.players[0].id; b.plans = []; return [b, b.players[0], b.enemies[0]]; };
  assert.equal(config.ground, outing.kit, 'a fight says where it is');
  // Down the steps, into the pit, into the trough: past the guard, back out where he stood, his next turn gone.
  for (const [ground, from, on, hole, kind, hp] of [['courtyard', '2,4', '2,5', '2,6', 'steps', 2], ['yard', '2,3', '1,3', '0,3', 'pit', 2], ['park', '2,4', '2,5', '2,6', 'trough', 1]]) {
    const s = at(ground), [b, u, t] = set(s, [from], [on]), was = t.hp, dice = b.rng, view = shoveView(b, u, t);
    assert.deepEqual([view.valid, view.hits, view.into, view.to, view.hpDamage, view.lost], [true, kind, hole, on, hp, true], ground);
    assert.ok(![...routes(b, u).keys()].includes(hole), 'nobody walks into it'); assert.ok(!b.cover.get(hole), 'and it hides nobody');
    b.plans = [{ id: t.id, type: 'attack', target: u.id, path: [], to: on }]; assert.equal(threats(b).totals[u.id].attacks, 1);
    assert.ok(s.command('shove', t.id).ok); assert.deepEqual([t.hp, t.guard, t.cell, b.rng], [was - hp, 1, on, dice], `${ground}: as it said`);
    assert.equal(threats(b).totals[u.id], undefined, 'he does nothing this turn'); const mine = u.hp; s.command('end'); assert.equal(u.hp, mine); assert.equal(t.lost, undefined, 'and only this turn');
  }
  { // The water: out of the fight, not dead, not lying there.
    const s = at('quay'), [b, u, t] = set(s, ['3,5'], ['4,5']), view = shoveView(b, u, t);
    assert.deepEqual([view.hits, view.into], ['water', '5,5']); s.command('shove', t.id); assert.deepEqual([t.alive, t.wet], [false, true]);
    assert.ok([...b.players, ...b.enemies].every(x => x.cell[0] !== '5' || x.wet) && !b.mission.police.cells?.some(c => c[0] === '5'), 'nobody starts or comes in from the harbour');
    assert.deepEqual(R.restoreMission(content, { ...config, ground: 'quay' }, JSON.parse(JSON.stringify(R.missionCheckpoint(at('quay'))))).snapshot(), at('quay').snapshot());
  }
  { // The tram goes when round 1 ends: whoever is on the rails is off them, unhurt, and has no turn.
    const s = at('street'), [b, u, t] = set(s, ['1,4'], ['3,5']), hp = [u.hp, t.hp]; assert.deepEqual([b.place.leaves, b.round], [1, 1]);
    const e = s.command('end').record.events.find(e => e.type === 'tram'); assert.deepEqual([e.waits, e.jumps.map(j => j.id)], [null, [u.id, t.id]]);
    for (const x of [u, t]) assert.ok(![4, 5].includes(rowOf(x.cell)), `${x.id} is off the rails`);
    assert.equal(t.hp, hp[1]); assert.ok(b.moved.includes(u.id) && b.acted.includes(u.id), 'ours loses the turn too'); assert.equal(b.place.leaves, 3);
    assert.ok(!s.command('end').record.events.some(e => e.type === 'tram'), 'not in round 2'); if (b.status === 'active') assert.ok(s.command('end').record.events.some(e => e.type === 'tram'), 'and again in round 3');
  }
  { // Somebody lying on the rails: it rings and waits.
    const s = at('street'), [b, u, t] = set(s, ['1,4'], ['3,5']); b.enemies[1].alive = false; b.enemies[1].cell = '2,4';
    const e = s.command('end').record.events.find(e => e.type === 'tram'); assert.deepEqual([e.waits, e.jumps, u.cell], [b.enemies[1].id, [], '1,4']); assert.equal(b.place.leaves, 2); assert.ok(t);
  }
  { const { ground, ...before } = config, b = R.makeMission(content, before).battle; assert.equal(b.place, undefined); assert.ok(b.cover.get('2,6') || !at(ground).battle.cover.get('2,6'), 'an older save keeps its board'); }
}

// A getaway job: the yard van. The crew are deep in, the way out is behind them.
{
  const { outing } = actOne('pickup-yard-van', 'linjat_yard', { nonce: 'getaway' });
  assert.equal(outing.goal, 'getaway');
  assert.equal(outing.kit, 'yard');
  const { run, fight } = nightShift(outing), b = fight.battle;
  assert.ok(b.players.every(p => rowOf(p.cell) === 5), 'a getaway: the crew stand where it went bad');
  assert.ok(b.enemies.every(e => rowOf(e.cell) < 5), 'and they stand between them and the exit');
  assert.match(missionCue(b, coordinate).goal, /^Get everyone out/);
  // v4.89: one of them carries the take, the first who is not the protagonist,
  // and carrying slows them; everyone else, Aatami included, moves the usual 4.
  const carrier = b.players.find(p => p.carrying), others = b.players.filter(p => !p.carrying);
  assert.ok(carrier && b.players.filter(p => p.carrying).length === 1, 'exactly one of them carries it');
  assert.equal(carrier.id, R.carrierOf(b.players.map(p => p.id), 'aatami'), 'the first who is not Aatami');
  assert.notEqual(carrier.id, 'aatami', 'Aatami never carries it');
  const far = u => Math.max(...[...routes(b, u).values()].map(path => path.length));
  assert.equal(far(carrier), R.RULES.carryReach, 'the carrier moves carryReach tiles');
  assert.ok(R.RULES.carryReach < 4 && others.every(p => far(p) === 4), 'fewer than the others, who move 4');
  b.players.forEach((p, i) => { p.cell = `${i + 1},0`; });
  for (const p of [...b.players]) {
    assert.ok(fight.command('select', p.id).ok);
    assert.ok(fight.command('extract').ok);
  }
  assert.equal(b.result, 'win', 'everyone out is the win');
  assert.ok(b.enemies.some(e => e.alive), 'and nobody had to be beaten');
  R.settle(run, fight);
  assert.equal(run.last.title, 'Everyone got out');
  assert.equal(O.outingLines(campaign().outing)[0], 'Everyone got out of the Linjat service yard.');
}

// A real, unmodified fight opening, played through the board's own commands.
{
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'played' });
  const { run, config, fight } = nightShift(outing), b = fight.battle;
  for (let guard = 0; b.status === 'active' && guard < 40; guard += 1) {
    for (const p of b.players.filter(u => u.alive)) {
      if (b.status !== 'active') break;
      fight.command('select', p.id);
      if (b.enemies.some(e => e.alive && fight.command('attack', e.id).ok)) continue;
      const goal = b.enemies.find(e => e.alive);
      const [gx, gy] = goal.cell.split(',').map(Number);
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (fight.command('move', `${gx + dx},${gy + dy}`).ok) break;
      b.enemies.some(e => e.alive && fight.command('attack', e.id).ok);
    }
    if (b.status !== 'active') break;
    if (b.mission.police.arrived) fight.command('police', 'BACK_OFF');
    else fight.command('end');
  }
  assert.equal(b.status, 'complete', 'the fight ends');
  assert.deepEqual(R.restoreMission(content, config, R.missionCheckpoint(fight)).snapshot(), fight.snapshot(), 'a reload replays the whole fight, police answer included');
  assert.ok(R.settle(run, fight));
  console.log(`  a played opening: ${b.result} (${b.mission.end}) in ${b.round} rounds · pressure ${b.mission.heat} · ${b.mission.routed ? 'they ran' : 'no rout'} · police ${b.mission.police.arrived ? 'came' : 'did not come'}`);
}

// ── a place at its hottest starts a round from the police (v4.94) ──────────
{
  assert.deepEqual([0, 1, 2, 3].map(R.startHeat), [0, 1, 2, 5], 'heat 0-2 start where they are; heat 3 starts at 5 of 6');
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { heat: 3, nonce: 'hot' });
  assert.equal(outing.heat, 3, 'the outing keeps Act I\'s own heat');
  const { fight } = nightShift(outing);
  assert.equal(fight.battle.mission.heat, 5, 'and the fight starts at 5');
  assert.equal(R.RULES.policeAt - fight.battle.mission.heat, 1, 'one step from the police');
}

// ── a road fight is an outing too (§6.4 step 2, v4.77) ────────────────────
{
  const roadEvents = read('../../content/road-events-v1.json');
  const event = roadEvents.events.find(e => e.id === 'road-retaliation-mccormick');
  const battleId = event.choices.find(c => c.id === 'stand').effects.find(e => e.startsWith('start-battle:')).split(':')[1];
  const state = createState(content);
  state.scheduleIndex = 12;
  state.recruited = ['crew-slot-runner', 'crew-slot-muscle'];
  state.deployed = [...state.recruited];
  const authored = content.battles.find(b => b.id === battleId);
  const team = fighters(state, crewData);
  const staged = stageFight(authored, roadFightStage({ from: 'kurvi', to: 'karhupuisto' }, event, state.scheduleIndex, places), places, team.map(m => m.name));
  const outing = O.roadOuting(state, event, staged, team.slice(0, authored.player_deployed).map(m => m.id), { nonce: 'road', when: 'DAY 7 · NIGHT' });
  assert.equal(outing.kind, 'road');
  assert.equal(outing.road, event.id);
  assert.equal(outing.door, null, 'a road fight has no door');
  assert.equal(outing.goal, 'fight', 'a road fight is always a fight');
  assert.equal(outing.battle, battleId);
  assert.ok(outing.place && outing.rivals.length >= 2, 'staged where it happened, against its people');
  assert.equal(outing.by, event.by ?? null, 'by the family that came for you');
  state.outing = outing;
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  const { run, fight } = nightShift(outing);
  const b = fight.battle;
  assert.equal(b.mission.goal, 'fight', 'Night Shift plays it as a fight');
  assert.ok(b.enemies.filter(e => e.rival).length >= 2, 'the people who came for you are on the board');
  assert.ok(fight.command('withdraw').ok, 'Withdraw is there in a road fight too');
  assert.ok(R.settle(run, fight));
  const camp = campaign();
  assert.equal(camp.outing.status, 'settled');
  assert.equal(camp.outing.end, 'withdraw', 'and it comes back to Act I once, as a road fight');
  assert.equal(camp.outing.kind, 'road');
}

// ── a mission battle is an outing too (§6.4 step 5, v4.79) ────────────────
{
  const { placeAt } = await import('../js/v3/places.js?v=2');
  const encounterOf = id => content.encounters.find(e => e.id === id);
  const missionOf = id => content.missions.find(m => m.id === id);
  for (const [encId, choiceId, kit, names] of [['enc-bear-path', 'hold-path', 'park', /Rinne|Leko/], ['enc-courtyard-last-call', 'take-positions', 'courtyard', /Kettunen|Peltola|Haddad/]]) {
    const encounter = encounterOf(encId);
    const battleId = encounter.choices.find(c => c.id === choiceId).effects.find(e => e.startsWith('start-battle:')).split(':')[1];
    const authored = content.battles.find(b => b.id === battleId);
    const place = placeAt(places, authored.location_anchor_id);
    assert.ok(place, `${battleId} has a fight place at ${authored.location_anchor_id}`);
    const state = createState(content);
    state.scheduleIndex = 10;
    state.recruited = ['crew-slot-runner', 'crew-slot-muscle', 'crew-slot-wheels'];
    state.deployed = [...state.recruited];
    const team = fighters(state, crewData);
    const staged = { ...authored, place: { anchor: authored.location_anchor_id, name: place.name, way_out: place.way_out, kit: place.kit, by: null, side: 'them' } };
    const outing = O.missionOuting(state, encounter, encounter.mission_id, staged, team.slice(0, authored.player_deployed).map(m => m.id), { nonce: 'mission', when: 'DAY 6 · NIGHT' });
    assert.equal(outing.kind, 'mission');
    assert.equal(outing.mission, encounter.mission_id);
    assert.equal(outing.door, null, 'a mission battle has no door');
    assert.equal(outing.goal, 'fight', 'a mission battle is a fight');
    assert.equal(outing.kit, kit, `${encId} is fought in the ${kit}, its own place`);
    assert.ok(outing.rivals.length === authored.opponents.length && outing.rivals.every(r => names.test(r.name)), 'against the battle\'s own, authored people');
    // The board's stakes, read the same way (battle.js resultEffects).
    const mission = missionOf(encounter.mission_id);
    assert.deepEqual(O.missionStakes(mission, 'win'), mission.success_effects);
    assert.deepEqual(O.missionStakes(mission, 'withdraw'), mission.partial_effects, 'pulling out is the mission\'s partial');
    assert.deepEqual(O.missionStakes(mission, 'loss'), mission.failure_effects);
    state.outing = outing;
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    const { run, fight } = nightShift(outing);
    const b = fight.battle;
    assert.equal(b.mission.goal, 'fight', 'Night Shift plays it as a fight');
    assert.ok(b.enemies.filter(e => e.rival).every(e => names.test(e.name)), 'the authored people are on the board');
    // Someone hurt who gets out: the courtyard receipts leave them critical.
    const hurt = b.players.find(p => p.id !== content.protagonist?.id);
    hurt.hp = 1;
    assert.ok(fight.command('withdraw').ok, 'Withdraw is there in a mission battle too');
    assert.ok(R.settle(run, fight));
    const camp = campaign();
    assert.equal(camp.outing.status, 'settled');
    assert.equal(camp.outing.kind, 'mission', 'and it comes back to Act I once, as a mission battle');
    assert.equal(camp.outing.end, 'withdraw');
    const status = camp.crewStatus[hurt.id];
    if (battleId === 'battle-courtyard-3v3') assert.equal(status.status, 'critical', `the courtyard receipts leave ${hurt.id} critical`);
    else assert.equal(status.status, 'wounded', 'only the courtyard receipts leave anyone critical');
  }
}

// Reopening a settled fight, or one from another campaign, is refused.
{
  localStorage.removeItem(R.OUTING_SAVE_KEY);
  assert.throws(() => R.loadRun(null, content), /already settled/);
  search = '?campaign=1&outing=not-a-fight';
  assert.throws(() => R.loadRun(null, content), /not in this campaign/);
}

// v4.87, the place remembers: what a set's earlier fights left, and an
// outing carries it to Night Shift.
{
  const s = createState(content);
  assert.deepEqual(O.placeMarks(s, 'courtyard'), { fights: 0, police: false, hurt: false }, 'a new campaign: nothing in any set');
  s.battleHistory = [
    { source: 'c19-night-shift', kit: 'courtyard', end: 'win', hurt: 0 },
    { source: 'c19-night-shift', kit: 'courtyard', end: 'police', hurt: 2 },
    { source: 'c19-night-shift', kit: 'quay', end: 'police', hurt: 1 },
    { source: 'c19-night-shift', end: 'police', hurt: 1 },
    { source: 'c17-night-shift', kit: 'courtyard', hurt: 1 },
  ];
  assert.deepEqual(O.placeMarks(s, 'courtyard'), { fights: 2, police: true, hurt: true }, 'two fights in the courtyard, one ended by the police, someone hurt');
  assert.deepEqual(O.placeMarks(s, 'yard'), { fights: 0, police: false, hurt: false }, 'a fight elsewhere, or one recorded before sets were, leaves this set clean');
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: 'marks' });
  assert.deepEqual(outing.marks, { fights: 0, police: false, hurt: false }, 'every outing carries its set\'s marks');
}

// ── one outing, one result (v4.100, design/STATE_MACHINES.md M1) ─────────
// The outing's life is a declared table: open → settled → paid, or open →
// fought on the board. Before v4.100 a fight could be both: begun in Night
// Shift, fought on the board after Back, then finished in Night Shift after
// Forward. Its receipt fell through to the C.17 branch and hurt and aged the
// crew a second time.
{
  assert.deepEqual(O.OUTING.states, ['none', 'open', 'settled']);
  const s = {};
  assert.equal(O.moveOuting(s, 'settle', { id: 'x' }).ok, false, 'nothing to settle');
  assert.ok(O.moveOuting(s, 'open', { outing: { id: 'a', status: 'open' } }).ok);
  assert.equal(O.moveOuting(s, 'open', { outing: { id: 'b', status: 'open' } }).ok, false, 'one outing at a time');
  assert.equal(O.moveOuting(s, 'settle', { id: 'b' }).ok, false, 'a receipt for another outing is refused');
  assert.equal(O.moveOuting(s, 'pay').ok, false, 'an open fight is not paid');
  assert.ok(O.moveOuting(s, 'settle', { id: 'a' }).ok);
  assert.equal(s.outing.status, 'settled');
  assert.equal(O.moveOuting(s, 'board').ok, false, 'a settled fight is not fought again on the board');
  assert.ok(O.moveOuting(s, 'pay').ok);
  assert.equal(s.outing, null, 'paid, and gone');

  // Begun in Night Shift and saved mid-fight, as ui.js deploy() saves it.
  const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { crew: ['crew-slot-runner', 'crew-slot-muscle', 'crew-slot-watcher'], nonce: 'twice' });
  const { run, fight } = nightShift(outing);
  run.active.checkpoint = R.missionCheckpoint(fight);
  localStorage.setItem(R.OUTING_SAVE_KEY, JSON.stringify(run));
  // Back to Kallio: the device fights it on the board instead (app.js fightOutingOnBoard).
  const kallio = campaign();
  assert.ok(O.moveOuting(kallio, 'board').ok, 'the board takes an open fight');
  localStorage.setItem(SAVE_KEY, JSON.stringify(kallio));
  const before = JSON.stringify(campaign());
  // Forward to Night Shift: the saved fight is not resumed.
  assert.throws(() => R.loadRun(localStorage.getItem(R.OUTING_SAVE_KEY), content), /already settled/, 'a fight fought on the board is not resumed');
  // A Night Shift tab still holding it finishes it anyway: the campaign takes nothing.
  assert.ok(fight.command('withdraw').ok);
  assert.ok(R.settle(run, fight), 'Night Shift closes its own run');
  assert.equal(run.last.campaignApplied, false, 'and says Kallio will not see it');
  assert.equal(JSON.stringify(campaign()), before, 'no wound, arrest, age or history written twice');
}

// ── the way out (v4.109, FIGHT_BRIEF.md §5) ────────────────────────────────
// One of yours offers it, they take it when they have had enough, and nobody
// needs a die to know which: the button says it first.
{
  const fresh = (id, anchor, more) => { const { outing } = actOne(id, anchor, { nonce: `way-${id}`, ...more }), { run, fight } = nightShift(outing); return { run, fight, b: fight.battle, m: fight.battle.mission }; };
  const drop = (b, id) => { const e = b.enemies.concat(b.players).find(p => p.id === id); e.hp = 0; e.alive = false; };
  const { run, fight, b, m } = fresh('hit-courtyard-ledger', 'torkkelinmaki');
  const tough = b.enemies.find(e => e.tough), others = b.enemies.filter(e => !e.tough), up = b.players.find(p => p.id === 'crew-slot-runner');
  assert.deepEqual(R.wayOut(b), { takes: false, score: 0, need: R.RULES.wayOut, why: { down: 0, fewer: 0, police: 0, ours: 0 } });

  // Refused: nothing happens and nothing is spent.
  const before = JSON.stringify(fight.snapshot()), asked = fight.history.length;
  assert.equal(fight.command('offer').ok, false, 'nobody walks from a fight they are not losing');
  assert.equal(JSON.stringify(fight.snapshot()), before); assert.equal(fight.history.length, asked);

  drop(b, others[0].id);
  assert.equal(R.wayOut(b).score, 2, 'one of them down, and fewer than you');
  m.police.afterRound = b.round; assert.equal(R.wayOut(b).takes, true, 'and hearing the police is enough');
  m.police.arrived = true; assert.equal(R.wayOut(b).takes, false, 'nobody bargains with the police in the yard');
  m.police.arrived = false; m.police.afterRound = null;
  others[0].alive = true; others[0].hp = 4; drop(b, tough.id);
  assert.equal(R.wayOut(b).takes, true, 'the tough one weighs two');
  drop(b, up.id); assert.equal(R.wayOut(b).takes, false, 'not while one of yours is on the ground');
  up.alive = true; up.hp = up.maxHp;

  fight.command('select', up.id);
  const dice = b.rng, done = fight.command('offer');
  assert.ok(done.ok); assert.equal(b.rng, dice, 'no die is rolled for it');
  assert.deepEqual([b.status, b.result, m.end, m.routed], ['complete', 'win', 'walk', false]);
  assert.ok(b.enemies.every(e => e.evacuated && !e.alive), 'the fallen go with them');
  assert.ok(b.players.every(p => p.home));
  assert.ok(R.settle(run, fight));
  assert.equal(run.last.title, 'They walked away');
  const after = campaign().outing, template = templateOf(doors, 'hit-courtyard-ledger');
  assert.deepEqual([after.status, after.result, after.end], ['settled', 'win', 'walk']);
  assert.deepEqual(O.outingLines(after), ['They took the way out, and their own with them. A Torkkelinmäki courtyard is yours.']);
  assert.deepEqual(doorFightEffects(doors, after.door, after.result), template.fight.win, 'the job is done, and pays as done');
  assert.deepEqual(O.outingSpoils(after, id => content.equipment.find(e => e.id === id)?.kind), [], 'but what they carried goes with them');

  // Getting away with something: they let everybody through.
  const away = fresh('pickup-yard-van', templateOf(doors, 'pickup-yard-van').anchors?.[0] ?? 'torkkelinmaki');
  for (const e of away.b.enemies.slice(0, -1)) drop(away.b, e.id);
  away.m.police.afterRound = away.b.round;
  assert.ok(R.wayOut(away.b).takes); assert.ok(away.fight.command('offer').ok);
  assert.deepEqual([away.b.result, away.m.end], ['win', 'walk']); assert.ok(away.b.players.every(p => p.extracted));
  R.settle(away.run, away.fight); assert.equal(away.run.last.title, 'They let you through');
  assert.match(O.outingLines(campaign().outing)[0], /^They let you through\. Everyone got out of /);
}
// Played for real, a fight that ends this way comes back from its save.
{
  let walked = 0;
  for (let n = 0; n < 40 && walked < 3; n++) {
    const { outing } = actOne('hit-courtyard-ledger', 'torkkelinmaki', { nonce: `walk-${n}` }), { run, fight } = nightShift(outing), b = fight.battle;
    for (let i = 0; i < 40 && b.status === 'active' && !b.mission.police.arrived; i++) {
      for (const p of b.players.filter(p => p.alive)) {
        fight.command('select', p.id); if (fight.command('offer').ok) break;
        const shots = () => b.enemies.some(e => e.alive && fight.command('attack', e.id).ok);
        if (!shots()) { const near = [...routes(b, p).keys()].sort((x, y) => Math.min(...b.enemies.filter(e => e.alive).map(e => Math.abs(rowOf(e.cell) - rowOf(x)) + Math.abs(+e.cell[0] - +x[0]))) - Math.min(...b.enemies.filter(e => e.alive).map(e => Math.abs(rowOf(e.cell) - rowOf(y)) + Math.abs(+e.cell[0] - +y[0]))))[0]; if (near && near !== p.cell) fight.command('move', near); shots(); }
      }
      if (b.status === 'active') fight.command('end');
    }
    if (b.mission.end !== 'walk') continue;
    walked++;
    const back = R.restoreMission(content, run.active.config, JSON.parse(JSON.stringify(R.missionCheckpoint(fight))));
    assert.equal(JSON.stringify(back.snapshot()), JSON.stringify(fight.snapshot()), 'the same fight, move for move');
  }
  assert.ok(walked, 'and it does happen in play');
}

console.log('C.19 outing v4.78: a job per fight (5 doors fight, 4 get away), road fights and both mission battles as outings, they break and run, Withdraw in every fight, the police announced and answered with Act I\'s two postures, arrests through Act I, Aatami never taken, and the receipt once — passed.');
