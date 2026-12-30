// Arvo Linde on the television (v4.143): the drawing the owner picked, in the drawn world of everybody else (web/tools/stage/arvo.py).
// Small pictures on top of each other. He breathes, blinks, and his mouth moves for as long as his line takes to read.
let stop = () => {};
export function disposeNewsreader() { stop(); stop = () => {}; }

export function mountNewsreader(host, words = '') {
  disposeNewsreader(); if (!host) return;
  const at = name => new URL(`../../../art/v3/presenter/arvo/${name}.webp?v=2`, import.meta.url).href;
  const add = (name, cls, to = host) => { const img = new Image(); img.alt = ''; img.className = cls; img.src = at(name); to.append(img); return img; };
  host.dataset.status = 'loading';
  const studio = add('studio', 'news-studio'), man = document.createElement('div'); man.className = 'news-man'; host.append(man);
  const body = add('arvo', '', man), shut = add('shut', 'part', man), says = [1, 2, 3].map(n => add(`say${n}`, 'part', man)), desk = add('desk', 'news-desk');
  let dead = false, timer = 0;
  stop = () => { dead = true; clearInterval(timer); host.replaceChildren(); };
  Promise.all([studio, body, shut, desk, ...says].map(img => img.decode())).then(() => {
    if (dead) return; host.dataset.status = 'ready';
    const still = matchMedia('(prefers-reduced-motion: reduce)'), talk = Math.min(16, words.length / 15); let t = 0, blink = 2.4;
    const draw = () => { if (document.hidden) return; t += .1;
      if (still.matches) { man.style.transform = ''; [shut, ...says].forEach(p => p.classList.remove('on')); return; }
      const talking = t > .6 && t < .6 + talk, pause = Math.sin(t * 1.35) > .86;
      const open = talking && !pause ? [0, 2, 1, 3, 1, 2, 0, 1, 3, 2, 1][Math.floor(t * 10 + Math.sin(t * 2.1) * 2 + 11) % 11] : 0;
      says.forEach((p, n) => p.classList.toggle('on', open === n + 1));
      if (t > blink) { shut.classList.add('on'); if (t > blink + .15) { shut.classList.remove('on'); blink = t + 2.2 + (Math.sin(t * 7.3) + 1) * 1.6; } }
      man.style.transform = `translateY(${(Math.sin(t * 1.5) * .22 + (talking ? Math.sin(t * 2.6) * .16 : 0)).toFixed(3)}%) rotate(${(Math.sin(t * .55) * .22).toFixed(3)}deg)`; };
    draw(); timer = setInterval(draw, 100);
  }).catch(() => { if (!dead) host.dataset.status = 'unavailable'; });
}
