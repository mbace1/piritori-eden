class_name NightFight
extends RefCounted
## One Act I fight in Night Shift: the board, the commands, and everything that
## happens because of them (web `web/crew-run/run.js` `makeOuting` over
## `web/fight-module/tactics.js` `createTacticalSession`, rules c19-outing-v2).
##
## The door gives the fight its job (`goal`):
##   fight    make them back off. Won when none of them is still standing,
##            downed or run off; they break and run once two-thirds of their
##            weight is down, and a tough one weighs two.
##   getaway  get out with it. Won when everyone is out by the south edge.
## Withdraw is there in both, and the job is lost. Pressure starts from how hot
## the place already is and rises with every round, gunshot and body; at six the
## police are announced at one end and walk in after the next enemy turn, and
## the fight stops on a question: back off, or help your friends.
##
## `command()` is the only way the board changes. It answers {ok, events}: the
## events are what a scene has to show, in order, and the board is already in
## its final state when it returns. A refused command changes nothing.
##
## No clock, no scene, no randomness of its own: the dice are seeded from the
## outing's id, so replaying the commands replays the fight. `port/vectors/
## night.json` holds 85 fights the web played, and `tests/test_night.gd` holds
## this file to every command in them.

const POLICE_AT := 6
const HEAT_START := [0, 1, 2, 5]
const ROUT := 2.0 / 3.0
## How much it takes before they accept a way out (`way_out`).
const WAY_OUT := 3
const RIVAL_HARM := 1
const CARRY_REACH := 3
const ACCURACY := {"hands": 80, "baseball-bat": 70, "tire-iron": 75, "pipe": 90, "baton": 85, "chain": 65, "folding-knife": 90}
const POSTURES := ["BACK_OFF", "HELP_FRIENDS"]
const RESCUE_REACH := 1

const CREW_ROW := {"fight": 1, "getaway": 5}
const RIVAL_ROWS := {"fight": {"front": 4, "middle": 5, "back": 6}, "getaway": {"front": 3, "middle": 2, "back": 1}}
const RIVAL_LANE := {"1": 1, "2": 2, "3": 4}
const SPARE := {"fight": ["1,5", "4,5", "3,4"], "getaway": ["1,2", "4,2", "2,3"]}
const CREW_LANES := {2: [2, 3], 3: [1, 2, 3]}

## One action a round each, beside one move.
const ACTIONS := ["attack", "shove", "throw", "hold", "go", "brace", "item", "reload", "help", "extract", "sprint", "aid", "offer"]

var b: Dictionary = {}
## Every command that was accepted, for a save: replayed on the same outing
## they rebuild the same fight.
var history: Array = []


# ── the start ──────────────────────────────────────────────────────────────

