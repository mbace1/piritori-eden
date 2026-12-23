extends Node
## Render the real people of a Night Shift fight so they can be LOOKED at: all ten
## standing, one through every kind of pose, and a few of them in a fight with
## scenery in the way. In a place's own light, from the angle the fight has.
##
##   PIRITORI_SHOT_DIR    where the pictures go
##   PIRITORI_SHOT_KIT    courtyard | street | yard | quay
##   PIRITORI_SHOT_BODY   who is shown in the poses (hired)
##   PIRITORI_SHOT_NOLINE anything: the ink as the web draws it today (`outline`)
##   PIRITORI_SHOT_SCALE  how many screen pixels to one of the page's own (1)
##
## Beside every picture goes a .json that says who stood where, doing what, and
## where the camera was. Drawn by the web from the same list, the two pictures can
## be laid side by side.

const ANGLE := 0.65
## The fight's camera looks down this much when real people are in it.
const DOWN := deg_to_rad(30.0)
## The cover the web's own courtyard fight opens with.
const COVER := {
	"0,3": {"hardBlock": true}, "5,4": {"hardBlock": true}, "2,6": {"hardBlock": true},
	"1,3": {"softBlock": true, "edge": "north"}, "4,4": {"softBlock": true, "edge": "south"},
	"3,1": {"softBlock": true, "edge": "east"}, "1,6": {"softBlock": true, "edge": "west"},
}
const ARMS: Array[String] = ["baseball-bat", "folding-knife", "first-handgun", "fists"]
## What somebody does, how far into it, and with what in hand.
const POSES := [
	["idle", 0.0, "baseball-bat"], ["walk", 0.3, "baseball-bat"], ["strike", 0.2, "baseball-bat"], ["strike", 0.44, "baseball-bat"], ["strike", 0.7, "baseball-bat"],
	["strike", 0.44, "folding-knife"], ["strike", 0.44, "fists"], ["shoot", 0.24, "first-handgun"], ["reload", 0.5, "first-handgun"], ["brace", 0.5, "baseball-bat"],
	["hit", 0.44, "baseball-bat"], ["dodge", 0.44, "baseball-bat"], ["cover", 1.0, "baseball-bat"], ["item", 0.5, "baseball-bat"], ["talk", 0.5, "baseball-bat"],
	["calm", 0.0, "baseball-bat"], ["down", 0.25, "baseball-bat"], ["down", 0.5, "baseball-bat"], ["down", 1.0, "baseball-bat"], ["rise", 0.5, "baseball-bat"],
]

var _view: SubViewport
var _camera: Camera3D
var _place: NightPlace


func _ready() -> void:
	var out := OS.get_environment("PIRITORI_SHOT_DIR")
	if out == "":
		out = "user://"
	var kit := OS.get_environment("PIRITORI_SHOT_KIT")
	if kit == "":
		kit = "courtyard"
	var body := OS.get_environment("PIRITORI_SHOT_BODY")
	if body == "":
		body = "hired"
	if OS.get_environment("PIRITORI_SHOT_SCALE") != "":
		NightPerson.pixel_ratio = float(OS.get_environment("PIRITORI_SHOT_SCALE"))

	NightPerson.outline = OS.get_environment("PIRITORI_SHOT_NOLINE") == ""

	await get_tree().process_frame
	_view = SubViewport.new()
	_view.msaa_3d = Viewport.MSAA_4X
	_view.positional_shadow_atlas_size = 4096
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_view)
	_camera = Camera3D.new()
	_view.add_child(_camera)
	_place = NightPlace.new()
	_place.real_people = true
	_view.add_child(_place)
	_place.build(kit, COVER)

	var stand := NightPlace.cell_to_world("3,3")
	var ten: Array = []
	for i in NightPeople.names().size():
		ten.append({"people": [_somebody(NightPeople.names()[i], ARMS[i % 4], stand, ANGLE - 0.35, i % 2 == 0)],
			"centre": stand + Vector3(0, 0.93, 0), "span": 2.5})
	await _sheet(out, "people-" + kit, kit, ten, Vector2i(320, 420), 5)

	var poses: Array = []
	for row: Array in POSES:
		var one := _somebody(body, row[2], stand, ANGLE - 0.9, true)
		one.merge({"mode": row[0], "t": row[1]}, true)
		poses.append({"people": [one], "centre": stand + Vector3(0, 0.8, 0), "span": 3.0})
	await _sheet(out, "poses-%s-%s" % [body, kit], kit, poses, Vector2i(360, 360), 5)

	# A fight: two of them half hidden, one hit, one down, one with no part in it.
	var fight: Array = []
	for row: Array in [
		["hired", "2,3", "baseball-bat", true, PI, "strike", 0.44], ["watcher", "2,4", "folding-knife", false, 0.0, "hit", 0.44],
		["runner", "0,2", "first-handgun", true, PI, "shoot", 0.24], ["bruiser", "5,5", "baseball-bat", false, 0.0, "idle", 0.0],
		["enforcer", "2,7", "first-handgun", false, 0.0, "idle", 0.0], ["fixer", "4,2", "fists", true, PI, "down", 1.0],
		["raver", "4,5", "baseball-bat", false, 0.0, "walk", 0.3],
	]:
		var one := _somebody(row[0], row[2], NightPlace.cell_to_world(row[1]), row[4], row[3])
		one.merge({"mode": row[5], "t": row[6]}, true)
		fight.append(one)
	fight[0]["selected"] = true
	fight[6]["dim"] = 0.7
	await _sheet(out, "fight-" + kit, kit, [{"people": fight, "centre": Vector3(0, 0.7, 0), "span": 7.4}], Vector2i(1366, 768), 1)
	get_tree().quit(0)


