// The story's scenes: a film of the game's own drawn places and people (art/v3/story/,
// made by web/tools/arrival-film/drawn.cjs), one line at a time on the paper strip people talk on.
// Owner, 25 December 2026: "Even cinematic story telling moments"; 26 December:
// "No more these. Can be done with 3d", and then "at the level of quality where
// someone who does this for a living would be impressed". The rules are in
// design/STORY_PLAN.md §5: any tap skips it, it plays once by itself, it can be
// watched again, and it never touches the save.
//
// One clock tells everything. While the film runs it is the film's own; where
// there is no film (it did not come in time, a phone saves its data, less motion
// is asked for) it is the wall's, and the same story is told in stills out of the
// film, cut where the film cuts. Nothing is ever black, and it always ends.
const HERE = new URL('../../../art/v3/story/', import.meta.url), HOME = 620, FADE = 420, WAIT = 2600, STUCK = 2.5, EASE = 'cubic-bezier(.45, .05, .15, 1)';
let playing = null;

/** For tests: what is on, how it is told and where it is. */
export const scene = () => playing;

/**
 * @param shots  [{ picture, seconds, push?, at? }]: the cuts, in order; what is
 *               seen of each when there is no film, how far the camera goes in
 *               ([from, to]) and at what (`at`, as CSS says a point).
 * @param lines  [{ from, to, text }]: what is written under it, in film seconds
 * @param film   the film's name, or nothing
 * @param sound  { play(from), stop() }: what it sounds like, on the same clock
 * @param inside the element it covers (its colours and letters are used)
 * @param home   where it goes when it is over: () => a point on the screen, or null
 * @returns      a promise of 'end' or 'skipped'
 */
export function playScene(shots, { inside, label, lines = [], film = null, sound = null, home = () => null, still = matchMedia('(prefers-reduced-motion: reduce)').matches }) {
  const tall = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'tall' : 'wide', veil = document.createElement('div'), others = [...inside.children].filter(el => !el.inert), back = document.activeElement;
  let t = 0; const cuts = shots.map(s => { const at = t; t += s.seconds; return at; }), end = t, moving = Boolean(film) && !still && !navigator.connection?.saveData;
  veil.className = `story${still ? ' still' : ''}`; veil.id = 'story'; veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-label', label);
  veil.innerHTML = '<div class="story-pictures" aria-hidden="true"></div><div class="story-words" aria-live="polite"><div class="paper story-paper"><p></p></div></div><button class="story-skip" type="button">SKIP</button>';
  const pictures = veil.firstElementChild, words = veil.querySelector('.story-words'), text = veil.querySelector('p');
  const frames = shots.map(({ seconds, push = [1.02, 1.07], at = '50% 50%' }) => {
    const img = document.createElement('img'); img.className = 'story-picture'; img.alt = ''; img.style.cssText = `--from: ${push[0]}; --to: ${push[1]}; --at: ${at}; --long: ${seconds + .6}s`; pictures.append(img); return img;
  });
  // Two stills ahead, not all of them at once; and none but the first while there is a film.
  const fetchTo = last => frames.slice(0, last + 1).forEach((img, i) => { if (!img.src) img.src = new URL(`${shots[i].picture}-${tall}.jpg?v=2`, HERE); });
  const video = moving ? document.createElement('video') : null;
  if (video) { Object.assign(video, { muted: true, playsInline: true, preload: 'auto', disablePictureInPicture: true, src: new URL(`${film}-${tall}.mp4?v=2`, HERE) }); video.setAttribute('playsinline', ''); video.className = 'story-film'; pictures.append(video); }
  inside.append(veil); for (const el of others) el.inert = true; veil.querySelector('.story-skip').focus({ preventScroll: true });
  return new Promise(resolve => {
    let over = false, told = video ? 'waiting' : 'stills', since = performance.now(), base = 0, frame = 0, shown = -1, said = null, heard = false, last = 0, moved = since;
    playing = { get shot() { return Math.max(0, shown); }, of: shots.length, get picture() { return shots[Math.max(0, shown)].picture; }, still, get told() { return told; }, get at() { return clock(); }, end };
    const clock = () => told === 'film' ? video.currentTime : told === 'waiting' ? 0 : Math.min(end, base + (performance.now() - since) / 1000);
    const hear = yes => { if (yes === heard) return; heard = yes; if (yes) sound?.play(clock()); else sound?.stop(); };
    // The film did not come, or stopped for too long: the rest is told in stills, from where it was.
    const stills = () => { if (over || told === 'stills') return; base = clock(); told = 'stills'; since = performance.now(); video.classList.remove('on'); video.pause(); video.removeAttribute('src'); video.load(); shown = -1; hear(true); };
    const tick = () => {
      if (over) return; frame = requestAnimationFrame(tick); const now = performance.now();
      if (told === 'waiting') { if (now - since > WAIT) stills(); }
      else if (told === 'film') {
        if (document.hidden) moved = now;
        else if (video.ended) return finish('end');
        else if (video.currentTime !== last) { last = video.currentTime; moved = now; hear(true); }
        else { if (now - moved > 350) hear(false); if (now - moved > STUCK * 1000) stills(); }
      }
      const s = clock(); if (told === 'stills' && s >= end) return finish('end');
      let i = cuts.length - 1; while (i > 0 && cuts[i] > s) i -= 1;
      if (i !== shown) {
        shown = i; fetchTo(told === 'stills' ? i + 2 : 0); const img = frames[i], put = () => { if (!over && shown === i) frames.forEach((f, n) => f.classList.toggle('on', n === i)); };
        if (told === 'stills' || !i) { if (img.complete && img.naturalWidth) put(); else img.addEventListener('load', put, { once: true }); }
      }
      const line = told === 'waiting' ? null : lines.find(l => s >= l.from && s < l.to) ?? null;
      if (line !== said) { said = line; words.classList.remove('said'); if (line) { text.textContent = line.text; void words.offsetWidth; words.classList.add('said'); } }
    };
    const finish = how => {
      if (over) return; over = true; cancelAnimationFrame(frame); playing = null; window.removeEventListener('keydown', key, true); video?.pause(); sound?.stop(how === 'end' ? .6 : .2);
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
    if (video) {
      video.addEventListener('playing', () => { if (told !== 'waiting' || over) return; told = 'film'; moved = performance.now(); video.classList.add('on'); });
      video.addEventListener('error', stills); video.play().catch(stills);
    } else hear(true);
    fetchTo(video ? 0 : 1); tick();
  });
}
