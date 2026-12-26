#!/usr/bin/env node
/**
 * build-night-places.mjs — the places a Night Shift fight stands in, as data.
 *
 * The web is the original (PORTING.md §1). `web/crew-run/layouts.js` says what
 * every place is and `web/crew-run/locations.js` builds exactly that; this
 * script does the same arithmetic in Node and writes the answer down, so
 * `scenes/night_place.gd` only puts things where the file says. A wall that
 * moves in layouts.js moves in both games.
 *
 *   node tools/build-night-places.mjs           write data/night-places.json + data/night/
 *   node tools/build-night-places.mjs --check   fail if either has drifted
 *
 * The kit and its two textures are COPIED, byte for byte, and only after they
 * match `kallio-kit-v02.manifest.json`, the register the web page checks too.
 *
 * What layouts.js does not hold (the colours, the lamps' strength, the shape of
 * the tram) lives inside locations.js as code, so it is transcribed below. The
 * files it was read from are pinned by hash: when one moves, this prints a NOTE
 * naming it, because the numbers here may be the old ones.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAYOUTS, lay, facing, footprint } from '../../web/crew-run/layouts.js';
import { EDGES } from '../../web/fight-module/cover-edges.js';

const here = dirname(fileURLToPath(import.meta.url));
const godotRoot = resolve(here, '..');
const web = resolve(godotRoot, '..', 'web');
const assets = resolve(web, 'crew-run', 'assets');
const OUT = resolve(godotRoot, 'data', 'night-places.json');
const OUT_DIR = resolve(godotRoot, 'data', 'night');
const MANIFEST = 'kallio-kit-v02.manifest.json';
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** Where the transcribed numbers were read, and what those files were then. */
const READ_FROM = {
  'crew-run/locations.js': '0243f45a4fe5cb86c28ec61ef14a3b24bd8c6e8013d743bc57a83bcd3e3e8ef0',
  'crew-run/weathered-material.js': 'cdde3a99ae08294a0b70ae30f81ded350c93fd83e1c11dc4b9ba35d9a23a9262',
  'bear-path/development-look.js': '25ff8e0511383a3ae95253d72ccf9440f7101df3b08825e6f8f7a2b629e5d1dd',
  'bear-path/rain-surface.js': 'dd2f87bce3ae0ca28c8f44b41c3a2acd0d5f05fa82cbb1c3a99ce6ddc0b96318',
  'bear-path/planar-reflection.js': 'e162a097b6b04982b1d402d6b3f0a130379f4dbe0042744e21cc1a937f8db7ca',
};

// ---- small arithmetic -------------------------------------------------------

const round = (n) => (Number.isFinite(n) ? +n.toFixed(5) : n);
const tidy = (v) => (Array.isArray(v) ? v.map(tidy)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)]))
    : typeof v === 'number' ? round(v) : v);
/** three.js keeps colours linear; a hex literal is sRGB. */
const linear = (hex) => {
  const n = typeof hex === 'string' ? parseInt(hex.slice(1), 16) : hex;
  return [n >> 16 & 255, n >> 8 & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
};
const times = (a, b) => a.map((v, i) => v * (Array.isArray(b) ? b[i] : b));

// ---- the kit ----------------------------------------------------------------

const manifest = JSON.parse(readFileSync(resolve(assets, MANIFEST), 'utf8'));
for (const entry of manifest.files) {
  const bytes = readFileSync(resolve(assets, entry.file));
  if (bytes.length !== entry.bytes || sha(bytes) !== entry.sha256) {
    console.error(`KIT MISMATCH: web/crew-run/assets/${entry.file} is not the file ${MANIFEST} registers.`);
    process.exit(1);
  }
}
const glbName = manifest.files.find((f) => f.file.endsWith('.glb')).file;
const glb = readFileSync(resolve(assets, glbName));
const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)));

