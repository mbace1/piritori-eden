// C.19 fights from the campaign (Act I v4.74–v4.75, design/C19_CAMPAIGN_FIGHTS.md).
//
// Owner, 2026-10-24: "You should be looking at C19", then, on v4.74's
// getaway-only reading: "No, fighting 75%, escape 25%. Also police can arrive
// etc." A door that becomes a fight writes an OUTING into the campaign save
// and opens Night Shift (web/crew-run/), which plays it in its 3D place and
// writes the result back. The rules, one per line:
//   - Who fights is Act I's `fighters()`: Aatami while he still fights, then
//     the crew (answer 24; owner 2026-10-24: first phase in every fight, then
//     the shot caller and not a fighter).
//   - Where is the door's anchor, as a C place: courtyard, yard, park, street
//     (v4.77) and quay (v4.78) all exist; anything else falls back to the
//     courtyard.
//   - Against whom is the door's fight, moved to its place (places.js, v4.71):
//     its people, with the weapons they carry.
//   - What it is for is the door's `fight.goal`: `fight` (make them back off,
//     three in four) or `getaway` (get out with it). Winning pays the door's
//     `win`; pulling out, the police, or losing pays its `lose`.
//   - How hot the place already is (`state.pressure`, 0–3) is where the
//     fight's own heat starts, so a hot place brings the police sooner.
//   - The result comes back once: Night Shift marks the outing settled, and
//     Act I pays the door's stakes the first time it sees that, behind a flag.
//
// Pure: no DOM, no clock.

import { machine, step } from './machine.js?v=1';
import { WEAPONS } from '../../fight-module/tactics.js?v=19';

/** The outing's life, across both apps (design/STATE_MACHINES.md, M1). It is
 *  stored as `state.outing.status` ('open' or 'settled'), or no outing at all:
 *   - `open`: Act I raises the fight (a door, the road or a mission);
 *   - `settle`: Night Shift writes its receipt into the campaign;
 *   - `pay`: Act I pays the stakes and turns the block, then the outing is gone;
 *   - `board`: Act I fights it on its own board instead, and it is gone.
 *  Nothing else moves it. Before v4.100 a fight could be both: begun in Night
 *  Shift, fought on the board after Back, then finished in Night Shift after
 *  Forward, whose receipt hurt and aged the crew a second time. */
export const OUTING = machine('outing', {
  none: { open: 'open' },
  open: { settle: 'settled', board: 'none' },
  settled: { pay: 'none' },
});

/** Where the outing `id` stands in a campaign (any outing when `id` is not
 *  given). Another outing, or none, is `none` for this id. */
export function outingPhase(state, id) {
  const outing = state?.outing;
  if (!outing || (id !== undefined && outing.id !== id)) return 'none';
  return String(outing.status);
}

/** The one way an outing moves. `open` takes the new outing; the others move
 *  the outing `id` (the current one when not given). Returns `step`'s answer;
 *  a refusal changes nothing. */
export function moveOuting(state, event, { id, outing } = {}) {
  const moved = step(OUTING, outingPhase(state, event === 'open' ? undefined : id), event);
  if (!moved.ok) return moved;
  if (event === 'open') state.outing = outing;
  else if (event === 'settle') state.outing.status = 'settled';
  else state.outing = null;
  return moved;
}

/** The C places that exist in web/crew-run/locations.js. */
export const C_PLACES = new Set(['courtyard', 'yard', 'park', 'street', 'quay']);

export const cPlace = kit => (C_PLACES.has(kit) ? kit : 'courtyard');

/** What somebody fights with in Night Shift: the thing itself (v4.116; until
 *  then every pipe, baton, chain and tire iron was a bat, and a phone was a
 *  knife). Whoever only has a phone has their hands. */
export const cWeapon = equipment => (Object.hasOwn(WEAPONS, equipment ?? '') ? equipment : 'hands');

