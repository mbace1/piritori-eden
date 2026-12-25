// Toko Move v3 — THE BOARD BETWEEN MOMENTS (art bible §3; owner, 2026-11-02:
// the scenes are the main view, the board shows "where you are" between them).
//
// One canvas, drawn only while a hop plays: paper (or the night ink), the
// water, every real HSL line in its family's ink with the metro on top, the
// named places as white discs, and the courier — the Toko-cyan disc — riding
// its line's real geometry from one stop to the next, sitting on a pill in the
// line's colour (bible §6: "boarding is the courier disc snapping onto the
// pill"). A walk is an ink dash. The destination wears a pin in the parcel's
// colour so where the parcel is going reads before any word does. No route is
// drawn from here to there — the handover rule: the board shows the network,
// never the answer.
//
// The frame is the hop and the destination, padded, never tighter than about a
// kilometre, so a hop always shows enough city around it to be a place.
//
// v3.8 — POLISHED (owner, 2026-11-06: "the top down view can use some
// polish"). Measured off the trailer's board frames, it had three faults, and
// each one is fixed here with data the game already ships:
//   · THE SEA WAS A STROKE. Coastline is a line in OpenStreetMap, so the board
//     drew a band along it and a harbour read as blue tubes on paper. sea.js
//     solves the coastline into polygons; the sea is filled, with a lighter
//     shallows band along the shore and a hairline coast.
//   · THE LAND WAS EMPTY. The real streets (centre extract) and HSL's own
//     corridors beyond it — ground.js, the real-time board's ground, which the
//     journey never loaded — are a whisper under the lines, and the district
//     names sit on the land the way a map names its quarters.
//   · EVERY LINE WEIGHED THE SAME. The network is quieted to the background
//     and the hop's own line is drawn bold, inked solid behind the courier and
//     faint ahead, so the line you are riding is the one thing with weight.
// Plus the origami landmarks (landmarks.js) at their stops, and a pill big
// enough to carry the line's number.
//
// Everything that does not move during a hop is drawn ONCE into a base canvas
// and blitted each frame; a hop redraws only the line, the pill and the names.
// Where the ground data ends (the water and corridor packs stop at 24.995 E),
// the ground fades out instead of stopping at a ruled edge.
import { TransitLayers } from './transit-layers.js?v=11';
import { applySkin, TOKO_CYAN } from './skin.js?v=1';
import { seaRings, labelAt } from './sea.js?v=1';
import { landmarkPoints, drawLandmarks } from './landmarks.js?v=3';
import { drawVignette } from './vignettes.js?v=1';

// v4.1 — THE CAMERA (owner, 2026-12: "Smooth movements from art to map and in map movement"). The board
// was framed afresh on every draw and each frame was a still. It is looked at through a camera now —
// { cx, cy, sc, up }: the middle of the picture (longitude scaled by the city's own cosine, latitude),
// pixels per degree, and how far it is lifted — so it can open out of the corner map, follow the courier
// and push in on the stop. While it moves nothing is redrawn but the line and the courier: the city is one
// base, drawn once over everywhere the camera will look (prepare) and slid and scaled under them.
const KX = Math.cos(60.18 * Math.PI / 180);
export const lerpCam = (a, b, u) => { if (u <= 0) return a; if (u >= 1) return b;
  const sc = a.sc * (b.sc / a.sc) ** u, near = Math.abs(b.sc / a.sc - 1) < 0.004, w = near ? 1 - u : (1 / sc - 1 / b.sc) / (1 / a.sc - 1 / b.sc);   // the middle moves as the scale does, so a zoom goes straight to where it is going
  return { cx: b.cx + (a.cx - b.cx) * w, cy: b.cy + (a.cy - b.cy) * w, sc, up: a.up + (b.up - a.up) * u }; };
const kxAt = lat => Math.cos(lat * Math.PI / 180);
const M_PER_DEG = 111320;
const nearestIndex = (path, p) => { let bi = 0, bd = Infinity; for (let i = 0; i < path.length; i++) { const dy = path[i][0] - p.lat, dx = (path[i][1] - p.lon) * kxAt(p.lat), d = dy * dy + dx * dx; if (d < bd) { bd = d; bi = i; } } return bi; };
const mix = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };

export class HopBoard {
  constructor(canvas, { pack, water = null, skin, net, ground = null, detail = true }) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.skin = skin; this.net = net; this.ground = ground; this.detail = detail;
    this.water = water || ground?.water || null;
    this.transit = new TransitLayers(pack); applySkin(this.transit, skin); this.transit.showAll();
    this.label = s => s;   // set to lang.js tr() once the language is known
    try { this.sea = this.water ? seaRings(this.water) : null; } catch { this.sea = null; }
    const resolved = {}; for (const n of net.nodes.values()) resolved[n.id] = n;
    this.marks = ground?.landmarks ? landmarkPoints(ground.landmarks, resolved) : [];
    this.streets = detail && ground ? [...ground.streetsFor('stop'), ...ground.corridorsFor('stop')] : [];
    this.base = null; this.baseCam = null; this.baseWhat = ''; this.hold = false;
  }
  resize() { const d = Math.min(2, globalThis.devicePixelRatio || 1), r = this.canvas.getBoundingClientRect();
    this.d = d; this.canvas.width = Math.max(1, Math.round(r.width * d)); this.canvas.height = Math.max(1, Math.round(r.height * d)); }
  // The camera that fits these points (with padding) into the canvas.
  camera(points, lift = true, [padV, padH] = [1.8, 2.2]) {
    const W = this.canvas.width, H = this.canvas.height, kx = KX;
    let s = Math.min(...points.map(p => p.lat)), n = Math.max(...points.map(p => p.lat)), w = Math.min(...points.map(p => p.lon)), e = Math.max(...points.map(p => p.lon));
    // names are written to the RIGHT of a place, so the frame sits a little
    // east of the points' middle and is padded wider than it is tall
    const minSpan = 0.011, cy = (s + n) / 2, cx = (w + e) / 2 + (e - w) * 0.12;
    let hLat = Math.max(minSpan, (n - s) * padV), hLon = Math.max(minSpan / kx, (e - w) * padH);
    // the frame's own shape
    if (hLon * kx / hLat < W / H) hLon = hLat * (W / H) / kx; else hLat = hLon * kx / (W / H);
    // the card covers the bottom of the screen: lift the frame so the hop sits above it
    return { cx: cx * kx, cy, sc: H / hLat, up: lift ? H * 0.12 : 0 };
  }
  use({ cx, cy, sc, up }) {
    const W = this.canvas.width, H = this.canvas.height, x0 = W / 2 - cx * sc, y0 = H / 2 - up + cy * sc;
    this.fit = (lat, lon) => ({ x: lon * KX * sc + x0, y: y0 - lat * sc });
    this.cam = { cx, cy, sc, up };
    this.view = { n: cy + (H / 2 - up) / sc, s: cy - (H / 2 + up) / sc, w: (cx - W / 2 / sc) / KX, e: (cx + W / 2 / sc) / KX };
    return this.fit;
  }
  frame(points, lift = true, pad = [1.8, 2.2]) { return this.use(this.camera(points, lift, pad)); }
  // what a draw frames when it is not told where to look
  pointsOf({ at, hop = null, dest = null, previews = [], side = null }) { const n = id => this.net.nodes.get(id);
    return [n(hop ? hop.from : at), hop && n(hop.to), dest && n(dest), side && n(side.to), ...previews.map(p => n(p.to))].filter(Boolean); }
  // where the courier is at t along a hop: [lon × KX, lat]
  spot(hop, t) { const r = alongPath(this.hopPath(hop).map(([lat, lon]) => ({ x: lon * KX, y: lat })), t); return r.p; }
  // the same picture another canvas is showing, seen from this one: its camera, moved to where it stands on the screen
  camOf(other, box, d = this.d || 1) { const c = other.cam, W = this.canvas.width, H = this.canvas.height; if (!c) return null;
    return { cx: c.cx - ((box.x + box.w / 2) * d - W / 2) / c.sc, cy: c.cy - (c.up - (box.y + box.h / 2) * d + H / 2) / c.sc, sc: c.sc, up: 0 }; }
  what({ focus, halted, named }) { const held = halted ? this.transit.layers.filter(l => halted(l)).map(l => l.id).join() : ''; return `${this.skin.id}|${[...focus].join()}|${held}|${[...named.keys()].join()}`; }
  parts({ at, hop = null, dest = null, halted = null, previews = [], labels = true, side = null }) { const n = id => this.net.nodes.get(id), ids = labels ? [hop ? hop.from : at, hop?.to, dest, side?.to, ...previews.map(p => p.to)].filter(id => id && n(id)) : [];
    return { focus: new Set([hop?.line?.sourceId, ...previews.map(p => p.line?.sourceId)].filter(Boolean)), halted, named: new Map(ids.map(id => [id, n(id)])) }; }
  // One base for a whole move: over every view the camera will have (each may be clipped to a part of the
  // canvas), as sharp as the closest of them, within a budget of pixels. The draws that follow `hold` it.
  prepare(views, opts) {
    const W = this.canvas.width, H = this.canvas.height; let sc = Math.max(...views.map(v => v.cam.sc)), x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const { cam: c, clip = null } of views) { const q = clip || { x: 0, y: 0, w: W, h: H };
      x0 = Math.min(x0, c.cx + (q.x - W / 2) / c.sc); x1 = Math.max(x1, c.cx + (q.x + q.w - W / 2) / c.sc); y1 = Math.max(y1, c.cy - (q.y + c.up - H / 2) / c.sc); y0 = Math.min(y0, c.cy - (q.y + q.h + c.up - H / 2) / c.sc); }
    const px = (x1 - x0) * (y1 - y0) * sc * sc, most = 6.5e6; if (px > most) sc *= Math.sqrt(most / px);
    this.lay({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, sc, up: 0, W: Math.max(1, Math.ceil((x1 - x0) * sc)), H: Math.max(1, Math.ceil((y1 - y0) * sc)) }, this.parts(opts)); this.hold = true;
  }
  lay(b, parts) { const t0 = performance.now(), x0 = b.W / 2 - b.cx * b.sc, y0 = b.H / 2 + b.cy * b.sc; this.baseCam = b; this.baseWhat = this.what(parts);
    this.renderBase((lat, lon) => ({ x: lon * KX * b.sc + x0, y: y0 - lat * b.sc }), parts); this.baseMs = performance.now() - t0; }
  // the base under this camera: the one there is if it covers it at (nearly) its own size, else a new one
  ground_(parts) { const c = this.cam, W = this.canvas.width, H = this.canvas.height, b = this.baseCam;
    const ok = b && this.base && this.baseWhat === this.what(parts) && (this.hold || Math.abs(c.sc / b.sc - 1) < 0.02 && Math.abs(c.cx - b.cx) * c.sc <= (b.W - W) / 2 + 1 && Math.abs(c.cy - c.up / c.sc - b.cy) * c.sc <= (b.H - H) / 2 + 1);
    if (!ok) { this.hold = false; this.lay({ cx: c.cx, cy: c.cy - c.up / c.sc, sc: c.sc, up: 0, W, H }, parts); }
    const B = this.baseCam, k = c.sc / B.sc, ctx = this.ctx;
    if (this.hold) { ctx.fillStyle = this.skin.paper; ctx.fillRect(0, 0, W, H); }
    ctx.drawImage(this.base, (B.cx - c.cx) * c.sc + W / 2 - B.W / 2 * k, (c.cy - B.cy) * c.sc + H / 2 - c.up - B.H / 2 * k, B.W * k, B.H * k); }
  // Draw the hop at progress t (0..1). `hop` is journey.js's s.hop, or null for
  // a still frame of where the courier stands.
  // `previews` are hops on offer (the stop's card), drawn as their own paths so
  // a choice reads as WHERE it leaves you; `labels: false` is the corner inset.
  // `vignette` (v3.9) is the walking card's id: its picture rides beside the courier.
  draw({ at, hop = null, t = 1, dest = null, destColour = '#233d4d', halted = null, previews = [], labels = true, lift = true, vignette = null, side = null, cam = null }) {
    const { ctx, canvas, skin, net } = this, d = this.d || 1, W = canvas.width, H = canvas.height;
    const from = net.nodes.get(hop ? hop.from : at), to = hop ? net.nodes.get(hop.to) : null, dn = dest ? net.nodes.get(dest) : null, sn = side ? net.nodes.get(side.to) : null;
    const fit = cam ? this.use(cam) : this.frame(this.pointsOf({ at, hop, dest, previews, side }), lift);
    // the lines in focus: the one being ridden, or the ones on offer
    const parts = this.parts({ at, hop, dest, halted, previews, labels, side }), { named } = parts;
    ctx.save(); ctx.clearRect(0, 0, W, H); this.ground_(parts);
    if (sn && dn) this.drawWays(ctx, fit, from, sn, dn, side);
    // the offers: each hop's own path, heavy, in its line's ink (a walk dashed)
    for (const p of previews) { const pts = this.hopPath({ ...p, from: from.id }).map(([lat, lon]) => fit(lat, lon)), ink = p.kind === 'ride' ? this.inkOf(p) : skin.label;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; trace(ctx, pts);
      ctx.strokeStyle = skin.paper; ctx.lineWidth = 11 * d; ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 7 * d; if (p.kind !== 'ride') ctx.setLineDash([7 * d, 6 * d]); ctx.stroke(); ctx.setLineDash([]);
      const e = pts[pts.length - 1]; ctx.beginPath(); ctx.arc(e.x, e.y, 7 * d, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3.5 * d; ctx.strokeStyle = ink; ctx.stroke(); ctx.restore(); }
    // the hop: solid behind the courier, faint ahead — the line you are on
    let pos = fit(from.lat, from.lon), ang = 0;
    if (hop) {
      const pts = this.hopPath(hop).map(([lat, lon]) => fit(lat, lon)), r = alongPath(pts, t); pos = r.p; ang = r.a;
      const done = [...pts.slice(0, r.i + 1), r.p], ink = hop.kind === 'walk' ? skin.label : this.inkOf(hop);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (hop.kind === 'walk') {
        ctx.setLineDash([2 * d, 7 * d]); ctx.lineWidth = 4.2 * d; ctx.globalAlpha = 0.32; ctx.strokeStyle = ink; trace(ctx, pts); ctx.stroke();
        ctx.globalAlpha = 1; trace(ctx, done); ctx.stroke(); ctx.setLineDash([]);
      } else {
        trace(ctx, pts); ctx.strokeStyle = skin.paper; ctx.lineWidth = 11 * d; ctx.stroke();
        ctx.globalAlpha = 0.38; ctx.strokeStyle = ink; ctx.lineWidth = 6.5 * d; ctx.stroke(); ctx.globalAlpha = 1;
        trace(ctx, done); ctx.lineWidth = 6.5 * d; ctx.stroke();
        // the hop's far stop, on the line
        const e = pts[pts.length - 1]; ctx.beginPath(); ctx.arc(e.x, e.y, 6 * d, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3 * d; ctx.strokeStyle = ink; ctx.stroke();
      }
      ctx.restore();
    }
    if (sn) drawSidePin(ctx, fit(sn.lat, sn.lon), d, hop ? (performance.now() % 1600) / 1600 : null);
    // the drop: a pin in the parcel's colour, breathing while a hop plays
    if (dn) { const p = fit(dn.lat, dn.lon);
      if (hop) { const k = (performance.now() % 1600) / 1600; ctx.beginPath(); ctx.arc(p.x, p.y, (12 + 12 * k) * d, 0, Math.PI * 2); ctx.globalAlpha = 0.45 * (1 - k); ctx.lineWidth = 2.5 * d; ctx.strokeStyle = destColour; ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.beginPath(); ctx.arc(p.x, p.y, 11 * d, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3 * d; ctx.strokeStyle = destColour; ctx.stroke();
      ctx.fillStyle = skin.hubRing; ctx.beginPath(); ctx.roundRect(p.x - 4.5 * d, p.y - 4.5 * d, 9 * d, 9 * d, 1.5 * d); ctx.fill(); }
    ctx.font = `700 ${Math.round(12.5 * d)}px Inter, system-ui, sans-serif`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    // a name goes to the right of its place; where two stops stand close, the later one looks for room round its own
    const put = [], hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (const n of named.values()) { const p = fit(n.lat, n.lon), txt = this.label(n.name).toUpperCase(), w = ctx.measureText(txt).width, h = 15 * d;
      const at = [[14 * d, -12 * d], [14 * d, 13 * d], [-14 * d - w, -12 * d], [-14 * d - w, 13 * d], [-w / 2, 25 * d], [-w / 2, -25 * d]].map(([x, y]) => ({ x: p.x + x, y: p.y + y - h / 2, w, h }));
      const b = at.find(q => !put.some(o => hit(q, o))) || at[0]; put.push(b);
      ctx.lineWidth = 5 * d; ctx.strokeStyle = skin.halo; ctx.strokeText(txt, b.x, b.y + h / 2); ctx.fillStyle = skin.label; ctx.fillText(txt, b.x, b.y + h / 2); }
    // the courier: on its line's pill (the number riding with it), or on foot
    if (hop && hop.kind !== 'walk' && hop.kind !== 'moped') drawPill(ctx, pos.x, pos.y, ang, this.inkOf(hop), hop.line?.mode === 'metro' ? 'M' : (hop.line?.family || hop.line?.label || ''), d);
    drawCourier(ctx, pos.x, pos.y, d);
    if (vignette) drawVignette(ctx, vignette, pos.x, pos.y, d);
    if (sn && dn && side.ways) this.drawTotals(ctx, fit, from, sn, dn, side);
    ctx.restore();
  }
  // THE TWO WAYS (v4.0): an errand is asked for, and the map shows what it costs:
  // straight to the drop, solid, and round by the errand's pin, dashed. They are
  // two plain sweeps, not a route: which tram is still the player's to work out.
  // Late is the dash in the warning colour and the word beside it, never colour alone.
  // `side`: { to, on, ways: { straight, via, late, lateVia } } (seconds are the caller's words)
  drawWays(ctx, fit, from, sn, dn, side) {
    const d = this.d || 1, a = fit(from.lat, from.lon), s = fit(sn.lat, sn.lon), z = fit(dn.lat, dn.lon), ink = this.skin.label;
    const line = (p, q, bow) => { const [mx, my] = bowed(p, q, bow); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(mx, my, q.x, q.y); };
    const stroke = (dash, col) => { ctx.setLineDash([]); ctx.strokeStyle = this.skin.paper; ctx.lineWidth = 8 * d; ctx.stroke(); ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 4.4 * d; ctx.stroke(); };
    ctx.save(); ctx.lineCap = 'round';
    if (!side.on) { line(a, z, -0.08); stroke([], ink); }
    const col = side.ways?.lateVia ? LATE_INK : SIDE_INK;
    if (!side.on) { line(a, s, 0.1); stroke([1 * d, 8 * d], col); }
    ctx.globalAlpha = side.on ? 0.75 : 1; line(s, z, 0.1); stroke([1 * d, 8 * d], col); ctx.restore();
  }
  // What each way takes, on it: the straight one's words by its middle, the long one's by the pin
  drawTotals(ctx, fit, from, sn, dn, side) {
    const d = this.d || 1, W = this.canvas.width, H = this.canvas.height, a = fit(from.lat, from.lon), s = fit(sn.lat, sn.lon), z = fit(dn.lat, dn.lon), put = [];
    ctx.save(); ctx.font = `800 ${Math.round(11 * d)}px Inter, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const taken = [a, s, z].map(p => ({ x: p.x - 12 * d, y: p.y - 12 * d, w: 24 * d, h: 24 * d }));
    const tag = (txt, p, col) => { const w = ctx.measureText(txt).width + 10 * d, h = 17 * d; let best = null;
      for (const r of [0, 20, 30, 42]) { for (let k = 0; k < 8; k++) { const x = Math.max(3 * d, Math.min(W - w - 3 * d, p.x + Math.cos(k * Math.PI / 4) * r * d - w / 2)), y = Math.max(3 * d, Math.min(H - h - 3 * d, p.y + Math.sin(k * Math.PI / 4) * r * d - h / 2)), b = { x, y, w, h };
        if (![...taken, ...put].some(o => o.x < b.x + b.w && b.x < o.x + o.w && o.y < b.y + b.h && b.y < o.y + o.h)) { best = b; break; } } if (best) break; }
      if (!best) return; put.push(best); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(best.x, best.y, w, h, 6 * d); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, best.x + w / 2, best.y + h / 2 + 0.5 * d); };
    const mid = (p, q, bow) => { const [mx, my] = bowed(p, q, bow); return { x: (p.x + 2 * mx + q.x) / 4, y: (p.y + 2 * my + q.y) / 4 }; };
    tag(side.ways.via, mid(s, z, 0.1), side.ways.lateVia ? LATE_INK : SIDE_INK); if (side.ways.straight) tag(side.ways.straight, mid(a, z, -0.08), side.ways.late ? LATE_INK : '#233d4d');
    ctx.restore(); this.tags = put;
  }
  // THE MISSION MAP (v3.17): the city with a pin where each mission starts —
  // done (filled, its best), open (pulsing at `t`), locked (a small grey dot).
  // Returns each pin's centre in CSS pixels, for a tap to find.
  drawPins({ pins, t = 0 }) {
    const { ctx, canvas, skin, net } = this, d = this.d || 1, W = canvas.width, H = canvas.height;
    const pts = pins.map(p => net.nodes.get(p.at)).filter(Boolean); if (!pts.length) return [];
    const fit = this.frame(pts, false);
    ctx.save(); ctx.clearRect(0, 0, W, H); this.ground_({ focus: new Set(), halted: null, named: new Map() });
    ctx.fillStyle = skin.paper; ctx.globalAlpha = 0.28; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;   // the network steps back behind the pins
    const out = [];
    ctx.font = `800 ${Math.round(11.5 * d)}px Inter, system-ui, sans-serif`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const order = { locked: 0, done: 1, open: 2 };
    for (const p of [...pins].sort((a, b) => order[a.state] - order[b.state])) { const n = net.nodes.get(p.at); if (!n) continue; const c = fit(n.lat, n.lon);
      const R = (p.state === 'locked' ? 10 : 13) * d;
      if (p.state === 'open') { const k = t % 1; ctx.beginPath(); ctx.arc(c.x, c.y, R + 14 * k * d, 0, Math.PI * 2); ctx.globalAlpha = 0.55 * (1 - k); ctx.lineWidth = 3 * d; ctx.strokeStyle = TOKO_CYAN; ctx.stroke(); ctx.globalAlpha = 1; }
      const ink = p.state === 'done' ? skin.hubRing : p.state === 'open' ? TOKO_CYAN : '#aab4af';
      ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, Math.PI * 2); ctx.fillStyle = p.state === 'done' ? ink : p.state === 'open' ? '#ffffff' : '#eef1ee'; ctx.fill(); ctx.lineWidth = (p.state === 'locked' ? 2 : 3) * d; ctx.strokeStyle = ink; ctx.stroke();
      ctx.fillStyle = p.state === 'done' ? '#ffffff' : ink; ctx.textAlign = 'center'; ctx.font = `800 ${Math.round((p.state === 'locked' ? 10 : 13) * d)}px Inter, system-ui, sans-serif`; ctx.fillText(p.state === 'done' ? '✓' : p.glyph || '•', c.x, c.y + 0.5 * d);
      // only the open one is named (the pins sit close in the centre; the list says the rest), left of it near the edge
      if (p.state === 'open' && p.label) { ctx.font = `800 ${Math.round(11.5 * d)}px Inter, system-ui, sans-serif`; const txt = this.label(p.label).toUpperCase(), w = ctx.measureText(txt).width, right = c.x + R + 6 * d + w < W - 6 * d;
        ctx.textAlign = right ? 'left' : 'right'; const x = right ? c.x + R + 6 * d : c.x - R - 6 * d;
        ctx.lineWidth = 5 * d; ctx.strokeStyle = skin.halo; ctx.strokeText(txt, x, c.y); ctx.fillStyle = skin.label; ctx.fillText(txt, x, c.y); ctx.textAlign = 'left'; }
      out.push({ id: p.id, x: c.x / d, y: c.y / d, state: p.state }); }
    ctx.restore(); return out;
  }
  inkOf(hop) { return this.transit.layers.find(l => l.id === hop.line?.sourceId)?.colour || '#52676d'; }
  // Everything that holds still for a hop, drawn once: paper, ground, water,
  // the quarters' names, the network (the hop's line in focus), the stops and
  // the landmarks.
  renderBase(fit, { focus, halted, named }) {
    const W = this.baseCam.W, H = this.baseCam.H, d = this.d || 1, skin = this.skin;
    if (!this.base) this.base = document.createElement('canvas');
    const b = this.base; b.width = W; b.height = H; const ctx = b.getContext('2d');
    ctx.fillStyle = skin.paper; ctx.fillRect(0, 0, W, H);
    // the ground (water and streets) on its own layer, so it can fade where the data ends
    const g = this.groundLayer || (this.groundLayer = document.createElement('canvas')); g.width = W; g.height = H; const gx = g.getContext('2d');
    this.drawWater(gx, fit);
    if (this.detail) this.drawStreets(gx, fit);
    this.fadeEdges(gx, fit, this.water?.boundingBox, 34 * d);
    this.openSea(ctx, fit, this.water?.boundingBox);
    ctx.drawImage(g, 0, 0);
    if (this.detail) this.drawDistricts(ctx, fit, named);
    // the network at half strength while a hop has a line in focus; the focused
    // line full. (transit-layers' own focus fades the rest to 28%, which is the
    // real-time board's emphasis and reads as a ghost at a hop's scale.)
    const hold = halted ? l => halted(l) : null;
    if (focus.size) {
      this.transit.draw(ctx, W, H, { fit, alpha: 0.5, lineWidth: 2.6 * d, casing: skin.paper, halted: hold, filter: l => !focus.has(l.id) });
      this.transit.draw(ctx, W, H, { fit, alpha: 0.96, lineWidth: 3.4 * d, casing: skin.paper, halted: hold, filter: l => focus.has(l.id) });
    } else this.transit.draw(ctx, W, H, { fit, alpha: 0.96, lineWidth: 3.2 * d, casing: skin.paper, halted: hold });
    // the named places: white discs with an ink ring
    ctx.lineWidth = 2 * d;
    for (const n of this.net.nodes.values()) { const p = fit(n.lat, n.lon); if (p.x < -20 || p.y < -20 || p.x > W + 20 || p.y > H + 20) continue;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4.5 * d, 0, Math.PI * 2); ctx.fillStyle = skin.hub; ctx.fill(); ctx.strokeStyle = skin.hubRing; ctx.stroke(); }
    if (this.detail && this.marks.length) drawLandmarks(ctx, this.marks, fit, this.baseCam.sc / d / M_PER_DEG, d, { minPx: 30, maxPx: 80 });
  }
  hopPath(hop) {
    const a = this.net.nodes.get(hop.from), b = this.net.nodes.get(hop.to);
    if (hop.kind !== 'ride' || !hop.line) return [[a.lat, a.lon], [b.lat, b.lon]];
    const layer = this.transit.layers.find(l => l.id === hop.line.sourceId); if (!layer?.path?.length) return [[a.lat, a.lon], [b.lat, b.lon]];
    const i = nearestIndex(layer.path, a), j = nearestIndex(layer.path, b);
    const seg = i <= j ? layer.path.slice(i, j + 1) : layer.path.slice(j, i + 1).reverse();
    return seg.length >= 2 ? seg : [[a.lat, a.lon], [b.lat, b.lon]];
  }
  // The sea, filled (sea.js), lakes on top; then the shallows — a lighter band
  // inside the shore — and a hairline coast. Without a solved sea (a water
  // pack sea.js cannot close) it falls back to the old shaded band.
  drawWater(ctx, fit) {
    const src = this.water; if (!src) return; const skin = this.skin, d = this.d || 1;
    const path = new Path2D(), add = (pts, close) => { pts.forEach(([lat, lon], i) => { const p = fit(lat, lon); i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y); }); if (close) path.closePath(); };
    if (this.sea?.sea.length) for (const ring of [...this.sea.sea, ...this.sea.islands]) add(ring, true);
    const lakes = new Path2D(); for (const a of src.areas || []) if (a.shape?.length > 2) a.shape.forEach(([lat, lon], i) => { const p = fit(lat, lon); i ? lakes.lineTo(p.x, p.y) : lakes.moveTo(p.x, p.y); });
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (this.sea?.sea.length) { ctx.fillStyle = skin.waterFill; ctx.fill(path, 'evenodd'); }
    ctx.fillStyle = skin.waterFill; ctx.fill(lakes);
    const coast = new Path2D(); for (const e of src.edges || []) (e.shape || []).forEach(([lat, lon], i) => { const p = fit(lat, lon); i ? coast.lineTo(p.x, p.y) : coast.moveTo(p.x, p.y); });
    if (this.sea?.sea.length) {
      ctx.save(); ctx.clip(path, 'evenodd'); ctx.strokeStyle = mix(skin.waterFill, skin.paper, 0.38); ctx.lineWidth = 14 * d; ctx.stroke(coast); ctx.restore();
    } else { ctx.strokeStyle = skin.waterFill; ctx.lineWidth = 18 * d; ctx.stroke(coast); }
    ctx.strokeStyle = skin.waterEdge || skin.water; ctx.lineWidth = 1.3 * d; ctx.stroke(coast); ctx.stroke(lakes);
    ctx.restore();
  }
  // The streets, as a whisper: the real ones in the centre, HSL's corridors
  // beyond — ground.js keeps the two from drawing one street twice.
  drawStreets(ctx, fit) {
    const d = this.d || 1, road = this.skin.road || {}, W = this.baseCam.W, H = this.baseCam.H;
    const tiers = [['minor', 1.3], ['mid', 2.3], ['major', 3.4]];
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [tier, w] of tiers) {
      const p = new Path2D(); let any = false;
      for (const r of this.streets) { if (r.tier !== tier) continue; const sh = r.shape || []; if (sh.length < 2) continue;
        const a = fit(sh[0][0], sh[0][1]), z = fit(sh[sh.length - 1][0], sh[sh.length - 1][1]);
        if (Math.max(a.x, z.x) < -200 || Math.min(a.x, z.x) > W + 200 || Math.max(a.y, z.y) < -200 || Math.min(a.y, z.y) > H + 200) continue;
        sh.forEach(([lat, lon], i) => { const q = fit(lat, lon); i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y); }); any = true; }
      if (!any) continue;
      ctx.strokeStyle = road[tier] || road.minor || '#e4dfd3'; ctx.lineWidth = w * d; ctx.stroke(p);
    }
    ctx.restore();
  }
  // The quarters' names, quiet and spaced, where they do not sit on a name
  // the hop needs or on each other.
  drawDistricts(ctx, fit, named) {
    const d = this.d || 1, W = this.baseCam.W, H = this.baseCam.H, list = this.ground?.districtsFor?.('stop') || [];
    const keep = [...named.values()].map(n => fit(n.lat, n.lon)), placed = [];
    ctx.save(); ctx.font = `600 ${Math.round(10 * d)}px Inter, system-ui, sans-serif`; ctx.letterSpacing = `${2.2 * d}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = this.skin.district || this.skin.labelDim; ctx.globalAlpha = 0.85;
    for (const q of list) { const at = labelAt(q); if (!at) continue; const p = fit(at[0], at[1]), txt = String(q.name).toUpperCase(), w = ctx.measureText(txt).width;
      if (p.x - w / 2 < 8 * d || p.x + w / 2 > W - 8 * d || p.y < 60 * d || p.y > H - 40 * d) continue;
      if (keep.some(k => Math.abs(k.x + 60 * d - p.x) < w / 2 + 70 * d && Math.abs(k.y - 12 * d - p.y) < 22 * d)) continue;
      if (placed.some(o => Math.abs(o.x - p.x) < (o.w + w) / 2 + 10 * d && Math.abs(o.y - p.y) < 22 * d)) continue;
      ctx.fillText(txt, p.x, p.y); placed.push({ x: p.x, y: p.y, w }); }
    ctx.restore();
  }
  // Where the data stops inside the frame, the ground fades rather than ending
  // on a ruled line (the water and corridor packs stop at 24.995 E).
  // SOUTH OF THE DATA IS OPEN SEA (v4.2): the pack stops off Hernesaari, and a board that had to show
  // Katajanokka and Kamppi together on a phone was blank paper for its lower third. It is water from there
  // down, the whole width, coming in as the data goes out.
  openSea(ctx, fit, box) {
    if (!box || !this.sea?.sea.length) return; const { W, H } = this.baseCam, F = 34 * (this.d || 1), y = fit(box.s, box.w).y; if (y - F >= H) return;
    const g = ctx.createLinearGradient(0, y - F, 0, y + F / 2); g.addColorStop(0, this.skin.waterFill + '00'); g.addColorStop(1, this.skin.waterFill);
    ctx.fillStyle = g; ctx.fillRect(0, y - F, W, H - y + F);
  }
  fadeEdges(ctx, fit, box, F) {
    if (!box) return; const W = this.baseCam.W, H = this.baseCam.H;
    const nw = fit(box.n, box.w), se = fit(box.s, box.e);
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    const band = (x0, y0, x1, y1, rx, ry, rw, rh) => { if (rw <= 0 || rh <= 0) return; const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); };
    if (nw.y > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, nw.y); band(0, nw.y, 0, nw.y + F, 0, nw.y, W, F); }
    if (se.y < H) { ctx.fillStyle = '#000'; ctx.fillRect(0, se.y, W, H - se.y); band(0, se.y, 0, se.y - F, 0, se.y - F, W, F); }
    if (nw.x > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, nw.x, H); band(nw.x, 0, nw.x + F, 0, nw.x, 0, F, H); }
    if (se.x < W) { ctx.fillStyle = '#000'; ctx.fillRect(se.x, 0, W - se.x, H); band(se.x, 0, se.x - F, 0, se.x - F, 0, F, H); }
    ctx.restore();
  }
}