/** Every material of the set, resolved to what locations.js leaves it as. */
function materials(yard) {
  const out = {};
  for (const m of gltf.materials) {
    const pbr = m.pbrMetallicRoughness;
    const strength = m.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1;
    out[m.name] = {
      colour: pbr.baseColorFactor.slice(0, 3), rough: pbr.roughnessFactor ?? 1, metal: pbr.metallicFactor ?? 1,
      emit: times(m.emissiveFactor ?? [0, 0, 0], strength),
    };
  }
  const set = (name, more) => Object.assign(out[name], more);
  for (const name of ['plaster', 'stone', 'brick']) set(name, { map: true, rough: 0.79, wear: 'masonry' });
  for (const name of ['green', 'iron']) set(name, { wear: 'paint' });
  set('plaster', { colour: linear(0xc3b9a2) });
  set('stone', { colour: linear(0x858e89), rough: 0.68 });
  set('brick', { colour: linear(yard ? 0x967760 : 0x9a8674) });
  set('iron', { rough: 0.38 });
  set('lit', { emit: times(linear(0xffb75e), 0.75) });
  set('window_lit', { emit: times(linear(0xffba70), 0.85) });
  // The set's own, which carry no kit texture and no wear.
  const plain = (name, hex, rough = 0.7, metal = 0, emit = [0, 0, 0]) => { out[name] = { colour: linear(hex), rough, metal, emit }; };
  plain('roof', 0x3b454a, 0.58, 0.2);
  plain('asphalt', 0x22292c, 0.5);
  plain('rail', 0x2d3436, 0.45, 0.35);
  plain('tram_green', 0x315a4b);
  plain('tram_cream', 0xd0b87e);
  plain('pane', 0x987848, 1, 0, times(linear(0xc08b43), 0.8));
  plain('tram_dark', 0x152b32);
  plain('water', 0x16313b, 0.32);
  plain('hull', 0x3a2220, 0.6);
  plain('gunwale', 0xc9bfa6);
  plain('deck', 0x4b4136);
  plain('house', 0xb8b2a2);
  plain('lamp_head', 0xffd59a, 0.7, 0, times(linear(0xffc070), 1.4));
  plain('sign_body', 0x1b1416, 0.6, 0.3);
  plain('plinth', 0xffffff, 0.86);
  plain('plinth_cut', 0x1d2226, 0.95);
  plain('glass_shard', 0xcfe4ec, 0.08, 0.15, times(linear(0x5d7a84), 0.25));
  plain('bottle', 0x2f6b3a, 0.15, 0, times(linear(0x163a1d), 0.4));
  return out;
}

/**
 * The web photographs its own set once at load and lights the set with it. A
 * script with no renderer cannot, so this is that photograph measured: the
 * light arriving at a surface facing any way, as a mean and a slope along x, y
 * and z (irradiance over pi, linear). Read off the running page on 2026-12-23
 * with the web's own probe camera at (0, 1.4, -1.4).
 */
const PROBE = {
  courtyard: { mean: [0.02474, 0.02141, 0.01918], x: [-0.00697, -0.00333, -0.00024], y: [0.0066, 0.0023, 0.00002], z: [-0.0225, -0.01163, -0.00384] },
  street: { mean: [0.0207, 0.02142, 0.02146], x: [-0.00183, -0.00109, -0.00042], y: [-0.00015, -0.0027, -0.00303], z: [-0.0182, -0.00997, -0.00304] },
  yard: { mean: [0.01763, 0.01903, 0.01888], x: [-0.00281, -0.00087, 0.00047], y: [0.00156, -0.00013, -0.00053], z: [-0.01473, -0.01062, -0.00438] },
  quay: { mean: [0.01769, 0.01908, 0.01901], x: [-0.00291, -0.00104, 0.00018], y: [0.00214, 0.00019, -0.00032], z: [-0.01791, -0.01187, -0.0044] },
};

/** The same photograph when real people stand in the place, because the web then
 *  turns its lights up (below). Measured the same day by reading that camera's
 *  six pictures back; it finds the numbers above again to within 0.007. */
const PROBE_PEOPLE = {
  courtyard: { mean: [0.03128, 0.02746, 0.02323], x: [-0.00792, -0.00436, -0.00092], y: [0.00596, 0.00167, -0.00005], z: [-0.02651, -0.01553, -0.00678] },
  street: { mean: [0.03491, 0.0345, 0.03154], x: [0.00316, 0.00257, 0.00211], y: [-0.00535, -0.00985, -0.01079], z: [-0.01451, -0.01116, -0.00703] },
  yard: { mean: [0.02308, 0.02492, 0.02273], x: [-0.00054, -0.00001, 0.00042], y: [-0.0013, -0.00216, -0.00134], z: [-0.01894, -0.01593, -0.00819] },
  quay: { mean: [0.02197, 0.02398, 0.02252], x: [-0.00161, -0.00065, 0.00022], y: [-0.00113, -0.00207, -0.00131], z: [-0.01797, -0.01428, -0.00711] },
};

