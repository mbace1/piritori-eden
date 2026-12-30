class_name NightRules
extends RefCounted
## Night Shift's tactics: reach, sight, cover, the odds, and what a rival will
## do (web `web/fight-module/tactics.js` and `cover-edges.js`, the reference).
##
## Every function here reads a battle and changes nothing. `NightFight` owns the
## board and is the only thing that moves it. A battle is a Dictionary:
##   players, enemies   Array of units, in the order they were dealt
##   cover              cell -> {hard, soft, edge}
##   plans              what each rival has announced for the coming enemy turn
##   accuracy           weapon -> chance, where it differs from the weapon's own
##
## `port/vectors/night.json` is the proof: 89 whole fights played on the web,
## and `tests/test_night.gd` must reach the same board after every command.
## Arithmetic keeps the web's order of operations on purpose: a rival's choice
## is the highest of a list of floating scores, and a sum taken in another
## order can break a tie the other way.

const LANES := 6
const ROWS := 8

## `guard` is what somebody holding it starts with, `pierce` how much guard a
## blow goes past, and `over` reaches past a body in the way (v4.132).
const WEAPONS := {
	"hands": {"name": "Bare hands", "range": 1, "damage": 2, "accuracy": 100, "guard": 1, "magazine": 0, "pierce": 0, "over": false},
	"baseball-bat": {"name": "Bat", "range": 1, "damage": 3, "accuracy": 100, "guard": 2, "magazine": 0, "pierce": 0, "over": false},
	"tire-iron": {"name": "Tire iron", "range": 1, "damage": 3, "accuracy": 100, "guard": 1, "magazine": 0, "pierce": 0, "over": false},
	"pipe": {"name": "Pipe", "range": 1, "damage": 2, "accuracy": 100, "guard": 1, "magazine": 0, "pierce": 0, "over": false},
	"baton": {"name": "Baton", "range": 1, "damage": 2, "accuracy": 100, "guard": 2, "magazine": 0, "pierce": 0, "over": false},
	"chain": {"name": "Chain", "range": 2, "damage": 3, "accuracy": 100, "guard": 1, "magazine": 0, "pierce": 0, "over": true},
	"folding-knife": {"name": "Knife", "range": 1, "damage": 2, "accuracy": 100, "guard": 1, "magazine": 0, "pierce": 4, "over": false},
	"first-handgun": {"name": "Handgun", "range": 6, "damage": 3, "accuracy": 90, "guard": 1, "magazine": 4, "pierce": 0, "over": false},
	"lifted-handgun": {"name": "Handgun", "range": 6, "damage": 3, "accuracy": 90, "guard": 1, "magazine": 4, "pierce": 0, "over": false},
}

## Grid north is the increasing row. One wall is stored once and shelters the
## cell on either side of it.
const EDGES := {"north": Vector2i(0, 1), "east": Vector2i(1, 0), "south": Vector2i(0, -1), "west": Vector2i(-1, 0)}
const OPPOSITE := {"north": "south", "east": "west", "south": "north", "west": "east"}

## The board every Act I outing is fought on (tactics.js `createTacticalSession`).
const FULL_COVER := ["0,3", "5,4", "2,6"]
const PARTIAL_COVER := [["1,3", "north"], ["4,4", "south"], ["3,1", "east"], ["1,6", "west"]]


static func xy(cell: String) -> Vector2i:
	var p := cell.split(",")
	return Vector2i(int(p[0]), int(p[1]))


static func key(v: Vector2i) -> String:
	return "%d,%d" % [v.x, v.y]


## What a player calls a cell: A1 is the south-west corner.
static func coordinate(cell: String) -> String:
	var v := xy(cell)
	return String.chr(65 + v.x) + str(v.y + 1)


static func distance(a: String, b: String) -> int:
	var d := xy(a) - xy(b)
	return absi(d.x) + absi(d.y)


static func weapon(u: Dictionary) -> Dictionary:
	return WEAPONS[u["equipment"]]


static func units(b: Dictionary) -> Array:
	return (b["players"] as Array) + (b["enemies"] as Array)


static func alive(b: Dictionary) -> Array:
	return units(b).filter(func(u): return u["alive"])


static func find(list: Array, id: Variant) -> Dictionary:
	for u in list:
		if u["id"] == id:
			return u
	return {}


