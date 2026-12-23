extends Node
## Film a blow and a shot with the people on trial, so they can be LOOKED at
## frame by frame. Run with `--fixed-fps 20`, or a slow machine skips the blow:
##
##   godot --path . --fixed-fps 20 res://tools/capture_night_blows.tscn
##
##   PIRITORI_SHOT_DIR      where the PNGs go
##   PIRITORI_SHOT_SIZE     desktop (default), phone or phone-wide
##   PIRITORI_SHOT_KIT      courtyard, yard, park, street or quay
##   PIRITORI_SHOT_WHAT     bat (default), knife, gun, miss or down
##   PIRITORI_SHOT_EVERY    keep every so many frames (default 4)
##   PIRITORI_SHOT_PEOPLE   new (default) or old, the stand-ins

## The phones at half their pixels: it is the picture that is being looked at.
const SIZES := {"desktop": Vector2i(1366, 768), "phone": Vector2i(540, 1024), "phone-wide": Vector2i(1024, 540)}

var _n := 0


func _env(key: String, fallback: String) -> String:
	var v := OS.get_environment("PIRITORI_SHOT_" + key)
	return fallback if v == "" else v


func _ready() -> void:
	var what := _env("WHAT", "bat")
	var size := _env("SIZE", "desktop")
	await get_tree().process_frame
	get_window().size = SIZES[size]
	NightBattle.screen_scale = 1.0 if size == "desktop" else 1.3125
	GameState.new_campaign()
	for id in ["crew-slot-runner", "crew-slot-watcher"]:
		GameState.apply_effect("recruit:" + id)
	var battle := NightOuting.stage_mission(ContentRegistry.battle("battle-karhupuisto-2v2"))
	battle["place"]["kit"] = _env("KIT", "courtyard")
	var config := NightOuting.config("mission", "shot", battle, GameState.fighters().slice(0, 3), "fight", "7")
	DebugEntry.params["people"] = _env("PEOPLE", "new")
	var s := NightBattle.new()
	s.theme = PiritoriChrome.theme()
	s.set_anchors_preset(Control.PRESET_FULL_RECT)
	get_tree().root.add_child(s)
	await get_tree().process_frame
	s.begin(config)
	s._close_ask()
	var b: Dictionary = s.fight.b
	var us: Dictionary = s.fight.selected()
	var them: Dictionary = b["enemies"][0]
	us["cell"] = "2,3"
	them["cell"] = "2,4"
	if what == "gun":  # on open ground, two or three steps away
		them["cell"] = ["3,6", "3,5", "2,5"].filter(func(c): return not b["cover"].has(c))[0]
	b["accuracy"] = {"baseball-bat": 0 if what == "miss" else 100, "folding-knife": 100, "first-handgun": 100}
	if what == "gun":
		us["equipment"] = "first-handgun"
		us["max_ammo"] = 6
		us["ammo"] = 6
	elif what == "knife":
		us["equipment"] = "folding-knife"
	if what in ["down", "gun"]:
		them["hp"] = 1
		them["guard"] = 0
	s._put_people()
	s._sync()
	s.refresh()
	for i in 20:
		await get_tree().process_frame
	await _keep(s, what + "-board")
	s.order("attack", them["id"])
	var every := int(_env("EVERY", "4"))
	var i := 0
	while s.busy and i < 200:
		await get_tree().process_frame
		if i % every == 0:
			await _keep(s, what)
		i += 1
	for k in 12:
		await get_tree().process_frame
	await _keep(s, what + "-after")
	print("played: ", Sound.played)
	get_tree().quit()


func _keep(_s: NightBattle, name: String) -> void:
	await RenderingServer.frame_post_draw
	var path := _env("DIR", "user://").path_join("%s-%02d.png" % [name, _n])
	_n += 1
	get_viewport().get_texture().get_image().save_png(path)
	print("wrote ", path)
