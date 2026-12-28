// What the fight downloads: every packed model gives back exactly the model
// beside it, and the files the browser asks for are small enough for a phone.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { FIGHT_FILES } from '../js/v3/warm.js';
import { models, stale } from '../tools/pack-fight.mjs';

const at = f => new URL(`../${f}`, import.meta.url), kb = f => statSync(f).size / 1024;
assert.deepEqual(stale(), [], 'run node web/tools/pack-fight.mjs');
const kit = models()[0] + '.gz', people = models().slice(1).map(f => f + '.gz'), painted = ['painted-setts-v01', 'painted-plaster-v01'].map(n => at(`crew-run/assets/${n}.webp`));
const scenery = [kit, ...painted].reduce((n, f) => n + kb(f), 0), six = people.map(kb).sort((a, b) => b - a).slice(0, 6).reduce((a, b) => a + b, 0);
assert.ok(scenery < 1400, `the scenery is ${scenery.toFixed(0)} KB`);
assert.ok(six < 3000, `the six heaviest people are ${six.toFixed(0)} KB`);
const loc = readFileSync(at('crew-run/locations.js'), 'utf8'), body = readFileSync(at('fight-module/body.js'), 'utf8');
assert.ok(/fetchPacked/.test(loc) && /fetchPacked/.test(body) && !/painted-\w+-v01\.png/.test(loc), 'the fight asks for the packed files');
// Act I fetches the heaviest ones ahead: only worth it at the very address the fight uses.
const moves = body.match(/moves\.json(\?v=\d+)/)[1], glb = body.match(/\.glb(\?v=\d+)/)[1];
assert.deepEqual(FIGHT_FILES.map(f => f.split('/').pop()), ['kallio-kit-v02.glb.gz', 'painted-plaster-v01.webp', 'painted-setts-v01.webp', `aatami.glb.gz${glb}`, `moves.json${moves}`]);
for (const f of FIGHT_FILES) assert.ok(statSync(new URL(f.split('?')[0], at('js/v3/warm.js'))).size, f);
assert.ok(/bytes\('kallio-kit-v02\.glb'\),bytes\('painted-plaster-v01\.webp'\),bytes\('painted-setts-v01\.webp'\)/.test(loc));
console.log(`pack-fight: scenery ${scenery.toFixed(0)} KB, the six heaviest people ${six.toFixed(0)} KB`);
