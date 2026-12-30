// How Act I's fights play (ROADMAP.md G1). A measuring instrument, never a
// gate: every Act I fight (the door fights, the road fights, the two mission
// battles) played through Night Shift's own commands by simple policies, over
// seeds and the place's starting heat. It prints one JSON row per fight,
// heat (0, 2 and 3) and policy: win/withdraw/loss rates, rounds, HP lost,
// average downs, the percentage of fights with a down, rout and police rates.
//
//   node web/tools/fight-balance.mjs              # the table, 12 seeds
//   SEEDS=30 node web/tools/fight-balance.mjs     # more seeds
//   TRACE=door:hit-courtyard-ledger POLICY=careful node web/tools/fight-balance.mjs   # one fight's log
//
// Policies: `fight` closes on the nearest rival and swings (the floor a
// careless player reaches); `run` heads for the exit row and extracts (a
// getaway's obvious line); `careful` reads the rivals' plans (ROADMAP §5): it
// strikes the tough first, steps where no plan is aimed, and braces when a
// plan will land. If the floor wins everything at no cost, the fight has no
// decision in it; that was the 2026-10-25 reading. If careful does no better
// than careless, thinking does not pay. `focused` puts everyone on one rival,
// the tough first; `escort` (getaways) moves the one carrying the take first
// and sends the others at whoever plans to hit them.
//
//   RULES='{"rout":0.667,"policeAt":7}' node web/tools/fight-balance.mjs   # try a lever
import fs from 'node:fs';

const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
let search = '';
globalThis.location = { get search() { return search; } };

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url)));
const content = read('../../content/era1-slice-v1.json');
const places = read('../../content/places-v1.json');
const doors = read('../../content/doors-v1.json');
const roadEvents = read('../../content/road-events-v1.json');
const { createState, SAVE_KEY, fighters } = await import('../js/v3/state.js?v=29');
const { stageFight, doorFightStage, roadFightStage, placeAt } = await import('../js/v3/places.js?v=2');
const { templateOf } = await import('../js/v3/doors.js?v=23');
const O = await import('../js/v3/outing.js?v=18');
const R = await import('../crew-run/run.js?v=45');
const { threats, routes, forecast } = await import('../fight-module/tactics.js?v=18');
const { next, ORDERS } = await import('../fight-module/brain.js?v=5');
if (process.env.RULES) Object.assign(R.RULES, JSON.parse(process.env.RULES));
// LAYS='{"park":{"hard":[["0,3"]],"low":[]}}': try another arrangement of a place's cover (fight-module/ground.js LAY).
if (process.env.LAYS) Object.assign((await import('../fight-module/ground.js?v=2')).LAY, JSON.parse(process.env.LAYS));
const { nameFrom } = await import('../../people/roster.mjs?v=1');
const crewData = { content, crew: new Map(content.crew.map(c => [c.id, { ...c, name: c.name ?? nameFrom(c.id) }])) };
const rowOf = cell => Number(cell.split(',')[1]);

