extends Node
## The Night Shift places gate: what scenes/night_place.gd builds, against the
## web's own numbers (web/crew-run/locations.js, web/fight-module/framing.js).
##
## It cannot see. How a place LOOKS is tools/capture_night_place.gd's picture
## beside the web's, and somebody looking at the two.

const KITS := ["courtyard", "street", "yard", "quay"]
const COVER := {
	"0,3": {"hardBlock": true, "softBlock": false}, "5,4": {"hardBlock": true, "softBlock": false},
	"1,3": {"hardBlock": false, "softBlock": true, "edge": "north"}, "4,4": {"hardBlock": false, "softBlock": true, "edge": "south"},
	"3,1": {"hardBlock": false, "softBlock": true, "edge": "east"}, "1,6": {"hardBlock": false, "softBlock": true, "edge": "west"},
}
## What the web hides, measured on its page. Its courtyard hides NOTHING where a
## fight opens (0.65) and all three walls from behind.
const WEB_HIDES := [
	["courtyard", 0.65, []], ["courtyard", 1.435, []], ["courtyard", 3.79, ["back", "left", "wing"]],
	["street", 0.65, ["across"]], ["yard", 0.65, []], ["quay", 0.65, []],
]
## The web's camera at 1366 by 768, zoom 1: angle, position, half width, top, bottom.
const WEB_CAMERA := [
	[0.65, Vector3(7.867423, 10, 10.349089), 9.551158, 6.148893, -4.590915],
	[1.435, Vector3(12.880320, 10, 1.759931), 7.344863, 4.840622, -3.418317],
	[3.79, Vector3(-7.850931, 10, -10.361606), 9.551057, 6.148834, -4.590862],
]
const SCREEN := Vector2(1366, 768)
## The board, 6 by 8 cells of 1.17 m, centred.
const BOARD := Rect2(-3.51, -4.68, 7.02, 9.36)

var _pass := 0
var _fail := 0
var _place: NightPlace
var _camera: Camera3D


func check(l: String, c: bool, d: String = "") -> void:
	if c: _pass += 1; print("  ok    %s" % l)
	else: _fail += 1; print("  FAIL  %s %s" % [l, d])


func _ready() -> void:
	var bail := Timer.new(); bail.wait_time = 60.0; bail.one_shot = true
	bail.timeout.connect(func(): print("NIGHT PLACE FAIL: timed out"); get_tree().quit(1))
	add_child(bail); bail.start()
	print("── night places ──")
	await get_tree().process_frame
	_camera = Camera3D.new()
	add_child(_camera)
	_place = NightPlace.new()
	add_child(_place)

	_cells()
	_framing()
	for kit: String in KITS:
		await _one(kit)
	_cutaways()
	_fallback()
	_marks()

	print("\n%d passed, %d failed" % [_pass, _fail])
	print("NIGHT PLACES OK" if _fail == 0 else "NIGHT PLACES FAIL")
	get_tree().quit(1 if _fail > 0 else 0)


func _cells() -> void:
	check("cell 0,0 is the near left corner", NightPlace.cell_to_world("0,0").is_equal_approx(Vector3(-2.925, 0, 4.095)), str(NightPlace.cell_to_world("0,0")))
	check("cell 5,7 is the far right corner", NightPlace.cell_to_world("5,7").is_equal_approx(Vector3(2.925, 0, -4.095)), str(NightPlace.cell_to_world("5,7")))


func _framing() -> void:
	for want: Array in WEB_CAMERA:
		NightPlace.fit_camera(_camera, SCREEN, want[0], 1.0)
		var top := _camera.v_offset + _camera.size / 2.0
		var bottom := _camera.v_offset - _camera.size / 2.0
		var right := _camera.h_offset + _camera.size * SCREEN.x / SCREEN.y / 2.0
		var off := maxf(maxf(absf(top - want[3]), absf(bottom - want[4])), maxf(absf(right - want[2]), _camera.position.distance_to(want[1])))
		check("the camera at %.3f is the web's" % want[0], off < 0.001, "off by %f" % off)
	NightPlace.fit_camera(_camera, SCREEN, 0.65, 1.0)
	var wide := _camera.size
	NightPlace.fit_camera(_camera, SCREEN, 0.65, 2.0)
	check("zoom 2 shows half as much", is_equal_approx(_camera.size, wide / 2.0))