## `config` is an outing as the campaign wrote it: {id, crew, outing}. The crew
## are the campaign's people; who fights, where and against whom is not chosen
## here.
func _init(config: Dictionary, protagonist: String = "aatami") -> void:
	var outing: Dictionary = config["outing"]
	var goal := "getaway" if outing.get("goal", "") == "getaway" else "fight"
	var crew: Array = config["crew"]
	var lanes: Array = CREW_LANES.get(crew.size(), CREW_LANES[3])
	# What they have learned counts (web v4.152); an outing written before says nothing of it.
	var know := bool(config.get("know", 0))
	var players: Array = []
	for i in crew.size():
		players.append(_crew_unit(crew[i], i, "%d,%d" % [lanes[i], CREW_ROW[goal]], know))
	# A getaway is out WITH something: the first who is not the protagonist
	# carries it and is slower, so the others have someone to screen.
	if goal == "getaway":
		for p in players:
			if p["id"] != protagonist:
				p["carrying"] = true
				if not (know and "long-legs" in p["skills"]):
					p["reach"] = mini(NightRules.REACH_MOST, p["reach"] + CARRY_REACH - 4)
				break
	var enemies: Array = []
	var taken := {}
	for i in mini(3, outing["rivals"].size()):
		var r: Dictionary = outing["rivals"][i]
		var cell := _rival_cell(goal, r.get("cell"), i, taken)
		taken[cell] = true
		enemies.append(_rival_unit(r, i, cell))
	var place := _text(outing, "place")
	var where := place if place != "" else "The fight"
	var way_out := _text(outing, "wayOut")
	b = {
		"players": players, "enemies": enemies, "cover": NightRules.board_cover(), "accuracy": ACCURACY,
		"status": "active", "result": "", "round": 1, "selected": players[0]["id"],
		"moved": [], "acted": [], "plans": [], "log": [], "rng": seed_of(String(config["id"])),
		"objective": ("%s. Get everyone out %s: the south edge is the way out." % [where, way_out if way_out != "" else "by the south edge"])
			if goal == "getaway" else "%s. Make them back off: put them down or make them run." % where,
		"mission": {"id": config["id"], "goal": goal, "protagonist": protagonist,
			"heat": HEAT_START[clampi(int(outing.get("heat", 0)), 0, 3)], "routed": false, "end": "",
			"place": place, "way_out": way_out, "side": _text(outing, "side"),
			"police": {"at": POLICE_AT, "after_round": -1, "y": -1, "cells": [], "arrived": false,
				"resolved": false, "posture": "", "taken": [], "saved": []}},
	}
	b["know"] = know
	if players.any(func(p): return NightRules.knows(b, p, "bad-feeling")):
		b["mission"]["police"]["at"] += 1
	# What the place does (web v4.149). An outing written before that says nothing of it.
	b["place"] = NightGround.of(config.get("ground"))
	if not b["place"].is_empty():
		b["cover"] = NightGround.cover(config["ground"], b["cover"], bool(config.get("lay", 0)))
	# What stands loose on the full cover (web v4.148). An outing written before
	# that has none, so an old save replays as it was.
	b["loose"] = b["cover"].keys().filter(func(c): return NightRules.is_wall(b, c) and not b["cover"][c].get("bare", false)) if config.get("loose", false) else []
	if b["rng"] == 0:
		b["rng"] = 104729
	b["plans"] = NightRules.plan_round(b)
	_log("Move + Act in either order. Rust follows its announced route until blocked and never changes targets.")


static func _text(d: Dictionary, k: String) -> String:
	return "" if d.get(k) == null else String(d[k])


## FNV-1a, the web's `seedOf`.
static func seed_of(text: String) -> int:
	var h := 2166136261
	for i in text.length():
		h = ((h ^ text.unicode_at(i)) * 16777619) & 0xFFFFFFFF
	return h


## Strength is harm, toughness health, nerve guard to start with, wits aim and
## speed tiles (web v4.152). Before that only the first two did anything.
static func _crew_unit(p: Dictionary, i: int, cell: String, know: bool = false) -> Dictionary:
	var perks: Dictionary = p.get("perks", {})
	var skills: Array = Array(p.get("skills", []))
	var perk := func(id): return clampi(int(perks.get(id, 0)), 0, NightRules.PERK_MOST if know else 99)
	var hp: int = 5 + perk.call("toughness")
	var guard := int(NightRules.weapon(p)["guard"])
	var reach := 4
	var items := ["training-bandage"] if p["kit"] == "light" else []
	if know:
		guard = mini(4, guard + perk.call("nerve") + (2 if "planted" in skills else 0))
		reach = mini(NightRules.REACH_MOST, 4 + perk.call("speed") + (1 if "long-legs" in skills else 0))
		if "pockets" in skills:
			items.append("training-bandage")
	return _unit({"id": p["id"], "name": p["name"], "label": str(i + 1), "side": "player", "role": p["role"],
		"equipment": p["equipment"], "kit": p["kit"], "color": int(p.get("color", 0)),
		"appearance_seed": int(p.get("appearanceSeed", 0)), "hp": hp, "max_hp": hp,
		"guard": guard, "reach": reach, "skills": skills, "wits": perk.call("wits") if know else 0,
		"harm_bonus": perk.call("strength"), "cell": cell, "items": items})


