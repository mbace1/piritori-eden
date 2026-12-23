extends Node
## The people on trial, in a real fight (`DESIGN_AUTHORITY.md`, 2026-12-23):
##   - nobody meets them without asking, and going back is one button;
##   - a fight ends exactly the same way whoever is standing in it;
##   - the close view opens on a blow, gives the board back, and leaves nobody
##     dark, frozen, turned or without the ring under them.
## `test_night_person` holds one body to the web's numbers; this is the fight.

const LINK := "people"

var _fail := 0
var _ok := 0
var _done := 0
var _s: NightBattle
var _ended: NightFight
var _kept := PackedByteArray()


func check(what: String, ok: bool, detail: String = "") -> void:
	if ok:
		_ok += 1
	else:
		_fail += 1
		print("  FAIL %s   %s" % [what, detail])


func _ready() -> void:
	var bail := Timer.new()
	bail.wait_time = 110.0
	bail.one_shot = true
	bail.timeout.connect(func():
		print("NIGHT PEOPLE FAIL: timed out")
		_finish(1))
	add_child(bail)
	bail.start()
	await get_tree().process_frame
	# Whoever runs this on their own machine keeps their own settings.
	_kept = FileAccess.get_file_as_bytes(NightBattle.SETTINGS)
	DirAccess.remove_absolute(NightBattle.SETTINGS)
	Loc.set_language("en")
	get_tree().root.size = Vector2i(1366, 768)
	Sound.wake()
	await _test_asked_for()
	await _test_same_fight()
	await _test_a_blow()
	await _test_a_shot()
	check("every part of this test ran to its end", _done == 4, str(_done))
	print("NIGHT PEOPLE %s: %d checks, %d failed." % ["OK" if _fail == 0 else "FAIL", _ok + _fail, _fail])
	_finish(1 if _fail > 0 else 0)


func _finish(code: int) -> void:
	DirAccess.remove_absolute(NightBattle.SETTINGS)
	if not _kept.is_empty():
		FileAccess.open(NightBattle.SETTINGS, FileAccess.WRITE).store_buffer(_kept)
	get_tree().quit(code)


func _open(asked: String = "", goal: String = "fight") -> void:
	if _s != null:
		_s.queue_free()
		await get_tree().process_frame
	GameState.new_campaign()
	for id in ["crew-slot-runner", "crew-slot-watcher"]:
		GameState.apply_effect("recruit:" + id)
	if asked != "":
		DebugEntry.params[LINK] = asked
	_ended = null
	_s = NightBattle.new()
	_s.theme = PiritoriChrome.theme()
	get_tree().root.add_child(_s)
	await get_tree().process_frame
	var staged := NightOuting.stage_mission(ContentRegistry.battle("battle-karhupuisto-2v2"))
	_s.begin(NightOuting.config("mission", "test", staged, GameState.fighters().slice(0, 3), goal, "7"))
	_s.battle_finished.connect(func(f): _ended = f)
	await _frames(3)
	_s._close_ask()
	await _frames(2)


func _frames(n: int) -> void:
	for i in n:
		await get_tree().process_frame


func _actors() -> Array:
	return _s._actors.values()


func _real() -> bool:
	return _actors().all(func(a): return a is NightPerson)


func _stand_ins() -> bool:
	return _actors().all(func(a): return not a is NightPerson)


func _press(text: String) -> void:
	for b: Button in _s._modal.find_children("*", "Button", true, false):
		if b.text.contains(text):
			b.pressed.emit()
			await _frames(3)
			return
	check("there is a button that says %s" % text, false)


# ── nobody meets them without asking ───────────────────────────────────────

