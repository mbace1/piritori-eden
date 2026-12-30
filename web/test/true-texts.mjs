// The game says only true things (v4.107). Each check here is a sentence that
// was untrue in the shipped game, turned round so the words and the rule
// cannot drift apart again.
//
//   node web/test/true-texts.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createState, restoreState, chooseEncounter, advanceSchedule, fighters, ageCrew, moveCrew, letCrewGo, canLetGo, nightWages, hiringPoolFor, hireFromPool, chapterProgress, forOneJob,
  applyEffects, requirementStatus, sellLoot, resaleAt, settleMission, attemptChapterEnding } from '../js/v3/state.js?v=30';
import { buyPack } from '../js/v3/trade.js?v=12';

const read = p => readFile(new URL(p, import.meta.url), 'utf8');
const json = async p => JSON.parse(await read(p));
const [html, app, content, map, art, doors, road, families, story] = await Promise.all([
  read('../index.html'), read('../js/v3/app.js'), json('../../content/era1-slice-v1.json'), json('../../map/kallio-era1-2003-v1.json'),
  json('../../art/v3/manifest.json'), json('../../content/doors-v1.json'), json('../../content/road-events-v1.json'),
  json('../../content/families-v1.json'), json('../../content/act1-story-v1.json'),
]);
const data = { content, equipment: new Map(content.equipment.map(e => [e.id, e])), crew: new Map(content.crew.map(c => [c.id, c])),
  anchors: new Map(map.anchors.map(a => [a.id, a])), missions: new Map(content.missions.map(m => [m.id, m])) };
let n = 0; const ok = (c, m) => { assert(c, m); n += 1; };

// ── how long the chapter is ────────────────────────────────────────────────
const WORDS = { 7: 'Seven', 10: 'Ten' };
const days = content.campaign.days;
ok(content.schedule.at(-1).day === days, 'the schedule runs the chapter\'s days');
ok(html.includes(`<p class="splash-lede">${WORDS[days]} days.`), `the title card says ${WORDS[days]} days`);
ok(!/seven days/i.test(app), 'no screen still says seven days');

// ── every meeting has its painting, its title and its place ────────────────
for (const e of content.encounters) {
  ok(art.assets.some(a => a.id === e.scene_asset_id && a.kind === 'scene'), `${e.id} is drawn over a registered painting`);
}
const block = (from, to) => app.slice(app.indexOf(from), app.indexOf(to, app.indexOf(from)));
const titled = [...block('function encounterTitle', 'return titles[').matchAll(/'(enc-[a-z0-9-]+)':/g)].map(m => m[1]);
ok(titled.length && titled.every(id => content.encounters.some(e => e.id === id)), 'every title belongs to a meeting that exists');
ok(content.encounters.every(e => titled.includes(e.id)), 'and every meeting has one');
const described = [...block('function anchorDescription', 'return descriptions[').matchAll(/^ {4}([a-z_]+): '(.*)',$/gm)].map(m => [m[1], m[2]]);
for (const a of map.anchors) ok(described.some(([id]) => id === a.id), `${a.id} has words of its own`);
const where = Object.fromEntries(described);
const studio = map.sites.find(s => s.id === 'jaska_studio');
for (const [id, text] of described) ok(/Jaska/.test(text) === (id === studio.anchorId), `Jaska is described where Jaska is (${id})`);
ok(content.schedule.at(-1).anchor_id === 'sornainen_harbour' && /last night/.test(where.sornainen_harbour), 'the harbour is where the chapter ends');

