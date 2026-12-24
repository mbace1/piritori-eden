// The big map: Kallio at night, full screen, with Aatami's marker on it.
// Everything is in the board's own 0–1000 space (one unit is 2.35 m).
// The ground is drawn once into one bitmap; a frame is that bitmap, the route,
// the names and the marker, so a walk stays light on a phone.
import { along, project } from './streets.js?v=2';

const INK = {
  water: '#0a1c29', shallows: '#0f2836', coast: '#4d5a58', land: '#1a2933',
  minor: '#2c3e4a', mid: '#485961', major: '#736a57', lamp: '#ffbe72', rail: '#0c161d',
  here: '#84ebd4', goal: '#ffb357', name: '#fff4d8', quiet: '#8f9b9c', edge: '#0b151c',
};
const LIMIT = { x0: 0, x1: 1130, y0: -165, y1: 1016 };
const mix = (a, b, k) => a + (b - a) * k;

export function createBoard({ roads, geometry, transit, anchors, face, nameOf }) {
  const tiers = { minor: new Path2D(), mid: new Path2D(), major: new Path2D() }, lamps = new Path2D();
  for (const { tier, shape } of roads) {
    const path = tiers[tier] ?? tiers.minor; let left = 14, last;
    for (const ll of shape) {
      const p = project(ll);
      if (!last) path.moveTo(...p);
      else {
        path.lineTo(...p);
        if (tier !== 'minor') {
          const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
          for (let at = left; at < d; at += 14) { const x = last[0] + (p[0] - last[0]) * at / d, y = last[1] + (p[1] - last[1]) * at / d; lamps.moveTo(x + 1, y); lamps.arc(x, y, 1, 0, 7); }
          left = (left - d) % 14; if (left <= 0) left += 14;
        }
      }
      last = p;
    }
  }
  const land = new Path2D(), lakes = new Path2D(), rails = new Path2D();
  for (const [x, y, w, h] of geometry.land) land.rect(x, y, w, h + .3);
  const flat = (path, pts, close) => { for (let i = 0; i < pts.length; i += 2) path[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); if (close) path.closePath(); };
  for (const pts of geometry.water) flat(lakes, pts, true);
  for (const pts of geometry.railway.main) flat(rails, pts);
  const lines = transit.services.map(s => { const path = new Path2D(); flat(path, s.points); return { path, colour: s.colour, metro: s.mode === 'metro' }; });

  function ground(c) {
    c.lineCap = c.lineJoin = 'round';
    const stroke = (path, colour, width, alpha = 1) => { c.globalAlpha = alpha; c.strokeStyle = colour; c.lineWidth = width; c.stroke(path); c.globalAlpha = 1; };
    c.fillStyle = INK.water; c.fillRect(-400, -500, 1900, 2000);
    stroke(land, INK.shallows, 22); stroke(land, INK.coast, 2.4);
    c.fillStyle = INK.land; c.fill(land);
    c.fillStyle = INK.water; c.fill(lakes); stroke(lakes, INK.coast, 1, .6);
    stroke(rails, INK.rail, 3);
    stroke(tiers.minor, INK.minor, 2); stroke(tiers.mid, INK.mid, 3.6);
    stroke(tiers.major, INK.lamp, 20, .05); stroke(tiers.major, INK.major, 5.6);
    for (const { path, colour, metro } of lines) { stroke(path, INK.edge, metro ? 6 : 4.4, .8); stroke(path, colour, metro ? 3.6 : 2.2, metro ? .75 : .55); }
    c.globalAlpha = .55; c.fillStyle = INK.lamp; c.fill(lamps); c.globalAlpha = 1;
  }

  // The whole map, once: 2.6 pixels a unit is 9 megapixels, under a phone's limit.
  const SCALE = 2.6, W0 = LIMIT.x1 - LIMIT.x0, H0 = LIMIT.y1 - LIMIT.y0;
  let base = null, cam = null, last = 0, hits = [];
  function prepare() {
    if (base) return base;
    base = document.createElement('canvas'); base.width = Math.round(W0 * SCALE); base.height = Math.round(H0 * SCALE);
    const c = base.getContext('2d'); c.scale(SCALE, SCALE); c.translate(-LIMIT.x0, -LIMIT.y0); ground(c);
    return base;
  }

  /** The part of the screen between the header and the card, in device pixels. */
  function screen(canvas, cardHeight) {
    // q is device pixels per CSS pixel; d is the same, smaller on a small frame, so
    // names and markers keep their room there.
    const box = canvas.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), d = q * Math.max(.6, Math.min(1, box.width / 350)), W = Math.round(box.width * q), H = Math.round(box.height * q);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const top = .12 * H, bottom = H - cardHeight * q;
    return { W, H, d, q, top, bottom, middle: (top + bottom) / 2, open: bottom - top };
  }
  // A view is { x, y, z }: the point in the middle of the open part, and pixels per unit.
  function clamp(v, s) {
    const z = Math.max(v.z, s.W / W0, (s.bottom) / H0), x0 = LIMIT.x0 + s.W / 2 / z, x1 = LIMIT.x1 - s.W / 2 / z, y0 = LIMIT.y0 + s.middle / z, y1 = LIMIT.y1 - (s.bottom - s.middle) / z;
    return { z, x: Math.max(x0, Math.min(x1, v.x)), y: Math.max(y0, Math.min(y1, v.y)) };
  }
  function fit(points, s, least = 330) {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return clamp({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: 0, ...(z => ({ z, y: (y0 + y1) / 2 + 14 * s.d / z }))(Math.min((s.W - 90 * s.d) / Math.max(least * .7, x1 - x0), (s.open - 118 * s.d) / Math.max(least * .5, y1 - y0))) }, s);
  }
  // Room for names and tags under the lowest place, hence more at the bottom.
  const spot = id => { const { x, y } = anchors.get(id).board; return [x, y]; };
  const names = new Map([...anchors.keys()].map(id => [id, nameOf(id)]));
  const open = [...anchors.values()].filter(a => a.sliceState === 'active');

  /**
   * One frame. scene: { here, to|null, route|null, ids, k, time, card, look, tags, calm }
   * k is null while choosing and 0–1 while walking. look is the player's own
   * drag and pinch: { x, y, zoom }. Returns where the marker is, in CSS pixels.
   */
  function paint(canvas, scene) {
    const s = screen(canvas, scene.card), { W, H, d, q } = s, { route, k } = scene, walking = k !== null, now = performance.now();
    const { at, walked } = walking ? along(route, k) : { at: spot(scene.here), walked: [] };
    let want = route ? fit(route.points, s) : fit(open.map(a => spot(a.id)), s);
    if (walking) want = clamp({ z: Math.max(want.z, Math.min(want.z * 1.5, W / 240)), x: at[0], y: at[1] }, s);
    else if (scene.look) want = clamp({ z: want.z * scene.look.zoom, x: want.x - scene.look.x * q / want.z, y: want.y - scene.look.y * q / want.z }, s);
    // The camera glides to what it wants; a finger on the map moves it at once.
    const dt = Math.min(100, now - last); last = now;
    const g = !cam || scene.calm || scene.look?.held ? 1 : 1 - Math.exp(-dt / (walking ? 240 : 150));
    cam = cam ? { x: mix(cam.x, want.x, g), y: mix(cam.y, want.y, g), z: cam.z * (want.z / cam.z) ** g } : want;
    const view = cam, c = canvas.getContext('2d'), X = x => (x - view.x) * view.z + W / 2, Y = y => (y - view.y) * view.z + s.middle;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = INK.water; c.fillRect(0, 0, W, H);
    c.drawImage(prepare(), X(LIMIT.x0), Y(LIMIT.y0), W0 * view.z, H0 * view.z);
    c.lineCap = c.lineJoin = 'round';
    const trace = points => { c.beginPath(); points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); };
    const disc = (x, y, r, fill, ring, w = 3) => { c.beginPath(); c.arc(x, y, r * d, 0, 7); c.fillStyle = fill; c.fill(); if (ring) { c.lineWidth = w * d; c.strokeStyle = ring; c.stroke(); } };
    if (route) {
      trace(route.points); c.strokeStyle = INK.edge; c.lineWidth = 11 * d; c.stroke();
      c.setLineDash([1 * d, 10 * d]); c.strokeStyle = INK.goal; c.lineWidth = 5 * d; c.stroke(); c.setLineDash([]);
      if (walked.length > 1) { trace(walked); c.lineWidth = 6.5 * d; c.stroke(); }
    }
    const taken = [], R = 21, mx = X(at[0]), my = Y(at[1]); hits = [];
    const clash = b => taken.some(o => Math.abs(o.x - b.x) < (o.w + b.w) / 2 && Math.abs(o.y - b.y) < (o.h + b.h) / 2);
    /** A label in the first free place round its dot; quiet ones give way. */
    const label = (a, x, y, r, size, colour, tag, must) => {
      c.font = `${size * d}px Title, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const lines = [{ text: names.get(a.id), w: c.measureText(names.get(a.id)).width + 8 * d }], h1 = size * 1.2 * d; let h = h1, w = lines[0].w;
      if (tag) { c.font = `${13 * d}px Title, sans-serif`; lines.push({ text: tag.tag, w: c.measureText(tag.tag).width + 12 * d }); w = Math.max(w, lines[1].w); h += 20 * d; }
      const tries = [[0, r * d + h / 2 + 3 * d], [0, -r * d - h / 2 - 3 * d], [w / 2 + r * d + 4 * d, 0], [-w / 2 - r * d - 4 * d, 0]].map(([dx, dy]) => ({ x: Math.max(w / 2 + 3 * d, Math.min(W - w / 2 - 3 * d, x + dx)), y: y + dy, w, h }));
      const b = tries.find(t => !clash(t)) ?? (must ? tries[0] : null); if (!b) return;
      taken.push(b); const y0 = b.y - h / 2 + h1 / 2;
      c.font = `${size * d}px Title, sans-serif`; c.lineWidth = 5 * d; c.strokeStyle = INK.edge; c.strokeText(names.get(a.id), b.x, y0); c.fillStyle = colour; c.fillText(names.get(a.id), b.x, y0);
      if (tag) {
        const gold = tag.kind === 'story'; c.font = `${13 * d}px Title, sans-serif`;
        c.beginPath(); c.roundRect(b.x - lines[1].w / 2, y0 + h1 / 2, lines[1].w, 18 * d, 4 * d); c.fillStyle = gold ? INK.goal : INK.name; c.fill();
        c.fillStyle = INK.edge; c.fillText(tag.tag, b.x, y0 + h1 / 2 + 9.5 * d);
      }
      return b;
    };
    taken.push({ x: mx, y: my, w: R * 2.2 * d, h: R * 2.2 * d });
    const tagOf = id => scene.tags?.get(id), ids = scene.ids ?? [], goal = scene.to, rank = a => a.id === goal ? 0 : a.id === scene.here ? 1 : tagOf(a.id) ? 2 : ids.includes(a.id) ? 3 : a.sliceState === 'active' ? 4 : 5;
    const order = [...anchors.values()].filter(a => a.sliceState !== 'training').sort((a, b) => rank(a) - rank(b));
    for (const a of order) { const [x, y] = [X(a.board.x), Y(a.board.y)]; if (a.id !== scene.here || walking) taken.push({ x, y, w: 14 * d, h: 14 * d, own: a.id }); }
    for (const a of order) {
      const x = X(a.board.x), y = Y(a.board.y), r = rank(a), active = a.sliceState === 'active';
      if (x < -20 * d || x > W + 20 * d || y < s.top * .5 || y > s.bottom + 10 * d) continue;
      const i = ids.indexOf(a.id), passed = walking && i >= 0 && k >= route.stops[i] - .001, big = r === 0;
      if (big) {
        const p = scene.calm ? .4 : now % 1500 / 1500;
        c.globalAlpha = .6 * (1 - p); c.beginPath(); c.arc(x, y, (13 + 20 * p) * d, 0, 7); c.lineWidth = 3 * d; c.strokeStyle = INK.goal; c.stroke(); c.globalAlpha = 1;
        disc(x, y, 12, INK.goal, INK.edge); disc(x, y, 4.5, INK.edge);
      } else if (a.id !== scene.here || walking) disc(x, y, active ? 7.5 : 4, passed ? INK.goal : active ? tagOf(a.id)?.kind === 'story' ? INK.goal : INK.name : INK.quiet, INK.edge);
      const mine = taken.findIndex(o => o.own === a.id); if (mine >= 0) taken.splice(mine, 1); // its own dot is not in its way
      const box = label(a, x, y, a.id === scene.here && !walking ? R + 2 : big ? 14 : 9, big ? 20 : active ? 16 : 12.5, big ? INK.goal : active ? INK.name : INK.quiet, walking && !big ? null : tagOf(a.id), r < 3);
      taken.push({ x, y, w: 14 * d, h: 14 * d });
      if (active) hits.push({ id: a.id, x: x / q, y: y / q, box: box && { x: box.x / q, y: box.y / q, w: box.w / q, h: box.h / q } });
    }
    // Aatami's marker: his own face, a small hop with every step.
    const hop = walking && k < 1 && !scene.calm ? Math.abs(Math.sin(scene.time / 130)) * 3.2 * d : 0;
    c.fillStyle = '#0008'; c.beginPath(); c.ellipse(mx, my + R * .92 * d, (R - hop / d) * .8 * d, R * .3 * d, 0, 0, 7); c.fill();
    disc(mx, my - hop, R, '#33483f', INK.edge, 7); c.save(); c.beginPath(); c.arc(mx, my - hop, R * d, 0, 7); c.clip();
    const fw = R * 2.05 * d, fh = fw * face.naturalHeight / face.naturalWidth; c.drawImage(face, mx - fw / 2 - 1 * d, my - hop - R * .98 * d, fw, fh); c.restore();
    c.beginPath(); c.arc(mx, my - hop, R * d, 0, 7); c.lineWidth = 3 * d; c.strokeStyle = INK.here; c.stroke();
    return { x: mx / q, y: my / q };
  }
  /** Which place is under a finger: the nearest dot or name within a thumb. */
  function hit(x, y) {
    let best = null, near = 30;
    for (const h of hits) {
      const b = h.box, inBox = b && Math.abs(x - b.x) < b.w / 2 + 4 && Math.abs(y - b.y) < b.h / 2 + 4, far = inBox ? 0 : Math.hypot(x - h.x, y - h.y);
      if (far < near) { near = far; best = h.id; }
    }
    return best;
  }
  return { prepare, paint, hit, open: open.map(a => a.id), forget: () => { cam = null; } };
}
