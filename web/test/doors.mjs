// Doors and the ten-day chapter (H1 + H2 of The Long Game).
//
//   node web/test/doors.mjs
//
// Owner, 2026-09-29: "go ahead" on the plan (design/H1_H2_PLAN.md), and
// answer 23: "Fights everyday, depending on the mission. Maybe 2 per day."
// This holds the rules in doors.js's header, the three new spine beats, and
// the ending that is now a look ahead rather than the end of the game.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createState, restoreState, currentSchedule, currentEncounter, chooseEncounter, choiceStatus,
  advanceSchedule, requirementStatus, recordFight, fightsToday, forecastEnding,
} from '../js/v3/state.js?v=27';
import { offerDoors, takeDoor, doorBlocker, registerTaken, templateOf, scenesOf, standAtScene, canFight, doorFightEffects, isDoorBlock, escalation } from '../js/v3/doors.js?v=21';

const read = async p => JSON.parse(await readFile(new URL(p, import.meta.url)));
const content = await read('../../content/era1-slice-v1.json');
const doors = await read('../../content/doors-v1.json');
const roadEvents = await read('../../content/road-events-v1.json');
const map = await read('../../map/kallio-era1-2003-v1.json');
const art = await read('../../art/v3/manifest.json');
const artIds = new Set((Array.isArray(art) ? art : art.assets ?? Object.values(art)).map(a => a.id));
const makeData = () => ({
  content,
  encounters: new Map(content.encounters.map(item => [item.id, item])),
  missions: new Map(content.missions.map(item => [item.id, item])),
  battles: new Map(content.battles.map(item => [item.id, item])),
  crew: new Map(content.crew.map(item => [item.id, item])),
  anchors: new Map(map.anchors.map(item => [item.id, item])),
  map,
});
let checks = 0;
const ok = (c, m) => { assert(c, m); checks += 1; };

// ── canon ────────────────────────────────────────────────────────────
const active = new Set(map.anchors.filter(a => a.sliceState === 'active').map(a => a.id));
const battles = new Set(content.battles.map(b => b.id));
const effect = /^(cash|intel|markka|debt):[+-]\d+$|^stock:[^:]+:[+-]\d+$|^relationship:(jaska|toko|mccormick_family|jade_lantern_network):[+-]\d+$|^obligation:[^:]+:[+-]\d+$|^pressure:[^:]+:[+-]\d+$|^flag:[a-z0-9-]+$|^memory:[a-z0-9-:]+$|^start-battle:[a-z0-9-]+$|^rescue:missing$|^bail:arrested$/;
const requirement = /^(cash|intel|deployed-crew|fighters|fights-today|chapter-best|missing-crew|arrested-crew)(>=|<)\d+$|^stock:piri>=\d+$|^relationship:[a-z_]+>=-?\d+$|^flag:[a-z0-9-]+$/;
const ids = new Set();
for (const t of doors.templates) {
  ok(!ids.has(t.id), `unique ${t.id}`); ids.add(t.id);
  ok(['gig', 'pickup', 'sale', 'favour', 'watch', 'hit'].includes(t.kind), `${t.id} kind`);
  ok(['low', 'medium', 'high'].includes(t.risk), `${t.id} risk`);
  ok(t.anchors.length && t.anchors.every(a => active.has(a)), `${t.id} happens somewhere Aatami can go`);
  ok(t.anchors.every(a => artIds.has(doors.rules.scenes[a])), `${t.id} has a registered scene at every anchor`);
  ok(t.title && t.premise.length >= 60 && t.steps.length === 3 && t.stakes, `${t.id} is briefed (premise, three steps, stakes)`);
  ok((t.inspectables ?? []).length >= 2, `${t.id} has things to look at`);
  ok(t.choices.length >= 3 && t.choices.some(c => !c.requirements.length && !c.escalates && !c.effects.some(fx => fx.startsWith('start-battle'))), `${t.id} always has an open, safe way out`);
  for (const c of t.choices) if (c.escalates !== undefined) ok(c.escalates > 0 && c.escalates < 1 && /fight/i.test(c.forecast), `${t.id}/${c.id}: an escalation is a chance, and the forecast says fight`);
  for (const req of t.requires ?? []) ok(requirement.test(req), `${t.id} requires ${req}`);
  const fights = t.choices.filter(c => c.effects.some(fx => fx.startsWith('start-battle:')));
  const escalates = t.choices.filter(c => c.escalates);
  ok(Boolean(t.fight) === (fights.length > 0 || escalates.length > 0), `${t.id}: a fight block exactly when a choice fights or can go bad`);
  if (t.fight) {
    ok(battles.has(t.fight.battle), `${t.id} fight exists`);
    ok(/fight/i.test(t.stakes) && /way round/i.test(t.stakes), `${t.id} says it can become a fight and that there is a way round`);
    ok(t.fight.win.every(fx => effect.test(fx)) && t.fight.lose.every(fx => effect.test(fx)), `${t.id} fight stakes are in the grammar`);
    ok(fights.length <= 1 && t.choices.filter(c => !c.effects.some(fx => fx.startsWith('start-battle:'))).length >= 2, `${t.id}: at most one fight choice, and at least two other ways`);
  }
  for (const c of t.choices) {
    ok(c.forecast && c.label, `${t.id}/${c.id} forecast`);
    for (const fx of c.effects) ok(effect.test(fx), `${t.id}/${c.id} effect ${fx}`);
    for (const req of c.requirements) ok(requirement.test(req), `${t.id}/${c.id} requires ${req}`);
    if (c.effects.some(fx => fx.startsWith('start-battle:'))) {
      ok(c.effects.includes(`start-battle:${t.fight.battle}`), `${t.id}/${c.id} starts the door's own fight`);
      ok(c.requirements.includes(`fights-today<${doors.rules.fights_per_day_max}`), `${t.id}/${c.id}: at most two fights a day`);
      ok(c.requirements.some(r => r.startsWith('fighters>=')), `${t.id}/${c.id}: a fight needs people who can fight`);
    }
  }
}
ok(new Set(doors.templates.map(t => t.kind)).size === 6, 'all six kinds of door');
ok(doors.templates.filter(canFight).length >= 4, 'enough doors that can become a fight for one a block');
ok(doors.templates.filter(canFight).some(t => t.kind !== 'hit'), 'a fight depends on the job, not only on hits (answer 23)');
ok(doors.templates.filter(t => t.choices.some(c => c.escalates)).length >= 6, 'bad deals escalate on most doors (answer 25)');