static func board_cover() -> Dictionary:
	var cover := {}
	for c in FULL_COVER:
		cover[c] = {"hard": true, "soft": false, "edge": ""}
	for p in PARTIAL_COVER:
		cover[p[0]] = {"hard": false, "soft": true, "edge": p[1]}
	return cover


static func is_wall(b: Dictionary, cell: String) -> bool:
	return b["cover"].has(cell) and b["cover"][cell]["hard"]


# ── what somebody has learned (web v4.152) ─────────────────────────────────

## The most points one person can put into one thing, and the furthest anybody goes.
const PERK_MOST := 2
const REACH_MOST := 6

## A fight that does not say `know` is from before anybody had learned anything.
static func knows(b: Dictionary, u: Dictionary, id: String) -> bool:
	return b.get("know", false) and not u.is_empty() and id in u.get("skills", [])


## What it adds to the chance: a point of wits is 5, somebody beside them who
## calls it 10, and somebody who watches the hands takes 15 away.
static func sure(b: Dictionary, u: Dictionary, target: Dictionary, from: String) -> int:
	var n := maxi(0, int(u.get("wits", 0))) * 5
	if alive(b).any(func(v): return v["id"] != u["id"] and v["side"] == u["side"] and distance(v["cell"], from) == 1 and knows(b, v, "call-it")):
		n += 10
	return n - (15 if knows(b, target, "watch-the-hands") else 0)


# ── cover ──────────────────────────────────────────────────────────────────

## The low walls a cell can use: its own, and any neighbour's that faces it.
static func cover_edges(b: Dictionary, cell: String) -> Array:
	var out: Array = []
	var cover: Dictionary = b["cover"]
	var own: Dictionary = cover.get(cell, {})
	if own.get("soft", false):
		out.append({"edge": own["edge"], "anchor": cell})
	var at := xy(cell)
	for edge in EDGES:
		var n := key(at + EDGES[edge])
		var v: Dictionary = cover.get(n, {})
		if v.get("soft", false) and v["edge"] == OPPOSITE[edge]:
			out.append({"edge": edge, "anchor": n})
	return out


static func crosses_cover_edge(b: Dictionary, from: String, to: String) -> bool:
	var step := xy(to) - xy(from)
	for w in cover_edges(b, from):
		if EDGES[w["edge"]] == step:
			return true
	return false


## The wall a shot from `from` has to pass, or {}. It counts when the shot comes
## in through the wall's face; an exact corner is protected, the side is not.
static func cover_protection(b: Dictionary, from: String, to: String) -> Dictionary:
	var d := xy(from) - xy(to)
	for w in cover_edges(b, to):
		var n: Vector2i = EDGES[w["edge"]]
		var normal := d.x * n.x + d.y * n.y
		var tangent := d.x * n.y - d.y * n.x
		if normal > 0 and normal >= absi(tangent):
			return w
	return {}


# ── reach and sight ────────────────────────────────────────────────────────

## Every cell a unit can reach, with the steps to it. Four, unless the unit
## says otherwise: whoever carries the take in a getaway moves three.
static func routes(b: Dictionary, u: Dictionary) -> Dictionary:
	var occupied := {}
	for v in alive(b):
		if v["id"] != u["id"]:
			occupied[v["cell"]] = true
	var reach := int(u.get("reach", 4))
	var found := {u["cell"]: []}
	var queue: Array = [u["cell"]]
	var i := 0
	while i < queue.size():
		var cell: String = queue[i]
		i += 1
		var path: Array = found[cell]
		if path.size() >= reach:
			continue
		var at := xy(cell)
		# This order decides which of two equal routes is walked.
		for step in [Vector2i(0, 1), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, -1)]:
			var to: Vector2i = at + step
			var n := key(to)
			if to.x < 0 or to.x >= LANES or to.y < 0 or to.y >= ROWS or found.has(n) \
					or occupied.has(n) or NightGround.shut(b, n) or crosses_cover_edge(b, cell, n):
				continue
			found[n] = path + [n]
			queue.append(n)
	return found


