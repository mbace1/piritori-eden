// How somebody who is paying attention would play a turn (Act I v4.132). Auto battle plays by it, a tap on a rival a few
// steps off asks it where to stand, and the balance bot (tools/fight-balance.mjs) measures it: one head, not three.
// Pure: it reads the battle, never rolls a die and never knows more than a player can see on the screen.
//
// Each fighter weighs every square they can reach, and everything they can do from it, by what it leaves behind: harm
// done, whose plan is broken, and what the plans that still stand would do to the crew. An ORDER says how much a bruise
// matters and where everybody is going.
import { onRails, tramNow, lying } from './ground.js?v=2';
import { routes, forecast, knows, shoveView, throwView, holdView, goView, threats } from './tactics.js?v=18';

// The two are measured apart (tools/fight-balance.mjs, 36 fights × 30 seeds): `win` wins 68% and costs two and a half health;
// `safe` loses next to nothing and puts nobody on the ground, but it throws whatever is loose, which is heard, and
// the police are there first more often, so it wins 49%. `loud` is what that noise is worth to each (v4.148).
// On the way out there is one plan that beats the others at both, so there is nothing to choose (83%, half a health).
export const ORDERS = {
  win: { name: 'Win it', says: 'They back off sooner. Somebody will get hurt.', fear: .5, close: .25, hurry: .5, loud: 1.6 },
  safe: { name: 'Nobody gets hurt', says: 'Behind things, guard up. The police may get here first.', fear: 2.2, close: .1, loud: .1 },
  out: { name: 'Everybody out', says: 'Whoever carries it goes first.', fear: 2 },
};
/** The orders that make sense for the job. */
export const ordersFor = battle => battle.mission?.goal === 'getaway' ? ['out'] : ['win', 'safe'];

const row = cell => Number(cell.split(',')[1]), apart = (a, b) => Math.abs(a.split(',')[0] - b.split(',')[0]) + Math.abs(row(a) - row(b));
const all = b => b.players.concat(b.enemies), standing = u => u.alive && !u.evacuated;
/** What `f` reads if these people were like this. They are put back whatever happens. */
function trial(changes, f) { const was = changes.map(([u]) => ({ ...u })); for (const [u, to] of changes) Object.assign(u, to); try { return f(); } finally { changes.forEach(([u, to], i) => { for (const k of Object.keys(to)) if (k in was[i]) u[k] = was[i][k]; else delete u[k]; }); } }

