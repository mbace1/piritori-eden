// The story's film and its stills (art/v3/story/, shown by js/v3/cinema.js), in
// bare node: what the game asks for is there both ways up, is the file the
// register says it is and is small enough for a phone; the game, the sound and
// the film agree on every cut; and no flat drawing stands in for a place any more
// (owner, 2026-12-26: "No more these. Can be done with 3d").
//
//   node web/test/story-pictures.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { CUTS, HEELS, FLICKER } from '../js/v3/arrival-sound.js';
const root = new URL('../../', import.meta.url), at = new URL('art/v3/story/', root), read = f => readFileSync(new URL(f, root), 'utf8'), app = read('web/js/v3/app.js');
const register = JSON.parse(readFileSync(new URL('story.json', at)));
let n = 0; const ok = (yes, what) => { n += 1; assert.ok(yes, what); }, close = (a, b) => Math.abs(a - b) < .002;
const known = ({ file, sha256 } = {}, what) => { ok(file, `${what}: in the register`); const bytes = readFileSync(new URL(file, at)); ok(createHash('sha256').update(bytes).digest('hex') === sha256, `${file}: the file the register knows`); files.add(file); return bytes; };
const files = new Set(['story.json']), SIZE = { wide: [1280, 720], tall: [720, 1280] }, total = { wide: 0, tall: 0 };
ok(register.status === 'on-trial', 'the film is on trial until the owner says otherwise');
const asked = [...app.matchAll(/\{ picture: '([a-z-]+)', seconds: (\d+) \/ 24/g)].map(m => ({ picture: m[1], frames: +m[2] }));
ok(asked.length === 6 && asked.every(s => s.picture.startsWith('arrival-')), 'the arrival has its six stills');
for (const [shape, size] of Object.entries(SIZE)) {
  for (const { picture } of asked) {
    const bytes = known(register.pictures[picture]?.[shape], `${picture} ${shape}`);
    let i = 2; while (bytes[i] === 0xff && !(bytes[i + 1] >= 0xc0 && bytes[i + 1] <= 0xc3)) i += 2 + bytes.readUInt16BE(i + 2);
    ok(bytes.readUInt16BE(i + 7) === size[0] && bytes.readUInt16BE(i + 5) === size[1], `${picture} ${shape}: ${size.join('x')}`);
    ok(bytes.length < 320e3, `${picture} ${shape}: small enough (${Math.round(bytes.length / 1000)} kB)`); total[shape] += bytes.length;
  }
  ok(total[shape] < 1.6e6, `${shape}: the stills are ${(total[shape] / 1e6).toFixed(1)} MB`);
  const film = register.films.arrival[shape], bytes = known(film, `film ${shape}`), box = name => bytes.indexOf(name);
  ok(bytes.length < 11e6, `film ${shape}: ${(bytes.length / 1e6).toFixed(1)} MB`);
  ok(box('moov') > 0 && box('moov') < box('mdat'), `film ${shape}: starts before it has all come`);
  const head = box('mvhd') + 4; ok(close(bytes.readUInt32BE(head + 16) / bytes.readUInt32BE(head + 12), film.seconds), `film ${shape}: as long as the register says`);
  ok(box('avc1') > 0 && box('mp4a') < 0, `film ${shape}: a picture every phone can play, and no sound file (js/v3/arrival-sound.js makes it)`);
  // One set of cuts: the film's, the sound's and the stills'.
  let t = 0; const cut = {}; for (const [shot, frames] of Object.entries(film.cuts)) { cut[shot] = t / 24; t += frames; } cut.end = t / 24;
  ok(Object.keys(CUTS).length === Object.keys(cut).length && Object.entries(cut).every(([k, v]) => close(v, CUTS[k])), `film ${shape}: the sound hears the same cuts`);
  let s = 0; for (const { picture, frames } of asked) { const shot = picture.slice(8); if (shot !== 'sees') ok(close(s / 24, cut[shot]), `${picture}: comes where the film cuts`); s += frames; } ok(close(s / 24, cut.end), 'and the stills last as long as the film');
}
ok(HEELS.steps.every(h => h < CUTS.sign - CUTS.steps) && HEELS.sign.every(h => h < CUTS.watched - CUTS.sign), 'every heel lands in its own shot');
const flicker = [...read('web/tools/arrival-film/film.py').match(/def flicker[\s\S]*?for a,b,v in\((.*)\):/)[1].matchAll(/\(([\d.]+),([\d.]+),([\d.]+)\)/g)].map(m => m.slice(1).map(Number));
ok(JSON.stringify(flicker) === JSON.stringify(FLICKER), 'the sign buzzes as it flickers');
const lines = [...app.slice(app.indexOf('lines: ['), app.indexOf('], home:')).matchAll(/from: ([\d.]+), to: ([\d.]+), text: (?:'([^']+)'|debt)/g)].map(m => ({ from: +m[1], to: +m[2], text: m[3] ?? 'Aatami steps off the 3 at Piritori with €160, 300 mk and a debt of €350 that grows by €5 every night.' }));
ok(lines.length === 4 && lines.every((l, i) => l.to <= (lines[i + 1]?.from ?? CUTS.end)), 'four lines, one at a time');
for (const l of lines) ok(l.text.split(' ').length / (l.to - l.from) <= 3.4, `time to read “${l.text.slice(0, 30)}…” (${(l.text.split(' ').length / (l.to - l.from)).toFixed(1)} words a second)`);
// The start screen: a picture for every year it tells, and the tram.
const { YEARS } = await import('../js/v3/title.js'); ok(JSON.stringify(YEARS) === JSON.stringify(register.title.years), 'the start screen tells the years the register knows');
let title = 0; for (const f of register.title.files) title += known(f, 'start screen').length; for (const y of YEARS) ok(files.has(`decades-${y}.webp`), `${y}: has its picture`);
ok(title < 1.5e6, `the start screen is ${(title / 1e6).toFixed(1)} MB`);
for (const f of readdirSync(at)) ok(files.has(f), `${f}: nobody shows this`);
const near = [...app.match(/const NEAR = \{([^}]+)\}/)[1].matchAll(/: '([a-z_]+)'/g)].map(m => m[1]), places = JSON.parse(read('art/v3/places/places.json'));
for (const id of new Set([...near, 'vaasankatu'])) ok(JSON.stringify(places).includes(`"${id}"`), `${id}: a place we have in 3D`);
ok(!/generic-?scene|class="op-/i.test(app + read('web/v3.css') + read('web/lantern.css')), 'no flat drawing of a street is left in Act I');
console.log(`story: ${n} checks passed — the arrival is ${CUTS.end.toFixed(1)} s, ${Object.keys(SIZE).map(k => `${k} ${(readFileSync(new URL(register.films.arrival[k].file, at)).length / 1e6).toFixed(1)} MB`).join(', ')}`);