## The cells a shot passes through, ends excluded. At an exact corner both side
## cells count, so nobody shoots diagonally between two touching walls.
static func sight_cells(from: String, to: String) -> Array:
	var at := xy(from)
	var goal := xy(to)
	var s := Vector2i(signi(goal.x - at.x), signi(goal.y - at.y))
	var ax := absi(goal.x - at.x)
	var ay := absi(goal.y - at.y)
	var ix := 0
	var iy := 0
	var cells: Array = []
	while ix < ax or iy < ay:
		var a := (1 + 2 * ix) * ay
		var c := (1 + 2 * iy) * ax
		if a == c:
			if s.x != 0 and s.y != 0:
				cells.append(key(Vector2i(at.x + s.x, at.y)))
				cells.append(key(Vector2i(at.x, at.y + s.y)))
			at += s
			ix += 1
			iy += 1
		elif a < c:
			at.x += s.x
			ix += 1
		else:
			at.y += s.y
			iy += 1
		cells.append(key(at))
	var out: Array = []
	for cell in cells:
		if cell != from and cell != to and not out.has(cell):
			out.append(cell)
	return out


## The odds and the damage of one attack, from where the attacker stands or
## from `from`. This is the ONE place they are worked out: the number shown and
## the number rolled against are the same number.
static func forecast(b: Dictionary, u: Dictionary, target: Dictionary, from: String = "") -> Dictionary:
	if from == "":
		from = String(u.get("cell", ""))
	var no := {"valid": false, "reason": "", "chance": 0, "hp": 0, "guard": 0, "from": from,
		"to": target.get("cell", ""), "blocked": "", "cover": "", "flanked": false}
	if u.is_empty() or not u["alive"] or target.is_empty() or not target["alive"] or u["side"] == target["side"]:
		no["reason"] = "No opposing target"
		return no
	var w := weapon(u)
	var gun: bool = w["magazine"] > 0
	if gun and u["ammo"] < 1:
		no["reason"] = "Reload required"
		return no
	if distance(from, target["cell"]) > w["range"]:
		no["reason"] = "Out of range"
		return no
	var bodies := {}
	for v in alive(b):
		if not w["over"] and v["id"] != u["id"] and v["id"] != target["id"]:
			bodies[v["cell"]] = true
	for cell in sight_cells(from, target["cell"]):
		if is_wall(b, cell) or bodies.has(cell):
			no["reason"] = "Line blocked"
			no["blocked"] = cell
			return no
	var base := int(b.get("accuracy", {}).get(u["equipment"], w["accuracy"]))
	var wall := cover_protection(b, from, target["cell"]) if gun else {}
	var partial := not wall.is_empty() and not knows(b, u, "steady-hand")
	var damage: int = w["damage"] + maxi(0, int(u.get("harm_bonus", 0)))
	var past := int(w["pierce"]) + (1 if not gun and knows(b, u, "in-the-gap") else 0)
	var on_guard := 0 if target.has("held") else mini(target["guard"], maxi(0, damage - past))
	var shrugs: bool = damage > on_guard and not target.get("shrugged", false) and knows(b, target, "shrug")
	var chance := base - (25 if partial else 0)
	if b.get("know", false):
		chance = clampi(chance + sure(b, u, target, from), 5, 100)
	return {"valid": true, "reason": "Clear", "from": from, "to": target["cell"], "blocked": "",
		"base": base, "chance": chance, "shrugs": shrugs, "damage": damage, "guard": on_guard,
		"hp": mini(target["hp"], maxi(0, damage - on_guard - (1 if shrugs else 0))), "cover": "partial" if partial else "exposed",
		"cover_edge": wall.get("edge", ""), "cover_anchor": wall.get("anchor", ""),
		"flanked": gun and not partial and not cover_edges(b, target["cell"]).is_empty()}


static func targets(b: Dictionary, u: Dictionary, from: String = "") -> Array:
	return b["enemies"].filter(func(v): return forecast(b, u, v, from)["valid"])


static func legal_path(b: Dictionary, u: Dictionary, path: Array) -> bool:
	var at: String = u["cell"]
	for c in path:
		if distance(at, c) != 1 or NightGround.shut(b, c) or crosses_cover_edge(b, at, c):
			return false
		for v in alive(b):
			if v["id"] != u["id"] and v["cell"] == c:
				return false
		at = c
	return path.size() <= maxi(4, int(u.get("reach", 4)))


# ── what the rivals will do ────────────────────────────────────────────────

## A friend standing in the way is as good as three more steps, so somebody
## stuck behind one goes round instead of standing there all fight (v4.132).
const IN_THE_WAY := 3

