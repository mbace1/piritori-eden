// The story's films (art/v3/films/, played by js/v3/cinema.js), in bare node:
// every shot the game asks for is there both ways up, as a film and as a still,
// and is the file the register says it is; and they stay small enough for a phone.
//
//   node web/test/films.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('../../', import.meta.url), at = new URL('art/v3/films/', root), app = readFileSync(new URL('web/js/v3/app.js', root), 'utf8');
const register = JSON.parse(readFileSync(new URL('films.json', at)));
let n = 0; const ok = (yes, what) => { n += 1; assert.ok(yes, what); };
ok(register.status === 'on-trial', 'the films are on trial until the owner says otherwise');
const asked = [...app.matchAll(/\{ film: '([a-z-]+)', seconds: ([\d.]+)/g)].map(m => ({ film: m[1], seconds: +m[2] }));
ok(asked.length >= 5 && asked.every(s => s.film.startsWith('arrival-')), 'the arrival has its five shots');
let total = { wide: 0, tall: 0 }; const files = new Set(['films.json']);
for (const { film, seconds } of asked) {
  const shot = register.shots[film]; ok(shot, `${film}: in the register`);
  ok(shot.seconds >= seconds && shot.seconds < seconds + 1, `${film}: is filmed for as long as it stays on (${shot.seconds} s, asked for ${seconds})`);
  for (const shape of ['wide', 'tall']) for (const kind of ['film', 'still']) {
    const name = shot[shape]?.[kind]; ok(name, `${film} ${shape}: a ${kind}`); files.add(name);
    const bytes = readFileSync(new URL(name, at)); ok(createHash('sha256').update(bytes).digest('hex') === shot[shape].sha256[kind], `${name}: the file the register knows`);
    ok(kind === 'film' ? bytes.toString('latin1', 4, 8) === 'ftyp' && bytes.indexOf('moov') < bytes.indexOf('mdat') : bytes[0] === 0xff && bytes[1] === 0xd8, `${name}: ${kind === 'film' ? 'a film that starts before all of it is fetched' : 'a picture'}`);
    ok(bytes.length < (kind === 'film' ? 900e3 : 120e3), `${name}: small enough (${Math.round(bytes.length / 1000)} kB)`); total[shape] += bytes.length;
  }
}
for (const [shape, bytes] of Object.entries(total)) ok(bytes < 3e6, `${shape}: the whole arrival is ${(bytes / 1e6).toFixed(1)} MB`);
for (const f of readdirSync(at)) ok(files.has(f), `${f}: nobody plays this`);
console.log(`films: ${n} checks passed — the arrival is ${asked.length} shots, ${asked.reduce((s, a) => s + a.seconds, 0).toFixed(1)} s, ${(total.tall / 1e6).toFixed(1)} MB on a phone`);
