// Behind the title: the square through the decades. A day for each time, and in the dark between two days it changes.
// The order is history (a petrol station, the metro works, the station of 1984, the bad years, the renovation); the details are ours.
const YEARS = [1968, 1982, 1984, 1993, 2003, 2013, 2022, 2025], DAY = 2.5;
export const yearAt = t => YEARS[Math.floor(Math.max(0, t) / DAY + 1e-3) % YEARS.length];
/** Lays the film into `el`. With reduced motion, or a phone that saves data, the square of 2003 stands still instead. */
export function mountTitle(el, url) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  el.classList.add('decades'); el.innerHTML = `<img src="${url('decades.webp')}" alt="" decoding="async">${still ? '' : '<video muted loop playsinline autoplay preload="auto" disablepictureinpicture></video>'}<b class="title-year"></b>`;
  const year = el.querySelector('b'), film = el.querySelector('video'); year.textContent = '2003'; if (!film) return;
  film.muted = true; let timer = 0;
  const tell = () => { if (film.readyState > 1) { const y = String(yearAt(film.currentTime)); if (year.textContent !== y) year.textContent = y; } };
  const wake = () => { if (document.hidden) film.pause(); else film.play().catch(() => {}); };   // refused: the still picture stays
  film.addEventListener('playing', () => { film.classList.add('on'); clearInterval(timer); timer = setInterval(tell, 80); }); film.addEventListener('error', () => film.remove());
  const gone = new MutationObserver(() => { if (el.parentElement.hidden) stop(); }); gone.observe(el.parentElement, { attributes: true, attributeFilter: ['hidden'] });
  function stop() { gone.disconnect(); clearInterval(timer); document.removeEventListener('visibilitychange', wake); film.pause(); film.removeAttribute('src'); film.load(); film.remove(); }
  document.addEventListener('visibilitychange', wake); requestAnimationFrame(() => { if (el.parentElement.hidden) stop(); else { film.src = url('decades.mp4'); wake(); } });   // a link that skips the title loads nothing
}