/** The best thing `p` can do now: {cell, act, on} (act: attack, shove, brace, extract or nothing). */
export function best(b, p, { order = 'win', canShove = true, canThrow = canShove, canHold = canShove, fear = ORDERS[order].fear, home: pull = ORDERS[order].home ?? 1, close = ORDERS[order].close ?? .25, hurry = ORDERS[order].hurry ?? 0, loud = ORDERS[order].loud ?? .8 } = {}) {
  const getaway = b.mission?.goal === 'getaway', weight = e => (e.tough ? 2 : 1), law = b.mission?.police;
  // The police are the clock: the nearer they are, the less a bruise matters.
  const left = law ? (law.afterRound === null ? law.at - b.mission.heat : 0) : 5, afraid = fear * Math.max(.25, Math.min(1, left / 5));
  // Something breaking is heard, as long as nobody has called them yet.
  const noise = law && law.afterRound === null ? loud * Math.min(3, 5 / Math.max(1, left)) : 0;
  const danger = () => afraid * Object.values(threats(b).totals).reduce((n, t) => n + t.hp + t.guard * .35, 0);
  const near = () => Math.min(...b.enemies.filter(e => e.alive).map(e => apart(e.cell, p.cell)), 9);
  // The tram goes when this round ends: on the rails you jump, and the next turn is gone.
  const stand = () => tramNow(b) && onRails(b, p.cell) ? 2.5 : 0;
  const way = () => getaway ? row(p.cell) * (p.carrying ? 2 : 1) * -.9 * pull : -close * near();
  const canMove = !b.moved.includes(p.id), canAct = !b.acted.includes(p.id), home = p.cell; let top = null;
  const offer = (n, plan) => { if (!top || n > top.n + 1e-9) top = { n, ...plan }; };
  try {
    for (const cell of canMove ? routes(b, p).keys() : [home]) {
      p.cell = cell;
      if (getaway && canAct && row(cell) === 0) offer(6 * pull + (p.carrying ? 3 : 0), { cell, act: 'extract' });
      const at = way() - stand() - (cell === home ? 0 : .02);
      offer(at - danger(), { cell }); if (!canAct) continue;
      const by = knows(b, p, 'wall') ? b.players.filter(m => m !== p && standing(m) && m.guard < 4 && apart(m.cell, cell) === 1) : [];
      if (p.guard < 4 || by.length) offer(at - trial([[p, { guard: Math.min(4, p.guard + 2) }], ...by.map(m => [m, { guard: m.guard + 1 }])], danger) - .05, { cell, act: 'brace' });
      // A bandage, and a friend on the ground (v4.152): both cost the turn, so they wait for a quiet one unless somebody is about to fall.
      if (p.itemIds?.length && p.hp < p.maxHp) { const more = Math.min(2, p.maxHp - p.hp); offer(at + more * afraid * .8 + (p.hp <= 2 ? .6 : 0) - trial([[p, { hp: p.hp + more }]], danger), { cell, act: 'item' }); }
      for (const m of b.players) if (!m.alive && !m.evacuated && !m.taken && !m.helped && m !== p && apart(m.cell, cell) <= 1 && m.cell !== cell && !all(b).some(v => v.alive && v.cell === m.cell)) offer(at + 3 + (law && law.afterRound !== null ? 1.5 : 0) - danger(), { cell, act: 'help', on: m.id });
      for (const e of b.enemies.filter(v => v.alive)) {
        const f = forecast(b, p, e);
        if (f.valid) {
          const c = f.chance / 100, hp = e.hp - f.hpDamage, down = hp <= 0, after = trial([[e, { hp, guard: e.guard - f.guardDamage, alive: !down }]], danger);
          offer(at + c * (f.hpDamage + f.guardDamage * .5 + (down ? (2.5 + hurry) * weight(e) : 0) + hurry * .5 * weight(e) - after) - (1 - c) * danger(), { cell, act: 'attack', on: e.id });
        }
        const w = canThrow && b.loose?.length ? throwView(b, p, e) : null;
        if (w?.valid) { const hp = e.hp - w.hpDamage, down = hp <= 0, after = trial([[e, { hp, guard: e.guard - w.guardDamage, alive: !down, halted: true }]], danger);
          offer(at - (knows(b, p, 'everyone-knows') ? 0 : noise) + Math.min(1, w.hpDamage) + w.guardDamage * .5 + (down ? (2.5 + hurry) * weight(e) : 0) - after, { cell, act: 'throw', on: e.id }); }
        if (canHold && goView(b, p, e).valid) offer(at + e.hp + (2.5 + hurry) * weight(e) - .5 - trial([[e, { alive: false }]], danger), { cell, act: 'go', on: e.id });
        // Holding him is worth what the others can do about it.
        if (canHold && holdView(b, p, e).valid) { const mates = trial([[e, { held: p.id }]], () => b.players.filter(m => m !== p && standing(m) && !b.acted.includes(m.id) && (b.moved.includes(m.id) ? [m.cell] : [...routes(b, m).keys()]).some(c => forecast(b, m, e, c).valid)).length);
          offer(at + Math.min(e.guard, mates) * .8 + (knows(b, p, 'hold-them-there') ? e.guard * .5 : 0) - trial([[e, { held: p.id }]], danger), { cell, act: 'hold', on: e.id }); }
        if (!canShove) continue;
        const v = shoveView(b, p, e); if (!v.valid) continue;
        const other = all(b).find(x => x.id === v.other), hurt = (x, n = v.hpDamage) => ({ hp: x.hp - n, alive: x.hp > n }), sunk = v.hits === 'water', fallen = [e, other].filter(x => x && x.side === 'enemy' && (sunk || (x === e ? v.hpDamage : 1) >= x.hp)).reduce((n, x) => n + 2.5 * weight(x), 0);
        const after = trial([[e, { cell: v.to, ...hurt(e), ...(v.lost ? { lost: v.hits } : {}) }], ...(other ? [[other, hurt(other, 1)]] : [])], danger);
        offer(at + (sunk ? Math.min(2, e.hp) : v.hpDamage) + (other ? (other.side === 'enemy' ? 1 : -1.5) : 0) + fallen - after, { cell, act: 'shove', on: e.id, hits: v.hits });
      }
    }
  } finally { p.cell = home; }
  return top;
}

