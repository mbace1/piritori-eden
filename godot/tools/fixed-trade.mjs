/**
 * fixed-trade.mjs: the trade the web had until v4.117, one fixed sum at each
 * place, kept here because the Godot build still trades that way. When Godot has
 * the market's own prices (PORTING.md; VERSIONS v4.117 "Port") this file goes.
 */
import { offerPrice, tradeBlocker, chargeTrade } from '../../web/js/v3/state.js?v=19';

export function transactOffer(state, offer) {
  const price = offerPrice(offer), buy = offer.side === 'buy', held = state.stock.piri ?? 0;
  if (buy ? state.cash < price || held >= state.capacity : held < 1) return { ok: false };
  if (tradeBlocker(state, offer.anchor_id)) return { ok: false };
  chargeTrade(state, offer.anchor_id);
  state.cash += buy ? -price : price;
  state.stock.piri = held + (buy ? 1 : -1);
  if (!buy) state.chapterEarned += price;
  return { ok: true };
}
