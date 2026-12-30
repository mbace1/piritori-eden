// The chapter turn (H7 of The Long Game, owner greenlight 2026-09-29).
//
// Owner, answer 22: weapons carry; cash and produce need not, and a chapter
// opens on a standard stake instead. That is the GDD persistence table
// (2026-08-22) read literally: what you built persists, what you were
// granted does not. `content.chapter_turn.rules` says what happens to each
// thing, one word each:
//   carry  - it crosses the boundary as it is
//   reset  - it goes back to nothing (stock) or to what is re-earned (unlocks)
//   stake  - cash: the chapter opens on `opening_cash_eur`, whatever you had
//
// The rules are data so they can be TESTED both ways (the owner: "let's test
// these") without touching this file. `turnPlan` reads the save and changes
// nothing; `turnChapter` applies it and is the only writer.
//
// Pure: no DOM, no clock. The browser and bare node share this file.

const ROWS = [
  { key: 'cash', label: 'Cash', read: s => s.cash, money: true },
  { key: 'stock', label: 'Stock', read: s => Object.values(s.stock ?? {}).reduce((a, b) => a + b, 0) },
  { key: 'gear', label: 'Weapons and gear', read: s => (s.equipment ?? []).length },
  { key: 'crew', label: 'Crew', read: s => (s.recruited ?? []).length },
  { key: 'relationships', label: 'Standing with people', read: s => Object.keys(s.relationships ?? {}).length },
  { key: 'upgrades', label: 'Built upgrades', read: s => (s.upgrades ?? []).length },
  { key: 'debt', label: 'Debt', read: s => s.debt, money: true },
  { key: 'obligations', label: 'Favours owed', read: s => Object.values(s.obligations ?? {}).filter(Boolean).length },
  { key: 'markka', label: 'Markka', read: s => s.markka },
  { key: 'exit_fund', label: 'Exit fund', read: s => s.exitFund, money: true },
  { key: 'mission_unlocks', label: 'Mission unlocks', read: s => (s.revealedMissions ?? []).length },
];

function rules(content) {
  return content?.chapter_turn?.rules ?? {};
}

/** One row per thing the rules name: what it is now, and what the next chapter opens with. */
export function turnPlan(state, content) {
  const r = rules(content);
  const stake = content?.chapter_turn?.opening_cash_eur ?? 0;
  return ROWS.filter(row => r[row.key]).map(row => {
    const now = row.read(state) ?? 0;
    const rule = r[row.key];
    const next = rule === 'carry' ? now : rule === 'stake' ? stake : 0;
    return { key: row.key, label: row.label, rule, now, next, money: Boolean(row.money) };
  });
}

/** How the chapter ended: its tier (0 is failed), whether that is a win, and what the content says of it. Null while it runs. */
export function chapterResult(state, content) {
  if (!state.chapterCleared || !state.lastEndingOutcome) return null;
  const said = chapterTiers(state, content).find(t => t.id === state.lastEndingOutcome);
  return said ? { ...said, win: said.tier > 0, best: Math.max(said.tier, state.chapterBest?.[state.chapter] ?? 0) } : null;
}

/** Every way this chapter can end, the best last. A win opens what it says and what every lesser win says. */
export function chapterTiers(state, content) {
  const results = content?.chapters?.find(c => c.index === state.chapter)?.ending?.results ?? {};
  return Object.entries(results).filter(([, r]) => Number.isInteger(r?.tier)).map(([id, r]) => ({ id, ...r })).sort((a, b) => a.tier - b.tier);
}

/** The best this chapter ever went, kept. */
export function recordResult(state, content) {
  const r = chapterResult(state, content);
  if (r?.win) state.chapterBest = { ...(state.chapterBest ?? {}), [state.chapter]: r.best };
}

/**
 * The same ten days again. `fresh` is a new campaign. What you built comes with
 * you and what you were granted does not (GDD, 2026-08-22): people, gear, who
 * knows you and what you built, by the chapter turn's own rules, and every door
 * a better ending opened. Money, stock, debts and the days begin as they began.
 */
