extends Node
## The Night Shift fight as somebody plays it: every order here is a real key,
## pad button, mouse or finger event, and what is checked is what is on screen.
## `test_night` proves the rules; this proves the scene obeys them, shows what
## it is about to do, and hands the result back to the campaign.

var _fail := 0
var _ok := 0
## A script error ends the function it is in and nothing else, so a test that
## stopped half way would look like one that passed. Each says when it is done.
var _done := 0
var _s: NightBattle
var _ended: NightFight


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
		print("NIGHT UI FAIL: timed out")
		get_tree().quit(1))
	add_child(bail)
	bail.start()
	await get_tree().process_frame
	Loc.set_language("en")
	get_tree().root.size = Vector2i(1366, 768)
	_test_bridge()
	_test_doors()
	await _test_board()
	await _test_devices()
	await _test_whole_fight()
	await _test_in_the_game()
	check("every part of this test ran to its end", _done == 6, str(_done))
	print("NIGHT UI %s: %d checks, %d failed." % ["OK" if _fail == 0 else "FAIL", _ok + _fail, _fail])
	get_tree().quit(1 if _fail > 0 else 0)


# ── inside the game ─────────────────────────────────────────────────────────

## The fight as the game opens it, at the sizes it is played at. On its own it
## has the whole window from its first frame; in the game it is handed its size
## later, and the first question once stayed a strip with its button off screen.
func _test_in_the_game() -> void:
	var web := get_tree().root
	for probe in [Vector2i(390, 844), Vector2i(844, 390), Vector2i(1366, 768), Vector2i(1920, 1080)]:
		web.size = probe
		GameState.new_campaign()
		GameState.arrival_due = false
		var shell: Control = load("res://scenes/app_shell.tscn").instantiate()
		add_child(shell)
		await get_tree().process_frame
		shell._show_battle("battle-courtyard-3v3")
		for i in 8:
			await get_tree().process_frame
		var found: Array = shell.find_children("*", "", true, false).filter(func(n): return n is NightBattle)
		var name := "%dx%d" % [probe.x, probe.y]
		check("%s: a real fight opens Night Shift" % name, found.size() == 1)
		if found.size() == 1:
			var night: NightBattle = found[0]
			var room := night.get_global_rect()
			var card: Rect2 = night._lines_box.get_parent().get_parent().get_global_rect()
			check("%s: the first question is as wide as the screen allows" % name, card.size.x >= minf(room.size.x * 0.8, 500.0), "%s in %s" % [card, room])
			check("%s: it fits on the screen" % name, room.grow(1.0).encloses(card), "%s in %s" % [card, room])
			var go: Button = night._modal.find_children("*", "Button", true, false)[0]
			check("%s: and so does the button that starts the fight" % name, room.encloses(go.get_global_rect()) and get_viewport().gui_get_focus_owner() == go, str(go.get_global_rect()))
			check("%s: words are never squeezed to one line of room" % name, night._lines_box.size.y >= 60.0 * night._s, str(night._lines_box.size))
			go.pressed.emit()
			for i in 4:
				await get_tree().process_frame
			check("%s: the fight can be played" % name, night._modal == null and night._screen.size.y >= room.size.y * 0.55 and room.size.y > shell.size.y * 0.95, "%s of %s" % [night._screen.size, room.size])
			for b in night._buttons.values():
				if b.visible:
					check("%s: %s is on the screen" % [name, b.text], room.grow(1.0).encloses(b.get_global_rect()), str(b.get_global_rect()))
		shell.queue_free()
		await get_tree().process_frame
	web.size = Vector2i(1366, 768)
	_done += 1


# ── between the campaign and the fight ─────────────────────────────────────

func _campaign(hired: Array = ["crew-slot-runner", "crew-slot-watcher"]) -> void:
	GameState.new_campaign()
	for id in hired:
		GameState.apply_effect("recruit:" + id)


func _config(goal: String = "fight", heat: int = 0) -> Dictionary:
	var staged := NightOuting.stage_mission(ContentRegistry.battle("battle-karhupuisto-2v2"))
	var c := NightOuting.config("mission", "test", staged, GameState.fighters().slice(0, 3), goal, "7")
	c["outing"]["heat"] = heat
	return c