func _test_asked_for() -> void:
	await _open()
	check("a fight opens with stand-ins", not _s.people and _stand_ins())
	check("  and its button says nothing of a trial", not _s._options.text.to_lower().contains("trial"), _s._options.text)
	_s._options.pressed.emit()
	await _frames(2)
	check("  and the panel offers the sound and the way back, no more", _s._modal != null and _s._modal.find_children("*", "Button", true, false).size() == 2)
	_s._close_ask()
	await _open("new")
	check("the link brings the people", _s.people and _real())
	check("  and the button says it is a trial", _s._options.text.to_lower().contains("trial"), _s._options.text)
	check("  and nobody shares a body", _actors().map(func(a): return a.look).reduce(func(seen, l): return seen if seen.has(l) else seen + [l], []).size() == _actors().size())
	check("  and everybody stands where the rules say", NightRules.units(_s.fight.b).all(func(u): return _s._actors[u["id"]].position.distance_to(NightPlace.cell_to_world(u["cell"])) < 0.6))
	await _open()
	check("they are remembered", _s.people and _real())
	_s._options.pressed.emit()
	await _frames(2)
	await _press("Close views")
	check("the close views can be turned off", not _s.close_views and _s._modal != null)
	await _press("Close views")
	await _press("Pace")
	check("the pace can be changed", _s.pace != 1.0)
	_s._keep("pace", 1.0)
	await _press("stand-ins")
	check("one button brings the stand-ins back, in the same fight", not _s.people and _stand_ins() and _s._modal == null)
	check("  every one of them", _actors().size() == NightRules.units(_s.fight.b).size())
	await _open()
	check("  and they stay", not _s.people and _stand_ins())
	_done += 1


# ── the same fight ─────────────────────────────────────────────────────────

## Attack whoever can be reached, else walk towards them. The same orders every
## time, so two fights differ only if the picture has a say in them.
func _play() -> Array:
	var said: Array = []
	var guard := 0
	while _s.fight.active() and guard < 60:
		guard += 1
		if _s.fight.police_waiting():
			await _do("police", "BACK_OFF")
			said.append("police")
			continue
		for p in _s.fight.b["players"]:
			if not _s.fight.active() or _s.fight.police_waiting() or not p["alive"] or p["evacuated"]:
				continue
			await _do("select", p["id"])
			var t := NightRules.targets(_s.fight.b, p, p["cell"])
			if t.is_empty() and not _s.fight.b["moved"].has(p["id"]):
				var foe: Array = _s.fight.b["enemies"].filter(func(e): return e["alive"])
				if foe.is_empty():
					continue
				var to := NightPlace.cell_to_world(foe[0]["cell"])
				var cells: Array = NightRules.routes(_s.fight.b, p).keys()
				cells.sort_custom(func(x, y): return [NightPlace.cell_to_world(x).distance_to(to), x] < [NightPlace.cell_to_world(y).distance_to(to), y])
				if not cells.is_empty() and cells[0] != p["cell"]:
					await _do("move", cells[0])
					said.append("move " + cells[0])
				t = NightRules.targets(_s.fight.b, p, p["cell"])
			if not t.is_empty() and not _s.fight.b["acted"].has(p["id"]) and _s.fight.active():
				await _do("attack", t[0]["id"])
				said.append("attack " + t[0]["id"])
		if _s.fight.active() and not _s.fight.police_waiting():
			await _do("end")
			said.append("end")
	return said


func _do(what: String, value: String = "") -> void:
	_s.order(what, value)
	var guard := 0
	while _s.busy and guard < 6000:
		guard += 1
		_s._rush = 40.0
		await get_tree().process_frame
	if guard >= 6000:
		check("the picture always ends", false, what)


func _test_same_fight() -> void:
	var told: Array = []
	for asked in ["old", "new"]:
		await _open(asked)
		var said := await _play()
		told.append([said, var_to_str(_s.fight.b)])
		check("%s: the fight comes to an end" % asked, not _s.fight.active() and said.size() > 4, str(said.size()))
		await _frames(4)
		check("%s: and says how it ended" % asked, _s._modal != null)
		if asked == "new":
			await _all_clear("after a whole fight")
	check("the same orders were given", told[0][0] == told[1][0], str(told[0][0].size()) + " / " + str(told[1][0].size()))
	check("a fight ends the same way whoever stands in it", told[0][1] == told[1][1])
	_done += 1


## The picture has let go of everybody.
func _all_clear(when: String) -> void:
	check("%s: the board is back" % when, _s._focus.is_empty())
	await get_tree().create_timer(0.6).timeout  # the light comes back up, it does not jump
	check("%s: nobody is left in the dark" % when, _actors().all(func(a): return a.dim < 0.02), str(_actors().map(func(a): return a.dim)))
	check("%s: everybody has their ring" % when, _actors().all(func(a): return a.ring_shown))
	check("%s: nobody is held" % when, _actors().all(func(a): return not a.held() and not a.stays))
	check("%s: nothing is left in the air" % when, _s._staging._bursts.is_empty() and _s._staging._flying.is_empty())
	var off: Array = NightRules.units(_s.fight.b).filter(func(u): return (u["alive"] and not u["evacuated"] and _s._actors[u["id"]].visible
		and _s._actors[u["id"]].position.distance_to(NightPlace.cell_to_world(u["cell"])) > 0.6))
	check("%s: everybody stands on their own cell" % when, off.is_empty(), str(off.map(func(u): return [u["name"], u["cell"], _s._actors[u["id"]].position])))


