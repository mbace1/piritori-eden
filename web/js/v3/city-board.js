// The map of Kallio: Toko Move's board (web/vendor/toko-move/), drawn at night
// with Piritori's places on it (owner, 25 December 2026: "We still need the Toko
// Move map absolutely").
//
// Two layers of one picture. The canvas is Toko Move's: water, streets, the four
// lines of 2003 and the way being travelled. Over it lies the SVG that app.js
// writes: the places, which are buttons with names, and Aatami. Both are looked
// at through ONE camera, so nothing can slide apart: `place()` puts the SVG where
// the camera says and `paint()` hands the same camera to the board.
//
// app.js rebuilds the screen from a string on every change. So the canvas, the
// camera and a trip that is still playing live here and are put back into the
// new screen each time.
import { HopBoard, lerpCam } from '../../vendor/toko-move/hopboard.js?v=1';
import { NIGHT_SKIN } from '../../vendor/toko-move/skin.js?v=1';
import { Ground } from '../../vendor/toko-move/ground.js?v=1';

// Written from the PAGE, like every fetch of a file under web/data/ (content.js
// says what it cost to get this wrong).
const DATA = 'data/city-board-v1.json';
const KX = Math.cos(60.18 * Math.PI / 180); // the board's own (hopboard.js)
const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const NS = 'http://www.w3.org/2000/svg';

let data = null, loading = null, board = null, stage = null, svg = null, canvas = null, model = null, cam = null, move = null, trip = null, raf = 0, wide = false, sizes = '', watcher = null, out = false;

/** The ground and the lines, fetched once for the life of the page. Without
 *  them the places still stand where they should, on a dark ground. */
export function loadCityBoard() {
  loading ??= fetch(DATA).then(r => { if (!r.ok) throw new Error(`city board ${r.status}`); return r.json(); })
    .then(json => { data = json; return json; })
    .catch(error => { loading = null; console.warn('The map is drawn without its streets.', error); return null; });
  return loading;
}

class CityBoard extends HopBoard {
  // A walk follows the streets worked out for it; a ride follows its line's rails.
  hopPath(hop) { return hop.path ?? super.hopPath(hop); }
  // One ground for a whole trip: no line is singled out and no name is written,
  // because the names are the SVG's.
  parts() { return { focus: new Set(), halted: null, named: new Map() }; }
}

/** How two neighbouring places are joined: on foot along streets, or by a line. */
function legOf(from, to) {
  const there = data?.ways[`${from}>${to}`], back = there ? null : data?.ways[`${to}>${from}`], way = there ?? back;
  if (!way) return { kind: 'walk', from, to };
  if (way.line) { const line = data.pack.lines.find(l => l.id === way.line); return { kind: 'ride', from, to, by: way.by, line: { sourceId: line.id, label: way.by, family: way.by, mode: line.mode === 'SUBWAY' ? 'metro' : 'tram' } }; }
  return { kind: 'walk', from, to, path: there ? way.path : [...way.path].reverse(), signs: there ? way.signs : way.signs.map((s, i, all) => ({ at: 1 - (all[i + 1]?.at ?? 1), name: s.name })).reverse() };
}
/** For the words beside the map: ['3B', 'foot', …], one for each leg. */
export const waysOf = path => path.slice(1).map((id, i) => { const leg = legOf(path[i], id); return leg.kind === 'ride' ? leg.by : 'foot'; });

const at = id => model.net.nodes.get(id);
const lineOf = leg => board?.hopPath(leg) ?? leg.path ?? [[at(leg.from).lat, at(leg.from).lon], [at(leg.to).lat, at(leg.to).lon]];
const long = pts => pts.slice(1).reduce((n, p, i) => n + Math.hypot((p[0] - pts[i][0]) * 111320, (p[1] - pts[i][1]) * 55340), 0);