## Every door that can turn into a fight, set up here and by the web (the same
## campaign: `port/night-vectors.mjs` `doorConfig`): the same people go in with
## the same things in their hands, against the same rivals in the same cells.
## Not the names: this build has always had its own generator for people.
func _test_doors() -> void:
	var path := ProjectSettings.globalize_path("res://").path_join("../port/vectors/night.json").simplify_path()
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	var n := 0
	var wrong: Array = []
	for run in data["runs"]:
		if not String(run["name"]).begins_with("door-"):
			continue
		n += 1
		var web: Dictionary = run["config"]["outing"]
		var heat := int(web["heat"])
		var door := String(run["name"]).trim_prefix("door-").trim_suffix("-h%d" % heat)
		var t := PiritoriDoors.template_of(door)
		_campaign(["crew-slot-runner", "crew-slot-muscle"])
		GameState.block_index = 15
		var anchor := String((t.get("anchors", []) + ["torkkelinmaki"])[0])
		GameState.local_pressure[anchor] = GameState.PRESSURE_LADDER[heat]
		var battle := ContentRegistry.battle(String(t["fight"]["battle"]))
		var encounter := {"id": "door-15-" + door, "door": door, "anchor_override_id": anchor}
		var avoid: Array = run["config"]["crew"].map(func(p): return p["name"])
		var staged := PiritoriPlaces.stage_fight(battle, PiritoriPlaces.door_fight_stage(encounter, t), avoid)
		var c := NightOuting.config("door", encounter["id"], staged,
			GameState.fighters().slice(0, int(battle["player_deployed"])), String(t["fight"].get("goal", "")),
			String(run["config"]["id"]).get_slice("-", 1))
		if c["id"] != run["config"]["id"]:
			wrong.append("%s id %s, web %s" % [run["name"], c["id"], run["config"]["id"]])
		for k in ["goal", "heat", "place", "wayOut", "side"]:
			if str(c["outing"][k]) != str(int(web[k]) if k == "heat" else web[k]):
				wrong.append("%s %s: %s, web %s" % [run["name"], k, c["outing"][k], web[k]])
		for i in web["rivals"].size():
			for k in web["rivals"][i]:
				if k == "name":
					continue
				if str(c["outing"]["rivals"][i][k]) != str(web["rivals"][i][k]):
					wrong.append("%s rival %d %s: %s, web %s" % [run["name"], i, k, c["outing"]["rivals"][i][k], web["rivals"][i][k]])
		for i in run["config"]["crew"].size():
			var mine: Dictionary = c["crew"][i]
			var theirs: Dictionary = run["config"]["crew"][i]
			for k in ["id", "role", "equipment", "kit", "color", "appearanceSeed"]:
				if str(mine[k]) != str(int(theirs[k]) if theirs[k] is float else theirs[k]):
					wrong.append("%s crew %d %s: %s, web %s" % [run["name"], i, k, mine[k], theirs[k]])
	check("all %d door fights start as they do on the web" % n, n == 27 and wrong.is_empty(), "\n    " + "\n    ".join(wrong.slice(0, 12)))
	_done += 1


