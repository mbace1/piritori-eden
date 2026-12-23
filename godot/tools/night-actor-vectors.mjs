#!/usr/bin/env node
/**
 * Pose vectors for `night_actor.gd`, taken from the web's own figure.
 *
 *   node godot/tools/night-actor-vectors.mjs            # rewrite the fixture
 *   node godot/tools/night-actor-vectors.mjs --check    # fail if the web moved
 *
 * This runs `web/fight-module/stand-in.js` itself, not a copy of its maths, and
 * writes where every part of the body is at given moments of every mode.
 * `tests/test_night_actor.gd` then asks the Godot figure the same questions.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const fixture = join(repo, 'godot/tests/fixtures/night-actor-web.json');
const three = pathToFileURL(join(repo, 'web/vendor/three.module.min.js')).href;

// The browser finds `three` through an importmap and node has none, so the
// module is loaded from a temporary copy with that one specifier filled in.
const dir = mkdtempSync(join(tmpdir(), 'night-actor-'));
const copy = join(dir, 'stand-in.mjs');
writeFileSync(copy, readFileSync(join(repo, 'web/fight-module/stand-in.js'), 'utf8').replace("from 'three'", `from '${three}'`));
const { makeStandIn } = await import(pathToFileURL(copy).href);
const T = await import(three);
rmSync(dir, { recursive: true });

const units = [
  { id: 'crew-0', side: 'player', role: 'muscle', equipment: 'baseball-bat', color: 0x4d8f85, appearanceSeed: 1 },
  { id: 'rival-0', side: 'opponent', role: 'runner', equipment: 'first-handgun', appearanceSeed: 3000100 },
  // No seed: the id has to find the same person in both builds.
  { id: 'cast-knife', side: 'opponent', role: 'muscle', equipment: 'folding-knife' },
];
const modes = ['idle', 'walk', 'strike', 'shoot', 'grip', 'brace', 'item', 'hit', 'talk', 'reload', 'duck', 'down', 'rise'];
const moments = [0.2, 0.55, 1];
const r = v => Number(v.toFixed(4)) + 0;

// What each person is wearing, as 0xRRGGBB.
const colors = units.map(u => {
  const group = makeStandIn(u, new T.Scene()).group, tone = new T.Color(), seen = new Set();
  group.traverse(n => {
    if (n.isInstancedMesh) for (let i = 0; i < n.count; i++) { n.getColorAt(i, tone); seen.add(tone.getHex()); }
  });
  return [...seen].sort((a, b) => a - b);
});

const poses = [];
for (const [unit, u] of units.entries()) for (const mode of modes) for (const t of moments) {
  const a = makeStandIn(u, new T.Scene());
  // The web's crouch is a flag on idle, not a mode of its own.
  a.covered = mode === 'duck';
  a.play(mode === 'duck' ? 'idle' : mode, 1);
  a.update(t);
  poses.push({
    unit, mode, t,
    centers: a.parts.flatMap(p => p.center.toArray().map(r)),
    sizes: a.parts.flatMap(p => p.scale.map(r)),
    tip: r(a.body.rotation.x), rise: r(a.body.position.y),
    weapon: a.prop.visible ? [...a.prop.position.toArray(), a.prop.rotation.x, a.prop.rotation.z].map(r) : null,
  });
}
const text = JSON.stringify({ source: 'web/fight-module/stand-in.js', units, colors, poses }) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(fixture, 'utf8') !== text) {
    console.error('night-actor-web.json is behind web/fight-module/stand-in.js. Port the change, then run this without --check.');
    process.exit(1);
  }
  console.log(`night-actor-web.json matches the web: ${poses.length} poses.`);
} else {
  writeFileSync(fixture, text);
  console.log(`wrote ${poses.length} poses, ${(text.length / 1024).toFixed(0)} KB`);
}
