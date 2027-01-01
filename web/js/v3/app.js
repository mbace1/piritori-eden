import { availableVisits, openVisit, activeVisit, chooseVisit, leaveVisit } from './visits.js?v=25';
import { settleScreen, enterScreen } from './screens.js?v=14';
import { mountNewsreader, disposeNewsreader } from './newsreader.js?v=2';
import { renderChapterPeople } from './chapter-narrative.js?v=4';
import { loadGameData, loadMarketNews, loadStreet, loadTalks, loadFaces, loadStage, STAGES, shortestPath, assetUrl } from './content.js?v=12';
import { leave as leaveScreen, arrive as arriveAt, passage } from './passage.js?v=10';
import { mountTitle } from './title.js?v=1';
import { pictureHtml, fitPicture, sceneClock, SQUARES } from './scenery.js?v=2';
import { icon, markOf, hasMark } from './icons.js?v=1';
import { nudge as moveMap, mountCityBoard, travel, finish as finishTrip, travelling, toggleWide, isWide, waysOf, cityBoard, linesAt, rideFilm, drawChip } from './city-board.js?v=11';
import {
  SAVE_KEY, createState, throwDice, loadState, saveState, currentSchedule, currentEncounter,
  formatBlock, requirementStatus, choiceStatus, chooseEncounter, advanceSchedule, deployedCrew,
  applyEffects, commitRoute, costOf,
  crewRecord, hiringPoolFor, hireFromPool, looksOf, nightWages, canLetGo, letCrewGo,
  shipmentCrew, shipmentRoutes, shipmentOdds, defaultShipmentPlan, crewState,
  isNamed, careerLeft, careerIsVisible, ageCrew,
  levelOf, unspentPerkPoints, perkValue, skillsOf, skillOffer, spendPerk,
  learnSkill, spendPerkPointOnSkill, train, giveBack,
  droppedKit, takeLoot, loseKitOf, canFenceHere, sellLoot, resaleAt, conditionWord, isPurchasable,
  canShopHere, buyOf, buyEquipment, streetStock,
  battleCrew, chapterProgress, chapterGoalMet, chapterEndingAvailable, attemptChapterEnding, settleMission,
  forecastEnding, recordFight, fightsToday, fighters, stepBackIfReady, forOneJob,
} from './state.js?v=30';
import { wouldLose, makeRoom, setAside, onShelf, bringBack, started, dayOf } from './shelf.js?v=11';
import { createPauseMenu } from './pause.js?v=9';
import { createPlaylog, summarise, report as playReport } from './playlog.js?v=4';
import { TESTS } from './testlist.js?v=5';
import { playScene, scene } from './cinema.js?v=3';
import * as arrivalSound from './arrival-sound.js?v=5';
import { wake as wakeSound, till, steps, sting, murmur, bell, spit, thud, tram as tramSound, soundOn, setSound, soundState } from './sound.js?v=8';
import { createFaces, beatsOf, onPicture } from './talk.js?v=7';
import { marked } from './moods.js?v=1';
import { slotLook } from '../../../people/looks.mjs?v=1';
import { storyPad } from './pad-story.js?v=3';
import { rumbleOn, setRumble } from '../pad.js?v=1';
import { warmFight } from './warm.js?v=4';
import { createStage } from './stage.js?v=14';
import { whyLocked } from './locks.js?v=3';
import { board, bestTrade, known, markSeen, INFO } from './board.js?v=17';
import { goodsOf, nameOfGood, held, carried, room, priceAt, isMarket, contactAt, newsNow, weekOf, buyPack, sellPack, buyBlocker, sellBlocker, sendPack, nextCarry, buyCarry, streetAt, streetSays, hear, heardNow, tipSays, askAround, ASK_EUR, takeFind, bulkOffer, sellBulk, badOf, knowsBad, throwAway, talkedAbout } from './trade.js?v=13';
import { previewJourney, commitJourney } from './journey.js?v=26';
import { buyBowl, bowlBlocker, BOWL_EUR, TOKO_ANCHOR, tokoWeapons, buyFromToko, tokoSaid, tokoTip } from './toko.js?v=27';
import { loadCutin, CUTINS, W as CUTIN_W, H as CUTIN_H } from './cutin-stage.js?v=5';
import { loadStory, caseBoard, keyCluesFound, caseBlocker, caseKnown, resolveCase, briefing, settleCut } from './story.js?v=24';
import { turnPlan, nextChapter, chapterResult, chapterTiers, replayChapter, keepBest } from './chapter.js?v=5';
import { loadDoors, loadDoorPictures, loadPlaceFilms, offerDoors, takeDoor, doorBlocker, templateOf, registerTaken, doorFightEffects, canFight, isDoorBlock, standAtScene, homeOf, escalation } from './doors.js?v=24';
import { loadFamilies, standings, settleStanding } from './standing.js?v=2';
import { loadPlaces, stageFight, doorFightStage, roadFightStage, placeAt } from './places.js?v=2';
import { PERK_MOST } from '../../fight-module/tactics.js?v=19';
import { whoCarries, giveTo, usable, weaponName, weaponDoes, whoHasIt, pieceHolders, firstName, BARE } from './arms.js?v=10';
import { doorOuting, roadOuting, missionOuting, missionStakes, outingUrl, openingLine, openOuting, settledOuting, outingLines, outingSpoils, settledFlag, moveOuting } from './outing.js?v=20';
import { loadRoadEvents, rollRoad, resolveRoad, pendingRoad, choiceOpen, forceRoad, settleRoad } from './road.js?v=27';
import {
  createBattleState, attachGrowth, selectedUnit, selectUnit, selectAction, playerAttack, brace, useItem,
  validMoveCells, moveUnit, endPlayerPhase, autoCommand, withdrawBattle,
  negotiateBattle, resultEffects, injuredPlayers, selectStance,
  policeAwaitingPosture, choosePolicePosture, takenByPolice, savedFromPolice, POLICE_POSTURE,
  attackTargets, syncAlliesFor, coverStandingLine, coverAttackLine,
} from './battle.js?v=33';
import { LANES, ROWS, totalRows, depthOf, parseSlotKey, slotKey, describeSlot } from './grid.js?v=2';
import { boot as bootChrome } from './chrome.js?v=2';
import { STANCE, STANCES } from './stance.js?v=2';
import { mountBattleStage3D, disposeBattleStage3D, setBattleLights } from './render3d.js?v=22';
import { positionBattleDOM } from './stage-camera.js?v=5';

const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const money = value => `€${Math.floor(Number(value) + 1e-6).toLocaleString('fi-FI')}`;
const cap = value => String(value ?? '').replaceAll('-', ' ').replaceAll('_', ' ').toUpperCase();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Stance labels are the exact English/Finnish/Japanese Godot already ships
// (`locale/ui.csv` battle.stance_*) — one vocabulary for one concept, not a
// second translation of the same three words.
const UI = {
  en: {
    route: 'Map', encounter: 'Encounter', ledger: 'Ledger', battle: 'To the fight', news: 'News',
    enter: 'Enter', continue: 'Let the time pass', back: 'Go on', planning: 'Plan a route',
    commit: 'Pin it', clear: 'Leave it', send: 'Send one pack', objective: 'OBJECTIVE',
    start_training: 'Start training',
    attack: 'ATTACK', move: 'REPOSITION', brace: 'BRACE', end: 'END TEAM TURN',
    use_item: 'USE',
    auto: 'AUTO TEAM', withdraw: 'WITHDRAW', negotiate: 'NEGOTIATE',
    stance: 'STANCE', stance_AGGRESSIVE: 'AGGRESSIVE', stance_DEFENSIVE: 'DEFENSIVE', stance_HOLD_THE_LINE: 'HOLD THE LINE',
    police_here: 'POLICE ARE HERE', police_one_down: 'of the crew is on the ground.',
    police_many_down: 'of the crew are on the ground.',
    police_back_off: 'BACK OFF — LEAVE THEM', police_help: 'GO BACK FOR THEM',
    in_cover: 'Behind the %s',
    cover_blocks: 'Blocked — nothing gets through that.',
    cover_intercepts: 'Something is in the way. The swing will be caught.',
    cover_pierced: 'This weapon goes through it.',
    'crew.train': 'Train with a veteran',
    'crew.trained': 'Already trained',
    'perk.strength': 'Strength',
    'perk.speed': 'Speed',
    'perk.wits': 'Wits',
    'perk.nerve': 'Nerve',
    'perk.toughness': 'Toughness',
  },
  fi: {
    route: 'Kartta', encounter: 'Kohtaaminen', ledger: 'Kirjanpito', battle: 'Taisteluun', news: 'Uutiset',
    enter: 'Mene sisään', continue: 'Anna ajan kulua', back: 'Jatka', planning: 'Suunnittele reitti',
    commit: 'Kiinnitä reitti', clear: 'Jätä sikseen', send: 'Lähetä yksi pakkaus', objective: 'TAVOITE',
    start_training: 'Aloita harjoitus',
    attack: 'HYÖKKÄÄ', move: 'VAIHDA ASEMAA', brace: 'SUOJAA', end: 'LOPETA VUORO',
    use_item: 'KÄYTÄ',
    auto: 'AUTO-JOUKKUE', withdraw: 'VETÄYDY', negotiate: 'NEUVOTTELE',
    stance: 'ASENTO', stance_AGGRESSIVE: 'HYÖKKÄÄVÄ', stance_DEFENSIVE: 'PUOLUSTAVA', stance_HOLD_THE_LINE: 'PIDÄ LINJA',
    police_here: 'POLIISI ON PAIKALLA', police_one_down: 'jäsen makaa maassa.',
    police_many_down: 'jäsentä makaa maassa.',
    police_back_off: 'PERÄÄNNY — JÄTÄ HEIDÄT', police_help: 'MENE HEIDÄN LUOKSEEN',
    in_cover: '%s takana',
    cover_blocks: 'Estetty — mikään ei mene läpi.',
    cover_intercepts: 'Jotain on tiellä. Isku jää kiinni.',
    cover_pierced: 'Tämä ase menee siitä läpi.',
    'crew.train': 'Harjoittele veteraanin kanssa',
    'crew.trained': 'Jo harjoiteltu',
    'perk.strength': 'Voima',
    'perk.speed': 'Nopeus',
    'perk.wits': 'Äly',
    'perk.nerve': 'Hermo',
    'perk.toughness': 'Sitkeys',
  },
  ja: {
    'crew.train': 'ベテランに訓練してもらう',
    'crew.trained': '訓練済み',
    'perk.strength': '力',
    'perk.speed': '速さ',
    'perk.wits': '知恵',
    'perk.nerve': '胆力',
    'perk.toughness': '頑丈さ',
  },
};

let data;
let state;
// The play log (v4.103, playlog.js): what this device's player did. Local
// until they press SEND in the pause menu's PLAYTEST NOTES.
let playlog = null, playlogEnded = false;
// The build's label, said in the pause menu and on every playtest note.
const APP_VERSION = 'v4.158';
// The road (road.js): events in transit and on arrival. Empty until loaded,
// and a failed load leaves the city exactly as it was, with no events.
// Waist-up cut-ins (cutin-stage.js; owner, 2026-10-23: NPCs "zoomed from waist up layered over with a text bubble and
// talk options", the level behind). For now a PREVIEW reached by ?cutin=<who> (CLAUDE.md rule 6, the phone debug rule):
// the words come from the authored slice, a choice makes the speaker react and says what it would do, and nothing is
// applied or saved. The slice has no spoken lines for Jaska yet, so his bubble carries the encounter's opening.
const CUTIN_TABS = ['#C5A044', '#38B8C8', '#676B6B'];
const CUTIN_TAGS = { DOCUMENTED: '#C5A044', INFERENCE: '#38B8C8', ACCUSATION: '#B5523B', FICTION: '#676B6B' };
const CUTIN_SCRIPT = {
  jaska: () => { const e = data.encounters.get('enc-jaska-receipt'); return e && { plateId: e.scene_asset_id,
    lines: [{ text: e.opening, clip: 'talk' }],
    choices: e.choices.map(c => ({ label: c.label, reply: c.forecast, clip: c.effects.some(x => /^relationship:jaska:-/.test(x)) ? 'shake' : 'nod' })) }; },
  // Aatami's side of the same conversation: the choices are what he says
  aatami: () => { const e = data.encounters.get('enc-jaska-receipt'); return e && { plateId: e.scene_asset_id,
    lines: e.choices.map(c => ({ text: c.label, clip: 'talk' })) }; },
  arvo: () => { const n = data.news.get('news-markka-afterlife'); return n && { lines: [
    { tag: 'ARVO LINDE', text: n.arvo_copy, clip: 'read' }, { tag: 'DOCUMENTED', text: n.documented, clip: 'glance' },
    { tag: 'INFERENCE', text: n.inference, clip: 'gesture' }, n.accusation && { tag: 'ACCUSATION', text: n.accusation, clip: 'read' },
    { tag: 'FICTION', text: n.fiction, clip: 'nod' }].filter(Boolean) }; },
};
// The overlay both uses share: a 9:16 canvas, the words laid over the speaker's bubble or copy card, the buttons.
function cutinShell(label, onClose) {
  const el = document.createElement('div');
  el.className = 'cutin'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label);
  el.innerHTML = '<div class="cutin-frame"><canvas class="cutin-canvas" aria-hidden="true"></canvas><div class="cutin-words" aria-live="polite"></div><div class="cutin-options"></div></div>';
  document.body.append(el);
  const canvas = el.querySelector('canvas'), words = el.querySelector('.cutin-words'), options = el.querySelector('.cutin-options');
  const pct = (v, of) => `${(v / of * 100).toFixed(3)}%`;
  const box = b => `left:${pct(b.x, CUTIN_W)};top:${pct(b.y, CUTIN_H)};width:${pct(b.w, CUTIN_W)};height:${pct(b.h, CUTIN_H)}`;
  const onKey = event => { if (event.key === 'Escape') onClose(); };
  addEventListener('keydown', onKey);
  let current = null;
  return {
    el,
    /** Put this speaker on the canvas and show a line; buttons are [label, action, { disabled, note }]. */
    show(stage, line, buttons) {
      if (current !== stage) { current?.detach(); stage.attach(canvas); current = stage; }
      const cast = stage.cast, news = cast.layout === 'news';
      words.className = `cutin-words cutin-${cast.layout}`; words.style.cssText = box(news ? cast.copy : cast.bubble);
      options.style.cssText = box(news ? { x: 600, y: 1784, w: 440, h: 110 } : { x: 470, y: 1500, w: 580, h: 394 });
      words.style.setProperty('--tag', CUTIN_TAGS[line.tag] ?? '#676B6B');
      words.innerHTML = `<b>${esc(line.tag ?? cast.name)}</b><p>${esc(line.text)}</p>`;
      options.innerHTML = buttons.map(([text, , o = {}], i) => `<button type="button" data-i="${i}" style="--tab:${CUTIN_TABS[Math.min(i, 2)]}" ${o.disabled ? 'disabled' : ''}><i></i><span>${esc(text)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></button>`).join('');
      options.querySelectorAll('button').forEach(b => { b.onclick = () => buttons[Number(b.dataset.i)][1](); });
      if (line.clip) stage.play(line.clip);
      options.querySelector('button:not([disabled])')?.focus();
    },
    close() { current?.detach(); current = null; el.remove(); removeEventListener('keydown', onKey); },
  };
}
async function openCutin(who) {
  const script = CUTIN_SCRIPT[who]?.();
  if (!script) { logToast(`unknown cut-in '${who}'`); return; }
  const stage = await loadCutin(data, who, { reducedMotion, ...behind(script.plateId) });
  if (!stage) { logToast(`cut-in '${who}' is not registered or failed to load`); return; }
  const shell = cutinShell(stage.cast.name, () => shell.close()), close = () => shell.close();
  shell.el.dataset.cutin = who;
  const leave = ['Leave', close];
  if (!script.choices) {
    const next = i => shell.show(stage, script.lines[i], [i + 1 < script.lines.length ? ['Next', () => next(i + 1)] : ['Close', close]]);
    next(0);
  } else {
    shell.show(stage, script.lines[0], [...script.choices.map(c => [c.label, () => shell.show(stage, { text: c.reply, clip: c.clip }, [leave])]), leave]);
  }
}

/** What a close view has behind it: the painting, or a frame of the place that stands in for it. */
const behind = id => (SQUARES[id] ? { plateUrl: placeFilms[SQUARES[id]]?.poster } : { plateId: id });

// ── talking (talk.js, content/talks-v1.json) ──────────────────────────────────────
// A meeting with written lines is a talk over the place it happens in: line by line, then what he can answer, then
// his answer and theirs, and only then what it came to. The choice itself is the very same button as ever, so it is
// paid, saved and refused the way it was. `?skip` (the phone debug door) goes straight to the choices; add `talk=on`
// to hear it anyway.
let talks = { people: {}, talks: {} }, faces = null, talk = null, line = null, stage = null;
const quickTalk = (query => query.has('skip') && query.get('talk') !== 'on')(new URLSearchParams(location.search));
const WIDE = '(min-width: 560px) and (min-aspect-ratio: 1/1)';   // room for the two of them side by side
const talkOf = encounter => (encounter && !quickTalk && wordsOf(encounter)) || null;
/** The words of a meeting; a job's are written once and said wherever and whenever it turns up. */
const wordsOf = encounter => talks.talks[encounter.id] ?? (encounter.door && talks.jobs?.[encounter.door] ? { ...talks.jobs[encounter.door], stage: sceneOf(encounter.anchor_override_id ?? data.sites.get(encounter.site_id)?.anchorId ?? state.selectedAnchor) } : null);
const sayer = id => talks.people[id] ?? { name: nameOf(id) };
/** Where the talk stands. It is a way of looking, never saved: a talk come back to opens at its end. */
function talkNow(encounter) {
  const words = talkOf(encounter), taken = state.choices[encounter.id];
  if (!words || (taken && !words.answers[taken])) { talk = null; return null; }
  if (talk?.id !== encounter.id) talk = { id: encounter.id, phase: taken ? 'reply' : 'lines', i: 0, told: '' };
  const beats = beatsOf(words, need => requirementStatus(need, state, data).ok), answer = words.answers[taken];
  if (taken && ['lines', 'ask'].includes(talk.phase)) talk.phase = answer.say ? 'answer' : 'reply';
  if (!taken && talk.phase === 'lines' && talk.i >= beats.length) talk.phase = 'ask';
  const step = talk.phase === 'answer' ? { ...answer, who: 'aatami' }
    : talk.phase === 'reply' ? { ...(answer.reply ? { who: answer.who, say: answer.reply } : { tell: answer.tell }), mood: answer.replyMood, shot: answer.replyShot, does: answer.replyDoes, jolt: answer.jolt && !answer.say }
      : beats[Math.min(talk.i, beats.length - 1)];
  return { words, beats, step, key: `${talk.phase}:${talk.phase === 'lines' ? talk.i : ''}` };
}
/** The words of a line; the one that matters is set heavier. */
const loudly = text => { const { plain, loud } = marked(text); let at = 0, out = ''; for (const [a, b] of loud) { out += `${esc(plain.slice(at, a))}<b>${esc(plain.slice(a, b))}</b>`; at = b; } return out + esc(plain.slice(at)); };
function talkSheet(encounter, now, choice, pendingBattle) {
  const { step } = now, who = step.who ? sayer(step.who).name : '', visit = state.mode === 'visit';
  const words = `<div class="talk-said"${step.who === 'aatami' ? ' data-me' : ''}>${who ? `<b class="who">${esc(who)}</b>` : ''}<div class="paper talk-paper"${who ? '' : ' data-tells'}><p class="talk-line">${loudly(step.say ?? step.tell)}</p></div></div>`;
  const on = title => option({ action: 'talk-on', cls: 'primary', title });
  if (talk.phase === 'lines') return `${words}<div class="talk-row">${on('Next')}${option({ action: 'talk-skip', cls: 'quiet', title: 'Skip' })}</div>`;
  if (talk.phase === 'answer' || (talk.last && talk.phase === 'reply')) return `${words}<div class="talk-row">${on('Next')}</div>`;
  if (talk.phase === 'ask') return `${words}${renderChoices(encounter)}
    ${visit ? '<button class="option quiet" data-action="leave-visit"><strong>Leave without choosing</strong></button>' : ''}${lookAround(encounter)}`;
  return `${words}<div class="outcome-card">${visit ? '' : `<div class="talk-came">${(state.lastOutcome?.length ? state.lastOutcome : [choice?.after ?? choice?.forecast ?? '']).map(item => `<p>${esc(item)}</p>`).join('')}</div>`}
    ${wayOn(visit, pendingBattle)}</div>`;
}
/** One step on, or the rest of a line that is still being said. */
function talkOn(skip = false) {
  if (!talk) return;
  if (line && !line.over && !skip) { line.finish(); return; }
  if (talk.phase === 'lines') { talk.i += 1; if (skip) talk.i = Infinity; } else if (talk.phase === 'answer') talk.phase = 'reply'; else { if (talk.last) toFight(); return; }
  tellOn();
}
/** The words for where the talk stands now, on the sheet that is already there. */
function tellOn() {
  const inner = document.querySelector('.encounter-copy .sheet-in'), encounter = state.mode === 'visit' ? activeVisit(state, data) : currentEncounter(state, data);
  if (!inner || !encounter) { render(); return; }
  const held = inner.contains(document.activeElement);
  inner.innerHTML = talkSheet(encounter, talkNow(encounter), encounter.choices.find(c => c.id === state.choices[encounter.id]), state.battle?.status === 'active');
  inner.scrollTop = 0; layPicture($('modeRoot')); mountTalk();
  if (held) inner.querySelector('button:not([disabled])')?.focus({ preventScroll: true });
}
/** A choice became a fight (v4.132): the last two lines are said first, and then the picture they were said in is what the
 *  fight's page opens on (js/cut.js). The fight is already saved, so nothing is lost if somebody leaves in the middle. */
function partTalk(encounter, choice) {
  const answer = state.mode === 'encounter' && talk?.id === encounter.id && talkOf(encounter)?.answers[choice.id]; if (!answer) return false;
  talk.last = true; talk.phase = answer.say ? 'answer' : 'reply'; tellOn(); return true;
}
let leaving = false;
function toFight() {
  const outing = openOuting(state); if (!outing || leaving) return; leaving = true; clearTimeout(talk?.wait); const live = stage?.live;
  const still = () => { const seen = document.querySelector('#modeRoot .scene-image'), w = seen?.videoWidth || seen?.naturalWidth, h = seen?.videoHeight || seen?.naturalHeight; if (!w) return null; try { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(seen, 0, 0, w, h); return c.toDataURL('image/jpeg', .84); } catch { return null; } };
  const go = () => { const last = live ? live.still?.() : still(); if (last) window.piritoriCut?.keep(last); location.assign(outingUrl(outing)); };
  if (!live?.still || reducedMotion) { go(); return; }
  // The sheet goes down and he fills the picture; that is the last of the talk.
  document.body.classList.add('cutting'); live.part?.(); setTimeout(go, 520);
}
function closeTalk() { faces?.clear(); stage?.live?.clear(); stage = null; talk = line = null; delete $('game').dataset.talk; $('game').removeAttribute('data-stage'); }
/** The place of this meeting, alive (stage.js), for a meeting that has one. Until it is here, and wherever it cannot be
 *  drawn, its picture stands still with the faces in front of it. */
const STILL = { piritori: 'esa', 'piritori-night': 'esa', 'piritori-bench': 'bench', karhupuisto: 'bear', 'toko-bar': 'bar', bank: 'teller', 'bank-evening': 'queue', helsinginkatu: 'runner', jade: 'mei', yard: 'ydoor', courtyard: 'gate', quay: 'quay', jaska: 'jwin', 'jaska-night': 'jwin', 'enc-karhupuisto-watch': 'pink', hakaniemi: 'haka', 'hakaniemi-night': 'haka', suvilahti: 'suvi', 'suvilahti-night': 'suvi', 'karhupuisto-night': 'bear', 'yard-day': 'ydoor', 'courtyard-day': 'gate', 'courtyard-night': 'gate', 'helsinginkatu-day': 'runner', 'quay-day': 'quay', 'road-under': 'under', 'road-van': 'van', 'road-van-day': 'van', 'road-vent': 'vent', 'road-vent-day': 'vent' };   // the place before it comes alive, or where it cannot
const stagePicture = (place, label, meeting) => pictureHtml(`stage-${place}`, `<img class="scene-image" src="${esc(new URL(`../../../art/v3/stages/${place}/${STILL[meeting] ?? STILL[place]}.webp?v=${STAGES}`, import.meta.url).href)}" alt="${esc(label)}">`, { ratio: 460 / 820 });
// Every place he can stand in, by day and by night: the same live 3D place its meetings are held in (v4.128).
const SCENES = { piritori: ['piritori', 'piritori-night'], siltasaari: ['bank', 'bank-evening'], vaasankatu: ['toko-bar', 'toko-bar'], makelansilta: ['jaska', 'jaska-night'], karhupuisto: ['karhupuisto', 'karhupuisto-night'], linjat_yard: ['yard-day', 'yard'], torkkelinmaki: ['courtyard-day', 'courtyard-night'], harju: ['helsinginkatu-day', 'helsinginkatu'], hakaniemi: ['hakaniemi', 'hakaniemi-night'], sornainen_harbour: ['quay-day', 'quay'], suvilahti: ['suvilahti', 'suvilahti-night'] };
// What happens between two places has a spot of its own where the words name one (`scene` in the road events); the rest is the street at Kurvi.
const ON_THE_WAY = { under: ['road-under', 'road-under'], van: ['road-van-day', 'road-van'], vent: ['road-vent-day', 'road-vent'] };
const KEEPERS = { 'toko-bar': 'toko' };   // who is always there
// The wide look at each of them, for the card of a place on the map.
const ACROSS = { piritori: 'wide', bank: 'bankw', 'bank-evening': 'queuew', 'toko-bar': 'barw', jaska: 'jaskaw', karhupuisto: 'bearw', yard: 'yardw', courtyard: 'courtw', helsinginkatu: 'stopw', hakaniemi: 'hakaw', quay: 'quayw', suvilahti: 'suviw' };
const cardPicture = id => { const set = sceneOf(id), view = ACROSS[set] ?? ACROSS[set?.replace(/-(day|night)$/, '')]; return view ? pictureHtml(`across-${set}`, `<img class="scene-image" src="${esc(new URL(`../../../art/v3/stages/${set}/${view}.webp?v=${STAGES}`, import.meta.url).href)}" alt="${esc(place(id))}">`, { ratio: 1000 / 560 }) : placePicture(id); };
const hourNow = () => (currentSchedule(state, data.content)?.block === 'day' ? 'day' : 'night');
const sceneOf = id => SCENES[id]?.[hourNow() === 'day' ? 0 : 1] ?? null;
function openStage(words, encounter) {
  if (stage?.id === encounter.id) return; stage?.live?.clear(); const mine = stage = { id: encounter.id, live: null };
  const who = [...new Set(['aatami', ...words.beats.map(b => b.who), ...Object.values(words.answers).map(a => a.who)])].map(id => talks.people[id]?.face).filter(Boolean).concat(words.beside ?? []);
  loadStage(who).then(({ people, url }) => createStage({ place: words.stage, url, people, reducedMotion, murmur, sound: { bell, spit, tram: tramSound } })).then(live => {
    if (stage !== mine) { live?.clear(); return; } mine.live = live; if (!live) return; faces?.clear(); mountTalk(true);
  }).catch(() => {});
}
/** Put the people on the picture and let the one whose turn it is speak. */
function mountTalk(changed = false) {
  if (state?.mode === 'ramen' && $('splash').hidden) { mountBar(changed); return; }
  const root = $('modeRoot'), screen = root.querySelector('.encounter-layout'), encounter = screen && (state.mode === 'visit' ? activeVisit(state, data) : currentEncounter(state, data));
  if (encounter?.choices.some(c => c.escalates || (c.effects ?? []).some(fx => /^battle:/.test(fx)))) warmFight();
  const now = screen && $('splash').hidden && root.querySelector('.talk-paper') ? talkNow(encounter) : null;
  if (!now) { mountPlace(root); return; }
  const { step, key, words, beats } = now, face = id => talks.people[id]?.face, wide = matchMedia(WIDE).matches, first = talk.phase === 'lines' && talk.i === 0;
  const other = onPicture(talks, { beats }, step.who === 'aatami' ? null : step), speaks = step.who ?? null, here = [];
  // How it is played (content/talks-v1.json): a mood for whoever speaks and one for whoever hears it, how near, and whose face the line is about.
  const cast_ = step.who === 'aatami' ? step.on ?? other : 'aatami', moods = { [face(speaks ?? other)]: step.mood ?? (speaks ? 'plain' : undefined), ...(step.hears ? { [face(cast_)]: step.hears } : {}) }, onOther = !wide && speaks === 'aatami' && step.on && face(step.on);
  $('game').dataset.talk = first && !speaks ? 'place' : talk.phase;
  // The place first, then who is in it. After that: on a phone whoever speaks, or whoever is spoken to; on a wide screen both.
  if (step.who !== 'aatami' || wide) if (other && !(first && !speaks)) here.push([face(other), 'left']);
  if (words.stage) openStage(words, encounter);
  const cast = stage?.live ?? faces; $('game').toggleAttribute('data-stage', Boolean(words.stage));
  // On a live place he is there from the first line on: that is what the line is about.
  const opens = first && !speaks && step.close && stage?.live?.opens;   // the thing the line is about, close
  if (stage?.live && first && !speaks && other && !opens) here.push([face(other), 'left']);
  if (onOther) here.push([onOther, 'left']); else if (speaks === 'aatami' || (wide && !first)) here.push([face('aatami'), 'right']);
  if (changed && line) { line.finish(); }
  cast?.mount(screen); cast?.show(here.filter(([f]) => cast.has(f)), talk.phase === 'ask' ? null : face(speaks) ?? null, talk.phase === 'ask' ? 'listen' : opens ? 'open' : speaks && !face(speaks) ? 'others' : onOther ? 'listen' : step.shot, talk.phase === 'ask' ? {} : moods, words.beside);
  const p = root.querySelector('.talk-line');
  if (talk.phase === 'ask' || talk.told === key || !cast) { cast?.hush(); line = null; return; }
  if (step.does) cast.act?.(step.by ?? face(step.who) ?? face(other), step.does); if (step.jolt) { cast.jolt?.(); thud(); }
  const ends = talk; talk.told = key; line = cast.say(p, sayer(step.who).voice ?? 0, () => { line = null; if (ends.last && ends.phase === 'reply') ends.wait = setTimeout(() => { if (talk === ends) toFight(); }, 1500 + p.textContent.length * 28); });
}