func _test_bridge() -> void:
	_campaign()
	GameState.local_pressure["karhupuisto"] = "hostile"
	check("the hottest a place gets is 3 of 6", NightOuting.heat_at("karhupuisto") == 3)
	GameState.local_pressure["karhupuisto"] = "raised"
	var c := _config()
	c["outing"]["heat"] = NightOuting.heat_at("karhupuisto")
	check("Aatami and two hired people go in", c["crew"].size() == 3 and c["crew"][0]["id"] == "aatami", str(c["crew"].map(func(p): return p["id"])))
	check("the rivals are the battle's own people", c["outing"]["rivals"].size() == 2 and c["outing"]["rivals"][0]["name"] != "")
	check("it is fought at the battle's own place", c["outing"]["anchor"] == "karhupuisto" and c["outing"]["kit"] in NightOuting.PLACES, str(c["outing"]))
	var f := NightFight.new(c, "aatami")
	check("the place's heat is the fight's", f.b["mission"]["heat"] == 2)

	# One of each ending, on the real record.
	var ids: Array = c["crew"].map(func(p): return p["id"])
	var p: Array = f.b["players"]
	p[0]["alive"] = false
	p[0]["was_down"] = true
	p[1]["taken"] = true
	p[1]["alive"] = false
	p[2]["alive"] = false
	var got: Array = NightOuting.changes(f).map(func(x): return x["effect"])
	check("Aatami is carried out, never left; the others are taken and missing", got == ["carried", "arrested", "missing"], str(got))
	NightOuting.settle(f, c["outing"])
	check("the arrested one is off the crew", GameState.arrested_crew.has(ids[1]) and not GameState.roster.has(ids[1]))
	check("the missing one is off the crew and remembered", GameState.missing_crew.has(ids[2]) and not GameState.roster.has(ids[2])
		and GameState.meets_all(["missing-crew>=1"]))
	check("the place remembers", int(GameState.fought_places[c["outing"]["kit"]]["fights"]) == 1 and GameState.fought_places[c["outing"]["kit"]]["hurt"])
	var saved: Dictionary = GameState.to_dict()
	GameState.new_campaign()
	check("a new game has nobody missing", GameState.missing_crew.is_empty() and GameState.fought_places.is_empty())
	GameState.from_dict(saved)
	check("a saved game keeps who is missing", GameState.missing_crew.has(ids[2]))
	GameState.apply_effect("rescue:missing")
	check("and the way home brings them back", GameState.roster.has(ids[2]) and GameState.missing_crew.is_empty())

	# Loot: off the ones who went down, never off the ones who ran, only on a win.
	var g := NightFight.new(c, "aatami")
	g.b["result"] = "win"
	g.b["enemies"][0]["alive"] = false
	g.b["enemies"][1]["alive"] = false
	g.b["enemies"][1]["fled"] = true
	var carried: String = c["outing"]["rivals"][0]["carries"]
	var want := 1 if String(GameState._equipment(carried).get("kind", "")) == "weapon" else 0
	check("a win takes the weapon of the one who went down", NightOuting.spoils(g, c["outing"]).size() == want, carried)
	g.b["result"] = "withdraw"
	check("pulling out takes nothing", NightOuting.spoils(g, c["outing"]).is_empty() and NightOuting.outcome(g) == "partial")
	_done += 1


# ── the scene ──────────────────────────────────────────────────────────────

func _open(goal: String = "fight", heat: int = 0) -> void:
	if _s != null:
		_s.queue_free()
		await get_tree().process_frame
	_campaign()
	_ended = null
	_s = NightBattle.new()
	_s.theme = PiritoriChrome.theme()
	get_tree().root.add_child(_s)
	await get_tree().process_frame
	_s.begin(_config(goal, heat))
	_s.battle_finished.connect(func(f): _ended = f)
	await _frames(4)


func _frames(n: int) -> void:
	for i in n:
		await get_tree().process_frame


func _settled() -> void:
	var guard := 0
	while _s.busy and guard < 4000:
		guard += 1
		_s._rush = 40.0
		await get_tree().process_frame
	await _frames(2)


func _key(code: Key) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = code
		e.physical_keycode = code
		e.pressed = down
		get_viewport().push_input(e)
	await _frames(2)


func _pad(button: JoyButton) -> void:
	for down in [true, false]:
		var e := InputEventJoypadButton.new()
		e.button_index = button
		e.pressed = down
		get_viewport().push_input(e)
	await _frames(2)


func _click(at: Vector2, finger: bool = false) -> void:
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.position = at
		e.global_position = at
		e.pressed = down
		if finger:
			e.device = InputEvent.DEVICE_ID_EMULATION
		get_viewport().push_input(e, true)
	await _frames(2)


func _at(cell: String) -> Vector2:
	return _s.global_position + _s._screen.position + _s._to_screen(NightPlace.cell_to_world(cell))


func _buttons() -> Array:
	return _s.find_children("*", "Button", true, false).filter(func(x): return x.is_visible_in_tree())