// ── the €10 hire ───────────────────────────────────────────────────────────
{
  const hire = content.encounters.find(e => e.id === 'enc-runner-at-tram-stop');
  const at = content.schedule.findIndex(s => s.scene?.encounter_id === hire.id);
  const start = () => { const s = createState(content); s.scheduleIndex = at; s.selectedAnchor = content.schedule[at].scene.anchor_id; return s; };
  const s = start(); const cash = s.cash;
  ok(chooseEncounter(s, hire, hire.choices.find(c => c.id === 'hire-cheap'), data).ok, 'the cheap hire can be made');
  const id = 'crew-slot-runner';
  ok(s.cash === cash - 10, 'it costs the €10 it says');
  ok(forOneJob(s, id) && fighters(s, data).some(f => f.id === id), 'and the person comes to a fight');
  const beforeNight = s.cash; advanceSchedule(s, data);
  ok(s.cash === beforeNight, 'no nightly wage was agreed, and none is taken');
  const saved = restoreState(JSON.parse(JSON.stringify(s)), content);
  ok(forOneJob(saved, id), 'still for one job after a reload');
  ageCrew(saved, data, ['aatami', id]);
  ok(!saved.recruited.includes(id) && !saved.deployed.includes(id) && !fighters(saved, data).some(f => f.id === id), 'after that one fight they are gone');
  ok(saved.logs[0].includes('did the one job'), 'and the log says so');
  const lost = restoreState(JSON.parse(JSON.stringify(s)), content);
  moveCrew(lost, data, id, 'lose'); ageCrew(lost, data, ['aatami', id]);
  ok(lost.recruited.includes(id), 'left behind, they are still yours to bring home');
  moveCrew(lost, data, id, 'rescue'); ageCrew(lost, data, ['aatami', id]);
  ok(!lost.recruited.includes(id), 'and go once they have come out of a fight');
  const old = JSON.parse(JSON.stringify(start())); old.temporaryCrew = [id];
  ok(forOneJob(restoreState(old, content), id), 'a save from before v4.107 gets the person it was promised');
  const fair = start(); const had = fair.cash;
  chooseEncounter(fair, hire, hire.choices.find(c => c.id === 'hire-fair'), data); advanceSchedule(fair, data);
  ok(fair.cash === had - data.crew.get(id).wage_eur && data.crew.get(id).wage_eur === 18, 'the fair hire is paid €18 a night');
  ageCrew(fair, data, ['aatami', id]);
  ok(fair.recruited.includes(id), 'and stays after a fight');
  // v4.140: he can stop paying somebody, and what a night costs is said before it falls due.
  ok(nightWages(fair, content) === 18, 'the screen counts the same €18 the night takes');
  fair.cash = 25.9; ok(chapterProgress(fair) === 25, 'the goal counts the whole euros the screen shows');
  moveCrew(fair, data, id, 'maim'); ok(!canLetGo(fair, id) && !letCrewGo(fair, data, id) && fair.recruited.includes(id), 'nobody is dropped while badly hurt');
  moveCrew(fair, data, id, 'treat'); ok(letCrewGo(fair, data, id) && !fair.recruited.includes(id) && !fair.deployed.includes(id) && nightWages(fair, content) === 0, 'let go, they are off the roster and off the payroll');
  const kept = fair.cash; advanceSchedule(fair, data); ok(fair.cash === kept || fair.cash > kept - 18, 'and the next night does not pay them');
  const street = start(); street.cash = 500; const [first] = hiringPoolFor(street, data);
  ok(hireFromPool(street, data, first.id) && letCrewGo(street, data, first.id) && !hiringPoolFor(street, data).some(c => c.id === first.id), 'somebody let go is not on the street to be hired back');
}

// ── a choice that names a price charges it ─────────────────────────────────
// Prices in a label, against the cash the choice moves. "€N per night" is a
// wage: it is the hired person's own, taken as each night settles.
const choices = [];
(function walk(o, owner) {
  if (Array.isArray(o)) return o.forEach(v => walk(v, owner));
  if (!o || typeof o !== 'object') return;
  if (o.label && Array.isArray(o.effects)) choices.push([`${owner}:${o.id}`, o]);
  for (const v of Object.values(o)) walk(v, o.id ?? owner);
})([content, doors, road, families, story], '');
ok(choices.length > 60, `${choices.length} choices read`);
for (const [id, c] of choices) {
  const said = [...c.label.matchAll(/€(\d+)/g)].map(m => Number(m[1]));
  if (!said.length) continue;
  const wage = /€\d+ per night/.test(c.label) && c.effects.map(f => f.match(/^recruit:(.+)$/)?.[1]).find(Boolean);
  if (wage) { ok(data.crew.get(wage).wage_eur === said[0], `${id}: the wage is the €${said[0]} it says`); continue; }
  const stake = c.effects.includes('chapter-ending:attempt') ? [content.chapters[0].ending.stake_eur] : [];
  const moved = c.effects.map(f => f.match(/^(?:cash|debt|exit-fund):[+-]?(\d+)$/)).filter(Boolean).map(m => Number(m[1])).concat(stake);
  ok(said.every(v => moved.includes(v)), `${id}: "${c.label}" moves ${said.map(v => `€${v}`).join(', ')} (effects ${c.effects.join(' ')})`);
}

// ── the walk, the board and the map ────────────────────────────────────────
const [roadEvents, jobs] = await Promise.all(['road-events-v1', 'doors-v1'].map(async f => JSON.parse(await (await import('node:fs/promises')).readFile(new URL(`../../content/${f}.json`, import.meta.url), 'utf8'))));
// Nothing on a screen counts minutes, trips or trades (owner, 25 December 2026: "minutes on the options look weird").
for (const [name, text] of [['app.js', app], ['the road', JSON.stringify(roadEvents)], ['the jobs', JSON.stringify(jobs)]]) {
  const hit = /\+\$\{m\} min|"minutes"|time left (to|for)|trips or trades|before the hour turns|gone after \d|until 22:00/i.exec(text);
  ok(!hit, `${name} names a time as a price: ${hit?.[0]}`);
}
for (const e of roadEvents.events) for (const c of e.choices) ok(!/\b(minutes?|half an hour|an hour gone|an hour on)\b/i.test(c.detail) || c.id === 'true-time', `${e.id}/${c.id}: ${c.detail}`);
ok(/What a pack of it costs you there, and what they pay you for one/.test(app), 'the board says whose prices these are: yours, there');
ok(/OpenStreetMap contributors/.test(app) && /© HSL CC BY 4\.0/.test(app), 'the map names whose data it is');

