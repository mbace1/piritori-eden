import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// content/map/art paths are two levels up (test/ -> legacy/ -> repo root),
// one more than ../index.html etc. — fixed 2026-08-28, the same stale-depth
// bug as legacy/js/v3/content.js, left over from this file moving one
// directory shallower when the repo split out of Suds-Jack on 2026-08-21.
const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [html, css, app, render3d, content, map, art] = await Promise.all([
  read('../index.html'),
  read('../v3.css?v=20'),
  read('../js/v3/app.js?v=106'),
  read('../js/v3/render3d.js'),
  read('../../content/era1-slice-v1.json').then(JSON.parse),
  read('../../map/kallio-era1-2003-v1.json').then(JSON.parse),
  read('../../art/v3/manifest.json').then(JSON.parse),
]);

assert.equal([...html.matchAll(/data-mode-target="/g)].length, 5, 'five mode controls ship in the shell');
for (const mode of ['route', 'encounter', 'ledger', 'battle', 'news']) {
  assert(html.includes(`data-mode-target="${mode}"`), `${mode} is reachable`);
}
assert(/js\/v3\/app\.js\?v=\d+/.test(html));
const rules = app.match(/state\.js\?v=\d+/)[0];
for (const file of ['app.js','battle.js','doors.js','road.js','story.js','toko.js','visits.js']) {
  const source=await read(`../js/v3/${file}`);
  assert([...source.matchAll(/state\.js\?v=\d+/g)].length && [...source.matchAll(/(?<=\/)state\.js\?v=\d+/g)].every(m => m[0] === rules), `${file} uses the same campaign rules version`);
}
assert.equal([...html.matchAll(/js\/v3\/app\.js\?v=/g)].length, 1, 'one app module token');
// v12: the stand-in-only runtime changes render3d bytes and advances the token.
assert(app.includes("./render3d.js?v=22"), 'fight renderer cache token advances with the fix');
assert(render3d.includes("makeStandIn(unit, scene)"), 'Act I battles use procedural stand-ins');
assert(!render3d.includes("const unitLoads = units.map"), 'Act I does not load imported character meshes');
assert(css.includes('.battle-stage .unit-body { visibility: hidden; }'), 'flat character art never appears in playable battles');
assert(!/\.skeleton\.pose\s*\(/.test(render3d), 'Meshy unit conversion is not collapsed by a bind reset');
assert(css.includes('min-width: 44px') && css.includes('min-height: 44px'), '44px control floor is declared');
assert(!/smartphone|app grid/i.test(html), 'shell does not present the market as a smartphone app');
assert(app.includes('era1-slice-v1.json') === false, 'the app loads content through the content adapter');
// Asset URLs resolve against the PAGE, so they need one more step out of web/
// than the module's own fetches. Missing it produced ~40 silent 404s — every
// unit drew its fallback and nothing threw — which is exactly the kind of
// failure a gate has to catch because a person will not.
const contentModule = await read('../js/v3/content.js?v=12');
assert(/ART_BASE\s*=\s*'\.\.\/art\/v3'/.test(contentModule), 'asset URLs step out of web/');
assert(!/url:\s*`art\/v3\//.test(contentModule), 'no asset URL is page-relative');
assert(app.includes('ordinary journeys'), 'ordinary and hidden route capacity is visible');
assert(app.includes('weather-rain-fine-v01'), 'weather stays a separate runtime layer');
// THE MAP GREW WHILE THIS GATE WAS PARKED, and that is the whole argument for
// unparking it. DESIGN_AUTHORITY's locked-direction paragraph still says
// "twelve-anchor graph ... with eight active slice anchors"; the file has 13 and
// 10, because Sörnäinen harbour and Suvilahti were added and ARE referenced by
// the slice. Neither number is asserted against the document here — a gate that
// fails on purpose is a broken gate — but the drift is real and is recorded in
// QUEUE.md for the owner to settle. These assertions exist to stop the NEXT one.
// 14 -> 15 on 2026-08-28: hermanni_skatepark added as a training-only anchor
// (VERSIONS.md; owner ruling — a battle test area, sliceState 'training' so
// it stays out of the 11 active/market-participating anchors below).
assert.equal(map.anchors.length, 15, 'anchor count changed — check QUEUE.md before editing this number');
assert.equal(map.anchors.filter(anchor => anchor.sliceState === 'active').length, 11);
assert.equal(content.schedule.length, 20);
assert.deepEqual(content.schedule.slice(0, 2).map(item => item.encounter_id),
  ['enc-first-purchase', 'enc-first-sale'], 'classic purchase-to-profit opening stays immediate');
// Same drift as the anchors above. A third battle was authored while this
// gate was parked; a fourth (battle-hermanni-training) on 2026-08-28.
// Asserted as it IS, to stop the next silent change.
assert.equal(content.battles.map(item => item.format).sort().join(','), '2v2,3v3,3v3,3v3');
// v4.116: the ladder is one function, `progress()`. The map says its line and
// the book holds the whole card, so both have to read it.
const ladder = app.slice(app.indexOf('function progress('), app.indexOf('function progressionCard('));
for (const rung of ['Street buyer', 'First profit', 'Neighbourhood seller', 'Network', 'Supplier']) {
  assert(ladder.includes(`phase = '${rung}'`), `the buyer-to-supplier growth ladder has its rung: ${rung}`);
}
assert(/function renderNow\([^]*?progress\(slot\)[^]*?\n}/.test(app) && /function renderMoney\([^]*?progressionCard\([^]*?\n}/.test(app),
  'map and book communicate the buyer-to-supplier growth ladder');

const ids = new Set();
for (const group of art.assets) {
  ids.add(group.id);
  for (const member of group.members ?? []) ids.add(member.id);
}
for (const id of ['scene-toko-noodles-prototype-v02', 'scene-karhupuisto-v01',
  'scene-courtyard-prototype-v05', 'formation-grid-3x3-v01']) {
  assert(ids.has(id), `${id} remains registered`);
}

console.log('V3 CONTRACT OK: five modes, 44px floor, 15-anchor map, 20 blocks and registered scene art.');