static func _rival_unit(r: Dictionary, i: int, cell: String) -> Dictionary:
	var tough := bool(r.get("tough", false))
	var hp := 5 if tough else 4
	return _unit({"id": r["id"], "name": r["name"], "label": "R%d" % (i + 1), "side": "opponent",
		"role": "muscle" if tough or r.get("role", "") in ["muscle", "enforcer"] else "runner",
		"equipment": r["equipment"], "tough": tough, "appearance_seed": seed_of(String(r["id"])),
		"hp": hp, "max_hp": hp, "guard": 2 if tough else 1, "harm_bonus": RIVAL_HARM, "cell": cell})


static func _unit(fields: Dictionary) -> Dictionary:
	# No colour means "dress them by side", as on the web. 0 would mean black.
	var u := {"kit": "", "color": null, "items": [], "tough": false, "alive": true, "evacuated": false,
		"extracted": false, "home": false, "was_down": false, "taken": false, "fled": false,
		"helped": false, "medical_used": false, "carrying": false, "reach": 4}
	u.merge(fields, true)
	u["max_ammo"] = NightRules.weapon(u)["magazine"]
	u["ammo"] = u["max_ammo"]
	return u


## A rival stands where the fight's own formation puts them, or on a spare cell.
static func _rival_cell(goal: String, formation: Variant, i: int, taken: Dictionary) -> String:
	var parts := String(formation).split("-") if formation != null else PackedStringArray()
	if parts.size() == 2 and RIVAL_ROWS[goal].has(parts[0]) and RIVAL_LANE.has(parts[1]):
		var cell := "%d,%d" % [RIVAL_LANE[parts[1]], RIVAL_ROWS[goal][parts[0]]]
		if not taken.has(cell):
			return cell
	for cell in SPARE[goal]:
		if not taken.has(cell):
			return cell
	return SPARE[goal][i % 3]


# ── reading the board ──────────────────────────────────────────────────────

func active() -> bool:
	return b["status"] == "active"


func selected() -> Dictionary:
	return NightRules.find(b["players"], b["selected"])


## The fight has stopped for an answer to the police.
func police_waiting() -> bool:
	var p: Dictionary = b["mission"]["police"]
	return active() and p["arrived"] and not p["resolved"]


func forecast(u: Dictionary, target: Dictionary, from: String = "") -> Dictionary:
	return NightRules.forecast(b, u, target, from)


## Who each answer to the police costs, so the question can name them before it
## is answered. Whoever goes back for the furthest-off friend is safe; whoever
## goes back for one lying at the police's feet is taken in their place.
func police_outcome(posture: String) -> Dictionary:
	var m: Dictionary = b["mission"]
	var y := maxi(0, m["police"]["y"])
	var fallen: Array = b["players"].filter(func(p):
		return not p["alive"] and not p["evacuated"] and not p["taken"] and p["id"] != m["protagonist"])
	# Spare keys: one of them is not taken.
	if not fallen.is_empty() and b["players"].any(func(p): return p["alive"] and NightRules.knows(b, p, "spare-keys")):
		fallen = fallen.slice(1)
	if posture != "HELP_FRIENDS":
		return {"taken": fallen.map(func(p): return p["id"]), "saved": []}
	var standing: Array = b["players"].filter(func(p): return p["alive"] and not p["evacuated"])
	var near := func(p): return absi(NightRules.xy(p["cell"]).y - y)
	# Nearest first, and equals keep the order they were dealt in:
	# `sort_custom` does not promise that, and the web's sort does.
	var order: Array = []
	for f in fallen:
		var at := order.size()
		while at > 0 and near.call(order[at - 1]) > near.call(f):
			at -= 1
		order.insert(at, f)
	var taken: Array = []
	var saved: Array = []
	for f in order:
		if standing.is_empty():
			taken.append(f["id"])
			continue
		var helper: Dictionary = standing.pop_back()
		saved.append(f["id"])
		if near.call(f) <= RESCUE_REACH:
			taken.append(helper["id"])
	return {"taken": taken, "saved": saved}


# ── the one way anything happens ───────────────────────────────────────────

