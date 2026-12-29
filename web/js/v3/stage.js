// A place you talk in, live (owner, 2026-12-27: "2D faces in the 3D place", "Lights aren't expected to work with 2d
// assets. Look and style need to fit", "Sometimes [they] can have foreground and background like Toko at the Ramen shop").
//
// The place is the 3D set drawn once by the same pen as the people (web/tools/stage/): a picture, and how far away
// everything in it is. So a camera can really move in it, a tram can pass between the houses and the person, what is
// near slides over what is far, and the wet ground answers the rain. One full-screen picture, no library, WebGL2.
// Where there is none, or less motion is asked for, the same picture stands still.
//
// createStage() has the same doors as createFaces() (talk.js), so a meeting does not know which of the two it is on.
import { typeLine } from './talk.js?v=6';
import { dialsOf, MOVES } from './moods.js?v=1';

// How sharp a place could be drawn here the last time, so the next one does not begin by stuttering its way down to it.
// It starts a little above that: a tablet that was only hot for a while finds its way back up.
const SHARP = {
  read() { try { const n = Number(localStorage.getItem('piritori-place-sharpness')); return n >= .4 && n < 1 ? Math.min(1, n * 1.12) : 1; } catch { return 1; } },
  keep(n) { try { localStorage.setItem('piritori-place-sharpness', n.toFixed(2)); } catch { /* a private window */ } },
};

const rad = d => d * Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const PIECES = ['body', 'head', 'mouth1', 'mouth2', 'mouth3', 'lid0', 'lid1', 'collar', 'cig'];

