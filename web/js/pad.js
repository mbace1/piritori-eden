// One controller, read the same way in the story and in a fight. DualSense
// first (owner, 2026-12-29); anything with the standard layout works the same.
//
// The browser has no "button pressed" event for a controller, so somebody has to
// ask once a frame. Nobody asks until a controller has said hello.
export const NAMES = ['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'l3', 'r3', 'up', 'down', 'left', 'right', 'ps', 'touch'];
const DEAD = .22, PUSH = .55, FIRST = 380, NEXT = 120, HOLD = 700;

export const isSony = id => /054c|dualsense|dualshock|playstation|^wireless controller/i.test(id || '');
// Without the standard layout (Firefox on some systems) a DualSense arrives in
// Sony's own order, and its cross of directions as one axis or as two.
const SONY = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, -1, -1, -1, -1, 12, 13];
/** A pad as the browser gives it → {id, kind, down[18], lx, ly, rx, ry, l2, r2}. */
export function readPad(p) {
  const value = i => { const b = p.buttons[i]; return b == null ? 0 : typeof b === 'number' ? b : b.pressed ? Math.max(b.value || 0, .6) : b.value || 0; };
  const ax = p.axes || [], raw = p.mapping !== 'standard' && isSony(p.id), at = n => (raw ? (SONY[n] < 0 ? 0 : value(SONY[n])) : value(n));
  const v = NAMES.map((_, n) => at(n));
  if (raw) {
    const hat = ax.length > 9 ? ax[9] : null;
    if (hat !== null && Math.abs(hat) <= 1.01 && Math.abs(hat) > .05) { const turn = Math.round((hat + 1) * 3.5); [[7, 0, 1], [3, 4, 5], [5, 6, 7], [1, 2, 3]].forEach((on, i) => { if (on.includes(turn)) v[12 + i] = 1; }); }
    else if (ax.length >= 8) { if (ax[7] < -.5) v[12] = 1; if (ax[7] > .5) v[13] = 1; if (ax[6] < -.5) v[14] = 1; if (ax[6] > .5) v[15] = 1; }
  }
  const stick = (x = 0, y = 0) => { const d = Math.hypot(x, y); if (!(d > DEAD)) return [0, 0]; const k = Math.min(1, (d - DEAD) / (1 - DEAD)) / d; return [x * k, y * k]; };
  const [lx, ly] = stick(ax[0], ax[1]), [rx, ry] = raw ? stick(ax[2], ax[5]) : stick(ax[2], ax[3]);
  return { id: p.id || '', kind: isSony(p.id) ? 'ps' : 'xbox', down: v.map(n => n > .5), lx, ly, rx, ry, l2: v[6], r2: v[7] };
}

/** Ask with `poll(now)` once a frame. Null when there is no controller, else
 *  what is new: `hit(name)` pressed just now, `dir` {x, y, by} with repeat, and
 *  the sticks. Options and Create count when let go early: the arcade's own HOME
 *  is a long press on the same two. */
export function createPad(get = () => navigator.getGamepads?.() ?? []) {
  let before = null, using = null, since = {}, held = {}, dir = null, next = 0;
  const forget = () => { before = null; dir = null; since = {}; };
  function poll(now) {
    const pads = [...get()].filter(p => p && p.connected !== false && p.buttons?.length > 9);
    if (!pads.length) { forget(); using = null; return null; }
    // Two controllers: whoever was touched last.
    const busy = p => p.buttons.some(b => b?.pressed) || (p.axes || []).slice(0, 4).some(a => Math.abs(a) > PUSH);
    const p = pads.find(q => q.index === using && busy(q)) ?? pads.find(busy) ?? pads.find(q => q.index === using) ?? pads[0];
    if (p.index !== using) { using = p.index; forget(); }
    const s = readPad(p), hits = new Set();
    // What is already held when a page opens belongs to the page before it.
    const was = before ?? s.down.map(() => true);
    s.down.forEach((d, i) => {
      const name = NAMES[i], late = name === 'options' || name === 'create';
      if (d && !was[i]) { since[name] = now; if (!late) hits.add(name); }
      // Short by the last time it was seen down: a slow frame is not a long press.
      if (d) held[name] = now;
      if (!d && was[i] && late && since[name] !== undefined && held[name] - since[name] < HOLD) hits.add(name);
      if (!d) delete since[name];
    });
    const fresh = !before; before = s.down;
    let x = (s.down[15] ? 1 : 0) - (s.down[14] ? 1 : 0), y = (s.down[13] ? 1 : 0) - (s.down[12] ? 1 : 0), by = 'pad';
    if (!x && !y) { by = 'stick'; if (Math.max(Math.abs(s.lx), Math.abs(s.ly)) > .42) { if (Math.abs(s.lx) > Math.abs(s.ly)) x = Math.sign(s.lx); else y = Math.sign(s.ly); } }
    let step = null; const key = `${by}${x},${y}`;
    if (!x && !y) dir = null;
    else if (dir !== key) { dir = key; next = now + FIRST; if (!fresh) step = { x, y, by }; }
    else if (now >= next) { next = now + NEXT; step = { x, y, by }; }
    return { ...s, hit: n => hits.has(n), any: hits.size > 0 || !!step || Math.hypot(s.rx, s.ry) > .2 || Math.hypot(s.lx, s.ly) > .2, dir: step, pad: p };
  }
  return { poll };
}

