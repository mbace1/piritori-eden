// The cut from a talk to its fight and back (Act I v4.132). They are two pages, and a page that loads is a hole in a
// scene. So the page that leaves keeps its last picture, the one that comes shows it at once, and it dissolves into
// the first picture of its own. A plain script, not a module: it has to be there before anything is painted.
(() => {
  const KEY = 'piritori-cut', FRESH = 20000; let layer = null;
  const read = () => { try { const c = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); return c && Date.now() - c.at < FRESH && /^data:image\//.test(c.img) ? c : null; } catch { return null; } };
  const end = () => { if (!layer) return; const was = layer; layer = null; was.classList.add('gone'); setTimeout(() => was.remove(), 700); };
  window.piritoriCut = {
    /** Keep this picture (a data URL) for the page that comes next. */
    keep(img) { try { sessionStorage.setItem(KEY, JSON.stringify({ img, at: Date.now() })); } catch { /* then it is a plain cut */ } },
    /** The new page has something to show. */
    end, get on() { return !!layer; },
  };
  const c = read(); if (!c) return;
  layer = document.createElement('div'); layer.className = 'cut'; layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<i class="cut-picture"></i><i class="cut-wait"></i>'; layer.firstChild.style.backgroundImage = `url("${c.img}")`;
  document.body.append(layer); setTimeout(end, FRESH);
})();
