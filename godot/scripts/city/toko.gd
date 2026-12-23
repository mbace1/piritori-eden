class_name PiritoriToko
extends RefCounted
## Toko Slomo's counter — Tokon Ramen, Vaasankatu (web Act I v4.60/v4.61,
## `web/js/v3/toko.js`, the reference).
##
## GDD §14.3: Toko "offers insider fragments, introductions and uncertain
## sabotage wagers". GDD §7.4: "Toko Slomo unlocks price ranges and information
## purchases." Owner, 2026-09-27: Tokon Ramen is on Vaasankatu (answer 16) and
## Toko can be the first shop, so the counter is open from day one.
##
## A BOWL is the purchase: €6, one a block, and it buys a BUYER you do not know
## yet, the best payer first, and what they pay (web v4.107). He used to read
## the price model, which nobody trades at, so he could name a place with no
## buyer. Saved as the offer, revealed, and `tokoBowlAt`; it never marks the
## place seen.
##
## EARLY WEAPONS (owner: "Slo-mo can sell early weapons as well"): purchasable
## weapon gear that is not a firearm, at the street price. The first handgun,
## the fence and the rest of the gear stay with the Piritori street seller.

const BOWL_EUR := 6
const ANCHOR := "vaasankatu"


## Why a bowl cannot be bought right now, or "".
static func bowl_blocker() -> String:
	if GameState.current_anchor_id != ANCHOR:
		return "not-here"
	if GameState.toko_bowl_at == GameState.block_index:
		return "already-this-block"
	if GameState.cash_eur < BOWL_EUR:
		return "cash"
	return ""


## The buyer he would talk about: of those you do not know, the best payer.
## One of the slice's `market_offers`, or {} when you know them all.
static func tip() -> Dictionary:
	var known := GameState.visible_offers().map(func(o): return String(o["id"]))
	var unknown: Array = []
	for o in ContentRegistry.all_offers():
		if String(o.get("side", "")) == "sell" and not known.has(String(o["id"])):
			unknown.append(o)
	if unknown.is_empty():
		return {}
	unknown.sort_custom(func(a, b):
		var pa := GameState.offer_price(a)
		var pb := GameState.offer_price(b)
		if pa != pb:
			return pa > pb
		return String(a["id"]) < String(b["id"]))
	return unknown[0]


## Buy a bowl and hear of one buyer. {ok, anchor_id, reason}
static func buy_bowl() -> Dictionary:
	var reason := bowl_blocker()
	if reason != "":
		return {"ok": false, "reason": reason, "anchor_id": ""}
	var t := tip()
	GameState.cash_eur -= BOWL_EUR
	GameState.toko_bowl_at = GameState.block_index
	var told := ""
	if not t.is_empty():
		told = String(t["anchor_id"])
		GameState.revealed[String(t["id"])] = true
	GameState.decision_recorded.emit("toko-bowl", ANCHOR, told)
	GameState.state_changed.emit()
	return {"ok": true, "anchor_id": told, "reason": ""}


## The early weapons under his counter, in content order.
static func weapons() -> PackedStringArray:
	var out := PackedStringArray()
	for e in ContentRegistry.slice.get("equipment", []):
		var id := String(e.get("id", ""))
		if String(e.get("kind", "")) != "weapon" or String(e.get("hold", "")).contains("firearm"):
			continue
		if not GameState.is_purchasable(id) or GameState.buy_of(id) <= 0:
			continue
		out.append(id)
	return out


## Buy one early weapon from Toko. {ok, paid, reason}
static func buy_weapon(equipment_id: String) -> Dictionary:
	if GameState.current_anchor_id != ANCHOR:
		return {"ok": false, "paid": 0, "reason": "not-here"}
	if not weapons().has(equipment_id):
		return {"ok": false, "paid": 0, "reason": "not-sold-here"}
	var price := GameState.buy_of(equipment_id)
	if GameState.cash_eur < price:
		return {"ok": false, "paid": 0, "reason": "cash"}
	GameState.cash_eur -= price
	GameState.add_equipment(equipment_id, GameState.Condition.NEW)
	GameState.decision_recorded.emit("toko-weapon", ANCHOR, equipment_id)
	GameState.state_changed.emit()
	return {"ok": true, "paid": price, "reason": ""}
