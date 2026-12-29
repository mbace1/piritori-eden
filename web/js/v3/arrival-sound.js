// What the arrival sounds like (Act I v4.123): rain, the 3 pulling in, wet shoes,
// a tired neon tube and a few notes. Made here, never sampled (sound.js says why),
// and all of it goes through the city's one master gain, so mute really mutes.
//
// It is written against the film's own clock: every cue is a second in the film
// (web/tools/arrival-film/film.py), so `play(from)` can start anywhere and `stop`
// takes everything with it, whatever was still to come.
import { output, hush } from './sound.js?v=7';

/** Where each shot starts, in seconds. The same cuts as the film's (web/test/arrival-film.mjs). */
export const CUTS = Object.freeze({ window: 0, comes: 104 / 24, steps: 212 / 24, sign: 352 / 24, watched: 448 / 24, end: 604 / 24 });
/** When a heel lands: in the street behind him, then through the puddle. */
export const HEELS = Object.freeze({ steps: [2, 18, 34, 50, 66, 82, 98, 114, 130].map(f => f / 24), sign: [0, 16, 32, 48, 64, 80].map(f => f / 24) });
/** When the sign's transformer gives up, and how much light is left: [from, to, share]. */
export const FLICKER = Object.freeze([[2.21, 2.25, .3], [2.38, 2.42, .12], [2.46, 2.50, .6], [2.58, 3.04, .02], [3.04, 3.08, .75], [3.12, 3.21, .05], [3.25, 3.29, .9], [3.33, 3.37, .2], [3.71, 3.75, .45]]);
const LEVEL = 2.1;

let live = null;

function noise(ctx, seconds, seed) {
  const n = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let x = seed >>> 0 || 1;
  for (let i = 0; i < n; i += 1) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; d[i] = ((x >>> 0) / 2147483648) - 1; }
  return b;
}

