#!/usr/bin/env node
/**
 * Camera vectors for `night_views.gd`, taken from the web's own cameras.
 *
 *   node godot/tools/night-view-vectors.mjs            # rewrite the fixture
 *   node godot/tools/night-view-vectors.mjs --check    # fail if the web moved
 *
 * Runs `web/fight-module/framing.js` and `blow-camera.js` themselves and writes
 * down where the camera stands and what its window is.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const fixture = join(repo, 'godot/tests/fixtures/night-views-web.json');
const three = pathToFileURL(join(repo, 'web/vendor/three.module.min.js')).href;
const T = await import(three);
const dir = mkdtempSync(join(tmpdir(), 'night-views-'));
async function web(name) {
  const copy = join(dir, name.replace('.js', '.mjs'));
  writeFileSync(copy, readFileSync(join(repo, 'web/fight-module', name), 'utf8').replace("from 'three'", `from '${three}'`));
  return import(pathToFileURL(copy).href);
}
const { fitPeople } = await web('framing.js');
const { blowView, soloView } = await web('blow-camera.js');
rmSync(dir, { recursive: true });

const r = v => Number(v.toFixed(5)) + 0, v3 = a => new T.Vector3(...a);
const sizes = [[412, 560], [915, 300], [1366, 520], [1920, 860]];
const angles = [0.3, 0.65, 0.65 + Math.PI / 2, 0.65 + Math.PI];
const camera = () => new T.OrthographicCamera(-5, 5, 5, -5, .1, 60);
const seen = (at, turn, w) => ({ at: at.toArray().map(r), turn: turn.toArray().map(r), centre: [r((w.left + w.right) / 2), r((w.top + w.bottom) / 2)], span: r(w.top - w.bottom) });

const people = [], groups = [
  [[-2.9, 0, 4.1], [0.6, 0, 2.9], [1.75, 0, -2.3], [-0.6, 0, -4.1]],
  [[0.585, 0, 0.585], [0.585, 0, -0.585]],
  [],
];
for (const [width, height] of sizes) for (const angle of angles) for (const points of groups) for (const zoom of [1, 1.45]) {
  const c = camera(), fit = { width, height, angle, zoom, lanes: 6, rows: 8, cell: 1.17 };
  const first = fitPeople(c, { ...fit, points: points.map(v3) }), one = seen(c.position, c.quaternion, c);
  // And the same window a moment later, on its way to a smaller group.
  fitPeople(c, { ...fit, points: points.slice(1).map(v3), last: first, ease: .3 });
  people.push({ size: [width, height], angle: r(angle), zoom, points, view: one, later: seen(c.position, c.quaternion, c) });
}
const close = [], pairs = [[[0.585, 0, 1.755], [0.585, 0, 0.585]], [[-1.7, 0, -0.5], [-0.6, 0, -1.2]], [[2.9, 0, 4.0], [-1.75, 0, -2.9]]];
for (const [width, height] of sizes) for (const angle of angles) for (const [from, to] of pairs) for (const falls of [false, true]) for (const turn of [0, -.6]) {
  const a = v3(from), b = v3(to), d = b.clone().sub(a).setY(0).normalize(), fall = falls ? d.clone() : null, c = camera(), at = { width, height, angle, turn };
  const w = blowView(c, { from: a, to: b, fall, ...at }), s = soloView(c, { on: b, way: d.clone().negate(), line: d, fall, ...at });
  close.push({ size: [width, height], angle: r(angle), from, to, falls, turn, blow: seen(w.position, w.quaternion, w), solo: seen(s.position, s.quaternion, s) });
}
const text = JSON.stringify({ source: ['web/fight-module/framing.js', 'web/fight-module/blow-camera.js'], people, close }) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(fixture, 'utf8') !== text) {
    console.error('night-views-web.json is behind the web\'s cameras. Port the change to night_views.gd, then run this without --check.');
    process.exit(1);
  }
  console.log(`night-views-web.json matches the web: ${people.length * 2 + close.length * 2} views.`);
} else {
  writeFileSync(fixture, text);
  console.log(`wrote ${people.length * 2 + close.length * 2} views, ${(text.length / 1024).toFixed(0)} KB`);
}