/** Nobody is talking: the place he stands in, alive, with nobody in it but whoever is always there. */
function mountPlace(root) {
  const screen = root.querySelector('.picture-screen'), place = $('splash').hidden && screen?.querySelector('.scene-card [data-scene^="stage-"]')?.dataset.scene.slice(6), id = `place:${place}`;
  if (!place || screen.classList.contains('encounter-layout')) { closeTalk(); return; }
  if (stage?.id !== id) { closeTalk(); openStage({ stage: place, beats: KEEPERS[place] ? [{ who: KEEPERS[place] }] : [], answers: {} }, { id }); }
  $('game').toggleAttribute('data-stage', true); if (!stage.live) return;
  stage.live.mount(screen); stage.live.show(KEEPERS[place] ? [[KEEPERS[place], 'left']] : [], null, 'whole');
}

/** Toko's own screen is his bar as well: he says the evening's line, and nods at whoever pays. */
const BAR = { id: 'tokon-ramen', words: { stage: 'toko-bar', beats: [{ who: 'toko' }], answers: {} } };
let barSaid = '';
function mountBar(changed) {
  const screen = $('modeRoot').querySelector('.ramen-layout'), lines = [...(screen?.querySelectorAll('.toko-line') ?? [])], p = lines.at(-1); if (!p) { closeTalk(); return; }
  if (stage?.id !== BAR.id) { faces?.clear(); barSaid = ''; } openStage(BAR.words, BAR); $('game').toggleAttribute('data-stage', true); delete $('game').dataset.talk;
  const cast = stage.live ?? faces; if (changed && line) line.finish(); cast?.mount(screen);
  if (!cast?.has('toko')) return; const now = p.textContent, new_ = barSaid !== now; cast.show([['toko', 'left']], 'toko');
  if (!new_) { cast.hush(); return; } barSaid = now; if (lines.length > 1) stage.live?.nod('toko');
  line = cast.say(p, talks.people.toko?.voice ?? 0, () => { line = null; });
}

// ── The playtest links (ROADMAP.md G0) ────────────────────────────────────────────
// A playtest plays a fresh campaign, and it has to save: a Night Shift fight hands over through the save. So the
// campaign you had is put on the shelf first (shelf.js), and the title screen brings it back.
// The crew a jump's fight needs, fielded the way ?battle= fields them. Only the newly recruited are made available,
// so a jump from the pause menu never heals somebody in a real campaign.
function fieldCrew(n) {
  for (const crew of data.content.crew) {
    if (state.recruited.length >= n) break;
    if (state.recruited.includes(crew.id)) continue;
    state.recruited.push(crew.id);
    if (state.crewStatus[crew.id]) state.crewStatus[crew.id].status = 'available';
  }
  state.deployed = state.recruited.slice(0, 3);
}

// The Thursday Load (story.js). Empty until loaded; a failed load hides it.
let story = { missions: [], clues: [], case: null };
let roadEvents = { rules: { first_story_block: Infinity }, events: [] };
let doors = { rules: { offers_min: 0, offers_max: 0, scenes: {} }, templates: [] };
let placeFilms = {}; // place id -> { loop, poster }: the 3D place itself, with nobody in it
let doorPictures = {}; // door id -> { loop, poster }; a missing one shows the painted plate
// v4.71: where door and road fights happen (places.js). Empty: they keep the arena they name.
let places = { rules: {}, places: [] };
let routePlanning = false;
let routeDraft = [];
let observation = '';
let toastTimer;
let saidNow = ''; // what this tap has said so far (handleTap)

function tr(key, ...args) {
  let s = UI[state?.locale ?? 'en'][key] ?? UI.ja?.[key] ?? UI.en[key] ?? key;
  for (const a of args) s = String(s).replace('%d', String(a));
  return s;
}
// A debug jump (?encounter=) plays a throwaway campaign: it must never overwrite the real save.
let debugSession = false;
function persist() { if (!debugSession) saveState(state); }

// ── M1: where the player is LOOKING is not where Aatami IS ─────────────
// (design/CLAUDE_MAP_MISSION_NEXT_STEPS.md §1.) `state.selectedAnchor` stays
// presence: the one place visits, trades, fencing, the chapter operation and
// the story encounter are available. Tapping the map moves only this cursor,
// which is never saved and never touches the campaign — looking at a place is
// not an economic event. It is forgotten whenever the ground moves under it:
// a new or reloaded campaign (a different state object) or a schedule change.
let inspectionFocus = null;
let inspectionOwner = null;
let inspectionStamp = null;
function inspectedAnchorId() {
  if (inspectionOwner !== state || inspectionStamp !== state.scheduleIndex) {
    inspectionFocus = null;
    inspectionOwner = state;
    inspectionStamp = state.scheduleIndex;
  }
  return inspectionFocus ?? state.selectedAnchor;
}
function inspectAnchor(anchorId) {
  inspectedAnchorId();
  if (inspectionFocus !== anchorId) journeyDraft = null;
  inspectionFocus = anchorId;
}
function resetInspection() { inspectionFocus = null; inspectionOwner = null; journeyDraft = null; }
// M2: a journey PREVIEW is local like the cursor — Cancel, a reload or any
// change of ground throws it away, and a thrown-away preview was never saved.
let journeyDraft = null;
// The shipment plan being drawn up (owner, 2026-11-09: "a choice, odds shown").
// Local like journeyDraft: a reload goes back to the night's choices.
let shipmentDraft = null;
function currentJourney() {
  if (!journeyDraft) return null;
  if (journeyDraft.owner !== state || journeyDraft.preview.scheduleIndex !== state.scheduleIndex
    || journeyDraft.preview.origin !== state.selectedAnchor || journeyDraft.preview.destination !== inspectedAnchorId()) {
    journeyDraft = null;
  }
  return journeyDraft?.preview ?? null;
}
const JOURNEY_REFUSAL = {
  sealed: 'Sealed in this slice — you can look, not go.',
  unknown: 'There is no such place on this map.',
  'already-here': 'Aatami is already here.',
  'campaign-over': 'The chapter is over.',
  'in-battle': 'Not while a fight is on.',
  'in-visit': 'Finish the visit first.',
  disconnected: 'No public path reaches there from here.',
  stale: 'That plan no longer matches where Aatami is — plan the journey again.',
  'no-preview': 'Plan the journey first.',
};
/** The authored story lead: where the schedule's next encounter is. It is
 *  neither the inspection cursor nor necessarily where Aatami stands. */
function storyLeadId() { return currentSchedule(state, data.content)?.anchor_id ?? null; }
function presentAtLead() { const lead = storyLeadId(); return Boolean(lead) && state.selectedAnchor === lead; }
/** Areas Aatami can travel to. Sealed, landmark and the isolated training
 *  fixture are for looking at (training keeps its own button). */
function canTravelTo(anchor) { return anchor?.sliceState === 'active'; }
/**
 * The arrival (v4.123; the first one was v4.59, owner answer 8: "sure, setting
 * up"). A new campaign opens on Aatami's ride in, what he has on him and who
 * sees him come. It is told in design/STORY_PLAN.md §5 and played by cinema.js.
 * The money and the interest are read, never typed here: from the campaign that
 * begins, or, watched again from the book, from the one that began.
 */
function playArrival(from = state) {
  // Owner, answer 12: "Kallio Noir mystery and need to make some profits.
  // Dirty and dingy setting with some weird NPCs."
  const interest = data.content.campaign.settlement?.nightly_interest_eur;
  const debt = `Aatami steps off the 3 at Piritori with €${Math.round(from.cash)}, ${Math.round(from.markka)} mk and a debt of €${Math.round(from.debt)}${interest ? ` that grows by €${interest} every night` : ''}.`;
  return playScene([
    // The film's own cuts (web/tools/arrival-film/drawn.cjs, and arrival-sound.js hears them too).
    { picture: 'arrival-window', seconds: 104 / 24, at: '65% 50%' },
    { picture: 'arrival-comes', seconds: 108 / 24, push: [1, 1.08], at: '60% 45%' },
    { picture: 'arrival-steps', seconds: 140 / 24, at: '50% 40%' },
    { picture: 'arrival-sign', seconds: 96 / 24, push: [1, 1.05], at: '50% 60%' },
    { picture: 'arrival-watched', seconds: 60 / 24, push: [1, 1.03], at: '40% 40%' },
    { picture: 'arrival-sees', seconds: 96 / 24, push: [1.03, 1.08], at: '40% 40%' },
  ], { inside: $('game'), label: 'Arrival', film: 'arrival', sound: arrivalSound, lines: [
    { from: .5, to: 5.4, text: 'Kallio, 2003. It has rained for a week and the gutters have given up.' },
    { from: 7.4, to: 14.4, text: debt },
    { from: 15.1, to: 18.3, text: 'Up Vaasankatu the light at Tokon Ramen flickers.' },
    { from: 18.8, to: 25.1, text: 'The man in the fur hat is at the tram stop again. He was there yesterday. Nobody gets on with him.' },
  ], home: () => { const him = document.querySelector('.map-aatami circle')?.getBoundingClientRect(); return him?.width ? { x: him.left + him.width / 2, y: him.top + him.height / 2 } : null; } });
}

