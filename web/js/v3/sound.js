// The city's sound (Act I v4.59). Owner, 2026-09-27, answer 7: "yes" to a
// tram bell, the till and street rain.
//
// Synthesised, never sampled (the house rule: no audio files to fetch, cache
// or license). Every voice goes through ONE master gain, so mute really mutes
// and anything added later inherits it. Nothing starts before a user gesture
// (browsers refuse to), and a browser with no WebAudio gets a silent stub:
// sound is never the reason the city does not open.
const KEY = 'piritori-to-eden:sound';

let ctx = null, master = null, street = null, bed = null, bellTimer = 0, hushed = false;
let on = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })();

function noiseBuffer(seconds = 2) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = buffer.getChannelData(0);
  // Deterministic noise: a sound bug you cannot reproduce is a bug in a costume.
  let x = 0x9e3779b9;
  for (let i = 0; i < d.length; i += 1) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; d[i] = ((x >>> 0) / 4294967296) * 2 - 1; }
  return buffer;
}

function tone(freq, start, dur, peak, type = 'sine', dest = master) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(dest); o.start(start); o.stop(start + dur + 0.05);
}

function burst(start, dur, peak, lo, hi) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuffer(Math.max(0.2, dur));
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = (lo + hi) / 2; f.Q.value = (lo + hi) / 2 / (hi - lo);
  const g = ctx.createGain();
  g.gain.setValueAtTime(peak, start); g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  s.connect(f).connect(g).connect(master); s.start(start); s.stop(start + dur + 0.05);
}

/** Wake the audio graph. Call from a user gesture; safe to call again. */
export function wake() {
  if (ctx || !on) { if (ctx && ctx.state !== 'running') ctx.resume(); return; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  try { ctx = new AC(); } catch { ctx = null; return; }
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  startBed();
}

/** It should be heard and is not: the browser is still waiting for a finger on the screen. */
export const waiting = () => on && !!ctx && ctx.state !== 'running' && !document.hidden;

/** Where anything else that makes a noise joins in (the fight's voice does), so
 *  it goes through the same gain and the same switch. Null until there is one. */
export function output() { return ctx && on ? { ctx, master } : null; }

// A page nobody is looking at is quiet: a phone keeps playing a hidden tab.
globalThis.document?.addEventListener?.('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
});

/** The street: rain on a roof, the city's low hum, a far tram bell now and then. */
function startBed() {
  const t = ctx.currentTime;
  street = ctx.createGain(); street.gain.value = hushed ? 0 : 1; street.connect(master);
  const rain = ctx.createBufferSource(); rain.buffer = noiseBuffer(4); rain.loop = true;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
  const rg = ctx.createGain(); rg.gain.setValueAtTime(0.0001, t); rg.gain.exponentialRampToValueAtTime(0.05, t + 3);
  rain.connect(hp).connect(lp).connect(rg).connect(street); rain.start();
  const hum = ctx.createBufferSource(); hum.buffer = noiseBuffer(4); hum.loop = true;
  const hl = ctx.createBiquadFilter(); hl.type = 'lowpass'; hl.frequency.value = 160;
  const hg = ctx.createGain(); hg.gain.setValueAtTime(0.0001, t); hg.gain.exponentialRampToValueAtTime(0.09, t + 4);
  hum.connect(hl).connect(hg).connect(street); hum.start();
  bed = { rain, hum };
  const far = () => {
    if (!ctx) return;
    if (!hushed) bell(0.25);
    bellTimer = setTimeout(far, 22000 + Math.random() * 26000);
  };
  bellTimer = setTimeout(far, 9000);
}

/** A scene brings its own weather: the city's rain, hum and far bell step back for it. */
export function hush(yes) {
  hushed = Boolean(yes); if (!ctx || !street) return;
  const t = ctx.currentTime; street.gain.cancelScheduledValues(t); street.gain.setValueAtTime(street.gain.value, t); street.gain.linearRampToValueAtTime(hushed ? 0 : 1, t + (hushed ? 0.15 : 1.2));
}

/** A tram bell: two struck tones, the second a little lower. */
export function bell(level = 1) {
  if (!ctx || !on) return;
  const t = ctx.currentTime + 0.02;
  for (const [dt, f] of [[0, 1318], [0.16, 1175]]) {
    tone(f, t + dt, 1.1, 0.12 * level, 'sine');
    tone(f * 2.76, t + dt, 0.35, 0.03 * level, 'sine');
  }
}