/** What earlier fights left in a set (v4.87, "the place remembers"), for
 *  Night Shift to dress it with: a fight the police ended leaves their tape,
 *  one that hurt someone leaves a stain, and every fight leaves glass. Keyed
 *  by the set (`kit`) rather than the address, because the set is what a
 *  player recognises. Only Night Shift fights count, and they are recorded
 *  with their set since v4.87, so an older save starts clean. */
export function placeMarks(state, kit) {
  const past = (state.battleHistory ?? []).filter(h => h.source === 'c19-night-shift' && h.kit && h.kit === kit);
  return { fights: past.length, police: past.some(h => h.end === 'police'), hurt: past.some(h => (h.hurt ?? 0) > 0) };
}

/** What the player sees as a fight opens, in the words its choice was already
 *  written in: "The players stand up. A fight in the courtyard." opens on the
 *  first sentence. A choice that only quotes odds or money has no such line. */
export function openingLine(choice) {
  const words = String(choice?.forecast ?? '').split(/(?<=\.)\s+/), at = words.findIndex(s => /^A fight\b/.test(s));
  const line = at > 0 ? words.slice(0, at).join(' ') : '';
  return /\d|€|fight/i.test(line) ? '' : line;
}

/** The outing a door fight becomes. `staged` is the door's battle moved to
 *  its place (places.js `stageFight`); `fighterIds` are who takes the board.
 *  `nonce` makes the id unique across campaigns (the caller passes the clock),
 *  because Night Shift keeps the last outing it played under that id. */
export function doorOuting(state, encounter, staged, fighterIds, { opening = '', nonce = '0', when = null, goal = 'fight', turned = null, week = null } = {}) {
  const place = staged.place ?? {};
  const anchor = place.anchor ?? staged.location_anchor_id ?? null;
  return {
    id: `outing-${nonce}-${state.scheduleIndex}-${encounter.id}`,
    kind: 'door',
    door: encounter.door,
    encounter: encounter.id,
    scheduleIndex: state.scheduleIndex,
    when,
    // The hour of the meeting it came out of: the fight is lit like it (v4.132). A door's business is done after
    // dark, and that is how its place is filmed, whatever the block it is taken in.
    hour: encounter.door || state.scheduleIndex % 2 ? 'night' : 'day',
    battle: staged.id,
    anchor,
    goal: goal === 'getaway' ? 'getaway' : 'fight',
    heat: Math.max(0, Math.min(3, Number(state.pressure?.[anchor] ?? 0) || 0)),
    // The week (trade.js): how much more, or less, noise it takes before the police come.
    ...(week?.police ? { police: week.police } : {}),
    kit: cPlace(place.kit),
    marks: placeMarks(state, cPlace(place.kit)),
    place: place.name ?? null,
    wayOut: place.way_out ?? null,
    side: place.side ?? null,
    by: place.by ?? null,
    opening,
    // What was going on when a deal went bad (the door's kind: a sale, a
    // pickup...), so Night Shift can open on it (v4.110). null: it was a fight
    // from the start.
    turned,
    fighters: [...fighterIds],
    // `carries` is what Act I gave the rival, a phone included, so a win can
    // take the real thing off them (v4.93).
    rivals: staged.opponents.map(o => ({ id: o.id, name: o.name, role: o.role, cell: o.cell ?? null, equipment: cWeapon(o.equipment), carries: o.equipment ?? null, tough: Boolean(o.tough) })),
    status: 'open',
    result: null,
  };
}

/** The outing a road fight becomes (§6.4 step 2): the door's record, made
 *  from the road event that turned into a fight. A road fight's job is always
 *  to make them back off, and it does not turn the block. */
export function roadOuting(state, event, staged, fighterIds, opts = {}) {
  return { ...doorOuting(state, { id: event.id, door: null }, staged, fighterIds, { ...opts, goal: 'fight' }), kind: 'road', road: event.id, encounter: null };
}

/** The outing a mission battle becomes (§6.4 step 5): the door's record, made
 *  from the story encounter whose choice became the fight. It is fought by the
 *  battle's own authored people at the battle's own place, its job is to make
 *  them back off, and it pays the mission's stakes rather than a door's. */