export function replayChapter(state, content, fresh) {
  const r = rules(content);
  recordResult(state, content);
  if (r.gear === 'carry') fresh.equipment = structuredClone(state.equipment ?? fresh.equipment);
  if (r.upgrades === 'carry') fresh.upgrades = [...(state.upgrades ?? [])];
  if (r.relationships === 'carry') fresh.relationships = { ...fresh.relationships, ...state.relationships };
  if (r.crew === 'carry') {
    const first = structuredClone(fresh.crewStatus ?? {});
    // Help hired for one job does not come along, as at a chapter turn.
    fresh.recruited = (state.recruited ?? []).filter(id => !state.temporaryCrew?.includes(id));
    for (const key of ['crewStatus', 'hiredCrew', 'crewFights', 'retiredCrew', 'arrestedCrew', 'crewPerks', 'crewSkills', 'crewPerkPoints', 'crewAptitudes', 'trainedCrew', 'carry']) {
      if (state[key]) fresh[key] = structuredClone(state[key]);
    }
    // Aatami starts his ten days on his feet, and somebody the story brings in,
    // who is not with him now, is met again as for the first time.
    const again = [content.protagonist?.id, ...(content.crew ?? []).map(c => c.id).filter(id => !fresh.recruited.includes(id))].filter(Boolean);
    for (const id of again) if (first[id]) fresh.crewStatus[id] = first[id];
    fresh.arrestedCrew = (fresh.arrestedCrew ?? []).filter(id => !again.includes(id));
    fresh.retiredCrew = (fresh.retiredCrew ?? []).filter(id => !again.includes(id));
  }
  // What was played last time comes up last this time (doors.js).
  fresh.scenesBefore = [...new Set([...(state.scenesBefore ?? []), ...Object.keys(state.choices ?? {})])];
  return keepBest(state, fresh);
}

/** A new campaign still knows how well the chapters have gone before. */
export function keepBest(state, fresh) {
  fresh.chapterBest = { ...(state?.chapterBest ?? {}) };
  return fresh;
}

/** Where the next chapter is authored, or null (the slice authors one). */
export function nextChapter(state, content) {
  return content?.chapters?.find(c => c.index === state.chapter + 1) ?? null;
}

/**
 * Turn the chapter over. Only after the chapter's ending has run. Applies the
 * rules, opens the next chapter's goal, and returns the plan it applied.
 */
export function turnChapter(state, content) {
  if (!state.chapterCleared) return { ok: false, reason: 'chapter-not-cleared' };
  if (chapterResult(state, content)?.win === false) return { ok: false, reason: 'chapter-failed' };
  const plan = turnPlan(state, content);
  const r = rules(content);
  if (r.cash === 'stake') state.cash = content.chapter_turn.opening_cash_eur ?? 0;
  if (r.cash === 'reset') state.cash = 0;
  if (r.stock === 'reset') state.stock = Object.fromEntries(Object.keys(state.stock ?? {}).map(k => [k, 0]));
  if (r.gear === 'reset') state.equipment = [];
  if (r.crew === 'reset') { state.recruited = []; state.deployed = []; }
  if (r.relationships === 'reset') state.relationships = Object.fromEntries(Object.keys(state.relationships ?? {}).map(k => [k, 0]));
  if (r.upgrades === 'reset') state.upgrades = [];
  if (r.debt === 'reset') state.debt = 0;
  if (r.obligations === 'reset') state.obligations = {};
  if (r.markka === 'reset') state.markka = 0;
  if (r.exit_fund === 'reset') state.exitFund = 0;
  if (r.mission_unlocks === 'reset') state.revealedMissions = [];
  // Help hired for one job does not follow you into the next chapter.
  const lent = new Set(state.temporaryCrew ?? []);
  state.recruited = state.recruited.filter(id => !lent.has(id));
  state.deployed = state.deployed.filter(id => !lent.has(id));
  state.temporaryCrew = [];
  state.leftCrew = [];   // whoever was let go may be asked again in the next one

  const from = state.chapter;
  state.chapter += 1;
  state.chapterCleared = false;
  state.chapterEarned = 0;
  state.chapterLootTaken = 0;
  state.chapterFightsWon = 0;
  state.lastEndingOutcome = '';
  const def = nextChapter({ chapter: from }, content);
  const goal = def?.goal ?? {};
  if (['money', 'loot', 'fights'].includes(goal.type)) state.chapterGoal = goal.type;
  if (goal.threshold != null) state.chapterThreshold = goal.threshold;
  state.flags = Array.isArray(state.flags) ? state.flags : [];
  if (!state.flags.includes(`memory:chapter-turned:${from}`)) state.flags.push(`memory:chapter-turned:${from}`);
  state.logs = Array.isArray(state.logs) ? state.logs : [];
  state.logs.unshift(`Chapter ${state.chapter} opens on €${state.cash}.`);
  state.logs.length = Math.min(24, state.logs.length);
  return { ok: true, plan, authored: Boolean(def) };
}
