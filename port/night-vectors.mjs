#!/usr/bin/env node
/**
 * Night Shift vectors — what "the fight is ported" means, as a file.
 *
 *   node port/night-vectors.mjs                     write port/vectors/night.json
 *   node port/night-vectors.mjs --check             fail if it is stale   <- the gate
 *   node port/night-vectors.mjs --explain <run> <step>   the full state behind a row
 *
 * PORTING.md §4: a rule does not travel as code, it travels as rows of (input,
 * what the web does). Here a row is ONE COMMAND in a whole fight, driven
 * through the live web's own Night Shift (web/crew-run/run.js `makeMission`,
 * an Act I outing), and what the board looked like after it. The port replays
 * the commands and must arrive at the same board every time: the same dice,
 * the same enemy plans, the same police, the same log.
 *
 * Refused commands are rows too. A port that allows a move the web refuses is
 * as wrong as one that rolls a different die.
 *
 * Two things are hashed rather than written out, to keep the file small: the
 * log lines a command added (`log`), and everything the player is SHOWN before
 * committing (`shown`: reach, every forecast, the incoming totals). `--explain`
 * prints both in full for a row that disagrees.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url)), repo = resolve(here, '..');
const out = join(here, 'vectors', 'night.json');
const read = p => JSON.parse(readFileSync(join(repo, p), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.location = { search: '' };

const content = read('content/era1-slice-v1.json'), places = read('content/places-v1.json'), doors = read('content/doors-v1.json');
const { createState, fighters } = await import('../web/js/v3/state.js?v=17');
const { stageFight, doorFightStage } = await import('../web/js/v3/places.js?v=1');
const O = await import('../web/js/v3/outing.js?v=9');
const R = await import('../web/crew-run/run.js?v=29');
const T = await import('../web/fight-module/tactics.js?v=11');
const { projectPerson } = await import('../web/crew-run/campaign-adapter.js?v=19');
const { nameFrom } = await import('../people/roster.mjs?v=1');

export const fnv = text => { let h = 2166136261 >>> 0; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0; return h.toString(16).padStart(8, '0'); };

// ── the fights ─────────────────────────────────────────────────────────────
// Real ones: every door's fight, with the campaign's own crew and rivals.
const crewData = { content, crew: new Map(content.crew.map(c => [c.id, { ...c, name: c.name ?? nameFrom(c.id) }])) };
const heroId = content.protagonist.id;
const slim = p => ({ id: p.id, name: p.name, role: p.role, equipment: p.equipment, kit: p.kit, color: p.color, perks: p.perks ?? {}, ...(p.skills?.length ? { skills: p.skills } : {}), appearanceSeed: p.appearanceSeed });
function doorConfig(t, heat, nonce) {
  const anchor = t.anchors?.[0] ?? 'torkkelinmaki', state = createState(content);
  state.scheduleIndex = 15; state.recruited = ['crew-slot-runner', 'crew-slot-muscle']; state.deployed = [...state.recruited]; state.pressure[anchor] = heat;
  const encounter = { id: `door-15-${t.id}`, door: t.id, anchor_override_id: anchor }, team = fighters(state, crewData);
  const authored = content.battles.find(b => b.id === t.fight.battle);
  const staged = stageFight(authored, doorFightStage(encounter, t), places, team.map(m => m.name));
  const outing = O.doorOuting(state, encounter, staged, team.slice(0, authored.player_deployed).map(m => m.id), { nonce, goal: t.fight.goal });
  return { id: outing.id, night: 16, objective: outing.goal, crew: outing.fighters.map(id => slim(projectPerson(state, content, id))), target: null, outing, site: 'north' };
}
// Made-up ones, for the corners no authored fight reaches yet: the kits, the
// guns, the perks, two against three, a rival who names no row.
const P = (id, name, equipment, kit, perks = {}, role = 'runner') => ({ id, name, role, equipment, kit, color: 0x4d8f85, perks, appearanceSeed: 7 });
const V = (id, name, equipment, cell, tough = false, role = 'runner') => ({ id, name, role, cell, equipment, carries: equipment, tough });
const bat = 'baseball-bat', knife = 'folding-knife', gun = 'first-handgun';
const made = (id, goal, heat, crew, rivals, more = {}) => ({ id, night: 1, objective: goal, crew, target: null, site: 'north',
  outing: { id, kind: 'door', goal, heat, kit: 'courtyard', place: 'The yard', wayOut: null, side: null, fighters: crew.map(p => p.id), rivals, ...more } });
const hero = P(heroId, 'Aatami', bat, 'light', {}, 'muscle');
const MADE = [
  made('made-kits', 'fight', 1, [hero, P('medic', 'Sanna', knife, 'medical'), P('boots', 'Ile', gun, 'boots')], [V('a', 'Vex', bat, 'front-2', true), V('b', 'Kide', knife, 'middle-1'), V('c', 'Roope', gun, 'back-3')]),
  made('made-guns', 'fight', 0, [P('g1', 'Pasi', gun, 'light'), P('g2', 'Mervi', gun, 'boots')], [V('a', 'Vex', gun, 'back-1'), V('b', 'Kide', gun, 'back-3'), V('c', 'Roope', gun, null)]),
  made('made-run', 'getaway', 2, [hero, P('boots', 'Ile', knife, 'boots'), P('medic', 'Sanna', bat, 'medical', { toughness: 2, strength: 1 }, 'muscle')], [V('a', 'Vex', bat, 'front-2'), V('b', 'Kide', gun, 'middle-3', true)], { wayOut: 'by the tram stop' }),
  made('made-hot', 'fight', 3, [hero, P('two', 'Oona', bat, 'light', { strength: 2 })], [V('a', 'Vex', bat, 'front-1', true), V('b', 'Kide', bat, 'front-2', true), V('c', 'Roope', bat, 'front-3')]),
  made('made-strong', 'fight', 0, [P(heroId, 'Aatami', bat, 'light', { strength: 2, toughness: 3 }, 'muscle'), P('two', 'Oona', knife, 'boots', { strength: 1, toughness: 1 }), P('medic', 'Sanna', gun, 'medical', { toughness: 2 })], [V('a', 'Vex', bat, 'front-2', true), V('b', 'Kide', knife, 'middle-2'), V('c', 'Roope', bat, 'back-1')]),
  made('made-hot-run', 'getaway', 3, [hero, P('two', 'Oona', knife, 'medical')], [V('a', 'Vex', bat, 'front-2', true), V('b', 'Kide', bat, 'front-2'), V('c', 'Roope', knife, 'nowhere')]),
];

// ── the players ────────────────────────────────────────────────────────────
// Each style wants something different, so the fights end every way they can.
// All of them also try things that must be refused.
const STYLE = {
  brawler: { attack: 9, near: 6, brace: 1, item: 2, reload: 5, help: 3, aid: 5, sprint: 2 },
  runner: { extract: 12, south: 9, sprint: 5, brace: 1, help: 4, aid: 5, attack: 1, item: 1 },
  wild: { attack: 3, move: 5, brace: 2, item: 2, reload: 2, help: 3, aid: 2, sprint: 3, extract: 2, end: 1, wrong: 6 },
  frozen: { brace: 1, end: 9, wrong: 1 },
  quitter: { attack: 6, near: 5, withdraw: 1 },
};
STYLE.leaver = { attack: 6, near: 5 };
// Offers them the way out now and then, whether they would take it or not.
STYLE.talker = { attack: 6, near: 5, offer: 3 };
// Pushes people about: back a step, into walls, into each other, and at nothing.
// Throws whatever is loose, at whoever it reaches.
STYLE.thrower = { throw: 9, beside: 8, attack: 1, move: 1 };
// Goes looking for whoever can be put into something.
STYLE.pusher = { into: 9, edge: 9, shove: 1, near: 2, attack: 1 };
// Takes hold of whoever is next to them, hits whoever is held, and sends the hurt ones home.
STYLE.holder = { hold: 8, held: 9, go: 9, near: 6, attack: 3, end: 1 };
STYLE.shover = { shove: 9, near: 8, attack: 1, move: 1 };
const xy = c => c.split(',').map(Number), far = (a, b) => { const [x, y] = xy(a), [u, v] = xy(b); return Math.abs(x - u) + Math.abs(y - v); };
function driver(session, style, seed) {
  let s = seed >>> 0;
  const rnd = n => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return Math.floor(s / 4294967296 * n); };
  const pick = list => list[rnd(list.length)];
  const b = session.battle;
  return () => {
    if (b.mission.police.arrived && !b.mission.police.resolved) return rnd(4) ? ['police', pick(['BACK_OFF', 'HELP_FRIENDS'])] : pick([['end'], ['police', 'RUN'], ['brace']]);
    // Walks out on whoever is down, before the police are even called.
    if (style === 'leaver' && b.players.some(p => !p.alive && !p.evacuated)) return ['withdraw'];
    // Everyone gets a turn before the round is handed over, as a player would.
    const up = b.players.filter(p => p.alive), fresh = up.filter(p => !b.acted.includes(p.id)), u = b.players.find(p => p.id === b.selectedId);
    if (!u?.alive || rnd(14) === 0) return ['select', rnd(6) ? pick(up).id : pick(b.players.concat(b.enemies)).id];
    if (style !== 'frozen') { if (!fresh.length && rnd(5)) return ['end']; if (b.acted.includes(u.id)) return rnd(8) ? ['select', pick(fresh.length ? fresh : up).id] : pick([['brace'], ['reload'], ['attack', pick(b.enemies).id]]); }
    const w = STYLE[style], bag = Object.entries(w).flatMap(([k, n]) => Array(n).fill(k)), foes = b.enemies.filter(e => e.alive);
    for (let tries = 0; tries < 12; tries++) {
      const want = pick(bag), cells = b.moved.includes(u.id) ? [] : [...T.routes(b, u).keys()].filter(c => c !== u.cell), acted = b.acted.includes(u.id);
      if (want === 'attack' && !acted) { const t = foes.filter(e => T.forecast(b, u, e).valid); if (t.length) return ['attack', pick(t).id]; }
      if (want === 'shove' && !acted) { const t = foes.filter(e => T.shoveView(b, u, e).valid); if (t.length) return ['shove', pick(t).id]; if (!rnd(5)) return ['shove', pick(b.enemies).id]; }
      if (want === 'hold' && !acted) { const t = foes.filter(e => T.holdView(b, u, e).valid); if (t.length) return ['hold', pick(t).id]; if (!rnd(7)) return ['hold', pick(b.enemies).id]; }
      if (want === 'held' && !acted) { const t = foes.filter(e => e.held && T.forecast(b, u, e).valid); if (t.length) return ['attack', pick(t).id]; }
      if (want === 'go' && !acted) { const t = foes.filter(e => T.goView(b, u, e).valid); if (t.length) return ['go', pick(t).id]; if (!rnd(7)) return ['go', pick(b.enemies).id]; }
      if (want === 'into' && !acted) { const t = foes.filter(e => T.shoveView(b, u, e).into); if (t.length) return ['shove', pick(t).id]; }
      if (want === 'edge' && cells.length) { const by = cells.filter(c => foes.some(e => T.shoveView(b, u, e, c).into)); if (by.length) return ['move', pick(by)]; }
      if (want === 'throw' && !acted) { const t = foes.filter(e => T.throwView(b, u, e).valid); if (t.length) return ['throw', pick(t).id]; if (!rnd(6)) return ['throw', pick(b.enemies).id]; }
      if (want === 'beside' && cells.length) { const by = cells.filter(c => foes.some(e => T.throwView(b, u, e, c).valid)); if (by.length) return ['move', pick(by)]; }
      if (want === 'near' && cells.length && foes.length) return ['move', cells.sort((a, c) => Math.min(...foes.map(e => far(e.cell, a))) - Math.min(...foes.map(e => far(e.cell, c))))[0]];
      if (want === 'south' && cells.length) return ['move', cells.sort((a, c) => xy(a)[1] - xy(c)[1])[0]];
      if (want === 'move' && cells.length) return ['move', pick(cells)];
      if (want === 'help') { const t = b.players.find(p => !p.alive && !p.evacuated && far(p.cell, u.cell) <= 1); if (t && !acted) return ['help', t.id]; const down = b.players.find(p => !p.alive && !p.evacuated && !p.helped); if (down && cells.length) return ['move', cells.sort((a, c) => far(a, down.cell) - far(c, down.cell))[0]]; }
      if (want === 'aid' && u.kit === 'medical' && !acted) { const t = b.players.find(p => p.id !== u.id && p.alive && p.hp < p.maxHp && far(p.cell, u.cell) <= 1); if (t) return ['aid', t.id]; const hurt = b.players.find(p => p.id !== u.id && p.alive && p.hp < p.maxHp); if (hurt && cells.length) return ['move', cells.sort((a, c) => far(a, hurt.cell) - far(c, hurt.cell))[0]]; }
      if (want === 'extract' && xy(u.cell)[1] === 0 && !acted) return ['extract'];
      if (want === 'sprint' && u.kit === 'boots' && b.moved.includes(u.id) && !acted) return ['sprint'];
      if (want === 'reload' && u.maxAmmo && u.ammo < u.maxAmmo && !acted) return ['reload'];
      if (want === 'brace' && !acted) return ['brace'];
      if (want === 'item' && u.itemIds.length && u.hp < u.maxHp && !acted) return ['item'];
      if (want === 'offer' && !acted && b.enemies.some(e => !e.alive)) return ['offer'];
      if (want === 'withdraw') return ['withdraw'];
      if (want === 'wrong') return pick([['attack', pick(b.enemies).id], ['move', `${rnd(6)},${rnd(8)}`], ['help', pick(b.players).id], ['aid', pick(b.players).id], ['extract'], ['sprint'], ['reload'], ['item'], ['brace'], ['talk'], ['auto'], ['police', 'BACK_OFF'], ['dance']]);
      if (want === 'end') return ['end'];
    }
    return ['end'];
  };
}

// ── what a row says ────────────────────────────────────────────────────────
const FLAGS = [['alive', 'a'], ['evacuated', 'e'], ['extracted', 'x'], ['home', 'h'], ['wasDown', 'd'], ['taken', 't'], ['fled', 'f'], ['helped', 'u'], ['medicalUsed', 'm'], ['carrying', 'c'], ['lost', 'l'], ['wet', 'w'], ['held', 'g'], ['sent', 's']];
const flags = u => FLAGS.filter(([k]) => u[k]).map(([, c]) => c).join('');
const unit = u => [u.id, u.cell, u.hp, u.guard, u.ammo ?? '-', u.itemIds.length, flags(u)].join('|');
const plan = p => [p.id, p.type, p.target ?? '-', p.path.join('>'), p.to].join('|');
const mission = m => [m.heat, m.police.afterRound ?? '-', m.police.y ?? '-', m.police.cells.join('>'), m.police.arrived ? 1 : 0, m.police.posture ?? '-', m.police.taken.join('+'), m.police.saved.join('+'), m.routed ? 1 : 0, m.end ?? '-'].join('|');
const board = b => ({
  at: [b.status, b.result ?? '-', b.round, b.selectedId, b.rng, b.moved.join('+'), b.acted.join('+')].join('|'),
  units: b.players.concat(b.enemies).map(unit).join(';'), plans: b.plans.map(plan).join(';'), mission: mission(b.mission),
});
const look = f => [f.valid ? 1 : 0, f.reason, f.chance, f.hpDamage, f.guardDamage, f.blocked ?? '-', f.cover ?? '-', f.flanked ? 1 : 0].join(',');
const pushed = s => [s.valid ? 1 : 0, s.reason, s.to ?? '-', s.hits ?? '-', s.other ?? '-', s.hpDamage ?? 0, s.into ?? '-', s.lost ? 1 : 0].join(',');
const threat = t => Object.keys(t.totals).sort().map(id => `${id}:${t.totals[id].hp},${t.totals[id].guard},${t.totals[id].attacks}`).join(' ') + ' / ' + t.views.map(v => `${v.id}:${v.type},${v.valid ? 1 : 0},${v.reason},${v.to}`).join(' ');
function shown(b) {
  const u = b.players.find(p => p.id === b.selectedId), lines = [];
  if (u) lines.push('reach ' + [...T.routes(b, u)].map(([c, p]) => `${c}=${p.length}`).sort().join(' '));
  for (const a of b.players.concat(b.enemies).filter(v => v.alive)) for (const t of (a.side === 'player' ? b.enemies : b.players)) lines.push(`${a.id}>${t.id} ${look(T.forecast(b, a, t))}`);
  for (const a of b.players.concat(b.enemies).filter(v => v.alive)) for (const t of (a.side === 'player' ? b.enemies : b.players)) { lines.push(`${a.id}|${t.id} ${pushed(T.shoveView(b, a, t))}`); lines.push(`${a.id}^${t.id} ${T.holdView(b, a, t).reason} / ${T.goView(b, a, t).reason}`); }
  if (b.loose?.length) { lines.push('loose ' + b.loose.join('+')); for (const a of b.players.concat(b.enemies).filter(v => v.alive)) for (const t of (a.side === 'player' ? b.enemies : b.players)) { const w = T.throwView(b, a, t); lines.push(`${a.id}~${t.id} ${[w.valid ? 1 : 0, w.reason, w.thing ?? '-', w.hpDamage ?? 0, w.guardDamage ?? 0].join(',')}`); } }
  if (b.place) lines.push(`place ${b.place.id} ${b.place.leaves ?? '-'}`);
  lines.push('threat ' + threat(T.threats(b)));
  if (u?.alive) { const cells = [...T.routes(b, u).keys()]; lines.push('if ' + threat(T.threats(b, { id: u.id, cell: cells.at(-1) }))); }
  for (const posture of R.POSTURES) { const o = R.policeOutcome(b, posture); lines.push(`${posture} ${o.taken.join('+')}/${o.saved.join('+')}`); }
  { const o = R.wayOut(b); lines.push(`way out ${o.takes ? 1 : 0} ${o.score}/${o.need} ${o.why.down},${o.why.fewer},${o.why.police},${o.why.ours}`); }
  return lines;
}

const RUNS = [];
for (const [i, t] of doors.templates.filter(t => t.fight).entries()) for (const [j, heat] of [0, 2, 3].entries()) RUNS.push([`door-${t.id}-h${heat}`, doorConfig(t, heat, `v${i}`), ['brawler', 'runner', 'wild'][(i + j) % 3], 11 + i * 7 + j]);
for (const [i, c] of MADE.entries()) for (const [j, style] of Object.keys(STYLE).filter(s => !['leaver', 'talker', 'shover', 'thrower', 'pusher', 'holder'].includes(s)).entries()) RUNS.push([`${c.id}-${style}`, { ...c, id: `${c.id}-${style}`, outing: { ...c.outing, id: `${c.id}-${style}` } }, style, 101 + i * 13 + j]);

// Seeds found by trying them: one each for who is left lying, and when.
for (const [i, seed, name] of [[MADE.findIndex(c => c.id === 'made-strong'), 9, 'left-crew-early'], [0, 2, 'left-crew-late'], [2, 13, 'left-hero-late']]) RUNS.push([name, MADE[i], 'leaver', seed]);
{ const i = doors.templates.filter(t => t.fight).findIndex(t => t.id === 'pickup-yard-van'); RUNS.push(['left-hero-early', doorConfig(doors.templates.filter(t => t.fight)[i], 0, `v${i}`), 'leaver', 20]); }

// The way out: taken in a fight and in a getaway, with one of them on the ground
// and with one of yours, before the sirens and after.
for (const [i, c] of MADE.entries()) for (const seed of [3, 8]) RUNS.push([`${c.id}-talker-${seed}`, { ...c, id: `${c.id}-talker-${seed}`, outing: { ...c.outing, id: `${c.id}-talker-${seed}` } }, 'talker', 301 + i * 13 + seed]);
for (const [i, seed] of [[2, 21], [4, 4], [5, 4]]) RUNS.push([`${MADE[i].id}-talker-${seed}`, { ...MADE[i], id: `${MADE[i].id}-talker-${seed}`, outing: { ...MADE[i].outing, id: `${MADE[i].id}-talker-${seed}` } }, 'talker', 301 + i * 13 + seed]);

// Shoves, in every made-up fight, a few times each.
const shoves = new Set();
for (const [i, c] of MADE.entries()) for (const seed of i === 4 ? [2, 26, 29] : [2, 77]) RUNS.push([`${c.id}-shover-${seed}`, { ...c, id: `${c.id}-shover-${seed}`, outing: { ...c.outing, id: `${c.id}-shover-${seed}` } }, 'shover', 601 + i * 13 + seed]);

// Things thrown (v4.148), in every made-up fight; an outing from before that has none.
for (const [i, c] of MADE.entries()) for (const seed of [1, 2, 5]) RUNS.push([`${c.id}-thrower-${seed}`, { ...c, loose: true, id: `${c.id}-thrower-${seed}`, outing: { ...c.outing, id: `${c.id}-thrower-${seed}` } }, 'thrower', 901 + i * 13 + seed]);

// What the place does (v4.149): every ground, by those who push and by those who
// just fight; an outing from before that says nothing of where it is.
// Seeds found by trying them: one at least for everything there is to fall into, and for a tram that has to wait.
for (const [ground, style, made, seed] of [['street', 'pusher', 0, 1202], ['street', 'pusher', 1, 1210], ['street', 'pusher', 3, 1208], ['street', 'brawler', 2, 1201], ['street', 'thrower', 5, 1206], ['yard', 'pusher', 2, 1202], ['yard', 'pusher', 2, 1209], ['yard', 'wild', 4, 1203],
  ['park', 'pusher', 0, 1203], ['park', 'pusher', 3, 1208], ['park', 'thrower', 1, 1204], ['courtyard', 'pusher', 0, 1206], ['courtyard', 'pusher', 3, 1208], ['courtyard', 'brawler', 5, 1202], ['quay', 'pusher', 0, 1205], ['quay', 'pusher', 1, 1203], ['quay', 'wild', 4, 1207], ['quay', 'thrower', 2, 1201]]) { const c = MADE[made], id = `${c.id}-${ground}-${style}-${seed}`; RUNS.push([id, { ...c, ground, loose: true, id, outing: { ...c.outing, id } }, style, seed]); }

// How each ground is laid out (v4.150): the same fights with the place's own cover.
for (const [i, ground] of ['street', 'quay', 'yard', 'park', 'courtyard'].entries()) for (const [style, made] of [['pusher', 0], ['thrower', 2], ['brawler', 5], ['wild', 4]]) { const c = MADE[made], seed = 1301 + i * 7 + made, id = `${c.id}-${ground}-laid-${style}-${seed}`; RUNS.push([id, { ...c, ground, lay: 1, loose: true, id, outing: { ...c.outing, id } }, style, seed]); }

// Hold him, and tell him to go (v4.151): in every made-up fight, and once in every place.
for (const [i, c] of MADE.entries()) for (const seed of [1, 4]) { const id = `${c.id}-holder-${seed}`, ground = ['courtyard', 'street', 'yard', 'park', 'quay', 'street'][i]; RUNS.push([id, { ...c, ground, lay: 1, loose: true, id, outing: { ...c.outing, id } }, 'holder', 1501 + i * 13 + seed]); }

// What somebody has learned (v4.152): all twenty-four and the five kinds of point, by the
// styles that would use them. The people above had learned nothing that counted.
const knowing = (p, skills, perks = {}) => ({ ...p, skills, perks });
const S = [
  made('made-know-a', 'fight', 1, [knowing(hero, ['hold-them-there', 'quick-hands', 'loud'], { strength: 2 }), knowing(P('two', 'Oona', bat, 'medical'), ['wall', 'carry', 'shrug'], { toughness: 1, nerve: 1 }), knowing(P('three', 'Ile', gun, 'light'), ['hold-fire', 'steady-hand', 'pockets'], { wits: 2 })], [V('a', 'Vex', bat, 'front-2', true), V('b', 'Kide', knife, 'middle-1'), V('c', 'Roope', bat, 'back-3')]),
  made('made-know-b', 'fight', 0, [knowing(hero, ['shoulder', 'out-of-the-way', 'spare-keys'], { speed: 1 }), knowing(P('two', 'Oona', bat, 'light'), ['the-yard', 'everyone-knows', 'patterns'], { nerve: 2 }), knowing(P('three', 'Ile', knife, 'boots'), ['call-it', 'reasonable', 'split-the-difference', 'watch-the-hands'], {})], [V('a', 'Vex', bat, 'front-2'), V('b', 'Kide', gun, 'middle-3'), V('c', 'Roope', knife, 'back-1', true)]),
  made('made-know-run', 'getaway', 2, [knowing(hero, ['planted', 'side-street', 'in-the-gap'], { toughness: 2 }), knowing(P('two', 'Oona', bat, 'boots'), ['long-legs', 'bad-feeling'], { speed: 5 })], [V('a', 'Vex', bat, 'front-2'), V('b', 'Kide', bat, 'middle-3', true)]),
];
for (const [i, c] of S.entries()) for (const [j, style] of ['brawler', 'wild', 'thrower', 'pusher', 'holder', 'shover', 'leaver', 'talker', 'runner'].entries()) for (const seed of [1, 5]) { const id = `${c.id}-${style}-${seed}`, ground = ['courtyard', 'street', 'yard', 'park', 'quay'][(i + j + seed) % 5]; RUNS.push([id, { ...c, know: 1, ground, lay: 1, loose: true, id, outing: { ...c.outing, id } }, style, 1701 + i * 131 + j * 13 + seed]); }
const knew = new Set();

function play([name, config, style, seed], explain = -1) {
  const session = R.makeMission(content, config), b = session.battle, next = driver(session, style, seed), rows = [];
  let seen = b.log.length;
  const start = { ...board(b), log: fnv([...b.log].reverse().join('\n')), shown: fnv(shown(b).join('\n')), objective: b.objective };
  if (explain === 0) console.log(JSON.stringify(start, null, 1), '\n' + shown(b).join('\n') + '\n' + b.log.join('\n'));
  for (let n = 1; n <= 90 && b.status === 'active'; n++) {
    const [type, value] = next(), before = new Map(b.enemies.map(u => [u.id, { held: u.held }])), said = session.command(type, value), ok = !!said.ok, fresh = b.log.slice(0, b.log.length - seen).reverse(); seen = b.log.length;
    for (const e of said.record?.events ?? []) for (const k of e.knew ?? []) knew.add(k.skill);
    for (const e of said.record?.events ?? []) if (e.type === 'shove') { shoves.add(e.view.hits ?? 'back'); if (e.down) shoves.add('down'); if (e.otherDown) shoves.add('both'); } else if (e.type === 'throw') { shoves.add(e.view.hpDamage ? 'thrown-hurts' : 'thrown-guard'); if (e.down) shoves.add('thrown-down'); } else if (e.type === 'grab') { const t = b.enemies.find(u => u.id === e.target); shoves.add(t.guard ? 'held-guard' : 'held'); } else if (e.type === 'attack' && before.get(e.target)?.held) shoves.add('hit-held'); else if (e.type === 'tram') shoves.add(e.waits ? 'tram-waits' : e.jumps.length ? 'tram-jump' : 'tram');
    const row = { do: value === undefined ? [type] : [type, value], ok: ok ? 1 : 0, ...board(b), log: fnv(fresh.join('\n')), shown: fnv(shown(b).join('\n')) };
    if (explain === n) console.log(JSON.stringify(row, null, 1), '\n' + shown(b).join('\n') + '\nLOG\n' + fresh.join('\n'));
    rows.push(row);
  }
  return { name, style, config, start, rows, end: [b.status, b.result ?? '-', b.mission.end ?? '-', b.mission.routed ? 'routed' : ''].join('|') };
}

const at = process.argv.indexOf('--explain');
if (at > 0) { play(RUNS.find(r => r[0] === process.argv[at + 1]), Number(process.argv[at + 2])); process.exit(0); }

// Only what the port needs of a config, and a row says only what changed.
const runs = RUNS.map(r => play(r)).map(run => {
  let last = run.start;
  const rows = run.rows.map(row => { const o = { do: row.do, ok: row.ok }; for (const k of ['at', 'units', 'plans', 'mission', 'log', 'shown']) if (row[k] !== last[k]) o[k] = row[k]; last = row; return o; });
  const { id, night, objective, crew, outing, loose, ground, lay, know } = run.config;
  return { ...run, config: { id, night, objective, crew, ...(loose ? { loose } : {}), ...(ground ? { ground } : {}), ...(lay ? { lay } : {}), ...(know ? { know } : {}), outing: { id: outing.id, goal: outing.goal, heat: outing.heat, place: outing.place, wayOut: outing.wayOut, side: outing.side, rivals: outing.rivals } }, rows };
});

// A set of fights that never reloads proves nothing about reloading.
const did = new Set(runs.flatMap(r => r.rows.map(x => `${x.ok ? 'ok' : 'no'}:${x.do[0]}`))), ends = new Set(runs.map(r => r.end));
const want = ['select', 'attack', 'move', 'brace', 'item', 'reload', 'help', 'aid', 'sprint', 'extract', 'end', 'withdraw', 'police', 'offer', 'shove', 'throw', 'hold', 'go'].map(k => 'ok:' + k)
  .concat(['back', 'wall', 'person', 'down', 'both', 'thrown-hurts', 'thrown-guard', 'thrown-down', 'water', 'steps', 'pit', 'trough', 'tram', 'tram-jump', 'tram-waits', 'held-guard', 'hit-held'].filter(k => !shoves.has(k)).map(k => 'shove:' + k))
  .concat(['shrug', 'patterns', 'hold-fire', 'quick-hands', 'hold-them-there', 'split-the-difference', 'everyone-knows', 'wall', 'out-of-the-way'].filter(k => !knew.has(k)).map(k => 'knew:' + k), content.skills.map(k => k.id).filter(id => !S.some(c => c.crew.some(p => p.skills?.includes(id)))).map(k => 'skill:' + k))
  .concat(['select', 'attack', 'move', 'brace', 'help', 'aid', 'extract', 'sprint', 'reload', 'item', 'end', 'talk', 'auto', 'police', 'offer', 'shove', 'throw', 'hold', 'go', 'dance'].map(k => 'no:' + k));
const missing = want.filter(k => !did.has(k)).concat(['win', 'withdraw', 'loss', 'police', 'walk'].filter(e => ![...ends].some(x => x.split('|')[2] === e)).map(e => 'end:' + e), [...ends].some(x => x.endsWith('routed')) ? [] : ['routed']);
if (missing.length) { console.error('night vectors: nothing here exercises ' + missing.join(', ')); process.exit(1); }

// Leaving someone behind costs differently before and after the sirens, and
// the protagonist is never the one the police take.
const left = new Set(runs.filter(r => r.rows.at(-1).do[0] === 'withdraw').map(r => r.rows.reduce((o, x) => ({ ...o, ...x }), r.start))
  .flatMap(o => o.units.split(';').map(u => u.split('|')).filter(u => !u[0].startsWith('opp-') && !['a', 'b', 'c'].includes(u[0]) && !/[ex]/.test(u[6]))
    .map(u => `${u[0] === heroId ? 'the protagonist' : 'one of the crew'} ${o.mission.split('|')[1] === '-' ? 'before' : 'after'} the sirens`)));
const unleft = ['the protagonist', 'one of the crew'].flatMap(w => ['before', 'after'].map(t => `${w} ${t} the sirens`)).filter(k => !left.has(k));
if (unleft.length) { console.error('night vectors: no fight leaves behind ' + unleft.join(', ')); process.exit(1); }

const body = { protagonist: heroId, rules: 'c19-outing-v2', runs };
const old = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
const same = old && JSON.stringify({ ...old, note: undefined, rev: undefined }) === JSON.stringify({ note: undefined, ...body, rev: undefined });
const commands = runs.reduce((n, r) => n + r.rows.length, 0);
if (process.argv.includes('--check')) {
  if (!same) { console.error('night vectors: STALE. The web\'s Night Shift says something else now.\nRun node port/night-vectors.mjs, then make godot/scripts/night/ agree (godot/tests/test_night.tscn).'); process.exit(1); }
  console.log(`night vectors: current (rev ${old.rev}, ${runs.length} fights, ${commands} commands).`);
} else {
  const rev = same ? old.rev : (old?.rev ?? 0) + 1;
  const text = '{"note":"Generated by port/night-vectors.mjs from the web Night Shift. Do not hand-edit.",\n"rev":' + rev + ',"protagonist":' + JSON.stringify(heroId) + ',"rules":"c19-outing-v2","runs":[\n' + runs.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n';
  if (!same) writeFileSync(out, text);
  console.log(`night vectors: ${same ? 'unchanged' : 'wrote'} rev ${rev}, ${runs.length} fights, ${commands} commands, ${Math.round(text.length / 1024)} KB. Ends: ${[...ends].join('  ')}`);
}
