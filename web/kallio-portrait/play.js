// Kallio 03: travel is the big map; a place is a still set where you choose who
// to talk to and what business to do (owner, 23 December 2026). The rules are
// the shipped game's (places.js); this file only shows them.
import { createState, actionsLeft, currentSchedule } from '../js/v3/state.js?v=17';
import { previewJourney, commitJourney } from '../js/v3/journey.js?v=1';
import { loadGameData } from '../js/v3/content.js?v=2';
import { createActors } from '../js/v3/scene-club-actors.js?v=2';
import { buildStreets, walkRoute } from './streets.js?v=2';
import { createBoard } from './board.js?v=1';
import { SETS, plateFor, seat, standIn } from './sets.js?v=1';
import { LAST_SLOT, peopleAt, talk, act, turnBlock, knownAt, storyHere, placeName, plainLabel, walkCost } from './places.js?v=1';

const $ = s => document.querySelector(s), root = new URL('../../', import.meta.url).href, json = f => fetch(root + f).then(r => r.json());
const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const art = f => root + 'art/v3/' + f;

async function start() {
  const face = new Image(); face.src = art('cutins/aatami-v01/head.webp');
  const [data, streets, { places }, geometry, transit] = await Promise.all([loadGameData(), json('map/kallio-streets-v1.json'), json('content/places-v1.json'), json('web/data/map-geometry-web-v1.json'), json('map/kallio-transit-layer-v1.json'), face.decode()]);
  const { content, anchors } = data, main = $('main'), card = $('section'), stage = $('#stage'), speaker = $('#speaker'), map = $('#map');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const board = createBoard({ roads: streets.roads, geometry, transit, anchors, face, nameOf: id => placeName(data, id) });
  let graph = null; const streetsOf = () => graph ??= buildStreets(streets.roads);
  const titled = id => placeName(data, id);
  const fileOf = id => art(data.art.get(id).file);

  let state = createState(content), view = 'place', who = null, tab = '', trip = null, walk = null, look = null, armed = 0;

  // ---- who speaks, waist up. Rigs where the owner has seen them; a neutral
  // dark figure where there is no picture yet.
  const rigs = { jaska: createActors(speaker, { aatami: 'side', partner: 'jaska' }), toko: createActors(speaker, { aatami: 'side', partner: 'toko' }) };
  await Promise.all([rigs.jaska.ready, rigs.toko.ready]);
  speaker.querySelectorAll('.actor-aatami')[1].remove(); // one Aatami is enough
  const outline = { hood: standIn('hood'), coat: standIn('coat') };
  const figure = (p, pose = 'idle-smile') => p.cast ? art(`cast/${p.cast}/${pose}-frame00.webp`) : outline[p.outline ?? 'hood'];
  function speak(p, clip = 'talk') {
    speaker.querySelector('.cut')?.remove();
    const id = p?.rig ?? (p ? 'other' : 'aatami'); speaker.dataset.who = id;
    if (id === 'other') { const cut = document.createElement('div'); cut.className = 'cut' + (p.cast ? ' colour' : ''); cut.innerHTML = `<img alt="" src="${figure(p, 'talk')}">`; speaker.append(cut); }
    else { const rig = rigs[id === 'toko' ? 'toko' : 'jaska'], name = id === 'aatami' ? 'aatami' : id; rig.setSpeaker(name); rig.play(name, clip); }
  }

  // ---- the header and the card
  const packs = () => `${state.stock.piri ?? 0} ${state.stock.piri === 1 ? 'pack' : 'packs'}`;
  function header() {
    const slot = currentSchedule(state, content), left = actionsLeft(state);
    $('header').innerHTML = `<div><b>${view === 'map' || view === 'walk' ? 'Kallio' : esc(titled(state.selectedAnchor))}</b><small>Day ${slot.day} · ${slot.block}<span class="time" role="img" aria-label="Time for ${left} more trips or trades">${[1, 2, 3].map(i => `<i class="${i <= left ? 'on' : ''}"></i>`).join('')}</span></small></div><div><b>€${Math.round(state.cash)}</b><small>${packs()}</small></div>`;
  }
  let byKey = false;
  function paper(html, close = false) {
    card.innerHTML = `<div class="enter">${close ? '<button class="close" data-do="back" aria-label="Back">✕</button>' : ''}${html}</div>`;
    if (byKey) (card.querySelector('.row:not(:disabled)') ?? card.querySelector('button'))?.focus(); card.scrollTop = 0; armed = performance.now() + 250; size();
  }
  const row = r => `<button class="row${r.icon ? ' pic' : ''}" data-row="${esc(r.id)}" ${r.ok ? '' : 'disabled'}>${r.icon ? `<img alt="" src="${fileOf2(r.icon)}">` : ''}<span>${esc(r.label)}</span>${r.note ? `<small>${esc(r.note)}</small>` : ''}${r.price ? `<em>${r.price}</em>` : ''}</button>`;
  const members = new Map(); for (const a of data.artManifest.assets) for (const m of a.members ?? []) members.set(m.id, m.file);
  const fileOf2 = id => art(data.art.get(id)?.file ?? members.get(id) ?? '');
  addEventListener('keydown', () => { byKey = true; }, true); addEventListener('pointerdown', () => { byKey = false; }, true);
  card.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || performance.now() < armed) return; press(b.dataset); });

  // ---- a place: one still painting with the people who are there
  let shown = '';
  function size() {
    main.style.setProperty('--card', card.offsetHeight + 'px');
    const set = SETS[plateFor(places, state.selectedAnchor)]; if (!set) return;
    const W = main.clientWidth, H = main.clientHeight, room = H * .86, s = Math.max(room / (set.h * set.cut), W / set.w), left = Math.min(0, Math.max(W - set.w * s, W / 2 - set.x * s));
    stage.style.width = set.w * s + 'px'; stage.style.height = set.h * s + 'px';
    const p = who && stage.querySelector(`[data-who="${CSS.escape(who.id)}"]`), z = view === 'talk' || view === 'result' ? 1.55 : 1;
    const [x, y] = p && z > 1 ? [p.dataset.x * s, p.dataset.y * s - set.tall * s * .5] : [W / 2 - left, 0];
    stage.style.transform = z > 1 ? `translate(${Math.min(0, Math.max(W - set.w * s * z, W / 2 - x * z))}px,${Math.min(0, Math.max(H - card.offsetHeight - set.h * set.cut * s * z, H * .3 - y * z))}px) scale(${z})` : `translate(${left}px,0)`;
    stage.querySelectorAll('.person').forEach(el => {
      el.style.left = el.dataset.x * s + 'px'; el.style.top = el.dataset.y * s + 'px';
      const body = el.querySelector('.body'), tall = el.dataset.tall * s; body.style.height = tall + 'px'; body.style.width = 'auto';
    });
    if (z > 1) return;
    // A name stays on the screen, under the header and clear of the others.
    const taken = [], floor = H - card.offsetHeight, under = $('header').firstElementChild.offsetHeight + W * .06;
    [...stage.querySelectorAll('.person')].sort((a, b) => a.dataset.y - b.dataset.y).forEach(el => {
      const t = el.querySelector('.tag'), w = t.offsetWidth, h = t.offsetHeight, x0 = el.dataset.x * s + left, head = (el.dataset.y - el.dataset.tall) * s;
      const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x0)); let y = Math.max(under + h, Math.min(floor - 6, head - W * .012));
      for (const o of taken) if (Math.abs(o.x - x) < (o.w + w) / 2 + 4 && y > o.y - o.h - 4 && y - h < o.y + 4) y = o.y + h + 6;
      taken.push({ x, y, w, h }); t.style.left = `calc(50% + ${x - x0}px)`; t.style.top = `${y - h - head}px`;
    });
  }
  new ResizeObserver(size).observe(main); new ResizeObserver(() => main.style.setProperty('--card', card.offsetHeight + 'px')).observe(card);
  const inSet = new Map();
  function dress() {
    const id = plateFor(places, state.selectedAnchor), set = SETS[id], people = peopleAt(state, data);
    if (shown !== id) { stage.innerHTML = `<img alt="" src="${fileOf(id)}">`; shown = id; stage.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { stage.style.transition = ''; })); }
    stage.querySelectorAll('.person').forEach(el => el.remove()); inSet.forEach(r => r.destroy()); inSet.clear();
    for (const { person: p, at: [x, y], behind } of seat(set, people)) {
      const el = document.createElement('button'), rig = p.rig;
      el.className = `person${p.story ? ' story' : ''}`; el.dataset.who = p.id; el.dataset.x = x; el.dataset.y = y;
      // A rig is waist up, so it stands behind the counter or the table.
      el.dataset.tall = rig === 'toko' ? 472 : rig ? set.tall * .56 : behind ? set.tall * .5 : set.tall;
      if (rig === 'toko') { el.dataset.x = 696; el.dataset.y = 540; }
      el.setAttribute('aria-label', `${p.name}. ${p.role}. ${p.short}`);
      el.innerHTML = `${behind || rig ? '' : '<i class="shade"></i>'}<span class="tag">${esc(p.name)}<small>${esc(p.short)}</small></span>`;
      if (rig) { const box = document.createElement('span'); box.className = 'body'; el.prepend(box); const actors = createActors(box, { aatami: 'side', partner: rig }); inSet.set(p.id, actors); actors.ready.then(() => { box.querySelector('.actor-aatami')?.remove(); const c = box.querySelector('canvas'); if (c) c.style.cssText += ';height:100%;width:auto'; size(); }); }
      else { const img = document.createElement('img'); img.className = 'body'; img.alt = ''; img.src = figure(p); el.prepend(img); if (behind) img.style.cssText = 'object-fit:cover;object-position:50% 0;aspect-ratio:1.1'; }
      el.onclick = () => { if (view === 'place' && performance.now() >= armed) openTalk(p); };
      stage.append(el);
    }
    return people;
  }
  function showPlace(say = '') {
    view = 'place'; who = null; tab = ''; main.className = ''; header();
    const people = dress(), story = storyHere(state, data), over = state.scheduleIndex >= LAST_SLOT && !story && state.choices[currentSchedule(state, content).encounter_id];
    paper(over ? '<h1>End of preview</h1><p class="quiet">Day 5 brings the first meeting that can turn into a fight.</p><button class="row gold" data-do="again">Play again</button>'
      : `<p class="quiet" style="margin-top:0">${say ? esc(say) : people.length ? 'Tap someone to talk.' : 'Nobody you know is here now.'}</p><button class="row${story ? '' : ' gold'}" data-do="map"${story ? ' style="display:block;text-align:center"' : ''}>Map</button>`);
    size();
  }
  function openTalk(p, say = '') { who = p; view = 'talk'; main.className = 'talking'; speak(p); showTalk(say); }
  function showTalk(say = '') {
    const t = talk(state, data, who, tab), line = say || t.line, stand = !who.rig && !who.cast;
    header();
    paper(`<small>${esc(who.role)}${stand ? ' · picture to come' : ''}</small><h1>${esc(who.name)}</h1>${line ? `<p>${esc(line)}</p>` : ''}${t.rows.map(row).join('') || '<p class="quiet">Nothing to sell.</p>'}`, true);
  }
  /** After a choice: Aatami, what it did, and one way on. */
  function showResult(done) {
    view = 'result'; main.className = 'talking'; speak(null, 'talk'); header();
    paper(`<small>Aatami</small><h1>${esc(plainLabel(done.choice.label))}</h1>${done.said ? `<p>${esc(done.said)}</p>` : ''}<button class="row gold" data-do="${done.visit ? 'stay' : 'turn'}">Go on</button>`);
  }

  // ---- the big map
  const routeTo = id => { const j = previewJourney(state, data, id); return j.ok ? { ...j, route: walkRoute(streetsOf(), j.path.map(a => anchors.get(a).board)) } : null; };
  let raf = 0;
  function frame() {
    raf = 0; if (view !== 'map' && view !== 'walk') return;
    const now = performance.now(), k = walk ? Math.min(1, walk.done += Math.min(80, now - walk.last) * walk.speed / walk.ms) : null; if (walk) walk.last = now;
    const marker = board.paint(map, { here: walk?.from ?? state.selectedAnchor, to: trip?.destination ?? null, route: trip?.route ?? null, ids: trip?.path, k, time: now, card: card.offsetHeight, look, tags: tagsNow, calm: calm.matches });
    map.dataset.marker = `${marker.x.toFixed(1)},${marker.y.toFixed(1)}`;
    if (walk) {
      const sign = trip.route.signs.findLast(s => k >= s.at - .001)?.name;
      if (sign && sign !== walk.sign) { walk.sign = sign; const h = card.querySelector('h1'); if (h) h.textContent = sign; }
      if (k >= 1) return arrive();
    }
    raf = requestAnimationFrame(frame);
  }
  let tagsNow = new Map();
  function showMap(to) {
    view = 'map'; main.className = 'mapping'; look = null; board.forget(); header(); choose(to ?? null);
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function choose(id) {
    tagsNow = new Map(board.open.map(a => [a, knownAt(state, data, a)[0]]).filter(([, t]) => t));
    trip = id && id !== state.selectedAnchor ? routeTo(id) : null; look = null;
    const back = '<button class="row" data-do="back">Back</button>';
    if (!trip) return paper(`<h1>Where to?</h1><p class="quiet">Tap a place on the map.</p><button class="row" data-do="back" style="display:block;text-align:center">Back to ${esc(titled(state.selectedAnchor))}</button>`);
    const known = knownAt(state, data, id);
    paper(`<h1>${esc(titled(id))}</h1><p>${known.length ? known.map(n => esc(n.text)).join(' · ') : 'Nobody you know is there now.'}</p><div class="two">${back}<button class="row gold" data-do="walk"><span>Walk</span><small>${walkCost(state, data)}</small></button></div>`);
  }
  /** The rules move him once, first (journey.js). What follows is only shown. */
  function setOff() {
    const from = state.selectedAnchor;
    if (walk || !trip || !commitJourney(state, data, trip).ok) return;
    tagsNow = new Map([...tagsNow].filter(([id]) => id === trip.destination));
    if (calm.matches) return arrive();
    view = 'walk'; look = null; header();
    walk = { from, last: performance.now(), done: 0, speed: 1, ms: Math.min(5200, Math.max(2600, trip.route.total * 13)), sign: '' };
    paper(`<small>On the way to ${esc(titled(trip.destination))}</small><h1>${esc(trip.route.signs[0]?.name ?? '')}</h1><button class="row" data-do="hurry" style="display:block;text-align:center">Hurry</button>`);
  }
  function arrive() {
    walk = null; trip = null; cancelAnimationFrame(raf); raf = 0; showPlace();
  }
  // Drag and pinch the map; a tap picks a place.
  const fingers = new Map(); let grab = null;
  map.onpointerdown = e => { if (view === 'walk') return press({ do: 'hurry' }); if (view !== 'map') return; map.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.offsetX, e.offsetY]); grab = { x: e.offsetX, y: e.offsetY, look: { x: 0, y: 0, zoom: 1, ...look }, moved: fingers.size > 1, gap: gap() }; };
  const gap = () => { const [a, b] = [...fingers.values()]; return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; };
  map.onpointermove = e => {
    if (!fingers.has(e.pointerId) || !grab) return; fingers.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (fingers.size > 1) { grab.moved = true; if (grab.gap) look = { ...grab.look, zoom: Math.max(1, Math.min(3.2, grab.look.zoom * gap() / grab.gap)), held: true }; return; }
    const dx = e.offsetX - grab.x, dy = e.offsetY - grab.y; if (!grab.moved && Math.hypot(dx, dy) < 9) return;
    grab.moved = true; look = { ...grab.look, x: grab.look.x + dx, y: grab.look.y + dy, held: true };
  };
  map.onpointerup = map.onpointercancel = e => {
    if (!fingers.delete(e.pointerId) || !grab) return; if (look) look.held = false;
    if (!grab.moved && e.type === 'pointerup' && view === 'map') { const id = board.hit(e.offsetX, e.offsetY); if (id && id !== trip?.destination) choose(id); else if (!id && trip) choose(null); }
    if (!fingers.size) grab = null; else { const [x, y] = [...fingers.values()][0]; grab = { x, y, look: { x: 0, y: 0, zoom: 1, ...look }, moved: true, gap: 0 }; }
  };
  map.onwheel = e => { if (view !== 'map') return; e.preventDefault(); look = { x: 0, y: 0, zoom: 1, ...look }; look.zoom = Math.max(1, Math.min(3.2, look.zoom * Math.exp(-e.deltaY / 500))); };

  // ---- one door for every press
  function press({ row: r, do: d }) {
    if (r?.startsWith('tab:')) { tab = r.slice(4); return showTalk(); }
    if (r) {
      const done = act(state, data, who, r); if (!done.ok) return showTalk(done.said);
      if (done.choice) return showResult(done);
      if (r.startsWith('hire:')) return showPlace(done.said);
      if (state.equipment.length === 0 && tab === 'sell') tab = '';
      return showTalk(done.said);
    }
    if (d === 'map') { const slot = currentSchedule(state, content); return showMap(state.choices[slot.encounter_id] ? null : slot.anchor_id); }
    if (d === 'walk') return setOff();
    if (d === 'hurry') { if (walk) { walk.speed = 6; card.querySelector('[data-do=hurry]').disabled = true; } return; }
    if (d === 'back') { if (view === 'talk' && tab) { tab = ''; return showTalk(); } return showPlace(); }
    if (d === 'stay') return showPlace();
    if (d === 'turn') {
      if (!turnBlock(state, data)) return showPlace();
      const slot = currentSchedule(state, content), veil = $('#veil'); if (calm.matches) return showPlace();
      veil.textContent = slot.block === 'night' ? 'Night' : `Day ${slot.day}`; veil.classList.add('on');
      return setTimeout(() => { showPlace(); setTimeout(() => veil.classList.remove('on'), 420); }, 300);
    }
    if (d === 'again') { state = createState(content); return showPlace(); }
  }
  document.addEventListener('keydown', e => {
    // The arrow keys walk through the places on the map, in reading order.
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step && view === 'map') { const list = board.open.filter(id => id !== state.selectedAnchor), i = list.indexOf(trip?.destination); e.preventDefault(); return choose(list[(i < 0 ? (step > 0 ? 0 : list.length - 1) : i + step + list.length) % list.length]); }
    if (e.key !== 'Escape') return; if (view === 'walk') press({ do: 'hurry' }); else if (view === 'map' || view === 'talk') press({ do: 'back' });
  });
  document.addEventListener('visibilitychange', () => { if (walk) walk.last = performance.now(); });

  showPlace();
  // The map and the streets take a moment; draw them while the first set is read.
  setTimeout(() => { board.prepare(); streetsOf(); }, 400);
  window.__kallio = { get state() { return state; }, get view() { return view; }, get trip() { return trip; }, people: () => peopleAt(state, data), press, choose, showMap, hits: (x, y) => board.hit(x, y) };
}
start().catch(e => { console.error(e); $('section').textContent = 'Kallio could not load. Reload to try again.'; });
