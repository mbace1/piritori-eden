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
  'scene-jade-lantern-front-v01': { at: [.42, .5], rain: true, cars: true, lamps: [[.35, .49, .42, PALE, 'slow'], [.582, .41, .16, WARM, 'bad'], [.774, .1, .14, WARM], [.95, .13, .12, WARM]] },
  'scene-bank-counter-v01': { at: [.6, .42], lamps: [[.65, .02, .5, PALE, 'slow'], [.1, .2, .12, BLUE, 'slow']] },
  'scene-scene-club-v01': { at: [.64, .46], lamps: [[.476, .066, .3, PALE, 'bad'], [.637, .5, .16, WARM, 'slow'], [.742, .38, .1, BLUE, 'tv'], [.79, .61, .14, BLUE, 'tv'], [.88, .585, .13, BLUE, 'tv']] },
  'scene-toko-noodles-empty-v01': { see: [0, .655], at: [.47, .36], lamps: [[.045, .17, .16, WARM, 'slow'], [.935, .37, .12, WARM], [.5, .05, .5, WARM, 'slow']], steam: [.135, .27] },
};
// Owner, 25 December 2026: "No need to show the empty squares concept art.. those
// were mainly meant as backgrounds if the 2d style would have worked". They are
// drawn from above, with nobody on them. Where the story still names one, the
// place itself is shown instead: its own 3D set, filmed at night from where
// somebody would stand (`art/v3/places/`, web/tools/build-door-pictures.cjs).
export const SQUARES = {
  'scene-piritori-square-v01': 'piritori', 'scene-hakaniemi-square-v01': 'hakaniemi', 'scene-kallio-service-yard-v01': 'linjat_yard',
  'scene-kallio-backyard-v01': 'torkkelinmaki', 'scene-courtyard-prototype-v05': 'torkkelinmaki', 'scene-harju-pitch-v01': 'harju',
  'scene-karhupuisto-v01': 'karhupuisto', 'scene-karhupuisto-clearing-v01': 'karhupuisto',
  'scene-sornainen-docks-v02': 'sornainen_harbour', 'scene-sornainen-quay-v01': 'sornainen_harbour',
};
// What to keep in view of each film when the screen is tall.
Object.assign(SCENES, {
  'place-piritori': { at: [.4, .42] }, 'place-hakaniemi': { at: [.3, .4] }, 'place-vaasankatu': { at: [.6, .42] }, 'place-linjat_yard': { at: [.42, .42] }, 'place-suvilahti': { at: [.55, .42] },
  'place-sornainen_harbour': { at: [.45, .4] }, 'place-karhupuisto': { at: [.35, .45] }, 'place-torkkelinmaki': { at: [.6, .42] }, 'place-harju': { at: [.35, .42] },
});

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