# ── one blow, one shot ─────────────────────────────────────────────────────

func _stand(weapon: String, cell: String) -> Dictionary:
	var us := _s.fight.selected()
	var them: Dictionary = _s.fight.b["enemies"][0]
	us["cell"] = "2,3"
	us["equipment"] = weapon
	us["ammo"] = 6
	us["max_ammo"] = 6
	them["cell"] = cell
	_s.fight.b["accuracy"] = {"baseball-bat": 100, "folding-knife": 100, "first-handgun": 100}
	_s._put_people()
	_s._sync()
	_s.refresh()
	return them


## Give an order and write down what the camera and the pair did meanwhile.
func _watch(them: Dictionary) -> Dictionary:
	var us: String = _s.fight.selected()["id"]
	var seen := {"kinds": [], "strongest": 0.0, "dimmed": false, "nearest": INF, "start": _s._camera.size, "tightest": INF, "modes": []}
	Sound.played.clear()
	_s.order("attack", them["id"])
	var guard := 0
	while _s.busy and guard < 6000:
		guard += 1
		await get_tree().process_frame
		if not _s._focus.is_empty():
			if not seen["kinds"].has(_s._focus["kind"]):
				seen["kinds"].append(_s._focus["kind"])
			seen["strongest"] = maxf(seen["strongest"], _s._focus["strength"])
			seen["dimmed"] = seen["dimmed"] or _actors().any(func(a): return a.dim > 0.5)
		seen["tightest"] = minf(seen["tightest"], _s._camera.size)
		var b: NightPerson = _s._actors[them["id"]]
		if not seen["modes"].has(b.current_mode()):
			seen["modes"].append(b.current_mode())
		var a: NightPerson = _s._actors[us]
		if a.current_mode() == "strike":
			seen["nearest"] = minf(seen["nearest"], a.tip().distance_to(b.position + Vector3(0, a.tip().y, 0)))
	return seen


func _test_a_blow() -> void:
	await _open("new")
	var them := _stand("baseball-bat", "2,4")
	var hp: int = them["hp"]
	var guard: int = them["guard"]
	var seen := await _watch(them)
	check("a blow gets a close view", seen["kinds"] == ["blow"] and seen["strongest"] >= 0.99, str(seen))
	check("  closer than the board", seen["tightest"] < seen["start"] * 0.75, "%s of %s" % [seen["tightest"], seen["start"]])
	check("  with everybody else in the dark", seen["dimmed"])
	check("  and the bat gets to the one it is meant for", seen["nearest"] < 0.45, str(seen["nearest"]))
	check("  who feels it", seen["modes"].has("hit") or seen["modes"].has("block") or seen["modes"].has("brace"), str(seen["modes"]))
	check("  and pays for it by the rules", them["hp"] < hp or them["guard"] < guard)
	check("  and it is heard", Array(Sound.played).any(func(s): return String(s).begins_with("fight-")), str(Sound.played))
	await _all_clear("after a blow")
	_s.close_views = false
	them["hp"] = 4
	_s.fight.b["acted"].clear()
	seen = await _watch(them)
	check("with close views off the camera stays where it is", seen["kinds"].is_empty(), str(seen["kinds"]))
	await _all_clear("without the close view")
	_s.close_views = true
	_done += 1


func _test_a_shot() -> void:
	await _open("new")
	var cell: String = ["3,6", "3,5", "2,5"].filter(func(c): return not _s.fight.b["cover"].has(c))[0]
	var them := _stand("first-handgun", cell)
	them["hp"] = 1
	them["guard"] = 0
	var seen := await _watch(them)
	check("a shot is two pictures, one end each", seen["kinds"] == ["solo"] and seen["strongest"] >= 0.99, str(seen))
	check("  and whoever is hit goes down", not them["alive"] and seen["modes"].has("down"), str(seen["modes"]))
	check("  and it is a shot that is heard", Sound.played.has("fight-shot"), str(Sound.played))
	await _all_clear("after a shot")
	_done += 1