func command(type: String, value: String = "") -> Dictionary:
	var no := {"ok": false, "events": []}
	if not active() or type in ["auto", "talk"] or (police_waiting() and type != "police"):
		return no
	if type == "select":
		var next := NightRules.find(b["players"], value)
		if next.is_empty() or not next["alive"]:
			return no
		b["selected"] = value
		return {"ok": true, "events": []}
	var u := selected()
	var events: Array = []
	if type == "police":
		if not _answer_police(value, events):
			return no
		return _done(type, value, u, events)
	var is_action := type in ACTIONS
	if is_action and (u.is_empty() or not u["alive"] or b["acted"].has(u["id"])):
		return no
	var ok := false
	match type:
		"help", "extract", "sprint", "aid", "offer":
			ok = _outing_action(u, type, value, events)
		"move":
			ok = _order_move(u, value, events)
		"attack":
			ok = _attack(u, NightRules.find(b["enemies"], value), events)
		"shove":
			ok = _shove(u, NightRules.find(b["enemies"], value), events)
		"throw":
			ok = _throw(u, NightRules.find(b["enemies"], value), events)
		"hold":
			ok = _hold(u, NightRules.find(b["enemies"], value), events)
		"go":
			ok = _tell_to_go(u, NightRules.find(b["enemies"], value), events)
		"brace":
			ok = true
			u["guard"] = mini(4, u["guard"] + 2)
			var by: Array = b["players"].filter(func(v): return v["alive"] and v["id"] != u["id"] and v["guard"] < 4 and NightRules.distance(v["cell"], u["cell"]) == 1) if NightRules.knows(b, u, "wall") else []
			for v in by:
				v["guard"] += 1
			events.append({"type": "brace", "id": u["id"]})
			_log("%s braces: guard %d.%s" % [u["label"], u["guard"], "" if by.is_empty() else " %s: 1 guard more." % ", ".join(by.map(func(v): return v["label"]))])
		"reload":
			ok = u["max_ammo"] > 0 and u["ammo"] < u["max_ammo"]
			if ok:
				u["ammo"] = u["max_ammo"]
				events.append({"type": "reload", "id": u["id"]})
				_log("%s reloads. Movement stays available." % u["label"])
		"item":
			ok = u["items"].has("training-bandage") and u["hp"] < u["max_hp"]
			if ok:
				u["hp"] = mini(u["max_hp"], u["hp"] + 2)
				u["items"].remove_at(0)
				events.append({"type": "item", "id": u["id"]})
				_log("%s bandages +2 HP." % u["label"])
		"end":
			_enemy_turn(events)
			ok = true
		"withdraw":
			b["status"] = "complete"
			b["result"] = "withdraw"
			ok = true
			_log("The crew pulls out. The job is lost.")
	if not ok:
		return no
	# Quick hands keep the action; whoever is out of the way gets the step back.
	if is_action and not (type == "attack" and events.any(func(e): return e.get("id") == u["id"] and e.get("down", false)) and NightRules.knows(b, u, "quick-hands")):
		b["acted"].append(u["id"])
	if type in ["attack", "shove", "throw"] and NightRules.knows(b, u, "out-of-the-way"):
		b["moved"].erase(u["id"])
	return _done(type, value, u, events)


func _done(type: String, value: String, u: Dictionary, events: Array) -> Dictionary:
	_after(type, events)
	_finish()
	NightRules.loosen(b)
	history.append({"type": type, "value": value, "actor": u.get("id", "")})
	return {"ok": true, "events": events}


func _log(line: String) -> void:
	b["log"].push_front(line)


func _order_move(u: Dictionary, to: String, events: Array) -> bool:
	if u.is_empty() or not u["alive"] or b["moved"].has(u["id"]):
		return false
	var reach := NightRules.routes(b, u)
	if not reach.has(to) or not _move(u, reach[to], events):
		return false
	b["moved"].append(u["id"])
	_log("%s moved to %s. %s" % [u["label"], NightRules.coordinate(to),
		"Action used." if b["acted"].has(u["id"]) else "Action ready."])
	return true


func _move(u: Dictionary, path: Array, events: Array) -> bool:
	if path.is_empty() or not NightRules.legal_path(b, u, path):
		return false
	u["cell"] = path[-1]
	events.append({"type": "move", "id": u["id"], "to": u["cell"], "path": path.duplicate()})
	return true


func _attack(u: Dictionary, target: Dictionary, events: Array) -> bool:
	var f := NightRules.forecast(b, u, target)
	if not f["valid"]:
		return false
	b["rng"] = (b["rng"] * 1664525 + 1013904223) & 0xFFFFFFFF
	var roll: float = b["rng"] / 4294967296.0 * 100.0
	var hit: bool = roll < f["chance"]
	var impact := "miss"
	if hit:
		impact = "body" if f["hp"] > 0 else "guard"
	elif f["cover"] == "partial" and roll < f["base"]:
		impact = "cover"
	if NightRules.weapon(u)["magazine"] > 0:
		u["ammo"] -= 1
	if hit:
		target["hp"] -= f["hp"]
		target["guard"] -= f["guard"]
		target["alive"] = target["hp"] > 0
		if f["shrugs"]:
			target["shrugged"] = true
	elif u["guard"] > 0 and NightRules.knows(b, target, "patterns"):
		u["guard"] = 0
	var quiet: bool = NightRules.weapon(u)["magazine"] > 0 and not u.get("shot", false) and NightRules.knows(b, u, "hold-fire")
	if quiet:
		u["shot"] = true
	events.append({"type": "attack", "id": u["id"], "target": target["id"], "hit": hit, "impact": impact, "quiet": quiet,
		"forecast": f, "down": not target["alive"]})
	_log("%s → %s: %s (%d%%)." % [u["label"], target["label"],
		"%d HP, %d guard" % [f["hp"], f["guard"]] if hit
			else ("wall stopped the shot" if impact == "cover" else "miss"), f["chance"]])
	_finish()
	return true


func _shove(u: Dictionary, target: Dictionary, events: Array) -> bool:
	var v := NightRules.shove_view(b, u, target)
	if not v["valid"]:
		return false
	var other := NightRules.find(NightRules.units(b), v["other"])
	target["cell"] = v["to"]
	target.erase("held")
	for hurt in [[target, v["hp"]], [other, 1]]:
		if hurt[1] > 0 and not hurt[0].is_empty():
			hurt[0]["hp"] -= hurt[1]
			hurt[0]["alive"] = hurt[0]["hp"] > 0
	if v["hits"] == "water":
		target["wet"] = true
	if v["lost"] and target["alive"]:
		target["lost"] = v["hits"]
	events.append({"type": "shove", "id": u["id"], "target": target["id"], "view": v,
		"down": not target["alive"], "other_down": not other.is_empty() and not other["alive"]})
	var fell := "" if v["into"] == "" else (" into the water" if v["hits"] == "water" else
		" into the %s: %d HP" % ["cellar steps" if v["hits"] == "steps" else v["hits"], v["hp"]])
	_log("%s shoves %s%s%s." % [u["label"], target["label"], fell if fell != "" else
		" against something hard: 1 HP" if v["hits"] == "wall" else
		(" into %s: 1 HP each" % other["label"] if v["hits"] == "person"
			else " back to %s" % NightRules.coordinate(v["to"])),
		", and it hurts" if v["into"] == "" and NightRules.knows(b, u, "shoulder") else ""])
	_finish()
	return true


func _hold(u: Dictionary, target: Dictionary, events: Array) -> bool:
	if not NightRules.hold_view(b, u, target)["valid"]:
		return false
	target["held"] = u["id"]
	if NightRules.knows(b, u, "hold-them-there"):
		target["guard"] = 0
	if not b["moved"].has(u["id"]):
		b["moved"].append(u["id"])
	events.append({"type": "grab", "id": u["id"], "target": target["id"]})
	_log("%s holds %s: he cannot step, and his guard is no use." % [u["label"], target["label"]])
	return true


func _tell_to_go(u: Dictionary, target: Dictionary, events: Array) -> bool:
	if not NightRules.go_view(b, u, target)["valid"]:
		return false
	target.merge({"alive": false, "fled": true, "evacuated": true, "sent": true, "left": NightRules.knows(b, u, "split-the-difference")}, true)
	events.append({"type": "go", "id": u["id"], "target": target["id"]})
	_log("%s tells %s to go, and he goes." % [u["label"], target["label"]])
	_finish()
	return true