// ── the ten-day chapter ──────────────────────────────────────────────
const doorIdx = content.schedule.map((s, i) => (s.door ? i : -1)).filter(i => i >= 0);
ok(content.schedule.length === 20 && content.campaign.days === 10, 'ten days, twenty blocks');
ok(JSON.stringify(doorIdx) === '[3,4,6,7,8,9,10,11,12,15,16,18]', `twelve half-days are on the board (${doorIdx})`);
const jobBlocks = doorIdx.filter(i => content.schedule[i].jobs !== false);
ok(content.schedule.at(-1).encounter_id === 'enc-shipment-night', 'the shipment is the last night');
ok(!JSON.stringify(content.encounters).includes('resolve-ending'), 'nothing ends the campaign on day 7 any more');

function atDoor(index = 15, mutate) {
  const s = createState(content); s.scheduleIndex = index; mutate?.(s); return s;
}

// Offers: 2-3, stable, remembered, one of each kind first, a fight door when fights are left.
{
  const data = makeData();
  const a = atDoor(); const b = atDoor();
  const oa = offerDoors(a, data, doors), ob = offerDoors(b, data, doors);
  ok(oa.length >= 2 && oa.length <= 3, `2-3 doors (${oa.length})`);
  ok(JSON.stringify(oa) === JSON.stringify(ob), 'the same save offers the same doors');
  ok(new Set(oa.map(o => templateOf(doors, o.template, content).kind)).size === oa.length, 'no two doors of one kind');
  ok(oa.some(o => canFight(templateOf(doors, o.template, content))), 'a door that can become a fight is on offer');
  a.cash = 9999;
  ok(JSON.stringify(offerDoors(a, data, doors)) === JSON.stringify(oa), 'offers are kept for the block, whatever changes');
  const saved = restoreState(JSON.parse(JSON.stringify(a)), content);
  ok(JSON.stringify(offerDoors(saved, data, doors)) === JSON.stringify(oa), 'and survive a reload');
  ok(offerDoors(atDoor(14), data, doors).length === 0, 'no doors on a spine block');
  ok(isDoorBlock(a, content) && !isDoorBlock(atDoor(14), content), 'a door block is known');
  // Over many seeds, every door block has a fight door while fights are left.
  let withFight = 0, n = 0;
  for (let seed = 0; seed < 40; seed += 1) for (const i of jobBlocks) {
    const s = atDoor(i, x => { x.contentId = `${content.id}#${seed}`; x.stock.piri = 2; x.recruited = content.crew.slice(0, 3).map(c => c.id); });
    n += 1; if (offerDoors(s, data, doors).some(o => canFight(templateOf(doors, o.template, content)))) withFight += 1;
  }
  ok(withFight === n, `every door block offers a fight door (${withFight}/${n})`);
  // Late doors: only at night.
  let lateByDay = 0;
  for (let seed = 0; seed < 40; seed += 1) {
    const s = atDoor(16, x => { x.contentId = `${content.id}#${seed}`; });
    lateByDay += offerDoors(s, data, doors).filter(o => templateOf(doors, o.template, content).late).length;
  }
  ok(lateByDay === 0, 'a late door never opens in the day');
}