let kit = null;
function nightShift(outing) {
  kit = outing.kit;
  search = `?campaign=1&outing=${outing.id}&arena=${outing.kit}`;
  localStorage.removeItem(R.OUTING_SAVE_KEY);
  const run = R.loadRun(localStorage.getItem(R.OUTING_SAVE_KEY), content);
  return R.makeMission(content, R.launch(run));
}
function baseState(heat, anchor) {
  const state = createState(content);
  state.scheduleIndex = 15;
  state.recruited = ['crew-slot-runner', 'crew-slot-muscle', 'crew-slot-wheels'];
  state.deployed = [...state.recruited];
  if (anchor) state.pressure[anchor] = heat;
  // KNOW='{"skills":["wall"],"perks":{"speed":1},"gear":["pipe"],"who":1}': the first `who` hires have learned this.
  const know = JSON.parse(process.env.KNOW || '{}'), who = state.recruited.slice(0, know.who ?? 1);
  for (const id of who) { if (know.skills) state.crewSkills[id] = know.skills; if (know.perks) state.crewPerks[id] = know.perks; }
  for (const id of know.gear ?? []) state.equipment.push({ id, condition: 'good' });
  if (know.gun) state.carry = { [who[0]]: know.gun };
  return state;
}
// Policy: close on the nearest rival and swing; answer the police by backing off.
function fightPolicy(fight) {
  const b = fight.battle;
  for (const p of b.players.filter(u => u.alive)) {
    if (b.status !== 'active') return;
    fight.command('select', p.id);
    if (b.enemies.some(e => e.alive && fight.command('attack', e.id).ok)) continue;
    const goal = b.enemies.find(e => e.alive); if (!goal) return;
    const [gx, gy] = goal.cell.split(',').map(Number);
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (fight.command('move', `${gx + dx},${gy + dy}`).ok) break;
    b.enemies.some(e => e.alive && fight.command('attack', e.id).ok);
  }
}
// Policy: a getaway — everyone heads for row 0 and extracts; swing only if blocked.
function runPolicy(fight) {
  const b = fight.battle;
  for (const p of b.players.filter(u => u.alive && !u.evacuated)) {
    if (b.status !== 'active') return;
    fight.command('select', p.id);
    if (rowOf(p.cell) === 0 && fight.command('extract').ok) continue;
    const [x, y] = p.cell.split(',').map(Number);
    let moved = false;
    for (let ty = 0; ty < y && !moved; ty += 1) for (const tx of [x, x - 1, x + 1, x - 2, x + 2]) if (fight.command('move', `${tx},${ty}`).ok) { moved = true; break; }
    if (rowOf(p.cell) === 0 && fight.command('extract').ok) continue;
    b.enemies.some(e => e.alive && fight.command('attack', e.id).ok);
  }
}
// Policy: careful. The tough first (it weighs double toward their rout), then
// the most hurt; a fighter steps to the cell the plans hurt least, from which
// it can strike if it can; a fighter a plan will still hit braces instead.
// In a getaway it heads south the same way and extracts.
function carefulPolicy(fight) {
  const b = fight.battle, getaway = b.mission.goal === 'getaway';
  const harm = (id, cell) => { const t = threats(b, cell ? { id, cell } : null).totals[id]; return t ? t.hp * 2 + t.guard : 0; };
  for (const p of b.players.filter(u => u.alive && !u.evacuated)) {
    if (b.status !== 'active') return;
    fight.command('select', p.id);
    if (getaway && rowOf(p.cell) === 0 && fight.command('extract').ok) continue;
    const order = b.enemies.filter(e => e.alive).sort((a, c) => (c.tough ? 1 : 0) - (a.tough ? 1 : 0) || a.hp - c.hp);
    if (!getaway && order.some(e => fight.command('attack', e.id).ok)) continue;
    const goal = order[0], score = cell => getaway
      ? rowOf(cell) * 2 + harm(p.id, cell) * 1.5
      : (goal && order.some(e => forecast(b, p, e, cell).valid) ? -10 : 0) + (goal ? Math.abs(goal.cell.split(',')[0] - cell.split(',')[0]) + Math.abs(rowOf(goal.cell) - rowOf(cell)) : 0) + harm(p.id, cell) * 1.5;
    const best = [...routes(b, p).keys()].sort((a, c) => score(a) - score(c))[0];
    if (best && best !== p.cell) fight.command('move', best);
    if (getaway && rowOf(p.cell) === 0 && fight.command('extract').ok) continue;
    if (!getaway && order.some(e => fight.command('attack', e.id).ok)) continue;
    if (harm(p.id) > 0 && fight.command('brace').ok) continue;
    b.enemies.some(e => e.alive && fight.command('attack', e.id).ok);
  }
}
// Policy: escort (a getaway). The one carrying the take moves first, south by
// the cells the plans hurt least, and extracts; then each of the others goes
// for whichever rival's plan still hits the carrier (into reach, then a
// swing), and heads south carefully once nobody is after the carrier.
function escortPolicy(fight) {
  const b = fight.battle;
  if (b.mission.goal !== 'getaway') return carefulPolicy(fight);
  const harm = (id, cell) => { const t = threats(b, cell ? { id, cell } : null).totals[id]; return t ? t.hp * 2 + t.guard : 0; };
  const south = p => {
    const best = [...routes(b, p).keys()].sort((a, c) => (rowOf(a) * 2 + harm(p.id, a) * 1.5) - (rowOf(c) * 2 + harm(p.id, c) * 1.5))[0];
    if (best && best !== p.cell) fight.command('move', best);
    if (rowOf(p.cell) === 0) fight.command('extract');
  };
  const carrier = b.players.find(p => p.carrying && p.alive && !p.evacuated);
  if (carrier) { fight.command('select', carrier.id); if (!(rowOf(carrier.cell) === 0 && fight.command('extract').ok)) south(carrier); }
  for (const p of b.players.filter(u => u.alive && !u.evacuated && !u.carrying)) {
    if (b.status !== 'active') return;
    fight.command('select', p.id);
    if (rowOf(p.cell) === 0 && !carrier?.alive) { fight.command('extract'); continue; }
    const after = carrier?.alive && !carrier.evacuated ? threats(b).views.filter(v => v.valid && v.type === 'attack' && v.target === carrier.id).map(v => b.enemies.find(e => e.id === v.id)).filter(Boolean) : [];
    if (!after.length) { south(p); continue; }
    if (after.some(e => fight.command('attack', e.id).ok)) continue;
    const reach = [...routes(b, p).keys()].filter(c => after.some(e => forecast(b, p, e, c).valid)).sort((a, c) => harm(p.id, a) - harm(p.id, c));
    if (reach.length) { fight.command('move', reach[0]); after.some(e => fight.command('attack', e.id).ok); }
    else south(p);
  }
}
// Policy: focused. Careless, except that everyone goes for the same rival,
// the tough first: the plan a careful player makes when time is heat and
// bracing only buys the police another round.
function focusedPolicy(fight) {
  const b = fight.battle;
  for (const p of b.players.filter(u => u.alive)) {
    if (b.status !== 'active') return;
    fight.command('select', p.id);
    const order = b.enemies.filter(e => e.alive).sort((a, c) => (c.tough ? 1 : 0) - (a.tough ? 1 : 0) || a.hp - c.hp);
    if (order.some(e => fight.command('attack', e.id).ok)) continue;
    const goal = order[0]; if (!goal) return;
    const near = [...routes(b, p).keys()].filter(c => forecast(b, p, goal, c).valid);
    const step = near.length ? near[0] : [...routes(b, p).keys()].sort((a, c) => { const d = x => { const [gx, gy] = goal.cell.split(',').map(Number), [cx, cy] = x.split(',').map(Number); return Math.abs(gx - cx) + Math.abs(gy - cy); }; return d(a) - d(c); })[0];
    if (step && step !== p.cell) fight.command('move', step);
    order.some(e => fight.command('attack', e.id).ok);
  }
}
// Policy: the way out (v4.109). Any of the above, but whoever still has an
// Action offers it the moment the other side would take it.
const offering = policy => fight => {
  const b = fight.battle, offer = () => b.status === 'active' && R.wayOut(b).takes && b.players.some(p => p.alive && !p.evacuated && !b.acted.includes(p.id) && fight.command('select', p.id).ok && fight.command('offer').ok);
  if (offer()) return;
  const command = fight.command, eager = { ...fight, command: (type, value) => { const r = command(type, value); if (r.ok && type === 'attack') offer(); return r; } };
  policy(eager);
};
// Policy: thinking. Each fighter weighs every square they can reach and every
// thing they can do from it by what it leaves behind: harm done, whose plan is
// broken, and what the plans that still stand would do to the crew. `thinking`
// has the shove, `thinking-hands-off` is the same head without it: the
// difference between the two is what the shove is worth.
const TALLY = process.env.TALLY ? {} : null, FEAR = Number(process.env.FEAR ?? 1);
if (process.env.ORDER) for (const [k, v] of Object.entries(JSON.parse(process.env.ORDER))) Object.assign(ORDERS[k], v);   // try an order's numbers
const thinking = (canShove, order = null) => fight => {
  const b = fight.battle; let plan;
  for (let n = 0; n < 24 && (plan = next(b, { canShove, canHold: canShove && fight.hold !== false, ...(order ? { order } : { fear: FEAR, close: .25, hurry: 0 }) })); n += 1) {
    fight.command('select', plan.id); const ok = fight.command(plan.type, plan.value).ok;
    if (TALLY && plan.type !== 'move') { const k = `${canShove ? 'with' : 'without'}:${ok ? plan.type : 'refused'}`; TALLY[k] = (TALLY[k] ?? 0) + 1; const h = ok && plan.type === 'shove' && fight.history.at(-1).events[0].view.hits; if (h) TALLY[`shove: ${h}`] = (TALLY[`shove: ${h}`] ?? 0) + 1; } if (!ok) break;
  }
};
function play(outing, policy) {
  const fight = nightShift(outing), b = fight.battle;
  const hp0 = b.players.reduce((n, p) => n + p.hp, 0);
  for (let guard = 0; b.status === 'active' && guard < 40; guard += 1) {
    policy(fight);
    if (b.status !== 'active') break;
    if (b.mission.police.arrived && !b.mission.police.resolved) fight.command('police', 'BACK_OFF');
    else fight.command('end');
    if (TALLY) for (const e of fight.history.at(-1)?.events ?? []) if (e.type === 'tram') { const add = (k, n = 1) => { TALLY[k] = (TALLY[k] ?? 0) + n; }; add('tram'); if (e.waits) add('tram waits'); for (const j of e.jumps) add(b.players.some(p => p.id === j.id) ? 'tram: ours' : 'tram: theirs'); }
  }
  const hp1 = b.players.reduce((n, p) => n + Math.max(0, p.alive || p.evacuated ? p.hp : 0), 0);
  return { result: b.result, end: b.mission.end, rounds: b.round, routed: b.mission.routed, walked: b.mission.end === 'walk', police: b.mission.police.arrived, hpLost: hp0 - hp1, downs: b.players.filter(p => p.wasDown || p.taken || (!p.alive && !p.evacuated)).length, stuck: b.status === 'active' };
}