func _test_board() -> void:
	await _open()
	var rust := NightActor._rgb(NightActor.COAT_OPPONENT)
	check("the rivals wear rust, as on the web, and nobody on your side does", _s.fight.b["enemies"].all(func(u): return _s._actors[u["id"]]._paints[0] == rust)
		and _s.fight.b["players"].all(func(u): return _s._actors[u["id"]]._paints[0] != rust))
	check("it opens on what this fight is", _s._modal != null)
	await _key(KEY_UP)
	check("nothing on the board moves behind the brief", _s._cursor == NightRules.xy(_s.fight.selected()["cell"]))
	await _key(KEY_ENTER)
	check("Enter goes in", _s._modal == null)
	var view := _s.get_viewport_rect()
	for u in NightRules.units(_s.fight.b):
		var p := _at(u["cell"])
		check("%s stands on the screen" % u["name"], view.has_point(p) and p.y > _s._top.size.y and p.y < _s._dock.position.y, str(p))
	for b in _buttons():
		check("%s fits and can be pressed" % b.text, view.encloses(b.get_global_rect()) and b.size.y >= 44.0 and b.get_minimum_size().x <= b.size.x + 1.0, str(b.get_global_rect()))
	check("each rival's plan is over their head", _s._tag_rects.size() == 5, str(_s._tag_rects.keys()))
	# The cursor is the preview: going somewhere says what it costs first.
	var u := _s.fight.selected()
	var before: String = u["cell"]
	var cell: String = NightRules.routes(_s.fight.b, u).keys().filter(func(c): return c != before)[0]
	_s._cursor = NightRules.xy(cell)
	_s.refresh()
	check("a cell in reach offers the move and its danger", _s.intent()["type"] == "move" and _s._say.text.contains("Steps:"), _s._say.text)
	check("  and nothing has happened yet", u["cell"] == before and _s.fight.history.is_empty())
	# Every cell on the board says something, and says yes only if the rules do.
	var wrong: Array = []
	for x in NightRules.LANES:
		for y in NightRules.ROWS:
			_s._cursor = Vector2i(x, y)
			var want := _s.intent()
			if String(want["say"]) == "":
				wrong.append("%d,%d silent" % [x, y])
			if want["type"] == "move" and not NightRules.routes(_s.fight.b, u).has("%d,%d" % [x, y]):
				wrong.append("%d,%d not legal" % [x, y])
	check("every cell says what it would do, or why not", wrong.is_empty(), str(wrong))
	_done += 1


func _test_devices() -> void:
	# Keys: the cursor moves one cell for one press, in the direction pressed.
	await _open()
	await _key(KEY_ENTER)
	for dir in [[KEY_UP, Vector2.UP], [KEY_DOWN, Vector2.DOWN], [KEY_LEFT, Vector2.LEFT], [KEY_RIGHT, Vector2.RIGHT]]:
		_s._cursor = Vector2i(3, 3)
		_s.refresh()
		var from := _at("3,3")
		await _key(dir[0])
		var d := _at(NightRules.key(_s._cursor)) - from
		check("one press is one cell, that way on the screen", (_s._cursor - Vector2i(3, 3)).length_squared() == 1 and d.dot(dir[1]) > 0.0, "%s → %s" % [dir[1], d])
	var first: String = _s.fight.b["selected"]
	await _key(KEY_TAB)
	check("Tab goes to the next of yours", _s.fight.b["selected"] != first)
	await _key(KEY_B)
	await _settled()
	check("B braces", _s.fight.b["log"].size() > 0 and _s.fight.history.any(func(h): return h["type"] == "brace"), str(_s.fight.history))

	# The pad: the same board, and the buttons now show the pad's faces.
	await _open()
	await _pad(JOY_BUTTON_A)
	check("A goes in", _s._modal == null)
	await _pad(JOY_BUTTON_DPAD_UP)
	check("the d-pad moves the cursor and the hints become the pad's", _s._device == "pad" and _s._buttons["do"]._hint() is int)
	var u := _s.fight.selected()
	var to: String = NightRules.routes(_s.fight.b, u).keys().filter(func(c): return c != u["cell"])[0]
	_s._cursor = NightRules.xy(to)
	_s.refresh()
	await _pad(JOY_BUTTON_A)
	await _settled()
	check("A goes where the cursor is", u["cell"] == to, "%s, wanted %s" % [u["cell"], to])
	var had: String = _s.fight.b["selected"]
	await _pad(JOY_BUTTON_RIGHT_SHOULDER)
	check("RB goes to the next of yours", _s.fight.b["selected"] != had)
	await _pad(JOY_BUTTON_LEFT_SHOULDER)
	check("LB goes to a rival", _s._unit_at(_s._cell()).get("side", "") == "opponent")
	await _pad(JOY_BUTTON_B)
	check("B comes back to yours", _s._cell() == _s.fight.selected()["cell"])
	await _pad(JOY_BUTTON_START)
	check("Start asks once when somebody can still act", _s.fight.b["round"] == 1 and _s._say.text.begins_with("Still able"), _s._say.text)
	# Lit means dark words, so the ground has to be the light one. It once was not,
	# and the button read as switched off just when it was asked for.
	var lit: NightButton = _s._buttons["end"]
	var ground: Color = (lit.get_theme_stylebox("normal") as StyleBoxFlat).bg_color
	var ink: Color = lit.get_theme_color("font_color")
	check("and the button it asks for can be read", absf(ground.get_luminance() - ink.get_luminance()) > 0.3, "%s on %s" % [ink.to_html(), ground.to_html()])
	await _pad(JOY_BUTTON_START)
	await _settled()
	check("  and ends the round the second time", _s.fight.b["round"] == 2)
	await _pad(JOY_BUTTON_BACK)
	check("Select asks before pulling out", _s._modal != null and _s.fight.active())
	await _pad(JOY_BUTTON_A)
	check("  and staying is the first answer", _s._modal == null and _s.fight.active())
	await _pad(JOY_BUTTON_BACK)
	await _pad(JOY_BUTTON_B)
	check("  and so is B", _s._modal == null and _s.fight.active())

	# A finger: the first tap shows, the second does.
	await _open()
	await _click(_buttons().filter(func(b): return b.text == "Go in")[0].get_global_rect().get_center(), true)
	check("a tap goes in", _s._modal == null)
	u = _s.fight.selected()
	to = ""
	for c in NightRules.routes(_s.fight.b, u):
		if c != u["cell"] and _s._pick(_at(c) - _s.global_position) == NightRules.xy(c):
			to = c
	check("a free cell can be tapped", to != "")
	await _click(_at(to), true)
	check("the first tap shows the move and does nothing", _s._cell() == to and u["cell"] != to and _s._device == "touch")
	await _click(_at(to), true)
	await _settled()
	check("the second tap goes", u["cell"] == to)
	# A mouse has already shown it by hovering, so one click does it.
	await _open()
	await _key(KEY_ENTER)
	u = _s.fight.selected()
	await _click(_at(to))
	await _settled()
	check("a click goes at once", u["cell"] == to)
	_done += 1


