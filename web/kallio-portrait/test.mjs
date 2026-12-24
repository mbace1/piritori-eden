// node web/kallio-portrait/test.mjs — every walk in Act I can follow real streets.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildStreets, walkRoute, along } from './streets.js';
import { shortestPath } from '../js/v3/content.js';
const read = p => JSON.parse(readFileSync(new URL('../../' + p, import.meta.url)));
const map = read('map/kallio-era1-2003-v1.json'), { schedule } = read('content/era1-slice-v1.json');
const t0 = performance.now(), streets = buildStreets(read('map/kallio-streets-v1.json').roads);
const board = new Map(map.anchors.map(a => [a.id, a.board]));
let checks = 0, worst = 0;
// The harbour quay and Suvilahti are yards off the road, so up to 170 m is on foot.
for (const a of map.anchors) assert(Math.min(...streets.nodes.map(([x, y], n) => streets.walkable(n) ? Math.hypot(x - a.board.x, y - a.board.y) : Infinity)) < 75, `${a.id} is far from any street`);
const active = map.anchors.filter(a => a.sliceState === 'active').map(a => a.id);
for (const a of active) for (const b of active) if (a !== b) {
  const ids = shortestPath(map, a, b); if (ids.length < 2) continue;
  const places = ids.map(id => board.get(id)), route = walkRoute(streets, places);
  let straight = 0; for (let i = 1; i < places.length; i++) straight += Math.hypot(places[i].x - places[i - 1].x, places[i].y - places[i - 1].y);
  assert(route.points.length > ids.length, `${a}→${b} is drawn as a straight line`);
  // The longest is the quay to Suvilahti: the rail yard is in the way.
  assert(route.total / straight < 3.2, `${a}→${b} is ${(route.total / straight).toFixed(2)}× the straight line`);
  assert.equal(route.stops[0], 0); assert.equal(route.stops.at(-1), 1);
  assert(route.stops.every((s, i, all) => !i || s > all[i - 1]));
  const end = along(route, 1).at; assert(Math.hypot(end[0] - places.at(-1).x, end[1] - places.at(-1).y) < 1e-6);
  assert(route.signs.every((s, i, all) => s.name && s.at >= 0 && s.at < 1 && (!i || s.at > all[i - 1].at)));
  worst = Math.max(worst, route.total / straight); checks++;
}
assert(schedule.length >= 3);
const named = (a, b) => walkRoute(streets, shortestPath(map, a, b).map(id => board.get(id))).signs.map(s => s.name);
console.log('Piritori → Siltasaari:', named('piritori', 'siltasaari').join(', '));
assert(named('piritori', 'siltasaari').length >= 2, 'a long walk names its streets');
console.log(`${checks} walks follow the streets; longest detour ${worst.toFixed(2)}×; ${(performance.now() - t0).toFixed(0)} ms`);
