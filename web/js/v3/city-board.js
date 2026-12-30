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

let data = null, loading = null, board = null, stage = null, svg = null, canvas = null, model = null, cam = null, move = null, trip = null, raf = 0, wide = false, sizes = '', watcher = null, out = false, own = null;

/** The ground and the lines, fetched once for the life of the page. Without
 *  them the places still stand where they should, on a dark ground. */
export function loadCityBoard() {
  loading ??= fetch(DATA).then(r => { if (!r.ok) throw new Error(`city board ${r.status}`); return r.json(); })
    .then(json => { data = json; return json; })
    .catch(error => { loading = null; console.warn('The map is drawn without its streets.', error); return null; });
  return loading;
}

// The same map in the light and the paint of the places it leads to: a wet blue
// night with the streets lit round every place, a grey October day. Only colour
// and surface; the lines, their inks and every street stay Toko Move's.
const HOURS = {
  night: { ...NIGHT_SKIN, id: 'kallio-night', paper: '#1d2433', surround: '#1d2433', water: '#0f2a40', waterFill: '#143a55', waterEdge: '#3d7c9c', district: '#8390a3', road: { major: '#6f6656', mid: '#514c4a', minor: '#3a3d47' }, ink: '#10141e', wash: .5, lamp: [255, 172, 84] },
  day: { ...NIGHT_SKIN, id: 'kallio-day', paper: '#4a4f52', surround: '#4a4f52', water: '#36586a', waterFill: '#3f667a', waterEdge: '#8fb4c0', district: '#b9bfbe', road: { major: '#8d8b80', mid: '#77776f', minor: '#62665f' }, ink: '#2b2f33', wash: .42, lamp: null },
};
/** Paint that has dried unevenly, and the grain of the paper: one tile that repeats without a seam. */
let paint_ = null;
function wash() {
  if (paint_) return paint_;
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n);
  let seed = 2003; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const layers = [[4, .5], [9, .3], [23, .2]].map(([k, a]) => ({ k, a, v: Float32Array.from({ length: k * k }, rnd) })), soft = t => t * t * (3 - 2 * t);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let v = 0; for (const { k, a, v: g } of layers) { const u = i / n * k, w = j / n * k, a0 = u | 0, b0 = w | 0, a1 = (a0 + 1) % k, b1 = (b0 + 1) % k, p = soft(u - a0), q = soft(w - b0); v += a * ((g[b0 * k + a0] * (1 - p) + g[b0 * k + a1] * p) * (1 - q) + (g[b1 * k + a0] * (1 - p) + g[b1 * k + a1] * p) * q); }
    // Steps with soft shoulders, the way a wash pools and dries, and a little grain over it.
    const s = v * 7, step = (Math.floor(s) + soft(Math.min(1, (s % 1) * 2.2))) / 7, e = (step - .5) * 1.5 + (rnd() - .5) * .16, o = (j * n + i) * 4;
    im.data[o] = im.data[o + 1] = im.data[o + 2] = e > 0 ? 255 : 0; im.data[o + 3] = Math.min(255, Math.abs(e) * (e > 0 ? 80 : 190));
  }
  x.putImageData(im, 0, 0); return (paint_ = c);
}