## How far it really is from every square to this one, walls and fences counted.
static func walking(b: Dictionary, u: Dictionary, goal: String) -> Dictionary:
	var friends := {}
	for v in alive(b):
		if v["side"] == u["side"] and v["id"] != u["id"]:
			friends[v["cell"]] = true
	var far := {goal: 0}
	var open: Array = [goal]
	while not open.is_empty():
		var at := 0
		for i in range(1, open.size()):
			if far[open[i]] < far[open[at]]:
				at = i
		var cell: String = open[at]
		open.remove_at(at)
		var here := xy(cell)
		var cost: int = int(far[cell]) + 1 + (IN_THE_WAY if friends.has(cell) else 0)
		for step in [Vector2i(0, 1), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, -1)]:
			var to: Vector2i = here + step
			var n := key(to)
			if to.x < 0 or to.x >= LANES or to.y < 0 or to.y >= ROWS or NightGround.shut(b, n) \
					or crosses_cover_edge(b, cell, n) or (far.has(n) and cost >= int(far[n])):
				continue
			if not far.has(n):
				open.append(n)
			far[n] = cost
	return far


## The best cell to act from and who to act on.
static func choose_plan(b: Dictionary, u: Dictionary) -> Dictionary:
	var w := weapon(u)
	var hold := {"id": u["id"], "type": "hold", "target": "", "path": [], "to": u["cell"]}
	if w["magazine"] > 0 and u["ammo"] == 0:
		hold["type"] = "reload"
		return hold
	var opponents := alive(b).filter(func(v): return v["side"] != u["side"])
	var best := {}
	var ways := {}
	for v in opponents:
		ways[v["id"]] = walking(b, u, v["cell"])
	var reach := routes(b, u)
	for to in reach:
		var path: Array = reach[to]
		for target in opponents:
			var f := forecast(b, u, target, to)
			var valid: bool = f["valid"]
			var score: float = (100.0 + f["hp"] * 3 + f["chance"] / 10.0) if valid else 0.0
			var beeline := distance(to, target["cell"])
			score -= beeline * 0.6 if valid else int(ways[target["id"]].get(to, beeline + 20)) * 1.3
			score -= path.size() * 0.8
			if w["magazine"] > 0 and not cover_protection(b, target["cell"], to).is_empty():
				score += 4.0
			score -= NightGround.wary(b, to)
			if best.is_empty() or score > best["score"]:
				best = {"id": u["id"], "type": "attack" if valid else ("advance" if path.size() > 0 else "hold"),
					"target": target["id"], "path": path, "to": to, "score": score}
	return hold if best.is_empty() else best


## Every rival's announcement for the coming enemy turn. Each plans as if the
## ones before it had already moved, so they never plan onto the same cell.
static func plan_round(b: Dictionary) -> Array:
	var projected := copy(b)
	var plans: Array = []
	for u in projected["enemies"]:
		if not u["alive"]:
			continue
		var plan := choose_plan(projected, u)
		plans.append(plan)
		u["cell"] = plan["to"]
	return plans


## A board that can be moved about without moving the real one. Cover never
## changes in a fight, so it is shared.
static func copy(b: Dictionary) -> Dictionary:
	return {"players": b["players"].duplicate(true), "enemies": b["enemies"].duplicate(true),
		"round": b.get("round", 1), "place": b.get("place", {}).duplicate(true),
		"cover": b["cover"], "accuracy": b.get("accuracy", {}), "plans": b.get("plans", []), "loose": b.get("loose", []), "know": b.get("know", false)}


## A shove (COMBAT.md §9.11). Whoever stands next to you goes one step straight
## back. No dice. With something solid behind him, or somebody, he stays and it
## hurts: 1, and guard does not help; whoever he falls against takes 1 as well,
## on either side. He keeps the plan he announced. Into what the place has to
## fall into (`NightGround`) he goes, unless a low wall is in the way.
static func shove_view(b: Dictionary, u: Dictionary, target: Dictionary, from: String = "") -> Dictionary:
	if from == "":
		from = String(u.get("cell", ""))
	var at := String(target.get("cell", ""))
	var v := {"valid": false, "reason": "", "from": from, "at": at, "to": "", "hits": "", "other": "", "hp": 0, "into": "", "lost": false}
	if u.is_empty() or not u["alive"] or target.is_empty() or not target["alive"] or u["side"] == target["side"]:
		v["reason"] = "No opposing target"
		return v
	if distance(from, at) != 1:
		v["reason"] = "Out of reach"
		return v
	if crosses_cover_edge(b, from, at):
		v["reason"] = "A wall between you"
		return v
	var next := xy(at) * 2 - xy(from)
	if next.x < 0 or next.x >= 6 or next.y < 0 or next.y >= 8:
		v["reason"] = "Nowhere for him to go"
		return v
	var more := 1 if knows(b, u, "shoulder") else 0
	v.merge({"valid": true, "reason": "Clear", "to": key(next), "hp": mini(more, target["hp"])}, true)
	var pit := NightGround.pit_at(b, v["to"])
	if pit != "" and not crosses_cover_edge(b, at, v["to"]):
		var fall: Dictionary = NightGround.FALL[pit]
		v.merge({"to": at, "into": v["to"], "hits": pit, "lost": fall["lost"],
			"hp": target["hp"] if fall["out"] else mini(fall["hp"] + more, target["hp"])}, true)
		return v
	if NightGround.shut(b, v["to"]) or crosses_cover_edge(b, at, v["to"]):
		v.merge({"to": at, "hits": "wall", "hp": 1 + more}, true)
		return v
	for other in alive(b):
		if other["id"] != u["id"] and other["cell"] == v["to"]:
			v.merge({"to": at, "hits": "person", "other": other["id"], "hp": 1 + more}, true)
			return v
	return v