/** What every place shares: the sky, the moon and the air. */
const LOOK = {
  background: '#0c1922', fog: '#173040', fog_from: 22, fog_to: 50, exposure: 1.02,
  sky: times(linear(0xa4bfd0), 0.94), ground: times(linear(0x344343), 0.94),
  moon: { from: [-5, 11, 6], colour: '#b9d4e1', intensity: 1.14 },
  // three's spot cone: angle .95 rad, the outer 85% of it a soft edge.
  spot: { range: 19, decay: 1.6, angle: 0.95, penumbra: 0.85 },
  rear: { colour: '#ffbd73', intensity: 24, range: 9, decay: 2 },
  // What is different when real people stand in it (locations.js, opts.people).
  people: {
    sky: times(linear(0xa4bfd0), 1.25), ground: times(linear(0x344343), 1.25), moon: 1.7, reach: 21, lamp: 46, shadowed_lamp: 58,
  },
  glow: 0.65, sign_glow: 0.85, sign_spill: 0.42,
  floor: { colour: linear(0x3b474a), rough: 0.7, tile: [46, 50] },
  paving: { colour: linear(0x5d727e), centre: [0, -0.5], size: [20, 26], repeat: [4.2, 5.6] },
};

// ---- one place --------------------------------------------------------------

const PLINTH = 0.9, STACK = 0.74;
const CAP = { facade_bay: 0.63, facade_bay_b: 0.63, archway: 1.21 };

