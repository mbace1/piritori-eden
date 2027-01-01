// What you can do, standing in the street round whoever's go it is (v4.155,
// design/BATTLE_UI.md). No panel: four round signs laid out the way the four
// buttons lie on a controller (left: hit, top: guard, right: something special,
// under: step), and the answers to a choice beside the person it is about.
//
// It decides nothing. The buttons are the page's own (#actions and the rest),
// moved here, and every one of them still does what it always did. This file
// says which are worth showing and finds them room.
import {icon} from '../crew-run/icons.js?v=5';

const SLOTS = {attack: [-1, 0], brace: [0, -1], special: [1, 0], move: [0, 1]};
const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const outside = (r, v) => Math.max(0, v.x - r.x) + Math.max(0, r.x + r.w - v.x - v.w) + Math.max(0, v.y - r.y) + Math.max(0, r.y + r.h - v.y - v.h);

/** A place for `size` near `want` (its centre), clear of people, of what is already down and of the edges. Pure: web/test/street.mjs. */
export function findRoom(size, centre, want, {view, bodies = [], taken = [], keep = []}) {
  const reach = Math.hypot(want.x - centre.x, want.y - centre.y) || 1, turn = Math.atan2(want.y - centre.y, want.x - centre.x);
  let best = null;
  for (const far of [1, 1.18, 1.4, 1.7, 2.1]) for (const way of [0, 12, -12, 24, -24, 38, -38, 54, -54, 74, -74]) {
    const t = turn + way * Math.PI / 180, x = centre.x + Math.cos(t) * reach * far, y = centre.y + Math.sin(t) * reach * far;
    let r = {x: x - size.w / 2, y: y - size.h / 2, w: size.w, h: size.h};
    const out = outside(r, view); r = {...r, x: Math.min(Math.max(r.x, view.x), view.x + view.w - r.w), y: Math.min(Math.max(r.y, view.y), view.y + view.h - r.h)};
    const area = size.w * size.h, hit = (list, weight) => list.reduce((n, b) => n + over(r, b) / area * weight, 0);
    const cost = hit(taken, 400) + hit(keep, 300) + hit(bodies, 60) + out * .12 + Math.abs(way) * (Math.abs(way) > 38 ? .5 : .12) + (far - 1) * 9;
    if (!best || cost < best.cost) best = {...r, cost};
  }
  return best;
}
/** A card goes beside the person it is about: right, left, under or over, wherever it hides least. */
export function beside(size, who, {view, bodies = [], keep = []}) {
  const gap = 12, mid = who.y + who.h * .45 - size.h / 2, cx = who.x + who.w / 2 - size.w / 2; let best = null;
  for (const [i, [x, y]] of [[who.x + who.w + gap, mid], [who.x - size.w - gap, mid], [cx, who.y + who.h + gap], [cx, who.y - size.h - gap], [who.x + who.w + gap, who.y + who.h * .6], [who.x - size.w - gap, who.y + who.h * .6], [view.x, view.y + view.h - size.h], [view.x + view.w - size.w, view.y + view.h - size.h]].entries()) {
    const r = {x: Math.min(Math.max(x, view.x), view.x + view.w - size.w), y: Math.min(Math.max(y, view.y), view.y + view.h - size.h), w: size.w, h: size.h};
    const share = b => over(r, b) / Math.max(1, b.w * b.h), cost = share(who) * 120 + bodies.reduce((n, b) => n + share(b) * 40, 0) + keep.reduce((n, b) => n + share(b) * 500, 0) + i * 1.5;
    if (!best || cost < best.cost) best = {...r, cost};
  }
  return best;
}

