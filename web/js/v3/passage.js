// From the map into the place and back again, as one movement (owner, 24
// December 2026: "Smooth movements from art to map and in map movement").
//
// The camera pushes in on where Aatami stands and the place comes up out of him,
// round at first, until it is the picture at the top of the screen. Leaving, the
// picture goes back into him while the map pulls out. It is only a picture of
// the change: the new screen is already there and can be tapped, nothing waits
// for this, and a screen redrawn half way simply ends it. None of it for whoever
// asked for less motion.
import { comeOut, spotsAhead } from './city-board.js?v=10';

export const PLACES = new Set(['place', 'encounter', 'visit', 'shop', 'ramen', 'case', 'road']);
const INTO = 520, BACK = 560, TOKEN = 24, SMALL = .34, EASE = 'cubic-bezier(.45, .05, .15, 1)';
const middle = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
let held = null, playing = null;

/** The map as it is now, its canvas copied and its places no longer buttons. */
function copyMap(stage) {
  const box = document.createElement('div'), zoom = document.createElement('div'), ground = stage.querySelector('canvas'), copy = document.createElement('canvas'), marks = stage.querySelector('.city-map')?.cloneNode(true);
  if (ground?.width) { copy.width = ground.width; copy.height = ground.height; copy.getContext('2d').drawImage(ground, 0, 0); }
  box.append(zoom); zoom.append(copy); if (!marks) return box;
  for (const el of [marks, ...marks.querySelectorAll('*')]) for (const { name } of [...el.attributes]) if (/^(data-|aria-|id$|role$|tabindex$)/.test(name) && !(name === 'id' && el.tagName === 'clipPath')) el.removeAttribute(name);
  zoom.append(marks); return box;
}
/** The place's picture as it is now, moving or not, cut the way the screen cuts it. */
function copyPicture(viewport) {
  const from = viewport.querySelector('.scene-image'), w = from?.videoWidth || from?.naturalWidth || from?.width, h = from?.videoHeight || from?.naturalHeight || from?.height;
  if (!w || !h) return null;
  const out = document.createElement('canvas'), W = out.width = viewport.clientWidth, H = out.height = viewport.clientHeight, k = Math.max(W / w, H / h);
  try { out.getContext('2d').drawImage(from, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k); } catch { return null; }
  return out;
}

/** Before the screen is rewritten: keep what this movement starts from. */
export function leave(root, from, to, still) {
  held = null; playing = null;
  if (still || document.hidden || from === to) return;
  const frame = root.getBoundingClientRect(), lay = (el, r) => { el.className = `passage ${el.className}`.trim(); el.setAttribute('aria-hidden', 'true'); el.inert = true; Object.assign(el.style, { left: `${r.left - frame.left}px`, top: `${r.top - frame.top}px`, width: `${r.width}px`, height: `${r.height}px` }); return el; };
  if (from === 'route' && PLACES.has(to)) {
    const stage = root.querySelector('.map-stage'), him = stage?.querySelector('.map-aatami circle')?.getBoundingClientRect(); if (!him?.width) return;
    const r = stage.getBoundingClientRect(); held = { into: true, ghost: lay(copyMap(stage), r), spot: middle(him), at: { x: middle(him).x - r.left, y: middle(him).y - r.top } };
  } else if (to === 'route' && PLACES.has(from)) {
    const viewport = root.querySelector('.scene-viewport'), picture = viewport && copyPicture(viewport);
    if (picture) held = { ghost: lay(picture, viewport.getBoundingClientRect()), was: middle(viewport.getBoundingClientRect()) };
    comeOut();
  }
}

/** After it is rewritten and laid out: play it. */
export function arrive(root) {
  const h = held; held = null; if (!h) return;
  const all = [], play = (el, frames, ms, more = {}) => { if (el) all.push(el.animate(frames, { duration: ms, easing: EASE, fill: 'backwards', ...more })); };
  root.append(h.ghost);
  if (h.into) {
    const card = root.querySelector('.scene-card'), layout = root.firstElementChild;
    // Zoomed inside its own frame, so the screen never grows a scroll bar.
    const zoom = h.ghost.firstElementChild; zoom.style.transformOrigin = `${h.at.x}px ${h.at.y}px`;
    play(zoom, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .2 }, { opacity: 0, offset: .72 }, { transform: 'scale(2.6)', opacity: 0 }], INTO, { fill: 'both' });
    play(zoom.querySelector('svg'), [{ opacity: 1 }, { opacity: 0 }], INTO * .3, { fill: 'both' }); // names never lie over the words that are coming
    if (card) {
      const c = card.getBoundingClientRect(), m = middle(c), full = Math.hypot(c.width, c.height) / 2; card.classList.add('passing');
      play(card, [{ transform: `translate(${h.spot.x - m.x}px, ${h.spot.y - m.y}px) scale(${SMALL})`, clipPath: `circle(${TOKEN / SMALL}px at 50% 50%)` }, { transform: 'none', clipPath: `circle(${full}px at 50% 50%)` }], INTO);
      for (const el of layout.children) if (el !== card) play(el, [{ opacity: 0 }, { opacity: 1 }], INTO * .5, { delay: INTO * .3 });
    } else play(layout, [{ opacity: 0 }, { opacity: 1 }], INTO * .6, { delay: INTO * .3 });
  } else {
    // The map is still pulling out under it, so it is aimed at where he will be.
    const steps = Array.from({ length: 13 }, (_, i) => i / 12), him = spotsAhead(steps.map(u => u * BACK)); if (!him) { h.ghost.remove(); return; }
    const r = h.ghost.getBoundingClientRect(), full = Math.hypot(r.width, r.height) / 2, mix = (a, b, e) => a + (b - a) * e;
    play(h.ghost, steps.map((u, i) => { const e = u * u * (3 - 2 * u); return { offset: u, opacity: Math.min(1, (1 - u) / .2), transform: `translate(${(him[i].x - h.was.x) * e}px, ${(him[i].y - h.was.y) * e}px) scale(${mix(1, SMALL, e)})`, clipPath: `circle(${mix(full, TOKEN / SMALL, e)}px at 50% 50%)` }; }), BACK, { fill: 'both', easing: 'linear' });
    play(root.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], BACK * .4);
  }
  playing = h.into ? 'into' : 'back';
  Promise.allSettled(all.map(a => a.finished)).then(() => { h.ghost.remove(); root.querySelector('.scene-card.passing')?.classList.remove('passing'); if (!held) playing = null; });
}
/** For the gates and the console. */
export const passage = () => playing;