export function missionOuting(state, encounter, missionId, staged, fighterIds, opts = {}) {
  return { ...doorOuting(state, { id: encounter.id, door: null }, staged, fighterIds, { ...opts, goal: 'fight' }), kind: 'mission', mission: missionId };
}

/** A mission's stakes for how its outing ended, as the board pays them
 *  (battle.js `resultEffects`): a win is the mission's success, pulling out
 *  (Withdraw or the police) its partial, a loss its failure. */
export function missionStakes(mission, result) {
  if (!mission) return [];
  if (result === 'win') return mission.success_effects ?? [];
  if (result === 'withdraw' || result === 'partial') return mission.partial_effects ?? [];
  return mission.failure_effects ?? [];
}

/** What a won fight takes off the fallen (v4.93, ROADMAP G2; COMBAT.md §8,
 *  as the board's `droppedKit` does it): gear is carried by a person, so it
 *  comes only off a rival who went DOWN, and only their weapon. Whoever broke
 *  and ran took theirs with them, the police are never looted, and a fight
 *  pulled out of or lost takes nothing. Night Shift's receipt names who went
 *  down (`down`); `kindOf` is the equipment's kind from Act I's content. */
export function outingSpoils(outing, kindOf) {
  if (outing?.result !== 'win') return [];
  const down = new Set(outing.down ?? []);
  return (outing.rivals ?? []).filter(r => down.has(r.id) && r.carries && kindOf(r.carries) === 'weapon').map(r => r.carries);
}

/** Where Night Shift is, from the Act I page (the same relative path in the
 *  repo's web/ and in the hub cabinet). */
export const outingUrl = outing => `crew-run/?campaign=1&outing=${encodeURIComponent(outing.id)}&arena=${encodeURIComponent(outing.kit)}`;

export const openOuting = state => (outingPhase(state) === 'open' ? state.outing : null);
export const settledOuting = state => (outingPhase(state) === 'settled' ? state.outing : null);

/** What pulling out does to the job, in words: a door's is lost, a mission pays
 *  its half (`missionStakes`), and a fight on the road never was one. */
export const pulloutCost = kind => (kind === 'mission' ? ' You get half the job’s pay.' : kind === 'road' ? '' : ' The job is lost.');

/** What Act I says when the result comes back. `home`/`missing`/`carried`
 *  are the names Night Shift's receipt wrote onto the outing. */
export function outingLines(outing) {
  const at = outing.place ?? 'the fight', there = at.replace(/^(A|An|The) /, w => w.toLowerCase());   // in the middle of a sentence
  const and = names => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join(''));
  const lines = [outing.end === 'police' ? `The police came to ${there}.`
    : outing.end === 'withdraw' ? `You pulled out of ${there}.${pulloutCost(outing.kind)}`
    : outing.end === 'walk' ? (outing.goal === 'getaway' ? `They let you through. Everyone got out of ${there}.` : `They took the way out, and their own with them. ${at} is yours.`)
    : outing.result === 'loss' ? `They put you down. ${at} is theirs.`
    : outing.goal === 'getaway' ? `Everyone got out of ${there}.`
    : outing.routed ? `They ran. ${at} is yours.`
    : `They are down. ${at} is yours.`];
  if (outing.arrested?.length) lines.push(`The police took ${and(outing.arrested)}.`);
  if (outing.missing?.length) lines.push(`${and(outing.missing)} did not make it out. Missing.`);
  if (outing.carried?.length) lines.push(`${and(outing.carried)} went down and ${outing.carried.length > 1 ? 'were' : 'was'} carried out, hurt.`);
  if (outing.wounded?.length) lines.push(`${and(outing.wounded)} ${outing.wounded.length > 1 ? 'are' : 'is'} hurt.`);
  if (outing.took?.length) lines.push(`Took ${and(outing.took.map(id => `${/^[aeiou]/.test(id) ? 'an' : 'a'} ${id.replace(/-/g, ' ')}`))} off them. ${outing.whose || 'The fence on Piritori buys.'}`);
  return lines;
}

export const settledFlag = outing => `memory:outing-settled:${outing.id}`;
