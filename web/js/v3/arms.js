// Who holds what (v4.116). COMBAT.md §5: "Deckbuilding happens between fights,
// when you equip"; §8: gear is carried by people, so whoever is lost takes it
// with them. Until now a weapon you bought or took could only be sold again.
//
//   - A person fights with what is in their hand; with nothing, bare hands.
//   - Nobody has to be told: whatever is spare goes to the people who go to the
//     next fight, the best first. A gun does not: every shot brings the police
//     nearer, so somebody has to be given it.
//   - What you choose stands (`state.carry`), until the thing is gone.
//   - Somebody missing still has theirs. It comes home with them.
//
// Nothing here is stored but the choices: who holds what is worked out from the
// stash each time, so a sale or a loss can never leave it wrong. No DOM.

import { WEAPONS } from '../../fight-module/tactics.js?v=17';
import { crewRecord, fighters, removeOne } from './state.js?v=28';

export const BARE = 'hands';
/** The order spare weapons are handed out in. A gun is never on it. */
const SPARE = ['tire-iron', 'baseball-bat', 'chain', 'folding-knife', 'baton', 'pipe'];
const isMissing = (state, id) => state.crewStatus?.[id]?.status === 'missing';

/** Whether a fight has any use for it (a phone, or a flare for now, has none). */
export const usable = id => id !== BARE && Boolean(WEAPONS[id]);
export const weaponName = id => WEAPONS[id]?.name ?? '';
export const weaponDoes = id => WEAPONS[id]?.does ?? '';

/** Everybody who can hold something: those who go to the next fight first, in
 *  the order they go, then the rest of the crew, the missing last. */
export function holders(state, data) {
  const first = fighters(state, data).map(p => p.id);
  const gone = new Set([...(state.retiredCrew ?? []), ...(state.arrestedCrew ?? [])]);
  const rest = state.recruited.filter(id => !first.includes(id) && !gone.has(id));
  return [...first, ...rest.filter(id => !isMissing(state, id)), ...rest.filter(id => isMissing(state, id))];
}

/** Who holds what: Map(person → { weapon, own, chosen, missing }). `own` is a
 *  weapon they came with, which is not in the stash and cannot be sold. */
export function whoCarries(state, data) {
  const left = new Map(), out = new Map(), ids = holders(state, data), chosen = state.carry ?? {};
  for (const item of state.equipment ?? []) if (usable(item.id)) left.set(item.id, (left.get(item.id) ?? 0) + 1);
  const take = id => { if (!left.get(id)) return false; left.set(id, left.get(id) - 1); return true; };
  const own = id => (crewRecord(state, data, id)?.initial_equipment ?? []).find(usable) ?? null;
  for (const id of ids.filter(id => isMissing(state, id))) out.set(id, { weapon: take(chosen[id]) ? chosen[id] : own(id) ?? BARE, own: false, chosen: true, missing: true });
  const here = ids.filter(id => !out.has(id));
  for (const id of here) if (chosen[id] === BARE) out.set(id, { weapon: BARE, own: false, chosen: true, missing: false });
    else if (chosen[id] && take(chosen[id])) out.set(id, { weapon: chosen[id], own: false, chosen: true, missing: false });
  for (const id of here) {
    if (out.has(id)) continue;
    const mine = own(id), spare = mine ? null : SPARE.find(take);
    out.set(id, { weapon: mine ?? spare ?? BARE, own: Boolean(mine), chosen: false, missing: false });
  }
  return new Map(ids.map(id => [id, out.get(id)]));
}

export const inHand = (state, data, id) => whoCarries(state, data).get(id)?.weapon ?? BARE;

/** Put `weapon` (or BARE) in somebody's hand. If every one of them was already
 *  given out by hand, the last person given one hands theirs over. */
export function giveTo(state, data, id, weapon) {
  if (!holders(state, data).includes(id) || isMissing(state, id)) return false;
  if (weapon !== BARE && !state.equipment.some(item => item.id === weapon)) return crewRecord(state, data, id)?.initial_equipment?.includes(weapon) ? (delete (state.carry ??= {})[id], true) : false;
  const carry = state.carry ??= {}, had = weapon === BARE ? [] : holders(state, data).filter(other => other !== id && carry[other] === weapon);
  const pieces = state.equipment.filter(item => item.id === weapon).length;
  if (weapon !== BARE && had.length >= pieces) {
    const from = had.filter(other => !isMissing(state, other)).at(-1);
    if (!from) return false;
    delete carry[from];
  }
  carry[id] = weapon;
  return true;
}

/** What becomes of it when somebody does not come home: the missing keep hold
 *  of theirs, the police keep an arrested person's. Call it before the person's
 *  standing moves. */
export function losesHold(state, data, id, how) {
  const held = whoCarries(state, data).get(id);
  if (!held || held.missing) return;
  const carry = state.carry ??= {};
  delete carry[id];
  if (held.own || held.weapon === BARE) return;
  if (how === 'missing') carry[id] = held.weapon;
  else removeOne(state, held.weapon);
}

/** After something new came into the stash: who has it now, in words. `before`
 *  is `whoCarries` from before, `added` the ids that came in. */
export function whoHasIt(before, state, data, added) {
  const now = whoCarries(state, data), said = new Set(), words = [];
  for (const id of added.filter(usable)) {
    const to = [...now].find(([who, held]) => held.weapon === id && before.get(who)?.weapon !== id && !said.has(who))?.[0];
    if (to) { said.add(to); words.push(`${firstName(state, data, to)} has the ${weaponName(id).toLowerCase()} now.`); }
    else if (WEAPONS[id].magazine) words.push(`Nobody holds the ${weaponName(id).toLowerCase()} yet. Give it to somebody in the Ledger.`);
  }
  return words.join(' ');
}
export const firstName = (state, data, id) => String(crewRecord(state, data, id)?.name ?? id).split(' ')[0];

/** Which piece in the stash is whose: index → { id, missing }. The missing are
 *  counted last, so a piece that can still be sold is the better one. */
export function pieceHolders(state, data) {
  const out = new Map();
  for (const [who, held] of [...whoCarries(state, data)].sort((a, b) => a[1].missing - b[1].missing)) {
    if (held.own || held.weapon === BARE) continue;
    const index = state.equipment.map((item, i) => [item, i]).filter(([item, i]) => item.id === held.weapon && !out.has(i)).sort((a, b) => a[0].cond - b[0].cond)[0]?.[1];
    if (index !== undefined) out.set(index, { id: who, missing: held.missing });
  }
  return out;
}