function place(id) {
  const layout = LAYOUTS[id], yard = id === 'yard' || id === 'quay';
  // A record is what the cutaway lifts: a run, or a run and those `with` it.
  const lifts = [], owner = {};
  const kit = [], boxes = [], roofs = [], chimneys = [], pieces = [], flats = [], cylinders = [];
  const put = (motif, x, y, z, rotation = 0, lift = -1) => kit.push({ motif, at: [x, y, z], turn: rotation, lift });
  const box = (mat, lift, x0, x1, y0, y1, z0, z1, more = {}) => boxes.push({ mat, lift, box: [x0, x1, y0, y1, z0, z1], ...more });

  for (const spec of layout.runs) {
    let lift = spec.with === undefined ? -1 : owner[spec.with];
    if (lift === -1) {
      lift = lifts.length;
      lifts.push({ id: spec.id, normal: facing(spec.rotation), low: !!spec.low, tint: spec.tint ?? [1, 1, 1], modules: [] });
    }
    owner[spec.id] = lift;
    for (const m of lay(spec).placed) {
      for (let k = 0; k < (spec.stack ?? 1); k++) {
        lifts[lift].modules.push(kit.length);
        put(m.name, m.x, k * STACK, m.z, m.rotation, lift);
      }
      // The zinc coping over the cornice. Runs turn by quarters, so a turned
      // box is still a box along the axes.
      const front = CAP[m.name];
      if (front !== undefined) {
        const half = (m.to - m.from) / 2, c = Math.cos(m.rotation), s = Math.sin(m.rotation), xs = [], zs = [];
        for (const lx of [-half, half]) for (const lz of [-0.39, front]) { xs.push(m.x + lx * c + lz * s); zs.push(m.z - lx * s + lz * c); }
        box('roof', lift, Math.min(...xs), Math.max(...xs), 6.43, 6.52, Math.min(...zs), Math.max(...zs));
      }
    }
    for (const [name, x, y, z, r] of spec.hangs ?? []) put(name, x, y, z, r, lift);
  }

  for (const b of layout.blocks) {
    const [x0, x1, z0, z1, y0, y1] = b.box, lift = owner[b.run] ?? -1;
    box(b.stone ? 'stone' : 'plaster', lift, x0, x1, y0, y1, z0, z1);
    if (!b.ridge) continue;
    const along = b.ridge === 'x', top = y1 + 1.7, c = along ? (z0 + z1) / 2 : (x0 + x1) / 2;
    const q = [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], ...(along ? [[x0, top, c], [x1, top, c]] : [[c, top, z0], [c, top, z1]])];
    const tri = along ? [3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5] : [0, 3, 5, 0, 5, 4, 2, 1, 4, 2, 4, 5, 1, 0, 4, 3, 2, 5];
    roofs.push({ lift, points: tri.map((i) => q[i]) });
    const length = along ? x1 - x0 : z1 - z0;
    for (const f of length > 7 ? [0.27, 0.71] : [0.5]) {
      const at = (along ? x0 : z0) + length * f;
      chimneys.push({ lift, at: along ? [at, top + 0.55, c + 0.35] : [c + 0.35, top + 0.55, at] });
    }
  }

  // The plinths a lifted run leaves: its modules' footprints and the buildings
  // behind it that stand on the ground.
  const plinths = [];
  const plinth = (lift, [x0, x1, z0, z1]) => plinths.push({
    lift, box: [x0, x1, z0, z1], height: PLINTH + (plinths.length % 5) * 0.003, colour: times(times(linear(0xc3b9a2), lifts[lift].tint), 0.78),
  });
  for (const spec of layout.runs) for (const m of lay(spec).placed) plinth(owner[spec.id], footprint(m.name, m.x, m.z, m.rotation));
  for (const b of layout.blocks) if (b.run && !b.box[4]) plinth(owner[b.run], b.box.slice(0, 4));

  for (const [name, x, y, z, r] of layout.props) put(name, x, y, z, r);
  for (const [x, z, r] of layout.planters) put('planter', x, 0, z, r);
  for (const [x, z] of layout.litter) put('ground_litter', x, 0, z, x * 0.4);
  for (const [name, x, y, z, r] of layout.common ?? []) put(name, x, y, z, r);

  const piece = (mat, x, y, z, w, h, d, more = {}) => pieces.push({ mat, at: [x, y, z], size: [w, h, d], ...more });
  const flat = (mat, x0, x1, z0, z1, y, more = {}) => flats.push({ mat, rect: [x0, x1, z0, z1], y, ...more });
  if (layout.road) {
    const { z0, z1 } = layout.road, on = { ground: true };
    flat('asphalt', -32, 32, z0, z1, 0.012);
    for (const z of [z0, z1]) box('stone', -1, -32, 32, 0, 0.14, z - 0.12, z + 0.12, on);
    for (const zt of layout.rails ?? []) for (const dz of [-0.72, 0.72]) piece('rail', 0, 0.03, zt + dz, 64, 0.035, 0.07, on);
    if (layout.tram) {
      const { x: tx, z: tz } = layout.tram;
      piece('tram_green', tx, 0.88, tz, 7.1, 1.55, 1.6); piece('tram_cream', tx, 1.9, tz, 7.1, 0.35, 1.6); piece('rail', tx, 2.13, tz, 7.2, 0.12, 1.7);
      for (let n = 0; n < 7; n++) {
        const x = tx - 2.9 + n * 0.94;
        for (const side of [1, -1]) {
          piece('tram_dark', x, 1.53, tz + side * 0.82, 0.81, 0.92, 0.04);
          piece(n === 0 || n === 6 ? 'tram_dark' : 'pane', x, 1.53, tz + side * 0.845, 0.66, 0.74, 0.025);
        }
      }
      piece('tram_cream', tx, 0.8, tz + 0.82, 6.8, 0.055, 0.04);
      for (const x of [tx - 2.4, tx + 2.4]) piece('tram_dark', x, 0.24, tz, 0.6, 0.4, 1.2);
      piece('rail', tx + 0.24, 3.1, tz, 1, 0.04, 0.1); piece('rail', tx, 2.62, tz, 0.04, 0.95, 0.04);
    }
  }
  const streaks = [];
  if (layout.quay) {
    const q = layout.quay, on = { ground: true };
    flat('water', q.edge, q.edge + 80, q.z0 - 20, q.z1 + 20, -1.05);
    const qz0 = q.back ?? q.z0;
    box('stone', -1, q.edge - 0.15, q.edge + 0.15, -1.3, 0, qz0, q.z1); box('stone', -1, q.edge - 0.35, q.edge + 0.2, 0, 0.16, qz0, q.z1, on);
    if (q.back !== undefined) {
      // The corner of water behind the board (web v4.121).
      flat('water', q.side, q.edge, q.z0 - 20, q.back, -1.05);
      box('stone', -1, q.side - 0.15, q.edge + 0.15, -1.3, 0, q.back - 0.15, q.back + 0.15); box('stone', -1, q.side - 0.2, q.edge - 0.35, 0, 0.16, q.back - 0.2, q.back + 0.35, on);
      box('stone', -1, q.side - 0.15, q.side + 0.15, -1.3, 0, q.z0, q.back - 0.15); box('stone', -1, q.side - 0.35, q.side + 0.2, 0, 0.16, q.z0, q.back - 0.2, on);
      for (const x of q.bollardsBack ?? []) cylinders.push({ mat: 'rail', at: [x, 0.39, q.back + 0.12], top: 0.15, bottom: 0.19, height: 0.46, sides: 10, shadow: true });
    }
    if (q.tug) {
      // The tug, plainly: the web's own (crew-run/things.js) has a curved hull,
      // tyres and a captain, and none of those are here yet.
      const [x, z] = q.tug, r = 3.4 / Math.sqrt(3), bow = x - 3.4;
      piece('hull', (bow + x + 5.4) / 2, -0.33, z, x + 5.4 - bow, 1.86, 3.4); piece('gunwale', (bow + x + 5.4) / 2, 0.62, z, x + 5.4 - bow, 0.1, 3.46); piece('deck', (bow + x + 5.4) / 2, 0.66, z, x + 5.2 - bow, 0.06, 3.1);
      cylinders.push({ mat: 'hull', at: [bow - 0.4 * r, -0.27, z], top: r, bottom: r, height: 1.98, sides: 3, turn: [0, Math.PI * 1.5, 0], scale: [1, 1, 0.9] });
      piece('house', x + 0.55, 1.25, z, 4.3, 1.1, 2.25); piece('tram_green', x + 0.55, 1.84, z, 4.5, 0.09, 2.45); piece('house', x - 0.45, 2.15, z, 1.9, 0.6, 1.85); piece('pane', x - 0.45, 2.71, z, 1.74, 0.52, 1.7); piece('house', x - 0.45, 3.02, z, 1.9, 0.12, 1.85); piece('tram_green', x - 0.45, 3.12, z, 2.2, 0.09, 2.15);
      for (const dx of [-1.05, -0.15, 0.75, 1.65]) piece('pane', x + dx, 1.24, z + 1.13, 0.3, 0.3, 0.03);
      for (const dx of [-0.76, -0.14]) piece('house', x + dx, 2.71, z + 0.86, 0.09, 0.54, 0.04);
      cylinders.push({ mat: 'hull', at: [x + 1.55, 2.45, z], top: 0.36, bottom: 0.36, height: 1.15, sides: 14 }); piece('rail', x - 0.1, 4.05, z, 0.09, 1.8, 0.09);
    }
    for (const z of q.bollards ?? []) cylinders.push({ mat: 'rail', at: [q.edge - 0.12, 0.39, z], top: 0.15, bottom: 0.19, height: 0.46, sides: 10, shadow: true });
    const fx0 = layout.floor?.[0] ?? -23;
    for (const zt of q.rails ?? []) for (const dz of [-0.72, 0.72]) piece('rail', (fx0 + q.edge) / 2, 0.03, zt + dz, q.edge - fx0, 0.035, 0.07, on);
    if (q.boat) {
      const { x, z, beam, length } = q.boat, top = 0.12, bow = z - length / 2, hz = z + length * 0.3, r = beam / Math.sqrt(3);
      piece('hull', x, (top - 1.2) / 2, z, beam, top + 1.2, length); piece('gunwale', x, top + 0.05, z, beam + 0.06, 0.1, length + 0.02); piece('deck', x, top + 0.12, z, beam - 0.3, 0.04, length - 0.3);
      cylinders.push({ mat: 'hull', at: [x, (top - 1.2) / 2, bow - 0.45 * r], top: r, bottom: r, height: top + 1.2, sides: 3, turn: [0, Math.PI, 0], scale: [1, 1, 0.9] });
      piece('house', x, top + 0.85, hz, beam * 0.62, 1.5, length * 0.2); piece('deck', x, top + 1.64, hz, beam * 0.7, 0.08, length * 0.22);
      for (const s of [1, -1]) for (const n of [-1, 1]) piece('pane', x + s * (beam * 0.31 + 0.01), top + 1.05, hz + n * length * 0.05, 0.02, 0.42, length * 0.06);
      piece('rail', x, top + 2.6, z - length * 0.12, 0.1, 5, 0.1);
      for (const zb of [bow + 1.2, z + length / 2 - 1.2]) {
        const dx = x - beam / 2 - (q.edge - 0.12);
        piece('rail', (x - beam / 2 + q.edge - 0.12) / 2, 0.35, zb, Math.hypot(dx, 0.6), 0.03, 0.03, { tilt: Math.atan2(-0.3, dx) });
      }
    }
    if (q.pier) box('stone', -1, q.pier[0], q.pier[1], -1.3, 0.4, q.pier[2], q.pier[3]);
    for (const [px, pz] of q.posts ?? []) {
      piece('rail', px, 2.1, pz, 0.12, 4.2, 0.12); piece('rail', px + 0.25, 4.15, pz, 0.6, 0.08, 0.08); piece('lamp_head', px + 0.52, 4.02, pz, 0.34, 0.18, 0.3);
      streaks.push([q.edge + 3.6 - 3.25, q.edge + 3.6 + 3.25, pz - 0.45, pz + 0.45, -1.03]);
    }
  }

  const lamps = layout.lamps.map(([x, y, z, r, run], i) => {
    const lift = owner[run] ?? -1;
    put('lamp', x, y, z, r, lift);
    return {
      at: [x + (r ? 0.5 : 0), y, z + (r ? 0 : 0.55)], toward: [x * 0.2, 0, z * 0.22],
      colour: i === 1 ? '#9bc4d2' : '#ffc481', intensity: i === 2 ? 30 : 24, shadow: i === 2,
      glow: [x + (r ? 0.36 : 0), y - 0.12, z + (r ? 0 : 0.36)], lift,
    };
  });

  const signs = (layout.signs ?? []).map(([text, run, x, y, z, r, colour, w, blade, flicker]) => {
    const h = blade ? 0.58 : w > 2.2 ? 0.66 : 0.52, out = blade ? 0 : 1.1;
    return {
      text, lift: owner[run] ?? -1, at: [x, y, z], turn: r, colour, tint: linear(colour), size: [w, h], blade: !!blade, flicker: !!flicker,
      glow: { off: blade ? 0 : 0.25, size: [w * 2.2, h * 4] },
      spill: { at: [x + Math.sin(r) * out, 0.03, z + Math.cos(r) * out], turn: r, size: [blade ? 2.2 : w * 1.8, 2.2] },
    };
  });

  const [fx0, fx1, fz0, fz1] = layout.floor ?? [-23, 23, -25, 25];
  const [pw, pd] = LOOK.paving.size, [px, pz] = LOOK.paving.centre;
  return {
    kit, lifts, boxes, roofs, chimneys, pieces, flats, cylinders, streaks, plinths, lamps, signs,
    rear: layout.rear ?? [yard ? 1 : 0, 2.5, yard ? -7.1 : -8],
    wisps: [layout.rear?.[0] ?? (yard ? 1 : 0), 0.4, yard ? -6.8 : -6.5],
    floor: [fx0, fx1, fz0, fz1], floor_more: layout.floorMore ?? [],
    // The wet paving stops where the ground does.
    paving: [px - pw / 2, layout.floor ? Math.min(px + pw / 2, layout.floor[1]) : px + pw / 2, layout.floor ? Math.max(pz - pd / 2, layout.floor[2]) : pz - pd / 2, pz + pd / 2],
    probe: PROBE[id], probe_people: PROBE_PEOPLE[id], materials: materials(yard), aftermath: aftermath(layout, owner),
  };
}