// ── the camera ─────────────────────────────────────────────────────────────
const box = () => ({ w: stage.clientWidth || 1, h: stage.clientHeight || 1 });
const dpr = () => Math.min(2, globalThis.devicePixelRatio || 1);
/** Fit these [lat, lon] points, leaving room for names. `most` caps how close. */
function look(points, { side = 58, top = 52, foot = 34, most = Infinity } = {}) {
  const { w, h } = box(), d = dpr(), lat = points.map(p => p[0]), x = points.map(p => p[1] * KX);
  const n = Math.max(...lat), s = Math.min(...lat), e = Math.max(...x), v = Math.min(...x);
  const sc = Math.min(most, (w - side * 2) / Math.max(1e-6, e - v), (h - top - foot) / Math.max(1e-6, n - s));
  return { cx: (e + v) / 2, cy: (n + s) / 2 + (top - foot) / 2 / sc, sc: sc * d, up: 0 };
}
const NEAR = 62000; // css pixels for a degree of latitude: about 550 m across a phone
function rest() {
  const all = model.places.map(p => p.id), full = look(all.map(id => [at(id).lat, at(id).lon]));
  if (wide || full.sc / dpr() >= 30000) return full; // there is room for every place
  const near = model.places.filter(p => p.open || p.here || p.selected || p.lead || p.door).map(p => [at(p.id).lat, at(p.id).lon]);
  return look(near);
}
const px = (lat, lon) => { const { w, h } = box(), d = dpr(); return [w / 2 + (lon * KX - cam.cx) * cam.sc / d, h / 2 - (lat - cam.cy) * cam.sc / d]; };

