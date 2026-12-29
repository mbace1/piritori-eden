// A controller in the story: the map, the places, the talks, the book and the
// menus. It never decides anything: it moves the page's own highlight and
// presses the page's own buttons, so a new screen works the day it is made.
//
//   left stick, arrows  move the highlight      cross     press it
//   right stick         move the map, or read   circle    back
//   L1 R1               next place or page      triangle  the book, and out of it
//   L2 R2               further off, nearer     square    the news, when there is any
//   touchpad            the whole map           Options   pause
import { soundNote } from '../pad-sound.js?v=1';
import { wake, waiting } from './sound.js?v=7';
import { createPad, holdPad, letGo, usable, ahead, light } from '../pad.js?v=1';

const BACK = ['close-trade', 'leave-visit', 'leave-shop', 'leave-case', 'cancel-journey', 'cancel-route', 'to-map'];
const click = el => (el.click ? el.click() : el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })));
const nameOf = el => (el ? [el.id, el.className?.baseVal ?? el.className, ...Object.values(el.dataset ?? {})].join('|') : '');

export function storyPad({ busy = () => false, pause, moveMap, travelling = () => false, arrive }) {
  const pad = createPad(), $ = id => document.getElementById(id);
  let raf = 0, kept = null, before = 0, litAt = 0, seen = 0, wasLit = null;
  /** What is on top: only that can be walked and pressed. */
  const top = () => document.querySelector('#story') ?? (pause.isOpen ? $('pause') : null) ?? [...document.querySelectorAll('.cutin')].at(-1)
    ?? document.querySelector('dialog[open]') ?? ($('splash').hidden ? $('game') : $('splash'));
  const onMap = () => $('game').dataset.mode === 'route' && !!document.querySelector('.city-map');
  // A pin that lies under the sheet cannot be pressed with a finger either.
  const clear = el => { if (!el.matches('.map-anchor-hit')) return true; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false; const on = document.elementFromPoint(x, y); return !!on && (on === el || el.parentNode.contains(on)); };
  const list = root => usable(root).filter(clear);
  // Where the highlight starts: the answer or the way on, never a corner button.
  const first = root => { const all = list(root), body = $('modeRoot'), inside = all.filter(el => root !== $('game') || body.contains(el));
    return inside.find(el => el.matches('[data-action="talk-on"], [data-action="next-step"], .paper-button.primary, .option.primary')) ?? inside.find(el => el.matches('.option')) ?? inside.find(el => el.matches('.map-node.selected .map-anchor-hit')) ?? inside[0] ?? all[0]; };
  /** The highlight, still there or found again: a screen drawn anew has new buttons under the same names. */
  function current(root) {
    const on = document.activeElement;
    if (on && root.contains(on) && on.matches('button, a, select, summary, input, [role="button"]') && !on.disabled && on.getClientRects().length) { kept = nameOf(on); return on; }
    const all = list(root), again = kept && all.find(el => nameOf(el) === kept); const el = again ?? first(root); light(el); return el;
  }
  const act = (root, ...names) => { for (const n of names) { const el = root.querySelector(`[data-action="${n}"]:not([disabled])`); if (el?.getClientRects().length) { click(el); return true; } } return false; };
  const tab = (root, way) => {
    const pages = [...root.querySelectorAll('[data-action="book-page"]')].filter(el => el.getClientRects().length);
    if (pages.length) { const at = pages.findIndex(el => el.matches('[aria-selected="true"], [aria-current], .active, .on')), to = pages[(at + way + pages.length) % pages.length]; kept = null; click(to); return; }
    if (!onMap()) return;
    const pins = list(root).filter(el => el.matches('.map-anchor-hit')).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left); if (!pins.length) return;
    const at = pins.findIndex(el => el === document.activeElement || el.closest('.map-node')?.matches('.selected')); light(pins[(at + way + pins.length) % pins.length]);
  };
  /** What the right stick pushes when there is no map: the page being read. */
  const reel = el => { for (let n = el; n && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return n; return document.scrollingElement; };

  function use(s, dt) {
    const root = top();
    // A film, or the walk into a place: any of the four goes past it.
    if (root.id === 'story') { if (s.hit('cross') || s.hit('circle') || s.hit('options')) root.click(); return; }
    if (s.hit('options') && $('splash').hidden) { pause.toggle(); kept = null; return; }
    if (busy()) return;
    // On his way somewhere: the press is for getting there, and never for what is under it.
    if (travelling()) { if (s.hit('cross') || s.hit('circle')) arrive(); return; }
    const go = mode => { const b = document.querySelector(`#modeNav [data-mode-target="${mode}"]`); if (b?.getClientRects().length) { kept = null; click(b); return true; } return false; };
    const on = current(root), name = nameOf(on); if (name !== wasLit) { wasLit = name; litAt = s.now; seen = 0; } seen++;
    if (s.dir) {
      const to = on && ahead(on, list(root), s.dir.x, s.dir.y);
      if (to) light(to); else if (s.dir.y) reel(on ?? root).scrollBy({ top: s.dir.y * 90, behavior: 'smooth' });
    }
    if (s.rx || s.ry) { if (onMap() && root.id === 'game') moveMap(s.rx * 900 * dt, s.ry * 900 * dt, 1); else reel(on ?? root).scrollTop += s.ry * 1100 * dt; }
    if (onMap() && root.id === 'game' && (s.l2 > .1 || s.r2 > .1)) moveMap(0, 0, Math.exp((s.r2 - s.l2) * 1.9 * dt));
    // An answer nobody has seen lit is not an answer: pressing on through a talk
    // stops at the choice. The way on through the talk itself never waits.
    if (s.hit('cross')) { const el = document.activeElement; if (el && root.contains(el) && ((s.now - litAt > 450 && seen > 9) || el.matches('[data-action="talk-on"], #beginButton'))) { if (el.matches('select')) { el.selectedIndex = (el.selectedIndex + 1) % el.options.length; el.dispatchEvent(new Event('change', { bubbles: true })); } else {
      click(el);
      // A job opened up to be read: the highlight goes on to taking it.
      if (el.dataset.action === 'look-door') { const take = $('modeRoot').querySelector(`[data-action="take-door"][data-door="${el.dataset.door}"]`); if (take && !take.disabled) light(take); }
    } } return; }
    if (s.hit('circle')) {
      if (root.id === 'pause' || root.matches('.cutin')) (root.id === 'pause' ? root : window).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      else if (root.id === 'game') { kept = null; if (!act(root, ...BACK)) go($('game').dataset.mode === 'ledger' ? 'ledger' : 'route'); }
      return;
    }
    if (root.id !== 'game') return;
    if (s.hit('triangle')) { if (!go('ledger') && $('game').dataset.mode === 'ledger') act(root, 'to-map'); }
    else if (s.hit('square')) go('news');
    else if (s.hit('l1')) tab(root, -1); else if (s.hit('r1')) tab(root, 1);
    else if (s.hit('touch') || s.hit('l3')) act(root, 'map-wide');
  }
  function turn(now) {
    raf = requestAnimationFrame(turn); const s = pad.poll(now), dt = Math.min(.05, (now - before) / 1000); before = now;
    if (!s) { cancelAnimationFrame(raf); raf = 0; return; }
    const was = document.documentElement.dataset.pad; if (s.any) { holdPad(s); wake(); } soundNote(waiting(), now);
    // The first touch only shows where the highlight is.
    if (!was && (s.dir || s.hit('cross')) && top().id !== 'story') { const el = current(top()); if (s.dir || !el?.matches('[data-action="talk-on"]')) { wasLit = nameOf(el); litAt = now; seen = 0; return; } }
    if (document.documentElement.dataset.pad) { s.now = now; use(s, dt); }
  }
  const start = () => { if (!raf) { before = performance.now(); raf = requestAnimationFrame(turn); } };
  letGo(); addEventListener('gamepadconnected', start); if ([...(navigator.getGamepads?.() ?? [])].some(Boolean)) start();
  return { start };
}