// v4.137: the nine scenes on the board.
{
  const data = makeData(), scenes = scenesOf(content), night = i => content.schedule[i].block;
  ok(scenes.length === 9 && content.schedule.filter(s => s.encounter_id).length === 8, 'nine scenes on the board, eight on their day');
  const sceneAt = (s) => offerDoors(s, data, doors).filter(o => templateOf(doors, o.template, content).scene).map(o => templateOf(doors, o.template, content));
  const orders = new Set(), runs = new Set(), seen = new Map();
  for (let seed = 0; seed < 60; seed += 1) {
    const s = createState(content); s.dice = seed + 1; const met = [], all = [];
    for (const i of doorIdx) {
      s.scheduleIndex = i;
      const on = sceneAt(s);
      for (const t of on) {
        ok(t.block === night(i) && i >= t.scene.from && i <= (t.scene.until ?? 19), `${t.id} comes up when it can (${i})`);
        ok(!s.choices[t.id] && (!t.scene.after || s.choices[t.scene.after]), `${t.id} is new, and after what it follows`);
      }
      if (i === 3) ok(on.length === 2 && offerDoors(s, data, doors).length === 2, 'day 2, night: two people to see, and no jobs yet');
      // Every other half-day he takes a job instead.
      const take = on.length && (i === 3 || ((seed >> 2) + i * 7 + seed) % 3) ? on[0].id : offerDoors(s, data, doors).at(-1).template;
      ok(takeDoor(s, data, doors, take).ok, `${take} can be taken`);
      all.push(take); const t = templateOf(doors, take, content); if (t.scene) { ok(currentEncounter(s, data).id === t.id && !currentEncounter(s, data).door, 'a scene keeps its own name'); s.choices[t.id] = 'x'; met.push(t.id); seen.set(t.id, (seen.get(t.id) ?? 0) + 1); }
    }
    orders.add(met.join()); runs.add(all.join());
  }
  ok(runs.size === 60 && orders.size >= 25, `sixty runs are ${runs.size} different ones, and ${orders.size} by their scenes alone`);
  ok(seen.size === 9, 'and every scene comes up in some of them');
  const poor = createState(content); poor.markka = 0; poor.scheduleIndex = 4;
  for (let seed = 1; seed < 40; seed += 1) { poor.dice = seed; poor.doors = { offers: {}, taken: {} }; ok(!sceneAt(poor).some(t => t.id === 'enc-bank-counter'), 'the bank only with old money to change'); }
  // Played again, what he has not seen comes first.
  const again = createState(content); again.scheduleIndex = 10; again.scenesBefore = ['enc-bank-counter', 'enc-karhupuisto-watch', 'enc-bear-path', 'enc-pasila-ledger'];
  for (let seed = 1; seed < 20; seed += 1) { again.dice = seed; again.doors = { offers: {}, taken: {} }; ok(sceneAt(again).every(t => t.id === 'enc-jade-window'), 'a scene from the run before waits for the new ones'); }
  for (const t of scenes) { const s = createState(content); ok(standAtScene(s, data, t.id) && currentEncounter(s, data).id === t.id && s.selectedAnchor === t.anchors[0], `${t.id} can be opened from a link`); }
}

// Walking about does not close a door: nothing here has minutes.
{
  const data = makeData();
  const s = atDoor(15);
  s.doors.offers[15] = [{ template: 'watch-back-door', anchor: 'hakaniemi' }, { template: 'gig-rauno-cart', anchor: 'harju' }];
  s.road = { journeys: 9, since: 0, seen: [], pending: null, minutes: 125, minutesBlock: 15, last: null };   // a save from before v4.118
  for (const offer of s.doors.offers[15]) ok(doorBlocker(s, data, doors, offer) === '', `${offer.template} is still open`);
}