/** The whole score, laid out on any audio clock (a live one, or an offline one to listen to and measure). */
export function score(ctx, into, from = 0) {
  const t0 = ctx.currentTime + 0.03 - from, now = ctx.currentTime, all = ctx.createGain(), at = t => Math.max(now, t0 + t), rnd = (seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; })(7);
  const white = [noise(ctx, 5.3, 0x9e3779b9), noise(ctx, 4.7, 0x51ed270b)], short = noise(ctx, 0.8, 0x2545f491);
  all.gain.value = LEVEL; all.connect(into);
  // One room for all of it: a wet street between stone houses.
  const room = ctx.createConvolver(), tail = ctx.createBuffer(2, ctx.sampleRate * 1.4, ctx.sampleRate), send = ctx.createGain(), dull = ctx.createBiquadFilter();
  for (const c of [0, 1]) { const d = tail.getChannelData(c), s = white[c].getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = s[i] * Math.exp(-4.6 * i / ctx.sampleRate); }
  room.buffer = tail; dull.type = 'lowpass'; dull.frequency.value = 3200; send.gain.value = 0.22; send.connect(room).connect(dull).connect(all);
  const pan = p => { if (!ctx.createStereoPanner) return all; const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(all); return n; };
  const filter = (type, f, q = 0.7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  // A level drawn as points in film time; it reads the same from wherever we start.
  const draw = (param, points) => { const read = t => { let i = points.findIndex(p => p[0] > t); if (i < 0) return points.at(-1)[1]; if (!i) return points[0][1]; const [a, x] = points[i - 1], [b, y] = points[i]; return x + (y - x) * (t - a) / (b - a); }; param.setValueAtTime(read(from), now); for (const [t, v] of points) if (t > from) param.linearRampToValueAtTime(v, t0 + t); };
  const { window: W, comes: C, steps: S, sign: N, watched: O, end: E } = CUTS, e = 0.02;
  const bed = (buffer, chain, points, p = 0, q = p) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.loop = true; g.gain.value = 0; draw(g.gain, points); chain.reduce((a, b) => a.connect(b), s).connect(g); g.connect(pan(p)); s.start(now, (from * 1.7) % 4); s.stop(t0 + E + 1); return g; };
  // ── rain: outside, and on a tram's roof
  for (const side of [0, 1]) {
    const p = side ? .8 : -.8;
    bed(white[side], [filter('highpass', 500), filter('lowpass', 6800)], [[W, 0], [C - .06, 0], [C + .06, .042], [O, .042], [O + .4, .034], [E - .8, .034], [E, 0]], p);
    bed(white[1 - side], [filter('lowpass', 420)], [[W, .0], [W + .3, .085], [C - .05, .085], [C + .05, .012], [E, 0]], p);
    bed(white[side], [filter('bandpass', 1300, .8)], [[W, 0], [W + .3, .016], [C - .05, .016], [C + .05, 0], [E, 0]], p);
  }
  const drop = (t, f, long, level, p) => { if (t < from) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t0 + t); o.frequency.linearRampToValueAtTime(f * 1.3, t0 + t + long); g.gain.setValueAtTime(level, t0 + t); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + long); o.connect(g).connect(pan(p)); o.start(t0 + t); o.stop(t0 + t + long + .01); };
  for (let t = W; t < E - .3; t += .035 + rnd() * .1) { const inside = t < C; drop(t, inside ? 240 + rnd() * 660 : 900 + rnd() * 4300, inside ? .03 : .014, (inside ? .030 : .011) * (.3 + rnd() * rnd() * 1.7), rnd() * 1.8 - .9); }
  // ── the tram: wheels, the motor, rail joints, brakes, doors, a bell
  bed(white[0], [filter('lowpass', 120), filter('lowpass', 160)], [[W, 0], [W + .25, .62], [C - .1, .62], [C + .05, .20], [S - .6, 1.0], [S, .7], [S + .4, .34], [S + 3.2, .8], [N, .5], [N + .2, .18], [N + 3.4, 0], [E, 0]]);
  const speed = [[W, 5.2], [C - e, 5.2], [C, 9.2], [S - .05, 4.6], [S, 0], [S + .35, 0], [N, 5.2], [E, 9]], motor = ctx.createGain(), soft = filter('lowpass', 1000), mp = ctx.createStereoPanner?.() ?? ctx.createGain();
  motor.gain.value = 0; draw(motor.gain, [[W, 0], [W + .25, .05], [C - .1, .05], [C + .1, .008], [S - .1, .046], [S, 0], [S + .4, 0], [S + 1.4, .04], [N - .1, .034], [N + .1, .010], [N + 3, 0], [E, 0]]); if (mp.pan) draw(mp.pan, [[W, 0], [S, -.1], [S + .1, -.55], [N, -.35], [E, -.2]]);
  for (const [k, level] of [[1, 1], [2.01, .5], [3, .32], [5.02, .22]]) { const o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = level; draw(o.frequency, speed.map(([t, v]) => [t, (v * 38 + 30) * k])); o.connect(g).connect(soft); o.start(now); o.stop(t0 + N + 3.2); }
  soft.connect(motor).connect(mp).connect(all);
  const puff = (t, long, level, chain, p = 0, rise = .004, wet = 0) => { if (t < from) return; const s = ctx.createBufferSource(), g = ctx.createGain(), out = pan(p); s.buffer = short; g.gain.setValueAtTime(.0001, t0 + t); g.gain.linearRampToValueAtTime(level, t0 + t + rise); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + long); chain.reduce((a, b) => a.connect(b), s).connect(g).connect(out); if (wet) g.connect(send); s.start(t0 + t, rnd() * .05); s.stop(t0 + t + long + .02); };
  const thump = (t, f, long, level, p = 0, wet = 0) => { if (t < from) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f, t0 + t); o.frequency.exponentialRampToValueAtTime(f * .55, t0 + t + long); g.gain.setValueAtTime(.0001, t0 + t); g.gain.linearRampToValueAtTime(level, t0 + t + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + long); o.connect(g).connect(pan(p)); if (wet) g.connect(send); o.start(t0 + t); o.stop(t0 + t + long + .02); };
  const joint = (t, level, p = 0) => { for (const d of [0, .13]) { thump(t + d, 78, .10, level * (d ? .8 : 1), p, 1); puff(t + d, .06, level * .9, [filter('lowpass', 900)], p); } };
  for (let t = .55; t < C; t += 1.32) joint(t, .20);
  for (let t = C + .4, i = 0; t < S - .3; t += .95, i += 1) joint(t, .03 + .035 * i);
  for (const f of [2410, 3560]) bed(white[1], [filter('bandpass', f, 28), filter('bandpass', f, 20)], [[W, 0], [S - 1.1, 0], [S - .45, .30], [S - .02, .22], [S + .08, 0], [E, 0]]);
  const ring = (t, level, p) => { if (t < from) return; for (const [f, a, long] of [[1318, 1, 1.1], [2663, .55, .7], [3710, .3, .45], [5230, .16, .25], [660, .35, 1.3]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, t0 + t); g.gain.linearRampToValueAtTime(level * a, t0 + t + .002); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + long); o.connect(g).connect(pan(p)); g.connect(send); o.start(t0 + t); o.stop(t0 + t + long + .02); } };
  ring(C + 1.75, .045, .05); ring(C + 2.03, .055, .05);
  puff(S + .02, .7, .05, [filter('highpass', 1600)], -.4, .02, 1); joint(S + .42, .09, -.4);
  // ── his shoes
  const heel = (t, level, wet) => { thump(t, 88, .12, level, .05, 1); puff(t, .07, level * .8, [filter('lowpass', 1300)], .05, .003, 1); puff(t + .012, .12 + .14 * wet, level * (.25 + .6 * wet), [filter('bandpass', 3000, .5)], .05, .01, 1); for (let i = 0; i < 2 + 9 * wet; i += 1) drop(t + .03 + rnd() * .2, 700 + rnd() * 2600, .02, level * .13 * wet * (.4 + rnd()), rnd() * .6 - .3); };
  for (const [i, t] of HEELS.steps.entries()) heel(S + t, .125 - .006 * i, .25);
  for (const [i, t] of HEELS.sign.entries()) heel(N + t, .22 - .024 * i, .95 - .1 * i);
  // ── the sign: a transformer giving up
  const buzz = ctx.createGain(); buzz.gain.value = 0; const lit = [[S + 1, 0], [S + 2, .006], [N - .03, .006], [N, .024]]; for (const [a, b, v] of FLICKER) lit.push([N + a - .004, .024], [N + a, .024 * v], [N + b - .004, .024 * v], [N + b, .024]); draw(buzz.gain, [...lit, [O - .02, .024], [O, .005], [E - .5, .005], [E, 0]]);
  const narrow = filter('bandpass', 900, .4); for (const [k, level] of [[1, .5], [3, .35], [7, .18]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 100 * k; g.gain.value = level; o.connect(g).connect(narrow); o.start(now); o.stop(t0 + E + .1); } narrow.connect(buzz).connect(pan(.2));
  for (const t of new Set(FLICKER.flatMap(([a, b]) => [a, b]))) puff(N + t, .03, .07, [filter('highpass', 2200)], .15, .001, 1);
  // ── a few notes
  const hz = k => 73.42 * 2 ** (k / 12), pad = (k, a, b, p) => { const g = ctx.createGain(), f = filter('lowpass', hz(k) * 2.6 + 90); g.gain.value = 0; draw(g.gain, [[a, 0], [a + 1.6, .011], [b - 1.8, .011], [b, 0]]); for (const d of [.997, 1, 1.0035]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(k) * d; o.connect(f); o.start(at(a)); o.stop(Math.max(now, t0 + b) + .02); } f.connect(g).connect(pan(p)); };
  for (const [chord, a, b] of [[[0, 7, 15], 0, S + 1.2], [[-4, 8, 15], S - .4, N + 1], [[-7, 8, 12], N - .4, O + 1], [[-12, 0, 3], O - .4, E + .8]]) if (b > from) chord.forEach((k, i) => pad(k, a, b, [0, -.4, .4][i]));
  const key = (t, k, level, p) => { if (t < from) return; const o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain(), f = hz(k); o.frequency.value = f; m.frequency.value = f; mg.gain.setValueAtTime(f * 1.1, t0 + t); mg.gain.exponentialRampToValueAtTime(f * .02, t0 + t + 1.2); m.connect(mg).connect(o.frequency); g.gain.setValueAtTime(.0001, t0 + t); g.gain.linearRampToValueAtTime(level, t0 + t + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + 3); o.connect(g).connect(pan(p)); g.connect(send); for (const n of [o, m]) { n.start(t0 + t); n.stop(t0 + t + 3.1); } };
  const turn = O + 57 / 24;
  for (const [t, k, level, p] of [[1.2, 24, .034, -.2], [1.62, 31, .027, .2], [2.7, 27, .025, 0], [S + .9, 24, .034, .2], [S + 1.35, 32, .027, -.2], [S + 2.5, 31, .025, 0], [S + 4.1, 27, .025, .3], [N + 1.75, 20, .03, 0], [turn + .35, 13, .055, -.2], [turn + .35, 1, .07, .1], [turn + 2, 12, .032, 0]]) key(t, k, level, p);
  return all;
}

/** From this second of the film on. Quiet, and no trouble, where there is no sound. */
export function play(from = 0) {
  stop(0); const out = output(); if (!out) return false;
  try { live = { ctx: out.ctx, gain: score(out.ctx, out.master, from) }; } catch { live = null; }
  hush(Boolean(live)); return Boolean(live);
}

/** Skipped, stalled or over: it goes with the picture. */
export function stop(fade = 0.25) {
  if (!live) return; const { ctx, gain } = live; live = null; hush(false);
  try { const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => gain.disconnect(), fade * 1000 + 60); } catch { /* the sound was switched off under it */ }
}
