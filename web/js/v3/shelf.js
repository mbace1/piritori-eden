// The campaign you are not playing (v4.115). BEGIN and Start over used to throw
// away the one you had, ten days of it, without a word. Now it goes on a shelf,
// and the title screen brings it back. One place on the shelf is yours; the
// other is where a playtest link puts the campaign it interrupts, until you
// take it back. Nothing is ever dropped unless `wouldLose` has named it first.
import { SAVE_KEY } from './state.js?v=21';

export const KEPT_KEY = `${SAVE_KEY}:kept`, ASIDE_KEY = `${SAVE_KEY}:set-aside`, PLAY_KEY = `${SAVE_KEY}:play-card`;
const read = (storage, key) => { try { const raw = storage.getItem(key), save = JSON.parse(raw ?? 'null'); return save && typeof save === 'object' ? { raw, save } : null; } catch { return null; } };
const put = (storage, key, held) => (held ? storage.setItem(key, held.raw) : storage.removeItem(key));

/** Somebody has done something in it. A campaign nobody played is not kept. */
export const started = save => Boolean(save && (save.scheduleIndex > 0 || (save.logs?.length ?? 0) > 1));
/** An unfinished campaign is worth more than a finished one, then the later day. */
const worth = ({ save }) => (save.endingId ? 0 : 1000) + (save.scheduleIndex ?? 0);
export function dayOf(save, schedule) {
  if (save.endingId) return 'Finished'; const slot = schedule[save.scheduleIndex] ?? schedule.at(-1);
  return `Day ${slot.day} · ${slot.block[0].toUpperCase()}${slot.block.slice(1)}`;
}
/** What leaves the table when a new campaign begins: yours, or, in a playtest, the one it set aside. */
const leaving = storage => { const held = read(storage, storage.getItem(PLAY_KEY) ? ASIDE_KEY : SAVE_KEY); return held && started(held.save) ? held : null; };
const sorted = storage => [leaving(storage), read(storage, KEPT_KEY)].filter(Boolean).sort((a, b) => worth(b) - worth(a));

/** Beginning again now: { keeps, loses }, saves or null. Look before `makeRoom`. */
export function wouldLose(storage) { const [keeps, loses] = sorted(storage); return { keeps: keeps?.save ?? null, loses: loses?.save ?? null }; }
/** A new campaign is about to be saved. */
export function makeRoom(storage) { const [keeps] = sorted(storage); put(storage, KEPT_KEY, keeps); storage.removeItem(ASIDE_KEY); storage.removeItem(PLAY_KEY); }
/** A playtest is about to be saved. True if a campaign of yours was set aside for it. */
export function setAside(storage) {
  const yours = storage.getItem(PLAY_KEY) ? null : read(storage, SAVE_KEY); if (yours) put(storage, ASIDE_KEY, yours);
  storage.setItem(PLAY_KEY, '1'); return Boolean(yours);
}
/** The one the title screen can bring back, or null. */
export const onShelf = storage => (read(storage, ASIDE_KEY) ?? read(storage, KEPT_KEY))?.save ?? null;
/** Bring it back. A playtest's own campaign goes; one of yours changes places with it. */
export function bringBack(storage) {
  const aside = read(storage, ASIDE_KEY), kept = read(storage, KEPT_KEY), now = leaving(storage);
  if (aside) put(storage, SAVE_KEY, aside); else if (kept) { put(storage, KEPT_KEY, now); put(storage, SAVE_KEY, kept); }
  storage.removeItem(ASIDE_KEY); storage.removeItem(PLAY_KEY);
}