/** A tram close by, for as long as it is: wheels and motor, by how near it is (0..1), how fast (m/s) and on which side. */
let near = null;
export function tram(level = 0, speed = 0, side = 0) {
  if (near && (near.ctx !== ctx || !ctx)) near = null;
  if (!ctx || !on || (!near && level < 0.01)) return;
  const t = ctx.currentTime;
  if (!near) {
    const gain = ctx.createGain(), pan = ctx.createStereoPanner?.() ?? ctx.createGain(), motor = ctx.createGain(), wheels = ctx.createBufferSource(), low = ctx.createBiquadFilter(), soft = ctx.createBiquadFilter(), hum = [1, 2.01, 3].map((k, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = [1, 0.5, 0.3][i]; o.connect(g).connect(motor); o.start(); return [o, k]; });
    wheels.buffer = noiseBuffer(4); wheels.loop = true; low.type = 'lowpass'; low.frequency.value = 190; soft.type = 'lowpass'; soft.frequency.value = 900; motor.gain.value = 0.045;
    const body = ctx.createGain(); body.gain.value = 0.42; wheels.connect(low).connect(body).connect(gain); motor.connect(soft).connect(gain); gain.gain.value = 0.0001; gain.connect(pan).connect(master); wheels.start(); near = { ctx, gain, pan, hum, motor, wheels };
  }
  near.gain.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.25); near.pan.pan?.setTargetAtTime(Math.max(-0.8, Math.min(0.8, side)), t, 0.2); near.motor.gain.setTargetAtTime(speed > 0.05 ? 0.045 : 0.004, t, 0.2);
  for (const [o, k] of near.hum) o.frequency.setTargetAtTime((34 + speed * 30) * k, t, 0.12);
  if (level <= 0) { const old = near; near = null; old.gain.gain.setTargetAtTime(0.0001, t, 0.3); old.wheels.stop(t + 2); for (const [o] of old.hum) o.stop(t + 2); }
}

/** The till: a drawer, then a bright double ring. Up for money in, down for money out. */
export function till(direction = 1) {
  if (!ctx || !on) return;
  const t = ctx.currentTime + 0.01;
  burst(t, 0.08, 0.25, 1800, 4200);
  const [a, b] = direction >= 0 ? [1568, 2093] : [1397, 1047];
  tone(a, t + 0.06, 0.35, 0.10, 'triangle');
  tone(b, t + 0.14, 0.55, 0.10, 'triangle');
}

/** Footsteps on wet stone, for a journey. */
export function steps(count = 4) {
  if (!ctx || !on) return;
  const t = ctx.currentTime + 0.02;
  for (let i = 0; i < count; i += 1) burst(t + i * 0.26, 0.09, 0.22 - i * 0.02, 250, 900);
}

/** Something on the road: a low, short sting. */
export function sting() {
  if (!ctx || !on) return;
  const t = ctx.currentTime + 0.02;
  tone(110, t, 0.9, 0.16, 'sawtooth');
  tone(116.5, t, 0.9, 0.10, 'sawtooth');
  burst(t, 0.3, 0.12, 300, 1200);
}

/** A word that lands: something heavy put down in the next room. */
export function thud() {
  if (!ctx || !on) return; const at = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(92, at); o.frequency.exponentialRampToValueAtTime(38, at + .28);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.34, at + .012); g.gain.exponentialRampToValueAtTime(.001, at + .55); o.connect(g).connect(master); o.start(at); o.stop(at + .6);
}

/** Somebody spits: lips, air, and a small wet end to it. */
export function spit() {
  if (!ctx || !on) return;
  const t = ctx.currentTime + 0.005;
  burst(t, 0.05, 0.20, 900, 3800); burst(t + 0.035, 0.07, 0.10, 2600, 6500); burst(t + 0.50, 0.05, 0.07, 500, 2200);
}

/** A syllable of somebody talking: no words, only how low the voice is. */
export function murmur(hz, vowel = 'a') {
  if (!ctx || !on || !hz) return;
  const t = ctx.currentTime + 0.005, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), mouth = { a: 760, e: 560, i: 420, o: 500, u: 360, y: 400 }[vowel] ?? 520;
  o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * (0.96 + Math.random() * 0.1), t); o.frequency.linearRampToValueAtTime(hz * 0.92, t + 0.075);
  f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.value = mouth;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.085, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
  o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 0.09);
}

export function soundOn() { return on; }

export function setSound(next) {
  on = Boolean(next);
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private window */ }
  if (!on && ctx) {
    clearTimeout(bellTimer);
    try { bed?.rain.stop(); bed?.hum.stop(); } catch { /* already stopped */ }
    ctx.close(); ctx = null; master = null; street = null; bed = null;
  } else if (on) wake();
  return on;
}

/** For tests: is a graph running, and is it audible? */
export function soundState() {
  return { on, running: Boolean(ctx), context: ctx?.state ?? 'none', gain: master?.gain.value ?? 0 };
}
