// WHAT IS GOING ON HERE. You walk into a place and somebody is selling out of a
// bag for nothing, or nobody has any, or a man says where it is cheap tonight.
//
// Owner, 25 December 2026: "Also look at the classic Drug Wars (1984) and later
// Dope Wars ... There should be a small stock market type game where you know
// how much things are costing ... as you enter a spot you get tip of someone
// flooding the area with cheap drug. Sometimes they are laced, etc, but that's
// the roguelike aspect."
//
// It is drawn from the campaign's dice, one draw for every place in every
// half-day (`content/street-events-v1.json`). Nothing is stored until he does
// something about it, so a tip about tonight is about something that is really
// there, and loading the game again does not deal another hand.
//
// Pure, and it knows nothing of the save: trade.js does.
import { rand01 } from '../../../market/model.mjs?v=2';

const pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
const between = ([low, high], r) => low + Math.floor(r * (high - low + 1));

/** What happens at a place in one half-day of this city, or null. */
export function drawStreet(rules, seed, at, place, goods) {
  if (!rules || at < rules.from_block || rand01(seed, at, place, 'any') >= rules.chance) return null;
  const kinds = Object.entries(rules.kinds), sum = kinds.reduce((n, [, k]) => n + k.weight, 0);
  let left = rand01(seed, at, place, 'kind') * sum;
  const [kind, k] = kinds.find(([, v]) => (left -= v.weight) < 0) ?? kinds[0];
  const line = pick(rules.lines[kind], rand01(seed, at, place, 'line'));
  // Nobody forgets the dearest behind the bins, and few want many of it at once.
  const good = kind === 'carry' ? null : pick(kind === 'find' ? goods.slice(0, -1) : goods, rand01(seed, at, place, 'good')), dear = good === goods.at(-1);
  return { key: `${at}|${place}`, at, place, kind, text: line.text, factor: k.factor ?? 1, good,
    n: k.packs ? between(dear && k.dear || k.packs, rand01(seed, at, place, 'n')) : 0,
    // Whether it is what they say it is. The line is the only warning.
    bad: rand01(seed, at, place, 'bad') < (line.bad ?? 0), doubt: line.bad ?? 0 };
}

/** What he hears at `place`: where it is cheap or gone, now or in the next
 *  half-day. From somebody he knows it is so. A stranger is right most of the
 *  time, and the line says that it is a stranger. */
export function drawTip(rules, seed, at, place, goods, places, friend) {
  if (!rules || at < rules.from_block || rand01(seed, at, place, 'tip') >= rules.tips.chance) return null;
  const real = [], others = places.filter(p => p !== place);
  for (const when of [at, at + 1]) for (const p of others) { const e = drawStreet(rules, seed, when, p, goods); if (e && rules.tips[e.kind]) real.push(e); }
  if (!real.length) return null;
  const told = pick(real, rand01(seed, at, place, 'which')), so = friend || rand01(seed, at, place, 'so') < rules.tips.sure;
  // Wrong, and not at random: the right thing at the wrong end of the city.
  const elsewhere = others.filter(p => p !== told.place && !real.some(e => e.at === told.at && e.place === p));
  const where = so || !elsewhere.length ? told.place : pick(elsewhere, rand01(seed, at, place, 'where'));
  return { kind: told.kind, good: told.good, place: where, at: told.at, heardAt: at, from: place, friend,
    text: rules.tips[told.kind].find(t => t.known === friend).text };
}

/** A line with its names and numbers in it. */
export const tell = (text, words) => text.replace(/\{(\w+)\}/g, (all, w) => words[w] ?? all);
