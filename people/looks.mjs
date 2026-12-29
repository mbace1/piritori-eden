/**
 * What somebody looks like: one body in a fight, one picture in the book, and a
 * name that can belong to them. Looks only. No rule, price or stat reads any of
 * this, and a job never decides it for a person hired off the street (nobody's
 * trade is written on their face); the name follows the look, never the reverse.
 *
 * `from` is wide on purpose and only leaves out what the drawing contradicts.
 */
export const LOOKS = {
  runner: { who: 'man', from: ['fi', 'ee', 'ru', 'yu'] },
  muscle: { who: 'man', from: ['fi', 'ee', 'ru', 'yu'] },
  watcher: { who: 'man', from: ['fi', 'ee', 'ru', 'yu'] },
  driver: { who: 'man', from: ['fi', 'so'] },
  fixer: { who: 'woman', from: ['fi', 'ee', 'ru', 'yu', 'vi'] },
  hired: { who: 'man', from: ['fi', 'ee', 'ru', 'yu'] },
  'hired-b': { who: 'man', from: ['fi', 'ee', 'yu'] },
};
/** The six in the content have a face from the start: their scenes use it. */
const SLOT = { 'crew-slot-local': 'hired' };
export const slotLook = id => SLOT[id] ?? (/^crew-slot-/.test(id) && Object.hasOwn(LOOKS, id.slice(10)) ? id.slice(10) : null);
/** Who can be hired off the street: the bodies no story person has. */
export const STREET = ['driver', 'fixer', 'hired', 'hired-b'];

const WOMEN = new Set(('Aino Hannele Kirsti Marja Pirjo Sanna Ulla Ayaan Hodan Idil Nasra Anh Hien Lan Thuy '
  + 'Ivana Milena Vesna Kadri Maarja Ülle Galina Ludmila Tatjana').split(' '));
export const womansName = name => WOMEN.has(String(name).split(' ')[0]);

/** The first body in `wants` that nobody has, or the first of all. */
const free = (wants, worn) => wants.find(look => !worn.has(look)) ?? wants[0];
export const turned = (list, by) => list.map((_, i) => list[(i + by) % list.length]);

/** Everybody who is with you, in the order they came: Map(id → look). `record(id)`
 *  gives the person. Somebody from an old save has no look of their own yet, and
 *  gets a free one that fits the name they already go by. */
export function crewLooks(ids, record) {
  const looks = new Map(), worn = new Set(), later = [];
  for (const id of ids) {
    const look = slotLook(id) ?? record(id)?.look;
    if (look && Object.hasOwn(LOOKS, look)) { looks.set(id, look); worn.add(look); } else later.push(id);
  }
  for (const id of later) {
    const who = womansName(record(id)?.name) ? 'woman' : 'man', order = [...STREET, ...Object.keys(LOOKS)];
    const look = free(order.filter(l => LOOKS[l].who === who), worn);
    looks.set(id, look); worn.add(look);
  }
  return looks;
}
/** A face for somebody new, unlike anyone already here. */
export const streetLook = (by, worn) => free(turned(STREET, by), worn);
