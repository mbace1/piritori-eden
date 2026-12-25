#!/usr/bin/env node
// web/data/city-board-v1.json: what the map screen draws, on Toko Move's board
// (web/vendor/toko-move/, see the README there).
//
//   node web/tools/build-city-board.mjs           write it
//   node web/tools/build-city-board.mjs --check   fail if it is not what these files give
//
// Three things are Piritori's, not Toko Move's:
//   - the year. Toko Move draws today's network. Act I is 2003, so only the lines
//     ART_REQUEST.md §1.2 lists run here: M, 1, 3B and 6, on today's rails (MAP.md
//     §4.2 and TRANSIT_LAYERS.md §2b: the corridors stayed, the names changed).
//     The name of a quarter that did not exist yet (Kalasatama) is left out too.
//   - the places and the ways between them, from the game's own map.
//   - a walk follows real streets (map/tools/streets-walk.mjs), worked out here
//     once, so a phone never searches 5,652 roads.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { buildStreets, walkRoute } from '../../map/tools/streets-walk.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = resolve(ROOT, 'web/data/city-board-v1.json');
const read = f => JSON.parse(readFileSync(resolve(ROOT, f), 'utf8'));
const map = read('map/kallio-era1-2003-v1.json');
const streets = read('map/kallio-streets-v1.json');
const corridors = read('map/helsinki-era2-corridors-v1.json');
const water = read('map/helsinki-era2-water-v1.json');
const districts = read('map/helsinki-districts-v1.json');
const rail = read('map/toko-move/lines-v1.json');

// About a metre. The board never draws finer than that.
const r5 = v => Math.round(v * 1e5) / 1e5;
const thin = shape => { const out = []; for (const [a, b] of shape) { const p = [r5(a), r5(b)], q = out.at(-1); if (!q || q[0] !== p[0] || q[1] !== p[1]) out.push(p); } return out; };

const YEAR = { '31M1': 'M', 1001: '1', 1003: '3B', 1006: '6' };
const lines = rail.lines.map(l => ({ id: l.id, name: YEAR[l.id], mode: l.mode, hex: l.hex, path: thin(l.path), stops: [] }));

// ground.js leaves these out itself; they are a third of the file.
const roads = streets.roads.filter(r => r.class !== 'service' && r.class !== 'track')
  .map(r => ({ class: r.class, tier: r.tier, shape: thin(r.shape) })).filter(r => r.shape.length > 1);

const own = new Set(['Harju', 'Torkkelinmäki', 'Siltasaari', 'Linjat', 'Vallila', 'Alppila']); // the game's places, already named
const quarters = districts.districts.filter(d => !own.has(d.name) && d.name !== 'Kalasatama');

const net = buildStreets(streets.roads);
const back = ([x, y]) => [r5(60.176 + (920 - y) * 2.35 / 111320), r5(24.934 + (x - 60) * 2.35 / 55340)];
const at = new Map(map.anchors.map(a => [a.id, a]));
const ways = {};
for (const e of map.edges) {
  const line = map.periodServices.find(s => s.mode !== 'car' && e.modes.includes(s.mode)
    && s.anchorSequence.some((id, i) => i && [id, s.anchorSequence[i - 1]].sort().join() === [e.from, e.to].sort().join()));
  if (line) { const l = lines.find(x => x.name === line.label); ways[`${e.from}>${e.to}`] = { by: l.name, line: l.id }; continue; }
  const walk = walkRoute(net, [at.get(e.from).board, at.get(e.to).board]);
  ways[`${e.from}>${e.to}`] = { by: 'foot', path: thin(walk.points.map(back)), signs: walk.signs.map(s => ({ at: Math.round(s.at * 1000) / 1000, name: s.name })) };
}

// Where a line wears its number: on the rail, between places, where there is room.
const beside = [['M', 'hakaniemi', 'karhupuisto', .5], ['M', 'piritori', 'suvilahti', .5], ['6', 'hakaniemi', 'linjat_yard', .5], ['3B', 'karhupuisto', 'harju', .5], ['3B', 'harju', 'alppiharju', .6], ['1', 'harju', 'piritori', .4]].map(([name, a, b, k]) => {
  const [p, q] = [at.get(a).wgs84, at.get(b).wgs84], w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  return [name, ...lines.find(l => l.name === name).path.reduce((m, r) => (Math.hypot((r[0] - w[0]) * 2, r[1] - w[1]) < Math.hypot((m[0] - w[0]) * 2, m[1] - w[1]) ? r : m))];
});

const board = {
  schemaVersion: 1, id: 'city-board-v1', generatedBy: 'web/tools/build-city-board.mjs',
  credit: { streets: streets.source, water: water.source, lines: { source: rail.source, licence: rail.licence, fetched: rail.fetched } },
  pack: { id: 'kallio-2003', lines },
  ground: {
    water: { ...water, source: undefined, generatedBy: undefined, title: undefined },
    streets: { boundingBox: streets.boundingBox, roads },
    corridors: { corridors: corridors.corridors.filter(c => c.mode === 'bus' || c.mode === 'tram').map(c => ({ mode: c.mode, trips: c.trips, shape: thin(c.shape) })) },
    districts: { districts: quarters },
    landmarks: { landmarks: [{ id: 'kallionkirkko', name: 'Kallion kirkko', kind: 'towerChurch', anchor: 'kallio_church', offset: { n: 0, e: 0 }, metres: 50 }] },
  },
  ways, numbers: beside,
};
const text = `${JSON.stringify(board)}\n`;
if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) { console.error('DRIFT: web/data/city-board-v1.json is stale. Run: node web/tools/build-city-board.mjs'); process.exit(1); }
  console.log('city-board-v1.json is current');
} else writeFileSync(OUT, text);
console.log(`${lines.map(l => l.name).join(' ')} · ${roads.length} streets · ${Object.values(ways).filter(w => w.path).length} walks, ${Object.values(ways).filter(w => w.line).length} rides · ${Math.round(text.length / 1024)} KB`);
