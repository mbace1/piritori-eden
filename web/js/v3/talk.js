// Talking faces: the person who speaks, drawn, from the chest up, over the place they stand in (owner, 2026-12-25:
// "Still looking for a conversation scene where 2d faces are talking like a jrpg (this was in the design)").
// On a phone one person is on the picture, the one speaking; on a wide screen both are, at opposite sides, and the
// one who listens steps back into the dark (owner, 2026-10-24 and 2026-11-09). The words come from
// content/talks-v1.json, the faces from art/v3/talk/ (cut by web/tools/stage/cast.py). No game rule is in here: a
// meeting is chosen, paid and remembered by state.js exactly as before.
const PIECES = ['body', 'head', 'mouth1', 'mouth2', 'mouth3', 'lid0', 'lid1', 'cig'];
// Which way a drawing looks. The other person stands on the left and looks right; Aatami the other way about.
export const LOOKS = { sean: 'left', toko: 'right', jaska: 'right', leena: 'right', dogowner: 'right', runner: 'right', watcher: 'right', aatami: 'right', heavy: 'right', lad: 'right', lookout: 'right', esa: 'right', kello: 'right', muscle: 'left', bruiser: 'left', raver: 'left', buyer: 'left', anne: 'right', clerk: 'right', meilan: 'right' };
const OPEN = { a: 2, o: 3, u: 3, e: 1, i: 1, y: 1, l: 1, r: 1, t: 1, s: 1, n: 1, h: 1, k: 1, g: 1, d: 1 };   // everything else is a shut mouth
const PER_LETTER = 26, STOP = 240, BREATH = 120;   // ms

/** The steps of a talk that apply now: `met(requirement)` says whether one does. */
export function beatsOf(talk, met = () => true) { return (talk?.beats ?? []).filter(b => (b.needs ?? []).every(met)); }

/** Who is on the picture while this step is told: the speaker, or whoever is being talked to. */
export function onPicture(talks, talk, step) {
  if (step?.who) return step.who;
  return talk?.beats?.find(b => b.who && b.who !== 'aatami' && talks.people[b.who]?.face)?.who ?? null;
}

/** Say a line letter by letter: the words are already in `line`, unseen; the mouth and the head go with them. */
export function typeLine({ line, voice, murmur = () => {}, reducedMotion = false, mouth, tilt, done }) {
  const words = line.textContent, said = document.createElement('span'), rest = document.createElement('span'); let timer = 0, i = 0, held = 0;
  // The heavy words stay heavy while they come: the same markup, cut at the letter he has got to.
  const loud = []; { let at = 0; for (const n of line.childNodes) { if (n.nodeName === 'B') loud.push([at, at + n.textContent.length]); at += n.textContent.length; } }
  const put = (el, a, b) => { if (!loud.length) { el.textContent = words.slice(a, b); return; } const out = []; let at = a; for (const [x, y] of loud) { const p = Math.max(x, a), q = Math.min(y, b); if (p >= q) continue; if (p > at) out.push(words.slice(at, p)); const w = document.createElement('b'); w.textContent = words.slice(p, q); out.push(w); at = q; } if (at < b) out.push(words.slice(at, b)); el.replaceChildren(...out); };
  rest.className = 'unsaid'; put(rest, 0, words.length); line.textContent = ''; line.append(said, rest);
  const stop = () => { clearTimeout(timer); timer = 0; };
  const all = () => { stop(); put(line, 0, words.length); line.dataset.said = 'all'; mouth(0); tilt(0); done?.(); };
  if (reducedMotion) { all(); return { finish() {}, stop() {}, get over() { return true; } }; }
  let due = performance.now() + 60;   // by the clock and not by the timer: on a slow telephone the words keep their pace and skip, instead of crawling
  const tick = () => {
    if (!line.isConnected) { stop(); mouth(0); tilt(0); return; }
    const pause = c => ('.?!:'.includes(c) ? STOP : c === ',' ? BREATH : PER_LETTER), now = performance.now();
    due = Math.max(due, now - 360);   // a picture that froze is not time he spent talking
    while (i < words.length - 1 && due + pause(words[i]) < now) { due += pause(words[i]); i += 1; held -= 1; }
    const c = words[i]; i += 1; put(said, 0, i); put(rest, i, words.length);
    if (i >= words.length) { all(); return; }
    const low = c.toLowerCase(), end = '.?!:'.includes(c), breath = c === ',';
    if (held-- <= 0 || end || breath) { mouth(OPEN[low] ?? 0); held = 2; if ('aeiouy'.includes(low)) murmur(voice, low); }
    if (c === ' ') tilt((Math.random() - .5) * 2.6);
    due += pause(c); timer = setTimeout(tick, Math.max(0, due - performance.now()));
  };
  timer = setTimeout(tick, 60);
  return { finish: all, stop, get over() { return !timer; } };
}

/** `over`: the picture behind is the point (a fight's ground, seen from above), so the faces are smaller and stand low in
 *  it, each to their own side. */