func _throw(u: Dictionary, target: Dictionary, events: Array) -> bool:
	var v := NightRules.throw_view(b, u, target)
	if not v["valid"]:
		return false
	b["loose"].erase(v["thing"])
	target["guard"] -= v["guard"]
	target["hp"] -= v["hp"]
	target["alive"] = target["hp"] > 0
	if target["alive"]:
		target["halted"] = true
	events.append({"type": "throw", "id": u["id"], "target": target["id"], "view": v, "down": not target["alive"],
		"quiet": NightRules.knows(b, u, "everyone-knows")})
	var took: Array = (["%d HP" % v["hp"]] if v["hp"] > 0 else []) + (["%d guard" % v["guard"]] if v["guard"] > 0 else [])
	_log("%s throws something at %s: %s%s." % [u["label"], target["label"], ", ".join(took),
		", and it stops him where he is" if target["alive"] else ""])
	_finish()
	return true


## The rivals carry out what they announced, in order, and announce again.
func _enemy_turn(events: Array) -> void:
	if NightGround.tram_now(b):
		var t := NightGround.sweep(b)
		events.append({"type": "tram", "waits": t["waits"], "jumps": t["jumps"]})
		var called := func(id): return NightRules.find(NightRules.units(b), id)["label"]
		if t["waits"] != "":
			_log("The tram rings and waits: %s is on the rails." % called.call(t["waits"]))
		else:
			var who: Array = t["jumps"].map(func(j): return called.call(j["id"]))
			_log("The tram goes through.%s" % ("" if who.is_empty() else " %s jump%s clear." % [", ".join(who), "s" if who.size() == 1 else ""]))
		NightRules.loosen(b)
	for plan in b["plans"]:
		if not active():
			break
		var u := NightRules.find(b["enemies"], plan["id"])
		var v := NightRules.plan_view(b, plan)
		if not v["valid"]:
			if not u.is_empty() and u["alive"]:
				_log("%s: %s; plan cancelled." % [u["label"], v["reason"]])
				events.append({"type": "hold", "id": u["id"], "reason": v["reason"]})
			continue
		_move(u, v["path"], events)
		NightRules.loosen(b)
		if v["type"] == "attack":
			_attack(u, NightRules.find(b["players"], plan["target"]), events)
		if plan["type"] == "reload":
			u["ammo"] = u["max_ammo"]
			events.append({"type": "reload", "id": u["id"]})
			_log("%s reloads." % u["label"])
		if plan["type"] == "hold":
			events.append({"type": "hold", "id": u["id"], "reason": "Holds position"})
			_log("%s holds position." % u["label"])
	var late: Array = b["players"].filter(func(p): return p["alive"] and p.has("lost")).map(func(p): return p["id"])
	for u in NightRules.units(b):
		u.erase("halted")
		u.erase("lost")
		u.erase("held")
	if active():
		b["round"] += 1
		b["acted"] = late.duplicate()
		b["moved"] = late.duplicate()
		b["plans"] = NightRules.plan_round(b)
		_log("Round %d: new enemy plans revealed." % b["round"])


## Would they walk if somebody offered it now? Nothing is rolled, so the button
## can say it before it is pressed. Each of theirs on the ground is one, a tough
## one two; being fewer than you is one, and so is hearing the police come; each
## of yours on the ground takes one away. (web/crew-run/run.js `wayOut`)
func way_out() -> Dictionary:
	var pol: Dictionary = b["mission"]["police"]
	var theirs: Array = b["enemies"].filter(func(e): return not e["fled"])
	var up: int = theirs.filter(func(e): return e["alive"]).size()
	var mine: Array = b["players"].filter(func(p): return not p["evacuated"] and not p["taken"])
	var standing: int = mine.filter(func(p): return p["alive"]).size()
	var why := {"down": 0, "fewer": 1 if up < standing else 0,
		"police": 1 if pol["after_round"] >= 0 and not pol["arrived"] else 0, "ours": mine.size() - standing}
	for e in theirs:
		if not e["alive"]:
			why["down"] += _weight(e)
	var score: int = why["down"] + why["fewer"] + why["police"] - why["ours"]
	return {"takes": active() and up > 0 and standing > 0 and not pol["arrived"] and score >= WAY_OUT,
		"score": score, "need": WAY_OUT, "why": why}