const fights = [];
for (const t of doors.templates.filter(t => t.fight)) {
  const anchor = t.anchors?.[0] ?? 'torkkelinmaki';
  fights.push({ name: `door:${t.id}`, goal: t.fight.goal, make: (heat, nonce) => {
    const state = baseState(heat, anchor);
    const encounter = { id: `door-15-${t.id}`, door: t.id, anchor_override_id: anchor };
    const team = fighters(state, crewData);
    const authored = content.battles.find(b => b.id === t.fight.battle);
    const staged = stageFight(authored, doorFightStage(encounter, t), places, team.map(m => m.name));
    const outing = O.doorOuting(state, encounter, staged, team.slice(0, authored.player_deployed).map(m => m.id), { nonce, goal: t.fight.goal });
    state.outing = outing; localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return outing; } });
}
for (const ev of roadEvents.events.filter(e => e.choices?.some(c => c.effects?.some(x => String(x).startsWith('start-battle:'))))) {
  fights.push({ name: `road:${ev.id}`, goal: 'fight', make: (heat, nonce) => {
    const state = baseState(heat, 'karhupuisto');
    const battleId = ev.choices.flatMap(c => c.effects ?? []).find(x => String(x).startsWith('start-battle:')).split(':')[1];
    const team = fighters(state, crewData);
    const authored = content.battles.find(b => b.id === battleId);
    const staged = stageFight(authored, roadFightStage({ from: 'kurvi', to: 'karhupuisto' }, ev, state.scheduleIndex, places), places, team.map(m => m.name));
    const outing = O.roadOuting(state, ev, staged, team.slice(0, authored.player_deployed).map(m => m.id), { nonce });
    state.outing = outing; localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return outing; } });
}
for (const [encId, choice] of [['enc-bear-path', 'hold-path'], ['enc-courtyard-last-call', 'take-positions']]) {
  fights.push({ name: `mission:${encId}`, goal: 'fight', make: (heat, nonce) => {
    const encounter = content.encounters.find(e => e.id === encId);
    const battleId = encounter.choices.find(c => c.id === choice).effects.find(x => x.startsWith('start-battle:')).split(':')[1];
    const authored = content.battles.find(b => b.id === battleId);
    const state = baseState(heat, authored.location_anchor_id);
    const place = placeAt(places, authored.location_anchor_id);
    const team = fighters(state, crewData);
    const staged = { ...authored, place: { anchor: authored.location_anchor_id, name: place.name, way_out: place.way_out, kit: place.kit, by: null, side: 'them' } };
    const outing = O.missionOuting(state, encounter, encounter.mission_id, staged, team.slice(0, authored.player_deployed).map(m => m.id), { nonce });
    state.outing = outing; localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return outing; } });
}