export function createFaces({ index, url, reducedMotion = false, murmur = () => {}, over = false }) {
  const layer = document.createElement('div'); layer.className = 'talk-layer'; layer.setAttribute('aria-hidden', 'true');
  const figures = new Map(); let speaking = null, talking = null, watch = null, size = { w: 0, h: 0 };
  const has = face => Boolean(face && index?.faces?.[face]);

  function figure(face, side) {
    if (figures.has(face)) return figures.get(face);
    const f = index.faces[face], el = document.createElement('div'); el.className = 'talk-figure'; el.dataset.face = face; el.dataset.side = side;
    const place = (img, [x, y, w, h]) => { img.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`; };
    const img = piece => { const i = new Image(); i.alt = ''; i.draggable = false; i.decoding = 'async'; i.className = piece; i.src = url(`${face}/${piece}.webp`); place(i, f.pieces[piece]); return i; };
    const turn = document.createElement('div'); turn.className = 'talk-turn'; if ((LOOKS[face] === 'left') === (side === 'left')) turn.classList.add('flip');
    const head = document.createElement('div'); head.className = 'talk-head'; head.style.transformOrigin = `${f.neck[0] * 100}% ${f.neck[1] * 100}%`;
    for (const piece of PIECES) if (f.pieces[piece]) (piece === 'body' ? turn : head).append(img(piece));
    turn.append(head); el.append(turn); layer.append(el);
    const it = { el, head, f, side, blink: 0, ready: Promise.all([...turn.querySelectorAll('.body, .head')].map(i => i.decode().catch(() => {}))) };
    it.ready.then(() => el.classList.add('here')); figures.set(face, it);
    if (!reducedMotion) { const shut = () => { el.classList.add('blink'); setTimeout(() => el.classList.remove('blink'), 130); it.blink = setTimeout(shut, 2200 + Math.random() * 3600); }; it.blink = setTimeout(shut, 900 + Math.random() * 1500); }
    lay(); return it;
  }

  /** Every head is the same height, whatever size it was drawn. The figure stands on the sheet, and rises with it
   *  until its hair is under the bar; from there on the sheet covers the coat. */
  function lay() {
    const w = layer.clientWidth, floor = layer.clientHeight, h = layer.parentNode?.clientHeight; if (!w || !h) return;
    size = { w, h }; const wide = w >= h && w >= 560, low = h < 560, bar = low ? 10 : 58;
    // However little of the picture is left, the whole face is on it: the mouth is what talks.
    const headTall = (over ? wide ? .8 : .74 : 1) * Math.min(wide ? Math.min(h * .4, w * .2, 340) : Math.min(h * .235, w * .54, 250), (floor - bar) * .92);
    layer.classList.toggle('wide', wide);
    for (const { el, f, side } of figures.values()) {
      const [hx, hy, hw, hh] = f.hat ?? f.pieces.head, tall = headTall / hh, broad = tall * f.size[0] / f.size[1], mid = (hx + hw / 2) * broad;
      const at = wide ? w * (side === 'left' ? (low ? .24 : .21) : (low ? .7 : .79)) : w * (over ? side === 'left' ? .36 : .64 : side === 'left' ? .47 : .53);
      const top = Math.max(bar - hy * tall, floor + 2 - tall, over ? floor - headTall * (wide ? 1.75 : 1.62) - hy * tall : 0);
      el.style.width = `${broad}px`; el.style.height = `${tall}px`; el.style.left = `${at - (el.querySelector('.flip') ? broad - mid : mid)}px`; el.style.top = `${top}px`;
    }
  }

  function mouth(it, n) { if (it && it.el.dataset.mouth !== String(n)) it.el.dataset.mouth = n; }
  function tilt(it, deg) { it?.head.style.setProperty('--tilt', `${deg}deg`); }
  function hush() { talking?.stop(); talking = null; const it = figures.get(speaking); mouth(it, 0); tilt(it, 0); }

  return {
    has, layer,
    /** Put the layer into this picture. The same people go on standing there across redraws. */
    mount(host) { if (layer.parentNode !== host) host.append(layer); watch?.disconnect(); watch = new ResizeObserver(lay); watch.observe(layer); lay(); requestAnimationFrame(lay); },
    lay,
    /** Who is on the picture, and which of them speaks. `faces`: [face, side] pairs, the speaker first. */
    show(faces, speaker) {
      hush(); speaking = speaker; const wanted = new Set(faces.map(([f]) => f));
      for (const [face, side] of faces) if (has(face)) figure(face, side);
      for (const [face, it] of figures) { it.el.classList.toggle('gone', !wanted.has(face)); it.el.classList.toggle('listens', Boolean(speaker) && face !== speaker); }
    },
    /** Say a line letter by letter into `line` (its words are already there, unseen), then `done()`. */
    say(line, voice, done) { hush(); const it = figures.get(speaking); talking = typeLine({ line, voice, murmur, reducedMotion, mouth: n => mouth(it, n), tilt: d => tilt(it, d), done }); return talking; },
    hush,
    clear() { hush(); watch?.disconnect(); for (const it of figures.values()) { clearTimeout(it.blink); it.el.remove(); } figures.clear(); layer.remove(); speaking = null; },
    get debug() { return { size, speaking, faces: [...figures.keys()], shown: [...figures].filter(([, it]) => !it.el.classList.contains('gone')).map(([f]) => f) }; },
  };
}