const THROW_REACH := 3

## The loose thing somebody standing here has within arm's length, or "".
static func loose_by(b: Dictionary, cell: String) -> String:
	for c in b.get("loose", []):
		if distance(c, cell) == 1 and not crosses_cover_edge(b, cell, c):
			return c
	return ""


## A throw (design/BATTLE_OPTIONS.md 2, web v4.148). Whoever stands beside a
## loose thing can throw it, once: three squares, nothing and nobody in between.
## No dice. It takes 1, guard first, and he stays where he is until his next turn.
static func throw_view(b: Dictionary, u: Dictionary, target: Dictionary, from: String = "") -> Dictionary:
	if from == "":
		from = String(u.get("cell", ""))
	var v := {"valid": false, "reason": "", "from": from, "to": String(target.get("cell", "")), "thing": "", "guard": 0, "hp": 0}
	if u.is_empty() or not u["alive"] or target.is_empty() or not target["alive"] or u["side"] == target["side"]:
		v["reason"] = "No opposing target"
		return v
	var thing := loose_by(b, from)
	if thing == "":
		v["reason"] = "Nothing to throw"
		return v
	if distance(from, target["cell"]) > THROW_REACH:
		v["reason"] = "Out of range"
		return v
	var people := {}
	for other in alive(b):
		if other["id"] != u["id"] and other["id"] != target["id"]:
			people[other["cell"]] = true
	for cell in sight_cells(from, target["cell"]):
		if is_wall(b, cell) or people.has(cell):
			v["reason"] = "Line blocked"
			return v
	var n := 2 if knows(b, u, "the-yard") else 1
	var on_guard := mini(n, int(target["guard"]))
	v.merge({"valid": true, "reason": "Clear", "thing": thing, "guard": on_guard, "hp": mini(target["hp"], n - on_guard)}, true)
	return v


## Hold him (BATTLE_OPTIONS.md 4, web v4.151). Whoever stands next to him takes
## hold of him. No dice. Neither of them steps this round, and while it lasts a
## blow on him goes past his guard. He can still hit whoever he can reach.
static func hold_view(b: Dictionary, u: Dictionary, target: Dictionary) -> Dictionary:
	var v := {"valid": false, "reason": ""}
	if u.is_empty() or not u["alive"] or target.is_empty() or not target["alive"] or u["side"] == target["side"]:
		v["reason"] = "No opposing target"
	elif distance(u["cell"], target["cell"]) != 1:
		v["reason"] = "Out of reach"
	elif crosses_cover_edge(b, u["cell"], target["cell"]):
		v["reason"] = "A wall between you"
	elif target.has("held"):
		v["reason"] = "Somebody has him already"
	else:
		v = {"valid": true, "reason": "Clear"}
	return v


## Whoever is held by somebody no longer standing next to them is free.
static func loosen(b: Dictionary) -> void:
	for u in units(b):
		if u.has("held"):
			var by := find(units(b), u["held"])
			if not u["alive"] or by.is_empty() or not by["alive"] or distance(u["cell"], by["cell"]) != 1:
				u.erase("held")


## Tell him to go (BATTLE_OPTIONS.md 5, web v4.151). At half his health or less
## and none of his friends beside him, he listens, and leaves with what he has on
## him. No dice and no noise. A tough one does not listen.
const GO_HURT := 0.5
const GO_ALONE := 1
const GO_REACH := 3