func _one(kit: String) -> void:
	print("\n%s" % kit)
	_place.build(kit, COVER)
	await get_tree().process_frame
	check("it is the place that was asked for", _place.kit_name == kit, _place.kit_name)
	check("the kit has every motif", _place.missing.is_empty(), str(_place.missing))
	var nodes := _count(_place)
	_place.build(kit, COVER)
	check("building again replaces it", _count(_place) == nodes, "%d nodes, then %d" % [nodes, _count(_place)])

	# Every module of every run reaches a batch. Counted from the kit's own file,
	# so a mesh dropped on the way is a failure here.
	var parts := _parts_of_the_kit()
	var pieces := _place.pieces()
	var drawn := {}
	for batch: Dictionary in _place._batches:
		for lift: int in batch["lifts"]:
			drawn[lift] = int(drawn.get(lift, 0)) + 1
	var runs := _place.runs()
	check("it has runs", not runs.is_empty())
	for i in runs.size():
		var modules: Array = runs[i]["modules"]
		var want := 0
		var strays := 0
		for m in modules:
			want += int(parts.get(pieces[int(m)]["motif"], 0))
			strays += int(pieces[int(m)]["lift"] != i)
		# A lamp or a balcony on the wall comes away with it.
		for n in pieces.size():
			if pieces[n]["lift"] == i and not modules.has(n) and not modules.has(float(n)):
				want += int(parts.get(pieces[n]["motif"], 0))
		check("run %s has its %d modules" % [runs[i]["id"], modules.size()],
			not modules.is_empty() and strays == 0 and drawn.get(i, 0) == want, "drew %s of %d, %d strays" % [drawn.get(i, 0), want, strays])

	_cover(pieces)
	_board(kit, pieces)
	_lights()


## A container stands on its cell and a low wall on its edge, as the web puts them.
func _cover(pieces: Array[Dictionary]) -> void:
	var want := [["container", -2.925, 0.585], ["container", 2.925, -0.585], ["low_wall", -1.755, 0.0],
		["low_wall", 1.755, 0.0], ["low_wall", 1.17, 2.925], ["low_wall", -2.34, -2.925]]
	var stood := pieces.filter(func(p: Dictionary) -> bool: return p["cover"])
	var lost := want.filter(func(w: Array) -> bool:
		return not stood.any(func(p: Dictionary) -> bool:
			return p["motif"] == w[0] and (p["at"] as Vector3).distance_to(Vector3(w[1], 0, w[2])) < 0.02))
	check("cover stands where the fight's map says", lost.is_empty() and stood.size() == want.size(), "lost %s" % str(lost))


## Scenery may lie on the board and hang over it. It may not stand on it.
func _board(kit: String, pieces: Array[Dictionary]) -> void:
	var sizes := _sizes_of_the_kit()
	var on: Array[String] = []
	for piece in pieces:
		if not piece["cover"]:
			var box: AABB = Transform3D(Basis(Vector3.UP, piece["turn"]), piece["at"]) * (sizes[piece["motif"]] as AABB)
			if _stands_on_the_board(kit, box):
				on.append("%s at %s" % [piece["motif"], piece["at"]])
	var book: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/night-places.json"))
	var place: Dictionary = book["places"][kit]
	for b: Dictionary in place["boxes"]:
		var e: Array = b["box"]
		if _stands_on_the_board(kit, AABB(Vector3(e[0], e[2], e[4]), Vector3(e[1] - e[0], e[3] - e[2], e[5] - e[4]))):
			on.append("a %s block at %s" % [b["mat"], e])
	for p: Dictionary in place["pieces"]:
		var size := Vector3(p["size"][0], p["size"][1], p["size"][2])
		if _stands_on_the_board(kit, AABB(Vector3(p["at"][0], p["at"][1], p["at"][2]) - size / 2.0, size)):
			on.append("a %s piece at %s" % [p["mat"], p["at"]])
	for c: Dictionary in place["cylinders"]:
		var size := Vector3(c["bottom"] * 2, c["height"], c["bottom"] * 2)
		if _stands_on_the_board(kit, AABB(Vector3(c["at"][0], c["at"][1], c["at"][2]) - size / 2.0, size)):
			on.append("a %s cylinder at %s" % [c["mat"], c["at"]])
	check("nothing but cover stands on the board", on.is_empty(), str(on))


## The quay's last lane is the harbour (web v4.149): nobody stands there, so a
## bollard on the lip of it, a hand's breadth into the last dry square, is in nobody's way.
func _stands_on_the_board(kit: String, box: AABB) -> bool:
	var board := BOARD if kit != "quay" else Rect2(BOARD.position, BOARD.size - Vector2(BOARD.size.x / 6.0 + 0.12, 0))
	return box.end.y > 0.3 and box.position.y < 1.9 and Rect2(box.position.x, box.position.z, box.size.x, box.size.z).intersects(board)