/** What earlier fights leave, from the same seeds the web rolls. */
function aftermath(layout, owner) {
  const after = layout.aftermath, seeded = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const [run, x0, z0, x1, z1, y] = after.tape;
  const tape = { lift: owner[run] ?? -1, from: [x0, y, z0], to: [x1, y, z1], sag: 0.14, half: 0.035, repeat: Math.hypot(x1 - x0, z1 - z0) / 1.6 };
  const glass = after.glass.map(([gx, gz]) => {
    const rnd = seeded(Math.round(gx * 97 + gz * 13)), shards = [];
    for (let i = 0; i < 16; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.55, cx = gx + Math.cos(a) * d, cz = gz + Math.sin(a) * d, s = 0.04 + rnd() * 0.08, b = rnd() * Math.PI * 2;
      for (let k = 0; k < 3; k++) { const q = b + k * 2.1 + rnd() * 0.5; shards.push([cx + Math.cos(q) * s, 0.012, cz + Math.sin(q) * s]); }
    }
    return { shards, neck: { mat: 'bottle', at: [gx + 0.2, 0.04, gz - 0.1], top: 0.03, bottom: 0.04, height: 0.2, sides: 8, turn: [0, rnd() * Math.PI, Math.PI / 2] } };
  });
  const [sx, sz] = after.stain, rnd = seeded(Math.round(sx * 31 + sz * 7)), blots = [];
  for (let i = 0; i < 9; i++) blots.push([(40 + rnd() * 48) / 128, (40 + rnd() * 48) / 128, (12 + rnd() * 26) / 128]);
  return { tape, glass, stain: { at: [sx, 0.014, sz], size: 1.2, blots } };
}

