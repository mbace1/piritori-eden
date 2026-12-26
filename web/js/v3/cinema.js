// The story's scenes: pictures taken in the game's own 3D places (art/v3/story/,
// made by web/tools/build-story-pictures.cjs), a slow camera on each, one line at
// a time on the paper strip people talk on. Owner, 25 December 2026: "Even
// cinematic story telling moments"; 26 December, of the flat drawing this
// replaces: "No more these. Can be done with 3d". The rules are in
// design/STORY_PLAN.md §5: any tap skips it, it plays once by itself, it can be
// watched again, and it never touches the save.
//
// Nothing is ever black: a picture that has not arrived when its turn comes lets
// the one before it stay, and the lines go on. With less motion asked for, the
// pictures stand still and change without a fade.
const PICTURES = new URL('../../../art/v3/story/', import.meta.url), HOME = 620, FADE = 420, EASE = 'cubic-bezier(.45, .05, .15, 1)';
let playing = null;

/** For tests: what is on, and which picture of it. */
export const scene = () => playing;

/**
 * @param shots  [{ picture, seconds, line?, keep?, push?, at?, sound? }]: what is
 *               seen and for how long, what is written under it (`keep`: the line
 *               before stays), how far the camera goes in ([from, to]) and at what
 *               (`at`, as CSS says a point), what is heard as it comes.
 * @param inside the element it covers (its colours and letters are used)
 * @param home   where it goes when it is over: () => a point on the screen, or null
 * @returns      a promise of 'end' or 'skipped'
 */
export function playScene(shots, { inside, label, home = () => null, still = matchMedia('(prefers-reduced-motion: reduce)').matches }) {
  const tall = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'tall' : 'wide', veil = document.createElement('div'), others = [...inside.children].filter(el => !el.inert), back = document.activeElement;
  veil.className = `story${still ? ' still' : ''}`; veil.id = 'story'; veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-label', label);
  veil.innerHTML = '<div class="story-pictures" aria-hidden="true"></div><div class="story-words" aria-live="polite"><div class="paper story-paper"><p></p></div></div><button class="story-skip" type="button">SKIP</button>';
  const words = veil.querySelector('.story-words'), text = veil.querySelector('p');
  const frames = shots.map(({ seconds, push = [1.02, 1.09], at = '50% 50%' }) => {
    const img = document.createElement('img'); img.className = 'story-picture'; img.alt = ''; img.style.cssText = `--from: ${push[0]}; --to: ${push[1]}; --at: ${at}; --long: ${seconds + .6}s`; veil.firstElementChild.append(img); return img;
  });
  // Two pictures ahead, not all of them at once.
  const fetchTo = last => frames.slice(0, last + 1).forEach((img, i) => { if (!img.src) img.src = new URL(`${shots[i].picture}-${tall}.jpg`, PICTURES); });
  inside.append(veil); for (const el of others) el.inert = true; veil.querySelector('.story-skip').focus({ preventScroll: true });
  return new Promise(resolve => {
    let timer = 0, over = false;
    const show = i => {
      if (over) return; if (i >= shots.length) return finish('end');
      const shot = shots[i], img = frames[i]; fetchTo(i + 2); playing = { shot: i, of: shots.length, picture: shot.picture, still };
      const put = () => { if (!over && playing.shot === i) frames.forEach((f, n) => f.classList.toggle('on', n === i)); };
      if (img.complete && img.naturalWidth) put(); else img.addEventListener('load', put, { once: true });
      if (!shot.keep) { words.classList.remove('said'); if (shot.line) { text.textContent = shot.line; void words.offsetWidth; words.classList.add('said'); } }
      shot.sound?.(); timer = setTimeout(show, shot.seconds * 1000, i + 1);
    };
    const finish = how => {
      if (over) return; over = true; clearTimeout(timer); playing = null; window.removeEventListener('keydown', key, true);
      for (const el of others) el.inert = false;
      let left = false; const gone = () => { if (left) return; left = true; veil.remove(); if (back?.isConnected && document.activeElement === document.body) back.focus({ preventScroll: true }); resolve(how); }, spot = still ? null : home();
      if (still) return gone(); veil.classList.add('leaving');
      // It goes into him where he stands on the map, the way a place does (passage.js).
      const r = veil.getBoundingClientRect(), full = Math.hypot(r.width, r.height), move = spot ? veil.animate([{ clipPath: `circle(${full}px at ${spot.x - r.left}px ${spot.y - r.top}px)` }, { clipPath: `circle(0px at ${spot.x - r.left}px ${spot.y - r.top}px)` }], { duration: HOME, easing: EASE, fill: 'forwards' }) : veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, fill: 'forwards' });
      move.onfinish = move.oncancel = gone; setTimeout(gone, HOME + 400);
    };
    // The key that skips must not also press what is under it, so it ends here.
    const key = event => { if (event.key === 'Tab' || event.metaKey || event.ctrlKey || event.altKey) return; event.preventDefault(); event.stopImmediatePropagation(); finish('skipped'); };
    window.addEventListener('keydown', key, true); veil.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); finish('skipped'); });
    show(0);
  });
}