# ── the outing's own rules ─────────────────────────────────────────────────

func _evacuate(p: Dictionary, events: Array) -> void:
	p["was_down"] = not p["alive"]
	p["evacuated"] = true
	p["alive"] = false
	events.append({"type": "extract", "id": p["id"]})


func _outing_action(u: Dictionary, type: String, value: String, events: Array) -> bool:
	if type == "offer":
		if not way_out()["takes"]:
			return false
		# They walk, and take their own and what those carried with them: nobody
		# of theirs is left lying, so there is nothing to loot. The job is done.
		events.append({"type": "offer", "id": u["id"]})
		var standing: Array = b["enemies"].filter(func(e): return e["alive"])
		var fallen: Array = b["enemies"].filter(func(e): return not e["alive"] and not e["fled"])
		for e in standing + fallen:
			e["alive"] = false
			e["fled"] = true
			e["evacuated"] = true
			events.append({"type": "extract", "id": e["id"]})
		for p in b["players"]:
			if not p["evacuated"]:
				p["home"] = true
				p["was_down"] = not p["alive"]
				if b["mission"]["goal"] == "getaway":
					p["extracted"] = true
		b["status"] = "complete"
		b["result"] = "win"
		b["mission"]["end"] = "walk"
		_log("They take the way out, and their own with them.")
		return true
	if type == "extract":
		if NightRules.xy(u["cell"]).y != 0:
			return false
		u["extracted"] = true
		_evacuate(u, events)
		_log("%s is out." % u["name"])
		return true
	if type == "sprint":
		if u["kit"] != "boots" or not b["moved"].has(u["id"]):
			return false
		b["moved"].erase(u["id"])
		events.append({"type": "brace", "id": u["id"]})
		_log("%s spends Action for a second Move." % u["name"])
		return true
	var t := NightRules.find(b["players"], value)
	if t.is_empty() or t["evacuated"] or t["id"] == u["id"] or NightRules.distance(u["cell"], t["cell"]) > 1:
		return false
	if type == "help" and not t["alive"] and not t["helped"]:
		for v in NightRules.alive(b):
			if v["cell"] == t["cell"]:
				return false
		t["hp"] = mini(t["max_hp"], (3 if u["kit"] == "medical" else 1) + (2 if NightRules.knows(b, u, "carry") else 0))
		t["alive"] = true
		t["helped"] = true
		b["acted"].append(t["id"])
		events.append({"type": "help", "id": u["id"], "target": t["id"]})
		_log("%s got %s up at %d HP. They can Move now; Action returns next round." % [u["name"], t["name"], t["hp"]])
		return true
	if type == "aid" and u["kit"] == "medical" and not u["medical_used"] and t["alive"] and t["hp"] < t["max_hp"]:
		u["medical_used"] = true
		t["hp"] = mini(t["max_hp"], t["hp"] + 3)
		events.append({"type": "item", "id": u["id"]})
		_log("%s treats %s: +3 HP. Field treatment spent." % [u["name"], t["name"]])
		return true
	return false


func _answer_police(posture: String, events: Array) -> bool:
	if not police_waiting() or not posture in POSTURES:
		return false
	var m: Dictionary = b["mission"]
	var cost := police_outcome(posture)
	for p in b["players"]:
		if p["evacuated"]:
			continue
		if cost["taken"].has(p["id"]):
			p["taken"] = true
			p["alive"] = false
		else:
			_evacuate(p, events)
	m["police"].merge({"resolved": true, "posture": posture, "taken": cost["taken"], "saved": cost["saved"]}, true)
	m["end"] = "police"
	b["status"] = "complete"
	b["result"] = "withdraw"
	var names: Array = cost["taken"].map(func(id): return NightRules.find(b["players"], id)["name"])
	_log("The police take %s." % " and ".join(names) if not names.is_empty()
		else "The crew clears out before the police reach anyone.")
	return true


static func _weight(u: Dictionary) -> int:
	return 2 if u["tough"] else 1


