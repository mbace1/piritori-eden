// Faces over the ground (Act I v4.127). Owner, 2026-12-28: "Also battles you should see the isometric view of the
// arena while the 2d faves talk. Also faces don't need to be that zoomed in always."
//
// Before the first turn of a campaign fight, and when they take the way out, the two sides say a line or two. The
// picture stays the fight's own, seen from above, moved up so that everybody on it is clear of the words. The one who
// talks for them is one of the people standing there: the drawing his 3D body is dressed from, with a mark over his
// head on the ground. It decides nothing and holds nobody up: a tap goes on, Escape or Skip ends it, and it goes on by
// itself. If a picture cannot be had, the fight simply starts.
import { createFaces } from '../js/v3/talk.js?v=4';
import { castFight } from '../fight-module/people.js?v=5';

// A stranger is called what you can see of them. The crews' names are made up by the game and nobody has said one yet.
export const CALLED = { heavy: 'The one with the beard', lad: 'The lad', lookout: 'The one with the camera', buyer: 'The man in the scarf', muscle: 'The big one' };
const VOICE = { heavy: 82, lad: 156, lookout: 116, buyer: 98, muscle: 78, aatami: 118 };

/** What is said in this fight: a door's words, a road's or a meeting's (content/talks-v1.json `fights`). */
export function wordsFor(talks, outing) {
  if (!talks?.fights || !outing) return null;
  return talks.fights[outing.door] ?? talks.fights[outing.road] ?? talks.fights[outing.encounter] ?? talks.fights.any ?? null;
}

/** Who talks for them: somebody who is on the ground, still up, and has been drawn. The heavy one first: he is the one
 *  the others look at. `{id, face}` or null. */
export function whoTalks({ crew = [], rivals = [], lead = null, has = () => true, want = null }) {
  const cast = castFight({ crew, rivals, lead }), seen = rivals.filter(r => r.alive !== false && !r.waiting && has(cast.get(r.id)));
  const rank = r => (cast.get(r.id) === want ? 0 : r.tough ? 1 : 2);
  const one = [...seen].sort((a, b) => rank(a) - rank(b))[0];
  return one ? { id: one.id, face: cast.get(one.id), name: one.name } : null;
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export async function createFaceTalk({ area, load, murmur = () => {}, where, act = () => {} }) {
  const [{ index, url }, talks] = await load(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const faces = createFaces({ index, url, reducedMotion: calm, murmur, over: true });
  let end = null;
  /** Have the pictures ready before they are wanted: the brief is being read meanwhile. */
  const warm = face => { for (const f of [face, 'aatami']) for (const piece of ['body', 'head', 'mouth1', 'mouth2', 'mouth3', 'lid0', 'lid1']) if (index.faces[f]?.pieces[piece]) new Image().src = url(`${f}/${piece}.webp`); };
  /** Say `lines` ({who: 'them'|'aatami', say} or {tell}) between Aatami and `them` ({id, face, name}). */
  async function speak(lines, them, { lead = 'aatami' } = {}) {
    if (!lines?.length || !them || end) return false;
    const host = el('section', 'face-off'), words = el('button', 'face-words'), who = el('b', 'who'), line = el('span', 'talk-line'), more = el('i', 'more'), skip = el('button', 'face-skip', 'Skip'), mark = el('i', 'face-mark');
    host.setAttribute('aria-label', 'Before the fight'); words.type = skip.type = 'button'; mark.setAttribute('aria-hidden', 'true'); more.setAttribute('aria-hidden', 'true');
    line.setAttribute('aria-live', 'polite'); words.append(who, line, more); host.append(mark, words, skip); document.body.append(host);
    faces.mount(host); document.body.classList.add('facing');
    const foot = () => host.style.setProperty('--foot', `${words.offsetHeight + (host.clientHeight - words.offsetTop - words.offsetHeight)}px`);
    let i = -1, telling = null, timer = 0, on = null, raf = 0, last = 0;
    const follow = () => { const p = on && where(on), r = area.getBoundingClientRect(); if (p) mark.style.transform = `translate(${Math.round(p.x + r.left)}px, ${Math.round(p.y + r.top)}px)`; mark.hidden = !p; raf = requestAnimationFrame(follow); };
    const done = new Promise(resolve => { end = resolve; });
    const next = () => {
      clearTimeout(timer); i += 1; if (i >= lines.length) { end(); return; }
      const b = lines[i], mine = b.who === 'aatami', face = mine ? 'aatami' : them.face, wide = host.clientWidth > host.clientHeight;
      on = mine ? lead : them.id; who.textContent = b.say ? mine ? 'Aatami' : them.called ?? CALLED[them.face] ?? them.name : ''; words.toggleAttribute('data-tells', !b.say); line.textContent = b.say ?? b.tell; line.removeAttribute('data-said');
      const both = [[them.face, 'left'], ['aatami', 'right']], speaker = b.say ? face : null;
      faces.show(wide ? both : [[face, mine ? 'right' : 'left']], speaker); foot(); faces.lay(); if (b.say) act(on);
      // It goes on by itself, at the pace somebody reads it.
      telling = faces.say(line, b.say ? VOICE[face] ?? 110 : 0, () => { telling = null; timer = setTimeout(next, 1100 + line.textContent.length * (calm ? 62 : 30)); });
      if (telling?.over) telling = null;
    };
    const go = () => { const now = performance.now(); if (now - last < 180) return; last = now; if (telling && !telling.over) { telling.finish(); return; } next(); };
    const stop = e => { e.preventDefault(); e.stopPropagation(); };
    const tap = e => { stop(e); if (e.target === skip) end(); else go(); };
    host.addEventListener('pointerup', tap); host.addEventListener('touchend', tap); for (const n of ['pointerdown', 'touchstart']) host.addEventListener(n, e => e.stopPropagation());
    host.addEventListener('click', e => { stop(e); if (e.detail === 0) tap(e); });   // a key or a pad on the button
    const key = e => { if (e.key === 'Escape') { stop(e); end(); } }; addEventListener('keydown', key, true);
    words.focus({ preventScroll: true }); follow(); next();
    try { await done; } finally {
      end = null; clearTimeout(timer); cancelAnimationFrame(raf); removeEventListener('keydown', key, true); faces.hush(); host.classList.add('leaving'); document.body.classList.remove('facing');
      setTimeout(() => { faces.clear(); host.remove(); }, calm ? 0 : 260);
    }
    return true;
  }
  return { speak, warm, stop: () => end?.(), who: people => whoTalks({ ...people, has: faces.has }), words: outing => wordsFor(talks, outing), get open() { return !!end; } };
}