/** Whose turn it is next and what they should do, or null when everybody has gone. Whoever carries it goes first. */
export function next(b, options) {
  if (b.status !== 'active') return null;
  for (const p of [...b.players].sort((a, c) => (c.carrying ? 1 : 0) - (a.carrying ? 1 : 0)).filter(standing)) {
    const moved = b.moved.includes(p.id), acted = b.acted.includes(p.id); if (moved && acted) continue;
    const plan = best(b, p, options); if (!plan) continue;
    if (!moved && plan.cell !== p.cell) return { id: p.id, type: 'move', value: plan.cell };
    if (!acted && plan.act) return { id: p.id, type: plan.act, value: plan.on };
  }
  return null;
}

/** Where to stand to reach a rival who is out of reach from here: the square it costs least to stand on. */
export function stepUp(b, p, target) {
  if (!p?.alive || !target?.alive || b.moved.includes(p.id) || b.acted.includes(p.id)) return null;
  const found = [...routes(b, p)].filter(([cell, path]) => path.length && forecast(b, p, target, cell).valid)
    .map(([cell, path]) => { const t = threats(b, { id: p.id, cell }).totals[p.id], f = forecast(b, p, target, cell); return { cell, f, harm: t?.hp ?? 0, n: f.chance / 20 - (t ? t.hp * 1.2 + t.guard * .3 : 0) - path.length * .1 }; })
    .sort((x, y) => y.n - x.n);
  return found[0] ?? null;
}

// The first quiet moment of a fight says what the place is good for.
const PLACE_SAYS = { quay: 'Shove them into the water and they are out of it.', courtyard: 'The cellar steps are open. A shove can put one of them down there.', yard: 'The work pit is open. A shove can put one of them in it.', park: 'The trough is full. A shove can put one of them in it.', street: 'The tram goes when this round ends. Keep off the rails.' };

/** What is coming, in one line, for whoever is looking at `p`. `name` says what to call somebody. */
export function coming(b, name = u => u.name.split(' ')[0]) {
  // The tram first: it is the only thing here that waits for nobody.
  const due = tramNow(b) && !lying(b), stuck = due ? b.players.filter(p => standing(p) && onRails(b, p.cell)) : [];
  if (stuck.length) return { id: stuck[0].id, more: stuck.length - 1, text: `${stuck.map(name).join(' and ')} ${stuck.length > 1 ? 'are' : 'is'} on the rails. The tram goes when the round ends: jump, and lose a turn.` };
  const { views, totals } = threats(b), at = Object.entries(totals).map(([id, t]) => ({ u: b.players.find(p => p.id === id), t })).filter(v => v.u?.alive && !v.u.evacuated && v.t.hp + v.t.guard > 0);
  if (!at.length) return { text: due && b.enemies.some(e => standing(e) && onRails(b, e.cell)) ? 'Nobody can get at you: they have to jump clear of the tram.' : b.round === 1 && PLACE_SAYS[b.place?.id] || 'Nobody can get at you this round.', calm: true };
  const { u, t } = at.sort((x, y) => (y.t.hp >= y.u.hp) - (x.t.hp >= x.u.hp) || y.t.hp - x.t.hp)[0], from = views.filter(v => v.valid && v.type === 'attack' && v.target === u.id), who = from.map(v => b.enemies.find(e => e.id === v.id).label), fatal = t.hp >= u.hp;
  const harm = t.hp ? `${from.length > 1 ? 'up to ' : ''}−${t.hp} health` : 'it stops at the guard';
  return { id: u.id, fatal, more: at.length - 1, text: `${who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who.at(-1)} are` : `${who[0]} is`} coming at ${name(u)}: ${from.length === 1 ? `${from[0].chance}%, ` : ''}${harm}.${fatal ? ` That could put ${name(u)} down.` : ''}` };
}
