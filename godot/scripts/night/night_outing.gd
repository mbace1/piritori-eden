class_name NightOuting
extends RefCounted
## Between the campaign and a Night Shift fight, both ways (web
## `web/js/v3/outing.js`, `web/crew-run/campaign-adapter.js`, and `settle` in
## `web/crew-run/run.js`).
##
## Going in: who fights, where, against whom and how hot it already is are the
## campaign's, written down before the fight and never chosen inside it.
## Coming back: `changes()` says what became of each of yours, `settle()` does
## it, once, and the caller pays the stakes of whatever the fight was about.

const PLACES := ["courtyard", "yard", "park", "street", "quay"]
const KITS := ["boots", "medical", "light"]
const COATS := [0x4d8f85, 0x778ba9, 0xa99164, 0x877697, 0x76966d, 0xb69272, 0x8f7468, 0x66838b]
const RUNNERS := ["runner", "courier", "spotter", "shooter"]


## Everybody fights with the thing itself. A phone is not a weapon.
static func weapon_for(equipment: String) -> String:
	return equipment if NightRules.WEAPONS.has(equipment) else "hands"


## One of yours as the fight sees them. Only a weapon or kit the record itself
## carries comes along: an aptitude never turns into free equipment.
static func person(id: String) -> Dictionary:
	var rec := ContentRegistry.crew_member(id)
	if rec.is_empty():
		return {}
	var carried: Array = rec.get("initial_equipment", [])
	var equipment := "hands"
	var kit := "light"
	for item in carried:
		if NightRules.WEAPONS.has(String(item)):
			equipment = String(item)
			break
	for item in carried:
		if String(item) in KITS:
			kit = String(item)
			break
	var role := String(rec.get("role", ""))
	if not role in ["runner", "muscle"]:
		role = "muscle"
		for a in GameState.aptitudes_of(id):
			if a in RUNNERS:
				role = "runner"
	return {"id": id, "name": _name_of(id, rec), "role": role, "equipment": equipment, "kit": kit,
		"color": COATS[NightFight.seed_of(id) % COATS.size()], "perks": GameState.perks_of(id).duplicate(),
		"skills": Array(GameState.skills_of(id)),
		"appearanceSeed": NightFight.seed_of("c17:" + id)}


static func _name_of(id: String, rec: Dictionary) -> String:
	for k in ["name", "display_name"]:
		if rec.get(k) != null and String(rec[k]) != "":
			return String(rec[k])
	return CrewGenerator.name_for_id(id)


## How hot a place already is, as the web counts it: 0 to 3.
static func heat_at(anchor: String) -> int:
	return clampi(GameState.PRESSURE_LADDER.find(String(GameState.local_pressure.get(anchor, "low"))), 0, 3)


## The fight a door, the road or a mission becomes. `staged` is its battle
## moved to its place (`PiritoriPlaces.stage_fight`). `nonce` keeps two fights
## in the same block apart, because the dice come from the id.
static func config(kind: String, key: String, staged: Dictionary, fighter_ids: Array,
		goal: String = "fight", nonce: String = "0") -> Dictionary:
	var place: Dictionary = staged.get("place", {})
	var anchor := String(place.get("anchor", staged.get("location_anchor_id", "")))
	var kit := String(place.get("kit", ""))
	var id := "outing-%s-%d-%s" % [nonce, GameState.block_index, key]
	var rivals: Array = []
	for o in staged.get("opponents", []):
		rivals.append({"id": o["id"], "name": o["name"], "role": o.get("role", ""), "cell": o.get("cell"),
			"equipment": weapon_for(String(o.get("equipment", ""))), "carries": String(o.get("equipment", "")),
			"tough": bool(o.get("tough", false))})
	var crew: Array = []
	for f in fighter_ids:
		var p := person(String(f))
		if not p.is_empty():
			crew.append(p)
	var out := {"id": id, "know": 1, "crew": crew, "outing": {"id": id, "kind": kind, "key": key, "battle": staged.get("id", ""),
		"anchor": anchor, "goal": "getaway" if goal == "getaway" else "fight", "heat": heat_at(anchor),
		"kit": kit if kit in PLACES else "courtyard", "place": place.get("name", ""),
		"marks": GameState.fought_places.get(kit if kit in PLACES else "courtyard", {"fights": 0, "police": false, "hurt": false}),
		"wayOut": place.get("way_out", ""), "side": place.get("side", ""), "rivals": rivals}}
	# The harbour comes up to the last lane (web v4.149), so here the rules have to
	# know where the fight is. The other grounds follow when their places have a
	# pit, a trough or a moving tram to show.
	if kit == "quay":
		out["ground"] = kit
		out["lay"] = 1
	return out


## The game's own people fight at their own place in a mission battle: nothing
## about the authored battle is moved.
static func stage_mission(battle: Dictionary) -> Dictionary:
	var anchor := String(battle.get("location_anchor_id", ""))
	var place := PiritoriPlaces.place_at(anchor)
	if battle.is_empty() or place.is_empty():
		return {}
	var staged := battle.duplicate(true)
	staged["place"] = {"anchor": anchor, "name": place.get("name", ""), "way_out": place.get("way_out", ""),
		"kit": place.get("kit", ""), "by": "", "side": "them"}
	return staged


# ── coming back ────────────────────────────────────────────────────────────

## What became of each of yours: "home", "hurt", "carried" (went down, brought
## out), "missing" (left behind) or "arrested". The protagonist is never left
## behind and never taken.
static func changes(fight: NightFight) -> Array:
	var out: Array = []
	var hero := String(fight.b["mission"]["protagonist"])
	for u in fight.b["players"]:
		var got_out: bool = u["evacuated"] or u["home"]
		var effect := "home"
		if u["taken"] and u["id"] != hero:
			effect = "arrested"
		elif not got_out and u["id"] != hero:
			effect = "missing"
		elif not got_out or u["was_down"]:
			effect = "carried"
		elif u["hp"] < u["max_hp"]:
			effect = "hurt"
		out.append({"id": u["id"], "name": u["name"], "effect": effect, "hp": maxi(0, u["hp"]), "max_hp": u["max_hp"]})
	return out


## Which outcome of a door, a road event or a mission this result pays.
static func outcome(fight: NightFight) -> String:
	return {"win": "win", "withdraw": "partial"}.get(fight.b["result"], "loss")


## The weapons of whoever went DOWN, and only after a win. Whoever ran took
## theirs with them.
static func spoils(fight: NightFight, outing: Dictionary) -> PackedStringArray:
	var got := PackedStringArray()
	if fight.b["result"] != "win":
		return got
	for r in outing["rivals"]:
		var u := NightRules.find(fight.b["enemies"], r["id"])
		if u.is_empty() or u["alive"] or (u["fled"] and not u.get("left", false)) or r["carries"] == "":
			continue
		var item: Dictionary = GameState._equipment(r["carries"])
		if String(item.get("kind", "")) == "weapon":
			got.append(r["carries"])
	return got


## Everyone deployed comes out one fight older, whatever happened. Called once.
## Returns who reached the end of a career and left.
static func settle(fight: NightFight, outing: Dictionary) -> PackedStringArray:
	var ids := PackedStringArray()
	var hurt := false
	for c in changes(fight):
		ids.append(c["id"])
		hurt = hurt or c["effect"] != "home"
		if c["effect"] == "arrested":
			GameState.arrest(c["id"])
		elif c["effect"] == "missing":
			GameState.lose(c["id"])
	GameState.mark_place(outing["kit"], fight.b["mission"]["end"] == "police", hurt)
	return GameState.age_crew(ids)
