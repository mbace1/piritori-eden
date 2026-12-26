// The story's films: shots from the game's own places (art/v3/films/, made by
// web/tools/build-scene-films.cjs), one line at a time on the paper strip
// people talk on. Owner, 25 December 2026: "Even cinematic story telling
// moments." The rules are in design/STORY_PLAN.md §5: any tap skips it, it
// plays once by itself, it can be watched again, and it never touches the save.
//
// Nothing is ever black. Every shot has its own still; a film that is ready when
// its turn comes plays instead, and where it is not (no network, a phone saving
// its battery, less motion asked for) the still stays and the story is the same.
// Only the first shot, which has nobody before it to wait behind, may start
// moving once it is on.
const FILMS = new URL('../../../art/v3/films/', import.meta.url), FADE = 420, HOME = 620, EASE = 'cubic-bezier(.45, .05, .15, 1)';
let playing = null;

/** For tests: what is on, and which shot of it. */
export const film = () => playing;

/**
 * @param shots  [{ film, seconds, line?, sound? }]: which film, how long it
 *               stays, what is written under it, what is heard as it comes.
 * @param inside the element it covers (its colours and letters are used)
 * @param home   where it goes when it is over: () => a point on the screen, or null
 * @returns      a promise of 'end' or 'skipped'
 */
export function playFilm(shots, { inside, label, home = () => null, still = matchMedia('(prefers-reduced-motion: reduce)').matches }) {
  const tall = matchMedia('(max-aspect-ratio: 1/1)').matches ? 'tall' : 'wide', veil = document.createElement('div'), others = [...inside.children].filter(el => !el.inert), back = document.activeElement;
  veil.className = `film${still ? ' still' : ''}`; veil.id = 'film'; veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-label', label);
  veil.innerHTML = '<div class="film-picture" aria-hidden="true"></div><div class="film-words" aria-live="polite"><div class="paper film-paper"><p></p></div></div><button class="film-skip" type="button">SKIP</button>';
  const picture = veil.firstElementChild, words = veil.querySelector('.film-words'), text = veil.querySelector('p');
  const frames = shots.map(shot => {
    const box = document.createElement('div'), img = document.createElement('img'); box.className = 'film-shot'; img.alt = ''; img.src = new URL(`${shot.film}-${tall}.jpg`, FILMS); box.append(img); picture.append(box);
    return { box, video: null, ready: false };
  });
  // The next film is fetched while this one plays, never all of them at once. A
  // phone only fetches what it is asked to play, so it is played and stopped.
  const fetchFilm = i => {
    const f = frames[i]; if (still || !f || f.video) return; const v = f.video = document.createElement('video');
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto', src: new URL(`${shots[i].film}-${tall}.mp4`, FILMS) }); v.setAttribute('playsinline', ''); f.box.append(v);
    v.play().then(() => { f.ready = true; if (playing?.shot === i) { if (i === 0) v.classList.add('on'); } else { v.pause(); v.currentTime = 0; } }, () => v.remove());
  };
  inside.append(veil); for (const el of others) el.inert = true; veil.querySelector('.film-skip').focus({ preventScroll: true });
  return new Promise(resolve => {
    let timer = 0, over = false;
    const show = i => {
      if (over) return; if (i >= shots.length) return finish('end');
      const shot = shots[i]; playing = { shot: i, of: shots.length, film: shot.film, still, get moving() { return Boolean(frames[i].video?.isConnected && frames[i].video.classList.contains('on') && !frames[i].video.paused); } }; if (!i) fetchFilm(0); fetchFilm(i + 1);
      frames.forEach((f, n) => { f.box.classList.toggle('on', n === i); if (n < i - 1) f.video?.pause(); });
      const f = frames[i]; if (f.ready) { f.video.classList.add('on'); f.video.play().catch(() => {}); } else if (i) f.video?.remove();
      words.classList.remove('said'); if (shot.line) { text.textContent = shot.line; void words.offsetWidth; words.classList.add('said'); }
      shot.sound?.(); timer = setTimeout(show, shot.seconds * 1000, i + 1);
    };
    const finish = how => {
      if (over) return; over = true; clearTimeout(timer); playing = null; window.removeEventListener('keydown', key, true);
      for (const el of others) el.inert = false; for (const f of frames) f.video?.pause();
      let left = false; const gone = () => { if (left) return; left = true; veil.remove(); if (back?.isConnected && document.activeElement === document.body) back.focus({ preventScroll: true }); resolve(how); }, spot = still ? null : home(); veil.classList.add('leaving');
      if (still) return gone();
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
