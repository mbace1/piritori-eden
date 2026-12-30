extends Node
## Night Shift's rules against the web's, command by command.
##
## `port/vectors/night.json` is 85 whole fights the WEB played (`node port/
## night-vectors.mjs`): every order given, refused ones included, and the board
## afterwards. This replays the orders through NightFight and must arrive at
## the same board each time: the dice, the plans, the police, the log, and what
## the player is shown before committing.
##
## The first command that differs is named, with both boards. After it a fight
## is a different fight, so its later rows say nothing and are not compared.
##   node port/night-vectors.mjs --explain <run> <row>    the web's side in full

const VECTORS := "../port/vectors/night.json"
const FLAGS := [["alive", "a"], ["evacuated", "e"], ["extracted", "x"], ["home", "h"], ["was_down", "d"],
	["taken", "t"], ["fled", "f"], ["helped", "u"], ["medical_used", "m"], ["carrying", "c"], ["lost", "l"], ["wet", "w"], ["held", "g"], ["sent", "s"]]

var _fail := 0


func _ready() -> void:
	var path := ProjectSettings.globalize_path("res://").path_join(VECTORS).simplify_path()
	var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if typeof(data) != TYPE_DICTIONARY:
		print("NIGHT FAIL: no vectors at %s. Run node port/night-vectors.mjs" % path)
		get_tree().quit(1)
		return
	var commands := 0
	for run in data["runs"]:
		commands += _replay(run, data["protagonist"])
	if _fail > 0:
		print("NIGHT FAIL: %d of %d fights differ from the web's (rev %d)" % [_fail, data["runs"].size(), data["rev"]])
	else:
		print("NIGHT OK: %d fights, %d commands, every board the same as the web's (rev %d)." % [data["runs"].size(), commands, data["rev"]])
	get_tree().quit(1 if _fail > 0 else 0)


func _replay(run: Dictionary, protagonist: String) -> int:
	var fight := NightFight.new(run["config"], protagonist)
	var want: Dictionary = run["start"].duplicate()
	var got := _board(fight)
	got["objective"] = fight.b["objective"]
	got["log"] = _lines(fight.b["log"], 0)
	if not _same(run["name"], 0, "the start", want, got):
		return 0
	var n := 0
	for row in run["rows"]:
		n += 1
		var seen: int = fight.b["log"].size()
		var value: String = row["do"][1] if row["do"].size() > 1 else ""
		var ok: bool = fight.command(row["do"][0], value)["ok"]
		for k in row:
			want[k] = row[k]
		want.erase("objective")
		got = _board(fight)
		got["log"] = _lines(fight.b["log"], seen)
		got["ok"] = 1 if ok else 0
		if not _same(run["name"], n, " ".join(row["do"]), want, got):
			return n
	return n


func _same(name: String, n: int, what: String, want: Dictionary, got: Dictionary) -> bool:
	var bad: Array = []
	for k in got:
		if str(want.get(k)) != str(got[k]) and not (want.get(k) is float and int(want[k]) == int(got[k])):
			bad.append(k)
	if bad.is_empty():
		return true
	_fail += 1
	if _fail <= 6:
		print("  FAIL  %s row %d (%s)" % [name, n, what])
		for k in bad:
			print("        %s\n          web   %s\n          godot %s" % [k, want.get(k), got[k]])
	return false


# ── the same words the vectors use ─────────────────────────────────────────

func _board(fight: NightFight) -> Dictionary:
	var b := fight.b
	var m: Dictionary = b["mission"]
	var pol: Dictionary = m["police"]
	return {
		"at": "|".join([b["status"], _or(b["result"]), str(b["round"]), b["selected"], str(b["rng"]), "+".join(b["moved"]), "+".join(b["acted"])]),
		"units": ";".join(NightRules.units(b).map(_unit)),
		"plans": ";".join(b["plans"].map(func(p): return "|".join([p["id"], p["type"], _or(p["target"]), ">".join(p["path"]), p["to"]]))),
		"mission": "|".join([str(m["heat"]), _num(pol["after_round"]), _num(pol["y"]), ">".join(pol["cells"]), "1" if pol["arrived"] else "0",
			_or(pol["posture"]), "+".join(pol["taken"]), "+".join(pol["saved"]), "1" if m["routed"] else "0", _or(m["end"])]),
		"shown": _hash("\n".join(_shown(fight))),
	}