## A whole fight with the pad's buttons, until it is over and handed back.
func _test_whole_fight() -> void:
	for goal in ["fight", "getaway"]:
		await _open(goal, 2)
		await _pad(JOY_BUTTON_A)
		var guard := 0
		while _s.fight.active() and guard < 60:
			guard += 1
			if _s._modal != null:
				await _pad(JOY_BUTTON_A)
				await _settled()
				continue
			for p in _s.fight.b["players"]:
				if not _s.fight.active() or not p["alive"] or _s._modal != null:
					continue
				_s.order("select", p["id"])
				var close: Array = NightRules.routes(_s.fight.b, p).keys()
				var foes: Array = _s.fight.b["enemies"].filter(func(e): return e["alive"])
				var score := func(c: String) -> int:
					if goal == "getaway":
						return NightRules.xy(c).y
					return foes.map(func(e): return NightRules.distance(c, e["cell"])).min()
				close.sort_custom(func(a, c): return score.call(a) < score.call(c))
				if close[0] != p["cell"]:
					_s._cursor = NightRules.xy(close[0])
					_s.refresh()
					await _pad(JOY_BUTTON_A)
					await _settled()
				if goal == "getaway" and NightRules.xy(p["cell"]).y == 0:
					_s._cursor = NightRules.xy(p["cell"])
				else:
					await _pad(JOY_BUTTON_LEFT_SHOULDER)
				_s.refresh()
				if _s.intent()["type"] in ["attack", "extract"]:
					await _pad(JOY_BUTTON_A)
					await _settled()
			if _s.fight.active() and _s._modal == null:
				await _pad(JOY_BUTTON_START)
				if _s.fight.active() and not _s.busy:
					await _pad(JOY_BUTTON_START)
				await _settled()
		check("a %s can be played to its end on a pad" % goal, not _s.fight.active(), "round %d" % _s.fight.b["round"])
		await _frames(3)
		check("  the end is on the screen", _s._modal != null and _s.fight.b["result"] != "")
		await _pad(JOY_BUTTON_A)
		check("  and it goes back to the city with the fight", _ended == _s.fight)
		print("  %s: %s in %d rounds" % [goal, _s.fight.b["mission"]["end"], _s.fight.b["round"]])
	_done += 1