// ── the places ─────────────────────────────────────────────────────────────
const path = pts => pts.map((p, i) => { const [x, y] = px(p[0], p[1]); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
/** Names go where there is room: right, left, above, below. The ones that matter
 *  now choose first; a sealed place gives its name up before it covers another. */
function names() {
  const { w, h } = box(), taken = model.places.map(p => { const [x, y] = px(at(p.id).lat, at(p.id).lon), r = p.here ? 20 : 10; return { x: x - r, y: y - r, w: r * 2, h: r * 2, id: p.id }; });
  const button = stage.querySelector('.map-wide'); if (button) taken.push({ x: w - button.offsetWidth - 12, y: 0, w: button.offsetWidth + 12, h: button.offsetHeight + 14 });
  for (const n of model.numbers) { const [x, y] = px(n.lat, n.lon); taken.push({ x: x - n.w / 2 - 1, y: y - 10, w: n.w + 2, h: 20 }); }
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const rank = p => (p.here ? 0 : p.selected ? 1 : p.lead ? 2 : p.door ? 3 : p.open ? 4 : 5);
  for (const p of [...model.places].sort((a, b) => rank(a) - rank(b))) {
    const el = p.el.querySelector('.map-node-label'), [x, y] = px(at(p.id).lat, at(p.id).lon), tw = p.width ??= el.getComputedTextLength() + 2, th = 15, r = p.here ? 23 : 13;
    const spots = [[r, -th / 2], [-r - tw, -th / 2], [-tw / 2, -r - th], [-tw / 2, r], [r * .7, -r - th + 5], [-r * .7 - tw, -r - th + 5], [r * .7, r - 5], [-r * .7 - tw, r - 5]].map(([dx, dy]) => ({ x: x + dx, y: y + dy, w: tw, h: th }));
    const free = spots.find(b => b.x > 4 && b.x + b.w < w - 4 && b.y > 4 && b.y + b.h < h - 4 && !taken.some(o => o.id !== p.id && hit(b, o)));
    // One that matters now is always written: where it covers least.
    const over = b => taken.reduce((n, o) => n + (o.id !== p.id && hit(b, o) ? (Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x)) * (Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y)) : 0), 0);
    const least = () => spots.map(b => ({ ...b, x: Math.max(4, Math.min(w - tw - 4, b.x)) })).sort((a, b) => over(a) - over(b))[0];
    const b = free ?? (rank(p) < 4 ? least() : null);
    p.el.classList.toggle('unnamed', !b); if (!b) continue;
    p.name = [b.x - x, b.y - y + 12]; taken.push(b); el.setAttribute('x', p.name[0].toFixed(1)); el.setAttribute('y', p.name[1].toFixed(1));
  }
}
/** The number each line wears, in its own ink. */
function numbers() {
  const g = svg.querySelector('.map-lines'); if (!data || !g || !board) return [];
  return data.numbers.map(([name, lat, lon]) => {
    const el = document.createElementNS(NS, 'g'), w = 12 + name.length * 7, ink = board.transit.layers.find(l => l.name === name)?.colour ?? '#888';
    el.setAttribute('class', 'map-line'); el.innerHTML = `<rect x="${-w / 2}" y="-9" width="${w}" height="18" rx="9" fill="${ink}"/><text y="4.5" fill="#15202a">${name}</text>`;
    g.append(el); return { el, lat, lon, w };
  });
}
function place(settled) {
  const { w, h } = box(); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  for (const p of model.places) { const [x, y] = px(at(p.id).lat, at(p.id).lon); p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }
  for (const n of model.numbers) { const [x, y] = px(n.lat, n.lon); n.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }
  if (settled) names(); else for (const p of model.places) if (!p.name) { const el = p.el.querySelector('.map-node-label'); p.name = [13, 5]; el.setAttribute('x', 13); el.setAttribute('y', 5); }
  const me = svg.querySelector('.map-aatami'), spot = spotNow(), [mx, my] = px(...spot);
  me?.setAttribute('transform', `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
  for (const el of svg.querySelectorAll('[data-path]')) {
    const ids = el.dataset.path.split(' '); el.setAttribute('d', ids.slice(1).map((id, i) => path(lineOf(legOf(ids[i], id)))).join(''));
  }
}

// ── painting ───────────────────────────────────────────────────────────────
function paint() {
  if (!board) return;
  const leg = trip?.legs[trip.leg];
  board.draw({ at: model.here, hop: leg ?? null, t: trip?.t ?? 1, labels: false, lift: false, cam });
}
function frame(now) {
  raf = 0; if (!stage?.isConnected) { trip = null; move = null; return; }
  if (trip) step(now); else if (move) { const k = (now - move.from) / move.ms; cam = lerpCam(move.a, move.b, ease(k)); if (k >= 1) { move = null; if (board) board.hold = false; } }
  place(!trip && !move); paint();
  if (trip || move) raf = requestAnimationFrame(frame);
}
const wake = () => { raf ||= requestAnimationFrame(frame); };
function settle({ glide = true } = {}) {
  const to = rest(); let ms = 520;
  // Coming out of a place: from close on him, out to the map.
  if (out && !model.still) { const [lat, lon] = spotNow(); cam = { cx: lon * KX, cy: lat, sc: Math.max(to.sc * 1.6, NEAR * dpr() * 1.5), up: 0 }; glide = true; ms = 700; }
  out = false;
  if (!cam || !glide || model.still || Math.abs(to.sc / cam.sc - 1) + Math.hypot(to.cx - cam.cx, to.cy - cam.cy) * cam.sc / 400 < .01) { cam = to; move = null; if (board) board.hold = false; return; }
  move = { a: cam, b: to, from: performance.now(), ms }; board?.prepare([{ cam }, { cam: to }], {}); wake();
}

// ── the view from the seat ─────────────────────────────────────────────────
// On trial (owner, 25 December 2026: 3D "can be tested as added visuals, since
// we don't have reliable 2d"). While he rides, what he sees from his seat lies
// over the foot of the map: the city by day or by night, or the tunnel. Nobody
// is in it, because the only 3D Aatami there is is a stand-in and his painted
// face is on the map beside it. Loops made by art-src/ride/. If the loop is not
// there yet when the tram leaves, there is no view and no empty box.
const LOOPS = { metro: new URL('../../../art/v3/rides/metro.mp4', import.meta.url), day: new URL('../../../art/v3/rides/tram-day.mp4', import.meta.url), night: new URL('../../../art/v3/rides/tram-night.mp4', import.meta.url), walk: new URL('../../../art/v3/rides/walk-night.mp4', import.meta.url) };
const loops = new Map(), ridden = new Set();
// On foot there is a street to see at night only; by day the map is enough.
const loopOf = leg => (!leg ? null : leg.kind !== 'ride' ? (model.hour === 'day' ? null : 'walk') : leg.by === 'M' ? 'metro' : model.hour === 'day' ? 'day' : 'night');
function fetchLoop(kind) {
  if (!kind || model.still || globalThis.navigator?.connection?.saveData) return null;
  if (!loops.has(kind)) { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: LOOPS[kind].href }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); loops.set(kind, v); }
  return loops.get(kind);
}
/** This loop over the map, or none. True while it is up. */
function seat(kind) {
  const slot = stage.querySelector('.map-view'), v = kind && fetchLoop(kind), up = Boolean(v && v.readyState >= 2);
  if (!slot) return false;
  if (up && slot.firstChild !== v) { slot.replaceChildren(v); v.currentTime = 0; }
  if (up && v.paused) v.play().catch(() => {});
  if (!up) for (const other of loops.values()) if (!other.paused) other.pause();
  slot.classList.toggle('up', up); return up;
}

// ── a trip ─────────────────────────────────────────────────────────────────
// The rules have already moved him (journey.js commits once); this only shows it.
const IN = 420, OUT = 620;
/** Where he is drawn. Before the first step of a trip that is where he set out. */
function spotNow() { if (trip && !trip.wait) return where(); const n = at(trip ? trip.ids[0] : model.here); return [n.lat, n.lon]; }
function where() { const pts = trip.lines[trip.leg], total = trip.lengths[trip.leg]; let left = trip.t * total; for (let i = 1; i < pts.length; i++) { const d = Math.hypot((pts[i][0] - pts[i - 1][0]) * 111320, (pts[i][1] - pts[i - 1][1]) * 55340); if (d >= left) { const k = d ? left / d : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } left -= d; } return pts.at(-1); }
/** Show him going along `ids`. `until` (0–1) stops short: something is waiting on the way. */
export function travel(ids, { until = 1, done = () => {} } = {}) {
  finish(); const legs = ids.slice(1).map((id, i) => legOf(ids[i], id));
  trip = { ids, legs, done, until, wait: true, leg: 0, t: 0, lift: 0 };
}
function begin() {
  trip.wait = false; trip.lines = trip.legs.map(lineOf); trip.lengths = trip.lines.map(long);
  // Slower than the distance says at first and never dull: 0.9 to 1.9 seconds a leg.
  trip.ms = trip.legs.map((leg, i) => Math.max(900, Math.min(1900, (leg.kind === 'ride' ? 700 : 800) + trip.lengths[i] * (leg.kind === 'ride' ? .9 : 1.5))));
  // A ride is long enough to look out of the window: the first on each line
  // nearly three seconds, after that under two. On foot the first time is long
  // enough to look about; after that a short way is only the map.
  const on = leg => (leg.kind === 'ride' ? leg.by : 'foot'); trip.sees = trip.legs.map(() => null);
  for (let i = 0, j; i < trip.legs.length; i = j) {
    const by = on(trip.legs[i]), loop = loopOf(trip.legs[i]), before = ridden.has(by), foot = by === 'foot'; j = i + 1; while (trip.legs[j] && on(trip.legs[j]) === by) j++;
    const sum = trip.ms.slice(i, j).reduce((n, v) => n + v, 0);
    if (!loop || (foot && (before ? sum < 1500 : !(fetchLoop(loop)?.readyState >= 2)))) continue;
    const least = foot ? (before ? 0 : 2400) : before ? 1800 : 2800; ridden.add(by); trip.sees.fill(loop, i, j);
    if (sum < least) for (let k = i; k < j; k++) trip.ms[k] *= least / sum;
  }
  const whole = trip.ms.reduce((n, v) => n + v, 0); trip.go = whole * trip.until; trip.start = performance.now(); trip.a = cam; trip.b = rest();
  const all = trip.lines.flat(); trip.close = Math.max(look(all).sc * 1.25, trip.b.sc) ; trip.close = Math.min(trip.close, NEAR * dpr());
  const spots = all.filter((_, i) => i % 6 === 0).map(([lat, lon]) => ({ cam: { cx: lon * KX, cy: lat, sc: trip.close, up: 0 } }));
  board?.prepare([{ cam: trip.a }, { cam: trip.b }, ...spots], {}); say();
}
function step(now) {
  if (trip.wait) begin();
  const run = now - trip.start, gone = Math.max(0, Math.min(trip.go, run - IN * .5)); let left = gone, leg = 0;
  while (leg < trip.ms.length - 1 && left >= trip.ms[leg]) left -= trip.ms[leg++];
  if (leg !== trip.leg) { trip.leg = leg; }
  trip.t = ease(Math.min(1, left / trip.ms[leg])); say();
  const riding = run < IN * .5 + trip.go + 60 && seat(trip.sees[trip.leg]), dt = Math.min(100, now - (trip.last ?? now)); trip.last = now;
  // Across a phone the view covers the foot of the map, so he is kept above it.
  const slot = stage.querySelector('.map-view'), cover = riding && slot.offsetWidth > stage.clientWidth * .8 ? slot.offsetHeight / 2 : 0; trip.lift += (cover - trip.lift) * (1 - Math.exp(-dt / 140));
  if (run >= IN * .5 + trip.go + 60) seat(null);
  const [lat, lon] = where(), beside = { cx: lon * KX, cy: lat - trip.lift * dpr() / trip.close, sc: trip.close, up: 0 }, close = lerpCam(trip.a, beside, ease(run / IN)), end = IN * .5 + trip.go;
  cam = trip.until < 1 || run < end ? close : lerpCam(beside, trip.b, ease((run - end) / OUT));
  if (run > end + (trip.until < 1 ? 260 : OUT)) finish();
}
/** What he is on, or the street he is walking along. */
function say() {
  const el = stage.querySelector('.map-way'); if (!el) return; const leg = trip?.legs[trip.leg];
  const text = !leg ? '' : leg.kind === 'ride' ? `${leg.by === 'M' ? 'METRO' : leg.by} · ${at(leg.to).name}` : [...(leg.signs ?? [])].reverse().find(s => s.at <= trip.t + .02)?.name ?? leg.signs?.[0]?.name ?? '';
  if (el.textContent !== text) el.textContent = text; el.hidden = !text;
}
/** Straight to the end of the trip: a tap, a new trip, or it is over. */
export function finish() { if (!trip) return; const { done, until } = trip; trip = null; if (stage?.isConnected) seat(null); if (until >= 1 && model && stage?.isConnected) { cam = rest(); place(true); say(); } if (board) board.hold = false; done(); }
export const travelling = () => Boolean(trip);

// ── into the screen ────────────────────────────────────────────────────────
/** Put the map into the screen that was just written. `view` is what app.js
 *  knows: { places: [{id, label, lat, lon, open, here, selected, lead, door}],
 *  plan: a planned journey's places or null, hour: 'day' | 'night', still }. */
export function mountCityBoard(root, view) {
  stage = root; svg = root.querySelector('.city-map');
  const nodes = new Map(view.places.map(p => [p.id, { id: p.id, name: p.label, lat: p.lat, lon: p.lon }]));
  model = { ...view, net: { nodes, lines: [], at: new Map(), walks: [] }, here: view.places.find(p => p.here)?.id ?? view.places[0].id };
  for (const p of model.places) p.el = svg.querySelector(`[data-anchor-group="${p.id}"]`);
  model.numbers = numbers();
  const slot = root.querySelector('.city-ground');
  if (!canvas) { canvas = slot; } else if (slot !== canvas) slot.replaceWith(canvas);
  for (const id of model.plan?.slice(1).map((id, i) => loopOf(legOf(model.plan[i], id))) ?? []) fetchLoop(id); // he may be about to ride
  if (view.still && trip) finish();
  const size = `${box().w}x${box().h}@${dpr()}`, resized = size !== sizes; sizes = size;
  if (!board && data) { board = new CityBoard(canvas, { pack: data.pack, ground: new Ground(data.ground), skin: NIGHT_SKIN, net: model.net }); board.resize(); }
  else if (board) { board.net = model.net; if (resized) board.resize(); }
  if (!data) loadCityBoard().then(json => { if (json && stage === root && root.isConnected) mountCityBoard(root, view); });
  if (trip) { if (trip.wait) cam ??= rest(); } else settle({ glide: !resized });
  place(!trip && !move); paint(); if (trip || move) wake(); say();
  watcher?.disconnect(); watcher = new ResizeObserver(() => { const next = `${box().w}x${box().h}@${dpr()}`; if (next === sizes || !stage.isConnected) return; sizes = next; board?.resize(); if (!trip) { cam = rest(); move = null; } place(!trip); paint(); }); watcher.observe(root);
}
/** The next time the map is shown, it opens out from where he stands (passage.js). */
export const comeOut = () => { out = true; };
/** Where he will be on the screen, so many milliseconds into the camera's move. */
export function spotsAhead(times) {
  if (!stage?.isConnected || !model || !cam) return null;
  const r = stage.getBoundingClientRect(), now = cam;
  const spots = times.map(ms => { cam = move ? lerpCam(move.a, move.b, ease(Math.min(1, ms / move.ms))) : now; const [x, y] = px(...spotNow()); return { x: r.left + x, y: r.top + y }; });
  cam = now; return spots;
}
/** The button in the corner: every place there is, or the ones that matter. */
export function toggleWide() { wide = !wide; if (stage?.isConnected && !trip) { settle(); if (!move) { place(true); paint(); } } return wide; }
export const isWide = () => wide;
/** For the gates and the console. */
export const cityBoard = () => ({ cam, wide, travelling: Boolean(trip), atRest: !trip && !move, view: stage?.querySelector('.map-view.up video')?.src.split('/').pop() ?? null, leg: trip?.legs[trip.leg] ?? null, t: trip?.t ?? null, drawn: Boolean(board), at: stage && cam ? px(...spotNow()) : null });