// Taking a door: it becomes the block's encounter, where it is.
{
  const data = makeData();
  const s = atDoor(15);
  s.doors.offers[15] = [{ template: 'gig-rauno-cart', anchor: 'harju' }, { template: 'hit-bear-debt', anchor: 'karhupuisto' }];
  ok(!currentSchedule(s, content).encounter_id && currentEncounter(s, data) === null, 'no lead before a door is taken');
  ok(takeDoor(s, data, doors, 'nope').reason === 'not-offered', 'only an offered door');
  const r = takeDoor(s, data, doors, 'gig-rauno-cart');
  ok(r.ok, 'the door is taken');
  ok(currentSchedule(s, content).anchor_id === 'harju', 'the lead is the door');
  const enc = currentEncounter(s, data);
  ok(enc?.door === 'gig-rauno-cart' && enc.scene_asset_id === doors.rules.scenes.harju, 'the door is the encounter, with its scene');
  ok(takeDoor(s, data, doors, 'hit-bear-debt').reason === 'already-taken', 'one door a block');
  const saved = restoreState(JSON.parse(JSON.stringify(s)), content);
  const fresh = makeData(); registerTaken(saved, fresh, doors);
  ok(currentEncounter(saved, fresh)?.id === enc.id, 'a taken door survives a reload');
  const cash = s.cash;
  ok(chooseEncounter(s, enc, enc.choices.find(c => c.id === 'push'), data).ok && s.cash === cash + 20, 'its choices are ordinary effects');
  advanceSchedule(s, data);
  ok(s.scheduleIndex === 16, 'and it cost the block');
  ok(!offerDoors(s, data, doors).some(o => o.template === 'gig-rauno-cart'), 'a door is taken once a chapter');
}

// Answer 23: two fights a day, then no more.
{
  const data = makeData();
  const s = atDoor(15);
  s.recruited = content.crew.slice(0, 3).map(c => c.id); s.deployed = [...s.recruited];
  const lean = doors.templates.find(t => t.id === 'hit-bear-debt').choices.find(c => c.id === 'lean');
  ok(choiceStatus(lean, s, data).ok, 'a fight is open with a crew and no fights today');
  recordFight(s, content); ok(fightsToday(s, content) === 1 && choiceStatus(lean, s, data).ok, 'one fight today, a second is allowed');
  recordFight(s, content); ok(!choiceStatus(lean, s, data).ok, 'two fights today, no third');
  s.scheduleIndex = 16;
  ok(fightsToday(s, content) === 0 && choiceStatus(lean, s, data).ok, 'the next day starts at nought');
  ok(JSON.stringify(doorFightEffects(doors, 'hit-bear-debt', 'win')) === JSON.stringify(doors.templates.find(t => t.id === 'hit-bear-debt').fight.win), 'a door fight pays the door, not a mission');
}

// Answer 25: a bad deal escalates, by a roll the forecast names.
{
  const data = makeData();
  const crew = content.crew.slice(0, 3).map(c => c.id);
  let fights = 0, alone = 0, n = 0;
  for (let seed = 0; seed < 200; seed += 1) {
    const s = atDoor(15, x => { x.contentId = `${content.id}#${seed}`; x.recruited = [...crew]; x.deployed = [...crew]; });
    const a = escalation(s, data, doors, 'pickup-fish-stall', 'skim');
    ok(JSON.stringify(a) === JSON.stringify(escalation(s, data, doors, 'pickup-fish-stall', 'skim')), 'an escalation is deterministic');
    n += 1; if (a?.battle) fights += 1;
    const lone = atDoor(15, x => { x.contentId = `${content.id}#${seed}`; });
    const b = escalation(lone, data, doors, 'pickup-fish-stall', 'skim');
    if (b) { ok(!b.battle && JSON.stringify(b.effects) === JSON.stringify(templateOf(doors, 'pickup-fish-stall').fight.lose), 'alone, it costs the losing stakes'); alone += 1; }
  }
  ok(fights / n > 0.4 && fights / n < 0.6, `the skim goes bad about half the time (${fights}/${n})`);
  ok(alone === fights, 'with no crew the same rolls go bad, without a fight');
  const s = atDoor(15, x => { x.recruited = [...crew]; x.deployed = [...crew]; });
  recordFight(s, content); recordFight(s, content);
  let any = 0;
  for (let seed = 0; seed < 50; seed += 1) { s.contentId = `${content.id}#${seed}`; if (escalation(s, data, doors, 'pickup-fish-stall', 'skim')) any += 1; }
  ok(any === 0, 'nothing escalates past two fights a day');
  ok(escalation(atDoor(15), data, doors, 'gig-rauno-cart', 'push') === null, 'an honest job never escalates');
}

