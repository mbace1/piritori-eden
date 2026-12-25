// A painted place that fills the screen and is alive (owner, 25 December 2026:
// "layered UI with a animated art should be the view").
//
// A painting is one flat picture. What makes it a place is laid over it: its own
// lamps, breathing or struggling, rain, a car passing, and a slow camera. All of
// it is CSS on a handful of elements, so a phone pays for a picture and some
// gradients and not for a scene. Everything is still for whoever asked for less
// motion, and with nothing over it a painting is still the painting.
//
// `see` is the part of the painting that has a picture in it, top and bottom:
// some end in a black strip that was left for an older interface. `at` is what to
// keep in view when a tall screen shows a third of the width. A lamp is
// [x, y, how wide, colour, how it burns], measured off the painting itself.

const WARM = '255, 176, 92', RED = '255, 74, 58', GREEN = '92, 255, 178', BLUE = '120, 176, 255', PALE = '255, 232, 196';

export const SCENES = {
  'scene-piritori-square-v01': { at: [.46, .5], rain: true, cars: true, lamps: [[.27, .17, .13, WARM], [.5, .05, .1, GREEN, 'slow'], [.643, .14, .13, WARM], [.2, .68, .2, WARM], [.277, .676, .09, RED, 'bad'], [.685, .78, .14, WARM], [.934, .487, .13, WARM], [.07, .616, .13, WARM]] },
  'scene-hakaniemi-square-v01': { see: [0, .775], at: [.56, .3], rain: true, lamps: [[.645, .15, .15, WARM], [.4, .46, .5, WARM, 'slow']] },
  'scene-kallio-service-yard-v01': { see: [0, .7], at: [.62, .3], rain: true, lamps: [[.4, .125, .2, WARM, 'bad'], [.905, .3, .22, WARM, 'slow'], [.405, .45, .12, WARM, 'bad']] },
  'scene-kallio-backyard-v01': { see: [0, .76], at: [.6, .32], rain: true, lamps: [[.785, .17, .26, WARM], [.07, .27, .09, WARM, 'slow'], [.3, .1, .09, WARM]] },
  'scene-courtyard-prototype-v05': { see: [0, .77], at: [.56, .3], rain: true, lamps: [[.594, .215, .15, WARM], [.44, .1, .09, WARM, 'slow'], [.72, .22, .09, WARM, 'bad'], [.86, .25, .09, WARM]] },
  'scene-karhupuisto-clearing-v01': { see: [0, .78], at: [.55, .3], rain: true, lamps: [[.45, .09, .13, WARM], [.535, .05, .12, WARM, 'slow'], [.752, .26, .14, WARM], [.895, .415, .13, WARM, 'bad'], [.172, .325, .13, WARM]] },
  'scene-karhupuisto-v01': { at: [.6, .42], rain: true, lift: 1.25, lamps: [[.6, .13, .16, WARM, 'slow'], [.96, .21, .09, WARM], [.02, .24, .09, WARM, 'bad']] },
  'scene-harju-pitch-v01': { at: [.56, .32], rain: true, lift: 1.1, lamps: [[.5, .2, .16, WARM], [.815, .19, .12, WARM], [.576, .126, .1, WARM, 'slow'], [.07, .33, .13, WARM], [.19, .155, .12, WARM], [.3, .76, .14, WARM, 'bad']] },
  'scene-jade-lantern-front-v01': { at: [.42, .5], rain: true, cars: true, lamps: [[.35, .49, .42, PALE, 'slow'], [.582, .41, .16, WARM, 'bad'], [.774, .1, .14, WARM], [.95, .13, .12, WARM]] },
  'scene-sornainen-docks-v02': { at: [.42, .42], rain: true, lift: 1.55, lamps: [[.215, .146, .18, WARM], [.835, .166, .2, WARM, 'bad'], [.72, .15, .06, PALE, 'slow']] },
  'scene-bank-counter-v01': { at: [.6, .42], lamps: [[.65, .02, .5, PALE, 'slow'], [.1, .2, .12, BLUE, 'slow']] },
  'scene-scene-club-v01': { at: [.64, .46], lamps: [[.476, .066, .3, PALE, 'bad'], [.637, .5, .16, WARM, 'slow'], [.742, .38, .1, BLUE, 'tv'], [.79, .61, .14, BLUE, 'tv'], [.88, .585, .13, BLUE, 'tv']] },
  'scene-toko-noodles-empty-v01': { see: [0, .655], at: [.47, .36], lamps: [[.045, .17, .16, WARM, 'slow'], [.935, .37, .12, WARM], [.5, .05, .5, WARM, 'slow']], steam: [.135, .27] },
};
// The painted quay still has its blue drawing lines on it, so the docks stand in.
const INSTEAD = { 'scene-sornainen-quay-v01': 'scene-sornainen-docks-v02' };
export const sceneFor = id => INSTEAD[id] ?? id;

const pct = v => `${(v * 100).toFixed(2)}%`;
/** What lies over a painting. `inside` is the picture itself, already written. */
export function pictureHtml(id, inside, { ratio = 16 / 9 } = {}) {
  const scene = SCENES[id] ?? {};
  const lamps = (scene.lamps ?? []).map(([x, y, r, rgb, how = ''], i) => `<i class="lamp ${how}" style="left:${pct(x)};top:${pct(y)};width:${pct(r)};--lamp:${rgb};--turn:-${(i * 1.37).toFixed(2)}s"></i>`).join('');
  return `<div class="picture" data-scene="${id ?? ''}" data-ratio="${ratio.toFixed(4)}"${scene.lift ? ` style="--lift:${scene.lift}"` : ''}>
      ${inside}
      <div class="lamps" aria-hidden="true">${lamps}${scene.cars ? '<i class="car-light"></i>' : ''}${scene.steam ? `<i class="steam" style="left:${pct(scene.steam[0])};top:${pct(scene.steam[1])}"></i>` : ''}</div>
    </div>${scene.rain ? '<i class="rain near" aria-hidden="true"></i><i class="rain far" aria-hidden="true"></i>' : ''}`;
}

const SPARE = 1.05; // the slow camera needs a little picture outside the frame
/** Lay the picture so that what matters is in the part of the screen nothing covers. */
export function fitPicture(viewport, { right = 0, bottom = 0 } = {}) {
  const el = viewport?.querySelector('.picture'); if (!el) return null;
  const w = viewport.clientWidth, h = viewport.clientHeight; if (!w || !h) return null;
  const { see: [t, b] = [0, 1], at: [ax, ay] = [.5, .45] } = SCENES[el.dataset.scene] ?? {}, ratio = Number(el.dataset.ratio) || 16 / 9;
  // Tall enough for its useful part to fill the open height, wide enough for the whole screen.
  const open = h - bottom, H = Math.max(w / ratio, open / (b - t)) * SPARE, W = H * ratio;
  const left = Math.min(0, Math.max(w - W, (w - right) / 2 - ax * W)), top = Math.min(-t * H, Math.max(open - b * H, open / 2 - ay * H));
  Object.assign(el.style, { width: `${W.toFixed(1)}px`, height: `${H.toFixed(1)}px`, left: `${left.toFixed(1)}px`, top: `${top.toFixed(1)}px` });
  return { W, H, left, top };
}
/** The lamps and the rain are written again on every change of screen. This keeps
 *  them where they were, so a tap never makes the rain start over. */
export const sceneClock = () => `-${(performance.now() / 1000).toFixed(2)}s`;