func _or(s: String) -> String:
	return s if s != "" else "-"


func _num(n: int) -> String:
	return str(n) if n >= 0 else "-"


func _unit(u: Dictionary) -> String:
	var f := ""
	for pair in FLAGS:
		if u.has(pair[0]) and (u[pair[0]] is String or u[pair[0]]):
			f += pair[1]
	return "|".join([u["id"], u["cell"], str(u["hp"]), str(u["guard"]), str(u["ammo"]) if u["max_ammo"] > 0 else "-", str(u["items"].size()), f])


func _lines(log: Array, seen: int) -> String:
	var fresh := log.slice(0, log.size() - seen)
	fresh.reverse()
	return _hash("\n".join(fresh))


func _shown(fight: NightFight) -> Array:
	var b := fight.b
	var u := fight.selected()
	var out: Array = []
	var reach := NightRules.routes(b, u)
	var cells: Array = reach.keys().map(func(c): return "%s=%d" % [c, reach[c].size()])
	cells.sort()
	out.append("reach " + " ".join(cells))
	for a in NightRules.alive(b):
		for t in (b["enemies"] if a["side"] == "player" else b["players"]):
			var f := fight.forecast(a, t)
			out.append("%s>%s %s" % [a["id"], t["id"], ",".join(["1" if f["valid"] else "0", f["reason"], str(f["chance"]), str(f["hp"]),
				str(f["guard"]), _or(f["blocked"]), _or(f["cover"]), "1" if f["flanked"] else "0"])])
	for a in NightRules.alive(b):
		for t in (b["enemies"] if a["side"] == "player" else b["players"]):
			var s := NightRules.shove_view(b, a, t)
			out.append("%s|%s %s" % [a["id"], t["id"], ",".join(["1" if s["valid"] else "0", s["reason"], _or(s["to"]), _or(s["hits"]), _or(s["other"]), str(s["hp"]), _or(s["into"]), "1" if s["lost"] else "0"])])
			var h := NightRules.hold_view(b, a, t)
			var g := NightRules.go_view(b, a, t)
			out.append("%s^%s %s / %s" % [a["id"], t["id"], h["reason"], g["reason"]])
	if b["loose"].size() > 0:
		out.append("loose " + "+".join(b["loose"]))
		for a in NightRules.alive(b):
			for t in (b["enemies"] if a["side"] == "player" else b["players"]):
				var w := NightRules.throw_view(b, a, t)
				out.append("%s~%s %s" % [a["id"], t["id"], ",".join(["1" if w["valid"] else "0", w["reason"], _or(w["thing"]), str(w["hp"]), str(w["guard"])])])
	if not b["place"].is_empty():
		out.append("place %s %s" % [b["place"]["id"], _num(b["place"]["leaves"])])
	out.append("threat " + _threat(NightRules.threats(b)))
	if u["alive"]:
		out.append("if " + _threat(NightRules.threats(b, {"id": u["id"], "cell": reach.keys()[-1]})))
	for posture in NightFight.POSTURES:
		var o := fight.police_outcome(posture)
		out.append("%s %s/%s" % [posture, "+".join(o["taken"]), "+".join(o["saved"])])
	var way := fight.way_out()
	out.append("way out %s %d/%d %d,%d,%d,%d" % ["1" if way["takes"] else "0", way["score"], way["need"],
		way["why"]["down"], way["why"]["fewer"], way["why"]["police"], way["why"]["ours"]])
	return out


func _threat(t: Dictionary) -> String:
	var ids: Array = t["totals"].keys()
	ids.sort()
	return " ".join(ids.map(func(id): return "%s:%d,%d,%d" % [id, t["totals"][id]["hp"], t["totals"][id]["guard"], t["totals"][id]["attacks"]])) \
		+ " / " + " ".join(t["views"].map(func(v): return "%s:%s,%s,%s,%s" % [v["id"], v["type"], "1" if v["valid"] else "0", v["reason"], v["to"]]))


func _hash(text: String) -> String:
	return "%08x" % NightFight.seed_of(text)
