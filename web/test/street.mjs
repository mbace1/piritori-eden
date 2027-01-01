// Where the signs and the cards go round a person (v4.155): on the screen,
// clear of each other, and off the people wherever there is room.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (s, c, next) => next(s.replace(/\?v=\d+$/, ''), c) });
const { findRoom, beside } = await import('../fight-module/street.js');

const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const inside = (r, v) => r.x >= v.x - .01 && r.y >= v.y - .01 && r.x + r.w <= v.x + v.w + .01 && r.y + r.h <= v.y + v.h + .01;
const SCREENS = { portrait: [{ x: 8, y: 110, w: 395, h: 540 }, 70], landscape: [{ x: 8, y: 70, w: 764, h: 280 }, 60], ipad: [{ x: 8, y: 110, w: 804, h: 900 }, 90] };
const WAYS = [[-1, 0], [0, -1], [1, 0], [0, 1]];
let asked = 0;
for (const [name, [view, size]] of Object.entries(SCREENS)) for (let fx = 0; fx <= 4; fx++) for (let fy = 0; fy <= 4; fy++) {
  const who = { x: view.x + (view.w - 50) * fx / 4, y: view.y + (view.h - 130) * fy / 4, w: 50, h: 130 }, centre = { x: who.x + 25, y: who.y + 65 }, taken = [];
  for (const [dx, dy] of WAYS) {
    const r = findRoom({ w: size, h: size }, centre, { x: centre.x + dx * size * 1.35, y: centre.y + dy * size * 1.45 }, { view, bodies: [who], taken });
    assert.ok(inside(r, view), `${name} ${fx},${fy}: a sign is off the screen`);
    for (const t of taken) assert.ok(over(r, t) < size * size * .12, `${name} ${fx},${fy}: two signs lie on each other`);
    taken.push(r); asked++;
  }
  const card = beside({ w: 250, h: 165 }, who, { view, bodies: [who] });
  assert.ok(inside(card, view), `${name} ${fx},${fy}: the card is off the screen`);
  assert.ok(over(card, who) / (who.w * who.h) < .35, `${name} ${fx},${fy}: the card hides the person it is about`);
}
// The names the page asks for are really drawn.
const icons = readFileSync(new URL('../crew-run/icons.js', import.meta.url), 'utf8');
for (const k of ['shove', 'hold', 'throw', 'go', 'special']) assert.match(icons, new RegExp(`\\b${k}\\b`), `no sign for ${k}`);
console.log(`street: ${asked} signs and ${asked / 4} cards find room on three screens`);