## The browser build affords three spots, one point, a moon and one shadow map.
func _lights() -> void:
	var spots := _place.find_children("*", "SpotLight3D", true, false)
	var points := _place.find_children("*", "OmniLight3D", true, false)
	var moons := _place.find_children("*", "DirectionalLight3D", true, false)
	var shadows := (spots + points + moons).filter(func(l: Node) -> bool: return (l as Light3D).shadow_enabled)
	check("3 spots, 1 point, a moon, 1 shadow", spots.size() <= 3 and points.size() == 1 and moons.size() == 1 and shadows.size() == 1,
		"%d, %d, %d, %d" % [spots.size(), points.size(), moons.size(), shadows.size()])
	check("it brings its own sky", _place.find_children("*", "WorldEnvironment", true, false).size() == 1)


func _cutaways() -> void:
	print("\ncutaway")
	for row: Array in WEB_HIDES:
		_place.build(row[0], COVER)
		NightPlace.fit_camera(_camera, SCREEN, row[1], 1.0)
		_place.cutaway(_camera)
		var hidden: Array = _place.metrics()["hidden"].duplicate()
		hidden.sort()
		check("%s at %.3f hides what the web hides: %s" % [row[0], row[1], row[2]], hidden == row[2], str(hidden))
		var wrong: Array[String] = []
		for run in _place.runs():
			var plinths := run["plinths"] as Node3D
			if (run["node"] as Node3D).visible != run["shown"] or (plinths != null and plinths.visible == run["shown"]):
				wrong.append(run["id"])
		check("  and shows plinths for those alone", wrong.is_empty() and (row[2].is_empty() or _place.metrics()["plinths_shown"] > 0), str(wrong))
	for kit: String in KITS:
		_place.build(kit, COVER)
		var low := 0
		var hid := {}
		for step in 24:
			NightPlace.fit_camera(_camera, SCREEN, TAU * step / 24.0, 1.0)
			_place.cutaway(_camera)
			for run in _place.runs():
				if not run["shown"]:
					hid[run["id"]] = true
					low += int(run["low"])
		var liftable := _place.runs().filter(func(r: Dictionary) -> bool: return not r["low"])
		check("%s, all the way round: every tall run lifts and no low one does" % kit, low == 0 and hid.size() == liftable.size(),
			"%d low, lifted %s of %d" % [low, hid.keys(), liftable.size()])


func _fallback() -> void:
	print("\nfallback")
	for kit: String in ["park", "nowhere", ""]:
		_place.build(kit, {})
		check("'%s' is the courtyard" % kit, _place.kit_name == "courtyard" and _place.missing.is_empty())


func _marks() -> void:
	print("\nwhat earlier fights left")
	_place.build("courtyard", COVER)
	var clean := _count(_place)
	_place.build("courtyard", COVER, {"fights": 0, "police": false, "hurt": false})
	check("no fights, no marks", _count(_place) == clean)
	for mark: Dictionary in [{"fights": 1}, {"police": true}, {"hurt": true}]:
		_place.build("courtyard", COVER, mark)
		check("%s leaves something" % str(mark), _count(_place) > clean)


func _count(node: Node) -> int:
	var n := 1
	for child in node.get_children():
		if not child.is_queued_for_deletion():
			n += _count(child)
	return n


# ---- the kit's own file, read apart from the thing under test -----------------

func _kit() -> Node:
	return (load("res://data/night/kallio-kit-v02.glb") as PackedScene).instantiate()


func _parts_of_the_kit() -> Dictionary:
	var out := {}
	var kit := _kit()
	for motif: String in (JSON.parse_string(FileAccess.get_file_as_string("res://data/night-places.json")) as Dictionary)["motifs"]:
		var n := 0
		var top := kit.find_child(motif, true, false)
		for node: Node in [top] + (top.find_children("*", "MeshInstance3D", true, false) if top else []):
			if node is MeshInstance3D:
				n += (node as MeshInstance3D).mesh.get_surface_count()
		out[motif] = n
	kit.free()
	return out


func _sizes_of_the_kit() -> Dictionary:
	var out := {}
	var kit := _kit()
	for motif: String in (JSON.parse_string(FileAccess.get_file_as_string("res://data/night-places.json")) as Dictionary)["motifs"]:
		var top := kit.find_child(motif, true, false) as Node3D
		var box := AABB()
		var first := true
		for node: Node in [top] + top.find_children("*", "MeshInstance3D", true, false):
			if node is MeshInstance3D:
				var at := Transform3D.IDENTITY
				var up := node as Node3D
				while up != top:
					at = up.transform * at
					up = up.get_parent() as Node3D
				var part := at * (node as MeshInstance3D).mesh.get_aabb()
				box = part if first else box.merge(part)
				first = false
		out[motif] = box
	kit.free()
	return out