// ---- write or check ---------------------------------------------------------

const PLACES = ['courtyard', 'street', 'yard', 'quay'];
const out = tidy({
  _generated: 'godot/tools/build-night-places.mjs from web/crew-run/layouts.js — do not edit',
  kit: glbName, plaster: 'painted-plaster-v01.png', setts: 'painted-setts-v01.png',
  motifs: manifest.motifs, edges: EDGES, look: LOOK,
  places: Object.fromEntries(PLACES.map((id) => [id, place(id)])),
});
const json = JSON.stringify(out);

const unknown = PLACES.flatMap((id) => out.places[id].kit.filter((k) => !manifest.motifs.includes(k.motif)).map((k) => `${id}: ${k.motif}`));
if (unknown.length) {
  console.error(`MISSING MOTIF: not in ${MANIFEST}: ${[...new Set(unknown)].join(', ')}`);
  process.exit(1);
}
for (const [file, was] of Object.entries(READ_FROM)) {
  if (sha(readFileSync(resolve(web, file))) !== was) console.log(`NOTE: web/${file} has changed since its numbers were transcribed here. Re-read it, then update READ_FROM.`);
}

const stale = manifest.files.filter((f) => {
  const copy = resolve(OUT_DIR, f.file);
  return !existsSync(copy) || sha(readFileSync(copy)) !== f.sha256;
});
const changed = !existsSync(OUT) || readFileSync(OUT, 'utf8') !== json;

if (process.argv.includes('--check')) {
  if (changed) {
    console.error('DRIFT: data/night-places.json is stale (layouts.js or this script changed). Run: node tools/build-night-places.mjs');
    process.exit(1);
  }
  if (stale.length) {
    console.error(`DRIFT: data/night/ is missing or stale (${stale.map((f) => f.file).join(', ')}). Run: node tools/build-night-places.mjs`);
    process.exit(1);
  }
  console.log(`NIGHT PLACES OK: ${PLACES.length} places match web/crew-run/layouts.js, ${manifest.files.length} kit files match the register.`);
} else {
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT, json);
  for (const f of stale) copyFileSync(resolve(assets, f.file), resolve(OUT_DIR, f.file));
  console.log(`wrote data/night-places.json  (${(json.length / 1024).toFixed(1)} KB)`);
  for (const id of PLACES) {
    const p = out.places[id];
    console.log(`  ${id.padEnd(9)} ${p.kit.length} kit pieces · ${p.lifts.length} liftable runs · ${p.boxes.length} blocks · ${p.signs.length} signs · ${p.lamps.length} lamps`);
  }
  console.log(`copied ${stale.length} of ${manifest.files.length} kit files into data/night/`);
}
