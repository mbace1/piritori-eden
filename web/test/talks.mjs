// What is said in the meetings (content/talks-v1.json, js/v3/talk.js) and the faces that say it (art/v3/talk/).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { beatsOf, onPicture } from '../js/v3/talk.js?v=6';
import { MOODS, MOVES, SHOTS, marked } from '../js/v3/moods.js';

const root = new URL('../../', import.meta.url), read = p => JSON.parse(readFileSync(new URL(p, root)));
const content = read('content/era1-slice-v1.json'), talks = read('content/talks-v1.json'), index = read('art/v3/talk/talk.json');
const meetings = new Map([...content.encounters, ...content.optional_visits].map(e => [e.id, e]));
// These have no answer to say: the chapter ends on them, there and then.
const SILENT = new Set(['enc-shipment-night/run-shipment', 'enc-shipment-night/let-it-go']);

const people = Object.entries(talks.people), used = new Set(['aatami']);
for (const [id, p] of people) {
  assert(p.name, `${id} has a name`);
  if (p.face) assert(index.faces[p.face], `${id}: the face ${p.face} is baked`);
}
for (const [face, f] of Object.entries(index.faces)) for (const piece of ['body', 'head', 'lid0', 'lid1', 'mouth1', 'mouth2', 'mouth3']) {
  if (face === 'toko' && piece.startsWith('lid')) continue;   // a felt mask does not blink
  const file = new URL(`art/v3/talk/${face}/${piece}.webp`, root);
  assert(existsSync(file) && statSync(file).size > 100, `${face}/${piece}.webp`); assert.equal(f.pieces[piece].length, 4, `${face}: where ${piece} goes`);
}
let lines = 0;
// How a line is played: only moods, moves and shots that exist, for somebody who is there to be looked at.
const MOVED = new Set(), played = (at, b, last = '') => {
  for (const [k, from] of [[last ? `${last}Mood` : 'mood', MOODS], ['hears', MOODS], [last ? `${last}Does` : 'does', MOVES]]) if (b[k] !== undefined) { assert(b[k] in from, `${at}: ${k} "${b[k]}"`); MOVED.add(b[k]); }
  const shot = b[last ? `${last}Shot` : 'shot']; if (shot) assert(SHOTS.includes(shot), `${at}: a shot called ${shot}`);
  if (b.on) assert(talks.people[b.on]?.face, `${at}: ${b.on} has a face to look at`);
};
for (const face of Object.keys(index.faces)) { const { rig, pieces } = read(`art/v3/stages/people/${face}/figure.json`); assert(rig?.E > 20 && rig.brows.length === 4 && rig.eyes.length === 4 && rig.mouth.length === 3, `${face}: nobody has marked the brows and the mouth (web/tools/stage/rig.py)`); assert(rig.mouth[1] > rig.eyes[1] && rig.eyes[1] > rig.brows[1] && rig.brows[1] > pieces.head[1], `${face}: brows, eyes, mouth, from the top`); }
assert.deepEqual(marked('A *b c* d.'), { plain: 'A b c d.', loud: [[2, 5]] });
const say = (at, step, who) => {
  const written = step.say ?? step.tell ?? step.reply, text = written && marked(written).plain; lines += 1; assert((written.match(/\*/g) ?? []).length % 2 === 0, `${at}: a heavy word that never ends`);
  assert(text && text.length <= 150, `${at}: a line is one breath, not ${text?.length} letters`);
  assert(!/[—–]|€|\{|_/.test(text), `${at}: people do not speak in signs: "${text}"`);
  if (who) { assert(talks.people[who], `${at}: nobody is called ${who}`); used.add(who); }
};
// A job is a meeting too: the same rules, and it is said wherever the job turns up.
const jobs = read('content/doors-v1.json'), jobOf = new Map(jobs.templates.map(t => [t.id, t]));
for (const t of jobs.templates) {
  assert(talks.jobs[t.id], `${t.id} is still a card`);
  for (const c of t.choices) if (c.escalates) assert(c.after && !/time in|times in|unless|If /.test(c.after), `${t.id}/${c.id}: once it went well, it says what happened, not what might have`);
}
for (const [id, talk] of [...Object.entries(talks.talks), ...Object.entries(talks.jobs)]) {
  const meeting = meetings.get(id) ?? jobOf.get(id); assert(meeting, `${id} is a meeting`);
  assert(talk.beats.length >= 2 && talk.beats.length <= 8, `${id}: ${talk.beats.length} steps before he can answer`);
  assert(talk.beats[0].tell && !talk.beats[0].needs, `${id} opens on the place, whatever came before`);
  for (const b of talk.beats) { say(`${id}`, b, b.who); played(id, b); }
  for (const c of meeting.choices) {
    if (SILENT.has(`${id}/${c.id}`)) continue;
    const a = talk.answers[c.id]; assert(a, `${id}/${c.id}: nobody answers`); assert(a.reply || a.tell, `${id}/${c.id}: he speaks and nothing comes back`);
    played(`${id}/${c.id}`, a); played(`${id}/${c.id}`, a, 'reply');
    if (a.say) say(`${id}/${c.id}`, { say: a.say }); if (a.reply) say(`${id}/${c.id}`, { say: a.reply }, a.who); if (a.tell) say(`${id}/${c.id}`, { tell: a.tell });
  }
  for (const said of Object.keys(talk.answers)) assert(meeting.choices.some(c => c.id === said), `${id}: ${said} is no longer a choice`);
}
// Every meeting of the chapter is a talk.
for (const slot of content.schedule) if (slot.encounter_id) assert(talks.talks[slot.encounter_id], `${slot.encounter_id} is still a card`);
for (const [id] of people) assert(used.has(id), `${id} is on the list and never says anything`);
const kello = talks.talks['enc-kello-reckoning'];
assert.deepEqual([true, false].map(sold => beatsOf(kello, need => need.startsWith('no-flag') !== sold).at(-1).who ?? 'nobody'), ['nobody', 'kello'], 'he is on the bench only if nobody sold him');
assert.equal(onPicture(talks, kello, { tell: '…' }), 'kello', 'while the place is told, the one being met is the one looked at');
assert.equal(onPicture(talks, { beats: beatsOf(kello, need => !need.startsWith('no-flag')) }, { tell: '…' }), null, 'and if he was sold, his bench is empty');
for (const [id, talk] of Object.entries(talks.talks)) {   // every meeting is a live place:
  assert(talk.stage, `${id} has a place`);   // a live place has its pictures, and a mark on the ground for everybody who talks there
  const dir = new URL(`../../art/v3/stages/${talk.stage}/`, import.meta.url), spec = JSON.parse(readFileSync(new URL('stage.json', dir), 'utf8')), who = [...new Set(['aatami', ...talk.beats.map(b => b.who).filter(Boolean)])].map(p => talks.people[p].face).filter(Boolean);
  for (const [name, view] of Object.entries(spec.views)) for (const piece of ['', '-soft', '-data', ...(view.near ? ['-near'] : []), ...(view.rows ? ['-off'] : [])]) assert(existsSync(new URL(`${name}${piece}.webp`, dir)), `${talk.stage}: ${name}${piece}`);
  if (talk.beats.some(b => b.close)) assert(spec.opens && spec.views[spec.opens.tall] && spec.views[spec.opens.wide], `${id}: the thing it begins with has its pictures`);
  if (talk.beats.some(b => b.who && !talks.people[b.who].face)) assert(Object.values(spec.views).some(v => v.others), `${id}: strangers without a face are in the picture`);
  for (const face of talk.beside ?? []) assert(existsSync(new URL(`../people/${face}/figure.json`, dir)) && !who.includes(face) && spec.views[spec.wide].marks[face] && spec.views[spec.tall[who.find(f => f !== 'aatami')]].marks[face], `${id}: ${face} stands beside them`);
  for (const b of talk.beats) if (b.by) assert(b.does && talk.beside?.includes(b.by), `${id}: ${b.by} is there to do it`);
  for (const face of who) { assert(existsSync(new URL(`../people/${face}/figure.json`, dir)), `${face} has a body`); assert(spec.views[spec.wide].marks[face] && spec.views[spec.tall[face]].marks[face], `${id}: ${face} has somewhere to stand`); }
}
// Before a fight and when they take the way out: one of the people on the ground, and Aatami (crew-run/face-talk.js).
{
  const { wordsFor, whoTalks, CALLED } = await import('../crew-run/face-talk.js?v=5'), doors = read('content/doors-v1.json'), roads = read('content/road-events-v1.json');
  const has = w => index.faces[w];
  for (const [id, f] of Object.entries(talks.fights)) {
    assert(id === 'any' || JSON.stringify([doors, roads]).includes(`"${id}"`) || meetings.has(id), `${id} is a fight somebody can get into`);
    assert(f.lines.length >= 2 && f.lines.length <= 3, `${id}: a word before a fight, not a speech`); assert(f.yes.length === 2, `${id}: he offers and they answer`); assert.equal(f.yes[0].who, 'aatami');
    for (const b of [...f.lines, ...f.yes]) { assert(['them', 'aatami'].includes(b.who), `${id}: ${b.who}`); say(`fights/${id}`, b); played(`fights/${id}`, b); assert((b.say ?? b.tell).length <= 80, `${id}: short`); }
    if (f.want) assert(has(f.want) && f.called, `${id}: ${f.want} is drawn, and called something`);
  }
  for (const face of Object.keys(CALLED)) assert(has(face), `${face} has a face`);
  assert.equal(wordsFor(talks, { door: 'pickup-yard-van' }), talks.fights['pickup-yard-van']); assert.equal(wordsFor(talks, { road: 'nowhere' }), talks.fights.any); assert.equal(wordsFor(talks, null), null);
  const rivals = [{ id: 'a', role: 'runner' }, { id: 'b', role: 'muscle', tough: true }, { id: 'c', role: 'watcher' }], all = () => true, one = whoTalks({ rivals, has: all });
  assert.equal(one.id, 'b', 'the tough one talks'); assert(CALLED[whoTalks({ rivals, has }).face], 'or whoever has been drawn'); assert.notEqual(whoTalks({ rivals: rivals.map(r => ({ ...r, alive: r.id !== 'b' })), has: all }).id, 'b', 'unless he is on the ground');
  assert.equal(whoTalks({ rivals, has: () => false }), null, 'and nobody without a drawing');
}
assert(MOVED.size > 15, 'and most of what a face can do is done by somebody');
console.log(`talks: ${Object.keys(talks.talks).length} meetings, ${Object.keys(talks.jobs).length} jobs, ${lines} lines, ${Object.keys(index.faces).length} faces`);
