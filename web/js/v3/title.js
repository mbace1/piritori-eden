// Behind the title: the square through the decades, drawn live. One picture for each time; night falls, and in the dark
// the place changes. A tram crosses now and then. The order is history (a petrol station, the metro works, the station
// of 1984, the bad years, the renovation); the details are ours.
export const YEARS = [1968, 1982, 1984, 1993, 2003, 2013, 2022, 2025];
const FIRST = 2003, DAY = 5200, DUSK = 1100, TRAM = 5200;
// along its rails, larger as it comes: [right %, down %, size], from web/tools/stage/trampath.py
const RAILS = [[91.05, 10.83, 1.292], [67.86, 8.07, 1.218], [47.2, 5.62, 1.152], [28.68, 3.41, 1.092], [11.97, 1.42, 1.038], [-3.17, -.38, .99], [-16.96, -2.02, .946], [-29.57, -3.52, .905], [-41.14, -4.89, .868], [-51.8, -6.16, .834], [-61.65, -7.34, .802], [-70.79, -8.42, .773]];
/** Lays the square into `el`. With reduced motion, or a phone that saves data, the square of 2003 stands still. */
export function mountTitle(el, url) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  el.classList.add('decades');
  el.innerHTML = `<div class="square"><img class="time" src="${url(`decades-${FIRST}.webp`)}" alt="" decoding="async">${still ? '' : '<i class="dusk"></i>'}</div><b class="title-year">${FIRST}</b>`;
  if (still) return;
  const square = el.firstChild, year = el.querySelector('b'), dusk = square.querySelector('i');
  let now = square.querySelector('img'), at = YEARS.indexOf(FIRST), over = false, timer = 0, car = null;
  const load = async name => { const i = new Image(); i.alt = ''; i.src = url(name); await i.decode(); return i; };
  const wait = ms => new Promise(done => { timer = setTimeout(done, ms); });
  const awake = async () => { while (document.hidden && !over) await wait(400); };
  function ride() {   // along its own track, in at one edge and out at the other
    if (!car) return;
    car.animate(RAILS.map(([x, y, k]) => ({ transform: `translate(${x}%, ${y}%) scale(${k})` })), { duration: TRAM, easing: 'linear' });
  }
  async function run() {
    load('decades-tram.webp').then(i => { if (over) return; i.className = 'car'; dusk.before(i); car = i; }, () => {});
    await wait(1600);
    for (let n = 0; !over; n++) {
      if (n % 2 === 0) ride();
      await wait(DAY); await awake(); if (over) return;
      const next = (at + 1) % YEARS.length;
      let img; try { img = await load(`decades-${YEARS[next]}.webp`); } catch { continue; }   // no signal: the day lasts longer
      if (over) return;
      dusk.classList.add('on'); await wait(DUSK); if (over) return;
      img.className = 'time'; now.replaceWith(img); now = img; at = next; year.textContent = String(YEARS[at]);
      await wait(160); dusk.classList.remove('on');
    }
  }
  const gone = new MutationObserver(() => { if (el.parentElement.hidden) stop(); });
  function stop() { over = true; gone.disconnect(); clearTimeout(timer); car?.remove(); dusk.remove(); }
  gone.observe(el.parentElement, { attributes: true, attributeFilter: ['hidden'] });
  requestAnimationFrame(() => { if (el.parentElement.hidden) stop(); else run(); });   // a link that skips the title loads nothing more
}
