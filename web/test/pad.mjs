// The controller reader (js/pad.js), with no browser and no controller.
import { createPad, readPad, NAMES } from '../js/pad.js';
let failed = 0; const ok = (what, yes) => { if (!yes) { failed++; console.log('FAIL', what); } };
const make = (over = {}) => ({ index: 0, id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', mapping: 'standard', connected: true, buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0], ...over });
const set = (p, n, on) => { p.buttons[NAMES.indexOf(n)] = { pressed: on, value: on ? 1 : 0 }; };

{ const s = readPad(make()); ok('a DualSense is a PlayStation controller', s.kind === 'ps'); ok('an Xbox one is not', readPad(make({ id: 'Xbox Wireless Controller (045e)' })).kind === 'xbox'); }
{ // Without the standard layout Sony's own order: 0 is the square, 1 the cross.
  const p = make({ id: '054c-0ce6-DualSense Wireless Controller', mapping: '', axes: [0, 0, 0, -1, -1, 0, 0, 0, 0, 1.28] }); p.buttons[1] = { pressed: true, value: 1 };
  const s = readPad(p); ok('raw: the cross is the cross', s.down[0] && !s.down[2]); ok('raw: triggers at rest move no stick', !s.rx && !s.ry); ok('raw: arrows at rest', !s.down.slice(12, 16).some(Boolean));
  p.axes[9] = -1; ok('raw: up', readPad(p).down[12]); p.axes[9] = -.42857; ok('raw: right', readPad(p).down[15] && !readPad(p).down[12]); p.axes[9] = .14286; ok('raw: down', readPad(p).down[13]); p.axes[9] = .71429; ok('raw: left', readPad(p).down[14] && !readPad(p).down[13]);
}
{ const p = make(), pad = createPad(() => [null, p]); set(p, 'cross', true);
  ok('what was held when the page opened is not a press', !pad.poll(0).hit('cross')); set(p, 'cross', false); pad.poll(16); set(p, 'cross', true);
  ok('a press', pad.poll(32).hit('cross')); ok('only once', !pad.poll(48).hit('cross'));
  set(p, 'options', true); ok('Options waits for the finger to lift', !pad.poll(100).hit('options')); set(p, 'options', false); ok('and then counts', pad.poll(300).hit('options'));
  set(p, 'options', true); pad.poll(1000); pad.poll(1760); set(p, 'options', false); ok('held, it is the arcade going home, not a pause', !pad.poll(1800).hit('options'));
}
{ const p = make(), pad = createPad(() => [p]); pad.poll(0); p.axes = [.1, -.12, 0, 0]; let s = pad.poll(16); ok('a worn stick does not wander', !s.dir && !s.lx);
  p.axes = [0, -1, 0, 0]; s = pad.poll(32); ok('up on the stick', s.dir?.y === -1 && s.dir.by === 'stick'); ok('not again at once', !pad.poll(48).dir); ok('again when held', pad.poll(32 + 400).dir?.y === -1); p.axes = [0, 0, 0, 0]; ok('and stops', !pad.poll(900).dir);
}
{ const a = make(), b = make({ index: 1 }), pad = createPad(() => [a, b]); pad.poll(0); pad.poll(16); set(b, 'circle', true); pad.poll(32); set(b, 'circle', false); pad.poll(48); set(b, 'cross', true); ok('the controller touched last is the one', pad.poll(64).hit('cross')); }
ok('nobody there', createPad(() => [null, null]).poll(0) === null);
console.log(failed ? `${failed} failed` : 'pad: all good'); process.exit(failed ? 1 : 0);