class CityBoard extends HopBoard {
  // Land and water are painted before the streets go on.
  drawWater(ctx, fit) {
    super.drawWater(ctx, fit); const { W, H } = this.baseCam, d = this.d || 1, o = fit(60.18, 24.95), tile = ctx.createPattern(wash(), 'repeat');
    // Held to the ground, not to the screen: it moves with the map.
    tile.setTransform(new globalThis.DOMMatrix([1.7 * d, 0, 0, 1.7 * d, o.x % (435.2 * d), o.y % (435.2 * d)]));
    ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = this.skin.paper; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = this.skin.wash; ctx.fillStyle = tile; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // Every street has a dark edge under it, as everything drawn has; at night the lamps light those near a place.
  drawStreets(ctx, fit) {
    const { skin, d } = this, on = document.createElement('canvas'); on.width = this.baseCam.W; on.height = this.baseCam.H; const x = on.getContext('2d');
    this.skin = { ...skin, road: { major: skin.ink, mid: skin.ink, minor: 'rgba(0,0,0,0)' } }; this.d = (d || 1) * 1.75; super.drawStreets(ctx, fit); this.skin = skin; this.d = d;
    super.drawStreets(x, fit);
    if (skin.lamp) { x.globalCompositeOperation = 'source-atop'; const [r, g, b] = skin.lamp; for (const n of this.net.nodes.values()) { const p = fit(n.lat, n.lon), far = 62 * (d || 1), glow = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, far); glow.addColorStop(0, `rgba(${r},${g},${b},.62)`); glow.addColorStop(.45, `rgba(${r},${g},${b},.26)`); glow.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = glow; x.fillRect(p.x - far, p.y - far, far * 2, far * 2); } }
    ctx.drawImage(on, 0, 0);
  }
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
/** The lines that stop at a place, for its sign. */
export const linesAt = id => [...new Set(Object.entries(data?.ways ?? {}).filter(([key, way]) => way.by && way.line && key.split('>').includes(id)).map(([, way]) => way.by))].sort();

const at = id => model.net.nodes.get(id);
const lineOf = leg => board?.hopPath(leg) ?? leg.path ?? [[at(leg.from).lat, at(leg.from).lon], [at(leg.to).lat, at(leg.to).lon]];
const long = pts => pts.slice(1).reduce((n, p, i) => n + Math.hypot((p[0] - pts[i][0]) * 111320, (p[1] - pts[i][1]) * 55340), 0);

// ── the camera ─────────────────────────────────────────────────────────────
const box = () => ({ w: stage.clientWidth || 1, h: stage.clientHeight || 1 });
const dpr = () => Math.min(2, globalThis.devicePixelRatio || 1);
/** What lies over the map: the bar at the top, and the sheet at its foot or its side. */
const over = () => ({ top: 0, right: 0, bottom: 0, ...model?.covered?.() });
/** Fit these [lat, lon] points into the part nothing covers, leaving room for
 *  the pins and their names. `most` caps how close. */
function look(points, { side = 56, top = 30, foot = 46, most = Infinity } = {}) {
  const c = over(), all = box(), w = Math.max(160, all.w - c.right), h = Math.max(140, all.h - c.top - c.bottom), d = dpr(), lat = points.map(p => p[0]), x = points.map(p => p[1] * KX);
  const n = Math.max(...lat), s = Math.min(...lat), e = Math.max(...x), v = Math.min(...x);
  const sc = Math.min(most, (w - side * 2) / Math.max(1e-6, e - v), (h - top - foot) / Math.max(1e-6, n - s));
  // The middle of what is open is not the middle of the screen.
  return { cx: (e + v) / 2 + c.right / 2 / sc, cy: (n + s) / 2 + (c.top - c.bottom + top - foot) / 2 / sc, sc: sc * d, up: 0 };
}
const NEAR = 62000; // css pixels for a degree of latitude: about 550 m across a phone
function rest() {
  if (own) return own;
  const seen = model.places.find(p => p.selected), here = model.places.find(p => p.here);
  // A place is being looked at: that one, him, and the way between.
  if (seen && here && seen !== here) { const ids = model.plan ?? [here.id, seen.id]; return look(ids.flatMap((id, i) => (i ? lineOf(legOf(ids[i - 1], id)) : [[at(id).lat, at(id).lon]])), { most: NEAR * 1.15 }); }
  const all = model.places.map(p => p.id), full = look(all.map(id => [at(id).lat, at(id).lon]));
  if (wide || full.sc / dpr() >= 30000) return full; // there is room for every place
  const near = model.places.filter(p => p.open || p.here || p.lead || p.door).map(p => [at(p.id).lat, at(p.id).lon]);
  const fit = look(near), least = 27000 * dpr();
  if (fit.sc >= least) return fit;
  // A phone cannot hold them all and be read: him and what he is there for, and the rest is a drag away.
  const now = look(model.places.filter(p => p.here || p.lead || p.door).map(p => [at(p.id).lat, at(p.id).lon]), { most: least / dpr() });
  return now;
}
const px = (lat, lon) => { const { w, h } = box(), d = dpr(); return [w / 2 + (lon * KX - cam.cx) * cam.sc / d, h / 2 - (lat - cam.cy) * cam.sc / d]; };

/** On a phone, with a place open, the map is a strip: only him, that place and the stops between speak. The rest step back. */
const aside = p => { const seen = model.places.find(q => q.selected); if (wide || own || !seen || seen.here || p.here || p.selected || model.plan?.includes(p.id)) return false; const c = over(); return box().h - c.top - c.bottom < 300; };

// ── the places ─────────────────────────────────────────────────────────────
const path = pts => pts.map((p, i) => { const [x, y] = px(p[0], p[1]); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
/** A name is a small card at the pin: under it if there is room, or beside it.
 *  The ones that matter now choose first; a sealed place gives its name up
 *  before it covers another. */
function names() {
  const { w, h } = box(), c = over(), size = p => (p.here ? 23 : p.open ? 17 : 11);
  const taken = model.places.map(p => { const [x, y] = px(at(p.id).lat, at(p.id).lon), r = size(p) * (aside(p) ? .5 : 1); return { x: x - r, y: y - r, w: r * 2, h: r * 2, id: p.id }; });
  const frame = stage.getBoundingClientRect();
  for (const el of [stage.querySelector('.map-wide'), ...(model.floats?.() ?? [])]) { const r = el?.getBoundingClientRect(); if (r?.width) taken.push({ x: r.left - frame.left - 4, y: r.top - frame.top - 4, w: r.width + 8, h: r.height + 8 }); }
  const credit = stage.querySelector('.map-credit')?.getBoundingClientRect(); if (credit?.width) taken.push({ x: credit.left - frame.left, y: credit.top - frame.top, w: credit.width, h: credit.height });
  for (const n of model.numbers) { const [x, y] = px(n.lat, n.lon); taken.push({ x: x - n.w / 2 - 1, y: y - 10, w: n.w + 2, h: 20 }); }
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const has = (p, cls) => p.el.classList.contains(cls), rank = p => (p.here ? 0 : p.selected ? 1 : p.lead ? 2 : p.door ? 3 : has(p, 'buyer') ? 4 : has(p, 'priced') && !has(p, 'dark') ? 5 : p.open ? 6 : 7);
  for (const p of [...model.places].sort((a, b) => rank(a) - rank(b))) {
    if (aside(p)) { p.el.classList.add('unnamed'); continue; }
    const el = p.el.querySelector('.map-node-label'), card = p.el.querySelector('.map-node-card'), priced = p.el.querySelector('.map-node-price'), price = priced && getComputedStyle(priced).display !== 'none' ? priced : null, [x, y] = px(at(p.id).lat, at(p.id).lon), tw = (p.width ??= Math.max(el.getComputedTextLength(), price?.getComputedTextLength() ?? 0)) + 14, th = price ? 35 : 19, r = size(p) + 2;
    const spots = [[-tw / 2, r], [r, -th / 2], [-r - tw, -th / 2], [-tw / 2, -r - th], [r * .6, r * .55], [-r * .6 - tw, r * .55], [r * .6, -r * .55 - th], [-r * .6 - tw, -r * .55 - th]].map(([dx, dy]) => ({ x: x + dx, y: y + dy, w: tw, h: th }));
    const inside = b => b.x > 4 && b.x + b.w < w - c.right - 4 && b.y > c.top + 2 && b.y + b.h < h - c.bottom - 4, free = spots.find(b => inside(b) && !taken.some(o => o.id !== p.id && hit(b, o)));
    // One that matters now is always written: where it covers least.
    const lies = b => taken.reduce((n, o) => n + (o.id !== p.id && hit(b, o) ? (Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x)) * (Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y)) : 0), 0);
    const least = () => spots.map(b => ({ ...b, x: Math.max(4, Math.min(w - c.right - tw - 4, b.x)) })).sort((a, b) => lies(a) - lies(b))[0];
    const near = free ? null : least(), b = free ?? (rank(p) < 4 || (rank(p) < 6 && lies(near) < (rank(p) < 5 ? 160 : 40)) ? near : null); // a price he knows may lie on a corner of something
    p.el.classList.toggle('unnamed', !b); if (!b) continue;
    p.name = [b.x - x, b.y - y]; taken.push(b);
    card.setAttribute('x', p.name[0].toFixed(1)); card.setAttribute('y', p.name[1].toFixed(1)); card.setAttribute('width', tw.toFixed(1)); card.setAttribute('height', th);
    el.setAttribute('x', (p.name[0] + 7).toFixed(1)); el.setAttribute('y', (p.name[1] + 13.8).toFixed(1));
    price?.setAttribute('x', (p.name[0] + 7).toFixed(1)); price?.setAttribute('y', (p.name[1] + 29.500).toFixed(1));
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
  for (const p of model.places) { const [x, y] = px(at(p.id).lat, at(p.id).lon); const back = aside(p); p.el.classList.toggle('aside', back); p.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${back ? ' scale(.5)' : ''}`); }
  for (const n of model.numbers) { const [x, y] = px(n.lat, n.lon); n.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }
  svg.classList.toggle('moving', !settled); if (settled || !model.laid) {
    // While the camera moves the names already lie where they will fit when it stops, so they never pile up on the way.
    const now = cam; model.laid = true; if (!settled) cam = trip ? rest() : move?.b ?? cam; names(); cam = now;
  }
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
// is in it, because the only 3D Aatami there is is a stand-in. Loops made by
// art-src/ride/. If the loop is not there yet when the tram leaves, there is no
// view and no empty box. "We can see a small or big screen of tram travel
// sometimes and especially if a random events happens there, but otherwise the
// map is plenty" (owner, 25 December 2026): so it is there the first time on each
// line and not after that, on foot there is none, and when something happens on
// board the ride is the whole screen (app.js renderRoad).
const LOOPS = { metro: new URL('../../../art/v3/rides/metro.mp4?v=3', import.meta.url), day: new URL('../../../art/v3/rides/tram-day.mp4?v=3', import.meta.url), night: new URL('../../../art/v3/rides/tram-night.mp4?v=3', import.meta.url) };
const loops = new Map(), ridden = new Set();
const loopOf = (leg, hour = model?.hour) => (leg?.kind !== 'ride' ? null : leg.by === 'M' ? 'metro' : hour === 'day' ? 'day' : 'night');
/** The view for something that happens on board along these places: the first line he takes. What can only happen on
 *  a tram (`tram`) is on a tram, whatever he took. */
export function rideFilm(path, hour, tram = false) {
  const leg = path.slice(1).map((id, i) => legOf(path[i], id)).find(l => l.kind === 'ride' && !(tram && l.by === 'M')) ?? (tram ? { kind: 'ride', by: '' } : null), kind = loopOf(leg, hour);
  return kind ? { name: kind, by: leg.by, src: LOOPS[kind].href } : null;
}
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
  finish(); own = null; const legs = ids.slice(1).map((id, i) => legOf(ids[i], id));
  trip = { ids, legs, done, until, wait: true, leg: 0, t: 0, lift: 0 };
}
function begin() {
  trip.wait = false; trip.lines = trip.legs.map(lineOf); trip.lengths = trip.lines.map(long);
  // Slower than the distance says at first and never dull: 0.9 to 1.9 seconds a leg.
  trip.ms = trip.legs.map((leg, i) => Math.max(900, Math.min(1900, (leg.kind === 'ride' ? 700 : 800) + trip.lengths[i] * (leg.kind === 'ride' ? .9 : 1.5))));
  // The first ride on each line is long enough to look out of the window.
  trip.sees = trip.legs.map(() => null);
  for (let i = 0, j; i < trip.legs.length; i = j) {
    const { by } = trip.legs[i], loop = loopOf(trip.legs[i]); j = i + 1; while (trip.legs[j]?.by === by && trip.legs[j]?.kind === trip.legs[i].kind) j++;
    if (!loop || ridden.has(by)) continue;
    const sum = trip.ms.slice(i, j).reduce((n, v) => n + v, 0); ridden.add(by); trip.sees.fill(loop, i, j);
    if (sum < 2800) for (let k = i; k < j; k++) trip.ms[k] *= 2800 / sum;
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
  const text = !leg ? '' : leg.kind === 'ride' ? `${leg.by === 'M' ? 'Metro' : leg.by} · ${at(leg.to).name}` : [...(leg.signs ?? [])].reverse().find(s => s.at <= trip.t + .02)?.name ?? leg.signs?.[0]?.name ?? '';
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
  const before = model?.places.find(p => p.selected)?.id, fresh = stage !== root; stage = root; svg = root.querySelector('.city-map');
  const nodes = new Map(view.places.map(p => [p.id, { id: p.id, name: p.label, lat: p.lat, lon: p.lon }]));
  model = { ...view, net: { nodes, lines: [], at: new Map(), walks: [] }, here: view.places.find(p => p.here)?.id ?? view.places[0].id };
  for (const p of model.places) p.el = svg.querySelector(`[data-anchor-group="${p.id}"]`);
  model.numbers = numbers();
  const slot = root.querySelector('.city-ground');
  if (!canvas) { canvas = slot; } else if (slot !== canvas) slot.replaceWith(canvas);
  for (const id of model.plan?.slice(1).map((id, i) => loopOf(legOf(model.plan[i], id))) ?? []) fetchLoop(id); // he may be about to ride
  if (view.still && trip) finish();
  if (before !== model.places.find(p => p.selected)?.id) own = null;
  if (fresh) handle(root);
  const size = `${box().w}x${box().h}@${dpr()}`, resized = size !== sizes; sizes = size;
  if (!board && data) { board = new CityBoard(canvas, { pack: data.pack, ground: new Ground(data.ground), skin: HOURS[model.hour] ?? HOURS.night, net: model.net }); board.resize(); }
  else if (board) { board.net = model.net; board.skin = HOURS[model.hour] ?? HOURS.night; if (resized) board.resize(); }
  if (!data) loadCityBoard().then(json => { if (json && stage === root && root.isConnected) mountCityBoard(root, view); });
  if (trip) { if (trip.wait) cam ??= rest(); } else settle({ glide: !resized });
  place(!trip && !move); paint(); if (trip || move) wake(); say();
  watcher?.disconnect(); watcher = new ResizeObserver(() => { const next = `${box().w}x${box().h}@${dpr()}`; if (next === sizes || !stage.isConnected) return; sizes = next; board?.resize(); if (!trip) { cam = rest(); move = null; } place(!trip); paint(); }); watcher.observe(root);
}
// ── by hand ────────────────────────────────────────────────────────────────
// Drag it, pinch it or turn the wheel. The map stays where it was put until
// another place is tapped, he goes somewhere, or the corner button is pressed.
let byHand = null;
/** The same, from a stick: so far across and down in pixels, and so much nearer. */
export const nudge = (dx, dy, k = 1) => { if (!trip && cam && stage?.isConnected) byHand?.(dx, dy, k); };
function handle(root) {
  const fingers = new Map(); let from = null, dragged = false;
  const spread = () => { const [a, b] = [...fingers.values()]; return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : { ...a, d: 0 }; };
  const put = (next, x, y, k, start) => {
    const { w, h } = box(), d = dpr(), all = model.places.map(p => at(p.id)), lat = all.map(n => n.lat), lon = all.map(n => n.lon * KX), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const sc = clamp(start.sc * k, 17000 * d, 150000 * d), wx = start.cx + (x - w / 2) * d / start.sc, wy = start.cy - (y - h / 2) * d / start.sc;
    own = cam = { cx: clamp(wx - (next.x - w / 2) * d / sc, Math.min(...lon), Math.max(...lon)), cy: clamp(wy + (next.y - h / 2) * d / sc, Math.min(...lat), Math.max(...lat)), sc, up: 0 };
    move = null; if (board) board.hold = false; wake();
  };
  byHand = (dx, dy, k) => { const { w, h } = box(); put({ x: w / 2 - dx, y: h / 2 - dy }, w / 2, h / 2, k, { ...cam }); };
  const local = e => { const r = root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  root.addEventListener('pointerdown', e => { if (trip || e.button) return; if (!fingers.size) dragged = false; fingers.set(e.pointerId, local(e)); from = { ...spread(), cam: { ...cam } }; });
  root.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId) || trip || !cam) return; fingers.set(e.pointerId, local(e)); const now = spread();
    if (!dragged && Math.hypot(now.x - from.x, now.y - from.y) < 8 && Math.abs(now.d - from.d) < 8) return;
    if (!dragged) { dragged = true; for (const id of fingers.keys()) try { root.setPointerCapture(id); } catch { /* gone already */ } }
    put(now, from.x, from.y, from.d && now.d ? now.d / from.d : 1, from.cam);
  });
  const up = e => { if (!fingers.delete(e.pointerId)) return; if (fingers.size) from = { ...spread(), cam: { ...cam } }; };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  // The end of a drag is not a tap on whatever it ended over.
  root.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  root.addEventListener('wheel', e => { if (trip || !cam) return; e.preventDefault(); const p = local(e); put(p, p.x, p.y, Math.exp(-e.deltaY * .0016), cam); }, { passive: false });
}
/** The map round him, small, for the button that leads back to it. */
export function drawChip(to) {
  const c = to.getContext('2d'), { width: w, height: h } = to; c.fillStyle = '#101a26'; c.fillRect(0, 0, w, h);
  let mx = w / 2, my = h / 2;
  if (canvas?.width && cam && model && stage) {
    // Only what was painted: near the edge of the last picture he stands off the middle.
    const d = dpr(), n = at(model.here), r = Math.min(canvas.width, canvas.height, 300 * d) / 2, x = canvas.width / 2 + (n.lon * KX - cam.cx) * cam.sc, y = canvas.height / 2 - (n.lat - cam.cy) * cam.sc;
    const cx = Math.max(r, Math.min(canvas.width - r, x)), cy = Math.max(r, Math.min(canvas.height - r, y));
    c.drawImage(canvas, cx - r, cy - r, r * 2, r * 2, 0, 0, w, h); mx += (x - cx) / r * w / 2; my += (y - cy) / r * h / 2;
  }
  c.beginPath(); c.arc(mx, my, w * .1, 0, 7); c.fillStyle = '#101a26'; c.fill(); c.lineWidth = w * .045; c.strokeStyle = '#ffd23f'; c.stroke();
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
export function toggleWide() { wide = !wide; own = null; if (stage?.isConnected && !trip) { settle(); if (!move) { place(true); paint(); } } return wide; }
export const isWide = () => wide;
/** For the gates and the console. */
export const cityBoard = () => ({ cam, wide, travelling: Boolean(trip), atRest: !trip && !move, view: stage?.querySelector('.map-view.up video')?.src.split('/').pop() ?? null, leg: trip?.legs[trip.leg] ?? null, t: trip?.t ?? null, drawn: Boolean(board), at: stage && cam ? px(...spotNow()) : null });