// The spine beats and the ending.
{
  const data = makeData();
  const beat = id => data.encounters.get(id);
  const k = beat('enc-kello-reckoning');
  const s = atDoor(14);
  const open = k.choices.filter(c => choiceStatus(c, s, data).ok).map(c => c.id);
  ok(JSON.stringify(open) === '["let-it-pass"]', `with no case answered only the quiet way is open (${open})`);
  s.flags.push('thursday-cut');
  ok(choiceStatus(k.choices.find(c => c.id === 'ask-kello'), s, data).ok, 'the case outcome opens its own reckoning');
  const ship = beat('enc-shipment-night');
  const run = ship.choices.find(c => c.id === 'run-shipment');
  const t = atDoor(19, x => { x.selectedAnchor = 'sornainen_harbour'; x.cash = 399; });
  ok(!choiceStatus(run, t, data).ok && requirementStatus('chapter-goal-met', t, data).ok === false, 'the shipment needs the money in his pocket');
  t.cash = 500;
  ok(choiceStatus(run, t, data).ok, 'with it, it can run');
  ok(chooseEncounter(t, ship, run, data).ok && t.chapterCleared && ['clean', 'messy', 'lost'].includes(t.lastEndingOutcome) && t.cash === 100, 'the shipment runs for its stake');
  const m = atDoor(19, x => { x.selectedAnchor = 'sornainen_harbour'; });
  ok(chooseEncounter(m, ship, ship.choices.find(c => c.id === 'let-it-go'), data).ok && m.chapterCleared && m.lastEndingOutcome === 'missed', 'missing the boat ends the chapter');
  ok(m.flags.includes('memory:chapter-failed:1') && !Object.keys(m.chapterBest).length && t.chapterBest[1] >= 1, 'and it is failed: nothing is won by it, while a shipment that ran is a win');
  const j = atDoor(13, x => { x.selectedAnchor = 'makelansilta'; });
  const last = beat('enc-jaska-last-light');
  chooseEncounter(j, last, last.choices[0], data);
  ok(!j.endingId && j.flags.some(f => f.startsWith('memory:pasila-forecast:')), 'day 7 points at Pasila instead of ending there');
  ok(forecastEnding(j, data)?.id?.startsWith('pasila-'), 'the forecast names an ending');
}

// A whole chapter, walking the quietest open way through every block.
{
  const data = makeData();
  const s = createState(content);
  for (let guard = 0; guard < 40 && currentSchedule(s, content); guard += 1) {
    if (isDoorBlock(s, content) && !s.doors.taken[s.scheduleIndex]) {
      const offers = offerDoors(s, data, doors);
      ok(takeDoor(s, data, doors, offers[0].template).ok, `a door is taken at block ${s.scheduleIndex}`);
    }
    const enc = currentEncounter(s, data);
    s.selectedAnchor = currentSchedule(s, content).anchor_id;
    const quiet = [...enc.choices].reverse().find(c => choiceStatus(c, s, data).ok && !c.effects.some(fx => fx.startsWith('start-battle')));
    ok(Boolean(quiet), `${enc.id} has an open, fight-free way`);
    chooseEncounter(s, enc, quiet, data);
    advanceSchedule(s, data);
  }
  ok(s.scheduleIndex === 20 && !currentSchedule(s, content), 'all twenty blocks play');
  ok(!s.endingId && s.chapterCleared, 'the chapter closes without ending the game');
}

