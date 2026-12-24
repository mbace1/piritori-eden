// The still sets: one painting per place, where people can stand in it, and how
// tall a person is there. Everything is in the painting's own pixels.
//   w, h   the painting        x      the middle of what a phone shows
//   cut    how much of the painting's height is picture (some end in a dark strip)
//   tall   a standing person   spots  feet, best place first
export const SETS = {
  'scene-piritori-square-v01': { w: 1600, h: 900, cut: 1, x: 640, tall: 104, spots: [[640, 560], [820, 400], [535, 415], [760, 640]] },
  'scene-bank-counter-v01': { w: 1536, h: 864, cut: 1, x: 770, tall: 430, spots: [[640, 850], [960, 700]], at: { 'teller-anne': [940, 372] } },
  'scene-scene-club-v01': { w: 1600, h: 900, cut: 1, x: 760, tall: 400, spots: [[560, 780], [900, 800]], at: { jaska: [770, 392] } },
  'scene-toko-noodles-empty-v01': { w: 1536, h: 864, cut: .66, x: 720, tall: 500, spots: [[420, 830]] },
  'scene-harju-pitch-v01': { w: 1536, h: 864, cut: 1, x: 760, tall: 104, spots: [[720, 560], [930, 430], [560, 470]] },
  'scene-karhupuisto-v01': { w: 1600, h: 900, cut: 1, x: 820, tall: 120, spots: [[760, 560], [1010, 640], [600, 480]] },
  'scene-kallio-service-yard-v01': { w: 1600, h: 900, cut: .78, x: 780, tall: 170, spots: [[640, 520], [860, 500], [740, 600]] },
  'scene-hakaniemi-square-v01': { w: 1600, h: 900, cut: .78, x: 800, tall: 104, spots: [[760, 420], [930, 330], [600, 380]] },
  'scene-courtyard-prototype-v05': { w: 1600, h: 900, cut: 1, x: 800, tall: 120, spots: [[800, 560]] },
  'scene-sornainen-quay-v01': { w: 1600, h: 900, cut: 1, x: 800, tall: 120, spots: [[800, 560]] },
};
// Where a place has two paintings, the one people meet in. Siltasaari and
// Mäkelänsilta have no outdoor painting yet (art order, places A1 and A2).
const PLATE = { siltasaari: 'scene-bank-counter-v01', makelansilta: 'scene-scene-club-v01', vaasankatu: 'scene-toko-noodles-empty-v01', karhupuisto: 'scene-karhupuisto-v01' };
export const plateFor = (places, anchorId) => PLATE[anchorId] ?? places.find(p => p.anchor === anchorId && p.plate)?.plate;

/** Who stands where: named spots first, then the free ones in order. */
export function seat(set, people) {
  const free = [...set.spots];
  return people.map(p => ({ person: p, at: set.at?.[p.id] ?? free.shift() ?? set.spots.at(-1), behind: Boolean(set.at?.[p.id]) }));
}

// People with no approved picture yet are neutral dark figures, lit from the
// street (owner, 8 November: "neutral labelled placeholders"). Two outlines.
const OUTLINE = {
  hood: 'M70,78C58,40 72,10 100,10C128,10 142,40 130,78C150,86 166,96 170,122L178,214C180,236 172,254 160,262L158,300L150,420L152,524C160,530 168,536 168,544L120,544L112,430L101,330L90,430L82,544L32,544C32,536 40,530 48,524L50,420L42,300L40,262C28,254 20,236 22,214L30,122C34,96 50,86 70,78Z',
  coat: 'M74,86C60,72 62,20 100,14C138,20 140,72 126,86C146,91 158,101 162,122L172,214C173,232 168,246 160,252L170,392L132,398L130,520C138,528 144,534 144,544L104,544L101,400L98,400L96,544L56,544C56,534 62,528 70,520L68,398L30,392L40,252C32,246 27,232 28,214L38,122C42,101 54,91 74,86Z',
};
export function standIn(kind) {
  const K = 3, canvas = document.createElement('canvas'), c = canvas.getContext('2d'), path = new Path2D(OUTLINE[kind]);
  canvas.width = 200 * K; canvas.height = 550 * K; c.scale(K, K); c.fillStyle = '#ffb468'; c.fill(path);
  const body = c.createLinearGradient(0, 0, 0, 550); body.addColorStop(0, '#31424e'); body.addColorStop(.5, '#1b2832'); body.addColorStop(1, '#0c1319');
  c.globalCompositeOperation = 'source-atop'; c.translate(-2.4, 1.6); c.fillStyle = body; c.fill(path);
  return canvas.toDataURL();
}