const VERT = `#version 300 es
in vec2 p; out vec2 s; uniform vec2 uSize; void main() { s = vec2(p.x * .5 + .5, .5 - p.y * .5) * uSize; gl_Position = vec4(p, 0., 1.); }`;
// Every place is looked at the same way: the ray of this pixel, met with what the picture says is there.
const PLACE = `#version 300 es
precision highp float;
in vec2 s; out vec4 o;
uniform vec2 uC, uPlate; uniform float uF, uPF, uT, uBlur, uFocus, uNear, uRain, uWhip, uDpr; uniform vec3 uD, uEye, uR, uU, uW; uniform bool uFront; uniform float uWall;
uniform sampler2D tPic, tSoft, tData, tTram, tNose, tOff; uniform vec4 uTram, uSteam, uWalk[4]; uniform vec2 uGait[4]; uniform vec3 uFolk; uniform int uWalks; uniform sampler2D tFolk; uniform float uFar, uDark, uRow, uPlume;
float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float close(vec4 d) { return (d.r * 65280. + d.g * 255.) / 65535.; }
// between the points of the depth picture on one surface, and never between two surfaces: there the nearer one wins
float depth(vec2 uv) { vec2 n = vec2(textureSize(tData, 0)), p = uv * n - .5, i = floor(p), f = p - i; ivec2 a = ivec2(clamp(i, vec2(0), n - 1.)), b = ivec2(clamp(i + 1., vec2(0), n - 1.));
  vec4 c = vec4(close(texelFetch(tData, a, 0)), close(texelFetch(tData, ivec2(b.x, a.y), 0)), close(texelFetch(tData, ivec2(a.x, b.y), 0)), close(texelFetch(tData, b, 0))); float hi = max(max(c.x, c.y), max(c.z, c.w)), lo = min(min(c.x, c.y), min(c.z, c.w));
  float v = hi - lo < .18 * hi + .0004 ? mix(mix(c.x, c.y, f.x), mix(c.z, c.w, f.x), f.y) : hi; return v < .002 ? 400. : uNear / v; }
float near1(vec2 uv) { float v = close(texture(tData, uv)); return v < .002 ? 400. : uNear / v; }   // the first steps only have to come close
vec2 plate(vec2 q) { return .5 + vec2(q.x, -q.y) * uPF / uPlate; }
vec4 soft(sampler2D t, vec2 q, float lod) {   // a blurred look at a small picture shows its squares; weighed over its neighbours it does not
  if (lod < .4) return textureLod(t, q, lod);
  float l = floor(lod + .5); vec2 n = max(vec2(textureSize(t, int(l))), 1.), p = q * n - .5, i = floor(p), f = p - i, g = 1. - f; vec2 a = g * g * g / 6., b = 2. / 3. - f * f * (2. - f) * .5, d = f * f * f / 6., c = 1. - a - b - d, lo = a + b, hi = c + d, u = (i - .5 + b / lo) / n, v = (i + 1.5 + d / hi) / n;
  return lo.y * (lo.x * textureLod(t, u, l) + hi.x * textureLod(t, vec2(v.x, u.y), l)) + hi.y * (lo.x * textureLod(t, vec2(u.x, v.y), l) + hi.x * textureLod(t, v, l)); }
float blur(float z) { return uBlur * clamp(abs(1. / z - 1. / uFocus) * 3.1, 0., 1.) + abs(uWhip) * 1.2; }
vec4 tram(vec3 from, vec3 dir, float most, float lod, float own) {   // its side towards us, and its nose or its back
  if (uTram.w < .5) return vec4(0.);
  vec4 c = vec4(0.); float side = uTram.y, t = (side - from.y) / dir.y;
  for (int i = 0; i < 4; i++) { float z = from.z + dir.z * t; t = (side - (z > 3.16 ? 1.2 : z > 2.65 ? 2.1 * (z - 2.65) * (z - 2.65) : 0.) * sign(from.y - side) - from.y) / dir.y; }   // the roof bends inwards, and what is on it stands in its middle
  if (t > 0. && t < most) { vec3 g = from + dir * t; vec2 q = vec2(uTram.x + uTram.z - g.x + .45, 4.6 - g.z) / vec2(14.4, 4.6); if (q.x > (dir.x < 0. ? .045 : 0.) && q.x < (dir.x < 0. ? 1. : .951) && q.y > 0. && q.y < 1.) c = soft(tTram, q, lod + own * blur(max(t, .2))); }
  float end = dir.x < 0. ? uTram.x + uTram.z - .2 : uTram.x + .25; t = (end - from.x) / dir.x;
  if (c.a < .5 && t > 0. && t < most) { vec3 g = from + dir * t; vec2 q = vec2((side - g.y) / 2.8 + .085, 1. - g.z / 4.6); if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec4 e = soft(tNose, q, lod + own * blur(max(t, .2))); e.rgb *= .92; c = mix(e, c, c.a); } }
  return c;
}
// Strangers going by: flat drawings that stand up straight in the place, nearest first; what stands before them hides them.
vec4 folk(vec3 from, vec3 dir, float most, float lod, float own) {
  vec4 c = vec4(0.); vec2 n = normalize(uW.xy);
  for (int i = 0; i < 4; i++) { if (i >= uWalks) break; vec4 w = uWalk[i]; float t = dot(w.xy - from.xy, n) / dot(dir.xy, n); if (t < .1 || t > most) continue;
    vec3 g = from + dir * t; vec2 q = vec2(dot(g.xy - w.xy, uR.xy) / uGait[i].x + .87, g.z - w.z + .06) / vec2(1.5, 2.5); if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) continue;
    float f = mod(w.w, 16.), who = floor(w.w / 16.); vec4 e = soft(tFolk, vec2((who * 4. + mod(f, 4.) + q.x) / 5. / 4., (floor(f / 4.) + 1. - q.y) / 4.), own > 0. ? max(0., log2(117. * t / (uF * uDpr))) + own * blur(t) : lod);
    c.rgb += e.rgb * uFolk * e.a * (1. - c.a); c.a += e.a * (1. - c.a); }
  return c;   // already weighed by how much of it is there
}
void main() {
  vec2 r = vec2(s.x - uC.x, uC.y - s.y) / uF; r.x += uWhip * .55;
  float zp = uFocus; vec2 q = r, uv; vec4 d;
  if (uFront) { vec3 g = r.x * uR + r.y * uU + uW; float t = (uWall - uEye.y) / g.y; if (t < .05 || t > 60.) discard; zp = t + uD.z; q = (uD.xy + t * r) / zp; uv = plate(q); if (abs(uWhip) > .001) uv.x = 1. - abs(1. - abs(uv.x)); if (uv.x < -uFar || uv.x > 1. + uFar || uv.y > 1. + uFar) discard; }
  else {   // walk out along the look, nearest first, and stop at the first thing met; what is only passed behind is not a hit
    float still = step(dot(uD, uD), 1e-6), a = .92, b = 0., free = .92, hit = still, N = clamp(ceil(length(uD) * 62. + 5.), 7., 26.);
    for (float i = 1.; i <= 26. && still < .5; i++) { if (i > N) break; float k = .92 * (1. - i / N), zl = 1. / max(k, .0012), w = 1. / max(near1(plate((uD.xy + zl * r) / (uD.z + zl))) - uD.z, .3) - k; if (w >= 0. && w < 1.47 / N) { b = k; hit = 1.; break; } if (w < 0.) free = k; a = k; }
    if (still > .5) zp = depth(plate(r));
    else if (hit > .5) { for (int i = 0; i < 6; i++) { float k = (a + b) * .5, zl = 1. / max(k, .0012); if (1. / max(depth(plate((uD.xy + zl * r) / (uD.z + zl))) - uD.z, .3) >= k) b = k; else a = k; } zp = 1. / max(b, .0012) + uD.z; }
    float zl; vec2 in_ = vec2(-9.);
    if (hit < .5) {   // it looks past something near at what the picture never saw: what stands beside that is turned over the gap, not a second edge of the thing itself
      a = free; b = max(free - .92 / N, 0.); for (int i = 0; i < 5; i++) { float k = (a + b) * .5; zl = 1. / max(k, .0012); if (1. / max(depth(plate((uD.xy + zl * r) / (uD.z + zl))) - uD.z, .3) < k) a = k; else b = k; }
      zl = 1. / max(a, .0012); vec2 edge = plate((uD.xy + zl * r) / (uD.z + zl)), out_ = normalize(plate((uD.xy + r) / (uD.z + 1.)) - plate((uD.xy + 400. * r) / (uD.z + 400.)) + 1e-7) / uPlate * 9.;
      zp = depth(edge + out_); zl = max(zp - uD.z, .25); float gap = max(dot(edge - plate((uD.xy + zl * r) / (uD.z + zl)), out_) / max(dot(out_, out_), 1e-12), 0.) + 1.; in_ = edge + out_ * gap; if (depth(in_) < zp * .6) in_ = edge + out_;
    }
    zl = max(zp - uD.z, .25); q = (uD.xy + zl * r) / (uD.z + zl); uv = in_.x > -8. ? in_ : plate(q);
    if (abs(uWhip) > .001) { uv.x = 1. - abs(1. - abs(uv.x)); uv.y = clamp(uv.y, 0., 1.); }   // a quick turn runs past the end of the picture: there is more of the same there, not a black wall
    d = texture(tData, uv); }
  float zl = max(zp - uD.z, .2); vec3 dir = r.x * uR + r.y * uU + uW, at = uEye + dir * zl;
  float near = uFront ? 0. : step(.75, d.b), sway = uFront ? 0. : step(.25, d.b) * (1. - near);
  if (sway > .02) uv.x += sway * sin(uT * 1.5 + at.x * 1.7 + at.y) * .0011 + sway * sin(uT * 3.7 + at.z * 3.) * .0005;
  float ring = 0.;
  if (near > .5 && uRain > 0.) {   // a wet floor: it shivers, and every drop leaves a ring
    uv.y += (n2(at.xy * 7. + uT * vec2(.7, .4)) - .5) * .0055 / (.4 + zl * .12); uv.x += (n2(at.yx * 9. - uT * .6) - .5) * .0018;
    if (zl < 11.) for (int k = 0; k < 2; k++) { vec2 g = at.xy * (k == 0 ? 2.1 : 3.3) + float(k) * 7.7, c = floor(g); float a = h1(c), b = fract(uT * (.55 + a * .5) + a * 9.); vec2 w = fract(g) - .5 - (vec2(h1(c + 3.), h1(c + 8.)) - .5) * .5; float l = length(w); ring += smoothstep(.035, .0, abs(l - b * .34)) * (1. - b) * (1. - b) * step(.45, h1(c + floor(uT * (.55 + a * .5) + a * 9.))) * smoothstep(11., 4., zl); }
  }
  float coc = blur(zl), fine = max(0., log2(uPF * .9 / (uF * uDpr))), lod = min(coc, 1.) * 2.4 + fine;
  vec4 c = textureLod(tPic, uv, coc > .06 ? max(0., lod - 1.4) : lod);
  if (coc > .06) {   // out of focus: a disc of looks, not a coarser picture, which would show its squares
    vec2 rad2 = vec2(uPF / uF) / uPlate * coc * 7.5; float rot = h1(floor(s * uDpr)) * 1.05; for (int k = 0; k < 10; k++) { float a = float(k) * 2.39996 + rot, l = sqrt((float(k) + .7) / 10.); c += textureLod(tPic, uv + vec2(cos(a), sin(a)) * l * rad2, max(0., lod - .8)); } c /= 11.;
    if (!uFront) c = mix(c, texture(tSoft, uv), smoothstep(.75, 1.3, coc) * .6);
  }
  if (!uFront && uRow > 0.) c.rgb = mix(c.rgb, textureLod(tOff, uv, max(0., lod - .6)).rgb, smoothstep(uRow - 1.5, uRow + 1.5, zl));   // the lamps go out a row at a time, the far ones first
  if (!uFront) {
    float edge = max(max(-uv.x, uv.x - 1.), max(-uv.y, uv.y - 1.)); c.rgb *= 1. - .8 * smoothstep(0., .12, edge);
    if (d.b > .015 && d.b < .2) { float out_ = smoothstep(.0, .12, uDark - floor(d.b / .03 + .5) + 1.); c.rgb = mix(c.rgb, c.rgb * vec3(.10, .14, .24) + vec3(.004, .008, .02), out_); }   // somebody put out the light: windows are numbered, the first to go is 1
    float stood = 0.; if (near > .5) for (int i = 0; i < 4; i++) { if (i >= uWalks) break; stood = max(stood, smoothstep(.42, .08, length((at.xy - uWalk[i].xy) * vec2(1., 1.)))); } c.rgb *= 1. - .42 * stood;
    vec4 t = tram(uEye, dir, zl - .1, fine, 4.4); c.rgb = mix(c.rgb, t.rgb, t.a);
    if (uWalks > 0) { vec4 w = folk(uEye, dir, t.a > .5 ? min(zl, (uTram.y - uEye.y) / dir.y) : zl - .1, fine, 3.4); c.rgb = c.rgb * (1. - w.a) + w.rgb; }
    if (near > .5 && t.a < .5) { vec3 up = vec3(dir.xy, -dir.z); up.z += (n2(at.xy * 6. + uT) - .5) * .05; vec4 m = tram(at, up, 90., 3.5, 0.); float wet = smoothstep(.32, .62, dot(c.rgb, vec3(.33)) + .35 * n2(at.xy * .8)); float lamp = smoothstep(.42, .8, dot(m.rgb, vec3(.33))); c.rgb = mix(c.rgb, m.rgb * (.62 + .5 * lamp), m.a * (.42 + .3 * lamp) * wet);
      if (uWalks > 0) { vec4 w = folk(at, up, 90., 2.2, 0.); c.rgb = mix(c.rgb, w.rgb / max(w.a, .001) * .8, w.a * .5 * max(wet, .25)); } }
    if (uSteam.w > 0.) {   // what comes off a pot, or out of a cellar window (uPlume: how wide): two flat tones that rise and come apart
      vec3 e = uSteam.xyz - uEye; float sz = dot(e, uW); vec2 m = (r - vec2(dot(e, uR), dot(e, uU)) / sz) * sz; float up = m.y / uSteam.w;
      if (sz > .3 && up > -.05 && up < 1.) { float x = m.x + (n2(vec2(up * 3. - uT * .45, 4.)) - .5) * (.34 + uPlume) * up, w = .07 + uPlume + up * (.19 + uPlume * 1.3), q = 1. / (1. + uPlume * 3.), f = smoothstep(w, w * .2, abs(x)) * smoothstep(-.05, .12, up) * smoothstep(1., .25, up) * (.35 + n2(vec2(x * 9. * q, up * 5. - uT * .9)) * .75 + n2(vec2(x * 21. * q + 3., up * 11. - uT * 1.5)) * .35); c.rgb = mix(c.rgb, vec3(.93, .88, .78), (smoothstep(.30, .40, f) * .17 + smoothstep(.56, .66, f) * .16) * (1. + uPlume * 1.6)); } }
    c.rgb += ring * vec3(.17, .18, .19) * (1. - coc * .6);
    if (zp > 390.) c.rgb *= .955 + .09 * n2(r * vec2(2.6, 5.) + vec2(uT * .02, 0.));
    if (uRain > 0.) for (int k = 0; k < 3; k++) {   // drawn rain: short strokes, three deep
      float m = float(k), size = 26. + m * 30., v = 900. + 520. * m; vec2 g = vec2(s.x + s.y * .10 + m * 41., s.y - uT * v) / vec2(size, size * 7.5), i = floor(g), f = fract(g); float a = h1(i + m * 13.);
      float line = step(.72, a) * smoothstep((.75 + m * .35) / size, 0., abs(f.x - .2 - .6 * h1(i + 5.))) * smoothstep(.0, .25, f.y) * smoothstep(.25 + .4 * h1(i + 9.), .2, f.y - .2);
      c.rgb += line * uRain * (.15 + .04 * m); }
    c.a = 1.;
  }
  o = vec4(c.rgb * c.a, c.a);
}`;
// A person is a drawing that stands in the place: pieces laid over one another, the head turning on its neck.
const PERSON_V = `#version 300 es
in vec2 p; out vec2 uv, on; uniform vec2 uSize; uniform mat3 uM; uniform vec4 uBox; void main() { uv = p * .5 + .5; on = uBox.xy + uv * uBox.zw; vec2 q = (uM * vec3(uBox.xy + uv * uBox.zw, 1.)).xy; gl_Position = vec4(q.x / uSize.x * 2. - 1., 1. - q.y / uSize.y * 2., 0., 1.); }`;
const PERSON = `#version 300 es
precision highp float; in vec2 uv, on; out vec4 o; uniform vec4 uBox, uEyes, uBrows, uMouth, uM1, uM2; uniform sampler2D t; uniform float uA, uLod, uShade, uT; uniform vec3 uTone; uniform vec2 uFade;
// The face: the drawing itself, bent round the brows, the lids, the pupils and the corners of the mouth (moods.js).
float g(vec2 c, float x, float y) { vec2 d = (on - c) / (uMouth.w * vec2(x, y)); return exp(-dot(d, d)); }
vec2 bent() {
  float e = uMouth.w; vec2 d = vec2(0.);
  for (int i = 0; i < 2; i++) { vec2 b = i == 0 ? uBrows.xy : uBrows.zw, y = i == 0 ? uEyes.xy : uEyes.zw; float s = i == 0 ? 1. : -1.;
    d.y += g(b, .42, .20) * e * (-uM1.x - (i == 1 ? uM1.z : 0.) + uM1.y * clamp((on.x - b.x) * s / (.30 * e), -1.2, 1.2)) + g(y, .34, .17) * (on.y - y.y) * uM1.w; d += g(y, .20, .13) * e * vec2(uM2.x, -uM2.y);
    float w = g(uMouth.xy + vec2(s * uMouth.z * 1.1, 0.), .26, .22) * e * uM2.z; d += w * vec2(-s * .35, -1.); }
  d.y -= g(uMouth.xy, .22, .16) * e * uM2.w; return uv - d / uBox.zw;
}
// The smoke of a cigarette: two ribbons that leave the ember together, wander, widen and are gone.
float wisp(float up, float k) { float at = .5 + sin(up * 6.5 - uT * 1.3 + k) * .16 * up + sin(up * 15. - uT * 2.1 + k * 2.) * .05 * up * up, wide = .012 + .10 * up * up; return smoothstep(wide, wide * .25, abs(uv.x - at)) * (1. - up) * smoothstep(0., .05, up); }
void main() {
  if (uShade > 2.5) { float a = uShade > 3.5 ? smoothstep(1., .8, length(uv * 2. - 1.)) : max(wisp(1. - uv.y, 0.), wisp(1. - uv.y, 1.9) * .7) * .62, ink = uShade > 3.5 ? smoothstep(.45, .95, length(uv * 2. - 1.)) * .45 : 0.; o = vec4(mix(vec3(.80, .83, .82) * uTone, vec3(.2), ink), 1.) * a * uA; return; }
  vec4 c = uShade > 1.5 ? vec4(.05, .06, .08, smoothstep(1., .15, length(uv * 2. - 1.)) * .5) : texture(t, uMouth.w > 0. ? bent() : uv, uLod); float f = uFade.y > uFade.x ? smoothstep(uFade.y, uFade.x, uv.y) : 1.; o = vec4(c.rgb * uTone * uShade_(uShade), 1.) * c.a * uA * f; }`.replace('uShade_(uShade)', '(uShade > 1.5 ? 1. : uShade)');