// ── what it says back ───────────────────────────────────────────────────────
const RUMBLE = 'piritori-rumble';
export const rumbleOn = () => { try { return localStorage.getItem(RUMBLE) !== 'off'; } catch { return true; } };
export const setRumble = on => { try { localStorage.setItem(RUMBLE, on ? 'on' : 'off'); } catch { /* kept nowhere */ } };
let last = null;
/** Heavy and light motor, 0 to 1. A controller or a browser without it says nothing. */
export function rumble(heavy, light, ms) {
  if (!last || !rumbleOn() || document.documentElement.dataset.pad === undefined) return;
  try { const done = last.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: heavy, weakMagnitude: light }); done?.catch?.(() => {}); } catch { /* not this one */ }
}

// ── who is holding it ───────────────────────────────────────────────────────
// `html[data-pad]` is "ps" or "xbox" while a controller is what is being used:
// the highlight and the button signs show then, and go when a finger, a mouse or
// a key takes over.
// From the story to the fight is another page: whoever held it still does.
const HELD = 'piritori-pad', remember = kind => { try { if (kind) sessionStorage.setItem(HELD, kind); else sessionStorage.removeItem(HELD); } catch { /* then it shows at the next press */ } };
export function holdPad(s) { last = s.pad; const root = document.documentElement; if (root.dataset.pad !== s.kind) { root.dataset.pad = s.kind; remember(s.kind); } }
let listening = false;
export function letGo() {
  if (listening) return; listening = true;
  const off = e => { if (e.isTrusted && document.documentElement.dataset.pad) { delete document.documentElement.dataset.pad; remember(null); } };
  try { const held = sessionStorage.getItem(HELD); if (held) document.documentElement.dataset.pad = held; } catch { /* nothing kept */ }
  for (const type of ['pointerdown', 'keydown', 'wheel']) addEventListener(type, off, { capture: true, passive: true });
  addEventListener('pointermove', e => { if (e.isTrusted && e.pointerType === 'mouse' && Math.hypot(e.movementX, e.movementY) > 6) off(e); }, { capture: true, passive: true });
}

// ── a highlight that moves the way the stick was pushed ─────────────────────
const shown = el => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden'; };
export const usable = (root, where = 'button, a[href], select, summary, input, [role="button"][tabindex]') => [...root.querySelectorAll(where)]
  .filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true' && !el.closest('[hidden], [inert]') && shown(el));
/** The next one in that direction from `from`: near beats far, straight ahead
 *  beats off to the side. */
export function ahead(from, list, dx, dy) {
  const a = from.getBoundingClientRect(), mid = r => [r.left + r.width / 2, r.top + r.height / 2]; let best = null, least = Infinity;
  for (const el of list) {
    if (el === from) continue; const b = el.getBoundingClientRect(), [ax, ay] = mid(a), [bx, by] = mid(b);
    // How far past the edge it starts, and how much of it lies beside the way.
    const along = dx ? (bx - ax) * dx : (by - ay) * dy; if (along < 4) continue;
    const gap = Math.max(0, dx > 0 ? b.left - a.right : dx < 0 ? a.left - b.right : dy > 0 ? b.top - a.bottom : a.top - b.bottom);
    const aside = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
    const off = dx ? Math.abs(by - ay) : Math.abs(bx - ax);
    const cost = gap + along * .12 + aside * 3 + off * .22; if (cost < least) { least = cost; best = el; }
  }
  return best;
}
export function light(el) { if (!el) return; el.focus({ preventScroll: true }); el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }
