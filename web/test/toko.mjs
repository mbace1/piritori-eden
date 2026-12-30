// Toko Slomo's counter (v4.61): a bowl buys a buyer you did not know (v4.107).
//
//   node web/test/toko.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createState, restoreState, offerPrice } from '../js/v3/state.js?v=30';
import { priceAt, sellPack, contactAt } from '../js/v3/trade.js?v=12';
import { known as knownPrice, INFO } from '../js/v3/board.js?v=16';
import { markSeen } from '../js/v3/board.js?v=16';
import { buyBowl, bowlBlocker, tokoTip, BOWL_EUR, TOKO_ANCHOR, tokoWeapons, buyFromToko, tokoSaid } from '../js/v3/toko.js?v=27';

const content = JSON.parse(await readFile(new URL('../../content/era1-slice-v1.json', import.meta.url)));
const map = JSON.parse(await readFile(new URL('../../map/kallio-era1-2003-v1.json', import.meta.url)));
const data = { content, equipment: new Map(content.equipment.map(e => [e.id, e])), anchors: new Map(map.anchors.map(a => [a.id, a])), sites: new Map(map.sites.map(s => [s.id, s])) };
let n = 0; const ok = (c, m) => { assert(c, m); n += 1; };

ok(data.sites.get('toko_slomo_noodles').anchorId === TOKO_ANCHOR && TOKO_ANCHOR === 'vaasankatu', 'Tokon Ramen is on Vaasankatu (answer 16, DESIGN_LOCKS §9.2)');
ok(data.sites.get('toko_slomo_noodles').label === 'Tokon Ramen', 'named Tokon Ramen');
ok(content.schedule.find(s => s.encounter_id === 'enc-toko-quiet-voice').anchor_id === 'vaasankatu', "Toko's night is on Vaasankatu");

