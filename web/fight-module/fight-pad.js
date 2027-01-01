// A controller in a fight. The left stick walks a marker over the ground, a
// square at a time, the way the camera looks; the arrows walk the buttons.
//
//   left stick  the marker             cross     choose, and again to do it
//   touchpad    end the turn
//   arrows      the buttons            circle    something special; back
//   L1 R1       who acts               square    attack, and the next rival
//   L2 R2       further off, nearer    triangle  brace
//   right stick turn the camera        Options   the menu
//                                      R3        auto, and stop it
//
// It decides nothing: `at` is the fight's own answer to a finger on that square.
import { soundNote } from '../js/pad-sound.js?v=1';
import { waiting } from '../js/v3/sound.js?v=8';
import { createPad, holdPad, letGo, usable, ahead, light, rumble } from '../js/pad.js?v=1';

export function fightPad(f) {
  const pad = createPad(); letGo();
  let cell = null, ground = false, before = 0, walked = 0;
  const top = () => document.querySelector('dialog[open]') ?? document.querySelector('.face-off:not(.leaving)')
    ?? (document.querySelector('#crew-picker[aria-expanded="true"]')?.getClientRects().length ? document.getElementById('roster') : null);
  // The buttons that go with the fight; the ones along the top have their own.
  const list = modal => usable(modal ?? document, 'button, select, summary, a[href]').filter(el => modal || !f.fighting() || el.closest('#panel, #street, #result, #mission-actions') || el.id === 'crew-picker');
  // Never the way out of a job first: in a menu the button that closes it.
  const main = buttons => buttons.find(el => el.closest('form[method="dialog"]')) ?? buttons.find(el => el.matches('.primary, #crew-deploy, #crew-home, .face-words, #commit-preview')) ?? buttons.find(el => el.dataset.action === 'attack') ?? buttons[0];
  const mark = () => f.mark(ground && !top() && f.fighting() && !f.busy() ? cell : null);
  function walk(x, y) {
    ground = true; document.activeElement?.blur?.();
    if (!cell || !f.has(cell)) { cell = f.home(); mark(); return; }
    // Up on the stick is away from the camera, whichever way it is turned.
    const turn = f.angle(), wx = x * Math.cos(turn) + y * Math.sin(turn), wz = -x * Math.sin(turn) + y * Math.cos(turn), [c, r] = cell.split(',').map(Number);
    const to = Math.abs(wx) > Math.abs(wz) ? [c + Math.sign(wx), r] : [c, r - Math.sign(wz)], next = to.join(',');
    if (f.has(next)) { cell = next; if (f.taken(cell)) rumble(0, .22, 18); } mark();
  }
  function rivals() {
    const all = f.rivals(); if (!all.length) return; const at = all.findIndex(u => u.id === f.aimed());
    const next = all[(at + 1) % all.length]; ground = true; cell = next.cell; document.activeElement?.blur?.(); f.strike(next.id); mark();
  }
  return function poll(now) {
    const s = pad.poll(now), dt = Math.min(.05, (now - before) / 1000); before = now; if (!s) return;
    const was = document.documentElement.dataset.pad; if (s.any) { holdPad(s); f.wake(); } soundNote(waiting(), now);
    if (!document.documentElement.dataset.pad) { if (ground) { ground = false; mark(); } return; }
    mark();
    const modal = top(), fighting = f.fighting() && !modal, buttons = list(modal), on = document.activeElement, walks = fighting && !f.busy();
    if (s.hit('options')) { const open = document.querySelector('dialog[open]'); if (open) open.close(); else if (!modal) document.getElementById('help')?.click(); return; }
    if (fighting && s.hit('r3')) { f.auto(); return; }
    if (fighting && f.busy()) { if (s.hit('cross') || s.hit('circle')) f.hurry(); return; }
    if (s.dir) {
      if (walks && s.dir.by === 'stick') walk(s.dir.x, s.dir.y);
      else if (now - walked > 60) { walked = now; ground = false; const step = s.dir.x + s.dir.y > 0 ? 1 : -1, i = buttons.indexOf(on); 
        // Along the bar the way it lies; in a menu simply the next one, so that nothing is ever out of reach.
        light(i < 0 || !was ? main(buttons) : fighting ? ahead(on, buttons, s.dir.x, s.dir.y) ?? buttons[(i + step + buttons.length) % buttons.length] : buttons[(i + step + buttons.length) % buttons.length]); mark(); }
    } else if (!walks && buttons.length && !buttons.includes(on)) light(main(buttons));
    if (s.hit('cross')) {
      // A card is waiting for its yes: the yes, whichever way it was asked for.
      const yes = document.getElementById('commit-preview');
      if (walks && ground) { if (yes && f.settled(cell)) yes.click(); else f.at(cell); mark(); }
      else if (buttons.includes(on)) on.click();
      else if (walks) { const step = document.querySelector('#street.ring [data-action="move"]'); if (step && !step.disabled) step.click(); walk(0, 0); }
      return;
    }
    if (s.hit('circle')) { if (modal) { if (modal.close) modal.close(); else (modal.querySelector('.face-skip') ?? document.getElementById('crew-picker'))?.click(); } else f.cancel(); mark(); return; }
    if (walks) {
      if (s.hit('l1') || s.hit('r1')) { f.next(s.hit('r1') ? 1 : -1); cell = f.home(); ground = true; document.activeElement?.blur?.(); mark(); }
      else if (s.hit('square')) rivals();
      else if (s.hit('triangle')) document.querySelector('#actions [data-action="brace"]:not([disabled])')?.click();
      else if (s.hit('create') || s.hit('touch')) f.end();
      if (Math.abs(s.rx) > .15) f.turn(-s.rx * 1.9 * dt);
      const near = s.r2 - s.l2 - (Math.abs(s.ry) > .5 ? s.ry * .6 : 0); if (Math.abs(near) > .1) f.zoom(near * .9 * dt);
    } else if (s.ry) { const box = on?.closest?.('.crew-page, dialog') ?? modal; if (box) box.scrollTop += s.ry * 900 * dt; }
  };
}
/** What a hit feels like: heavier when it is one of yours. */
export function feel(name) {
  if (name === 'shot') rumble(.9, .7, 170); else if (/^hit/.test(name)) rumble(.65, .35, 120); else if (name === 'fall') rumble(.8, .1, 220);
  else if (name === 'sirens') rumble(.15, .3, 500); else if (name === 'block' || name === 'miss') rumble(0, .25, 60);
}