if (process.env.TRACE) {
  const f = fights.find(x => x.name === process.env.TRACE);
  const fight = nightShift(f.make(0, 'trace')), b = fight.battle;
  console.log('players', b.players.map(p => `${p.name} hp${p.hp} g${p.guard} ${p.cell}`).join(' | '));
  console.log('rivals ', b.enemies.map(e => `${e.name} hp${e.hp} g${e.guard} ${e.cell} ${e.tough ? 'tough' : ''}`).join(' | '));
  const policy = { run: runPolicy, fight: fightPolicy, careful: carefulPolicy, focused: focusedPolicy, escort: escortPolicy }[process.env.POLICY || 'fight'];
  for (let guard = 0; b.status === 'active' && guard < 40; guard += 1) { policy(fight); if (b.status !== 'active') break; fight.command('end'); }
  console.log([...b.log].reverse().join('\n'));
  console.log('RESULT', b.result, 'round', b.round);
  process.exit(0);
}
const POLICIES = { run: runPolicy, fight: fightPolicy, careful: carefulPolicy, focused: focusedPolicy, escort: escortPolicy, thinking: thinking(true), 'thinking-hands-off': thinking(false),
  // Auto battle's own orders (brain.js ORDERS): what a player gets who presses Auto and watches.
  'auto-win': thinking(true, 'win'), 'auto-safe': thinking(true, 'safe'), 'auto-out': thinking(true, 'out') };