## What every command may set off: pressure, a rout, the sirens.
func _after(type: String, events: Array) -> void:
	var m: Dictionary = b["mission"]
	var pol: Dictionary = m["police"]
	for e in events:
		if e["type"] == "attack":
			if NightRules.weapon(NightRules.find(NightRules.units(b), e["id"]))["magazine"] > 0 and not e["quiet"]:
				m["heat"] += 1
			if e["down"]:
				m["heat"] += 2
		elif e["type"] in ["shove", "throw"]:
			m["heat"] += (2 if e["down"] else 0) + (2 if e.get("other_down", false) else 0) \
					+ (1 if e["type"] == "throw" and not e["quiet"] else 0)
	if type == "end":
		m["heat"] += 1
	if type == "withdraw":
		# Side street: whoever is down beside them comes too.
		for p in b["players"].filter(func(p): return p["alive"] and NightRules.knows(b, p, "side-street")):
			for d in b["players"].filter(func(d): return not d["alive"] and not d["evacuated"] and NightRules.distance(d["cell"], p["cell"]) == 1):
				_evacuate(d, events)
		# Pulling out leaves the downed. With the police already on the way,
		# they are found.
		for p in b["players"].filter(func(p): return p["alive"]):
			_evacuate(p, events)
		for p in b["players"]:
			if not p["alive"] and not p["evacuated"] and pol["after_round"] >= 0 and p["id"] != m["protagonist"]:
				p["taken"] = true
		m["end"] = "withdraw"
	if active() and not m["routed"]:
		var total := 0
		var down := 0
		for e in b["enemies"]:
			total += _weight(e)
			if not e["alive"] and (not e["fled"] or e.get("sent", false)):
				down += _weight(e)
		var up: Array = b["enemies"].filter(func(e): return e["alive"])
		if not up.is_empty() and down >= total * ROUT:
			for e in up:
				e["alive"] = false
				e["fled"] = true
				e["evacuated"] = true
				events.append({"type": "extract", "id": e["id"]})
			m["routed"] = true
			_log("The rest of them break and run.")
	if active() and pol["after_round"] < 0 and m["heat"] >= pol["at"]:
		var ours: int = b["players"].filter(func(p): return p["alive"]).size()
		var theirs: int = b["enemies"].filter(func(e): return e["alive"]).size()
		var crew_end := 7 if m["goal"] == "getaway" else 0
		pol["y"] = crew_end if ours >= theirs else 7 - crew_end
		pol["after_round"] = b["round"]
		var cells: Array = []
		for x in [2, 3, 1, 4, 0, 5]:
			var c := "%d,%d" % [x, pol["y"]]
			if not NightGround.shut(b, c):
				cells.append(c)
		pol["cells"] = cells.slice(0, mini(4, 2 + (m["heat"] - pol["at"]) / 3))
		_log("Sirens. The police come in at the %s end after enemy turn %d." % ["south" if pol["y"] == 0 else "north", b["round"]])
	if active() and type == "end" and pol["after_round"] >= 0 and not pol["arrived"] and b["round"] > pol["after_round"]:
		pol["arrived"] = true
		_log("The police are here. Back off, or help your friends." if not police_outcome("BACK_OFF")["taken"].is_empty()
			else "The police are here. Nobody is down: clear out.")


func _finish() -> void:
	if not active():
		return
	var m: Dictionary = b["mission"]
	if m["goal"] == "fight" and not b["enemies"].any(func(e): return e["alive"]):
		b["status"] = "complete"
		b["result"] = "win"
		m["end"] = "win"
		for p in b["players"]:
			if not p["evacuated"]:
				p["home"] = true
				p["was_down"] = not p["alive"]
		_log("They are gone. The place is yours." if m["routed"] else "None of them is standing. The place is yours.")
		return
	if b["players"].any(func(p): return p["alive"]):
		return
	b["status"] = "complete"
	if m["goal"] == "getaway" and b["players"].all(func(p): return p["extracted"]):
		b["result"] = "win"
	else:
		b["result"] = "withdraw" if b["players"].any(func(p): return p["evacuated"]) else "loss"
	m["end"] = b["result"]