func _somebody(body: String, equipment: String, at: Vector3, turn: float, player: bool) -> Dictionary:
	return {"id": body, "body": body, "side": "player" if player else "enemy", "equipment": equipment, "appearanceSeed": 5,
		"at": at, "turn": turn, "mode": "idle", "t": 0.0, "dim": 0.0, "selected": false}


## Every tile is a camera and the people in front of it; the sheet is `across`
## of them wide.
func _sheet(out: String, name: String, kit: String, tiles: Array, size: Vector2i, across: int) -> void:
	_view.size = size
	var sheet := Image.create_empty(size.x * across, size.y * ceili(tiles.size() / float(across)), false, Image.FORMAT_RGB8)
	for i in tiles.size():
		var tile: Dictionary = tiles[i]
		var away := Vector3(sin(ANGLE) * cos(DOWN), sin(DOWN), cos(ANGLE) * cos(DOWN)) * 15.0
		_camera.projection = Camera3D.PROJECTION_ORTHOGONAL
		_camera.size = tile["span"]
		_camera.near = 0.1
		_camera.far = 60.0
		_camera.look_at_from_position(tile["centre"] + away, tile["centre"])
		_place.cutaway(_camera)
		var there: Array[NightPerson] = []
		for one: Dictionary in tile["people"]:
			there.append(_stand(one))
		for frame in 3:
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var shot := _view.get_texture().get_image()
		shot.convert(Image.FORMAT_RGB8)
		sheet.blit_rect(shot, Rect2i(Vector2i.ZERO, size), Vector2i(i % across, i / across) * size)
		if i == 0:
			print("%s: %d draw calls with %d people" % [name, _view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME), there.size()])
		for person in there:
			person.free()
	var path := out.path_join("godot-%s.png" % name)
	sheet.save_png(path)
	var listed := func(v: Vector3) -> Array: return [v.x, v.y, v.z]
	for tile: Dictionary in tiles:
		tile["centre"] = listed.call(tile["centre"])
		for one: Dictionary in tile["people"]:
			one["at"] = listed.call(one["at"])
	FileAccess.open(path.get_basename() + ".json", FileAccess.WRITE).store_string(JSON.stringify({"name": name, "kit": kit,
		"angle": ANGLE, "down": DOWN, "size": [size.x, size.y], "across": across, "ratio": NightPerson.pixel_ratio, "tiles": tiles}))
	print("wrote ", path)


func _stand(one: Dictionary) -> NightPerson:
	var person := NightPerson.new()
	_view.add_child(person)
	person.set_process(false)
	person.setup(one)
	person.position = one["at"]
	person.rotation.y = one["turn"]
	person.stays = true
	person.calm = one["mode"] == "calm"
	person.covered = one["mode"] == "cover"
	person.play({"calm": "idle", "cover": "idle"}.get(one["mode"], one["mode"]), 1.0)
	person.advance(0.5 if one["mode"] == "cover" else 0.0)
	person.at({"calm": "idle", "cover": "idle"}.get(one["mode"], one["mode"]), one["t"])
	person.set_selected(one["selected"])
	person.dim = one["dim"]
	return person