for (const [name, policy] of Object.entries(POLICIES)) POLICIES[`${name}+offer`] = offering(policy);
const SEEDS = Number(process.env.SEEDS || 12);
const rows = [];
for (const f of fights) for (const heat of [0, 2, 3]) for (const policyName of (f.goal === 'getaway' ? ['run', 'fight', 'careful', 'escort', 'thinking-hands-off', 'thinking', 'auto-out'] : ['fight', 'careful', 'focused', 'thinking-hands-off', 'thinking', 'auto-win', 'auto-safe']).filter(n => !process.env.ONLY || process.env.ONLY.split(',').includes(n)).flatMap(n => (process.env.OFFER === '0' ? [n] : [n, `${n}+offer`]))) {
  const res = [];
  for (let s = 0; s < SEEDS; s += 1) res.push(play(f.make(heat, `m${s}h${heat}`), POLICIES[policyName]));
  const n = res.length, pct = k => Math.round(100 * res.filter(k).length / n);
  const avg = k => (res.reduce((a, r) => a + r[k], 0) / n).toFixed(1);
  rows.push({ fight: f.name, kit, goal: f.goal, heat, policy: policyName, win: pct(r => r.result === 'win'), withdraw: pct(r => r.result === 'withdraw'), loss: pct(r => r.result === 'loss'), rounds: avg('rounds'), routed: pct(r => r.routed), walked: pct(r => r.walked), police: pct(r => r.police), hpLost: avg('hpLost'), downs: avg('downs'), downed: pct(r => r.downs > 0), stuck: pct(r => r.stuck) });
}
if (TALLY) console.error(JSON.stringify(TALLY));
console.log(JSON.stringify(rows));