/** A spot on the ground for whoever has none of his own here: an arm's length off to one side, as the marked ones stand
 *  (a job's people turn up in any place, at any hour). Aatami to the right, the other to the left, or where there is room. */
function room(spec, faces) {
  const near = { pair: { z: .1, lens: 1.16, blur: .42, air: .12 }, talk: { z: .2, lens: 1.5, blur: .5, air: .14 }, listen: { z: .1, lens: 1.16, blur: .4, air: .12 } }; spec.shots = { ...near, ...spec.shots };
  const spot = (v, along, away, side, front) => { const b = v.bearing * Math.PI / 180; return [v.at[0] + Math.cos(b) * along + Math.sin(b) * away, v.at[1] - Math.sin(b) * along + Math.cos(b) * away, v.at[2] - 1.5, side, front]; };
  const wide = spec.views[spec.wide], taken = Object.values(wide.marks ?? {}).map(m => (m[0] - wide.at[0]) * Math.cos(wide.bearing * Math.PI / 180) - (m[1] - wide.at[1]) * Math.sin(wide.bearing * Math.PI / 180));
  for (const face of faces) {
    const me = face === 'aatami', tall = spec.views[spec.tall[face] ?? spec.tall.first], right = taken.length === 1 ? taken[0] < 0 : me; if (!wide.marks?.[face]) taken.push(right ? 1 : -1);
    if (tall.shots && !tall.marks?.[face]) tall.shots = { ...near, ...tall.shots }; (tall.marks ??= {})[face] ??= spot(tall, me ? .2 : .1, 3.15); (wide.marks ??= {})[face] ??= spot(wide, (right ? 1 : -1) * 1.2, me ? 3.9 : 4.3, right ? 'left' : 'right', me ? 1 : 0);
  }
}
export async function createStage({ place, url, people, reducedMotion = false, murmur = () => {}, sound = null, over = null }) {
  // `over`: there is no place, only the people, over somebody else's picture (a fight's ground: crew-run/face-talk.js).
  const spec = over ? { near: 1, tone: over.tone, views: { over: { at: [0, 0, 0], bearing: 0, pitch: 0, hfov: 40, size: [1000, 1000], sway: 0, marks: {} } }, shots: { whole: {}, pair: {} }, tall: { first: 'over' }, wide: 'over' } : await fetch(url(`stages/${place}/stage.json`)).then(r => (r.ok ? r.json() : null)).catch(() => null); if (!spec) return null;
  if (!over) room(spec, Object.keys(people));
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: Boolean(over), antialias: false, powerPreference: 'default' }); if (!gl) return null;
  const layer = document.createElement('div'); layer.className = 'talk-layer stage-layer'; layer.setAttribute('aria-hidden', 'true'); canvas.className = 'stage-canvas'; layer.append(canvas);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const program = (v, f) => { const p = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'stage'); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i += 1) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  let placeP, personP; try { if (!over) placeP = program(VERT, PLACE); personP = program(PERSON_V, PERSON); } catch (error) { console.warn('The live place will not draw here:', error.message); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const pictures = new Map();
  /** A picture as a texture; asked for once, and see-through until it is here. */
  function texture(name, { mip = true, data = false } = {}) {
    if (pictures.has(name)) return pictures.get(name);
    const it = { t: gl.createTexture(), ok: false }; pictures.set(name, it); gl.bindTexture(gl.TEXTURE_2D, it.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    it.ready = fetch(url(name)).then(r => (r.ok ? r.blob() : Promise.reject(new Error(name)))).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(img => {
      gl.bindTexture(gl.TEXTURE_2D, it.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); img.close?.();
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, data ? gl.NEAREST : gl.LINEAR);
      if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, data ? gl.NEAREST : gl.LINEAR); it.ok = true; }).catch(() => { it.failed = true; });
    return it;
  }
  const viewPictures = v => { if (over) return []; const f = `stages/${place}/${v}`; if (spec.walk && !still) texture('stages/people/walkers.webp'); const all = [texture(`${f}.webp`), texture(`${f}-soft.webp`, { mip: false }), texture(`${f}-data.webp`, { mip: false, data: true })]; if (spec.views[v].rows) all.push(texture(`${f}-off.webp`)); if (spec.views[v].near) all.push(texture(`${f}-near.webp`)); return all; };
  const facePictures = face => PIECES.filter(k => people[face].pieces[k]).map(k => texture(`stages/people/${face}/${k}.webp`));
  const views = Object.fromEntries(Object.entries(spec.views).map(([name, v]) => { const b = rad(v.bearing), p = rad(v.pitch), W = [Math.sin(b) * Math.cos(p), Math.cos(b) * Math.cos(p), Math.sin(p)], R = [Math.cos(b), -Math.sin(b), 0], U = [R[1] * W[2] - R[2] * W[1], R[2] * W[0] - R[0] * W[2], R[0] * W[1] - R[1] * W[0]]; return [name, { ...v, name, W, R, U, f: v.size[0] / 2 / Math.tan(rad(v.hfov) / 2) }]; }));
  const figures = new Map(); let sharp = SHARP.read(), pace = 33, speaking = null, watch = null, size = { w: 0, h: 0, open: 0 }, raf = 0, last = 0, clock = 0, view = null, next = null, whip = 0, dips = false, shot = 'whole', frames = 0, still = reducedMotion, began = null, dead = false;
  const cam = { x: 0, y: 0, z: 0, f: 1, cx: 0, cy: 0, blur: 0, focus: 4 }; let want = null;
  let told = 0, creep = 0, jolted = -9, parted = false;
  const tram = { x: 0, v: 0, on: false, at: 0 };
  // Who goes by (`walk` in stage.json): a line on the ground, who takes it in turn, and how long nobody does. One way, then the other.
  const FOLK = ['umbrella', 'hood', 'old', 'beanie', 'paper'], STEP = [.0913, .0971, .0825, .1020, .0940], PACE = 15.5;
  const walkers = (still_ => (still_ ? [] : spec.walk ?? []))(reducedMotion).map(w => ({ ...w, t: w.off ?? 0, round: 0, len: Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) }));
  function walk(dt) {
    for (const w of walkers) {
      const who = FOLK.indexOf(w.who[w.round % w.who.length]), [a, b] = w.round % 2 ? [w.b, w.a] : [w.a, w.b], step = STEP[who], all = Math.floor(w.len / step), at = k => { const d = Math.min(1, k * step / w.len); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * d); };
      const n = Math.floor(w.t * PACE), here = at(n), soon = at(n + 9), rail = spec.tram?.side, over = p => rail !== undefined && Math.abs(p[1] - rail) < 1.9;
      const waits = tram.on && over(soon) && !over(here) && tram.x + 14.5 > here[0] && tram.x - here[0] < 34;   // nobody walks in front of a tram
      if (!waits) w.t += dt; else if (n % 8) w.t += dt;
      const k = Math.floor(w.t * PACE); w.on = k <= all; w.at = at(k); w.go = [(b[0] - a[0]) / w.len, (b[1] - a[1]) / w.len]; w.code = who * 16 + k % 16;
      if (k > all + (w.gap ?? 6) * PACE) { w.t = 0; w.round += 1; w.on = false; }
    }
  }

  function figure(face) {
    if (figures.has(face)) return figures.get(face);
    const f = people[face], el = document.createElement('i'); el.className = 'talk-figure staged'; el.dataset.face = face; el.innerHTML = '<i class="talk-head"><i></i></i><i class="mouth1"></i>'; layer.append(el);
    const it = { face, f, el, mouth: 0, tilt: 0, turn: 0, wag: 0, sway: 0, bob: 0, spat: -9, dip: 0, until: 0, shut: 0, blink: 1.2 + Math.random() * 2, on: 0, to: 0, step: 0, phase: Math.random() * 6, dials: dialsOf(), goal: dialsOf(), mood: 'plain', eyes: 1.5, dart: 0, near: 0, nearer: 0, moves: {} }; figures.set(face, it); facePictures(face); return it;
  }
  const wide = () => size.w >= size.h && size.w >= 560;
  // The line that matters: his face and little else, and the street behind it only as light.
  const NEAR = { lens: 2.55, blur: .86, air: .15 };
  /** Where a point of the place is on the glass, in CSS pixels, and how many of them a metre is there. */
  function project(p, v = view) { const e = v.at, d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], dot = a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], z = dot(v.W) - cam.z; return { x: cam.cx + (dot(v.R) - cam.x) / z * cam.f, y: cam.cy - (dot(v.U) - cam.y) / z * cam.f, z, m: cam.f / z }; }
  /** The camera for a shot: how near, how long a lens, and where the person ends up on what the sheet leaves open. */
  function aim() {
    if (!size.w || !view) return null; if (over) return seat(); const { w, h, open } = size, v = view, base = Math.max(w * 1.07 / 2 / Math.tan(rad(v.hfov) / 2), (wide() ? (Math.min(h, open + 24)) * 1.04 : h * .72) / v.size[1] * v.f);
    const who = wide() ? null : [...figures.values()].find(i => i.to > 0 && !i.extra), marks = v.marks ?? {}, others = !who && !wide() && shot === 'others' && v.others, mark = others ? others.at : who && marks[who.face];   // `others`: strangers who are part of the picture
    const all = v.shots ?? spec.shots, s = all[mark ? shot : 'whole'] ?? (mark && shot === 'near' ? { ...all.talk, ...NEAR } : null) ?? spec.shots.whole, out = { x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, f: base * (s.lens ?? 1), blur: s.blur ?? 0, focus: 5 };
    if (!mark || s.horizon) {   // both of them on a wide screen, or nobody yet
      out.cx = w / 2; out.cy = open * (s.horizon ?? .45) - Math.tan(rad(v.pitch)) * out.f; const on = [...figures.values()].filter(i => i.to > 0 && !i.extra && marks[i.face]); if (!on.length || shot === 'whole') { if (mark) out.cx -= (project(mark).x - w / 2) * .35; return hold(out); }
      const p = shot === 'near' ? { ...spec.shots.pair, lens: spec.shots.pair.lens * 1.16, slide: 2.2 * (spec.shots.pair.slide ?? 1) } : spec.shots.pair, lead = marks[speaking], along = m => (m[0] - v.at[0]) * v.R[0] + (m[1] - v.at[1]) * v.R[1], away = m => (m[0] - v.at[0]) * v.W[0] + (m[1] - v.at[1]) * v.W[1]; Object.assign(out, { z: p.z, f: base * p.lens, blur: p.blur, x: lead ? clamp(along(lead) * .07, -.14, .14) * (p.slide ?? 1) : 0, focus: 1 });
      const keep = { ...cam }; Object.assign(cam, out, { cx: 0, cy: 0 }); const tops = on.map(i => project([marks[i.face][0], marks[i.face][1], marks[i.face][2] + people[i.face].metres]).y); Object.assign(cam, keep);
      const bar = Math.min(58, h * .12); out.cy = bar + (open - bar) * p.air - Math.min(...tops); out.focus = lead ? away(lead) : 4; return hold(out);
    }
    out.focus = 0; const bar = Math.min(62, h * .1), at = (m, f, y) => { const keep = { ...cam }; Object.assign(cam, out, { cx: 0, cy: 0 }); const p = project([m[0], m[1], m[2] + y]); Object.assign(cam, keep); return p; };
    if (who && (shot === 'near' || shot === 'talk')) { const f = who.f, near = shot === 'near', far_ = at(mark, 0, 0).z, tall = f.pieces.head[3] * (f.hat ? .8 : 1) * f.metres / (f.feet[1] - f.top); out.f = near ? clamp(Math.min(open * .40, w * .50) * far_ / tall, base * 1.95, base * 3.9) : clamp(Math.min(open * .245, w * .30) * far_ / tall, base * 1.5, base * 2.7); }   // a small head or a big one: near is near
    const head = at(mark, 0, others ? others.metres : people[who.face].metres), foot = at(mark, 0, 0); out.focus = foot.z; out.cy = bar + (open - bar) * (s.air ?? .06) - head.y; out.cx = w * (s.across?.[who?.face] ?? .5) - foot.x; return hold(out);
  }
  /** Over a fight: everybody's head is the same height and stands low, each to their own side, so the ground stays in sight. */
  function seat() {
    const { w, h, open } = size, both = wide(), low = h < 560, floor = both ? h : open, F = 3000, bar = low ? 10 : 58, tall = (both ? .8 : .74) * Math.min(both ? Math.min(h * .4, w * .2, 340) : Math.min(h * .235, w * .54, 250), (floor - bar) * .92);
    for (const it of figures.values()) { const f = it.f, head = f.pieces.head[3] * (f.hat ? .8 : 1) * f.metres / (f.feet[1] - f.top), z = F * head / tall, left = it.side !== 'right', x = w * (both ? left ? (low ? .24 : .21) : (low ? .7 : .79) : left ? .36 : .64), top = floor - tall * (both ? 1.75 : 1.62); view.marks[it.face] = [(x - w / 2) * z / F, z, (h / 2 - top) * z / F - f.metres, left ? 'right' : 'left']; }
    const k = shot === 'near' ? 1.2 : shot === 'listen' ? 1.05 : 1, who = figures.get(speaking), ax = both || !who ? w / 2 : w * (who.side === 'right' ? .64 : .36); return { x: 0, y: 0, z: 0, f: F * k, cx: ax + (w / 2 - ax) * k, cy: floor + (h / 2 - floor) * k, blur: 0, focus: 5 };
  }
  /** The camera never shows what the picture does not have. */
  function hold(o) { if (over) return o; const k = o.f / view.f, half = view.size[1] / 2 * k, side = view.size[0] / 2 * k; o.cy = clamp(o.cy, Math.min(half, Math.min(size.h, size.open + 24) - half), half); o.cx = clamp(o.cx, Math.min(side, size.w - side), Math.max(side, size.w - side)); return o; }
  function lay() {
    const w = layer.clientWidth, h = layer.clientHeight; if (!w || !h) return; const foot = parseFloat(getComputedStyle(layer).getPropertyValue('--foot')) || 0; size = { w, h, open: parted ? h : h - Math.max(0, foot - 12) };
    const most = Math.sqrt(2.3e6 / (w * h)), dpr = Math.max(.55, Math.min(globalThis.devicePixelRatio || 1, 2.2, Math.max(1, most))); let wiped = false; if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); wiped = true; }
    pick(); want = aim(); if (want && frames < 2) Object.assign(cam, want); if (still) { Object.assign(cam, want ?? {}); draw(); } else if (wiped && frames > 1 && ready(view)) draw();   // a canvas is wiped when its size changes: never show that
  }
  /** Which picture of the place: a wide screen has both people on one, a tall one has a picture for each of them. */
  // From one side of a place to the other the camera swings; out of the thing it began with it goes dark for a moment instead.
  const pan = () => (dips ? 0 : whip);
  function pick() { const face = [...figures.values()].find(i => i.to > 0 && !i.extra)?.face, name = shot === 'open' ? spec.opens[wide() ? 'wide' : 'tall'] : wide() ? spec.wide : spec.tall[face] ?? spec.tall.first; const v = views[name]; if (!view || !frames) { view = v; viewPictures(name); return; } const swap = v === view && !wide() && !still && !whip && [...figures.values()].some(i => i.to && i.on < .1) && [...figures.values()].some(i => !i.to && i.on > .4);   // two who share a spot: the same turn of the head as between two views
    if ((v !== view || swap) && next !== v) { next = v; dips = Boolean(spec.opens) && Object.values(spec.opens).some(n => views[n] === view); viewPictures(name); if (still) { view = next; next = null; } } }
  // A telephone that cannot keep up draws the place a little softer; the people and the words stay sharp.
  const back = { fb: gl.createFramebuffer(), t: gl.createTexture(), w: 0, h: 0 };
  function softer(W, H) {
    const w = Math.max(1, Math.round(W * sharp)), h = Math.max(1, Math.round(H * sharp)); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, back.fb);
    if (back.w !== w || back.h !== h) { Object.assign(back, { w, h }); gl.bindTexture(gl.TEXTURE_2D, back.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [q, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, x); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, back.t, 0); }
    gl.viewport(0, 0, w, h);
  }
  function put(W, H) {
    const { p, u } = personP; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, back.t); gl.uniform1i(u.t, 0);
    gl.uniform2f(u.uSize, 1, 1); gl.uniformMatrix3fv(u.uM, false, [1, 0, 0, 0, -1, 0, 0, 1, 1]); gl.uniform4f(u.uBox, 0, 0, 1, 1); gl.uniform1f(u.uA, 1); gl.uniform1f(u.uLod, 0); gl.uniform1f(u.uShade, 1); gl.uniform3f(u.uTone, 1, 1, 1); gl.uniform2f(u.uFade, 0, 0); gl.uniform4f(u.uMouth, 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const ready = v => viewPictures(v.name).every(p => p.ok || p.failed);

  function draw() {
    if (dead || !view || !size.w) return; const W = canvas.width, H = canvas.height, k = W / size.w, v = view; gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.clearColor(...(over ? [0, 0, 0, 0] : [.62, .65, .68, 1])); gl.clear(gl.COLOR_BUFFER_BIT);
    const f = `stages/${place}/${v.name}`, eye = [0, 1, 2].map(i => v.at[i] + v.R[i] * cam.x + v.U[i] * cam.y + v.W[i] * cam.z);
    const pass = front => { const { p, u } = placeP; gl.useProgram(p); const bind = (i, n, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(u[n], i); };
      gl.uniform2f(u.uSize, size.w, size.h); gl.uniform2f(u.uC, cam.cx, cam.cy); gl.uniform2f(u.uPlate, v.size[0], v.size[1]); gl.uniform1f(u.uF, cam.f); gl.uniform1f(u.uPF, v.f); gl.uniform1f(u.uT, still ? 3.2 : clock); gl.uniform1f(u.uBlur, cam.blur); gl.uniform1f(u.uFocus, cam.focus); gl.uniform1f(u.uNear, spec.near); gl.uniform1f(u.uRain, spec.rain ?? 0); gl.uniform1f(u.uWhip, pan()); gl.uniform1f(u.uDpr, front ? k : k * sharp);
      gl.uniform3f(u.uD, cam.x, cam.y, cam.z); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uR, v.R); gl.uniform3fv(u.uU, v.U); gl.uniform3fv(u.uW, v.W); gl.uniform1i(u.uFront, front ? 1 : 0); gl.uniform4f(u.uTram, tram.x, spec.tram?.side ?? 0, 13.5, tram.on && !front ? 1 : 0);
      bind(0, 'tPic', texture(front ? `${f}-near.webp` : `${f}.webp`)); bind(1, 'tSoft', texture(`${f}-soft.webp`)); bind(2, 'tData', texture(`${f}-data.webp`)); gl.uniform1f(u.uWall, v.near?.[0] ?? 0); gl.uniform1f(u.uFar, v.near?.[2] ?? 0); bind(3, 'tTram', texture(spec.tram ? `stages/${place}/tram-n.webp` : `${f}.webp`)); bind(4, 'tNose', texture(spec.tram ? `stages/${place}/tram-${v.W[0] > 0 ? 'front' : 'back'}.webp` : `${f}.webp`)); const out = v.rows && spec.out ? (still ? 3 : Math.floor((clock - (began ?? clock) - spec.out[0]) / spec.out[1]) + 1) : 0; gl.uniform1f(u.uRow, out > 0 && !front ? v.rows[Math.min(out, v.rows.length) - 1] : 0); bind(5, 'tOff', texture(v.rows ? `${f}-off.webp` : `${f}.webp`)); gl.uniform1f(u.uDark, spec.dark ? still ? 2 : Math.max(0, Math.min(spec.dark[2], (clock - (began ?? clock) - spec.dark[0]) / spec.dark[1])) : 0); gl.uniform4fv(u.uSteam, spec.steam ?? [0, 0, 0, 0]); gl.uniform1f(u.uPlume, spec.plume ?? 0);
      const by = front || !spec.walk || still || !texture('stages/people/walkers.webp').ok ? [] : walkers.filter(w => w.on).map(w => ({ w, d: (w.at[0] - eye[0]) * v.W[0] + (w.at[1] - eye[1]) * v.W[1] })).filter(o => o.d > 1).sort((a, b) => a.d - b.d).slice(0, 4);
      gl.uniform1i(u.uWalks, by.length); bind(6, 'tFolk', texture(by.length ? 'stages/people/walkers.webp' : `${f}.webp`)); gl.uniform3fv(u.uFolk, spec.folk ?? [1, 1, 1]); if (by.length) { gl.uniform4fv(u['uWalk[0]'], by.flatMap(({ w }) => [...w.at, w.code])); gl.uniform2fv(u['uGait[0]'], by.flatMap(({ w }) => { const along = w.go[0] * v.R[0] + w.go[1] * v.R[1]; return [(along > 0 ? -1 : 1) * Math.max(.5, Math.abs(along)), 0]; })); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    if (over) { if (!wide()) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.round((size.h - size.open) * k), W, H); } } else { if (sharp < 1) softer(W, H); pass(false); if (sharp < 1) put(W, H); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const row = [...figures.values()].filter(i => i.on > .01 && v.marks?.[i.face]).sort((a, b) => far(b) - far(a)), inFront = i => v.marks[i.face][4] || v.near?.[1];
    for (const it of row) if (!inFront(it)) person(it);
    if (v.near) pass(true);
    for (const it of row) if (inFront(it)) person(it);
    frames += 1;
  }
  const far = it => { const m = view.marks?.[it.face]; return m ? project(m).z : 0; };
  function person(it) {
    const { p, u } = personP, m = view.marks[it.face], f = it.f, lean = it.step * (wide() ? .34 : 0) + it.near * .30, g = [m[0] - view.W[0] * lean, m[1] - view.W[1] * lean, m[2]], at = project(g), px = at.m * f.metres / (f.feet[1] - f.top), listens = it.extra || (wide() && speaking && speaking !== it.face), soft = it.extra && !wide() ? cam.blur * 1.6 : 0;
    const side = over ? (it.on - 1) * (it.side === 'right' ? -34 : 34) : m[0] ? (it.on - 1) * (wide() ? 60 : 0) : 0, x = at.x + side - pan() * cam.f * .55, breath = (still ? 0 : Math.sin(clock * 1.5 + it.phase) * .0035) + it.bob, flip = f.looks && m[3] && m[3] !== f.looks ? -1 : 1, sway = still ? 0 : Math.sin(clock * .55 + it.phase) * .004;
    const A = [px * flip, 0, 0, sway * px * -flip, px * (1 + breath), 0, x - f.feet[0] * px * flip + sway * px * flip * f.feet[1], at.y - f.feet[1] * px * (1 + breath), 1];
    gl.useProgram(p); gl.uniform2f(u.uSize, size.w, size.h); gl.uniform1i(u.t, 0); gl.uniform3fv(u.uTone, spec.tone ?? [1, 1, 1]); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(u.uLod, Math.abs(pan()) * 5 + soft); gl.uniform1f(u.uA, it.on); gl.uniform1f(u.uShade, listens ? .86 : 1); gl.uniform2f(u.uFade, 0, 0); gl.uniform4f(u.uMouth, 0, 0, 0, 0);
    if (!['body', 'head'].every(k => texture(`stages/people/${it.face}/${k}.webp`).ok)) return;   // a slow line: nobody is seen until he is all there
    const quad = (name, box, M = A) => { const t = texture(`stages/people/${it.face}/${name}.webp`); if (!t.ok) return; gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniformMatrix3fv(u.uM, false, M); gl.uniform4fv(u.uBox, box); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    // His feet on the wet ground: a soft dark, and the drawing upside down in it.
    if (!over && texture(`stages/people/${it.face}/body.webp`).ok) {
      gl.uniform1f(u.uShade, 2); gl.uniform1f(u.uA, it.on * .8); quad('body', [f.feet[0] - f.w * .46, f.feet[1] - f.w * .10, f.w * .92, f.w * .20]);
      const M = [...A]; M[3] = -A[3]; M[4] = -A[4]; M[7] = at.y + f.feet[1] * px; gl.uniform1f(u.uShade, .55); gl.uniform1f(u.uLod, 3.4); gl.uniform1f(u.uA, it.on * .26); if (spec.rain || spec.wet) quad('body', f.pieces.body, M); gl.uniform1f(u.uShade, listens ? .86 : 1); gl.uniform1f(u.uLod, Math.abs(pan()) * 5 + soft); gl.uniform1f(u.uA, it.on);
    }
    quad('body', f.pieces.body); const a = rad(it.turn), c = Math.cos(a), s = Math.sin(a), [nx, ny] = f.neck, mul = (P, Q) => [0, 1, 2].flatMap(col => [0, 1, 2].map(row => P[row] * Q[col * 3] + P[3 + row] * Q[col * 3 + 1] + P[6 + row] * Q[col * 3 + 2])), N = mul(A, [c, s, 0, -s, c, 0, nx - c * nx + s * ny, ny - s * nx - c * ny + it.dip, 1]);
    if (f.rig) { const q = f.rig, z = it.dials, mask = f.brows ? 0 : 1; gl.uniform4fv(u.uEyes, q.eyes); gl.uniform4fv(u.uBrows, q.brows); gl.uniform4f(u.uMouth, ...q.mouth, q.E); const k = mask ? 1.25 : 2.1; gl.uniform4f(u.uM1, z[0] * k + (it.mouth && mask ? .012 : 0), z[1] * k, z[2] * k, z[3] * mask); gl.uniform4f(u.uM2, (z[4] + it.dart) * mask, z[5] * mask, z[6] * k * mask, z[7] * k * mask); }
    const spat = clock - it.spat, lips = spat > .30 && spat < .52 ? 3 : it.mouth; quad('head', f.pieces.head, N); if (lips && f.pieces[`mouth${lips}`]) quad(`mouth${lips}`, f.pieces[`mouth${lips}`], N); if (it.shut > 0) for (const l of ['lid0', 'lid1']) if (f.pieces[l]) quad(l, f.pieces[l], N); gl.uniform4f(u.uMouth, 0, 0, 0, 0); if (f.pieces.collar) quad('collar', f.pieces.collar);
    const on = (M, X, Y) => [M[0] * X + M[3] * Y + M[6], M[1] * X + M[4] * Y + M[7]], flat = [1, 0, 0, 0, 1, 0, 0, 0, 1], bare = (mode, x0, y0, w, h, alpha) => { gl.uniform1f(u.uShade, mode); gl.uniform1f(u.uT, still ? 3.2 : clock); gl.uniform1f(u.uA, it.on * alpha); gl.uniformMatrix3fv(u.uM, false, flat); gl.uniform4f(u.uBox, x0 - w / 2, y0 - h, w, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    if (f.cig && f.pieces.cig) {   // it sits in the corner of the mouth, goes up and down with the words, and smokes
      const w = rad(-it.wag), c2 = Math.cos(w), s2 = Math.sin(w), [hx, hy, tx, ty] = f.cig, C = mul(N, [c2, s2, 0, -s2, c2, 0, hx - c2 * hx + s2 * hy, hy - s2 * hx - c2 * hy, 1]), ember = on(C, tx, ty), tall = f.h * px * .34; quad('cig', f.pieces.cig, C); bare(3, ember[0], ember[1], tall * .62, tall, 1 - Math.abs(whip));
    }
    if (spat > .34 && spat < 3) {   // and what she spits goes over her shoulder in a bow, and lies there for a moment
      const from = on(N, f.pieces.mouth3[0] + f.pieces.mouth3[2] * .5, f.pieces.mouth3[1] + f.pieces.mouth3[3] * .6), q = Math.min(1, (spat - .34) / .5), side = -flip * at.m * .62, r = at.m * .017, landed = q >= 1;
      bare(4, from[0] + (x + side - from[0]) * q, from[1] + (at.y - from[1]) * (q * q * 1.25 - q * .25) + r / 2, r * (landed ? 2.8 : 1.9), r * (landed ? .7 : .8), landed ? Math.max(0, 1 - (spat - .84) / 2) : 1);
    }
    // What the rest of the page may ask: where he is on the glass.
    const top = at.y - (f.feet[1] - f.top) * px, tall = at.y - top; Object.assign(it.el.style, { left: `${x - (flip < 0 ? f.w - f.feet[0] : f.feet[0]) * px}px`, top: `${top}px`, width: `${f.w * px}px`, height: `${tall}px` }); for (const [q, b] of [[it.el.firstChild, f.pieces.head], [it.el.lastChild, f.pieces.mouth1]]) Object.assign(q.style, { position: 'absolute', inset: 'auto', left: `${(flip < 0 ? f.w - b[0] - b[2] : b[0]) * px}px`, top: `${(b[1] - f.top) * px}px`, width: `${b[2] * px}px`, height: `${b[3] * px}px` });
  }
  // The tram: it comes, rings if it stood still, goes by and comes again.
  function ride(dt) {
    if (tram.on) { const wait = clock - tram.at; if (wait > (spec.tram.waits ?? 1.6)) { if (!tram.v) sound?.bell(.55); tram.v = Math.min(7.5, tram.v + dt * 1.15); } tram.x -= tram.v * dt; if (tram.x < -70) Object.assign(tram, { on: false, at: clock }); } else if (spec.tram && clock - tram.at > (spec.tram.every ?? 26)) Object.assign(tram, { on: true, x: 60, v: 7.5, at: clock - 99 });
    if (spec.tram) { const d = Math.max(0, -13.5 - (tram.x - view.at[0]), tram.x - view.at[0]); sound?.tram(tram.on ? .55 / (1 + d * .16) * (view.name === spec.tall.first || wide() ? 1 : .8) : 0, tram.v, clamp(-(tram.x + 7 - view.at[0]) * view.R[0] * -.08, -.7, .7)); }
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); if (document.hidden || !layer.isConnected) { last = now; return; } if (now - last < 26) return;   // thirty a second is a drawing's own pace, and half the heat
    const dt = Math.min(.07, (now - last) / 1000 || .033); last = now; if (!ready(view) && frames < 2) return; if (began === null) { began = clock; layer.classList.add('here'); if (spec.tram && shot === 'whole') Object.assign(tram, { on: true, x: spec.tram.stands, v: spec.tram.v ?? 0, at: clock }); }
    // A telephone that cannot keep up gets a slightly softer picture instead of a jerky one.
    if (frames > 20 && !over) { pace += (Math.min(200, dt * 1000) - pace) * .06; if (pace > 46 && sharp > .4) { sharp = Math.max(.4, sharp * Math.max(.6, Math.sqrt(36 / pace))); pace = 33; frames = 2; SHARP.keep(sharp); lay(); } }
    clock += dt;
    if (shot === 'open' && spec.opens.seconds && clock - (began ?? clock) > spec.opens.seconds) { shot = 'whole'; lay(); }   // it began with a thing; now the place round it
    ride(dt); walk(dt);
    if (next && ready(next)) { whip = Math.min(1, (whip || .001) + dt * (dips ? 2.6 : 6.5)); if (whip >= 1) { view = next; next = null; whip = -1; want = aim(); if (want) Object.assign(cam, want); } } else if (whip < 0) { whip = Math.min(0, whip + dt * (dips ? 1.7 : 5.2)); if (whip > -.02) whip = 0; } layer.classList.toggle('panning', Boolean(next || whip)); if (dips) { canvas.style.filter = `brightness(${1 - Math.abs(whip)})`; if (!next && !whip) { dips = false; canvas.style.filter = ''; } }
    if (want) { const e = next && !whip ? 0 : 1 - Math.exp(-dt * (parted ? 6 : 2.6));   // the next picture is still on its way: this one stays as it is until then
      for (const k of Object.keys(want)) cam[k] += (want[k] - cam[k]) * e; const sway = view.sway ?? 1, hx = sway * (Math.sin(clock * .43) * .045 + Math.sin(clock * .91 + 2) * .018), hy = sway * Math.sin(clock * .37 + 1) * .02; const keep = { ...cam }; cam.x += hx; cam.y += hy;
      const k = 1 + creep * smooth((clock - told) / 7), jt = clock - jolted, j = jt < .42 ? (1 - jt / .42) ** 2 * 7 : 0, px = size.w / 2, py = size.open * .34; cam.f *= k; cam.cx = px + (cam.cx - px) * k + Math.sin(jt * 71) * j; cam.cy = py + (cam.cy - py) * k + Math.sin(jt * 53 + 1) * j * .7; hold(cam);   // while he speaks it comes nearer, slowly enough that nobody sees it move
      step(dt); draw(); Object.assign(cam, keep); } else { step(dt); draw(); }
  }
  function step(dt) {
    for (const it of figures.values()) { const here = next && !whip ? it.on : view.marks?.[it.face] ? it.to : 0, quick = next || whip ? 1 : 1 - Math.exp(-dt * 7); it.on += (here - it.on) * quick; it.step += ((speaking === it.face ? 1 : 0) - it.step) * (1 - Math.exp(-dt * 5)); const spat = clock - it.spat, lean = spat < .30 ? 3.2 : spat < .56 ? -5 : it.tilt; body(it, dt); it.turn += (lean + it.sway - it.turn) * (1 - Math.exp(-dt * (spat < .56 ? 17 : 11))); it.wag += ((it.mouth ? 5 + it.mouth * 3 : 0) - it.wag) * (1 - Math.exp(-dt * 16)); if (it.spits && spat > .32) { it.spits = false; sound?.spit?.(); } it.nod = Math.max(0, (it.nod ?? 0) - dt); it.dip = Math.abs(Math.sin((it.nod ?? 0) / .42 * Math.PI)) * it.f.h * .011; if (it.f.brows && it.mouth && !it.word && clock > it.until) it.mouth = 0; it.shut -= dt; it.blink -= dt; if (it.blink < 0) { it.shut = .12; it.blink = 2 + Math.random() * 3.6; } }
  }
  /** The mood comes over a face in a few frames, with the lids shut in the middle of it; the eyes of somebody who only stands there wander. */
  function body(it, dt) {
    const soft = 1 - Math.exp(-dt * 9), at = k => { const t = clock - (it.moves[k] ?? -99); return t < MOVES[k] ? t / MOVES[k] : -1; }; for (let i = 0; i < 8; i += 1) it.dials[i] += (it.goal[i] - it.dials[i]) * soft;
    it.eyes -= dt; if (it.eyes < 0) { it.wander = speaking === it.face || Math.random() < .55 ? 0 : (Math.random() - .5) * .11; it.eyes = it.wander ? .5 + Math.random() * .9 : 1.4 + Math.random() * 2.6; } const look = at('look'), shake = at('shake'), laugh = at('laugh'), back = at('back');
    const m = wide() && view.marks?.[it.face], o = m && [...figures.values()].find(q => q !== it && q.to > 0 && !q.extra && view.marks[q.face]), to = o ? Math.sign(project(view.marks[o.face]).x - project(m).x) * (it.f.looks && m[3] && m[3] !== it.f.looks ? -1 : 1) * .07 : 0;   // two people on one picture look at one another
    it.dart += ((look >= 0 ? (look < .75 ? .11 : 0) : to + (it.wander ?? 0)) - it.dart) * (1 - Math.exp(-dt * 26));
    it.sway = (shake >= 0 ? Math.sin(shake * Math.PI * 4) * 3.1 * (1 - shake) : 0) + (look >= 0 && look < .75 ? 1.2 : 0); it.bob = laugh >= 0 ? Math.abs(Math.sin(laugh * Math.PI * 4)) * -.012 * (1 - laugh) : 0;
    it.near += ((back >= 0 ? -.9 * Math.sin(back * Math.PI) : it.nearer) - it.near) * (1 - Math.exp(-dt * (back >= 0 ? 16 : 3.2)));
  }
  function moodOf(it, mood) { if (!it || !mood || it.mood === mood) return; it.mood = mood; it.goal = dialsOf(mood); if (still) it.dials = [...it.goal]; else it.shut = Math.max(it.shut, .11); }
  // A felt mask cannot open its mouth: what is said shows in the brows, and they keep up with the words and not with the letters.
  const mouth = (it, n) => { if (!it) return; it.el.dataset.mouth = n; if (!it.f.brows) { it.mouth = n; return; } it.word = n; if (n && clock > it.until) { it.mouth = it.mouth === n ? n % 3 + 1 : n; it.until = clock + .34; } }, tilt = (it, deg) => { if (it) it.tilt = clamp(deg, -1.4, 1.4); };
  let talking = null; const hush = () => { talking?.stop(); talking = null; const it = figures.get(speaking); mouth(it, 0); tilt(it, 0); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; layer.classList.remove('here'); });

  return {
    has: face => Boolean(people[face]), layer, live: true,
    mount(host) { if (layer.parentNode !== host) host.prepend(layer); watch?.disconnect(); watch = new ResizeObserver(lay); watch.observe(layer); lay(); requestAnimationFrame(lay); if (!raf && !still) raf = requestAnimationFrame(tick); if (still) Promise.all([...pictures.values()].map(p => p.ready)).then(() => { layer.classList.add('here'); began ??= 0; lay(); }); },
    lay,
    /** `moods`: what each face makes of it, `{ face: mood }`. A face keeps the last one it was given. `beside`: who only stands there; the camera is never about them. */
    show(faces, speaker, how, moods = {}, beside = []) {
      // Somebody who is only spoken of has no mark in this place, and is not drawn.
      hush(); speaking = speaker; const wanted = new Set(faces.map(([f]) => f).filter(f => Object.values(spec.views).some(v => v.marks?.[f]))); for (const [f, side] of faces) if (over && people[f]) { figure(f).side = side; wanted.add(f); } for (const f of beside) if (people[f] && !wanted.has(f)) { figure(f).extra = true; wanted.add(f); } for (const f of wanted) if (people[f]) figure(f); for (const it of figures.values()) { it.nearer = 0; moodOf(it, moods[it.face]); } told = clock; creep = still ? 0 : how === 'near' ? .06 : how === 'talk' || (speaker && !how) ? .028 : 0;
      for (const it of figures.values()) { it.to = wanted.has(it.face) ? 1 : 0; if (still) it.on = it.to; it.el.classList.toggle('gone', !it.to); it.el.classList.toggle('here', Boolean(it.to)); it.el.classList.toggle('listens', Boolean(speaker) && it.face !== speaker); }
      if (still && how === 'open' && spec.opens.seconds) how = 'whole'; shot = how ?? (speaker ? 'talk' : shot === 'open' ? 'whole' : shot); lay(); if (still) Promise.all([...pictures.values()].map(p => p.ready)).then(lay);
    },
    say(line, voice, done) { hush(); const it = figures.get(speaking); talking = typeLine({ line, voice, murmur, reducedMotion, mouth: n => mouth(it, n), tilt: d => tilt(it, d), done }); return talking; },
    hush,
    /** This place begins with a thing and not with a person: the camera is on that first. */
    opens: Boolean(spec.opens),
    /** A nod: what somebody does who would rather not say it. */
    nod(face) { const it = figures.get(face); if (it && !still) it.nod = MOVES.nod; },
    /** Something done and not said (MOVES in moods.js): she spits, he shakes his head, takes a step nearer or one back. */
    act(face, what) { const it = figures.get(face); if (!it || still) return; if (what === 'spit') Object.assign(it, { spat: clock, spits: true }); else if (what === 'nod') it.nod = MOVES.nod; else if (what === 'lean') it.nearer = 1; else if (MOVES[what]) it.moves[what] = clock; },
    /** The words are over: the picture is his alone, and nearer. */
    part() { shot = speaking ? 'near' : shot; size.open = size.h; parted = true; want = aim(); },
    /** The last of it, for the page that comes next (js/cut.js). */
    still(w = 560) { try { draw(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * canvas.height / canvas.width); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .84); } catch { return null; } },
    /** A blow of a word: the picture itself gives a little. */
    jolt() { if (!still) jolted = clock; },
    clear() { hush(); sound?.tram(0); cancelAnimationFrame(raf); raf = 0; watch?.disconnect(); layer.remove(); dead = true; for (const p of pictures.values()) gl.deleteTexture(p.t); pictures.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    get debug() { return { size, speaking, shot, view: view?.name, frames, cam: { ...cam }, want, tram: { ...tram }, ready: view ? ready(view) : false, faces: [...figures.keys()], shown: [...figures.values()].filter(i => i.to).map(i => i.face), set(o) { Object.assign(cam, o); want = null; draw(); }, tick(t) { clock = t; draw(); }, step(dt) { clock += dt; ride(dt); walk(dt); if (want) Object.assign(cam, want); step(dt); draw(); return canvas.toDataURL('image/png'); } }; },
  };
}
