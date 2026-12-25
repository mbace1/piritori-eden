#!/usr/bin/env node
// The map's data and the board it is drawn on, without a browser.
//   node web/test/city-board.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import assert from 'node:assert/strict';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), at = f => resolve(ROOT, f), json = f => JSON.parse(readFileSync(at(f), 'utf8'));
execFileSync(process.execPath, [at('web/tools/build-city-board.mjs'), '--check'], { stdio: 'inherit' });

// Toko Move's files are Toko Move's: nobody has changed one here.
const source = json('web/vendor/toko-move/SOURCE.json');
for (const [name, sum] of Object.entries(source.files)) assert.equal(createHash('sha256').update(readFileSync(at(`web/vendor/toko-move/${name}`))).digest('hex'), sum, `${name} is not Toko Move's own (${source.version})`);

const board = json('web/data/city-board-v1.json'), map = json('map/kallio-era1-2003-v1.json'), places = new Map(map.anchors.map(a => [a.id, a]));
// Act I is 2003.
assert.deepEqual(board.pack.lines.map(l => l.name).sort(), ['1', '3B', '6', 'M']);
assert.ok(!JSON.stringify(board.ground.districts).includes('Kalasatama'), 'a quarter that did not exist yet');
// Every way the rules know can be drawn, from the one place to the other.
const metres = (a, b) => Math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 55340);
for (const e of map.edges) {
  const way = board.ways[`${e.from}>${e.to}`]; assert.ok(way, `${e.from} > ${e.to} has no way`);
  if (way.line) { assert.ok(board.pack.lines.some(l => l.id === way.line && l.name === way.by)); continue; }
  assert.ok(way.signs.every((s, i) => s.at >= (way.signs[i - 1]?.at ?? 0) && s.at <= 1), `${e.from} > ${e.to}: street names in order`);
  for (const [end, id] of [[way.path[0], e.from], [way.path.at(-1), e.to]]) assert.ok(metres(end, places.get(id).wgs84) < 60, `${e.from} > ${e.to} does not reach ${id}`);
  way.path.forEach((p, i) => i && assert.ok(metres(p, way.path[i - 1]) < 420, `${e.from} > ${e.to} jumps`));
}
const nameless = Object.values(board.ways).filter(w => w.path && !w.signs.length).length; assert.ok(nameless <= 1, `${nameless} walks without one street name`);
for (const loop of ['tram-day', 'tram-night', 'metro', 'walk-night']) assert.ok(readFileSync(at(`art/v3/rides/${loop}.mp4`)).length < 320 * 1024, `${loop} is too much for a phone`);
const kb = readFileSync(at('web/data/city-board-v1.json')).length / 1024; assert.ok(kb < 700, `${kb.toFixed(0)} KB is too much for a phone`);
console.log(`PASS: ${map.edges.length} ways, ${Object.values(board.ways).filter(w => w.line).length} of them by tram or metro; ${Object.keys(source.files).length} files are ${source.version}'s own; ${kb.toFixed(0)} KB`);