const s = createState(content);
ok(bowlBlocker(s) === 'not-here', 'no bowl from Piritori');
s.selectedAnchor = TOKO_ANCHOR; markSeen(s, TOKO_ANCHOR);
ok(bowlBlocker(s) === '', 'open on day one at Vaasankatu');
const known = JSON.stringify(s.revealedOffers);
const tip = tokoTip(s, data);
const sells = content.market_offers.filter(o => o.side === 'sell');
ok(tip && sells.includes(tip) && !s.revealedOffers.includes(tip.id), 'he talks about a real buyer you do not know');
ok(sells.every(o => offerPrice(o) <= offerPrice(tip)), 'and it is the one who pays best');
ok(JSON.stringify(s.revealedOffers) === known, 'asking what he would say changes nothing');
const cash = s.cash;
const r = buyBowl(s, data);
ok(r.ok && r.anchorId === tip.anchor_id, 'a bowl buys that tip');
ok(s.cash === cash - BOWL_EUR, `a bowl costs €${BOWL_EUR}`);
ok(s.revealedOffers.includes(tip.id), 'the buyer is yours from then on');
ok(s.seen?.[tip.anchor_id] === undefined, 'hearing is not seeing: the place is not marked visited');
ok(buyBowl(s, data).reason === 'already-this-block', 'one bowl a block');
// The point of v4.107: go where he said, with a pack, and be paid what he said.
{
  const seller = restoreState(JSON.parse(JSON.stringify(s)), content);
  seller.selectedAnchor = tip.anchor_id; seller.stock.piri = 1; const had = seller.cash;
  const said = priceAt(seller, data, tip.anchor_id, 'piri').pays; // the sum in his line (app.js, renderToko)
  const sold = sellPack(seller, data, 'piri');
  ok(sold.ok && seller.cash - had === said, `a pack sells there, for what he said (€${said})`);
  ok(contactAt(seller, data, tip.anchor_id) && knownPrice(seller, data, tip.anchor_id, 'koka').level === INFO.QUOTE, 'and from then on they ring you with the price');
}
const saved = restoreState(JSON.parse(JSON.stringify(s)), content);
ok(saved.revealedOffers.includes(tip.id), 'what he said survives a reload');
// Every bowl names another buyer, until you know them all; then he says so.
const named = new Set([tip.anchor_id]);
for (;;) {
  saved.scheduleIndex += 1; saved.cash = 100;
  const next = buyBowl(saved, data);
  ok(next.ok, 'the next block, another bowl');
  if (!next.anchorId) break;
  ok(!named.has(next.anchorId), `he talks about somewhere else (${next.anchorId})`); named.add(next.anchorId);
}
ok(named.size === sells.length && tokoTip(saved, data) === null, `all ${sells.length} buyers, and then nothing new`);
// A save from before v4.107 paid for a price nobody gave: it gets the buyer,
// where there is one, and nothing is lost where there is none.
{
  const old = restoreState({ ...JSON.parse(JSON.stringify(createState(content))), heard: { hakaniemi: 0, suvilahti: 1 } }, content);
  ok(old.revealedOffers.includes('offer-hakaniemi-sell') && old.revealedOffers.includes('offer-piritori-buy') && old.revealedOffers.length === 2, 'an old save\'s tip becomes the buyer it named');
}
// Cash
const poor = createState(content); poor.selectedAnchor = TOKO_ANCHOR; poor.cash = 5;
ok(bowlBlocker(poor) === 'cash' && buyBowl(poor, data).ok === false && poor.cash === 5, 'no money, no bowl, nothing spent');
// Early weapons (owner: "Slo-mo can sell early weapons as well").
const w = tokoWeapons(data);
ok(w.length >= 3 && w.every(id => data.equipment.get(id).kind === 'weapon'), `Toko sells early weapons (${w.join(', ')})`);
ok(!w.some(id => /firearm/.test(data.equipment.get(id).hold)), 'never a gun: the first handgun is the street seller\'s');
const buyer = createState(content);
ok(buyFromToko(buyer, data, w[0]).reason === 'not-here', 'not from Piritori');
buyer.selectedAnchor = TOKO_ANCHOR; const c0 = buyer.cash; const e0 = buyer.equipment.length;
const got = buyFromToko(buyer, data, w[0]);
ok(got.ok && buyer.cash === c0 - got.paid && buyer.equipment.length === e0 + 1, 'at Vaasankatu, a weapon costs its price and is carried');
ok(buyFromToko(buyer, data, 'first-handgun').reason === 'not-sold-here', 'he will not sell the handgun');
buyer.cash = 1; ok(buyFromToko(buyer, data, w[0]).reason === 'cash', 'no money, no weapon');
// What Toko said belongs to the block it was said in (v4.102). It lived in a
// page variable: after one empty bowl he said "Nothing new tonight" on every
// later visit, in any block, until the next bowl; and a reload forgot it.
{
  const t = createState(content); t.selectedAnchor = TOKO_ANCHOR; t.cash = 100;
  ok(tokoSaid(t).bowl === false, 'no bowl yet: he says nothing');
  const got = buyBowl(t, data);
  ok(tokoSaid(t).bowl === true && tokoSaid(t).anchorId === got.anchorId, 'the bowl\'s line, this block');
  const kept = restoreState(JSON.parse(JSON.stringify(t)), content);
  ok(tokoSaid(kept).anchorId === got.anchorId, 'and after a reload');
  t.scheduleIndex += 1;
  ok(tokoSaid(t).bowl === false && tokoSaid(t).anchorId === null, 'the next block he has said nothing yet');
  const e = createState(content); e.selectedAnchor = TOKO_ANCHOR; e.cash = 100;
  e.revealedOffers = content.market_offers.map(o => o.id);
  e.scheduleIndex = 99; buyBowl(e, data);
  ok(tokoSaid(e).bowl && tokoSaid(e).anchorId === null, 'an empty bowl: nothing new, this block');
  e.scheduleIndex = 100;
  ok(!tokoSaid(e).bowl, 'and not the block after');
}
console.log(`toko: ${n} checks passed`);
