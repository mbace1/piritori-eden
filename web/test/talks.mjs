// What is said in the meetings (content/talks-v1.json, js/v3/talk.js) and the faces that say it (art/v3/talk/).
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { beatsOf, onPicture } from '../js/v3/talk.js?v=1';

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
const say = (at, step, who) => {
  const text = step.say ?? step.tell ?? step.reply; lines += 1;
  assert(text && text.length <= 150, `${at}: a line is one breath, not ${text?.length} letters`);
  assert(!/[—–]|€|\{|_/.test(text), `${at}: people do not speak in signs: "${text}"`);
  if (who) { assert(talks.people[who], `${at}: nobody is called ${who}`); used.add(who); }
};
for (const [id, talk] of Object.entries(talks.talks)) {
  const meeting = meetings.get(id); assert(meeting, `${id} is a meeting`);
  assert(talk.beats.length >= 2 && talk.beats.length <= 8, `${id}: ${talk.beats.length} steps before he can answer`);
  assert(talk.beats[0].tell && !talk.beats[0].needs, `${id} opens on the place, whatever came before`);
  for (const b of talk.beats) say(`${id}`, b, b.who);
  for (const c of meeting.choices) {
    if (SILENT.has(`${id}/${c.id}`)) continue;
    const a = talk.answers[c.id]; assert(a, `${id}/${c.id}: nobody answers`); assert(a.reply || a.tell, `${id}/${c.id}: he speaks and nothing comes back`);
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
for (const [id, talk] of Object.entries(talks.talks)) if (talk.stage) {   // a live place has its pictures, and a mark on the ground for everybody who talks there
  const dir = new URL(`../../art/v3/stages/${talk.stage}/`, import.meta.url), spec = JSON.parse(readFileSync(new URL('stage.json', dir), 'utf8')), who = [...new Set(['aatami', ...talk.beats.map(b => b.who).filter(Boolean)])].map(p => talks.people[p].face);
  for (const [name, view] of Object.entries(spec.views)) for (const piece of ['', '-soft', '-data', ...(view.near ? ['-near'] : [])]) assert(existsSync(new URL(`${name}${piece}.webp`, dir)), `${talk.stage}: ${name}${piece}`);
  for (const face of who) { assert(existsSync(new URL(`../people/${face}/figure.json`, dir)), `${face} has a body`); assert(spec.views[spec.wide].marks[face] && spec.views[spec.tall[face]].marks[face], `${id}: ${face} has somewhere to stand`); }
}
console.log(`talks: ${Object.keys(talks.talks).length} meetings, ${lines} lines, ${Object.keys(index.faces).length} faces`);
