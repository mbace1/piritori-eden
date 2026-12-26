// The story's pictures (art/v3/story/, shown by js/v3/cinema.js), in bare node:
// every one the game asks for is there both ways up, is the file the register
// says it is, and stays small enough for a phone; and no flat drawing stands in
// for a place any more (owner, 2026-12-26: "No more these. Can be done with 3d").
//
//   node web/test/story-pictures.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../../', import.meta.url), at = new URL('art/v3/story/', root), read = f => readFileSync(new URL(f, root), 'utf8'), app = read('web/js/v3/app.js');
const register = JSON.parse(readFileSync(new URL('story.json', at)));
let n = 0; const ok = (yes, what) => { n += 1; assert.ok(yes, what); };
ok(register.status === 'on-trial', 'the pictures are on trial until the owner says otherwise');
const asked = [...app.matchAll(/\{ picture: '([a-z-]+)', seconds: ([\d.]+)/g)].map(m => ({ picture: m[1], seconds: +m[2] })), total = { wide: 0, tall: 0 }, files = new Set(['story.json']);
ok(asked.length === 7 && asked.every(s => s.picture.startsWith('arrival-')), 'the arrival has its seven pictures');
for (const { picture } of asked) for (const [shape, size] of [['wide', [1536, 922]], ['tall', [864, 1536]]]) {
  const { file, sha256 } = register.pictures[picture]?.[shape] ?? {}; ok(file, `${picture} ${shape}: in the register`); files.add(file);
  const bytes = readFileSync(new URL(file, at)); ok(createHash('sha256').update(bytes).digest('hex') === sha256, `${file}: the file the register knows`);
  let i = 2; while (bytes[i] === 0xff && !(bytes[i + 1] >= 0xc0 && bytes[i + 1] <= 0xc3)) i += 2 + bytes.readUInt16BE(i + 2);
  ok(bytes.readUInt16BE(i + 7) === size[0] && bytes.readUInt16BE(i + 5) === size[1], `${file}: ${size.join('x')}`);
  ok(bytes.length < 320e3, `${file}: small enough (${Math.round(bytes.length / 1000)} kB)`); total[shape] += bytes.length;
}
for (const [shape, bytes] of Object.entries(total)) ok(bytes < 1.6e6, `${shape}: the whole arrival is ${(bytes / 1e6).toFixed(1)} MB`);
for (const f of readdirSync(at)) ok(files.has(f), `${f}: nobody shows this`);
const near = [...app.match(/const NEAR = \{([^}]+)\}/)[1].matchAll(/: '([a-z_]+)'/g)].map(m => m[1]), places = JSON.parse(read('art/v3/places/places.json'));
for (const id of new Set([...near, 'vaasankatu'])) ok(JSON.stringify(places).includes(`"${id}"`), `${id}: a place we have in 3D`);
ok(!/generic-?scene|class="op-/i.test(app + read('web/v3.css') + read('web/lantern.css')), 'no flat drawing of a street is left in Act I');
console.log(`story pictures: ${n} checks passed — the arrival is ${asked.length} pictures, ${asked.reduce((s, a) => s + a.seconds, 0).toFixed(1)} s, ${(total.tall / 1e6).toFixed(1)} MB on a phone`);
