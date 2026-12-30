class_name NightGround
extends RefCounted
## What the place does (web `web/fight-module/ground.js`, v4.149). One thing
## each, always said before it happens, and never a roll of the dice.
##   street     The tram stands at the stop and goes at the end of round 1, then
##              every other round. Whoever is on the rails jumps clear and loses
##              their next turn. With somebody lying there it rings and waits.
##   quay       Shoved into the water he is out of the fight.
##   courtyard  Down the cellar steps: 2, past any guard, and his next turn.
##   yard       The work pit: the same.
##   park       The trough: 1, past any guard, and his next turn.
## Nobody walks into any of them, and a shot goes over. An outing written before
## this has no `ground` and plays as it did.
## How each is laid out is LAY (web v4.150); an outing without `lay` keeps the
## courtyard's squares.

const GROUND := {
	"street": {"rails": [4, 5], "first": 1, "every": 2, "cover": {"5,4": "5,3"}},
	"quay": {"pits": {"5,0": "water", "5,1": "water", "5,2": "water", "5,3": "water",
		"5,4": "water", "5,5": "water", "5,6": "water", "5,7": "water"}},
	"courtyard": {"pits": {"2,6": "steps"}},
	"yard": {"pits": {"0,3": "pit"}},
	"park": {"pits": {"2,6": "trough"}},
}
## `hard` fills a square, `low` stands on the line between two. `bare` has nothing
## loose on it.
const LAY := {
	"street": {"hard": ["3,2", "5,3", "5,6"], "low": [["2,3", "north"], ["3,3", "north"], ["2,6", "south"], ["3,6", "south"]]},
	"quay": {"hard": ["3,3", "3,6", "0,5"], "low": [["3,4", "east"], ["1,4", "north"], ["1,6", "west"], ["2,6", "north"]]},
	"yard": {"hard": ["5,3", "5,4", "5,5", "2,6"], "bare": ["5,3", "5,4", "5,5"],
		"low": [["1,1", "north"], ["2,3", "north"], ["3,4", "north"]]},
	"park": {"hard": ["0,3", "5,3"], "low": [["1,3", "north"], ["4,4", "south"], ["1,6", "west"], ["3,6", "west"]]},
}
const FALL := {"water": {"out": true, "hp": 0, "lost": false}, "steps": {"out": false, "hp": 2, "lost": true},
	"pit": {"out": false, "hp": 2, "lost": true}, "trough": {"out": false, "hp": 1, "lost": true}}


static func of(id: Variant) -> Dictionary:
	if id == null or not GROUND.has(id):
		return {}
	var g: Dictionary = GROUND[id]
	if g.has("rails"):
		return {"id": id, "rails": g["rails"], "pits": {}, "leaves": g["first"]}
	return {"id": id, "rails": [], "pits": g["pits"], "leaves": -1}


## The cover of this ground: its own arrangement, or for an older outing the
## same cover in the same order, without what a pit replaces.
static func cover(id: Variant, from: Dictionary, lay := false) -> Dictionary:
	if lay and LAY.has(id):
		var laid := {}
		for c in LAY[id]["hard"]:
			laid[c] = {"hard": true, "soft": false, "edge": "", "bare": LAY[id].get("bare", []).has(c)}
		for p in LAY[id]["low"]:
			laid[p[0]] = {"hard": false, "soft": true, "edge": p[1]}
		return laid
	var g: Dictionary = GROUND.get(id, {})
	var out := {}
	for c in from:
		if not g.get("pits", {}).has(c):
			out[g.get("cover", {}).get(c, c)] = from[c]
	return out


static func pit_at(b: Dictionary, cell: String) -> String:
	return b.get("place", {}).get("pits", {}).get(cell, "")


## Can nobody stand here?
static func shut(b: Dictionary, cell: String) -> bool:
	return NightRules.is_wall(b, cell) or pit_at(b, cell) != ""


static func by_pit(b: Dictionary, cell: String) -> bool:
	var at := NightRules.xy(cell)
	for step in [Vector2i(0, 1), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, -1)]:
		if pit_at(b, NightRules.key(at + step)) != "":
			return true
	return false


static func on_rails(b: Dictionary, cell: String) -> bool:
	return b.get("place", {}).get("rails", []).has(NightRules.xy(cell).y)


## Does the tram go when this round ends?
static func tram_now(b: Dictionary) -> bool:
	var place: Dictionary = b.get("place", {})
	return not place.get("rails", []).is_empty() and b["round"] == place["leaves"]


## Whoever lies on the rails keeps it standing.
static func lying(b: Dictionary) -> Dictionary:
	for u in NightRules.units(b):
		if not u["alive"] and not u["evacuated"] and not u["fled"] and on_rails(b, u["cell"]):
			return u
	return {}


## The tram goes through: who jumps, and where to. Changes the battle it is given.
static func sweep(b: Dictionary) -> Dictionary:
	var wait := lying(b)
	if not wait.is_empty():
		b["place"]["leaves"] += 1
		return {"waits": wait["id"], "jumps": []}
	var all := NightRules.alive(b)
	var jumps: Array = []
	for u in all.filter(func(v): return on_rails(b, v["cell"])):
		var at: String = u["cell"]
		var to := ""
		var far := 99
		for r in NightRules.ROWS:
			for l in NightRules.LANES:
				var c := "%d,%d" % [l, r]
				var d := NightRules.distance(at, c)
				if d >= far or on_rails(b, c) or shut(b, c) \
						or all.any(func(v): return v["id"] != u["id"] and v["cell"] == c):
					continue
				to = c
				far = d
		jumps.append({"id": u["id"], "from": at, "to": to})
		u["cell"] = to
		u["lost"] = "tram"
	b["place"]["leaves"] += GROUND[b["place"]["id"]]["every"]
	return {"waits": "", "jumps": jumps}


## A rival would rather not end up on the rails with the tram about to go, or
## beside something to fall into. He still will, for a blow.
static func wary(b: Dictionary, to: String) -> float:
	var place: Dictionary = b.get("place", {})
	if place.is_empty():
		return 0.0
	if not place["rails"].is_empty():
		return 5.0 if b["round"] == place["leaves"] - 1 and on_rails(b, to) else 0.0
	return 2.0 if by_pit(b, to) else 0.0