// v4.92, a way home: someone lost brings their own door, every door block,
// beside the fight door; nobody lost, and it never shows.
{
  const data = makeData();
  const crew = content.crew.slice(0, 3).map(c => c.id), home = ['favour-find-them', 'favour-bail'];
  const setUp = (i, seed, mutate) => atDoor(i, s => { s.contentId = `${content.id}#${seed}`; s.recruited = [...crew]; s.deployed = [...crew]; mutate?.(s); });
  let leak = 0, found = 0, bailed = 0, fightToo = 0, n = 0;
  for (let seed = 0; seed < 40; seed += 1) for (const i of doorIdx) {
    n += 1;
    if (offerDoors(setUp(i, seed), data, doors).some(o => home.includes(o.template))) leak += 1;
    const gone = offerDoors(setUp(i, seed, s => { s.crewStatus[crew[1]].status = 'missing'; }), data, doors);
    if (gone.some(o => o.template === 'favour-find-them')) found += 1;
    if (gone.some(o => canFight(templateOf(doors, o.template, content)))) fightToo += 1; else if (!jobBlocks.includes(i)) fightToo += 1;
    const jailed = offerDoors(setUp(i, seed, s => { s.arrestedCrew.push(crew[2]); s.recruited = s.recruited.filter(x => x !== crew[2]); }), data, doors);
    if (jailed.some(o => o.template === 'favour-bail')) bailed += 1;
  }
  ok(leak === 0, `nobody lost, no way home on the board (${leak}/${n})`);
  ok(found === n, `someone missing: the way home is on every door block (${found}/${n})`);
  ok(bailed === n, `someone arrested: bail is on every door block (${bailed}/${n})`);
  ok(fightToo === n, `and the fight door is still there (${fightToo}/${n})`);
  let both = 0, extra = 0;
  for (let seed = 0; seed < 40; seed += 1) for (const i of doorIdx) {
    const two = offerDoors(setUp(i, seed, s => { s.crewStatus[crew[1]].status = 'missing'; s.arrestedCrew.push(crew[2]); s.recruited = s.recruited.filter(x => x !== crew[2]); }), data, doors);
    if (home.every(h => two.some(o => o.template === h))) both += 1;
    if (two.filter(o => !home.includes(o.template)).length >= 2) extra += 1;
  }
  ok(both === n, `one missing and one arrested: both ways home are on the board (${both}/${n})`);
  ok(extra === n, `and they come on top of the day's work, never instead of it (${extra}/${n})`);

  const missing = setUp(15, 0, s => { s.crewStatus[crew[1]].status = 'missing'; s.doors = { offers: { 15: [{ template: 'favour-find-them', anchor: 'torkkelinmaki' }] }, taken: {} }; });
  ok(requirementStatus('missing-crew>=1', missing, data).ok && !requirementStatus('arrested-crew>=1', missing, data).ok, 'missing and arrested are counted apart');
  ok(takeDoor(missing, data, doors, 'favour-find-them').ok, 'the way home is a door like any other');
  const find = currentEncounter(missing, data);
  ok(chooseEncounter(missing, find, find.choices.find(c => c.id === 'go'), data).ok, 'go and get them');
  ok(missing.crewStatus[crew[1]].status === 'wounded' && missing.recruited.includes(crew[1]) && missing.flags.includes(`memory:found:${crew[1]}`), 'they come home hurt, and it is remembered');
  ok(!requirementStatus('missing-crew>=1', missing, data).ok, 'and nobody is missing now');
  advanceSchedule(missing, data);
  missing.crewStatus[crew[2]].status = 'missing';
  ok(offerDoors(missing, data, doors).some(o => o.template === 'favour-find-them'), 'the next one lost gets the door again: it can be taken more than once');

  const jailed = setUp(15, 0, s => { s.arrestedCrew.push(crew[2]); s.recruited = s.recruited.filter(x => x !== crew[2]); s.cash = 200; s.doors = { offers: { 15: [{ template: 'favour-bail', anchor: 'piritori' }] }, taken: {} }; });
  ok(takeDoor(jailed, data, doors, 'favour-bail').ok, 'bail is a door');
  const bail = currentEncounter(jailed, data), pay = bail.choices.find(c => c.id === 'pay');
  ok(chooseEncounter(jailed, bail, pay, data).ok && jailed.cash === 80, 'bail costs €120');
  ok(jailed.recruited.includes(crew[2]) && !jailed.arrestedCrew.includes(crew[2]) && jailed.crewStatus[crew[2]].status === 'available', 'and they are back on the roster');
  const broke = setUp(15, 0, s => { s.arrestedCrew.push(crew[2]); s.recruited = s.recruited.filter(x => x !== crew[2]); s.cash = 50; });
  ok(!requirementStatus('cash>=120', broke, data).ok && pay.requirements.includes('cash>=120'), 'and cannot be paid without the money');
}

console.log(`doors: ${checks} checks passed`);
