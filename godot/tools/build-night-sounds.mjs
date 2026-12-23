#!/usr/bin/env node
/**
 * The sounds of a Night Shift fight, for Godot.
 *
 *   node tools/build-night-sounds.mjs           write data/night/sounds/
 *   node tools/build-night-sounds.mjs --check   fail if they are not the web's
 *
 * `web/fight-module/fight-sounds.js` says what each sound is made of and
 * `synth.js` works it out. The web does that in the browser. Here the web's own
 * synth does it beforehand, so both builds play the same samples and there is no
 * second synthesiser to keep in step. The files are derived, like the rest of
 * data/, and never committed.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOUNDS } from '../../web/fight-module/fight-sounds.js';
import { render, RATE } from '../../web/fight-module/synth.js';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../data/night/sounds');
const check = process.argv.includes('--check');

function wav(samples) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
}

const files = new Map();
const list = {};
for (const [name, recipe] of Object.entries(SOUNDS)) {
  const takes = recipe.takes || 1;
  list[name] = { takes, lead: recipe.lead || 0 };
  for (let i = 0; i < takes; i++) files.set(`${name}-${i}.wav`, wav(render(name, recipe, i)));
}
files.set('sounds.json', Buffer.from(JSON.stringify(list) + '\n'));

mkdirSync(out, { recursive: true });
const stray = readdirSync(out).filter(f => !f.endsWith('.import') && !files.has(f));
const wrong = [...files].filter(([f, bytes]) => !existsSync(join(out, f)) || !readFileSync(join(out, f)).equals(bytes)).map(([f]) => f);
const bytes = [...files.values()].reduce((n, b) => n + b.length, 0);
if (check) {
  if (wrong.length || stray.length) {
    console.error(`data/night/sounds is not the web's: ${[...wrong, ...stray].join(', ')}. Run node tools/build-night-sounds.mjs.`);
    process.exit(1);
  }
  console.log(`data/night/sounds matches the web: ${files.size - 1} sounds.`);
} else {
  // Only ever this tool's own output lives here.
  for (const f of stray) for (const x of [f, f + '.import']) rmSync(join(out, x), { force: true });
  for (const [f, b] of files) if (wrong.includes(f)) writeFileSync(join(out, f), b);
  console.log(`${files.size - 1} sounds, ${(bytes / 1024).toFixed(0)} KB into data/night/sounds/ (${wrong.length} new)`);
}
