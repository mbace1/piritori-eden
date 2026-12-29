// Safari does not count a controller's button as somebody asking for sound (WebKit bug 217675), and a fight is a page
// of its own, so on an iPad with a DualSense the game is silent until a finger has touched the glass. Say so, once a
// page, in one line, and only while it is true.
let note = null, since = 0, asked = false;
export function soundNote(waiting, now = performance.now()) {
  const held = document.documentElement.dataset.pad !== undefined;
  if (!waiting || !held) { since = 0; if (note) { note.remove(); note = null; asked = true; } return; }
  if (asked || note) return; since ||= now; if (now - since < 1200) return;
  note = document.createElement('p'); note.className = 'sound-note'; note.setAttribute('role', 'status'); note.textContent = 'Touch the screen once for sound.'; document.body.append(note);
  const mine = note; setTimeout(() => { if (note === mine) { note = null; asked = true; } mine.remove(); }, 9000);
}