// the errand's own colour and shape (v4.0): a violet diamond, never mistaken for the
// drop's round pin; and the colour of late
export const SIDE_INK = '#6b3fa0', LATE_INK = '#a13d1d';
const bowed = (p, q, k) => [(p.x + q.x) / 2 - (q.y - p.y) * k, (p.y + q.y) / 2 + (q.x - p.x) * k];
function drawSidePin(ctx, p, d, k = null) {
  const di = r => { ctx.beginPath(); ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r, p.y); ctx.closePath(); };
  ctx.save(); ctx.lineJoin = 'round';
  if (k != null) { di((13 + 12 * k) * d); ctx.globalAlpha = 0.45 * (1 - k); ctx.lineWidth = 2.5 * d; ctx.strokeStyle = SIDE_INK; ctx.stroke(); ctx.globalAlpha = 1; }
  di(13 * d); ctx.fillStyle = SIDE_INK; ctx.fill(); ctx.lineWidth = 2.6 * d; ctx.strokeStyle = '#ffffff'; ctx.stroke(); di(4.6 * d); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
}
const trace = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); };

function alongPath(pts, t) {
  if (pts.length < 2) return { p: pts[0], a: 0, i: 0 };
  const seg = []; let total = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); total += l; }
  let goal = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < seg.length; i++) { if (goal <= seg[i] || i === seg.length - 1) { const f = seg[i] ? Math.min(1, goal / seg[i]) : 0, a = pts[i], b = pts[i + 1];
      return { p: { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }, a: Math.atan2(b.y - a.y, b.x - a.x), i }; } goal -= seg[i]; }
  return { p: pts[pts.length - 1], a: 0, i: pts.length - 1 };
}