export function createStreet({area, button, run, box, cellAt, ui, state, danger}) {
  const $ = id => document.getElementById(id), root = document.createElement('div'); root.id = 'street';
  const arrows = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); arrows.setAttribute('aria-hidden', 'true'); arrows.classList.add('coming-at');
  const more = button('', () => { open = !open; render(); place(); if (open && document.documentElement.dataset.pad) list.querySelector('button')?.focus({preventScroll: true}); }, {id: 'special', 'aria-expanded': 'false'});
  const list = document.createElement('div'); list.id = 'specials';
  const shut = button('Cancel', () => { open = false; render(); place(); }, {class: 'shut'});
  document.body.classList.add('street'); document.body.append(root); $('labels').before(arrows); root.append($('actions'), more, $('mission-actions'), list, $('tactical-preview'));
  let open = false, whose = '', shown = [];
  // People breathe and the view sways a little: a sign stays where it was put until its person has really moved.
  const was = new Map(), settled = (key, sig, c) => { const o = was.get(key); return o && o.sig === sig && Math.hypot(o.x - c.x, o.y - c.y) < 9; }, settle = (key, sig, c) => was.set(key, {sig, x: c.x, y: c.y});
  /** One sign: a round stamp, its name, and the one thing worth knowing about it. */
  function sign(el, kind, name, says) {
    let disc = el.querySelector('.disc');
    if (!disc) { disc = document.createElement('i'); disc.className = 'disc'; const svg = el.querySelector('svg') ?? icon(kind); el.replaceChildren(disc, Object.assign(document.createElement('strong')), Object.assign(document.createElement('small'), {className: 'says'}), Object.assign(document.createElement('small'), {className: 'command-cost'})); disc.append(svg); }
    const [strong, small] = [el.querySelector('strong'), el.querySelector('.says')]; if (strong.textContent !== name) strong.textContent = name; if (small.textContent !== (says || '')) small.textContent = says || '';
  }
  function render() {
    const s = state(), {b, u, free, action, preview} = s, key = `${u?.id} ${b.round} ${b.acted.length} ${b.moved.length}`; if (key !== whose) { whose = key; open = false; }
    if (preview || action) open = false;
    const on = free && !!u?.alive && !u.evacuated, acts = on && !b.acted.includes(u.id), ring = on && !preview && !action;
    root.classList.toggle('off', !free && !document.body.classList.contains('police-asking'));
    const [hit, step, guard, item, reload] = ['attack', 'move', 'brace', 'item', 'reload'].map(a => root.querySelector(`[data-action=${a}]`)), best = acts ? ui.bestHit(u) : null;
    sign(hit, 'attack', u?.equipment?.includes('handgun') ? 'Shoot' : 'Hit', best?.says); sign(step, 'move', 'Step', ''); sign(guard, 'brace', 'Guard', ''); sign(item, 'item', 'Bandage', ''); sign(reload, 'reload', 'Reload', u?.maxAmmo ? `${u.ammo} of ${u.maxAmmo}` : '');
    for (const el of $('mission-actions').querySelectorAll('[data-mission-action]')) { const type = el.dataset.missionAction, said = el.getAttribute('aria-label') ?? ''; sign(el, type, {extract: 'Get out', sprint: 'Sprint', recover: 'Pick it up', help: 'Help up', aid: 'Treat'}[type] ?? said, ['help', 'aid'].includes(type) ? said.split(' ')[1] : ''); }
    const way = $('way-out'); if (way) sign(way, 'offer', 'Way out', way.classList.contains('ready') ? 'they would take it' : 'not yet');
    // What is behind "Special": whatever this one can do right now that is not a plain blow.
    const extra = acts ? ui.specials(u) : [], able = [item, reload, way].filter(el => el && !el.hidden && !el.disabled), early = way && !way.classList.contains('ready');
    // A way out nobody would take yet is not a choice.
    const kit = early ? able.filter(el => el !== way) : able, many = extra.length + kit.length;
    list.replaceChildren(...extra.map(r => { const el = button('', () => { open = false; run(r.act, r.target); }, {class: 'choice', 'data-special': r.act, 'aria-label': `${r.name}. ${r.says}`}); el.append(icon(SIGN[r.act] ?? 'attack'), Object.assign(document.createElement('strong'), {textContent: r.name}), Object.assign(document.createElement('small'), {textContent: r.short})); return el; }));
    for (const el of kit) { el.classList.add('choice'); el.style.display = ''; list.append(el); }
    list.append(shut);
    for (const el of [item, reload, way]) if (el && !kit.includes(el)) { el.classList.remove('choice'); el.style.display = 'none'; $('actions').append(el); }
    more.hidden = !acts || !many; if (more.hidden) open = false; more.setAttribute('aria-expanded', String(open)); more.classList.toggle('lit', !!way?.classList.contains('ready') || extra.some(r => r.good));
    sign(more, 'special', 'Special', way?.classList.contains('ready') ? 'way out' : extra.find(r => r.good)?.short ?? '');
    list.hidden = !open || !ring; root.classList.toggle('listing', open && ring); root.classList.toggle('ring', ring && !open);
    hit.classList.toggle('none', !best); hit.style.display = ring && !open && !hit.disabled && best ? '' : 'none'; for (const el of [step, guard]) el.style.display = ring && !open && !el.disabled ? '' : 'none'; if (!ring || open) more.style.display = 'none'; else more.style.display = '';
    // Choosing a square or a rival: the sign that began it is the way back out.
    const back = on && !preview && {move: step, attack: hit}[action]; for (const el of [step, hit]) el.classList.toggle('back', el === back);
    if (back) { back.style.display = ''; sign(back, '', 'Back', ''); }
    shown = s.threats ?? [];
  }
  function place() {
    const r = area.getBoundingClientRect(), s = state(), {b, u, preview} = s; if (!u) return;
    const at = el => { const q = el?.getBoundingClientRect(); return q?.width ? {x: q.x, y: q.y, w: q.width, h: q.height} : null; }, keep = ['mission-bar', 'roster', 'utility-actions', 'help', 'camera-menu', 'coming', 'hint'].map($).map(at).concat(at(document.querySelector('.arcade-home'))).filter(Boolean);
    const wide = r.width > r.height, view = {x: r.x + 8 , y: r.y + (wide ? 56 : 62), w: r.width - 16, h: r.height - (wide ? 64 : 74)};
    const all = [...b.players, ...b.enemies].filter(p => !p.waiting && !p.evacuated && (p.alive || p.id === preview?.value)).map(p => ({id: p.id, ...box(p.id)})).filter(p => p.h > 4), me = all.find(p => p.id === u.id);
    drawArrows(all, preview?.type === 'move' && {from: box(u.id), to: cellAt(preview.value)});
    if (!me) return; const badges = [...document.querySelectorAll('#labels .threat-badge')].map(at).filter(Boolean), taken = [], put = (el, q) => { el.style.left = `${Math.round(q.x)}px`; el.style.top = `${Math.round(q.y)}px`; };
    if (!root.classList.contains('off') && !document.body.classList.contains('police-asking')) {
      const centre = {x: me.x + me.w / 2, y: me.y + me.h / 2}, bodies = all.map(p => p.id === u.id ? {...p, x: p.x + p.w * .1, w: p.w * .8} : p), labels = [...document.querySelectorAll('#labels .actor-label:not([hidden]), #labels .exit-marker:not([hidden])')].map(at).filter(Boolean), rings = [...$('actions').querySelectorAll('[data-action]'), more, ...$('mission-actions').children].filter(el => el.getClientRects().length);
      const back = root.querySelector('.back'); if (back) { const low = Math.min(...(wide ? ['utility-actions'] : ['roster', 'utility-actions']).map($).map(at).filter(Boolean).map(q => q.y)); put(back, {x: wide ? at($('utility-actions')).x - back.offsetWidth - 14 : r.x + (r.width - back.offsetWidth) / 2, y: (wide ? view.y + view.h : low - 6) - back.offsetHeight}); was.delete('ring'); rings.length = 0; }
      const sig = [u.id, r.width, r.height, badges.length, ...rings.map(el => `${el.dataset.action ?? el.id}${el.offsetWidth}x${el.offsetHeight}`)].join();
      if (rings.length && (!settled('ring', sig, centre) || rings.some(el => !el.style.left))) { settle('ring', sig, centre); for (const el of rings) {
        const size = {w: el.offsetWidth, h: el.offsetHeight}, slot = SLOTS[el.dataset.action ?? (el === more ? 'special' : '')] ?? [.8, .75], up = slot[1] && !slot[0];
        const want = up ? {x: centre.x, y: centre.y + slot[1] * (me.h / 2 + size.h / 2 + 2)} : {x: centre.x + slot[0] * (me.w / 2 + size.w / 2 + 4), y: centre.y + slot[1] * me.h * .6};
        const q = findRoom(size, centre, want, {view, bodies: bodies.concat(labels, labels, labels), taken: taken.concat(badges), keep}); taken.push(q); put(el, q);
      } }
      if (!list.hidden && !settled('list', `${u.id}${list.offsetWidth}x${list.offsetHeight}${r.width}`, centre)) { settle('list', `${u.id}${list.offsetWidth}x${list.offsetHeight}${r.width}`, centre); put(list, beside({w: list.offsetWidth + 51, h: list.offsetHeight}, me, {view, bodies: all.filter(p => p !== me).concat([...document.querySelectorAll('#labels .actor-label:not([hidden])')].map(at).filter(Boolean)), keep})); }
    }
    const card = $('tactical-preview'); if (card.hidden || !card.offsetWidth) return;
    // A question about everybody, not about one of them: low in the middle, between the corners.
    if (['auto', 'offer'].includes(preview?.type) || preview?.type === 'move') { const low = Math.min(...(wide ? ['utility-actions'] : ['roster', 'utility-actions']).map($).map(at).filter(Boolean).map(q => q.y)); put(card, {x: r.x + (r.width - card.offsetWidth) / 2, y: (wide && r.width - card.offsetWidth > 480 ? view.y + view.h : low - 12) - card.offsetHeight}); return; }
    const foe = ['attack', 'charge'].includes(preview?.type) && all.find(p => p.id === preview.value), size = {w: card.offsetWidth, h: card.offsetHeight};
    const sig = `${preview?.type}${preview?.value}${size.w}x${size.h}${r.width}`, c = foe || me; if (settled('card', sig, c)) return; settle('card', sig, c);
    put(card, beside(size, foe || me, {view, bodies: all.filter(p => p !== foe), keep}));
  }
  /** Who is coming at whom: drawn in the street, from one to the other. */
  function drawArrows(all, go) {
    const NS = 'http://www.w3.org/2000/svg', out = [], line = (cls, d) => { const el = document.createElementNS(NS, 'path'); el.setAttribute('class', cls); el.setAttribute('d', d); out.push(el); };
    // Where they would go: from their feet to the square, and a pin on it.
    if (go?.to && go.from) { const a = [go.from.x + go.from.w / 2, go.from.y + go.from.h], {x, y} = go.to, d = `M${a} L${[x, y]}`, pin = `M${[x, y]} l-13,-22 a15,15 0 1 1 26,0 Z`; line('ink way', d); line('go', d); line('ink pin', pin); line('pin', pin); }
    for (const v of shown) { const a = all.find(p => p.id === v.id), t = all.find(p => p.id === v.target); if (!a || !t) continue;
      const from = {x: a.x + a.w / 2, y: a.y + a.h * .46}, to = {x: t.x + t.w / 2, y: t.y + t.h * .34}, d = Math.hypot(to.x - from.x, to.y - from.y); if (d < 30) continue;
      const nx = (to.x - from.x) / d, ny = (to.y - from.y) / d, s0 = Math.min(d * .22, 26), s1 = Math.min(d * .24, 30), p0 = [from.x + nx * s0, from.y + ny * s0], p1 = [to.x - nx * s1, to.y - ny * s1], bend = Math.min(34, d * .22) * (nx >= 0 ? -1 : 1), q = [(p0[0] + p1[0]) / 2 - ny * bend, (p0[1] + p1[1]) / 2 + nx * bend];
      const e = Math.atan2(p1[1] - q[1], p1[0] - q[0]), tip = [p1[0] + Math.cos(e) * 9, p1[1] + Math.sin(e) * 9], wing = k => [p1[0] - Math.cos(e) * 9 - Math.sin(e) * 12 * k, p1[1] - Math.sin(e) * 9 + Math.cos(e) * 12 * k];
      const path = `M${p0} Q${q} ${p1}`, head = `M${tip} L${wing(1)} L${wing(-1)} Z`;
      for (const [cls, dd] of [['ink', path], ['ink head', head], ['red', path], ['red head', head]]) { const el = document.createElementNS(NS, 'path'); el.setAttribute('class', cls); el.setAttribute('d', dd); out.push(el); } }
    arrows.replaceChildren(...out);
  }
  // A card is where it belongs the moment it is there, not with the next picture: on a slow phone that is a while.
  new MutationObserver(() => { if (!$('tactical-preview').hidden) place(); }).observe($('tactical-preview'), {childList: true, attributes: true, attributeFilter: ['hidden']});
  return {render, place, back() { if (!open) return false; open = false; render(); place(); return true; }, special() { if (more.hidden) return false; more.click(); return true; }, isOpen: () => open};
}
const SIGN = {shove: 'shove', hold: 'hold', throw: 'throw', go: 'go', charge: 'attack'};
