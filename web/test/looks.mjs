// The person in the book is the person in the fight, and the name can be theirs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LOOKS, STREET, crewLooks, slotLook, womansName } from '../../people/looks.mjs';
import { nameFrom, GIVEN } from '../../people/roster.mjs?v=1';
import { hiringPool } from '../../people/hiring.mjs?v=1';
import { BODIES, castFight } from '../fight-module/people.js';
const root = new URL('../../', import.meta.url);

for (const look of Object.keys(LOOKS)) {
  assert.ok(Object.hasOwn(BODIES, look), `${look} is a body`);
  for (const s of ['', '-hurt']) assert.ok(existsSync(new URL(`art/v3/characters/busts/${look}${s}.webp`, root)), `${look}${s} has a picture in the book`);
}
const fits = (name, look) => womansName(name) === (LOOKS[look].who === 'woman') && LOOKS[look].from.some(o => GIVEN[o].includes(name.split(' ')[0]));
const content = JSON.parse(readFileSync(new URL('content/era1-slice-v1.json', root)));
for (const { id } of content.crew) assert.ok(fits(nameFrom(id), slotLook(id)), `${id}: ${nameFrom(id)} suits the ${slotLook(id)} drawing`);

for (let s = 0; s < 60; s += 1) {
  const crew = ['aatami', 'crew-slot-runner', 'crew-slot-muscle'], kept = {}, record = id => kept[id] ?? {};
  const worn = () => crewLooks(crew.slice(1), record);
  for (let day = 1; day <= 4; day += 1) {
    const pool = hiringPool(`s${s}`, day, 3, worn());
    assert.deepEqual(pool, hiringPool(`s${s}`, day, 3, worn()), 'the same people all day');
    for (const p of pool) { assert.ok(STREET.includes(p.look)); assert.ok(fits(p.name, p.look), `${p.name} suits the ${p.look} drawing`); }
    const pick = pool[s % 3]; if (!pick || [...worn().values()].includes(pick.look)) continue;
    crew.push(pick.id); kept[pick.id] = pick;
    // Hiring one changes nobody else on the street that day.
    assert.deepEqual(hiringPool(`s${s}`, day, 3, worn()).map(p => p.name), pool.filter(p => p !== pick).map(p => p.name));
  }
  const looks = worn(); assert.equal(new Set(looks.values()).size, looks.size, 'no two alike');
  const cast = castFight({ crew: crew.map(id => ({ id, look: looks.get(id), aptitudes: kept[id]?.aptitudes ?? [], role: 'runner' })), rivals: [{ id: 'r1', role: 'muscle', tough: true }], lead: 'aatami' });
  assert.equal(cast.get('aatami'), 'aatami'); for (const [id, look] of looks) assert.equal(cast.get(id), look, 'who you hired is who turns up');
}
// A save from before this: a face that fits the name they already go by.
const old = crewLooks(['hire-a', 'crew-slot-watcher', 'hire-b'], id => ({ name: id === 'hire-a' ? 'Lan Pham' : 'Olli Laine' }));
assert.equal(old.get('hire-a'), 'fixer'); assert.equal(old.get('crew-slot-watcher'), 'watcher'); assert.equal(LOOKS[old.get('hire-b')].who, 'man');
console.log('looks: ok');