// ── nobody spends money they do not have ───────────────────────────────────
for (const [id, c] of choices) {
  const cost = c.effects.map(f => Number(f.match(/^cash:-(\d+)$/)?.[1] ?? 0)).reduce((a, b) => a + b, 0);
  if (!cost) continue;
  const need = [...(c.requires ?? []), ...(c.requirements ?? [])].map(r => Number(String(r).match(/^cash\s*>=\s*(\d+)$/)?.[1] ?? 0));
  ok(Math.max(0, ...need) >= cost, `${id}: €${cost} is asked for before it is taken`);
}

// ── what a choice promises, the rules do ───────────────────────────────────
{
  const s = createState(content);
  ok(buyPack(s, data, 'piri').ok && s.flags.includes('first-purchase-made'), 'a pack bought on the square is a first purchase');
  s.obligations = { toko: 2, 'mccormick-family': 1 };
  const pay = content.encounters.find(e => e.id === 'enc-family-calls').choices.find(c => c.id === 'pay-it-off');
  applyEffects(s, pay.effects, data);
  ok(Object.values(s.obligations).every(v => !v), 'paying the favour off settles what is owed');
  ok(requirementStatus('no-flag:kello-sold', s, data).ok, 'Kello can be asked while he is on the square');
  s.flags.push('kello-sold');
  ok(!requirementStatus('no-flag:kello-sold', s, data).ok, 'and not once he has been sold');
  ok(road.events.find(e => e.id === 'road-kello-time').requires.includes('no-flag:kello-sold'), 'nor met on the road');
  settleMission(s, 'mission-bear-path', 'withdraw');
  ok(s.missionStatus['mission-bear-path'] === 'partial', 'a mission that was fought has a result');
  s.equipment = [{ id: 'first-handgun', cond: 0 }, { id: 'first-handgun', cond: 2 }];
  s.selectedAnchor = 'piritori'; s.time = null; s.scheduleIndex += 1;
  const worn = resaleAt(s, data, 1);
  ok(sellLoot(s, data, 'first-handgun', 1) === worn && s.equipment[0].cond === 0, 'the fence pays the price on the button that was pressed');
}
{
  const s = createState(content);
  s.recruited = ['crew-slot-muscle', 'crew-slot-lookout', 'crew-slot-driver', 'crew-slot-runner']; s.deployed = ['crew-slot-muscle'];
  s.temporaryCrew = ['crew-slot-runner'];
  ok(fighters(s, data)[1].id === 'crew-slot-runner', 'whoever was hired for one job comes to the next fight');
}

// ── the debt: what it does, not what nobody comes for ──────────────────────
{
  const s = createState(content); s.scheduleIndex = content.schedule.findIndex(b => b.block === 'night' && b.day === 4);
  const before = s.debt; advanceSchedule(s, data);
  ok(s.debt === before + content.campaign.settlement.nightly_interest_eur, 'the debt grows every night');
  ok(s.logs.some(l => /the debt grows by €5/.test(l)) && !s.logs.some(l => /is now due/.test(l)), 'and the log says that, not that somebody came for it');
  ok(/grows by €\$\{interest\} every night/.test(app) && !/is due on day/.test(app), 'the opening says it too');
}

// ── the shipment names what it cost ────────────────────────────────────────
{
  const ending = content.chapters[0].ending;
  const seen = new Set();
  for (let seed = 0; seed < 40; seed += 1) for (const hired of [0, 1, 2, 4]) {
    const s = createState(content); s.seed = 1000 + seed;
    for (let i = 0; i < hired; i += 1) s.hiredCrew[`hired-${i}`] = { id: `hired-${i}`, name: `Hired ${i}`, wage_eur: 1 };
    s.recruited = Object.keys(s.hiredCrew); for (const id of s.recruited) s.crewStatus[id] = { condition: 4, maxCondition: 4, nerve: 4, status: 'available', critical: false }; s.equipment = seed % 2 ? [{ id: 'first-handgun', cond: 0 }] : [];
    s.cash = 5000; s.scheduleIndex = content.schedule.length - 1; s.selectedAnchor = ending.anchor_id;
    const crew = s.recruited.length, gear = s.equipment.length;
    if (attemptChapterEnding(s, data)) continue;
    const lost = crew - s.recruited.length, left = gear - s.equipment.length;
    seen.add(`${s.lastEndingOutcome}:${lost}:${left}`);
    ok((lost + left > 0) === Boolean(s.lastEndingCost), `${s.lastEndingOutcome}: named only when something was lost`);
  }
  ok(seen.size >= 3, `the shipment came out ${[...seen]} ways`);
}
console.log(`true texts: ${n} checks passed`);