function logToast(message) {
  playlog?.add('toast', { message: String(message).slice(0, 160) });
  const toast = $('toast');
  saidNow = message;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

// Money you can FEEL: the cash card counts to its new value and says the
// change (+€68 / −€45) beside it. Presentation only — the number shown at the
// end is always state.cash, and the first render after a load or a new
// campaign shows no change (there is nothing to have changed from).
let shownCash = null, shownCashOwner = null;
function renderCash() {
  const el = $('cashValue');
  const to = Number(state.cash);
  const fmt = v => Math.floor(v + 1e-6).toLocaleString('fi-FI');   // whole euros: the cents stay in his pocket, not on the screen
  const from = shownCashOwner === state ? shownCash : null;
  shownCash = to; shownCashOwner = state;
  if (from === null || from === to) { el.textContent = fmt(to); return; }
  const card = el.closest('.res-cash');
  const delta = to - from;
  till(delta);
  card.querySelector('.cash-delta')?.remove();
  card.insertAdjacentHTML('beforeend', `<span class="cash-delta ${delta > 0 ? 'up' : 'down'}" aria-hidden="true">${delta > 0 ? '+' : '−'}€${fmt(Math.abs(delta))}</span>`);
  card.classList.remove('cash-moved'); void card.offsetWidth; card.classList.add('cash-moved');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pill = card.querySelector('.cash-delta');
  const drop = () => pill.remove();
  pill.addEventListener('animationend', drop, { once: true });
  if (reduce) setTimeout(drop, 2400);
  if (reduce) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = 650;
  const step = now => {
    if (shownCash !== to) return; // a newer change took over
    const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3;
    el.textContent = k < 1 ? fmt(from + (to - from) * e) : fmt(to);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderHud() {
  renderCash();
  $('markkaValue').textContent = Math.round(state.markka).toLocaleString('fi-FI');
  const goal = goalNow(), line = $('goalButton'), told = !line.hidden;
  $('goalOf').hidden = line.hidden = !goal;
  if (goal) {
    $('goalOf').textContent = `of ${goal.of}`;
    line.firstElementChild.style.width = `${Math.min(100, Math.round(goal.has / Math.max(1, goal.of) * 100))}%`;
    line.classList.toggle('met', goal.met);
    line.setAttribute('aria-label', `The boat, day ${goal.day} at night: ${money(goal.has)} of ${money(goal.of)}. Open your jobs`);
    if (!told && shownCashOwner === state && line.dataset.seen !== String(state.startedAt ?? state.seed)) { line.dataset.seen = String(state.startedAt ?? state.seed); line.closest('.hud').classList.add('goal-told'); setTimeout(() => line.closest('.hud').classList.remove('goal-told'), 2600); }
  }
  $('debtValue').textContent = Math.round(state.debt).toLocaleString('fi-FI');
  $('intelValue').textContent = state.intel;
  $('stockValue').textContent = state.stock.piri ?? 0;
  // The clock is the day and its half. Nothing on this screen counts what is left of it (owner, 2026-12-25).
  const [day, hour] = formatBlock(state, data.content).split(' · ');
  $('blockLabel').innerHTML = `${esc(day)}${hour ? ` ${icon(hour === 'DAY' ? 'sun' : 'moon', 'hour')}<span class="hour-word">· ${esc(hour)}</span>` : ''}`;
  $('blockLabel').setAttribute('aria-label', formatBlock(state, data.content));
  $('eraLabel').textContent = state.locale === 'fi'
    ? '2003 · AATAMI · ERA I · UI FI / TARINA EN (ALFA)'
    : '2003 · AATAMI · ERA I';
  document.documentElement.lang = state.locale;
}

// ── one picture (owner, 25 December 2026) ──────────────────────────────────
// "Layered UI with a animated art should be the view. Map should be big with
// large info screens of locations. Characters only show up when you enter a
// location." The screen is either the map or a place, edge to edge, and what you
// read and press floats over it in one sheet. Where he stands is a place you can
// step into: that is `inPlace`, a way of looking, never a rule and never saved.
let inPlace = false;
/** What is on the screen now: the mode, or on the map's own mode the place he is in. */
function screenNow() {
  if (onTheWay) return 'route';
  return state.mode === 'route' && inPlace && !routePlanning && currentSchedule(state, data.content) && data.anchors.has(state.selectedAnchor) ? 'place' : state.mode;
}
/** A bulletin that has aired and has not been watched. */
function newsWaiting() {
  const slot = currentSchedule(state, data.content), bulletin = data.content.news[0];
  return Boolean(bulletin) && !state.newsSeen.includes(bulletin.id) && (slot?.news_before === bulletin.id || state.scheduleIndex >= 4);
}

/** The few round buttons beside the picture: only the ones that lead somewhere now. */
function renderNav(screen) {
  const fight = state.mode === 'battle' || state.battle?.status === 'active';
  const over = state.endingId || !currentSchedule(state, data.content);
  const shown = over ? {} : { route: !['route', 'ledger'].includes(screen), encounter: false, ledger: screen !== 'ledger' && screen !== 'outing', battle: fight && state.mode !== 'battle', news: newsWaiting() && !['news', 'road'].includes(state.mode) };
  for (const button of $('modeNav').querySelectorAll('[data-mode-target]')) {
    const mode = button.dataset.modeTarget;
    button.hidden = !shown[mode];
    button.setAttribute('aria-current', state.mode === mode ? 'page' : 'false');
    button.setAttribute('aria-label', tr(mode));
    button.querySelector('span:last-child').textContent = tr(mode);
    if (mode === 'ledger') { const waits = growers().length > 0; button.classList.toggle('waits', waits); if (waits) button.setAttribute('aria-label', `${tr(mode)}: somebody can learn something`); }
  }
  $('game').dataset.mode = state.mode;
  $('game').dataset.screen = screen;
}

let onScreen = null; // the screen that is drawn now; state.mode may be ahead of it
function render() {
  const root = $('modeRoot');
  // Which screen holds is screens.js's rule (a pending road event, an open
  // outing, a closed visit, an empty road screen), not this function's.
  settleScreen(state);
  // Something waits half way: the map shows him getting that far first.
  const mode = screenNow();
  renderHud();
  renderNav(mode);
  const views = {
    outing: renderOuting,
    route: renderRoute,
    place: renderPlace,
    encounter: renderEncounter,
    visit: renderEncounter,
    ledger: renderLedger,
    battle: renderBattle,
    news: renderNews,
    road: renderRoad,
    shop: renderStreet,
    ramen: renderRamen,
    case: renderCase,
  };
  disposeNewsreader();
  const fresh = onScreen !== mode, film = fresh ? null : root.querySelector('.scene-viewport video.scene-image'), scrolled = fresh ? 0 : root.querySelector('.sheet-in')?.scrollTop ?? 0;
  leaveScreen(root, onScreen, mode, reducedMotion); onScreen = mode;
  root.style.setProperty('--now', sceneClock());
  root.innerHTML = (views[mode] ?? renderRoute)();
  // The same film on the same screen goes on; it does not start over.
  const next = film && root.querySelector('.scene-viewport video.scene-image');
  if (next && next.getAttribute('src') === film.getAttribute('src')) { next.replaceWith(film); film.play?.().catch(() => {}); }
  root.dataset.fresh = fresh;
  if (scrolled && !root.querySelector('.outcome-card')) { const inner = root.querySelector('.sheet-in'); if (inner) inner.scrollTop = scrolled; }
  playlog?.seen({ screen: state.mode, block: state.scheduleIndex, label: formatBlock(state, data.content),
    actions: [...root.querySelectorAll('[data-action]:not([disabled])')].filter(el => !el.closest('[hidden]')).map(el => el.dataset.action) }); // only what was on the screen
  if (state.chapterCleared && !playlogEnded) { playlogEnded = true; playlog?.add('ending', { outcome: state.lastEndingOutcome ?? '' }); }
  // A new screen starts at its top. The scroller is shared by every mode, so
  // coming back to the map after an encounter used to land mid-panel with the
  // map scrolled away. Same-mode re-renders keep their place.
  if (root.dataset.shown !== mode) { root.scrollTop = 0; root.dataset.shown = mode; }
  const speakerHost = root.querySelector('[data-speaker]');
  if (speakerHost) mountNewsreader(speakerHost, data.content.news[0].arvo_copy);
  mountTalk();

  // DESIGN_AUTHORITY.md addendum 2026-08-28: real 3D, not just registered
  // meshes, is one of the parity gaps this build owes Godot. Mounted here
  // rather than inside renderBattle() because it needs the REAL <canvas>'s
  // container already attached to the document (WebGL context creation
  // reads its size), which is only true after innerHTML has landed.
  // Same rule as the 3D stage below: a canvas must be attached and laid out
  // before it can be measured, so this runs after innerHTML, not inside
  // renderRoute()'s string.
  if (mode === 'route') mountMap();

  if (state.mode === 'battle' && state.battle) {
    mountBattleStage3D($('stage3dMount'), state.battle, data);
    // Both calls measure the SAME just-attached container; running this
    // right after gives the DOM grid/unit tokens the real projected
    // positions instead of `cellPosition()`'s static guess — see
    // `stage-camera.js`'s header for why the two ever disagreed.
    positionBattleDOM($('stage3dMount'), state.battle);
  } else {
    disposeBattleStage3D();
  }
  layPicture(root);
  const chip = $('mapChip'); if (!chip.parentElement.hidden) drawChip(chip);
  arriveAt(root);
}

/** What the sheet covers of the screen: its foot on a phone, its right side on a wide one. */
function covered(root) {
  const box = root.getBoundingClientRect(), sheet = root.querySelector('.sheet:not(.gone)')?.getBoundingClientRect(), hud = $('game').querySelector('.hud').getBoundingClientRect();
  const none = { top: Math.max(0, hud.bottom - box.top), right: 0, bottom: 0 };
  if (!sheet?.width) return none;
  // A sheet that floats on a large screen lies ON the picture; one that stands to the edge takes its side of it.
  const floats = box.right - sheet.right > 8 && box.bottom - sheet.bottom > 8;
  return sheet.left > box.left + box.width * .3 ? { ...none, right: Math.max(0, box.right - sheet.left), floats } : { ...none, bottom: Math.max(0, box.bottom - sheet.top) };
}
let pictureWatch = null;
function layPicture(root) {
  pictureWatch?.disconnect(); pictureWatch = null;
  const views = [...root.querySelectorAll('.scene-viewport')], map = root.querySelector('.map-stage'), says = $('toast'), c = covered(root);
  says.style.setProperty('--foot', `${c.bottom}px`); says.style.setProperty('--side', `${c.right}px`); if (!views.length && !map && !root.querySelector('.tv-shell')) return;
  const lay = () => { faces?.lay(); queueMicrotask(() => stage?.live?.lay()); const c = covered(root); for (const el of [root, $('toast')]) { el.style.setProperty('--foot', `${c.bottom}px`); el.style.setProperty('--side', `${c.right}px`); el.style.setProperty('--pic', `${c.floats ? 0 : c.right}px`); } for (const view of views) { const c = view.closest('.sheet') ? {} : covered(root); fitPicture(view, { right: c.floats ? 0 : c.right, bottom: Math.max(0, (c.bottom ?? 0) - 18) }); } };
  lay(); pictureWatch = new ResizeObserver(lay);
  for (const el of [...views, ...root.querySelectorAll('.sheet')]) pictureWatch.observe(el);
}

/** Which places the map keeps in the picture, and why. */
function mapPlaces() {
  const slot = currentSchedule(state, data.content), inspected = inspectedAnchorId(), open = openDoorAnchors();
  const present = data.anchors.has(state.selectedAnchor) ? state.selectedAnchor : slot?.anchor_id;
  return data.map.anchors.map(a => ({ id: a.id, label: a.label, lat: a.wgs84[0], lon: a.wgs84[1], open: a.sliceState === 'active',
    here: a.id === present, selected: a.id === inspected, lead: a.id === slot?.anchor_id, door: open.has(a.id) }));
}
function mountMap() {
  const stage = document.querySelector('.map-stage');
  if (stage) mountCityBoard(stage, { places: mapPlaces(), still: reducedMotion, plan: currentJourney()?.path ?? null,
    hour: currentSchedule(state, data.content)?.block === 'day' ? 'day' : 'night', covered: () => covered($('modeRoot')), floats: () => [...document.querySelectorAll('.hud, #modeNav button:not([hidden]), #pauseButton, .topbar .home, .arcade-home, .map-credit')] });
}

// ── prices on the map ──────────────────────────────────────────────────────
/** The good whose prices the map shows, or null: none until the first pack. */
// Until he picks one it is the good the best trade is in, so the tip and the map speak of the same thing.
const shownGood = () => { const good = state.market?.show; return good === undefined ? (state.flags.includes('first-purchase-made') ? tipGood() : null) : good; };
let tipped = { key: '', good: 'piri' };
function tipGood() {
  const key = `${state.scheduleIndex}|${state.selectedAnchor}|${state.cash}|${JSON.stringify([state.stock, state.market, state.revealedOffers.length])}`;
  if (tipped.key !== key) tipped = { key, good: bestTrade(state, data)?.good ?? 'piri' };
  return tipped.good;
}
/** What a place's card says about the good on show. Green: it pays more than his
 *  packs cost him. Blue: nobody he knows of asks less. */
function priceMark(anchor) {
  const good = shownGood(); if (!good || !isMarket(anchor)) return null;
  const k = known(state, data, anchor.id, good), cost = held(state, good) ? costOf(state, good) : 0, low = cheapest(good);
  if (k.level === INFO.NONE) return { cls: 'dark', svg: '', say: `price of ${good} not known` }; // nothing is written where he has never been
  if (k.level === INFO.RUMOUR) return { cls: 'priced vague', svg: { dear: 'dear', cheap: 'cheap' }[k.direction] ?? 'as usual', say: `${good}: ${k.direction}` };
  if (k.level === INFO.RANGE) return { cls: 'priced vague', svg: `${k.asksFrom}–${k.asksTo} / ${k.paysFrom}–${k.paysTo}`, say: `${good}: sells at about ${k.asksFrom} to ${k.asksTo}, buys at ${k.paysFrom} to ${k.paysTo}` };
  return { cls: `priced${cost && k.pays > cost ? ' gains' : ''}${k.asks === low ? ' low' : ''}`, svg: `<tspan class="asks">${k.asks}</tspan> / <tspan class="pays">${k.pays}</tspan>`, say: `${good}: sells at €${k.asks}, buys at €${k.pays}` };
}
let lowest = { key: '', by: {} };
function cheapest(good) {
  const key = `${state.scheduleIndex}|${state.selectedAnchor}|${state.revealedOffers.length}|${JSON.stringify(state.market?.trod ?? {})}`;
  if (lowest.key !== key) lowest = { key, by: {} };
  return lowest.by[good] ??= Math.min(...data.map.anchors.filter(isMarket).map(a => known(state, data, a.id, good).asks ?? Infinity));
}
/** His pockets: what he carries, and whose prices the map shows. */
function bag() {
  const show = shownGood();
  return `<div class="bag" role="group" aria-label="What you carry. Press one to see its prices on the map.">
    ${goodsOf(state).map(good => `<button class="chip good-${good}" type="button" data-action="show-prices" data-good="${good}" aria-pressed="${show === good}">${icon(good)}<b>${nameOfGood(good)}</b><i>${held(state, good)}</i></button>`).join('')}
    <span class="room" title="Room">${carried(state)} of ${state.capacity}</span>
  </div>${show ? `<p class="price-key">On the map: ${nameOfGood(show)}, <i class="asks">what you pay</i> / <i class="pays">what they pay you</i></p>` : ''}`;
}
/** What the money is for, once somebody has told him: the boat on the tenth night. Null before that, and after it. */
function goalNow() {
  const def = data.content.chapters?.find(item => item.index === state.chapter);
  if (state.chapterGoal !== 'money' || state.chapterCleared || state.endingId || !def?.ending || !state.choices['enc-first-purchase']) return null;
  const of = state.chapterThreshold, has = chapterProgress(state);
  return { of, has, day: def.days ?? 10, short: Math.ceil(Math.max(0, of - has)), met: chapterGoalMet(state), at: def.ending.anchor_id };
}
/** The goal in a sentence. The number itself is always at the top of the screen, beside his money. */
function aim() {
  const g = goalNow(); if (!g) return '';
  return `<p class="aim">${icon('star')}<span>${g.met ? `You have the money for the boat. Keep ${money(g.of)} until day ${g.day}, at night.` : `The boat, day ${g.day} at night. <b>${money(g.short)}</b> to go.`}${state.debt > 0 ? ` <i class="owe">You owe <b>${money(state.debt)}</b>.</i>` : ''}</span></p>${weekOf(state, data) ? `<p class="aim week">${icon('eye')}<span>${esc(weekOf(state, data).name)}. <i>${esc(weekOf(state, data).short)}.</i></span></p>` : ''}`;
}
/** The night's bill, for as long as the next block lasts: money that goes while he sleeps is said, not only taken. */
function nightLine() {
  const n = state.nightBill; if (!n || n.block !== state.scheduleIndex) return '';
  return `<p class="night-bill talk">${icon('coin')}<span>Last night: ${n.wages ? `the crew was paid <b>${money(n.paid)}</b>${n.paid < n.wages ? `, and ${money(n.wages - n.paid)} you did not have went on the debt` : ''}. The` : 'the'} debt grew by <b>${money(n.interest)}</b>.</span></p>`;
}
/** Tonight's pay, said while there is still time to do something about it. Pressing it opens the people it is for. */
function payLine() {
  const due = nightWages(state, data.content); if (!due || state.cash >= due) return '';
  return `<button class="talk deal pay-line" type="button" data-action="open-book" data-page="people">${icon('coin')}<span>The crew wants <b>${money(due)}</b> tonight and you have <b>${money(state.cash)}</b>. The rest goes on the debt. See who you keep.</span></button>`;
}
/** Nothing in his pocket to sell and no money to buy with: where the next euro comes from. */
function brokeLine() {
  if (carried(state) || state.cash >= cheapestAsk()) return '';
  const loot = state.equipment.reduce((n, _, i) => n + resaleAt(state, data, i), 0), here = state.selectedAnchor === 'piritori';
  if (!loot) return `<p class="talk">${icon('coin')}<span>Not enough to buy a pack with. A job pays when there is one.</span></p>`;
  return `<button class="talk deal" type="button" data-action="${here ? 'open-shop' : 'show-deal'}" data-good="${shownGood() ?? ''}" data-anchor="piritori">${icon('coat')}<span>Not enough to buy a pack with. The street seller ${here ? 'here' : 'at Piritori'} buys your gear: up to <b>${money(loot)}</b>.</span></button>`;
}
/** The least a pack costs at any place he knows. */
const cheapestAsk = () => Math.min(...goodsOf(state).flatMap(good => data.map.anchors.filter(isMarket).map(a => { const k = known(state, data, a.id, good); return k.asks ?? k.asksTo ?? Infinity; })));
/** The best trade he knows of, in one line: it is how the boat gets paid for. Pressing it shows the place. */
function dealLine() {
  const t = bestTrade(state, data); if (!t) return brokeLine();
  const good = nameOfGood(t.good).toLowerCase(), near = id => id === state.selectedAnchor, eur = n => `<b>${t.about ? 'about ' : ''}${money(n)}</b>`;
  const say = t.do === 'sell' ? near(t.to) ? `Sell your ${good} here: ${eur(t.pays)}.` : `Sell your ${good} at ${esc(place(t.to))}: ${eur(t.pays)}.`
    : near(t.from) ? `Buy ${good} here for ${eur(t.asks)}. ${esc(place(t.to))} pays ${eur(t.pays)}.` : `Buy ${good} at ${esc(place(t.from))} for ${eur(t.asks)}. ${near(t.to) ? 'They pay' : `${esc(place(t.to))} pays`} ${eur(t.pays)}${near(t.to) ? ' here' : ''}.`;
  const at = t.do === 'sell' ? t.to : t.from;
  return `<button class="talk deal" type="button" data-action="${near(at) ? 'open-trade' : 'show-deal'}" data-good="${t.good}" data-anchor="${esc(at)}">${icon(t.good)}<span>${say}</span></button>`;
}
/** Who is with him, and what each of them would hold in a fight. It opens the book where that can be changed. */
function withYou() {
  if (!state.recruited.length && !state.equipment.some(item => usable(item.id))) return '';
  const held = [...whoCarries(state, data)].filter(([, h]) => !h.missing).slice(0, 4);
  return `<button class="with-you" type="button" data-action="open-book" data-page="gear" aria-label="Who is with you and what they hold">
    <i class="faces">${held.map(([id]) => face(data.crew.get(id) ?? state.hiredCrew[id] ?? { id })).join('')}</i>
    <span>${held.map(([id, h]) => `<b>${esc(firstName(state, data, id))}</b> ${esc((h.weapon === BARE ? 'bare hands' : weaponName(h.weapon).toLowerCase()))}`).join('<u>,</u> ')}</span></button>`;
}
/** What people say is happening, one line each. */
const thisWeek = () => { const w = weekOf(state, data); return w ? `<p class="talk week">${icon('eye')}<span>${esc(w.line)} ${esc(w.means)}</span></p>` : ''; };
const cityTalk = () => thisWeek() + newsNow(state, data).map(e => { const inner = `${icon('talk')}<span>${esc(e.line)}</span>`;
  return state.mode === 'route' ? `<button class="talk" type="button" data-action="show-news" data-news="${esc(e.id)}">${inner}</button>` : `<p class="talk">${inner}</p>`; }).join('');
/** What he was told himself, on his way round the city (street.js). The newest first. */
const tips = () => heardNow(state).map((tip, i) => ({ tip, i })).reverse().map(({ tip, i }) => { const inner = `${icon('talk')}<span>${esc(tipSays(state, data, tip, place))}</span>`;
  return state.mode === 'route' ? `<button class="talk" type="button" data-action="show-tip" data-tip="${i}">${inner}</button>` : `<p class="talk">${inner}</p>`; }).join('');

/** One place: a button with a name. Written round 0,0; city-board.js puts it
 *  where the camera says, in the screen's own pixels. */
function anchorSvg(anchor, current, selected, present) {
  const locked = ['locked', 'teaser'].includes(anchor.sliceState);
  const door = openDoorAnchors().has(anchor.id), buyer = !locked && Boolean(contactAt(state, data, anchor.id)), price = priceMark(anchor);
  const stateClass = [current ? 'current' : '', selected ? 'selected' : '', present ? 'present' : '', locked ? 'locked' : '', door ? 'door' : '', buyer ? 'buyer' : '', price?.cls ?? '', !locked && (newsNow(state, data).some(e => e.place === anchor.id) || heardNow(state).some(t => t.place === anchor.id)) ? 'talked' : '', anchor.sliceState === 'landmark' ? 'landmark' : ''].join(' ');
  const roles = [present ? 'you are here' : '', current ? 'story lead' : '', door ? 'a door is open here' : '', buyer ? 'you know somebody here' : '', price?.say ?? '', selected && !present ? 'inspecting' : ''].filter(Boolean);
  const r = locked ? 9 : 15, k = locked ? .5 : .78;
  return `
    <g class="map-node ${stateClass}" data-anchor-group="${esc(anchor.id)}">
      ${current ? '<circle class="mission-pulse" r="17"/>' : ''}
      ${present ? '<circle class="presence-mark" r="21"/>' : ''}
      <circle class="map-node-dot" r="${r}"/>
      <g class="map-node-mark" transform="translate(${-12 * k} ${-12 * k}) scale(${k})">${markOf(anchor.id, locked)}</g>
      ${door ? '<circle class="door-pin" cx="11" cy="-11" r="5"/>' : ''}
      <rect class="map-node-card" rx="3"/>
      <text class="map-node-label">${esc(price ? place(anchor.id) : anchor.label)}</text>
      ${price?.svg ? `<text class="map-node-price">${price.svg}</text>` : ''}
      <circle class="map-anchor-hit" data-action="select-anchor" data-anchor="${esc(anchor.id)}"
        r="23" fill="transparent" role="button" tabindex="0"
        aria-label="${esc(anchor.label)}${locked ? ', locked' : ''}${roles.length ? `, ${roles.join(', ')}` : ''}"/>
    </g>`;
}

/** Where the business is: said on the map in one line, and whole in the book. */
function progress(slot) {
  const firstPurchase = state.flags.includes('first-purchase-made') || (state.stock.piri ?? 0) > 0
    || Boolean(state.choices['enc-first-sale']);
  const firstSaleChoice = state.choices['enc-first-sale'];
  const firstSale = firstSaleChoice === 'complete' || firstSaleChoice === 'ask-introduction';
  const permanentCrew = state.recruited.filter(id => !forOneJob(state, id)).length;
  const knownSellOffers = data.content.market_offers.filter(offer => offer.side === 'sell'
    && state.revealedOffers.includes(offer.id));

  let phase = 'Street buyer';
  let title = 'Start at Piritori';
  let body = 'A seller works the square. Buy one pack there and find somebody who pays more.';
  // The prices are the market's own, so the card cannot drift from the street.
  const buy = priceAt(state, data, 'piritori', 'piri').asks, sell = priceAt(state, data, 'siltasaari', 'piri').pays;
  let ladder = `<span>You have ${money(state.cash)}</span><i>→</i><strong>a pack is ${money(buy)}</strong>`;

  const buyers = `<span>Piritori ${money(buy)}</span><i>→</i><strong>${knownSellOffers.length} known buyer${knownSellOffers.length === 1 ? '' : 's'}</strong>`;
  if (firstPurchase && !firstSale && firstSaleChoice) {
    phase = 'Street buyer';
    title = 'Find a buyer';
    body = 'The first buyer is gone. Your book lists every buyer you know; people you meet and Toko know more of them.';
    ladder = buyers;
  } else if (firstPurchase && !firstSale) {
    phase = 'First profit';
    title = 'A buyer at Siltasaari';
    body = (state.stock.piri ?? 0) > 0
      ? 'A buyer across the map pays more tonight. Take the pack to Siltasaari.'
      : 'There is a buyer, but you have no pack. The seller is at Piritori.';
    // This one buyer: what he pays is in his scene, and what the pack cost is what was paid for it.
    const cost = held(state, 'piri') ? Math.round(costOf(state, 'piri')) : buy, his = Number(data.encounters.get('enc-first-sale')?.choices.flatMap(c => c.effects ?? []).map(f => /^cash:\+?(\d+)$/.exec(f)?.[1]).find(Boolean)) || sell;
    ladder = `<span>Piritori ${money(cost)}</span><i>→</i><strong>Siltasaari ${money(his)} · +${money(his - cost)}</strong>`;
  } else if (firstSale && permanentCrew === 0 && state.choices['enc-runner-at-tram-stop']) {
    phase = 'Neighbourhood seller';
    title = 'Nobody works for you yet';
    body = 'Some of the people you meet will work for you, and there are new faces to hire every day in your book.';
    ladder = buyers;
  } else if (firstSale && permanentCrew === 0) {
    phase = 'Neighbourhood seller';
    title = 'The first profit is made';
    body = 'A runner works the tram stop at Harju. Two people reach further than one.';
    ladder = '<span>One sale</span><i>→</i><strong>find a runner</strong>';
  } else if (permanentCrew > 0 && knownSellOffers.length < 3) {
    phase = 'Network';
    title = 'Word is getting round';
    body = 'You say where, and your people begin to do the street work.';
    ladder = `<span>${permanentCrew} with you</span><i>→</i><strong>${knownSellOffers.length} known buyer${knownSellOffers.length === 1 ? '' : 's'}</strong>`;
  } else if (knownSellOffers.length >= 3) {
    phase = 'Supplier';
    title = 'The street is a network now';
    body = 'Several areas now depend on Aatami’s supply. Price, crew, information and consequences have replaced the first hand-to-hand sale.';
    ladder = `<span>${knownSellOffers.length} buyers</span><i>→</i><strong>keep them supplied</strong>`;
  }

  return { phase, title, body, ladder };
}
function progressionCard(slot) {
  const p = progress(slot);
  return `<section class="paper-panel progression-card" aria-label="Current business progression">
    <p class="section-label">${p.phase}</p>
    <h2>${p.title}</h2>
    <p>${p.body}</p>
    <div class="demand-ladder">${p.ladder}</div>
  </section>`;
}

// ── the sheet: everything you read and press, in one place ─────────────────
/** What floats over the picture. On a phone it stands at the foot, on a wide screen at the side. */
const sheet = (cls, inner, attrs = '') => `<section class="sheet ${cls}" ${attrs}><div class="sheet-in">${inner}</div></section>`;
/** One thing you can press: what it is, what it means, and what it costs or pays on the right. */
function option({ action, attrs = '', cls = '', mark = '', title, sub = '', right = '', more = '', why = '', off = false }) {
  return `<button class="option ${cls}" type="button" data-action="${action}" ${attrs} ${off ? 'disabled' : ''}>
      ${mark}<strong>${title}</strong>${right ? `<b class="right">${right}</b>` : ''}
      ${sub ? `<span>${sub}</span>` : ''}${more}${why ? `<em>${why}</em>` : ''}
    </button>`;
}
/** What is here, when there is nothing to press about it. */
const fact = ({ mark = '', title, sub = '', right = '', cls = '' }) => `<li class="fact ${cls}">${mark}<strong>${title}</strong>${right ? `<b class="right">${right}</b>` : ''}${sub ? `<span>${sub}</span>` : ''}</li>`;
/** The sign on the wall: where you are, the lines that stop there, and what is going on. */
function sign(name, { lines = [], under = '' } = {}) {
  return `<div class="sign"><b>${esc(name)}</b>${lines.length ? `<i class="lines">${lines.map(l => `<u data-line="${esc(l)}">${esc(l)}</u>`).join('')}</i>` : ''}${under ? `<h2>${esc(under)}</h2>` : ''}</div>`;
}

/** THE next action on the route screen — exactly one, derived from state, so
 *  the first two minutes never leave a player on a map with nothing lit.
 *  Measured before this (design/FIRST_TWO_MINUTES.md): 3 of 11 opening steps
 *  on desktop and 5 on a phone had no lit action in view. */
function nextStep(slot) {
  if (!slot || state.endingId) return null;
  if (travelling() || onTheWay) return null;   // still on his way: nothing happens before he is there
  const journey = currentJourney();
  if (slot.door && !slot.encounter_id && !journey?.ok) {
    return { step: 'doors', label: 'Choose who to see', hint: 'There is time for one of these.' };
  }
  const leadId = slot.anchor_id;
  const lead = data.anchors.get(leadId);
  if (journey?.ok) return { step: 'commit', label: `Go to ${place(journey.destination)}`, hint: 'Nothing is spent until you get there.' };
  // A place you tapped is a place you may want to go: the button offers the
  // trip there, so nobody has to look for it.
  const asked = inspectedAnchorId();
  if (asked !== leadId && asked !== state.selectedAnchor && data.anchors.get(asked)?.sliceState === 'active') {
    return { step: 'go', to: asked, label: `Go to ${place(asked)}`, hint: 'You are looking at it. The story is somewhere else.' };
  }
  const encounter = data.encounters.get(slot.encounter_id);
  if (state.selectedAnchor === leadId) {
    if (!encounter) return null;
    if (state.choices[encounter.id]) return state.battle?.status === 'active' ? null : { step: 'end', label: tr('continue'), hint: `“${encounterTitle(encounter)}” is behind you. The city is still open.` };
    return { step: 'enter', label: encounterTitle(encounter), hint: `This is the place. It happens here, at ${place(leadId)}.` };
  }
  if (lead?.sliceState !== 'active') return null;
  return { step: 'plan', label: `Go to ${place(leadId)}`, hint: `Next is “${encounter ? encounterTitle(encounter) : 'the job'}”, at ${place(leadId)}.` };
}
/** A place's name in a sentence: Piritori, not PIRITORI / KURVI. */
const place = id => { const name = String(data.anchors.get(id)?.label ?? id).split(' / ')[0].toLowerCase(); return name.replace(/(^|\s)(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase()).replace('Harbour', 'harbour').replace('Skate Park', 'skate park'); };

/** He is on the map, on his way to something that will stop him. */
let onTheWay = false;
/** Taken, then cleared BEFORE the commit: a second tap finds no plan. */
function commitPlannedJourney() {
  const preview = currentJourney();
  journeyDraft = null;
  const result = commitJourney(state, data, preview);
  if (!result.ok) { logToast(JOURNEY_REFUSAL[result.reason] ?? result.reason); render(); return; }
  inspectAnchor(result.destination);
  // A surprise (owner, answer 6): the preview never forecasts it.
  steps(); hear(state, data);
  inPlace = false; trading = false;
  const event = rollRoad(state, data, roadEvents, result), arrive = () => { inPlace = state.mode === 'route'; render(); };
  if (event) state.mode = 'road';
  persist();
  // The move is made and saved. What is left is to see it: he goes there on the
  // map, or as far as whatever is waiting. A tap goes straight to the end.
  if (reducedMotion) { if (event) setTimeout(sting, 900); else arrive(); if (event) render(); return; }
  onTheWay = Boolean(event);
  travel(result.path, event ? { until: .55, done: () => { onTheWay = false; sting(); render(); } } : { done: arrive });
  render();
  $('modeRoot').scrollTo({ top: 0, behavior: 'smooth' });
}

/** The road: an event on the way, or on arriving (road.js). */
function renderRoad() {
  const r = state.road ?? {};
  const event = pendingRoad(state, roadEvents);
  const last = !event && r.last ? roadEvents.events.find(e => e.id === r.last.id) : null;
  const shown = event ?? last;
  if (!shown) return renderRoute();
  const phase = event ? r.pending.phase : (r.last.phase ?? 'transit');
  const leg = r.pending ?? r.last ?? {};
  const [cost, words] = [c => (c.effects ?? []).reduce((n, x) => n + (Number(/^cash:([+-]?\d+)$/.exec(x)?.[1]) || 0), 0), label => label.replace(/\s+—\s+€\d+$/, '')];
  const body = event
    ? `<div class="choice-list">${event.choices.map(choice => {
        const open = choiceOpen(choice, state, data);
        return option({ action: 'road-choose', attrs: `data-choice="${esc(choice.id)}"`, cls: 'choice-card', title: esc(words(choice.label)), sub: esc(choice.detail),
          right: cost(choice) ? `${cost(choice) > 0 ? '+' : '−'}${money(Math.abs(cost(choice)))}` : '', off: !open.ok, why: open.ok ? '' : esc(open.reasons.map(readableReason).join(' · ')) });
      }).join('')}</div>`
    : (() => {
        const choice = last.choices.find(c => c.id === r.last.choice);
        const messages = state.lastOutcome?.length ? state.lastOutcome : [];
        return `<div class="outcome-card">
          <h3>${esc(words(choice?.label ?? ''))}</h3>
          <div class="paper"><p>${esc(choice?.detail ?? '')}</p></div>
          ${messages.map(item => `<p>${esc(item)}</p>`).join('')}
          <button class="option primary" data-action="road-continue"><strong>${tr('back')}</strong></button>
        </div>`;
      })();
  // On board (`scene`), the whole screen is the ride. On foot it is the street at Kurvi. Where he gets off is a place.
  const hour = hourNow(), path = leg.from && leg.to ? shortestPath(data.map, leg.from, leg.to) : [], tram = shown.scene === 'tram';
  const film = tram || (shown.scene === 'ride' && path.length > 1) ? rideFilm(path, hour, tram) : null, street = !film && phase !== 'arrival';
  const at = leg.to ?? state.selectedAnchor;
  return `<div class="picture-screen road-layout">
    ${sceneCard(film ? movingPicture(film.src, null, shown.title, 5 / 3) : street ? stagePicture((ON_THE_WAY[shown.scene] ?? SCENES.harju)[hour === 'day' ? 0 : 1], shown.title) : placePicture(at), film?.name ?? '')}
    ${sign(film ? (film.by === 'M' ? 'Metro' : `Tram ${film.by}`.trim()) : street ? 'On the way' : data.anchors.get(at)?.label ?? '', { under: shown.title })}
    ${sheet('encounter-copy road-card', `${event ? `<div class="paper"><p class="encounter-opening">${esc(shown.text)}</p></div>` : ''}${body}`, `data-road="${esc(shown.id)}" data-phase="${esc(phase)}"`)}
  </div>`;
}

/** The map: the whole screen. Over it, what to do next, or the place you tapped. */
function renderRoute() {
  const slot = currentSchedule(state, data.content);
  if (!slot) return renderCampaignEnd();
  const present = data.anchors.get(state.selectedAnchor) ?? data.anchors.get(slot.anchor_id);
  const selected = data.anchors.get(inspectedAnchorId()) ?? present;
  const draftPath = routeDraft.length === 2 ? shortestPath(data.map, routeDraft[0], routeDraft[1]) : routeDraft;
  const routePath = routePlanning ? draftPath : state.route?.path ?? [];
  // No straight lines between places (owner, 2026-08-28: "the direct map
  // lines... don't make sense. you only use trams, metro, or go by foot on
  // bigger actual streets"). A way is written as its places; city-board.js
  // draws it along the streets and the rails.
  const routeSvg = routePath.length > 1 ? `<path class="map-route" id="mapRoute" data-path="${esc(routePath.join(' '))}"/>` : '';
  const journey = currentJourney();
  const journeySvg = journey?.ok ? `<path class="map-journey" data-path="${esc(journey.path.join(' '))}"/>` : '';
  const hiddenPips = (state.route?.hidden ?? 0) && !routePlanning
    ? `<circle class="map-hidden-flow" r="5"><animateMotion dur="3s" repeatCount="indefinite"><mpath href="#mapRoute"/></animateMotion></circle>` : '';
  return `
    <div class="route-layout" data-view="map">
        <div class="map-stage" aria-label="Kallio on one map">
        <canvas class="city-ground" aria-hidden="true"></canvas>
        <svg class="city-map" role="img" aria-labelledby="mapTitle mapDesc">
          <title id="mapTitle">Kallio, north up</title>
          <desc id="mapDesc">Kallio’s public places on one map, north up. The next encounter is at ${esc(data.anchors.get(slot.anchor_id)?.label)}.</desc>
          <g class="map-lines" aria-hidden="true"></g>
          <g aria-hidden="true">${routeSvg}${journeySvg}${hiddenPips}</g>
          ${data.map.anchors.map(anchor => anchorSvg(anchor, anchor.id === slot.anchor_id, anchor.id === selected.id, anchor.id === present.id)).join('')}
          <g class="map-aatami" aria-hidden="true"><circle r="11"/><rect x="-4" y="-4" width="8" height="8" rx="1.500"/></g>
        </svg>
        <div class="map-view" aria-hidden="true"></div>
        <p class="map-way" aria-hidden="true" hidden></p>
        <p class="map-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · trams © HSL CC BY 4.0</p>
        <button class="map-wide round" type="button" data-action="map-wide" aria-pressed="${isWide()}" aria-label="${isWide() ? 'Closer' : 'All of Kallio'}">${icon(isWide() ? 'near' : 'all')}</button>
        </div>
      ${routePlanning ? sheet('planner', renderRoutePlanner(draftPath))
        : selected.id !== present.id || selected.sliceState === 'training' ? renderPlaceCard(selected, slot, journey) : renderNow(slot, present)}
    </div>`;
}

/** Nothing tapped: one line about what is next, and the button that does it. */
function renderNow(slot, present) {
  if (travelling() || onTheWay) return sheet('now', `<p class="say on-the-way">On your way to ${esc(place(present.id))}.</p>`);
  const next = nextStep(slot), doorsNow = renderDoorBoard(slot), p = progress(slot);
  const say = !next ? p.body : next.step === 'enter' && !Object.keys(state.choices).length ? p.body : next.hint;
  // Once he trades, the sheet carries his pockets too: the line goes under the button.
  const trades = Boolean(shownGood()) || state.flags.includes('first-purchase-made'), folded = trades && Boolean(next) && next.step !== 'doors';
  return sheet('now', `
    ${renderFightStrip()}
    ${aim()}${nightLine()}${payLine()}
    ${doorsNow ? `<p class="say">${esc(say)}</p>${doorsNow}` : ''}
    ${trades ? dealLine() + bag() : ''}${withYou()}${trades ? `${tips()}${cityTalk()}` : ''}
    ${folded || doorsNow ? '' : `<p class="say">${esc(say)}</p>`}
    ${next && next.step !== 'doors' ? `<div class="next-step" data-step="${next.step}">${option({ action: 'next-step', attrs: `data-step="${next.step}"`, cls: 'primary', title: esc(next.label), sub: folded ? esc(say) : '' })}</div>` : ''}
    ${option({ action: 'open-place', mark: icon(present.id), title: esc(place(present.id)), sub: isMarket(present) ? 'You are here. Buy, sell, look around.' : 'You are here. Look around.' })}`);
}

/** What can be done, bought, sold or learned at a place. Pressable only where he stands. */
function placeList(anchor, slot, here) {
  const items = [], open = here ? option : fact, add = o => items.push(open({ ...o, title: esc(o.title), sub: o.sub ? esc(o.sub) : '' }));
  const lead = anchor.id === slot.anchor_id ? data.encounters.get(slot.encounter_id) : null;
  if (lead && !state.choices[lead.id]) add({ action: 'open-encounter', cls: 'primary', mark: icon('star'), title: encounterTitle(lead), sub: here ? 'It happens now.' : 'What is next happens here.' });
  if (isMarket(anchor) && here) {
    const full = carried(state);
    add({ action: 'open-trade', cls: 'money', mark: icon('coin'), title: 'Buy and sell', right: `${full} of ${state.capacity}`,
      sub: contactAt(state, data, anchor.id) ? 'You know somebody here: a better price' : 'Today’s prices, and what you carry' });
  } else if (isMarket(anchor)) items.push(renderKnownPrices(anchor));
  if (anchor.id === 'piritori' && (!here || canShopHere(state))) add({ action: 'open-shop', cls: 'person', mark: icon('coat'), title: 'The street seller', sub: 'Gear, and he buys what you took' });
  if (anchor.id === TOKO_ANCHOR) add({ action: 'open-ramen', cls: 'person', mark: icon('vaasankatu'), title: 'Tokon Ramen', sub: 'A bowl, and what Toko has heard', right: money(BOWL_EUR) });
  if (here && story.case && anchor.id === story.case.anchor_id && caseKnown(state, story) && !state.choices[story.case.id]) add({ action: 'open-case', cls: 'person', mark: icon('eye'), title: story.case.title, sub: 'You know enough to act' });
  if (here) for (const v of availableVisits(state, data)) add({ action: 'open-visit', attrs: `data-visit="${esc(v.id)}"`, cls: 'person', mark: icon('person'), title: nameOf(v.participants.find(id => id !== 'aatami')) || v.title, sub: 'Has a minute for you' });
  if (openDoorAnchors().has(anchor.id)) for (const offer of offerDoors(state, data, doors).filter(o => o.anchor === anchor.id)) { const t = templateOf(doors, offer.template, data.content); items.push(here ? doorCard(offer) : fact({ cls: 'job', mark: icon('door'), title: esc(t.title), sub: `A job is open here · ${esc(t.risk)} risk` })); }
  if (anchor.sliceState === 'training') items.push(option({ action: 'start-training', cls: 'primary', mark: icon('fight'), title: tr('start_training'), sub: 'Nothing here costs you anything' }));
  const heat = state.pressure?.[anchor.id] ?? 0, family = data.families?.families?.find(f => f.ground?.includes(anchor.id));
  if (heat) items.push(fact({ cls: 'heat', mark: icon('police'), title: ['', 'The police have been here', 'The police are watching', 'The police are close'][heat], sub: 'A fight here brings them sooner' }));
  if (family) items.push(fact({ mark: icon('eye'), title: `${esc(family.name)}’ ground`.replace('Lantern’', 'Lantern’s'), sub: 'They hear about what is done here' }));
  return items;
}

/** What you know of a place's prices when you are not in it. */
function renderKnownPrices(anchor) {
  const say = k => ({ [INFO.NONE]: '?', [INFO.QUOTE]: `${k.asks} / ${k.pays}`, [INFO.RANGE]: `${k.asksFrom}–${k.asksTo} / ${k.paysFrom}–${k.paysTo}` }[k.level] ?? { dear: 'dear', cheap: 'cheap' }[k.direction] ?? 'as usual');
  const rows = goodsOf(state).map(good => ({ good, k: known(state, data, anchor.id, good) })), k = rows[0].k;
  const how = k.level === INFO.NONE ? 'You have never been there. Go, and you will know.' : k.contact ? 'Somebody you know there rings you.' : k.level === INFO.QUOTE ? 'You were just there.' : 'From when you were last there.';
  if (rows.every(row => row.k.level === INFO.NONE)) return `<li class="fact prices">${icon('coin')}<strong>Prices</strong><span>${esc(how)}</span></li>`;
  return `<li class="fact prices">${icon('coin')}<strong>They sell / they buy</strong><span>${esc(how)}</span>
    <ul class="price-line">${rows.map(({ good, k }) => `<li class="good-${good}">${icon(good)}<i>${nameOfGood(good)}</i><b>${say(k)}</b></li>`).join('')}</ul></li>`;
}

/** Buying and selling, where he stands. One line for each good: what he has and
 *  what it cost, and the two prices as the two buttons. */
let trading = false, lastTrade = '';
/** A buyer who has seen what it is: the deal goes wrong, here and now (road.js). */
function soured(result) {
  if (result.trouble && forceRoad(state, roadEvents, 'road-bad-pack', state.selectedAnchor)) { trading = false; lastTrade = ''; state.mode = 'road'; sting(); }
}
/** What is going on where he stands, before anything else that is here. */
function renderGoingOn() {
  const e = streetAt(state, data, state.selectedAnchor), said = heardNow(state).filter(t => t.heardAt === state.scheduleIndex && t.from === state.selectedAnchor);
  if (!e && !said.length) return '';
  const good = e?.good, name = good && nameOfGood(good), mark = icon(good ?? 'talk'), cls = `street street-${e?.kind} good-${good}`;
  const ask = e && ['flood', 'find'].includes(e.kind) ? (e.asked ? `<p class="found-out ${e.bad ? 'bad' : ''}">${e.bad ? `You asked. It is not ${esc(good)}.` : 'You asked. It is what he says it is.'}</p>`
    : option({ action: 'ask-around', cls: 'quiet', mark: icon('eye'), title: 'Buy somebody a coffee and ask', right: money(ASK_EUR), off: state.cash < ASK_EUR, why: state.cash < ASK_EUR ? 'Not enough money.' : '' })) : '';
  const p = good && priceAt(state, data, e.place, good), bulk = e?.kind === 'bulk' && bulkOffer(state, data), carry = e?.kind === 'carry' && nextCarry(state);
  const act = !e ? '' : {
    flood: () => option({ action: 'open-trade', cls, mark, title: `Buy ${esc(good)}`, right: money(p.asks), sub: `${e.left} left` }),
    dry: () => option({ action: 'open-trade', cls, mark, title: `Sell ${esc(good)}`, right: money(p.pays), sub: held(state, good) ? `You have ${held(state, good)}` : 'You have none on you' }),
    bulk: () => option({ action: 'sell-bulk', cls, mark, title: `Sell all ${bulk.n} ${esc(good)}`, right: money(bulk.eur), sub: `You have ${held(state, good)}`, off: Boolean(bulk.short), why: bulk.short ? `${bulk.short} short.` : '' }),
    find: () => option({ action: 'take-find', cls, mark, title: `Take ${e.n > 1 ? 'them' : 'it'}`, right: `${e.n} ${esc(good)}`, off: !room(state), why: room(state) ? '' : 'No room for more.' }),
    carry: () => option({ action: 'buy-carry', cls, mark: icon('bag'), title: esc(carry.title), right: money(Math.round(carry.eur * e.factor)), sub: `Room for ${state.capacity + carry.more} packs, not ${state.capacity}`, off: state.cash < carry.eur * e.factor, why: state.cash < carry.eur * e.factor ? 'Not enough money.' : '' }),
  }[e.kind]();
  return `<section class="going-on" data-street="${esc(e?.kind ?? 'tip')}">
    ${e ? `<p class="talk">${icon('talk')}<span>${esc(streetSays(state, data, e))}</span></p>${act}${ask}` : ''}
    ${said.map(t => `<p class="talk">${icon('talk')}<span>${esc(tipSays(state, data, t, place))}</span></p>`).join('')}
  </section>`;
}
function renderTrade() {
  const here = state.selectedAnchor, news = newsNow(state, data).filter(e => !e.place || e.place === here), street = streetAt(state, data, here);
  return sheet('trade', `
    <div class="trade-head"><strong>${contactAt(state, data, here) ? 'They know you here' : 'Nobody knows you here yet'}</strong><span>${money(state.cash)}</span><span>${carried(state)} of ${state.capacity}</span></div>
    ${street && street.good ? `<p class="talk">${icon('talk')}<span>${esc(streetSays(state, data, street))}</span></p>` : ''}
    ${news.map(e => `<p class="talk">${icon('talk')}<span>${esc(e.line)}</span></p>`).join('')}
    <ul class="goods">${goodsOf(state).map(good => {
      const p = priceAt(state, data, here, good), n = held(state, good), cost = Math.round(costOf(state, good)), gain = p.pays - cost, no = buyBlocker(state, data, good), nor = sellBlocker(state, data, good);
      return `<li class="good good-${good}" data-good="${good}">${icon(good)}<strong>${nameOfGood(good)}</strong>
        <span>${knowsBad(state, good) ? `<button type="button" class="throw" data-action="throw-away" data-good="${good}">${badOf(state, good)} of ${n} are bad. Throw them away</button>` : n ? `You have ${n}, at ${money(cost)} each` : esc(p.why[0].toUpperCase() + p.why.slice(1))}</span>
        <button type="button" data-action="buy-pack" data-good="${good}" ${no ? `disabled title="${esc(no)}"` : ''} aria-label="Buy one ${good} for €${p.asks}"><small>Buy</small><b>${money(p.asks)}</b></button>
        <button type="button" data-action="sell-pack" data-good="${good}" ${nor ? `disabled title="${esc(nor)}"` : ''} aria-label="Sell one ${good} for €${p.pays}"><small>Sell${n ? ` <u class="${gain >= 0 ? 'up' : 'down'}">${gain >= 0 ? '+' : '−'}${Math.abs(gain)}</u>` : ''}</small><b>${money(p.pays)}</b></button>
      </li>`;
    }).join('')}</ul>
    <p class="consequence-strip" role="status">${esc(lastTrade)} ${lastTrade && room(state) ? '' : room(state) ? 'Sell many in one place and it pays less for days.' : 'No room for more. The street seller at Piritori has things to carry with.'}</p>
    ${option({ action: 'close-trade', cls: 'quiet', title: 'Done' })}`, `data-inspected="${esc(here)}"`);
}

/** A place, seen from the map: large, painted, and everything you know about it. */
function renderPlaceCard(selected, slot, journey) {
  const lead = data.anchors.get(slot.anchor_id), sealed = ['locked', 'teaser'].includes(selected.sliceState), list = placeList(selected, slot, false), art = sceneOf(selected.id) || placeFilms[selected.id] || placeArt(selected.id);
  return sheet('place-card inspect-panel', `
    <div class="place-head${art ? '' : ' bare'}">
      ${art ? `<div class="scene-viewport">${cardPicture(selected.id)}</div>` : ''}
      ${sign(selected.label, { lines: linesAt(selected.id) })}
      <button class="round close" type="button" data-action="cancel-journey" aria-label="Back to the map">${icon('close')}</button>
    </div>
    <p class="say">${esc(anchorDescription(selected))}</p>
    ${list.length ? `<ul class="facts">${list.join('')}</ul>` : ''}
    ${journey ? renderJourneyPreview(journey) : `<p class="consequence-strip">${esc(inspectionNote(selected))}</p>`}
    ${journey?.ok ? `<div class="next-step" data-step="commit">${option({ action: 'next-step', attrs: 'data-step="commit"', cls: 'primary', title: esc(`Go to ${place(selected.id)}`) })}</div>` : ''}
    ${sealed && lead ? option({ action: 'show-lead', title: esc(`Show ${place(lead.id)}`) }) : ''}`,
  `data-inspected="${esc(selected.id)}" data-present="${esc(state.selectedAnchor)}" data-lead="${esc(lead?.id ?? '')}"`);
}

/** The place he stands in: the picture is the screen, and what is here is in the sheet. */
function renderPlace() {
  const slot = currentSchedule(state, data.content), here = data.anchors.get(state.selectedAnchor), next = nextStep(slot), list = placeList(here, slot, true);
  const moving = next && !['enter', 'commit', 'doors'].includes(next.step) ? next : null;
  return `<div class="picture-screen place-layout" data-place="${esc(here.id)}">
    ${sceneCard(placePicture(here.id))}
    ${sign(here.label, { lines: linesAt(here.id) })}
    ${trading && isMarket(here) ? renderTrade() : sheet('inspect-panel', `
      ${renderFightStrip()}
      ${renderGoingOn() || `<p class="say">${esc(anchorDescription(here))}</p>`}
      ${list.some(item => item.startsWith('<li')) ? `<ul class="facts">${list.filter(item => item.startsWith('<li')).join('')}</ul>` : ''}
      ${list.filter(item => !item.startsWith('<li')).join('')}
      ${moving ? `<div class="next-step" data-step="${moving.step}">${option({ action: 'next-step', attrs: `data-step="${moving.step}"`, cls: list.some(i => i.includes('option primary')) ? '' : 'primary', title: esc(moving.label), sub: esc(moving.hint) })}</div>`
        : next?.step === 'doors' ? option({ action: 'to-map', cls: list.some(i => i.includes('door-card')) ? '' : 'primary', title: 'See what jobs are open', sub: 'Nobody is waiting for you now' }) : ''}`,
    `data-inspected="${esc(here.id)}" data-present="${esc(here.id)}" data-lead="${esc(slot.anchor_id ?? '')}"`)}
  </div>`;
}

/** Anchors with a door open on this block (H2): pinned on the map. */
function openDoorAnchors() {
  const slot = data.content.schedule[state.scheduleIndex];
  if (!slot?.door || state.doors?.taken?.[state.scheduleIndex]) return new Set();
  return new Set(offerDoors(state, data, doors).map(o => o.anchor));
}

const DOOR_KIND = { gig: 'Gig', pickup: 'Pickup', sale: 'Sale', favour: 'Favour', watch: 'Watch', hit: 'Hit' };
const DOOR_FROM = { network: 'your people', street: 'the street', toko: 'Toko', mccormick_family: 'the McCormicks', jade_lantern_network: 'the Jade Lantern' };

/** H2: a block the spine leaves free offers 2-3 doors. Take one; it costs the
 *  block. Each is one line until you open it. */
let openDoor = null;
function doorCard(offer) {
  const t = templateOf(doors, offer.template, data.content), blocked = doorBlocker(state, data, doors, offer), open = openDoor === t.id;
  const scene = t.kind === 'scene', name = scene ? encounterTitle(data.encounters.get(t.id)) : t.title;
  const head = option({ action: 'look-door', attrs: `data-door="${esc(t.id)}" aria-expanded="${open}"`, cls: `job risk-${esc(t.risk)}${scene ? ' scene' : ''}`, mark: icon(offer.anchor), title: esc(name), right: `${esc(t.risk)} risk`,
    sub: `${scene ? esc(t.from[0].toUpperCase() + t.from.slice(1)) : `${DOOR_KIND[t.kind] ?? esc(t.kind)} for ${DOOR_FROM[t.from] ?? esc(t.from)}`}, ${esc(place(offer.anchor))}${t.late ? ' · tonight only' : ''}` });
  return `<article class="door-card${open ? ' open' : ''}" data-door="${esc(t.id)}" data-kind="${esc(t.kind)}" data-anchor="${esc(offer.anchor)}">
    ${head}
    ${open ? `<div class="door-more">
      <p>${esc(t.premise)}</p>
      <p class="consequence-strip">${esc(t.stakes)}${canFight(t) && !/fight/i.test(t.stakes) ? ' It can turn into a fight.' : ''}</p>
      ${option({ action: 'take-door', attrs: `data-door="${esc(t.id)}"`, cls: blocked ? '' : 'primary', title: blocked === 'closed' ? 'Closed for tonight' : scene ? 'Go and see' : 'Take it', off: Boolean(blocked) })}
    </div>` : ''}
  </article>`;
}
function renderDoorBoard(slot) {
  if (!slot?.door || slot.encounter_id) return '';
  const offers = offerDoors(state, data, doors), cards = offers.map(doorCard).join('');
  return `<div class="door-board" aria-label="What there is time for">
    ${offers.length ? cards : option({ action: 'advance', cls: 'primary', title: 'Let the time pass', sub: 'Nothing is open. Rest.' })}
  </div>`;
}

/** The journey you are about to make, and what it will and will not cost —
 *  the prototype's REAL cost, not a promise about the finished game (D002). */
function renderJourneyPreview(journey) {
  if (!journey.ok) return `<p class="consequence-strip">${esc(JOURNEY_REFUSAL[journey.reason] ?? journey.reason)}</p>`;
  const by = waysOf(journey.path), legs = [];
  journey.path.slice(1).forEach((id, i) => { const last = legs.at(-1); if (last?.by === by[i]) last.to = id; else legs.push({ by: by[i], to: id }); });
  return `<div class="journey-preview" data-journey="${esc(journey.origin)}>${esc(journey.destination)}">
    <p class="way">${legs.map(leg => `<u data-line="${esc(leg.by)}" data-by="${esc(leg.by)}">${leg.by === 'foot' ? 'Walk' : esc(leg.by)}</u> ${esc(place(leg.to))}`).join(' <i>›</i> ')}</p>
  </div>`;
}

/** Why a place on the map cannot be gone to. */
function inspectionNote(anchor) {
  if (['locked', 'teaser'].includes(anchor.sliceState)) return 'Not in this chapter. You can look, not go.';
  if (anchor.sliceState === 'landmark') return 'Something to steer by, not a place to work.';
  if (anchor.sliceState === 'training') return 'A place to practise. A fight here costs and pays nothing.';
  return JOURNEY_REFUSAL.disconnected;
}

function anchorDescription(anchor) {
  const descriptions = {
    piritori: 'The square between the trams and the metro. Somebody is always selling, and somebody is always watching.',
    vaasankatu: 'Bars, wet pavement and the noodle counter where Toko hears everything.',
    harju: 'The sand pitch under the floodlights. The first people willing to work hang around here.',
    karhupuisto: 'Lime trees and gravel round the stone bear. A park where you notice who comes back.',
    torkkelinmaki: 'Steep streets, gateways and quiet courtyards. People live here.',
    linjat_yard: 'Loading doors and clubs off Hämeentie, and the yard behind them.',
    hakaniemi: 'The market square and its hall. The biggest crowd in the south of the city.',
    siltasaari: 'Over the bridge is the centre. The bank still changes old money at a fixed rate.',
    kallio_church: 'The grey tower you can see from every street.',
    alppiharju: 'Up the hill, past the railway.',
    vallila: 'Workshops and wooden houses to the north.',
    sornainen_harbour: 'The old harbour. The boat leaves from here on the last night.',
    suvilahti: 'The dead gasworks: a boiler hall and an empty yard.',
    makelansilta: 'Scene Club is under the bridge, and Jaska with it.',
    hermanni_skatepark: 'Concrete ramps under the road.',
  };
  return descriptions[anchor.id] ?? 'A place on the map.';
}

function renderRoutePlanner(path) {
  const names = routeDraft.map(place);
  return `
    <p class="say">${names.length > 1 ? `${names.map(esc).join(' to ')}.` : names.length ? `From ${esc(names[0])}. Now tap where it goes.` : 'Tap where it starts, then where it goes.'}</p>
    ${path.length > 2 ? `<p class="way">${path.map(id => esc(place(id))).join(' <i>›</i> ')}</p>` : ''}
    ${option({ action: 'commit-route', cls: 'primary', title: tr('commit'), off: path.length < 2 })}
    <button class="option quiet" data-action="cancel-route"><strong>${tr('clear')}</strong></button>`;
}

// Where something happens that has no picture of its own: the nearest of the
// places we have in 3D. (Owner, 2026-12-26, of the flat drawing that stood here:
// "No more these. Can be done with 3d".)
const NEAR = { piritori_first_buy: 'piritori', jaska_studio: 'torkkelinmaki', staffed_bank: 'hakaniemi', harju_pitch: 'harju', karhupuisto_bench: 'karhupuisto', mccormick_yard: 'linjat_yard', jade_lantern_front: 'hakaniemi', sornainen_quay: 'sornainen_harbour', makelansilta: 'suvilahti', siltasaari: 'hakaniemi' };
const nearby = (siteId, label = 'Kallio at night') => filmed(NEAR[siteId] ?? 'vaasankatu', label);

/** The painting of a place, or nothing: some places have none. */
const placeArt = id => doors.rules.scenes?.[id] ?? places.places?.find?.(p => p.id === id || p.anchor === id)?.plate ?? null;
function painted(sceneId, label, more = '') {
  if (SQUARES[sceneId]) return filmed(SQUARES[sceneId], label);
  const id = sceneId, art = id ? assetUrl(data, id) : '';
  return art ? pictureHtml(id, `<img class="scene-image" src="${esc(art)}" alt="${esc(label)}">${more}`) : '';
}
/** The place in 3D, filmed at night, or nothing. */
const filmed = (id, label) => (placeFilms[id] ? movingPicture(placeFilms[id].loop, placeFilms[id].poster, label, 960 / 576, `place-${id}`) : '');
const placePicture = id => (sceneOf(id) ? stagePicture(sceneOf(id), place(id)) : '') || filmed(id, place(id)) || painted(placeArt(id), place(id)) || nearby(id);
/** A film instead of a painting: a door's own loop, or the view from the tram. Still for whoever asked for less motion. */
function movingPicture(src, poster, label, ratio, scene = '') {
  return pictureHtml(scene, reducedMotion && poster ? `<img class="scene-image" src="${esc(poster)}" alt="${esc(label)}">`
    : `<video class="scene-image" src="${esc(src)}" ${poster ? `poster="${esc(poster)}"` : ''} ${reducedMotion ? 'preload="metadata"' : 'autoplay loop'} muted playsinline disablepictureinpicture aria-label="${esc(label)}"></video>`, { ratio });
}
const sceneCard = (picture, film = '') => `<section class="scene-card"${film ? ` data-film="${esc(film)}"` : ''}><div class="scene-viewport">${picture}</div></section>`;
// The people you are about to deal with, moving, in the 3D place itself.
function scenePicture(encounter, label, more = '') {
  const moving = doorPictures[encounter.door];
  return moving ? movingPicture(moving.loop, moving.poster, label, 960 / 576) : painted(encounter.scene_asset_id, label, more) || nearby(encounter.site_id);
}

// Who is talking. A name where the story gives one; the people without a name are what they are.
const NAMES = { 'seller-esa': 'Esa', 'buyer-leena': 'Leena', 'teller-anne': 'Anne', 'bank-clerk': 'The clerk', 'sean-mccormick': 'Sean McCormick', 'mccormick-brothers': 'The McCormicks', 'mei-lan': 'Mei Lan', kello: 'Kello', jaska: 'Jaska', toko: 'Toko', 'dog-owner': 'The dog owner' };
const nameOf = id => NAMES[id] ?? '';

function renderEncounter() {
  if (state.endingId) return renderCampaignEnd();
  const slot = currentSchedule(state, data.content);
  const encounter = (state.mode === 'visit' ? activeVisit(state, data) : currentEncounter(state, data));
  if (!slot || !encounter) return renderCampaignEnd();
  const site = data.sites.get(encounter.site_id);
  const anchorId = encounter.anchor_override_id ?? site?.anchorId ?? slot.anchor_id;
  const anchor = data.anchors.get(anchorId);
  const isJaska = encounter.participants?.includes('jaska');
  const resolved = state.choices[encounter.id];
  if (shipmentDraft?.owner === state && !resolved && encounter.choices.some(c => c.effects?.includes('chapter-ending:attempt'))) return renderShipmentPlan(encounter);
  const choice = encounter.choices.find(item => item.id === resolved);
  const pendingBattle = state.battle?.status === 'active';
  if (state.mode === 'encounter' && !pendingBattle && !presentAtLead()) return renderAwayFromLead(slot);
  const who = (encounter.participants ?? []).map(nameOf).find(Boolean) ?? '';
  const now = talkNow(encounter), standing = isJaska && !now ? '<i class="jaska-contact" aria-hidden="true"></i><div class="scene-speaker jaska-standing" data-speaker="jaska" data-asset="cast3d-jaska-v01" aria-label="Jaska"></div>' : '';
  return `
    <div class="picture-screen encounter-layout">
      ${sceneCard(wordsOf(encounter)?.stage ? stagePicture(wordsOf(encounter).stage, site?.label ?? anchor?.label, encounter.id) : scenePicture(encounter, site?.label ?? anchor?.label, standing))}
      ${sign(anchor?.label, { under: encounterTitle(encounter) })}
      ${sheet('encounter-copy', `
        ${now ? talkSheet(encounter, now, choice, pendingBattle) : resolved ? renderEncounterOutcome(choice, pendingBattle) : `
        <div class="paper">${who ? `<b class="who">${esc(who)}</b>` : ''}<p class="encounter-opening">${esc(encounter.opening)}</p></div>
        ${renderChoices(encounter)}
        ${state.mode === 'visit' ? '<button class="option quiet" data-action="leave-visit"><strong>Leave without choosing</strong></button>' : ''}
        ${lookAround(encounter)}`}`)}
    </div>`;
}

// The UI diet (design/UI_DIET.md; owner, 2026-10-26: "These aren't needed, so we need to optimize"). The meeting keeps
// the decision on the first screen: the place is named once (the label line), a door's step list and stakes sentence
// moved to the jobs on the map, and the things to look at fold into one line below the choices.
// A source label shows only when the scene cites real events (GDD: "source status if it references real events").
function lookAround(encounter) {
  if (!encounter.inspectables?.length) return '';
  return `<details class="look-around"${observation ? ' open' : ''}>
    <summary class="inspect-button">Look around</summary>
    <div class="inspectables" aria-label="Inspect scene">
      ${encounter.inspectables.map((item, index) => `<button class="chip inspect-button" data-action="inspect" data-index="${index}" type="button">${esc(item)}</button>`).join('')}
    </div>
    <p class="observation" aria-live="polite">${esc(observation)}</p>
  </details>`;
}

function encounterTitle(encounter) {
  if (encounter.title) return encounter.title;
  const titles = {
    'enc-first-purchase': 'The first bag',
    'enc-jaska-receipt': 'Dead money',
    'enc-first-sale': 'The queue',
    'enc-runner-at-tram-stop': 'A timetable and a promise',
    'enc-bank-counter': 'The fixed rate',
    'enc-toko-quiet-voice': 'Three vans',
    'enc-karhupuisto-watch': 'The man who never arrives',
    'enc-mccormick-yard': 'After the public room',
    'enc-bear-path': 'The wrong side of the bear',
    'enc-first-firearm': 'The object under the coat',
    'enc-jade-window': 'The lunch queue',
    'enc-courtyard-last-call': 'The porttikongi',
    'enc-pasila-ledger': 'A clean address',
    'enc-jaska-last-light': 'The blank shape',
    'enc-kello-reckoning': 'The man who stayed',
    'enc-family-calls': 'The families keep books',
    'enc-shipment-night': 'The shipment',
  };
  const plain = encounter.id.replace('enc-', '').replaceAll('-', ' ');
  return titles[encounter.id] ?? plain[0].toUpperCase() + plain.slice(1);
}

/** The money a choice moves, read off its own effects and set where prices stand. */
function choiceMoney(choice) {
  const cash = (choice.effects ?? []).map(fx => /^cash:([+-]\d+)$/.exec(fx)?.[1]).filter(Boolean).reduce((n, v) => n + Number(v), 0);
  return cash ? `${cash > 0 ? '+' : '−'}${money(Math.abs(cash))}` : '';
}
function renderChoices(encounter) {
  const fights = choice => Boolean(choice.escalates || (choice.effects ?? []).some(fx => /^(start-battle|start-negotiation|battle-on-failure|crew-outcome):/.test(fx)));
  const cards = encounter.choices.map(choice => {
    const status = choiceStatus(choice, state, data), cash = choiceMoney(choice), bad = fights(choice);
    // The UI diet: a choice you cannot take yet is one line, its label and why, so it does not push the open ones off the screen.
    return option({ action: 'choose', attrs: `data-choice="${esc(choice.id)}"`, cls: `choice-card${status.ok ? '' : ' locked'}${bad ? ' risk' : cash ? (cash.startsWith('−') ? ' spend' : ' money') : ''}`,
      title: esc(cash ? choice.label.replace(/\s+[—–-]\s+€\d+$/, '') : choice.label), right: cash, sub: status.ok ? esc(choice.forecast) : '',
      more: choice.escalates ? `<small class="road-time">${esc(goesBad(encounter, choice))}</small>` : '', off: !status.ok, why: status.ok ? '' : esc([...new Set(status.reasons.map(readableReason))].join(' · ')) });
  }), shut = cards.filter((_, i) => !fights(encounter.choices[i]) && !choiceStatus(encounter.choices[i], state, data).ok);
  // Two or more doors that are closed fold into one line below the open ones: the picture and what you can do come first.
  // A closed fight stays in sight: its reason ("needs 2 who can fight") is something to go and do.
  const fold = shut.length > 1 && shut.length < cards.length - 1;
  return `<div class="choice-list">${(fold ? cards.filter(c => !shut.includes(c)) : cards).join('')}${fold ? `<details class="shut-choices"><summary>${shut.length} ways that are not open to you</summary>${shut.join('')}</details>` : ''}</div>`;
}

/** How likely a deal is to go bad now, and what that is (doors.js
 *  `escalation`): never after the day's two fights, and with too few people to
 *  stand there it costs the door's losing stakes instead of being a fight. */
function goesBad(encounter, choice) {
  const fight = templateOf(doors, encounter.door, data.content)?.fight;
  if (!fight || fightsToday(state, data.content) >= (doors.rules.fights_per_day_max ?? 2)) return 'It cannot go bad: no more fights today';
  const odds = `${Math.round(choice.escalates * 100)}% it goes bad`;
  const need = data.battles.get(fight.battle)?.player_deployed ?? 2;
  return fighters(state, data).length >= need ? odds : `${odds}, and you are too few to fight: ${effectWords(fight.lose)}`;
}

const readableReason = reason => whyLocked(reason, id => DOOR_FROM[id] ?? place(id) ?? id);

/** v4.75: a fight goes straight to Night Shift. This card only shows when
 *  you come back with it unfinished: the block does not pass until it is. */
function renderOuting() {
  const outing = openOuting(state);
  const at = state.selectedAnchor;
  return `<div class="picture-screen">
    ${sceneCard(placePicture(at))}
    ${sign(outing.place ?? place(at), { under: 'The fight is still on' })}
    ${sheet('outing-panel', `
      <p class="say">Nothing else happens until it is over.</p>
      <a class="option primary" href="${esc(outingUrl(outing))}"><strong>Back to the fight</strong></a>
      <button class="option" type="button" data-action="outing-board"><strong>No 3D here</strong><span>Fight it on the flat board instead</span></button>`,
    `data-outing="${esc(outing.id)}" data-kit="${esc(outing.kit)}"`)}
  </div>`;
}

function renderAwayFromLead(slot) {
  const lead = data.anchors.get(slot.anchor_id), here = data.anchors.get(state.selectedAnchor);
  return `<div class="picture-screen">
    ${sceneCard(placePicture(here?.id))}
    ${sign(here?.label ?? '')}
    ${sheet('inspect-panel away-panel', `
      <p class="say">What is next happens at ${esc(place(lead?.id))}. You are at ${esc(place(here?.id))}.</p>
      ${option({ action: 'go-lead', cls: 'primary', title: `Show ${esc(place(lead?.id))} on the map` })}`,
    `data-present="${esc(here?.id ?? '')}" data-lead="${esc(lead?.id ?? '')}" data-inspected="${esc(inspectedAnchorId())}"`)}
  </div>`;
}

/** The shipment night, planned: who goes, which way, and the chances before the money is paid. */
const ROUTE_WANTS = { 'flag:mccormick-escort': 'You did not stand with the McCormicks on day 9.', 'flag:jade-warehouse': 'You did not take Mei Lan’s warehouse on day 9.' };
function renderShipmentPlan(encounter) {
  const ending = data.content.chapters?.find(c => c.index === state.chapter)?.ending ?? {}, anchor = data.anchors.get(ending.anchor_id);
  const plan = { crew: [...shipmentDraft.crew], route: shipmentDraft.route }, odds = shipmentOdds(state, data, plan), able = new Set(shipmentCrew(state));
  const routes = shipmentRoutes(state, data), route = routes.find(r => r.id === plan.route), stake = ending.stake_eur ?? 0;
  const someone = id => crewRecord(state, data, id), last = state.equipment.at(-1);
  const cannot = { critical: 'Too badly hurt', missing: 'Missing', arrested: 'In jail', dead: 'Gone' };
  const outcomes = { clean: ending.grants_upgrade ? 'It all gets away, and the stash house is yours.' : 'It all gets away.',
    messy: route?.keeps_stash ? 'It gets away. Nothing is left behind.' : last ? `It gets away. The ${esc((weaponName(last.id) || words(last.id)).toLowerCase())} is left on the quay.` : 'It gets away, but not all of it.',
    lost: plan.crew.length ? 'The container is gone, and one of those who went.' : 'The container is gone.' };
  return `<div class="picture-screen encounter-layout">
    ${sceneCard(stagePicture('quay', anchor?.label ?? 'The quay', encounter.id))}
    ${sign(anchor?.label ?? '', { under: 'The plan' })}
    ${sheet('encounter-copy shipment-plan', `
      <div class="odds" role="img" aria-label="Clean ${odds.clean} percent, messy ${odds.messy} percent, lost ${odds.lost} percent">${['clean', 'messy', 'lost'].map(k => `<i class="${k}" style="flex-grow:${odds[k]}"${odds[k] ? '' : ' hidden'}></i>`).join('')}</div>
      <dl class="odds-words">${['clean', 'messy', 'lost'].map(k => `<div class="${k}"${odds[k] ? '' : ' data-none'}><dt>${words(k)}${tierMarks(chapterResult({ ...state, chapterCleared: true, lastEndingOutcome: k }, data.content)?.tier ?? 0, 3)}</dt><dd><b>${odds[k]}%</b> ${outcomes[k]}</dd></div>`).join('')}</dl>
      <p class="section-label">Who goes</p>
      <div class="who-goes">${state.recruited.length ? state.recruited.map(id => { const on = shipmentDraft.crew.has(id), ok = able.has(id), how = crewState(state, id);
        return `<button type="button" id="ship-${esc(id)}" data-action="ship-crew" data-crew="${esc(id)}" aria-pressed="${on}" ${ok ? '' : 'disabled'}>${face(someone(id) ?? { id })}<b>${esc(firstName(state, data, id))}</b><small>${ok ? on ? 'Goes' : 'Stays' : esc(cannot[how] ?? words(how))}</small></button>`; }).join('')
        : '<p>Nobody but you. One pair of hands for a whole container.</p>'}</div>
      <p class="section-label">Which way</p>
      <div class="choice-list">${routes.map(r => option({ action: 'ship-route', attrs: `id="way-${esc(r.id)}" data-route="${esc(r.id)}" aria-pressed="${r.id === plan.route}"`, cls: r.id === plan.route ? 'picked' : '', title: esc(r.label),
        sub: r.open ? esc(r.detail ?? '') : '', right: r.open && r.edge ? 'Safer' : '', off: !r.open, why: r.open ? '' : esc((r.requirements ?? []).map(q => ROUTE_WANTS[q] ?? readableReason(q)).join(' ')) })).join('')}</div>
      ${odds.parts.length ? `<ul class="tips-it">${odds.parts.map(part => `<li class="${part.edge > 0 ? 'up' : 'down'}">${esc(part.label)}</li>`).join('')}</ul>` : ''}
      ${option({ action: 'ship-run', cls: 'primary', title: 'Pay, and go', right: money(stake), sub: `You keep ${money(Math.max(0, state.cash - stake))}. The money is spent whatever happens.`, off: !route?.open })}
      ${option({ action: 'ship-cancel', cls: 'quiet', title: 'Not yet' })}`)}
  </div>`;
}

/** Another plan: the same screen, where he was reading it. */
function replan(id) {
  const at = document.querySelector('.shipment-plan .sheet-in')?.scrollTop ?? 0;
  render(); const inner = document.querySelector('.shipment-plan .sheet-in'); if (inner) inner.scrollTop = at;
  $(id)?.focus({ preventScroll: true });
}
/** What the night leaves for chapter 2 (owner, 2026-11-09: a chapter's ending sets up the next). */
function shipmentLeaves() {
  const last = state.lastShipment;
  if (!last) return [];
  const route = shipmentRoutes(state, data).find(r => r.id === last.route);
  const lines = [];
  if (route) lines.push(`${route.label}.`);
  if (route?.effects?.some(e => e.startsWith('obligation:mccormick_family'))) lines.push('The McCormicks will want their favour for the van.');
  if (last.taken) lines.push(`${crewRecord(state, data, last.taken)?.name ?? 'Someone'} was taken at the quay.`);
  if (last.left) lines.push(`The ${(weaponName(last.left.id) || words(last.left.id)).toLowerCase()} was left on the quay.`);
  if (last.outcome === 'messy' && route?.keeps_stash) lines.push("Nothing was left behind: it is all at Mei Lan's.");
  return lines;
}

function renderEncounterOutcome(choice, pendingBattle) {
  const visit = state.mode === 'visit', messages = visit ? [choice?.forecast] : state.lastOutcome?.length ? state.lastOutcome : [choice?.after ?? choice?.forecast ?? 'Kallio will remember it.'];
  return `<div class="outcome-card">
    <h3>${esc(choice?.label ?? 'It is done')}</h3>
    <div class="paper">${messages.map(item => `<p>${esc(item)}</p>`).join('')}</div>
    ${wayOn(visit, pendingBattle)}
  </div>`;
}
/** What there is to do once it is settled. */
function wayOn(visit, pendingBattle) {
  return `${option({ action: visit ? 'leave-visit' : pendingBattle ? 'show-battle' : 'advance', cls: 'primary', title: visit ? tr('back') : pendingBattle ? tr('battle') : tr('continue') })}
    ${visit || pendingBattle ? '' : option({ action: 'open-place', title: 'Stay a while', sub: esc(place(state.selectedAnchor)) })}`;
}

/**
 * THE BOARD — every active anchor, in the information you have about it.
 *
 * This is `market/model.mjs` on a screen for the first time. It sits UNDER the
 * paper book rather than replacing it: the authored offers are leads somebody
 * gave you, and this is what you read to decide whether the lead is worth the
 * trip.
 */
/**
 * THE CHAPTER — progress toward the authored operation ending
 * (`chapter-1-piritori` → `op-sornainen-shipment`), ported from
 * `chapter_goal_met()`/`attempt_chapter_ending()`. The threshold buys
 * ENTRY to the climax; it is not the climax itself.
 */
function renderChapter() {
  const def = data.content.chapters?.find(item => item.index === state.chapter);
  if (!def) return '';
  const ending = def.ending ?? {};
  const anchor = data.anchors.get(ending.anchor_id);
  const progress = chapterProgress(state);
  if (state.chapterCleared) {
    const outcomeCopy = {
      clean: `The shipment got away clean.${ending.grants_upgrade ? ` ${cap(ending.grants_upgrade)} is yours.` : ''}`,
      ...shipmentWords(),
      missed: 'The boat left without Aatami on it. The chapter is failed.',
    };
    return `<section class="paper-panel">
      <p class="section-label">Chapter ${state.chapter}${def.label ? ` · ${esc(def.label)}` : ''}</p>
      <h2 class="section-title">${esc(ending.label ?? 'The operation')}: ${esc(state.lastEndingOutcome)}</h2>
      <p>${esc(outcomeCopy[state.lastEndingOutcome] ?? '')}</p>
      ${shipmentLeaves().map(line => `<p class="consequence-strip">${esc(line)}</p>`).join('')}
      ${tierList()}
      ${renderChapterTurn()}
    </section>`;
  }
  const goalMet = chapterGoalMet(state);
  const fmt = value => state.chapterGoal === 'money' ? money(value) : String(value);
  // H1: the shipment is on the schedule now, day 10's night at Sörnäinen.
  // The threshold buys the right to run it there; missing it, the boat
  // still sails and the chapter still closes.
  return `<section class="paper-panel">
    <p class="section-label">Chapter ${state.chapter}${def.label ? ` · ${esc(def.label)}` : ''}</p>
    <h2 class="section-title">${esc(ending.label ?? 'The goal')}: ${fmt(progress)} of ${fmt(state.chapterThreshold)}</h2>
    <div class="goal" aria-hidden="true"><i style="width:${Math.min(100, Math.round(progress / Math.max(1, state.chapterThreshold) * 100))}%"></i></div>
    <p>${esc(ending.brief ?? '')}</p>
    <p class="consequence-strip">${goalMet
      ? `You have it. ${esc((ending.label ?? 'The operation'))} runs on day ${def.days ?? 10}'s night at ${esc(anchor ? words(anchor.label.toLowerCase()) : 'the harbour')}, for ${money(ending.stake_eur ?? 0)}.`
      : `It is what you have in your pocket that counts, wherever it came from. What you spend on the way is that much further to go. Short of it on day ${def.days ?? 10}, the boat sails without you, and you play the ten days again.`}</p>
    ${lastNight()}
    ${tierList()}
  </section>`;
}

/** What the shipment took with it, named: a person or a thing only when one was
 *  really lost (state.js `resolveOperation`). */
function shipmentWords() {
  const cost = state.lastEndingCost;
  return {
    messy: `The shipment got away${cost ? `, and the ${cost} was left behind` : ', but not cleanly'}.`,
    lost: `The shipment was lost.${cost ? ` ${cost} did not come back.` : ''}`,
  };
}

/** What speaks for him and against him on the last night, as it stands today. */
function lastNight() {
  const ending = data.content.chapters?.find(c => c.index === state.chapter)?.ending ?? {}; if (state.chapterCleared || !ending.routes?.length) return '';
  const won = new Set((ending.modifiers ?? []).filter(m => state.flags.includes(m.flag)).map(m => m.label)), ways = shipmentRoutes(state, data).filter(r => r.open && r.edge), hands = shipmentCrew(state).length;
  const parts = [{ up: hands >= 3, label: hands ? `${hands} who can carry${hands >= 3 ? '' : ', of 3'}` : 'Nobody to carry but you' }, ...ways.map(r => ({ up: true, label: r.label })), ...shipmentOdds(state, data).parts.filter(p => won.has(p.label) || p.label.startsWith('Heat') || p.label.includes('police')).map(p => ({ up: p.edge > 0, label: p.label }))];
  return `<h3 class="turn-title">For the last night</h3><ul class="tips-it">${parts.map(p => `<li class="${p.up ? 'up' : 'down'}">${esc(p.label)}</li>`).join('')}</ul>`;
}
/** Every way the chapter can end and what each opens; the one it got, and the best it ever got, marked. */
function tierList() {
  const tiers = chapterTiers(state, data.content); if (!tiers.length) return '';
  const now = chapterResult(state, data.content), best = Math.max(now?.best ?? 0, state.chapterBest?.[state.chapter] ?? 0);
  return `<h3 class="turn-title">How it can end</h3><ol class="tier-list">${[...tiers].reverse().map(t => `<li class="${t.tier ? '' : 'fail'}${now?.id === t.id ? ' now' : ''}"${now?.id === t.id ? ' aria-current="true"' : ''}>${tierMarks(t.tier, tiers.length - 1)}<span><b>${esc(t.label)}</b><i>${t.tier ? `Opens: ${esc(opensOf(t))}` : 'Failed. The ten days again.'}${best && best === t.tier && now?.id !== t.id ? ' Your best.' : ''}</i></span></li>`).join('')}</ol>`;
}
/** What a win opens. The next chapter is only promised as what it is: not made yet. */
const opensOf = t => (/^Chapter \d+$/.test(t.opens) && !nextChapter(state, data.content) ? `${t.opens}, in a later version` : t.opens);
/** Three marks, as many filled as the win was good. */
const tierMarks = (n, of) => `<span class="tier-marks" role="img" aria-label="${n ? `${n} of ${of}` : 'Failed'}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
/** The chapter again: who and what comes along, and what does not. */
function renderReplay() {
  const with_ = (state.recruited ?? []).filter(id => !state.temporaryCrew?.includes(id)).map(id => firstName(state, data, id)), gear = (state.equipment ?? []).length;
  return `<section class="paper-panel replay"><h2 class="section-title">The ten days again</h2>
    <h3 class="turn-title">Comes with you</h3><ul class="turn-list turn-carry"><li class="turn-row"><span>Your people</span><b>${with_.length ? esc(with_.join(', ')) : 'Nobody yet'}</b></li><li class="turn-row"><span>Weapons and gear</span><b>${gear}</b></li><li class="turn-row"><span>Who knows you, and how well</span><b>All</b></li></ul>
    <p class="consequence-strip">Money, stock and debts start as they did on day 1.</p></section>`;
}

/** H7: what crosses into the next chapter, read off the save and the rules
 *  in canon (`chapter_turn`). Shown, never applied here: the turn itself
 *  waits for chapter 2 to be authored (`chapter.js`). */
function renderChapterTurn() {
  const plan = turnPlan(state, data.content).filter(row => row.now || row.next);
  if (!plan.length) return '';
  const val = (row, v) => (row.money ? money(v) : row.key === 'markka' ? `${Math.round(v)} mk` : String(v)), list = (title, rows, cls) => (rows.length ? `<h3 class="turn-title">${title}</h3><ul class="turn-list ${cls}">${rows.map(row => `<li class="turn-row"><span>${esc(row.label)}</span><b>${esc(val(row, row.now))}</b></li>`).join('')}</ul>` : '');
  const stake = plan.find(row => row.rule === 'stake'), later = nextChapter(state, data.content) ? '' : ' Chapter 2 opens in a later build.';
  return `<section class="paper-panel"><h2 class="section-title">Into chapter ${state.chapter + 1}</h2>
    ${list('Comes with you', plan.filter(row => row.rule === 'carry'), 'turn-carry')}${list('Stays behind', plan.filter(row => row.rule !== 'carry' && row.now), 'turn-gone')}
    <p class="consequence-strip">${stake ? `You start it with ${money(stake.next)}.` : ''}${later}</p></section>`;
}

function renderBoard() {
  const good = shownGood() ?? 'piri', { rows } = board(state, data, good), news = newsNow(state, data);
  const cell = k => k.level === INFO.NONE ? '<span class="dim">?</span>'
    : k.level === INFO.QUOTE ? `${money(k.asks)} <span class="dim">/</span> ${money(k.pays)}`
    : k.level === INFO.RANGE ? `${money(k.asksFrom)}–${money(k.asksTo)}<br><span class="dim">${money(k.paysFrom)}–${money(k.paysTo)}</span>`
    : `<span class="dim">${{ dear: 'Dear', cheap: 'Cheap' }[k.direction] ?? 'As usual'}</span>`;
  const when = row => row.here ? 'you are here' : row.shown.contact ? 'they ring you' : row.shown.age === null ? 'never been' : row.shown.age ? `${row.shown.age} half-day${row.shown.age === 1 ? '' : 's'} ago` : 'now';
  return `<section class="paper-panel">
    <h2 class="section-title">Prices: ${nameOfGood(good)}</h2>
    ${bag()}
    <p class="consequence-strip">What a pack of it costs you there, and what they pay you for one. You know a price from being there, for two half-days; then only about, then only cheap or dear. Somebody you know rings you with it.</p>
    <table class="offer-table board-table">
      <thead><tr><th>Place</th><th>They sell / buy</th></tr></thead>
      <tbody>${rows.map(row => `<tr class="${row.here ? 'board-here' : ''}${row.shown.level === INFO.NONE ? ' board-dark' : ''}">
        <td><b>${esc(place(row.id))}</b><span class="dim">${row.shown.why ? `${when(row)}: ${esc(row.shown.why)}` : when(row)}</span></td>
        <td class="quote">${row.shown.level === INFO.NONE ? '' : cell(row.shown)}</td>
      </tr>`).join('')}</tbody>
    </table>
    ${news.length || heardNow(state).length || weekOf(state, data) ? `<h2 class="section-title">What they say</h2>${tips()}${cityTalk()}` : ''}
  </section>`;
}

/** The book: everything that is not where you are or what you do next. One tall
 *  sheet with four pages, so nothing in it has to be scrolled past to be found. */
let bookPage = 'money';
/** The book, open at a page. */
function openBook(page) {
  finishTrip(); const moved = enterScreen(state, 'ledger');
  if (!moved.ok) { logToast(moved.reason); return; }
  bookPage = page; persist(); render(); $('modeRoot').scrollTo({ top: 0 });
}
const BOOK = [['money', 'Money'], ['people', 'People'], ['gear', 'Gear'], ['jobs', 'Jobs']];
function renderLedger() {
  const pages = { money: renderMoney, people: renderPeople, gear: renderGear, jobs: renderJobs };
  return `<div class="book-screen">
    ${sheet('book', BOOK.map(([id]) => `<div class="book-page" data-page="${id}" ${id === bookPage ? '' : 'hidden'}>${pages[id]()}</div>`).join(''), 'aria-label="Ledger"').replace('<div class="sheet-in">', `<header class="book-head">
      <div class="book-tabs" role="tablist">${BOOK.map(([id, name]) => `<button type="button" role="tab" data-action="book-page" data-page="${id}" aria-selected="${id === bookPage}"${id === 'people' && growers().length ? ' class="waits"' : ''}>${name}</button>`).join('')}</div>
      <button class="round close" type="button" data-action="to-map" aria-label="Close the book">${icon('close')}</button>
    </header><div class="sheet-in">`)}
  </div>`;
}

/** Who a favour is owed to, by the name they go by. */
const owed = id => data.families?.families?.find(f => id.startsWith(f.id) || f.id.startsWith(id))?.name ?? NAMES[id] ?? cap(id.replaceAll('_', ' '));
function renderMoney() {
  const critical = Object.values(state.crewStatus).filter(item => item.critical).length;
  return `
    <div class="ledger-summary">
      <div><span class="dim">Cash</span><b>${money(state.cash)}</b></div>
      <div><span class="dim">Debt</span><b class="orange">${money(state.debt)}</b></div>
      <div><span class="dim">Packs on you</span><b>${carried(state)} of ${state.capacity}</b></div>
      <div><span class="dim">Old money</span><b>${Math.round(state.markka)} mk</b></div>
      <div><span class="dim">Exit fund</span><b>${money(state.exitFund)}</b></div>
      <div><span class="dim">What you know</span><b>${state.intel}</b></div>
    </div>
    <p>The debt grows by ${money(data.content.campaign.settlement.nightly_interest_eur)} every night. Crew wages are paid after each night, and what you cannot pay goes on the debt.</p>
    ${Object.keys(state.obligations).length || critical ? `<div class="route-steps">
      ${Object.entries(state.obligations).map(([id, amount]) => `<span class="tag warning">You owe ${esc(owed(id))}${amount > 1 ? `, ${amount} times over` : ''}</span>`).join('')}
      ${critical ? `<span class="tag warning">${critical} critical wound${critical === 1 ? '' : 's'}</span>` : ''}
    </div>` : ''}
    ${progressionCard(currentSchedule(state, data.content) ?? {})}
    ${renderBoard()}
    ${renderSharedRoute()}`;
}
function renderSharedRoute() {
  const r = state.route;
  return `<section class="paper-panel shared-route">
    <h2 class="section-title">A shared route</h2>
    ${r ? `<p>${esc(place(r.path[0]))} to ${esc(place(r.path.at(-1)))}</p>
    <div class="route-capacity" aria-label="${r.ordinary} ordinary and ${r.hidden} hidden loads of ${r.capacity}">
      ${Array.from({ length: r.capacity }, (_, index) => `<i class="${index < r.ordinary ? 'ordinary' : index < r.ordinary + r.hidden ? 'hidden' : ''}"></i>`).join('')}
    </div>
    <p class="dim">${r.ordinary} ordinary journeys · ${r.hidden} hidden · ${r.capacity} in all</p>
    ${goodsOf(state).filter(good => held(state, good)).map(good => option({ action: 'send-route', attrs: `data-good="${good}"`, cls: 'money', mark: icon(good), title: `Send one ${good}`, right: money(priceAt(state, data, r.path.at(-1), good).pays), sub: `You have ${held(state, good)}` })).join('') || '<p class="dim">You have nothing to send.</p>'}` : '<p class="dim">Pin a way across the city. Ordinary people use it first; what you hide among them never gets a lane of its own.</p>'}
    ${option({ action: 'plan-route', title: tr('planning') })}
  </section>`;
}
function renderPeople() {
  const all = [...data.content.crew.filter(onOffer).map(member => data.crew.get(member.id)), ...Object.values(state.hiredCrew)];
  const cards = list => `<div class="crew-grid">${list.map(renderCrewCard).join('')}</div>`, yours = all.filter(m => state.recruited.includes(m.id)), others = all.filter(m => !yours.includes(m));
  return `
    <section class="paper-panel">
      <h2 class="section-title">With you</h2>
      ${yours.length ? `<p class="dim">A fight takes Aatami and the first one or two of them.</p>${nightWages(state, data.content) ? `<p class="payroll">Every night they cost you <b>${money(nightWages(state, data.content))}</b>. You have <b>${money(state.cash)}</b>.</p>` : ''}${cards(yours)}` : '<p class="dim">Nobody yet. In a fight Aatami would stand alone.</p>'}
    </section>
    ${renderHiringPool()}
    ${others.length ? `<section class="paper-panel"><h2 class="section-title">People you know of</h2>${cards(others)}</section>` : ''}
    ${renderChapterPeople(state, data.content)}
    ${renderFamilies()}`;
}
function renderGear() {
  return `
    <section class="paper-panel">
      <h2 class="section-title">In their hands</h2>
      ${renderHands()}
    </section>
    <section class="paper-panel">
      <h2 class="section-title">What you have</h2>
      <div class="equipment-list">${state.equipment.map((item, index) => renderEquipment(item, index)).join('') || '<p class="dim">Nothing. Toko and the street seller both sell something to hold.</p>'}</div>
      ${canFenceHere(state)
        ? '<p class="consequence-strip">He pays best for the best condition and worst for broken. Loot turns into money, never the other way.</p>'
        : '<p class="consequence-strip">Nobody buys it here. The street seller on Piritori does.</p>'}
    </section>
    <section class="paper-panel">
      <h2 class="section-title">What can be bought</h2>
      ${renderShop()}
    </section>`;
}
function renderJobs() {
  return `
    ${renderChapter()}
    ${renderMissions()}
    ${renderCaseBoard()}
    <section class="paper-panel">
      <h2 class="section-title">What has happened</h2>
      <ul class="log-list">${state.logs.slice(0, 5).map(item => `<li>${esc(item.replace(/^enc-[a-z0-9-]+:\s*/, ''))}</li>`).join('')}</ul>
      <button class="paper-button" data-action="watch-arrival">Watch the arrival again</button>
    </section>`;
}

function skillLabel(skillId) {
  const sk = (data.content.skills ?? []).find(s => s.id === skillId);
  return sk?.label ?? skillId;
}

/** What a point in each of the five does in a fight (run.js, tacticalPerson). */
const PERK_DOES = { strength: 'Every hit takes 1 more.', speed: 'One tile further.', wits: 'Hits 5% more often.', nerve: 'Starts with 1 more guard.', toughness: '1 more health.' };
/** Somebody with a point to spend and something to spend it on. */
function canGrow(id) {
  if (!state.recruited.includes(id) || state.retiredCrew.includes(id) || state.arrestedCrew.includes(id) || unspentPerkPoints(state, id) <= 0) return false;
  return skillOffer(state, data, id).length > 0 || (data.content.perks ?? []).some(p => perkValue(state, id, p) < PERK_MOST);
}
const growers = () => state.recruited.filter(canGrow);

/** What somebody has learned in fights, and what they could learn now (v4.152): one
 *  choice a point, and each says what it does. Silent when there is nothing to say. */
function renderGrowth(member) {
  const id = member.id, who = esc(firstName(state, data, id));
  if (!state.recruited.includes(id) || state.retiredCrew.includes(id) || state.arrestedCrew.includes(id)) return '';
  const known = skillsOf(state, id).map(s => (data.content.skills ?? []).find(k => k.id === s)).filter(Boolean), perks = (data.content.perks ?? []).filter(p => perkValue(state, id, p) > 0);
  const canTrain = state.retiredCrew.length > 0 && !state.trainedCrew.includes(id) && !isNamed(state, data, id);
  let html = '';
  if (known.length || perks.length) html += `<ul class="learned" aria-label="What ${who} has learned">${known.map(k => `<li><b>${esc(k.label)}</b> ${esc(k.note)}</li>`).join('')}${perks.map(p => `<li><b>${esc(tr(`perk.${p}`))}${perkValue(state, id, p) > 1 ? ` ×${perkValue(state, id, p)}` : ''}</b> ${esc(PERK_DOES[p])}</li>`).join('')}</ul>`;
  if (canGrow(id)) {
    const points = unspentPerkPoints(state, id);
    html += `<div class="grow" data-grow="${esc(id)}"><h4>${who} can learn ${points > 1 ? `${points} things` : 'something'}. Choose one.</h4>${skillOffer(state, data, id).map(sk => option({ action: 'learn-skill', attrs: `data-crew="${esc(id)}" data-skill="${esc(sk.id)}"`, title: esc(sk.label), sub: esc(sk.note) })).join('')}
      <div class="grow-more">${(data.content.perks ?? []).filter(p => perkValue(state, id, p) < PERK_MOST).map(p => `<button class="option" type="button" data-action="spend-perk" data-crew="${esc(id)}" data-perk="${esc(p)}"><strong>${esc(tr(`perk.${p}`))}</strong><span>${esc(PERK_DOES[p])}</span></button>`).join('')}</div></div>`;
  }
  if (canTrain) html += `<button class="paper-button cyan" data-action="train-crew" data-crew="${esc(id)}">${esc(tr('crew.train'))}</button>`;
  else if (state.trainedCrew.includes(id)) html += `<span class="tag">${esc(tr('crew.trained'))}</span>`;
  return html;
}

/** Who holds what in the next fight (v4.116, arms.js): one line a person, one
 *  choice, and what the thing does. Spare weapons are handed out already, so
 *  this is for changing your mind, and for the gun. */
function renderHands() {
  const stash = [...new Set(state.equipment.map(item => item.id).filter(usable))];
  const held = whoCarries(state, data), name = id => firstName(state, data, id);
  if (!stash.length && ![...held.values()].some(h => h.own)) return '<p class="dim" data-hands="none">Nothing. A fight now is bare hands. Toko on Vaasankatu sells things to hold, and so does the street seller on Piritori.</p>';
  const loose = new Map(stash.map(id => [id, state.equipment.filter(item => item.id === id).length - [...held.values()].filter(h => !h.own && h.weapon === id).length]));
  return `<ul class="hands">${[...held].map(([id, h]) => {
    const who = `${face(data.crew.get(id) ?? state.hiredCrew[id] ?? { id })}<b>${esc(name(id))}</b>`, thing = weaponName(h.weapon);
    if (h.missing) return `<li class="hand-row" data-hand-of="${esc(id)}">${who}<strong>Missing</strong><small>${h.weapon === BARE ? '' : `Still has the ${esc(thing.toLowerCase())}.`}</small></li>`;
    const theirs = w => [...held].filter(([other, x]) => other !== id && x.weapon === w && !x.own && !x.missing).map(([other]) => name(other));
    const could = [...(h.own ? [h.weapon] : []), ...stash.filter(w => !(h.own && w === h.weapon)).filter(w => w === h.weapon || loose.get(w) > 0 || theirs(w).length), BARE];
    return `<li class="hand-row" data-hand-of="${esc(id)}">${who}<strong>${esc(thing)}</strong><small>${esc(weaponDoes(h.weapon))}</small>
      ${could.length < 2 ? '' : `<div class="swap" role="group" aria-label="What ${esc(name(id))} holds">${could.map(w => `<button type="button" id="hand-${esc(id)}-${esc(w)}" data-action="give-weapon" data-who="${esc(id)}" data-weapon="${esc(w)}" aria-pressed="${w === h.weapon}">${esc(weaponName(w))}${w !== h.weapon && w !== BARE && loose.get(w) < 1 ? `<i>from ${esc(theirs(w).at(-1))}</i>` : ''}</button>`).join('')}</div>`}</li>`;
  }).join('')}</ul>`;
}

/** What came into the stash with this tap (bought, given by a scene), and whose
 *  hand it went to, said after whatever the tap itself said. */
function handleTap(event) {
  const had = state.equipment.map(item => item.id), before = whoCarries(state, data), campaign = state;
  saidNow = '';
  handleRootClick(event);
  if (state !== campaign || state.equipment.length <= had.length) return;
  const added = state.equipment.map(item => item.id); for (const id of had) added.splice(added.indexOf(id), 1);
  const words = whoHasIt(before, state, data, added);
  if (words) logToast([saidNow, words].filter(Boolean).join(' '));
}

function renderCrewCard(member) {
  const hired = state.recruited.includes(member.id);
  const status = state.crewStatus[member.id] ?? { condition: 0, maxCondition: 0, status: 'available' };
  // Authored crew carry a one-line `strength`; a generated hire
  // (`people/hiring.mjs`) has no such field and leans on its first
  // rolled trait instead — both read as one line of flavour under the role.
  const flavor = member.strength ?? (member.traits?.[0]?.text ? `They say: ${member.traits[0].text}` : '');
  const left = hired && careerIsVisible(state, data, member.id) ? careerLeft(state, data, member.id) : null;
  return `<article class="crew-card ${hired ? '' : 'not-hired'}">
    ${face(member)}
    <div>
      <h3>${esc(member.name)}${member.nick ? ` <span class="dim">“${esc(member.nick)}”</span>` : ''}</h3>
      <p>${esc(roleOf(member))} · ${hired ? esc(words(status.status ?? 'available')) + (forOneJob(state, member.id) ? ' · for one job' : '')
        : state.arrestedCrew.includes(member.id) ? 'Arrested'
        : state.retiredCrew.includes(member.id) ? 'Retired'
        : 'Not with you'}</p>
      ${flavor ? `<p>${esc(words(flavor))}.</p>` : ''}
      ${hired ? `<div class="status-dots" aria-label="${status.condition} condition">${Array.from({ length: Math.min(8, status.maxCondition || 0) }, (_, index) => `<i class="${index < status.condition ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      ${left === null ? '' : `<span class="tag warning">${left} fight${left === 1 ? '' : 's'} left</span>`}
      ${renderGrowth(member)}
      ${payOf(member)}
    </div>
  </article>`;
}
let lettingGo = null;   // who is being let go: the first press asks, the second does it
/** What somebody costs, and the way to stop paying it. */
function payOf(member) {
  if (!canLetGo(state, member.id) || !member.wage_eur) return '';
  const first = esc(firstName(state, data, member.id));
  if (lettingGo !== member.id) return `<button class="paper-button let-go" type="button" data-action="let-go" data-crew="${esc(member.id)}">${money(member.wage_eur)} a night · Let ${first} go</button>`;
  return `<p>${first} will not work for you again in this chapter.</p><button class="paper-button let-go" type="button" data-action="let-go-yes" data-crew="${esc(member.id)}">Yes, let ${first} go</button> <button class="paper-button let-go" type="button" data-action="let-go-no">Keep ${first}</button>`;
}
/** A face in a ring: the same person who turns up in the fight, drawn from the
 *  same body (web/tools/build-busts.cjs, people/looks.mjs). */
const lookOf = member => member.id === 'aatami' ? 'aatami' : looksOf(state, data).get(member.id) ?? slotLook(member.id) ?? member.look ?? 'hired';
// Hurt is half of what they have, or less, here as in the fight.
const worn = member => { const s = state.crewStatus[member.id]; return s?.maxCondition && s.condition <= s.maxCondition / 2 ? '-hurt' : ''; };
const face = member => `<div class="crew-portrait" aria-hidden="true"><img class="head" src="${esc(new URL(`../../../art/v3/characters/busts/${lookOf(member)}${worn(member)}.webp?v=6`, import.meta.url).href)}" width="200" height="200" alt=""></div>`;

/** Somebody who is or was with you, or whom a scene can bring: the content
 *  holds three more people nobody can hire yet, and they are not listed. */
function onOffer(member) {
  return state.recruited.includes(member.id) || state.arrestedCrew.includes(member.id) || state.retiredCrew.includes(member.id)
    || data.content.encounters.some(e => e.choices.some(c => c.effects.some(fx => fx === `recruit:${member.id}`)));
}

/** Today's street offer (`state.hiringPoolFor`) — regenerated on demand
 *  from the campaign seed and the day, so it is not stored and cannot
 *  drift out of sync with the day (`GameState.gd`'s `hiring_pool()`). */
function renderHiringPool() {
  const pool = hiringPoolFor(state, data);
  if (pool.length === 0) return '';
  return `<section class="paper-panel">
    <h2 class="section-title">Looking for work today</h2>
    <p class="consequence-strip">You pay the first night now, and the same again every night they stay.</p>
    <div class="crew-grid">${pool.map(renderHireCandidate).join('')}</div>
  </section>`;
}

const roleOf = member => (member.role === 'hired' ? 'A pair of hands' : words(member.role));
function renderHireCandidate(candidate) {
  const affordable = state.cash >= candidate.wage_eur;
  const flavor = candidate.traits?.[0]?.text ? `They say: ${candidate.traits[0].text}` : '';
  return `<article class="crew-card">
    ${face(candidate)}
    <div>
      <h3>${esc(candidate.name)}${candidate.nick ? ` <span class="dim">“${esc(candidate.nick)}”</span>` : ''}</h3>
      <p>${esc(roleOf(candidate))}, ${candidate.age}</p>
      ${flavor ? `<p>${esc(flavor)}.</p>` : ''}
    </div>
    ${option({ action: 'hire-from-pool', attrs: `data-candidate="${esc(candidate.id)}"`, cls: 'person', title: 'Hire', sub: affordable ? '' : 'Not enough money', right: `${money(candidate.wage_eur)} a night`, off: !affordable })}
  </article>`;
}


/**
 * TOKON RAMEN, Vaasankatu (v4.60, moved and corrected in v4.61). Owner,
 * 2026-09-27: Toko can be the first shop area; Tokon Ramen is on Vaasankatu
 * (answer 16). Per the GDD (§14.3, §7.4) Toko sells information, so the
 * counter sells a bowl and a price range (toko.js), and the gear went back
 * to the Piritori street seller. He says one line a block: a line, never a rule.
 */
const TOKO_LINES = [
  'Broth has been on since Tuesday. It gets better. Everything else in Kallio gets worse.',
  'The man at table two has eaten the same bowl since 1998. Do not sit near him. He listens.',
  'Gear costs money. Gossip costs a bowl. Both are on the menu if you know where to look.',
  'Somebody paid tonight with a Soviet kopek. I kept it. Things like that come back.',
  'The radio picks up the police band when it rains. So it is always on.',
  'Your debt is not my business. But it walks past my window twice a day.',
  'Three vans on Thursdays. I only count. I never ask.',
  'The woman with the pram full of radios was here again. She paid in stamps.',
  'Somebody keeps leaving one chopstick on the step. Just one. Every night.',
  'Kurvi had a power cut and nobody noticed for an hour. That tells you something about Kurvi.',
];

function renderRamen() {
  if (state.selectedAnchor !== TOKO_ANCHOR) { state.mode = 'route'; return renderRoute(); }
  const line = TOKO_LINES[state.scheduleIndex % TOKO_LINES.length];
  const blocked = bowlBlocker(state);
  // What he said over this block's bowl (toko.js `tokoSaid`): the save's, per block.
  const said = tokoSaid(state);
  const told = said.anchorId ? data.anchors.get(said.anchorId) : null;
  return `<div class="picture-screen ramen-layout">
    ${sceneCard(stagePicture('toko-bar', 'Tokon Ramen, the counter'))}
    ${sign('Tokon Ramen', { under: 'Toko Slomo' })}
    ${sheet('encounter-copy ramen-copy', `
      <div class="paper"><b class="who">Toko</b><blockquote class="toko-line">“${esc(line)}”</blockquote>
      ${told
        ? `<blockquote class="toko-line toko-told">“${esc(place(told.id))}. Somebody there pays ${money(priceAt(state, data, told.id, 'piri').pays)} for piri today. Say I sent you.”</blockquote>`
        : told === null && said.bowl ? '<blockquote class="toko-line toko-told">“Nothing new tonight. Eat.”</blockquote>' : ''}</div>
      ${option({ action: 'buy-bowl', cls: 'primary', mark: icon('vaasankatu'), title: blocked === 'already-this-block' ? 'You have eaten' : 'A bowl, and what he heard', right: money(BOWL_EUR), off: Boolean(blocked),
        sub: blocked === 'already-this-block' ? 'One bowl at a time. He has other customers.' : tokoTip(state, data) ? 'He names somebody who buys, and from then on they ring you.' : 'You know every buyer he does. It is only a bowl now.' })}
      <p class="section-label">Under the counter</p>
      <div class="equipment-list">${tokoWeapons(data).map(id => wares(id, 'buy-toko-weapon')).join('')}</div>
      <button class="option quiet" data-action="leave-shop"><strong>Back to the street</strong></button>`)}
  </div>`;
}

/** Room for more packs: the first thing money buys. */
function renderCarry() {
  const item = nextCarry(state); if (!item) return '';
  return option({ action: 'buy-carry', cls: 'money', mark: icon('bag'), title: item.title, right: money(item.eur), sub: `Room for ${state.capacity + item.more} packs, not ${state.capacity}`, off: state.cash < item.eur, why: state.cash < item.eur ? 'Not enough money.' : '' });
}

/** The Piritori street seller (GDD §10.2: first stock, cheap recruits, the
 *  first weapon gate): the gear shop and the fence, with a face now. */
function renderStreet() {
  if (!canShopHere(state)) { state.mode = 'route'; return renderRoute(); }
  return `<div class="picture-screen ramen-layout street-layout">
    ${sceneCard(placePicture('piritori'))}
    ${sign('The street seller', { under: 'Under his coat' })}
    ${sheet('encounter-copy ramen-copy', `
      ${renderCarry()}
      ${renderShop()}
      <p class="section-label">He buys what you took</p>
      <div class="equipment-list">${state.equipment.map((item, index) => renderEquipment(item, index)).join('') || '<p class="dim">You have nothing to sell him.</p>'}</div>
      <button class="option quiet" data-action="leave-shop"><strong>Back to the street</strong></button>`)}
  </div>`;
}

/** Effects in words, for briefings and the case (never a rule of its own). */
const WHO = { piritori_independents: 'The sellers on the square', 'karhupuisto-contact': 'The man at the bear', coat_buyer: 'the coat buyer' };
/** Whose good or bad books it is, by the name the book has them under. */
const theirName = id => data.families?.families?.find(f => f.id === id)?.name ?? WHO[id] ?? words(id);
const step = n => `${Number(n) < 0 ? '−' : '+'}${Math.abs(Number(n))}`;
function effectWords(effects) {
  const out = [];
  for (const fx of effects ?? []) {
    let m;
    if ((m = fx.match(/^cash:([+-]\d+)$/))) out.push(`${m[1].startsWith('-') ? '−' : '+'}€${Math.abs(Number(m[1]))}`);
    else if ((m = fx.match(/^exit-fund:([+-]\d+)$/))) out.push(`+€${Math.abs(Number(m[1]))} put away for Pasila. The boat wants money in your pocket`);
    else if ((m = fx.match(/^intel:([+-]\d+)$/))) out.push(`what you know ${step(m[1])}`);
    else if ((m = fx.match(/^stock:([^:]+):([+-]\d+)$/))) out.push(`${step(m[2])} pack${Math.abs(Number(m[2])) === 1 ? '' : 's'}`);
    else if ((m = fx.match(/^relationship:([^:]+):([+-]\d+)$/))) out.push(`${theirName(m[1])} ${step(m[2])}`);
    else if ((m = fx.match(/^obligation:([^:]+):([+-]\d+)$/))) out.push(`you owe ${theirName(m[1]).replace(/^The /, 'the ')}${m[2].startsWith('-') ? ' less' : ''}`);
    else if ((m = fx.match(/^pressure:([^:]+):([+-]\d+)$/))) out.push(`${m[2].startsWith('-') ? 'fewer' : 'more'} police at ${place(m[1])}`);
    else if (fx.startsWith('reveal:offer-')) out.push('a price revealed');
    else if (fx.startsWith('crew-outcome:')) out.push(fx.includes('critical') ? 'a critical wound possible' : 'a wound possible');
    else if (fx.startsWith('flag:') && /pattern/.test(fx)) out.push(fx.includes('incomplete') ? 'half the pattern' : 'the van pattern');
  }
  return out.join(' · ') || '—';
}

/** THE MISSIONS (G7): each authored mission as a briefing, not a status word.
 *  What a fight pays is shown for the missions that can become one, while they
 *  are open: that is the only way those amounts are ever paid. */
function renderMissions() {
  // Briefed as soon as its opening scene is the next thing to do, or it was
  // revealed, or that scene has been played.
  const nextEnc = currentSchedule(state, data.content)?.encounter_id;
  const status = id => {
    const m = data.missions.get(id);
    if (state.missionStatus[id]) return state.missionStatus[id];
    const told = state.revealedMissions.includes(id) || m?.signal_encounter_id === nextEnc || Boolean(state.choices[m?.signal_encounter_id]);
    return told ? 'open' : 'not yet';
  };
  const statusWord = { complete: 'Done', partial: 'Partly', fail: 'Lost', open: 'Open', 'not yet': 'Not yet' };
  return `<section class="paper-panel missions-panel">
    <h2 class="section-title">What is asked of you</h2>
    <div class="mission-list">${data.content.missions.map(m => {
      const b = briefing(data, story, m.id); if (!b) return '';
      const st = status(m.id); const open = st !== 'not yet';
      return `<article class="mission-card" data-mission="${esc(m.id)}" data-status="${esc(st)}">
        <header><h3>${esc(b.title)}</h3><span class="mission-state ${esc(st.replace(' ', '-'))}">${statusWord[st] ?? esc(st)}</span></header>
        <p class="mission-meta">${esc(cap(b.family))}${b.battleId ? ` · day ${b.deadline?.day ?? '?'}, ${esc(b.deadline?.block ?? '')} · can become a fight (a way round exists)` : ''}</p>
        ${open ? `<p>${esc(b.premise)}</p>
        <ol class="mission-steps">${b.steps.map(step => `<li><b>${esc(step.verb)}</b> <span class="dim">${esc(data.anchors.get(step.anchor)?.label ?? step.anchor)}</span></li>`).join('')}</ol>
        ${b.battleId && st === 'open' ? `<dl class="mission-stakes" aria-label="If it becomes a fight">
          <div><dt>Win the fight</dt><dd>${esc(effectWords(b.success))}</dd></div>
          <div><dt>Pull out</dt><dd>${esc(effectWords(b.partial))}</dd></div>
          <div><dt>Lose it</dt><dd>${esc(effectWords(b.failure))}</dd></div>
        </dl>` : ''}
        ${b.plants ? `<p class="mission-plant">${esc(b.plants)}</p>` : ''}`
        : '<p class="dim">Someone has not told you about this yet.</p>'}
      </article>`;
    }).join('')}</div>
  </section>`;
}

/** THE CASE BOARD (G7): every clue the week can give, found or not. */
/** H5: where Aatami stands with each family, and what that rung does. */
function renderFamilies() {
  if (!data.families) return '';
  const ground = ids => ids.map(place).join(', ');
  return `<section class="paper-panel family-board" aria-label="The families">
    <h2 class="section-title">The families</h2>
    <div class="family-cards">${standings(state, data.families).map(s => `
      <article class="family-card" data-family="${esc(s.family.id)}" data-rung="${esc(s.rung.id)}">
        <header><h3>${esc(s.family.name)}</h3><span class="tag rung-${esc(s.rung.id)}">${esc(s.rung.label)} · ${s.value > 0 ? '+' : ''}${s.value}</span></header>
        <p>${esc(s.rung.effect)}</p>
        <p class="dim">Their ground: ${esc(ground(s.family.ground))}</p>
        ${s.warned ? `<p class="consequence-strip">${esc(s.family.warning)}</p>` : ''}
      </article>`).join('')}</div>
    <p class="dim">The police are not a family. They come where there is trouble.</p>
  </section>`;
}

function renderCaseBoard() {
  if (!story.case) return '';
  const board = caseBoard(state, story);
  const found = board.filter(c => c.isFound).length;
  const keys = keyCluesFound(state, story); const need = story.case.unlock?.key_clues ?? 0;
  const resolved = state.choices[story.case.id];
  const choice = resolved ? story.case.choices.find(c => c.id === resolved) : null;
  return `<section class="paper-panel case-board">
    <h2 class="section-title">${esc(story.thread.title)} · ${found} of ${board.length}</h2>
    <p class="dim">${esc(story.thread.premise)}</p>
    <ul class="clue-list">${board.map(c => `<li class="clue ${c.isFound ? 'found' : 'missing'}${c.key ? ' key' : ''}">
      <b>${c.isFound ? esc(c.title) : '?'}</b>${c.key ? ' <span class="clue-key">key</span>' : ''}<br>
      <span>${esc(c.isFound ? c.found : c.hint)}</span></li>`).join('')}</ul>
    <p class="consequence-strip">${resolved
      ? `Settled: ${esc(choice?.label ?? resolved)}.`
      : keys >= need ? `Enough to act. ${esc(story.case.title)} is waiting at ${esc(data.anchors.get(story.case.anchor_id)?.label)}.`
        : `${keys} of ${need} key clues.`}</p>
  </section>`;
}

/** THE CASE (G6): the Thursday Tram, answered once, at Piritori. */
function renderCase() {
  const c = story.case;
  if (!c) { state.mode = 'route'; return renderRoute(); }
  const resolved = state.choices[c.id];
  if (!resolved && caseBlocker(state, story)) { state.mode = 'route'; return renderRoute(); }
  const choice = resolved ? c.choices.find(ch => ch.id === resolved) : null;
  return `<div class="picture-screen case-layout">
    ${sceneCard(placePicture(c.anchor_id))}
    ${sign(place(c.anchor_id), { under: c.title })}
    ${sheet('encounter-copy', choice
      ? `<div class="outcome-card"><h3>${esc(choice.label)}</h3><div class="paper"><p>${esc(choice.detail)}</p></div>
          <div class="consequence-strip">${esc(effectWords(choice.effects))}</div>
          <button class="option primary" data-action="leave-case"><strong>Back to the street</strong></button></div>`
      : `<div class="paper"><p class="encounter-opening">${esc(c.opening)}</p></div>
        <div class="choice-list">${c.choices.map(ch => option({ action: 'case-choose', attrs: `data-choice="${esc(ch.id)}"`, cls: 'choice-card', title: esc(ch.label), sub: esc(ch.detail), more: `<small class="road-time">${esc(effectWords(ch.effects))}</small>` })).join('')}</div>
        <button class="option quiet" data-action="leave-case"><strong>Not yet</strong></button>`)}
  </div>`;
}

/** The story clock: advance the block, then settle anything the night owes
 *  (Kello's cut). A found-out cut becomes a road event waiting on the map. */
function advanceAndSettle() {
  state.lastFight = null;
  const ended = currentSchedule(state, data.content);
  advanceSchedule(state, data); hear(state, data);
  if (ended?.block !== 'night') return;
  const cut = settleCut(state, story);
  if (cut.paid) logToast(`Kello's cut: €${cut.paid}.`);
  if (cut.foundOut && forceRoad(state, roadEvents, story.case.cut.found_out_event, state.selectedAnchor)) state.mode = 'road';
  // H5: the families settle their books at night too.
  if (data.families) {
    // One road event a night: if Kello's cut took the slot, the family waits.
    const settled = settleStanding(state, data.families, { slotFree: !state.road?.pending });
    for (const w of settled.warnings) logToast(w);
    if (settled.raise && forceRoad(state, roadEvents, settled.raise, state.selectedAnchor)) state.mode = 'road';
  }
}

/** One thing for sale, on Toko's counter and under the seller's coat. */
function wares(id, action) {
  const equipment = data.equipment.get(id), price = buyOf(data, id);
  return option({ action, attrs: `data-equipment="${esc(id)}"`, cls: 'ware', mark: equipment?.asset_id ? `<img src="${assetUrl(data, equipment.asset_id)}" alt="">` : icon('bag'),
    title: esc(weaponName(id) || words(id)), sub: esc(weaponDoes(id) || holdWord(equipment)), right: money(price), off: state.cash < price });
}
const HOLDS = { 'blunt-one': 'One hand, blunt', 'bat-two': 'Two hands, blunt', 'blade-one': 'One hand, a blade', 'firearm-one': 'One hand, and everybody hears it', 'utility-one': 'Not a weapon' };
const holdWord = item => HOLDS[item?.hold] ?? words(item?.hold ?? item?.kind ?? '');
/** An id as words: crowbar, folding knife. */
const words = id => { const w = String(id ?? '').replaceAll('-', ' ').replaceAll('_', ' '); return w.slice(0, 1).toUpperCase() + w.slice(1); };

function renderShop() {
  if (!canShopHere(state)) {
    return '<p class="consequence-strip">Not here. Gear is bought from the street seller on Piritori.</p>';
  }
  const market = streetStock(state, data, usable).map(id => data.equipment.get(id));
  if (market.length === 0) {
    return '<p class="consequence-strip">Nothing on offer right now.</p>';
  }
  return `<div class="equipment-list">${market.map(equipment => wares(equipment.id, 'buy-equipment')).join('')}</div>`;
}

function renderEquipment(item, index) {
  const equipment = data.equipment.get(item.id);
  const artId = equipment?.asset_id;
  const canFence = canFenceHere(state);
  const takenOnly = Boolean(equipment) && !isPurchasable(data, item.id), holder = pieceHolders(state, data).get(index);
  const whose = holder ? ` · ${esc(firstName(state, data, holder.id))} ${holder.missing ? 'still has it' : 'holds it'}` : '';
  const about = { mark: artId ? `<img src="${assetUrl(data, artId)}" alt="">` : icon('bag'), title: esc(weaponName(item.id) || words(item.id)), sub: `${esc(conditionWord(item.cond))}${whose}${takenOnly ? ' · nobody sells these' : ''}` };
  return canFence && !holder?.missing ? option({ ...about, action: 'sell-loot', attrs: `data-equipment="${esc(item.id)}" data-index="${index}"`, cls: 'ware', right: `+${money(resaleAt(state, data, index))}` }) : `<div class="fact ware">${about.mark}<strong>${about.title}</strong><span>${about.sub}</span></div>`;
}

/**
 * Slot -> screen percentage. One unified board now (grid.js: a lane/depth
 * pair, not a per-side layout) — depth runs vertically, player's own back
 * row nearest the bottom of the stage and the opposition's back row
 * nearest the top, lane spread evenly across the width. Independent of
 * `worldFor()` in render3d.js (same slot vocabulary, a different, 3D
 * output space) — see that file's note on why the two do not share units.
 */
function cellPosition(cell) {
  const { lane, depth } = parseSlotKey(cell);
  const x = 8 + (lane / (LANES - 1)) * 84;
  const y = 88 - (depth / (totalRows() - 1)) * 76;
  return { x, y };
}

/** A depth's row label, along the stage's left edge — the unified board
 *  runs depth vertically now, so "front"/"back" is one label per depth
 *  rather than one per side-and-row. */
function rowLabel(text, depth) {
  const y = 88 - (depth / (totalRows() - 1)) * 76;
  return `<span class="row-label" style="left:4%;top:${y}%">${text}</span>`;
}

function renderFormationCells(battle) {
  const valid = battle.action === 'move' ? new Set(validMoveCells(battle)) : new Set();
  const occupied = new Set(battle.players.concat(battle.enemies).filter(unit => unit.alive).map(unit => unit.cell));
  const cover = battle.cover; // Map: slotKey -> { propId, effect, ... }
  const cells = [];
  for (let lane = 0; lane < LANES; lane += 1) {
    for (let depth = 0; depth < totalRows(); depth += 1) {
      const cell = slotKey(lane, depth);
      const pos = cellPosition(cell);
      const isValid = valid.has(cell) && !occupied.has(cell);
      const isCover = cover.has(cell);
      cells.push(`<button type="button" class="formation-cell ${isValid ? 'valid' : ''} ${isCover ? 'cover' : ''}"
        style="left:${pos.x}%;top:${pos.y}%" data-action="${isValid ? 'move-cell' : ''}" data-cell="${cell}"
        aria-label="${esc(describeSlot(lane, depth))}${isCover ? ', cover' : ''}" ${isValid ? '' : 'disabled'}></button>`);
    }
  }
  return cells.join('');
}

/** Attack-mode board read (COMBAT.md §9.13 / Godot purple-tile parity):
 *  which enemies the selected fighter can actually reach, and which of those
 *  would pull free sync fire. Built once per render so every token agrees. */
function attackPreview(battle) {
  const attacker = selectedUnit(battle);
  if (battle.action !== 'attack' || !attacker?.alive) {
    return { reachableIds: new Set(), syncTargetIds: new Set(), syncAllyIds: new Set() };
  }
  const reachable = attackTargets(battle, attacker);
  const syncTargetIds = new Set();
  const syncAllyIds = new Set();
  for (const target of reachable) {
    const allies = syncAlliesFor(battle, attacker, target);
    if (allies.length) {
      syncTargetIds.add(target.id);
      for (const ally of allies) syncAllyIds.add(ally.id);
    }
  }
  return {
    reachableIds: new Set(reachable.map(u => u.id)),
    syncTargetIds,
    syncAllyIds,
  };
}

function renderUnit(unit, battle, preview = null) {
  const pos = cellPosition(unit.cell);
  const selected = unit.id === battle.selectedId && unit.side === 'player';
  const prev = preview ?? attackPreview(battle);
  // Police (COMBAT.md §9.5) are a third side: on the board, never anybody's
  // enemy yet — see attackTargets() in battle.js — so they are never a
  // valid attack target regardless of the current action.
  const targetable = unit.side === 'enemy' && prev.reachableIds.has(unit.id);
  const syncChain = targetable && prev.syncTargetIds.has(unit.id);
  const syncSolo = targetable && !syncChain;
  const syncReady = unit.side === 'player' && prev.syncAllyIds.has(unit.id);
  const classes = [
    'unit-token',
    unit.side === 'enemy' ? 'enemy' : '',
    unit.side === 'police' ? 'police' : '',
    selected ? 'selected' : '',
    // Keep `.intent` for any reachable enemy (existing CSS); add sync tint.
    targetable ? 'intent' : '',
    syncChain ? 'sync-chain' : '',
    syncSolo ? 'sync-solo' : '',
    syncReady ? 'sync-ready' : '',
    unit.alive ? '' : 'down',
  ].filter(Boolean).join(' ');
  const disabled = unit.side === 'player'
    ? battle.acted.includes(unit.id) || battle.phase !== 'player'
    : !targetable;
  const syncHint = syncChain
    ? ', sync chain'
    : syncSolo
      ? ', solo shot'
      : syncReady
        ? ', would sync'
        : '';
  return `<button type="button" class="${classes}"
    style="left:${pos.x}%;top:${pos.y}%" data-action="${unit.side === 'player' ? 'select-unit' : 'target-unit'}" data-unit="${esc(unit.id)}"
    aria-label="${esc(unit.name)}, ${unit.role}, condition ${unit.hp}, guard ${unit.guard}${syncHint}" ${disabled ? 'disabled' : ''}>
    <span class="unit-body">
      <img class="legs" src="${assetUrl(data, unit.legs)}" alt="">
      <img class="torso" src="${assetUrl(data, unit.torso)}" alt="">
      ${unit.head ? `<img class="head" src="${assetUrl(data, unit.head)}" alt="">` : ''}
    </span>
    <span class="unit-label">${esc(unit.name.split(' ')[0])}<br><b>${unit.hp}♥ · ${unit.guard}◇ · ${unit.nerve}!</b></span>
  </button>`;
}

function renderSyncForecast(battle, preview) {
  if (battle.action !== 'attack' || !preview.reachableIds.size) return '';
  const attacker = selectedUnit(battle);
  const lines = [];
  const coverLines = [];
  for (const enemy of battle.enemies) {
    if (!preview.reachableIds.has(enemy.id)) continue;
    const allies = syncAlliesFor(battle, attacker, enemy);
    if (allies.length) {
      lines.push(`${enemy.name.split(' ')[0]} — sync with ${allies.map(a => a.name.split(' ')[0]).join(', ')}`);
    } else {
      lines.push(`${enemy.name.split(' ')[0]} — solo`);
    }
    const verdict = coverAttackLine(battle, attacker, enemy);
    if (verdict) {
      let key = 'cover_intercepts';
      if (verdict.startsWith('Blocked')) key = 'cover_blocks';
      else if (verdict.startsWith('This weapon')) key = 'cover_pierced';
      coverLines.push(`${enemy.name.split(' ')[0]} — ${tr(key)}`);
    }
  }
  const parts = [];
  if (lines.length) {
    parts.push(`<p class="sync-forecast section-label">SYNC READ<br>${lines.map(esc).join('<br>')}</p>`);
  }
  if (coverLines.length) {
    parts.push(`<p class="cover-forecast section-label">COVER READ<br>${coverLines.map(esc).join('<br>')}</p>`);
  }
  return parts.join('');
}

/**
 * COMBAT.md §9.5.2, ported from `formation_battle.gd`'s `_build_police_
 * choice()`: "the police are here and nobody has answered them... outranks
 * everything else on the console" — takes the whole action panel rather
 * than sitting under the ordinary attack/brace/reposition buttons, and
 * ENGAGE is not offered at all (Godot refuses it too — fighting the
 * police is a third combat side neither build has).
 */
function renderPoliceChoice(battle) {
  const down = injuredPlayers(battle).length;
  return `
    <div class="paper-panel police-choice">
      <h2 class="section-title">${tr('police_here')}</h2>
      <p>${down} ${down === 1 ? tr('police_one_down') : tr('police_many_down')}</p>
      <div class="node-actions">
        <button class="paper-button danger" data-action="police-posture" data-posture="${POLICE_POSTURE.BACK_OFF}">${tr('police_back_off')}</button>
        <button class="paper-button primary" data-action="police-posture" data-posture="${POLICE_POSTURE.HELP_FRIENDS}">${tr('police_help')}</button>
      </div>
    </div>`;
}

/** Owner 2026-09-06: stage3d dioramas parked. Battles that authored a
 *  mesh-3d as `scene_asset_id` (Hermanni training, Kattilahalli) have no
 *  usable <img> — map them to the nearest Era I 2D plate until real plates
 *  or better dioramas exist. */
const PARKED_ARENA_PLATE = {
  'stage3d-hermanni-skatepark-v01': 'scene-harju-pitch-v01',
  'stage3d-suvilahti-kattilahalli-v01': 'scene-kallio-service-yard-v01',
  'stage3d-kallio-backyard-v01': 'scene-kallio-backyard-v01',
};
function plateForBattleScene(id) {
  return PARKED_ARENA_PLATE[id] || id;
}

function renderBattle() {
  const battle = state.battle;
  if (!battle) {
    const last = state.battleHistory.at(-1);
    return `<section class="paper-panel empty-state">
      <p class="section-label">FORMATION BOARD</p>
      <h2 class="section-title">NO FIGHT NOW</h2>
      <p>${last ? `The last fight: ${esc(last.result)}. ` : ''}A fight starts from a choice: a mission, a door, a deal that goes bad, or something on the road.</p>
      <button class="paper-button" data-action="go-route">${tr('route')}</button>
    </section>`;
  }
  const unit = selectedUnit(battle);
  // v4.71: a place with no plate that holds the board fights on a bare stage.
  const scene = battle.sceneAssetId ? assetUrl(data, plateForBattleScene(battle.sceneAssetId)) : '';
  const negotiationReady = battle.round >= 2 || battle.enemies.filter(item => item.alive).reduce((sum, item) => sum + item.nerve, 0) <= 4;
  const preview = attackPreview(battle);
  const boardUnits = battle.players.concat(battle.enemies, battle.police ?? []);
  return `
    <div class="battle-layout">
      <section class="battle-stage${scene ? '' : ' bare-stage'}" aria-label="${esc(battle.format)} isometric formation battle${battle.place ? ` · ${esc(battle.place.name)}` : ''}"${battle.place ? ` data-place="${esc(battle.place.anchor)}"` : ''}>
        ${scene ? `<img class="scene-image" src="${scene}" alt="">` : ''}
        <img class="weather-layer front" src="${assetUrl(data, 'weather-rain-fine-v01')}" alt="">
        <div class="stage3d-mount" id="stage3dMount" aria-hidden="true"></div>
        <p class="battle-objective"><b>${tr('objective')} · ${esc(battle.format)}</b><br>${esc(battle.objective)}</p>
        ${battle.entryForecast ? `<div class="consequence-strip battle-entry-forecast" role="note">${esc(battle.entryForecast)}</div>` : ''}
        ${rowLabel('BACK', depthOf(ROWS - 1, true))}
        ${rowLabel('FRONT', depthOf(0, true))}
        ${rowLabel('FRONT', depthOf(0, false))}
        ${rowLabel('BACK', depthOf(ROWS - 1, false))}
        ${renderFormationCells(battle)}
        ${boardUnits.map(item => renderUnit(item, battle, preview)).join('')}
      </section>
      <section class="battle-console">
        <div class="paper-panel active-unit">
          <p class="section-label">ROUND ${battle.round} · ${esc(battle.phase.toUpperCase())}</p>
          <h3>${esc(unit?.name ?? 'NO ACTIVE UNIT')}</h3>
          <p>${esc(unit ? `${cap(unit.role)} · ${cap(unit.equipment)}` : 'Choose a standing crew member.')}</p>
          ${(() => {
            if (!unit) return '';
            const line = coverStandingLine(battle, unit);
            if (!line) return '';
            const prop = line.replace(/^behind the /i, '');
            const templ = tr('in_cover');
            const shown = templ.includes('%s') ? templ.replace('%s', prop) : line;
            return `<p class="cover-standing">${esc(shown)}</p>`;
          })()}
          ${unit ? `
            <div class="track-row"><span>CONDITION</span><span class="track danger">${Array.from({ length: unit.maxHp }, (_, i) => `<i class="${i < unit.hp ? 'on' : ''}"></i>`).join('')}</span></div>
            <div class="track-row"><span>GUARD</span><span class="track">${Array.from({ length: 3 }, (_, i) => `<i class="${i < unit.guard ? 'on' : ''}"></i>`).join('')}</span></div>
            <div class="track-row"><span>NERVE</span><span class="track">${Array.from({ length: 3 }, (_, i) => `<i class="${i < unit.nerve ? 'on' : ''}"></i>`).join('')}</span></div>` : ''}
          ${battle.status === 'active' ? `
            <p class="section-label stance-label">${tr('stance')}</p>
            <div class="stance-row">
              ${STANCES.map(s => `<button class="paper-button ${battle.stance === s ? 'cyan' : ''}" data-action="select-stance" data-stance="${s}">${tr(`stance_${s}`)}</button>`).join('')}
            </div>` : ''}
        </div>
        <div class="paper-panel battle-log" aria-live="polite">${battle.log.slice(0, 7).map(item => `<p>${esc(item)}</p>`).join('')}</div>
        ${battle.status === 'active' ? (policeAwaitingPosture(battle) ? renderPoliceChoice(battle) : `
          <div class="paper-panel battle-actions">
            ${renderSyncForecast(battle, preview)}
            <button class="paper-button ${battle.action === 'attack' ? 'cyan' : ''}" data-action="battle-action" data-battle-action="attack" ${unit ? '' : 'disabled'}>${tr('attack')}</button>
            <button class="paper-button ${battle.action === 'move' ? 'cyan' : ''}" data-action="battle-action" data-battle-action="move" ${unit ? '' : 'disabled'}>${tr('move')}</button>
            <button class="paper-button" data-action="brace" ${unit ? '' : 'disabled'}>${tr('brace')}</button>
            ${(unit?.itemIds ?? []).map(itemId => `<button class="paper-button" data-action="use-item" data-item="${esc(itemId)}">${tr('use_item')} · ${esc(cap(itemId))}</button>`).join('')}
            <button class="paper-button" data-action="auto">${tr('auto')}</button>
            <button class="paper-button" data-action="end-turn">${tr('end')}</button>
            <button class="paper-button" data-action="negotiate" ${negotiationReady ? '' : 'disabled'}>${tr('negotiate')}</button>
            <button class="paper-button danger wide" data-action="withdraw">${tr('withdraw')} · ${esc(battle.withdrawal.known_cost)}</button>
          </div>`) : `
          <div class="paper-panel battle-result">
            <h2>${esc(cap(battle.result))}</h2>
            <p>${battle.training ? 'Training is over. Nothing here costs you anything.' : 'The fight is over. Its wounds, heat and money are yours now.'}</p>
            <button class="paper-button primary" data-action="finish-battle">${battle.training || battle.road ? tr('back') : tr('continue')}</button>
          </div>`}
      </section>
    </div>`;
}

function renderNews() {
  const slot = currentSchedule(state, data.content);
  const bulletin = data.content.news[0];
  const hasAired = state.newsSeen.includes(bulletin.id) || slot?.news_before === bulletin.id || state.scheduleIndex >= 4;
  if (!hasAired) {
    return `<div class="picture-screen news-layout">${sheet('news-copy', `<p class="say">Nothing on yet. The news is read when there is something to read.</p>${option({ action: 'go-route', cls: 'primary', title: 'Switch it off' })}`)}</div>`;
  }
  const fresh = !state.newsSeen.includes(bulletin.id);
  return `
    <div class="picture-screen news-layout">
      <section class="tv-shell" aria-label="Television bulletin presented by fictional newscaster Arvo Linde">
        <div class="tv-screen">
          <div class="scene-speaker arvo-speaker" data-speaker="arvo" role="img" aria-label="Arvo Linde reads the news"></div>
          <div class="news-lower-third">Arvo Linde <span>The evening news</span></div>
        </div>
        <div class="tv-knobs" aria-hidden="true"><i></i><i></i></div>
      </section>
      ${sheet('news-copy', `
        <div class="paper"><b class="who">Arvo Linde</b><blockquote>“${esc(bulletin.arvo_copy)}”</blockquote></div>
        ${option({ action: fresh ? 'ack-news' : 'go-route', cls: 'primary', title: 'Switch it off' })}
        <details class="look-around"><summary>What is true in this</summary>
          <div class="source-card"><h3>On the record</h3><p>${esc(bulletin.documented)}</p></div>
          <div class="source-card"><h3>What Arvo makes of it</h3><p>${esc(bulletin.inference)}</p></div>
          <div class="source-card"><h3>Made up for this story</h3><p>${esc(bulletin.fiction)}</p></div>
          <ul class="source-links">${bulletin.sources.map((source, index) => `<li><a href="${esc(source)}" target="_blank" rel="noreferrer">Source ${index + 1}</a></li>`).join('')}</ul>
        </details>`)}
    </div>`;
}

/** The last night first, in the place where it ended, and then the last page of the book. */
let lastPage = false;
const endScreen = (scene, where, title, inner) => `<div class="picture-screen end-screen">${sceneCard(stagePicture(scene, where))}${sign(where, { under: title })}${sheet('end-sheet', inner)}</div>`;

/** H1/H8: chapter 1 ends on the chapter turn, not on Pasila. The four
 *  endings are the era's result; until chapter 4 exists this screen shows
 *  where the road points, and what crosses into chapter 2. */
function renderChapterClose() {
  if (lastPage) return renderLastPage();
  const def = data.content.chapters?.find(item => item.index === state.chapter), outcome = state.lastEndingOutcome || (state.chapterCleared ? '' : 'missed');
  const result = chapterResult({ ...state, chapterCleared: true, lastEndingOutcome: outcome }, data.content);
  const words = { clean: 'The shipment got away clean.', ...shipmentWords(), missed: 'The boat left without Aatami on it.' };
  // He was not there: then it ends where the ten days began.
  const [scene, where] = outcome === 'missed' ? ['piritori-night', place('piritori')] : ['quay', place('sornainen_harbour')];
  return endScreen(scene, where, `Day ${def?.days ?? 10}, night`, `
    ${result ? `<p class="verdict ${result.win ? 'won' : 'lost'}">${tierMarks(result.tier, chapterTiers(state, data.content).length - 1)}<b>${result.win ? `Chapter ${state.chapter} won` : `Chapter ${state.chapter} failed`}</b><span>${esc(result.label)}</span></p>` : ''}
    <div class="paper end-words"><p>${esc(words[outcome] ?? 'The ten days are over.')}</p></div>
    <p class="end-sum">${outcome === 'missed' && state.chapterThreshold ? `<b>${money(state.lastEndingCash ?? state.cash)}</b> in his pocket when it left. It asked ${money(state.chapterThreshold)}.` : `<b>${money(state.chapterEarned)}</b> made in ten days.${state.chapterThreshold ? ` The boat asked ${money(state.chapterThreshold)}.` : ''}`}</p>
    ${result?.win ? `<p class="end-sum opens">Opened: ${esc(chapterTiers(state, data.content).filter(t => t.tier && t.tier <= result.best).map(opensOf).join('. '))}.</p>` : ''}
    ${result?.win ? option({ action: 'last-page', cls: 'primary', title: 'The last page', sub: 'What you chose, and what comes with you' })
      : `${option({ action: 'replay-chapter', cls: 'primary', title: 'Play the ten days again', sub: 'Your people and gear come with you' })}${option({ action: 'last-page', title: 'The last page', sub: 'What you chose, and how it could have ended' })}`}`);
}

/** What he chose, day by day, in his own book. */
function tenDays() {
  const rows = data.content.schedule.flatMap((slot, i) => { const e = data.encounters.get(slot.encounter_id ?? state.doors?.taken?.[i]?.encounterId), c = e?.choices.find(item => item.id === state.choices[e.id]); return c ? [{ day: slot.day, title: encounterTitle(e), did: c.label.replace(/ — €.*$/, '') }] : []; });
  return rows.length ? `<section class="paper-panel"><h2 class="section-title">What you chose</h2><ol class="ten-days">${rows.map((row, i) => `<li><b>${rows[i - 1]?.day === row.day ? '' : `Day ${row.day}`}</b><span>${esc(row.title)}<i>${esc(row.did)}</i></span></li>`).join('')}</ol></section>` : '';
}

function renderLastPage() {
  const def = data.content.chapters?.find(item => item.index === state.chapter), forecast = forecastEnding(state, data), result = chapterResult(state, data.content), won = Boolean(result?.win);
  return bookOnly(`Chapter ${state.chapter}: ${esc(def?.label ?? '')}`, 'chapter-close', `
    ${tenDays()}
    <section class="paper-panel">${tierList()}</section>
    ${won ? renderChapterTurn() : renderReplay()}
    ${forecast && won ? `<section class="paper-panel pasila-forecast"><h2 class="section-title">Where this road points</h2><h3>${esc(forecast.label)}</h3><p>${esc(forecast.summary)}</p></section>` : ''}
    ${option({ action: 'replay-chapter', cls: 'primary', title: 'Play the ten days again', sub: won ? result.best < 3 ? 'For a better ending. Your people and gear come with you' : 'Your people and gear come with you' : 'Your people and gear come with you' })}
    ${option({ action: 'reset-campaign', cls: 'quiet', title: 'Start over with nothing' })}`);
}
/** One page of the exercise book by itself. */
const bookOnly = (title, cls, inner) => `<div class="book-screen">${sheet(`book ${cls}`, inner, `aria-label="${title}"`).replace('<div class="sheet-in">', `<header class="book-head"><div class="book-tabs"><b class="book-title">${title}</b></div></header><div class="sheet-in">`)}</div>`;

function renderCampaignEnd() {
  const ending = data.content.endings.find(item => item.id === state.endingId);
  if (!ending) return renderChapterClose();
  return endScreen('quay', 'Kallio, 2003', ending.label, `
    <div class="paper end-words"><p>${esc(ending.summary)}</p></div>
    <div class="ledger-summary">
      <div><span class="dim">Exit fund</span><b>${money(state.exitFund)}</b></div>
      <div><span class="dim">Debt</span><b>${money(state.debt)}</b></div>
      <div><span class="dim">With you</span><b>${state.recruited.length}</b></div>
    </div>
    <p class="consequence-strip">Pasila is a possibility, not a victory. The map of routes is part of what the family inherits.</p>
    ${option({ action: 'reset-campaign', cls: 'primary', title: 'Start a new ten days' })}`);
}

function openEncounter() {
  const slot = currentSchedule(state, data.content);
  // The story encounter happens where it happens: from anywhere else, no
  // choice and no quote (M1). Guarded here, not only by hiding a button.
  if (slot && !presentAtLead()) {
    logToast(`${data.anchors.get(slot.anchor_id)?.label ?? 'The lead'} is the lead — travel there first.`);
    render(); return;
  }
  markSeen(state, slot?.anchor_id);
  if (slot?.news_before && !state.newsSeen.includes(slot.news_before)) {
    state.newsReturnMode = 'encounter';
    state.mode = 'news';
  } else {
    state.mode = 'encounter';
  }
  observation = '';
  persist();
  render();
}

/** v4.71: a door's fight is fought at the door; a road fight where it happened. */
const doorStage = encounter => doorFightStage(encounter, encounter?.door ? templateOf(doors, encounter.door, data.content) : null);
const roadStage = event => roadFightStage(state.road?.last, event, state.scheduleIndex, places);

function startBattle(id, stage = null, { counted = false } = {}) {
  const authored = data.battles.get(id);
  // Answer 24: Aatami fights the first fights, then steps back for good.
  const beat = authored.training ? '' : stepBackIfReady(state, data.content);
  const crew = authored.training ? deployedCrew(state, data) : fighters(state, data);
  const definition = stage ? stageFight(authored, stage, places, crew.map(member => member.name)) : authored;
  try {
    // The board has the same things in the same hands (v4.116, arms.js).
    const held = whoCarries(state, data);
    const armed = authored.training ? crew : crew.map(member => (usable(held.get(member.id)?.weapon) ? { ...member, initial_equipment: [held.get(member.id).weapon, ...(member.initial_equipment ?? []).filter(id => !usable(id))] } : member));
    state.battle = createBattleState(definition, armed, state, data);
    if (definition.place) state.battle.place = definition.place;
    state.mode = 'battle';
    if (beat) { state.battle.log.unshift(beat); logToast(beat); }
    if (!state.battle.training && !counted) recordFight(state, data.content);
  } catch (error) {
    logToast(error.message);
    return false;
  }
  return true;
}

/**
 * v4.74 (design/C19_CAMPAIGN_FIGHTS.md step 1): a door that becomes a fight is
 * fought in Night Shift (C.19), not on the formation board. It is written into
 * the save as an OUTING and the city waits for it: same fighters, same place,
 * same people as the board would have had, and the fight counts toward the
 * day's two when it starts, as every fight does.
 */
function startOuting(encounter, battleId, opening = '', turned = null) {
  const authored = data.battles.get(battleId);
  const beat = stepBackIfReady(state, data.content);
  const crew = fighters(state, data);
  if (crew.length < authored.player_deployed) { logToast(`${battleId} requires ${authored.player_deployed} who can fight`); return false; }
  const staged = stageFight(authored, doorStage(encounter), places, crew.map(member => member.name));
  const ids = crew.slice(0, authored.player_deployed).map(member => member.id);
  const goal = templateOf(doors, encounter.door, data.content)?.fight?.goal;
  if (!moveOuting(state, 'open', { outing: doorOuting(state, encounter, staged, ids, { opening: [beat, opening].filter(Boolean).join(' '), nonce: Date.now().toString(36), when: formatBlock(state, data.content), week: weekOf(state, data), goal, turned }) }).ok) return false;
  recordFight(state, data.content);
  return true;
}

/** §6.4 step 2: a road event that becomes a fight goes to Night Shift the
 *  same way a door does, staged where it happened. */
function startRoadOuting(event, battleId) {
  const authored = data.battles.get(battleId);
  const beat = stepBackIfReady(state, data.content);
  const crew = fighters(state, data);
  if (crew.length < authored.player_deployed) { logToast(`${battleId} requires ${authored.player_deployed} who can fight`); return false; }
  const staged = stageFight(authored, roadStage(event), places, crew.map(member => member.name));
  const ids = crew.slice(0, authored.player_deployed).map(member => member.id);
  if (!moveOuting(state, 'open', { outing: roadOuting(state, event, staged, ids, { opening: beat, nonce: Date.now().toString(36), when: formatBlock(state, data.content), week: weekOf(state, data) }) }).ok) return false;
  recordFight(state, data.content);
  return true;
}

/** §6.4 step 5: a mission battle goes to Night Shift too. Its people are the
 *  battle's own, authored, and it is fought at the battle's own place. */
function startMissionOuting(encounter, battleId) {
  const authored = data.battles.get(battleId);
  const place = placeAt(places, authored?.location_anchor_id);
  if (!authored || !place || !encounter.mission_id) return false;
  const beat = stepBackIfReady(state, data.content);
  const crew = fighters(state, data);
  if (crew.length < authored.player_deployed) { logToast(`${battleId} requires ${authored.player_deployed} who can fight`); return false; }
  const staged = { ...authored, place: { anchor: authored.location_anchor_id, name: place.name, way_out: place.way_out, kit: place.kit, by: null, side: 'them' } };
  const ids = crew.slice(0, authored.player_deployed).map(member => member.id);
  if (!moveOuting(state, 'open', { outing: missionOuting(state, encounter, encounter.mission_id, staged, ids, { opening: beat, nonce: Date.now().toString(36), when: formatBlock(state, data.content), week: weekOf(state, data) }) }).ok) return false;
  recordFight(state, data.content);
  return true;
}

/** The fight came back from Night Shift: pay the door's stakes once, turn the
 *  block (a door fight does, v4.71), and say how it went. The crew's wounds and
 *  the missing were already written by Night Shift's receipt. */
function settleReturnedOuting() {
  const outing = settledOuting(state);
  if (!outing) return false;
  const flag = settledFlag(outing);
  moveOuting(state, 'pay');
  if (state.flags.includes(flag)) return false;
  state.flags.push(flag);
  const result = outing.result === 'win' ? 'win' : 'lose';
  const roadFight = outing.kind === 'road' ? roadEvents.events.find(e => e.id === outing.road)?.fight : null;
  const stakes = outing.kind === 'mission' ? missionStakes(data.missions.get(outing.mission), outing.result)
    : outing.kind === 'road' ? (roadFight ? (outing.result === 'win' ? roadFight.win : roadFight.lose) : []) : doorFightEffects(doors, outing.door, outing.result);
  if (outing.kind === 'mission') settleMission(state, outing.mission, outing.result);
  applyEffects(state, stakes, data, outing.kind === 'mission' ? `battle:${outing.battle}:${outing.result}` : outing.kind === 'road' ? `road:${outing.road}:${result}` : `door:${outing.door}:${result}`);
  // G2 (v4.93): a won fight takes the fallen's weapons, the board's rule. They
  // go in the stash, the fence on Piritori buys them, and that is the money the
  // chapter's goal counts.
  const before = whoCarries(state, data);
  outing.took = takeLoot(state, data, outingSpoils(outing, id => data.equipment.get(id)?.kind));
  outing.whose = whoHasIt(before, state, data, outing.took);
  // A road fight has no mission behind it and does not turn the block.
  if (outing.kind === 'road') { if (state.road) state.road.last = null; } else advanceAndSettle();
  // UX_SPEC §4: what changed is a strip in the place you come back to.
  state.lastFight = { id: outing.id, place: outing.place, won: outing.result === 'win', lines: outingLines(outing), stakes: stakes.length ? effectWords(stakes.filter(fx => !fx.startsWith('crew-outcome:'))) : '' };
  return true;
}

/** The strip at the top of the map after a fight: how it ended, who it cost,
 *  and the job's stakes. It stays until the next block turns. */
function renderFightStrip() {
  const f = state.lastFight;
  if (!f) return '';
  return `<section class="fight-strip" data-fight="${esc(f.id)}" data-won="${f.won}">
    <p class="section-label">After the fight${f.place ? ` · ${esc(f.place)}` : ''}</p>
    ${f.lines.map((line, i) => (i ? `<p>${esc(line)}</p>` : `<h2>${esc(line)}</h2>`)).join('')}
    ${f.stakes ? `<p class="consequence-strip">${esc(f.stakes[0].toUpperCase() + f.stakes.slice(1))}.</p>` : ''}
    ${growers().map(id => option({ action: 'grow', attrs: `data-crew="${esc(id)}"`, cls: 'main', title: `${esc(firstName(state, data, id))} can learn something`, sub: 'Choose what' })).join('')}
  </section>`;
}

/** The board fallback, for a device that cannot open Night Shift's 3D. The
 *  fight was already counted when the outing opened. */
function fightOutingOnBoard() {
  const outing = openOuting(state);
  const road = outing?.kind === 'road' ? roadEvents.events.find(e => e.id === outing.road) : null;
  const encounter = outing && !road && data.encounters.get(outing.encounter);
  if (!road && !encounter) return false;
  moveOuting(state, 'board');
  // The board refused to start: undo the move, the outing is as it was.
  if (!startBattle(outing.battle, road ? roadStage(road) : doorStage(encounter), { counted: true })) { state.outing = outing; return false; }
  // A mission battle keeps its mission: the board pays it as it always has.
  if (outing.kind === 'mission') return true;
  state.battle.missionId = null;
  if (road) state.battle.road = road.id; else state.battle.door = outing.door;
  return true;
}

function recordBattleConsequences() {
  const battle = state.battle;
  if (!battle || battle.status !== 'resolved') return;
  // A training battle (content's own `training: true` field, "no cost —
  // this is a test area") is not allowed to cost anything real: no mission
  // effects (already guaranteed — `resultEffects()` returns [] when
  // `missionId` is null), no permanent crew condition loss, and no
  // campaign-clock advance. Without this a "test area" would quietly
  // punish the very thing it exists to let you do safely.
  if (!battle.training) {
    // COMBAT.md §8: gear is carried by a person, so it comes off the
    // fallen. `_settle_loot()`'s order — the player's own downed crew's
    // weapons are always attempted lost, win or not; only a real win
    // loots the losing side's dead. `takeLoot` returns [] if nothing
    // qualified, so the toast is silent on an empty haul.
    loseKitOf(state, droppedKit(battle, data, 'player'));
    if (battle.result === 'win') {
      const spoils = takeLoot(state, data, droppedKit(battle, data, 'enemy'));
      if (spoils.length) logToast(`Took: ${spoils.map(cap).join(', ')}.`);
    }
    settleMission(state, battle.missionId, battle.result);
    applyEffects(state, resultEffects(battle, data), data, `battle:${battle.id}:${battle.result}`);
    if (battle.door) applyEffects(state, doorFightEffects(doors, battle.door, battle.result), data, `door:${battle.door}:${battle.result}`);
    // A road fight with stakes of its own (a family's retaliation, H5).
    const roadFight = battle.road ? roadEvents.events.find(e => e.id === battle.road)?.fight : null;
    if (roadFight) applyEffects(state, battle.result === 'win' ? roadFight.win : roadFight.lose, data, `road:${battle.road}:${battle.result}`);
    // COMBAT.md §9.5.3: the police's default posture is subdue, and its
    // bite is on the fallen — a downed crew member the police take is not
    // merely hurt, they are gone. `taken` can also name a STANDING crew
    // member who went back for a fallen ally and paid for it (§9.5.2's
    // rescue trade) — arrested without ever being wounded in the fight.
    // Who is hurt, critically in the courtyard receipts' fight (Aatami is
    // hurt, never left critical: the story is about who he sends), and who
    // is taken: crew status's own rule (state.js `battleCrew`, M3).
    battleCrew(state, data, { injured: injuredPlayers(battle), taken: takenByPolice(battle), maim: battle.id === 'battle-courtyard-3v3' });
    // A fight is where a career is spent (COMBAT.md §7.2) — after the
    // police have taken whoever they took, so an already-gone crew member
    // does not also come out of it one fight older for nothing.
    const retired = ageCrew(state, data, battle.players.map(p => p.id));
    for (const id of retired) logToast(`${crewRecord(state, data, id)?.name ?? id} retires after this one.`);
  }
  state.battleHistory.push({ id: battle.id, result: battle.result, round: battle.round, ...(battle.place ? { at: battle.place.anchor } : {}) });
  state.battle = null;
  state.battleOpeningNerve = 0;
  // A road fight has no mission behind it and does not turn the block.
  if (!battle.training && !battle.road) advanceAndSettle();
  state.mode = 'route';
}

/** Back to the map, looking at nothing but where he is. */
function toMap({ keep = false } = {}) { inPlace = false; trading = false; journeyDraft = null; inspectAnchor(state.selectedAnchor); if (!keep) { leaveVisit(state); state.mode = 'route'; } }
/** A place, large, with the way to it already worked out. */
function lookAt(id) {
  if (!data.anchors.has(id)) return; inspectAnchor(id);
  if (id !== state.selectedAnchor && canTravelTo(data.anchors.get(id))) journeyDraft = { owner: state, preview: previewJourney(state, data, id) };
}

/** Two pins can be nearer to each other than a finger is wide: the one whose
 *  middle is nearest is the one that was meant. */
function nearestPin(event, target) {
  if (!event.detail || !target.closest('.map-node')) return target;
  const far = pin => { const r = pin.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - event.clientX, r.top + r.height / 2 - event.clientY); };
  return [...document.querySelectorAll('.map-anchor-hit')].reduce((best, pin) => (far(pin) < far(best) ? pin : best), target);
}

function handleRootClick(event) {
  // A tap while he is on his way is the end of the way; if something was waiting there, that is all it is.
  if (travelling()) { const waiting = onTheWay; finishTrip(); if (waiting) return; }
  const target = event.target.closest('[data-action]');
  if (!target && talk && (talk.last || ['lines', 'answer'].includes(talk.phase)) && event.target.closest('.encounter-layout')) { talkOn(); return; }
  if (!target || target.disabled) return;
  const action = target.dataset.action;
  if (action === 'talk-on' || action === 'talk-skip') { talkOn(action === 'talk-skip'); return; }
  playlog?.add('act', { action, screen: state.mode, block: state.scheduleIndex });
  if (action === 'open-visit') {
    if (openVisit(state, data, target.dataset.visit)) { observation = ''; persist(); render(); }
  } else if (action === 'leave-visit') {
    leaveVisit(state); persist(); render();
  } else if (action === 'select-anchor') {
    const id = nearestPin(event, target).dataset.anchor;
    if (!data.anchors.has(id)) return;
    // Looking only: no presence, no price, no save (M1). A journey (M2) is the
    // one deliberate move. Where he stands is a place to step into; anywhere
    // else shows itself large, with the way there already worked out.
    if (id === state.selectedAnchor && !routePlanning) { inspectAnchor(id); inPlace = true; render(); return; }
    inspectAnchor(id);
    if (!routePlanning && canTravelTo(data.anchors.get(id))) journeyDraft = { owner: state, preview: previewJourney(state, data, id) };
    if (routePlanning) {
      const anchor = data.anchors.get(id);
      if (['locked', 'teaser'].includes(anchor?.sliceState)) {
        logToast(`${anchor.label} is visible but sealed in this slice.`);
      } else if (routeDraft.length >= 2) routeDraft = [id];
      else if (!routeDraft.includes(id)) routeDraft.push(id);
    }
    render();
  } else if (action === 'map-wide') {
    const all = toggleWide(); target.setAttribute('aria-pressed', all); target.setAttribute('aria-label', all ? 'Closer' : 'All of Kallio'); target.innerHTML = icon(all ? 'near' : 'all');
  } else if (action === 'open-place') {
    if (['encounter', 'visit'].includes(state.mode)) { leaveVisit(state); state.mode = 'route'; persist(); }
    inspectAnchor(state.selectedAnchor); inPlace = true; render();
  } else if (action === 'to-map') {
    toMap(); persist(); render();
  } else if (action === 'look-door') {
    openDoor = openDoor === target.dataset.door ? null : target.dataset.door; render();
    // What it says and the button that takes it are never left under the edge.
    $('modeRoot').querySelector('.door-card.open')?.scrollIntoView({ block: 'nearest' });
  } else if (action === 'open-book') {
    lettingGo = null; openBook(target.dataset.page);
  } else if (action === 'book-page') {
    bookPage = target.dataset.page; render();
  } else if (action === 'grow') {
    openBook('people'); document.querySelector(`[data-grow="${CSS.escape(target.dataset.crew)}"]`)?.scrollIntoView({ block: 'center' });
  } else if (action === 'cancel-journey') {
    journeyDraft = null; inspectAnchor(state.selectedAnchor); render();
  } else if (action === 'go-lead') {
    toMap(); lookAt(storyLeadId()); persist(); render();
  } else if (action === 'show-lead') {
    toMap(); lookAt(storyLeadId()); render();
  } else if (action === 'next-step') {
    // The pinned bar only ROUTES to the ordinary actions; it never has rules
    // of its own. A stale step (the state moved under it) does nothing.
    const slot = currentSchedule(state, data.content);
    const next = nextStep(slot);
    if (!next || next.step !== target.dataset.step) { render(); return; }
    if (next.step === 'enter') openEncounter();
    else if (next.step === 'doors') { toMap(); render(); }
    else if (next.step === 'end') { advanceAndSettle(); toMap(); persist(); render(); }
    else if (next.step === 'plan' || next.step === 'go') {
      toMap(); lookAt(next.to ?? slot.anchor_id); render();
    } else if (next.step === 'commit') {
      commitPlannedJourney();
    }
  } else if (action === 'open-encounter') openEncounter();
  else if (action === 'start-training') {
    if (!startBattle('battle-hermanni-training')) { render(); return; }
    persist(); render();
  } else if (action === 'plan-route') {
    toMap(); routePlanning = !routePlanning;
    routeDraft = routePlanning ? [state.selectedAnchor] : [];
    persist(); render();
  } else if (action === 'cancel-route') {
    routePlanning = false; routeDraft = []; render();
  } else if (action === 'commit-route') {
    const path = shortestPath(data.map, routeDraft[0], routeDraft[1]);
    const result = commitRoute(state, path);
    if (result.ok) { routePlanning = false; routeDraft = []; lookAt(inspectedAnchorId()); persist(); }
    logToast(result.message); render();
  } else if (action === 'send-route') {
    const result = sendPack(state, data, target.dataset.good); logToast(result.message); persist(); render();
  } else if (action === 'inspect') {
    if (state.mode === 'encounter' && !presentAtLead()) { render(); return; }
    const encounter = (state.mode === 'visit' ? activeVisit(state, data) : currentEncounter(state, data));
    const item = encounter.inspectables[Number(target.dataset.index)];
    observation = inspectionCopy(item);
    render();
  } else if (action === 'choose') {
    if (state.mode === 'encounter' && !presentAtLead() && state.battle?.status !== 'active') {
      logToast('Not from here — the choice is at the story lead.'); render(); return;
    }
    const encounter = (state.mode === 'visit' ? activeVisit(state, data) : currentEncounter(state, data));
    const choice = encounter.choices.find(item => item.id === target.dataset.choice);
    if (state.mode === 'encounter' && choice?.effects?.includes('chapter-ending:attempt') && !state.shipmentPlan) {
      const plan = defaultShipmentPlan(state, data);
      shipmentDraft = { owner: state, choice: choice.id, crew: new Set(plan.crew), route: plan.route };
      render(); return;
    }
    const outingBefore = state.outing?.id ?? null;
    const result = state.mode === 'visit' ? chooseVisit(state, data, target.dataset.choice) : chooseEncounter(state, encounter, choice, data);
    if (!result.ok) logToast(result.reason);
    else if (result.startBattle && encounter.door) {
      // A door fight has no mission behind it: its stakes are the door's own,
      // and it is fought in Night Shift (v4.74).
      startOuting(encounter, result.startBattle, openingLine(choice));
    } else if (result.startBattle) {
      // §6.4 step 5: a mission battle is fought in Night Shift, like a door's.
      if (!startMissionOuting(encounter, result.startBattle)) startBattle(result.startBattle, doorStage(encounter));
    } else if (encounter.door) {
      // Answer 25: a bad deal can turn into a fight.
      const bad = escalation(state, data, doors, encounter.door, choice.id);
      if (bad?.battle && startOuting(encounter, bad.battle, 'The deal goes bad. It is a fight now.', encounter.kind)) {
        state.lastOutcome = [...(state.lastOutcome ?? []), 'The deal goes bad. It is a fight now.'];
      } else if (bad?.effects) {
        applyEffects(state, bad.effects, data, `door:${encounter.door}:alone`);
        state.lastOutcome = ['The deal goes bad, and there were too few of you to stand there.', ...(state.lastOutcome ?? [])];
      }
    }
    // v4.75: a choice that became a fight goes straight to it.
    if (openOuting(state) && openOuting(state).id !== outingBefore) { persist(); if (!partTalk(encounter, choice)) toFight(); return; }
    persist(); render();
  } else if (action === 'take-door') {
    const result = takeDoor(state, data, doors, target.dataset.door);
    if (!result.ok) { logToast(result.reason); render(); return; }
    openDoor = null; lookAt(result.offer.anchor); inPlace = result.offer.anchor === state.selectedAnchor;
    if (currentJourney()?.ok) { commitPlannedJourney(); return; }   // he said yes to it: he is on his way
    persist(); render();
  } else if (action === 'road-choose') {
    const result = resolveRoad(state, data, roadEvents, target.dataset.choice);
    if (!result.ok) { logToast(result.reason); render(); return; }
    if (result.event.trigger === 'trade') { inPlace = true; if (result.choice.id === 'go') talkedAbout(state, state.selectedAnchor); }
    // §6.4 step 2: a road fight goes straight to Night Shift, like a door's.
    if (result.startBattle && startRoadOuting(result.event, result.startBattle)) { persist(); toFight(); return; }
    persist(); render();
  } else if (action === 'road-continue') {
    state.mode = 'route'; state.lastOutcome = null;
    if (state.road) state.road.last = null;
    inPlace = true;   // whatever stopped him on the way, he is there now
    persist(); render();
  } else if (action === 'advance') {
    advanceAndSettle(); toMap({ keep: true }); persist(); render();
  } else if (action === 'show-battle') {
    state.mode = 'battle'; persist(); render();
  } else if (action === 'outing-board') {
    if (!fightOutingOnBoard()) { render(); return; }
    persist(); render();
  } else if (action === 'open-trade' || action === 'close-trade') {
    trading = action === 'open-trade'; lastTrade = ''; render();
  } else if (action === 'show-prices') {
    const { good } = target.dataset; state.market.show = shownGood() === good && state.mode === 'route' ? null : good; persist(); render();
  } else if (action === 'buy-pack' || action === 'sell-pack') {
    const result = (action === 'buy-pack' ? buyPack : sellPack)(state, data, target.dataset.good);
    if (result.ok) markSeen(state, state.selectedAnchor);
    lastTrade = result.message; soured(result); persist(); render();
  } else if (['ask-around', 'take-find', 'sell-bulk', 'throw-away'].includes(action)) {
    const result = action === 'throw-away' ? throwAway(state, target.dataset.good) : { 'ask-around': askAround, 'take-find': takeFind, 'sell-bulk': sellBulk }[action](state, data);
    if (trading) lastTrade = result.message; else if (action !== 'ask-around' || !result.ok) logToast(result.message);
    soured(result); persist(); render();
  } else if (action === 'show-tip') {
    const tip = heardNow(state)[Number(target.dataset.tip)]; if (!tip) return;
    state.market.show = tip.good; persist(); if (tip.place !== state.selectedAnchor) lookAt(tip.place); render();
  } else if (action === 'show-deal') {
    state.market.show = target.dataset.good || state.market.show; persist(); lookAt(target.dataset.anchor); render();
  } else if (action === 'show-news') {
    const e = newsNow(state, data).find(item => item.id === target.dataset.news); if (!e) return;
    state.market.show = e.good; persist(); if (e.place && e.place !== state.selectedAnchor) lookAt(e.place); render();
  } else if (action === 'buy-carry') {
    logToast(buyCarry(state, data).message); persist(); render();
  } else if (action === 'give-weapon') {
    giveTo(state, data, target.dataset.who, target.dataset.weapon); persist(); render();
    $(`hand-${target.dataset.who}-${target.dataset.weapon}`)?.focus({ preventScroll: true });
  } else if (action === 'sell-loot') {
    const paid = sellLoot(state, data, target.dataset.equipment, Number(target.dataset.index));
    logToast(paid > 0 ? `Fenced for ${money(paid)}.` : 'Nothing there to fence.');
    persist(); render();
  } else if (action === 'open-shop') {
    if (!canShopHere(state)) { render(); return; }
    state.mode = 'shop'; persist(); render();
  } else if (action === 'watch-arrival') {
    playArrival(createState(data.content)).then(() => document.querySelector('[data-action="watch-arrival"]')?.focus({ preventScroll: true }));
    return;
  } else if (action === 'leave-shop') {
    state.mode = 'route'; persist(); render();
  } else if (action === 'open-case') {
    if (caseBlocker(state, story)) { render(); return; }
    state.mode = 'case'; persist(); render();
  } else if (action === 'case-choose') {
    const result = resolveCase(state, data, story, target.dataset.choice);
    if (!result.ok) logToast(result.reason);
    persist(); render();
  } else if (action === 'leave-case') {
    state.mode = 'route'; persist(); render();
  } else if (action === 'open-ramen') {
    if (state.selectedAnchor !== TOKO_ANCHOR) { render(); return; }
    state.mode = 'ramen'; persist(); render();
  } else if (action === 'buy-toko-weapon') {
    const result = buyFromToko(state, data, target.dataset.equipment);
    logToast(result.ok ? `Bought from Toko for ${money(result.paid)}.` : ({ cash: 'Not enough cash.', 'not-here': 'Toko is on Vaasankatu.' }[result.reason] ?? 'He does not sell that.'));
    if (result.ok) stage?.live?.nod('toko');
    persist(); render();
  } else if (action === 'buy-bowl') {
    const result = buyBowl(state, data);
    if (!result.ok) logToast({ 'already-this-block': 'One bowl a block. He has other customers.', cash: `A bowl is ${money(BOWL_EUR)}.`, 'not-here': 'Toko is on Vaasankatu.' }[result.reason] ?? result.reason);
    else logToast(result.anchorId ? `Toko on ${data.anchors.get(result.anchorId)?.label}: a buyer, in the paper book.` : 'Toko has nothing new tonight. The broth is good.');
    persist(); render();
  } else if (action === 'buy-equipment') {
    const result = buyEquipment(state, data, target.dataset.equipment);
    logToast(result.ok ? `Bought for ${money(result.paid)}.` : 'Cannot buy — wrong place, taken-only, or short on cash.');
    persist(); render();
  } else if (action === 'ship-crew' && shipmentDraft?.owner === state) {
    const id = target.dataset.crew;
    if (shipmentDraft.crew.has(id)) shipmentDraft.crew.delete(id); else shipmentDraft.crew.add(id);
    replan(`ship-${id}`);
  } else if (action === 'ship-route' && shipmentDraft?.owner === state) {
    shipmentDraft.route = target.dataset.route; replan(`way-${target.dataset.route}`);
  } else if (action === 'ship-cancel') {
    shipmentDraft = null; render();
  } else if (action === 'ship-run' && shipmentDraft?.owner === state) {
    // The plan rides on the save for the one choice that reads it; the
    // ordinary choose path then pays the stake and resolves the night.
    state.shipmentPlan = { crew: [...shipmentDraft.crew], route: shipmentDraft.route };
    const choiceId = shipmentDraft.choice; shipmentDraft = null;
    const button = document.createElement('button'); button.dataset.action = 'choose'; button.dataset.choice = choiceId;
    handleRootClick({ target: { closest: () => button } });
  } else if (action === 'attempt-chapter-ending') {
    const reason = attemptChapterEnding(state, data);
    if (reason) logToast({ 'not-available': 'Not ready yet.', 'cannot-afford': 'Not enough cash for the stake.', 'wrong-place': 'Wrong place for this.' }[reason] ?? reason);
    persist(); render();
  } else if (action === 'hire-from-pool') {
    const ok = hireFromPool(state, data, target.dataset.candidate);
    logToast(ok ? 'Hired on.' : 'Cannot hire — not enough cash, or already on the roster.');
    persist(); render();
  } else if (action === 'let-go' || action === 'let-go-no') {
    lettingGo = target.dataset.crew ?? null; render();
  } else if (action === 'let-go-yes') {
    const first = firstName(state, data, target.dataset.crew);
    lettingGo = null; if (letCrewGo(state, data, target.dataset.crew)) logToast(`${first} is gone. Nights cost ${money(nightWages(state, data.content))} now.`);
    persist(); render();
  } else if (action === 'spend-perk') {
    const ok = spendPerk(state, data, target.dataset.crew, target.dataset.perk);
    logToast(ok ? `${firstName(state, data, target.dataset.crew)}: ${tr(`perk.${target.dataset.perk}`)}. ${PERK_DOES[target.dataset.perk]}` : 'Cannot spend that point.');
    persist(); render();
  } else if (action === 'learn-skill') {
    const crewId = target.dataset.crew;
    const skillId = target.dataset.skill;
    if (learnSkill(state, data, crewId, skillId)) {
      spendPerkPointOnSkill(state, crewId);
      logToast(`${firstName(state, data, crewId)} has learned ${skillLabel(skillId)}.`);
    } else {
      logToast('Cannot learn that.');
    }
    persist(); render();
  } else if (action === 'train-crew') {
    const ok = train(state, data, target.dataset.crew);
    logToast(ok ? 'A veteran has trained them.' : 'Cannot train — no veteran, already trained, or named.');
    persist(); render();
  } else if (action === 'select-unit') {
    selectUnit(state.battle, target.dataset.unit); persist(); render();
  } else if (action === 'battle-action') {
    selectAction(state.battle, target.dataset.battleAction); persist(); render();
  } else if (action === 'target-unit') {
    const result = playerAttack(state.battle, target.dataset.unit);
    if (!result.ok) logToast(result.message); persist(); render();
  } else if (action === 'move-cell') {
    const result = moveUnit(state.battle, target.dataset.cell);
    if (!result.ok) logToast(result.message); persist(); render();
  } else if (action === 'brace') {
    selectAction(state.battle, 'brace'); const result = brace(state.battle);
    if (!result.ok) logToast(result.message); persist(); render();
  } else if (action === 'use-item') {
    selectAction(state.battle, 'item'); const result = useItem(state.battle, target.dataset.item);
    if (!result.ok) logToast(result.message); persist(); render();
  } else if (action === 'end-turn') {
    endPlayerPhase(state.battle); persist(); render();
  } else if (action === 'auto') {
    autoCommand(state.battle); persist(); render();
  } else if (action === 'select-stance') {
    selectStance(state.battle, target.dataset.stance); persist(); render();
  } else if (action === 'withdraw') {
    withdrawBattle(state.battle); persist(); render();
  } else if (action === 'police-posture') {
    choosePolicePosture(state.battle, target.dataset.posture); persist(); render();
  } else if (action === 'negotiate') {
    if (!negotiateBattle(state.battle)) logToast('The opposing formation is not ready to talk.');
    persist(); render();
  } else if (action === 'finish-battle') {
    recordBattleConsequences(); persist(); render();
  } else if (action === 'ack-news') {
    const bulletin = data.content.news[0];
    if (!state.newsSeen.includes(bulletin.id)) state.newsSeen.push(bulletin.id);
    applyEffects(state, bulletin.effects, data, bulletin.id);
    state.mode = state.newsReturnMode ?? 'route';
    state.newsReturnMode = null;
    persist(); render();
  } else if (action === 'go-route') {
    state.mode = 'route'; persist(); render();
  } else if (action === 'last-page') { lastPage = true; render();
  } else if (action === 'replay-chapter') { replayTenDays();
  } else if (action === 'reset-campaign') resetCampaign();
}

function inspectionCopy(item) {
  const specific = {
    "seller's wet cuff": 'The cuff is fresh with rain; the pocket stays dry and weighted.',
    'night tram through the window': 'Tram 8 crosses the wet glass. Toko waits until its sound covers his next sentence.',
    'dog changing direction': 'The dog changes first. Its owner follows the leash and notices the repeated crossing.',
    'fixed conversion notice': '5.94573 markka to one euro. Nostalgia changes no digit.',
    'open withdrawal path': 'The route behind the lime trees remains open before anyone commits.',
    'porttikongi withdrawal lane': 'The passage is a retreat lane as long as nobody chooses to seal it.',
  };
  return specific[item?.toLowerCase()] ?? `${item}.`;
}

/** Every campaign rolls its own dice (state.js `throwDice`). A gate opens the
 *  page with `?skip` and gets the same ones every time. */
function castDice() {
  const fixed = new URLSearchParams(location.search).has('skip');
  throwDice(state, fixed ? 0 : 1 + Math.floor(Math.random() * 0xfffffffe));
}

/** A new campaign, and the one you had goes on the shelf. False if you would
 *  rather not: the shelf holds one, so a third would push one off it. */
function newCampaign() {
  try {
    const { keeps, loses } = wouldLose(localStorage), day = save => dayOf(save, data.content.schedule);
    if (loses && !confirm(`Start over? One earlier campaign can be kept, and that is ${day(keeps)}. ${day(loses)} will be gone.`)) return false;
    makeRoom(localStorage);
  } catch { /* private mode: there is nothing to keep */ }
  state = keepBest(state, createState(data.content));
  castDice();
  return true;
}

/** The chapter again, with the people and the gear (chapter.js). A campaign that
 *  was won goes on the shelf first; a failed one has nothing to go back to. */
function replayTenDays() {
  const before = state;
  if (chapterResult(state, data.content)?.win) { if (!newCampaign()) return; } else { state = createState(data.content); castDice(); }
  state = replayChapter(before, data.content, state);
  state.weekBefore = weekOf(before, data)?.id ?? null;   // another kind of week this time
  freshPage();
}

function resetCampaign() {
  if (!wouldLose(localStorage).loses && !confirm('Start over? This campaign is kept, and the title screen can bring it back.')) return;
  if (newCampaign()) freshPage();
}
/** Day 1, with nothing left open from before. */
function freshPage() {
  lastPage = false; routePlanning = false;
  routeDraft = [];
  observation = '';
  resetInspection();
  persist();
  render();
}

async function boot() {
  try {
    bootChrome(); // the same torn-carton material as godot/ui/chrome.gd — before first render, or the flat CSS fallback flashes
    data = await loadGameData();
    roadEvents = await loadRoadEvents().catch(() => roadEvents);
    story = await loadStory().catch(() => story);
    doors = await loadDoors().catch(() => doors);
    doorPictures = await loadDoorPictures().catch(() => doorPictures); placeFilms = await loadPlaceFilms().catch(() => placeFilms);
    places = await loadPlaces().catch(() => places);
    data.families = await loadFamilies().catch(() => null);
    data.marketNews = await loadMarketNews().catch(() => null);
    data.street = await loadStreet().catch(() => null);
    talks = await loadTalks().catch(() => talks);
    faces = await loadFaces().then(({ index, url }) => createFaces({ index, url, reducedMotion, murmur })).catch(() => null);
    const hasSave = Boolean(localStorage.getItem(SAVE_KEY));
    state = loadState(data.content);
    { const back = giveBack(state, data); if (back) logToast(`${back} point${back === 1 ? '' : 's'} came back: what was learned has changed. Look at People.`); }
    settleRoad(state, roadEvents); // a waiting road event the content no longer has (v4.102)
    registerTaken(state, data, doors); // a taken door is the block's encounter; put it back
    attachGrowth(state.battle, state, data); // a saved fight comes back without its live campaign link
    if (settleReturnedOuting()) persist(); // a fight that came back from Night Shift (v4.74)
    // Back or Forward can restore this page from the browser's memory, holding
    // the campaign as it was when the page was left, while Night Shift has
    // written its result since. Read the save again rather than write the old
    // copy over it (design/STATE_MACHINES.md, M1).
    addEventListener('pageshow', event => {
      if (!event.persisted) return;
      document.body.classList.remove('cutting'); // the page was left in the middle of the cut to the fight
      // The play log too: Night Shift has written the fight into it (v4.104).
      playlog?.reload();
      state = loadState(data.content);
      settleRoad(state, roadEvents);
      registerTaken(state, data, doors);
      attachGrowth(state.battle, state, data);
      if (settleReturnedOuting()) persist();
      render();
    });
    // Behind the title: the square he is about to step out on.
    mountTitle($('splashPicture'), name => new URL(`../../../art/v3/story/${name}?v=1`, import.meta.url).href);
    // What you were in the middle of comes first, and says where you are.
    const day = save => dayOf(save, data.content.schedule), shelved = onShelf(localStorage), mid = hasSave && started(state);
    $('resumeButton').hidden = !hasSave;
    if (mid) {
      $('resumeButton').textContent = `Go on: ${day(state)}`; $('beginButton').textContent = 'Start over';
      $('beginButton').before($('resumeButton')); $('resumeButton').classList.add('primary'); $('beginButton').classList.remove('primary');
    }
    $('restoreButton').hidden = !shelved;
    if (shelved) $('restoreButton').textContent = `Bring back ${day(shelved)}`;
    $('restoreButton').addEventListener('click', () => { try { bringBack(localStorage); } catch { /* private mode: nothing was kept */ } location.replace(location.pathname); });
    $('beginButton').addEventListener('click', () => {
      wakeSound();
      if (!newCampaign()) return;
      resetInspection();
      persist();
      $('splash').hidden = true;
      render();
      // The arrival (owner, answer 8): a new run opens on the tram pulling in.
      // A deep link or a gate asks for `?skip`, the house convention.
      if (new URLSearchParams(location.search).has('skip')) $('modeRoot').focus();
      else playArrival().then(() => $('modeRoot').focus());
    });
    $('resumeButton').addEventListener('click', () => {
      wakeSound();
      if (state.dice == null) { castDice(); persist(); }
      resetInspection();
      $('splash').hidden = true;
      render();
      $('modeRoot').focus();
    });
    $('goalButton').addEventListener('click', () => openBook('jobs'));
    $('modeNav').addEventListener('click', event => {
      const button = event.target.closest('[data-mode-target]');
      if (!button) return;
      finishTrip();
      playlog?.add('act', { action: `nav:${button.dataset.modeTarget}`, screen: state.mode, block: state.scheduleIndex });
      const moved = enterScreen(state, button.dataset.modeTarget);
      if (!moved.ok) { logToast(moved.reason); render(); return; }
      if (state.mode === 'route') toMap();
      observation = '';
      persist(); render();
    });
    $('modeRoot').addEventListener('click', handleTap);
    $('modeRoot').addEventListener('keydown', event => {
      const target = event.target.closest('.map-anchor-hit');
      if (target && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
    // ── the pause menu, and the jumps THINGS TO TEST depends on ──────────
    //
    // Every jump puts the app into a state a player would have to earn. They
    // are deliberately written here rather than inside the menu: the menu
    // should not know how this game changes mode, or it becomes the thing that
    // breaks when the game does.
    function jumpTo(target) {
      if (!target) return;
      resetInspection();
      if (target.crew) fieldCrew(target.crew);
      if (target.stock) state.stock.piri = Math.max(state.stock.piri ?? 0, target.stock);
      if (target.kind === 'encounter') {
        // Walk the schedule to the block this encounter belongs to, so the
        // screen arrives with the state around it rather than out of context —
        // a conversation with the wrong day on the clock is not the screen.
        // A jump is a fixture: it arrives AT the encounter, as a player would
        // have by travelling (M2 no longer moves Aatami with the schedule).
        standAtScene(state, data, target.id);
        state.mode = 'encounter';
        observation = '';
      } else if (target.kind === 'battle') {
        // A jump must not depend on how far the campaign has been played.
        // startBattle throws if fewer than player_deployed are recruited, and
        // on a fresh campaign that is everyone — the jump found this itself
        // the first time it was driven rather than read from the code.
        const def = data.battles.get(target.id);
        const need = def?.player_deployed ?? 2;
        for (const crew of data.content.crew) {
          if (state.recruited.length >= need) break;
          if (!state.recruited.includes(crew.id)) state.recruited.push(crew.id);
        }
        if (!startBattle(target.id)) return;
      } else if (target.kind === 'door') {
        // A door, taken, with Aatami standing at it (the playtest, ROADMAP G0). `block` names the door block; a late
        // door needs a night. The door is offered and taken through doors.js, exactly as the board does it.
        const t = templateOf(doors, target.id, data.content);
        const index = target.block ?? data.content.schedule.findIndex(slot => slot.door && (!t?.late || slot.block === 'night'));
        if (!t || !data.content.schedule[index]?.door) { logToast(`cannot stage door '${target.id}'`); return; }
        const anchor = target.anchor ?? t.anchors[0];
        state.scheduleIndex = index;
        state.doors ??= { offers: {}, taken: {} };
        state.doors.offers = { ...(state.doors.offers ?? {}), [index]: [{ template: t.id, anchor }] };
        state.doors.taken = { ...(state.doors.taken ?? {}) };
        delete state.doors.taken[index];
        const taken = takeDoor(state, data, doors, t.id);
        if (!taken.ok) { logToast(`door '${t.id}': ${taken.reason}`); return; }
        state.selectedAnchor = anchor;
        state.mode = 'encounter';
        observation = '';
      } else if (target.kind === 'news') {
        state.newsSeen = state.newsSeen.filter(id => id !== target.id);
        state.newsReturnMode = 'route';
        state.mode = 'news';
      } else if (target.kind === 'ending') {
        state.scheduleIndex = data.content.schedule.length;
        state.mode = 'route';
      } else if (target.kind === 'ledger') {
        state.mode = 'ledger';
      } else if (target.kind === 'day') {
        const index = data.content.schedule.findIndex(slot => slot.day === target.day);
        if (index >= 0) state.scheduleIndex = index;
        if (data.content.schedule[index]?.anchor_id) state.selectedAnchor = data.content.schedule[index].anchor_id;
        state.mode = 'route';
      }
      persist();
      render();
      $('modeRoot').focus();
    }

    // You are STANDING at the opening anchor, and at whatever each scheduled
    // block puts you in front of. Without seeding those the board opens
    // completely blank, which reads as broken rather than as unearned.
    // M2: knowledge is an OBSERVATION. A fresh campaign starts standing at
    // Piritori, so that one place is known; everything else is learned by
    // being there (an encounter, a journey, a trade). This used to stamp every
    // past lead on every boot — back to the block it was scheduled in, which
    // aged a place you had revisited and quoted leads Aatami never reached.
    // Old saves keep every observation they stored (restoreState spreads raw).
    if (state.seen?.[state.selectedAnchor] == null) markSeen(state, state.selectedAnchor);

    playlog = createPlaylog();
    playlog.add('session', { version: APP_VERSION });
    playlogEnded = state.chapterCleared;
    addEventListener('error', event => playlog.add('error', { message: String(event.message ?? event.error ?? 'error').slice(0, 200) }));
    addEventListener('unhandledrejection', event => playlog.add('error', { message: String(event.reason?.message ?? event.reason ?? 'rejection').slice(0, 200) }));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { playlog.add('hidden'); return; }
      playlog.reload(); // another page (a fight) may have written meanwhile
      playlog.add('visible');
    });
    const playtest = {
      text: () => playReport(summarise(playlog.entries()), { version: APP_VERSION }),
      async send() {
        try {
          const feedback = await import('../../../hub/feedback.js');
          const how = await feedback.send({ game: 'piritori', kind: 'playtest', rating: null, text: playtest.text(), ts: Date.now() });
          return { sent: 'Sent to the arcade.', 'sent-blind': 'Sent to the arcade.', queued: 'No connection: it goes the next time the arcade is open.', off: 'Kept on this device; the arcade has no inbox set. Use COPY.' }[how] ?? 'Kept on this device. Use COPY.';
        } catch { return 'Sending needs the arcade. Use COPY instead.'; }
      },
      async copy(pre) {
        try { await navigator.clipboard.writeText(playtest.text()); return 'Copied. Paste it anywhere.'; }
        catch {
          if (pre) { const range = document.createRange(); range.selectNodeContents(pre); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); }
          return 'Selected: copy it with your device\'s copy.';
        }
      },
      clear: () => playlog.clear(),
    };
    const pause = createPauseMenu({
      root: $('pause'),
      version: APP_VERSION,
      jump: jumpTo,
      sound: { get: soundOn, set: setSound },
      rumble: { get: rumbleOn, set: setRumble },
      // The UI diet: language and starting over live here, not on every screen's header.
      language: { get: () => state.locale, toggle: () => { state.locale = state.locale === 'en' ? 'fi' : 'en'; persist(); render(); } },
      reset: resetCampaign,
      playtest,
    });
    $('pauseButton').addEventListener('click', () => pause.toggle());
    storyPad({ pause, moveMap, travelling, arrive: finishTrip, busy: () => Boolean(passage()) || Boolean(document.querySelector('.passage, .passing')) });
    // Esc pauses from anywhere. The menu handles Esc itself once it is open,
    // where it backs out one level instead of closing.
    window.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || pause.isOpen) return;
      if ($('splash').hidden === false) return;
      event.preventDefault();
      pause.open();
    });

    render();
    // Back from Night Shift (v4.74): the campaign is already running, so the
    // title is not in the way.
    const back = new URLSearchParams(location.search).get('outing');
    if (hasSave && back === 'board' && fightOutingOnBoard()) { persist(); render(); }
    if (hasSave && ['back', 'board'].includes(back)) {
      $('splash').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => window.piritoriCut?.end()));
      $('modeRoot').focus();
    }

    // ?battle=<id> — the same debug entry Godot has had since Phase 0
    // (godot/autoload/debug_entry.gd), ported per DESIGN_AUTHORITY.md's
    // parity addendum: anything Godot already has flows Godot -> web. The
    // console hook below (__ptv3.debug.startBattle) already existed, but a
    // phone has no console, and CLAUDE.md rule 6 is explicit that reaching a
    // battle must never require one. Written for exactly the test that
    // needs it first: opening render3d on the owner's PowerVR Pixel 10,
    // where Godot's own 3D is a known driver black-screen (upstream
    // godotengine/godot#121005) and the open question is whether three.js
    // takes a different-enough driver path to survive.
    const wantBattle = new URLSearchParams(location.search).get('battle');
    if (wantBattle) {
      if (!data.battles.get(wantBattle)) {
        logToast(`unknown battle id '${wantBattle}'`);
      } else {
        // A fresh state has NOBODY recruited or deployed (deployedCrew()
        // returns [] on day one), so a bare startBattle() throws its
        // "requires N deployed crew" and silently stays on the route map —
        // exactly what happened on this handler's first test run. Field the
        // slice's crew slots the same way v3-playthrough.cjs does. Not
        // persisted: a debug jump must not overwrite a real save
        // (debug_entry.gd makes the same choice).
        state = createState(data.content);
        const need = data.battles.get(wantBattle).player_deployed;
        const slots = data.content.crew.map(c => c.id).slice(0, need);
        state.recruited = slots;
        state.deployed = slots;
        for (const id of slots) state.crewStatus[id].status = 'available';
        $('splash').hidden = true;
        // `&at=<anchor>&by=<side>` stages it the way a door fight is (v4.71).
        const at = new URLSearchParams(location.search).get('at');
        if (startBattle(wantBattle, at ? { anchor: at, by: new URLSearchParams(location.search).get('by'), key: 'debug' } : null)) render();
      }
    }

    // ?encounter=<id> — a fresh, unsaved campaign stood at that encounter's story lead, its scene open (CLAUDE.md
    // rule 6, the phone debug rule). Saving is off for the whole session: a debug jump must not overwrite a real save.
    const wantEncounter = new URLSearchParams(location.search).get('encounter');
    if (wantEncounter) {
      if (homeOf(data.content, wantEncounter) < 0) logToast(`unknown encounter '${wantEncounter}'`);
      else {
        debugSession = true;
        state = createState(data.content);
        standAtScene(state, data, wantEncounter);
        state.mode = 'encounter';
        $('splash').hidden = true;
        render();
      }
    }
    // ?play=<id> — the playtest links (ROADMAP.md G0): a THINGS TO TEST item opened from a cold start, as a fresh
    // campaign. It saves (Night Shift needs it), so the campaign you had is set aside first (shelf.js).
    const wantPlay = new URLSearchParams(location.search).get('play');
    if (wantPlay) {
      const item = TESTS.find(test => test.id === wantPlay && test.jump);
      if (!item) logToast(`unknown playtest '${wantPlay}'`);
      else {
        let keptYours = false; try { keptYours = setAside(localStorage); } catch { /* private mode */ }
        state = createState(data.content);
        $('splash').hidden = true;
        jumpTo(item.jump);
        if (keptYours) logToast('Your campaign is kept. Restore it from the title screen.');
      }
    }
    // ?cutin=<who> — a waist-up cut-in preview over whatever is on screen (jaska and aatami at the Scene Club, arvo on the news)
    const wantCutin = new URLSearchParams(location.search).get('cutin');
    if (wantCutin) openCutin(wantCutin);

    window.__ptv3 = {
      get data() { return data; },
      get state() { return state; },
      get road() { return roadEvents; },
      get map() { return cityBoard(); },
      get passage() { return passage(); },
      get story_scene() { return scene(); },
      get story() { return story; },
      get sound() { return soundState(); },
      get playlog() { return playlog; },
      debug: {
        setState(next) { state = next; registerTaken(state, data, doors); attachGrowth(state.battle, state, data); persist(); render(); },
        startBattle(id, stage) { startBattle(id, stage ?? null); persist(); render(); },
        setBattleLights,
        openEncounter,
        render,
        jumpTo,
        pause,
      },
    };
  } catch (error) {
    console.error(error);
    $('splash').hidden = true;
    $('modeRoot').innerHTML = `<section class="paper-panel empty-state"><p class="section-label">LOAD FAILURE</p><h2 class="section-title">THE FILES DID NOT ARRIVE</h2><p>${esc(error.message)}</p></section>`;
  }
}

boot();