// The pill (bible §6): the vehicle, in its line's ink, lying along the line,
// with the line's number on its tail so the courier on its nose never covers it.
function drawPill(ctx, x, y, ang, ink, label, d) {
  const L = 52 * d, R = 12 * d, back = Math.cos(ang) < 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = 'rgba(15,20,24,.18)'; ctx.beginPath(); ctx.roundRect(-L + 12 * d, -R + 3 * d, L, 2 * R, R); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-L + 12 * d - 2 * d, -R - 2 * d, L + 4 * d, 2 * R + 4 * d, R + 2 * d); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(-L + 12 * d, -R, L, 2 * R, R); ctx.fillStyle = ink; ctx.fill();
  if (label) { ctx.translate(-L / 2 - 2 * d, 0); if (back) ctx.rotate(Math.PI);
    ctx.fillStyle = '#ffffff'; ctx.font = `800 ${Math.round(13 * d)}px Inter, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 0.5 * d); }
  ctx.restore();
}

// The courier (art bible §3): Toko cyan, a white ring, a white parcel, an ink
// edge and a soft shadow — the only cyan-filled thing on the board.
export function drawCourier(ctx, x, y, d = 1) {
  const r = 10 * d; ctx.save();
  ctx.fillStyle = 'rgba(15,20,24,.22)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.9, r * 0.95, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r + 1.6 * d, 0, Math.PI * 2); ctx.fillStyle = '#15262b'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r - 2.6 * d, 0, Math.PI * 2); ctx.fillStyle = TOKO_CYAN; ctx.fill();
  const s = r * 0.78; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(x - s / 2, y - s / 2, s, s, 1.6 * d); ctx.fill();
  ctx.restore();
}
