// What a face does with a line. The people are one drawing each; stage.js bends the brows, the lids, the eyes and the
// corners of the mouth of that drawing (`rig` in figure.json, web/tools/stage/rig.py), so a mood is eight small numbers and
// not another picture. All of them are in eye distances: brow up, inner ends down (`tilt`), the far brow alone (`one`), lids
// apart (`open`), a look aside or up (`gaze`, `up`), the corners of the mouth (`smile`) and the middle of it (`pout`).
// content/talks-v1.json says which: `mood` on a line, `hears` for whoever it is said to, `does` for the rest of the body.
export const DIALS = ['brow', 'tilt', 'one', 'open', 'gaze', 'up', 'smile', 'pout'];
export const MOODS = {
  plain: {},
  angry: { brow: -.05, tilt: .10, open: -.22, smile: -.05 },
  cold: { brow: -.035, tilt: .03, open: -.36, smile: -.02 },
  worried: { brow: .05, tilt: -.11, open: .10, smile: -.045 },
  startled: { brow: .13, tilt: -.03, open: .26, smile: -.02, pout: .01 },
  pleased: { brow: .05, open: -.16, smile: .11, pout: -.02 },
  sly: { brow: -.01, one: .13, open: -.22, smile: .08 },
  wary: { brow: -.03, tilt: .03, one: .11, open: -.34, gaze: -.05, smile: -.02 },
  sad: { brow: .01, tilt: -.13, open: -.26, up: .03, smile: -.07 },
  tired: { brow: -.01, tilt: -.06, open: -.42, up: .03, smile: -.03 },
  aside: { brow: .03, open: -.05, gaze: .09 },
  down: { brow: -.01, tilt: -.05, open: -.30, up: .06, smile: -.03 },
  bold: { brow: .03, tilt: .06, open: .10, smile: .02 },
};
/** What the rest of the body can do, and how long it takes, in seconds. */
export const MOVES = { nod: .84, shake: .95, laugh: .8, look: 1.3, back: 1.1, lean: 0, spit: 0 };
export const SHOTS = ['near', 'talk', 'listen', 'whole', 'open'];
export const dialsOf = mood => DIALS.map(d => (MOODS[mood] ?? MOODS.plain)[d] ?? 0);
/** `*so*` in a line is the word that matters: the plain words, and where the loud ones begin and end. */
export function marked(text = '') { const loud = []; let plain = '', from = -1; for (const c of text) if (c === '*') { if (from < 0) from = plain.length; else { loud.push([from, plain.length]); from = -1; } } else plain += c; return { plain, loud }; }