static func go_view(b: Dictionary, u: Dictionary, target: Dictionary) -> Dictionary:
	var v := {"valid": false, "reason": ""}
	if u.is_empty() or not u["alive"] or target.is_empty() or not target["alive"] or u["side"] == target["side"]:
		v["reason"] = "No opposing target"
	elif distance(u["cell"], target["cell"]) > GO_REACH:
		v["reason"] = "Out of reach"
	elif target.get("tough", false):
		v["reason"] = "He does not scare"
	elif target["hp"] >= target["max_hp"] if knows(b, u, "reasonable") else target["hp"] > target["max_hp"] * GO_HURT:
		v["reason"] = "Not hurt enough"
	elif not knows(b, u, "loud") and alive(b).any(func(o): return o["id"] != target["id"] and o["side"] == target["side"] and distance(o["cell"], target["cell"]) <= GO_ALONE):
		v["reason"] = "His friends are near"
	else:
		v = {"valid": true, "reason": "Clear"}
	return v


## What an announced plan comes to on the board as it stands now. The route and
## the target never change: a blocked rival goes as far as it can and stops.
## The preview and the enemy turn both read this.
static func plan_view(b: Dictionary, plan: Dictionary) -> Dictionary:
	var u := find(units(b), plan["id"])
	var target := find(units(b), plan["target"])
	var v := plan.duplicate()
	if u.is_empty() or not u["alive"]:
		v.merge({"valid": false, "reason": "Attacker down"}, true)
		return v
	if u.has("lost"):
		v.merge({"path": [], "to": u["cell"], "valid": false,
			"reason": "Jumps clear of the tram" if u["lost"] == "tram" else "Is getting his breath back"}, true)
		return v
	if plan["type"] == "attack" and (target.is_empty() or not target["alive"]):
		v.merge({"valid": false, "reason": "No opposing target"}, true)
		return v
	var path: Array = [] if u.get("halted", false) or u.has("held") else plan["path"]
	if not legal_path(b, u, path):
		path = []
		for cell in plan["path"]:
			var next := path + [cell]
			if not legal_path(b, u, next):
				break
			path = next
	var to: String = path[-1] if path.size() > 0 else u["cell"]
	var shortened: bool = path.size() != plan["path"].size()
	if plan["type"] != "attack":
		if shortened:
			v.merge({"path": path, "to": to, "valid": true,
				"reason": "Route blocked; moves as far as possible" if path.size() > 0 else "Route blocked; holds"}, true)
		else:
			v.merge({"valid": true, "reason": {"reload": "Reloads", "advance": "Moves; no attack planned"}.get(plan["type"], "Holds")}, true)
		return v
	var f := forecast(b, u, target, to)
	v.merge(f, true)
	v.merge({"path": path, "to": to, "aim": target["cell"], "target": plan["target"]}, true)
	if shortened and not f["valid"]:
		v["valid"] = path.size() > 0
		if path.size() > 0:
			v["type"] = "advance"
		v["reason"] = "Route blocked; advances without attack" if path.size() > 0 else "Route blocked; target out of reach"
	return v


## Every plan as it stands, and what lands on each of yours in total, worst
## case: two rivals taking half your health each is the case that puts someone
## down. `preview` {id, cell} asks the same with one of yours moved.
static func threats(b: Dictionary, preview: Dictionary = {}) -> Dictionary:
	var sim := copy(b)
	var totals := {}
	var views: Array = []
	if not preview.is_empty():
		var moved := find(units(sim), preview["id"])
		if not moved.is_empty():
			moved["cell"] = preview["cell"]
	if NightGround.tram_now(sim):
		NightGround.sweep(sim)
	loosen(sim)
	for plan in b["plans"]:
		var v := plan_view(sim, plan)
		views.append(v)
		if not v["valid"]:
			continue
		find(units(sim), v["id"])["cell"] = v["to"]
		if v["type"] == "attack":
			var target := find(units(sim), v["target"])
			var total: Dictionary = totals.get_or_add(target["id"], {"hp": 0, "guard": 0, "attacks": 0})
			total["hp"] += v["hp"]
			total["guard"] += v["guard"]
			total["attacks"] += 1
			target["guard"] -= v["guard"]
			target["hp"] -= v["hp"]
			if v.get("shrugs", false):
				target["shrugged"] = true
	return {"views": views, "totals": totals}
