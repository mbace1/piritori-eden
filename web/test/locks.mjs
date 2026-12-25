// A closed choice says why in words a player has met: every requirement written in the content, read out (js/v3/locks.js).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { requirementStatus, createState } from '../js/v3/state.js?v=21';
import { whyLocked } from '../js/v3/locks.js?v=1';

const dir = new URL('../../content/', import.meta.url), found = new Map();
const walk = (at, value, key) => {
  if (Array.isArray(value)) value.forEach(x => (typeof x === 'string' && /^(requires|requirements|needs)$/.test(key) ? found.set(x, at) : walk(at, x, key)));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (k !== 'endings') walk(at, v, k);   // an ending is judged, never offered
};
for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) walk(file, JSON.parse(readFileSync(new URL(file, dir))));
const content = JSON.parse(readFileSync(new URL('era1-slice-v1.json', dir))), state = createState(content);
const data = { content, crew: new Map(), battles: new Map(), encounters: new Map() };
const name = id => ({ jaska: 'Jaska', toko: 'Toko', mccormick_family: 'the McCormicks', jade_lantern_network: 'the Jade Lantern' })[id] ?? id;
const words = [];
const wrong = [];
for (const [need, at] of found) {
  const { ok, reason } = requirementStatus(need, state, data), said = whyLocked(reason, name);
  if (/[_<>=:]|\d{4,}/.test(said)) wrong.push(`${at}: "${need}" is shown as "${said}"`);
  if (!ok) words.push(said);
  // A flag nobody has written words for would show its own id.
  const flag = need.match(/^(?:no-)?flag:(.+)$/); if (flag && said.includes(flag[1].replaceAll('-', ' '))) wrong.push(`${at}: no words for ${need}: "${said}"`);
}
assert.deepEqual(wrong, []);
assert(found.size > 30, `only ${found.size} requirements read`);
console.log(`locks: ${found.size} requirements, every one in words`); if (process.argv.includes('--all')) console.log(words.join('\n'));
