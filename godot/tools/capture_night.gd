extends Node
## Render a Night Shift fight so it can be LOOKED at: before it starts, resting,
## showing a move, showing a blow, mid-blow, the police question and the end.
##
##   PIRITORI_SHOT_DIR      where the PNGs go
##   PIRITORI_SHOT_SIZE     desktop (default), phone, or phone-wide
##   PIRITORI_SHOT_LANG     en, fi or ja
##   PIRITORI_SHOT_KIT      courtyard, yard, park, street or quay
##   PIRITORI_SHOT_GOAL     fight (default) or getaway
##   PIRITORI_SHOT_DEVICE   keys (default), pad or touch

const SIZES := {"desktop": Vector2i(1366, 768), "phone": Vector2i(1079, 2047), "phone-wide": Vector2i(2047, 1079)}

var _dir := "user://"
var _tag := ""
var _s: NightBattle


func _env(key: String, fallback: String) -> String:
	var v := OS.get_environment("PIRITORI_SHOT_" + key)
	return fallback if v == "" else v


func _ready() -> void:
	_dir = _env("DIR", "user://")
	Loc.set_language(_env("LANG", "en"))
	var want := _env("SIZE", "desktop")
	var kit := _env("KIT", "courtyard")
	await get_tree().process_frame
	get_window().size = SIZES[want]
	# The two phone sizes are a Pixel's, which has 2.625 pixels to a point.
	NightBattle.screen_scale = 1.0 if want == "desktop" else 2.625
	_tag = "%s-%s-%s" % [kit, want, _env("LANG", "en")]
	GameState.new_campaign()
	for id in ["crew-slot-runner", "crew-slot-watcher"]:
		GameState.apply_effect("recruit:" + id)
	var battle := NightOuting.stage_mission(ContentRegistry.battle("battle-karhupuisto-2v2"))
	battle["place"]["kit"] = kit
	var config := NightOuting.config("mission", "shot", battle, GameState.fighters().slice(0, 3), _env("GOAL", "fight"), "7")
	config["outing"]["heat"] = 2
	_s = NightBattle.new()
	_s.theme = PiritoriChrome.theme()
	_s.set_anchors_preset(Control.PRESET_FULL_RECT)
	get_tree().root.add_child(_s)
	await get_tree().process_frame
	_s.begin(config)
	_s._device = _env("DEVICE", "keys")
	await _shot("1-brief")
	_s._close_ask()
	await _shot("2-board")
	# A move toward them: the cell that brings the most rivals into reach.
	var u := _s.fight.selected()
	var best := ""
	var most := -1
	for cell in NightRules.routes(_s.fight.b, u):
		var n: int = NightRules.targets(_s.fight.b, u, cell).size() * 100 + NightRules.xy(cell).y
		if n > most and cell != u["cell"]:
			most = n
			best = cell
	_s._cursor = NightRules.xy(best)
	_s.refresh()
	await _shot("3-move")
	await _s.order("move", best)
	# Rounds go by with everybody walking in, until there is a blow to show.
	var guard := 0
	while guard < 12 and _s.fight.active() and _s._modal == null:
		guard += 1
		var hit := false
		for p in _s.fight.b["players"]:
			if not p["alive"] or _s.fight.b["acted"].has(p["id"]):
				continue
			_s.order("select", p["id"])
			var t := NightRules.targets(_s.fight.b, p, p["cell"])
			if not t.is_empty():
				_s._cursor = NightRules.xy(t[0]["cell"])
				_s.refresh()
				await _shot("4-blow")
				_s.order("attack", t[0]["id"])
				await get_tree().create_timer(0.55).timeout
				await _shot("5-mid", 0)
				while _s.busy:
					await get_tree().process_frame
				hit = true
				break
		if hit:
			break
		await _s.order("end")
	await _shot("6-after")
	guard = 0
	while guard < 14 and _s.fight.active() and _s._modal == null:
		guard += 1
		_s._rush = 8.0
		await _s.order("end")
	if _s._modal != null:
		await _shot("7-question")
	if _s.fight.active():
		_s._close_ask()
		if _s.fight.police_waiting():
			await _s.order("police", "BACK_OFF")
		else:
			await _s.order("withdraw")
	await _shot("8-end")
	get_tree().quit()


func _shot(what: String, settle := 6) -> void:
	for i in settle:
		await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var path := _dir.path_join("night-%s-%s.png" % [_tag, what])
	get_viewport().get_texture().get_image().save_png(path)
	print("wrote ", path)
