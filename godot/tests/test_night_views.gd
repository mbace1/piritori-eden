extends Node
## Where the camera stands, held to the web's own cameras
## (`tools/night-view-vectors.mjs`), and what a view must be whatever the numbers.

const VECTORS := "res://tests/fixtures/night-views-web.json"
## The vectors are written to a hundredth of a millimetre, and Godot keeps its
## vectors in single precision: a tenth of a millimetre is as close as that goes.
const CLOSE := 0.0002

var _ok := 0
var _fail := 0


func check(what: String, ok: bool, detail: String = "") -> void:
	if ok:
		_ok += 1
	else:
		_fail += 1
		print("  FAIL %s   %s" % [what, detail])


func _ready() -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(VECTORS))
	var worst := 0.0
	var where := ""
	for c: Dictionary in data["people"]:
		var size := Vector2(c["size"][0], c["size"][1])
		var points := (c["points"] as Array).map(_v3)
		var first := NightViews.people(points, size, c["angle"], c["zoom"])
		var later := NightViews.people(points.slice(1), size, c["angle"], c["zoom"], first, 0.3)
		for pair: Array in [[first, c["view"], "people"], [later, c["later"], "people, a moment later"]]:
			var off := _apart(pair[0], pair[1])
			if off > worst:
				worst = off
				where = "%s %s %s" % [pair[2], c["size"], c["angle"]]
	check("the planning view stands where the web's does", worst < CLOSE, "%.5f m at %s" % [worst, where])
	var people := worst
	worst = 0.0
	for c: Dictionary in data["close"]:
		var size := Vector2(c["size"][0], c["size"][1])
		var from := _v3(c["from"])
		var to := _v3(c["to"])
		var way := ((to - from) * Vector3(1, 0, 1)).normalized()
		var fall := way if c["falls"] else Vector3.ZERO
		for pair: Array in [[NightViews.blow(from, to, fall, size, c["angle"], c["turn"]), c["blow"], "blow"],
				[NightViews.solo(to, -way, way, fall, size, c["angle"], c["turn"]), c["solo"], "solo"]]:
			var off := _apart(pair[0], pair[1])
			if off > worst:
				worst = off
				where = "%s %s %s" % [pair[2], c["size"], c["from"]]
	check("the close views stand where the web's do", worst < CLOSE, "%.5f m at %s" % [worst, where])

	# A camera given a view shows exactly that view, and says so when asked.
	var camera := Camera3D.new()
	add_child(camera)
	var a := NightViews.people([Vector3(1, 0, 2)], Vector2(900, 500), 0.65, 1.0)
	var b := NightViews.blow(Vector3(1, 0, 2), Vector3(1, 0, 1), Vector3.ZERO, Vector2(900, 500), 0.65)
	NightViews.apply(camera, b)
	check("a camera holds the view it is given", _apart(NightViews.of(camera), {"at": _a3(b["at"]), "turn": _q4(b["turn"]), "centre": [b["centre"].x, b["centre"].y], "span": b["span"]}) < CLOSE)
	check("a blend starts at one view and ends at the other", NightViews.blend(a, b, 0.0) == a and is_equal_approx(NightViews.blend(a, b, 1.0)["span"], b["span"]) and NightViews.blend(a, {}, 0.7) == a)
	# The two people never swap sides of the picture, whatever is in the way.
	var swaps := 0
	for degrees in NightViews.SPIN:
		var v := NightViews.blow(Vector3(1, 0, 2), Vector3(1, 0, 1), Vector3.ZERO, Vector2(900, 500), 0.65, deg_to_rad(degrees))
		if (Vector3(0, 0, 1)).dot(v["turn"].x) * (Vector3(0, 0, 1)).dot(b["turn"].x) <= 0.0:
			swaps += 1
	check("no swing makes the two people swap sides", swaps == 0, str(swaps))
	# The first clear way round is taken, else the least hidden.
	var turns := [0]
	var clear := NightViews.clear_turn(func(t): return {"t": t}, func(v): return 0.0 if v["t"] < -0.5 else 3.0)
	check("a view swings only as far as it must", is_equal_approx(rad_to_deg(clear), -34.0), str(rad_to_deg(clear)))
	check("and stays put when nothing helps", NightViews.clear_turn(func(t): return {"t": t}, func(_v): return 2.0) == 0.0, str(turns))
	check("two people on one spot have no close view", NightViews.blow(Vector3.ONE, Vector3.ONE, Vector3.ZERO, Vector2(900, 500), 0.65).is_empty())
	print("NIGHT VIEWS %s: %d checks, %d failed (worst %.6f m planning, %.6f m close)." % ["OK" if _fail == 0 else "FAIL", _ok + _fail, _fail, people, worst])
	get_tree().quit(1 if _fail > 0 else 0)


func _apart(mine: Dictionary, web: Dictionary) -> float:
	var q := Quaternion(web["turn"][0], web["turn"][1], web["turn"][2], web["turn"][3])
	var turn := Basis(q)
	var off := (mine["at"] as Vector3).distance_to(_v3(web["at"]))
	for i in 3:
		off = maxf(off, (mine["turn"] as Basis)[i].distance_to(turn[i]))
	off = maxf(off, (mine["centre"] as Vector2).distance_to(Vector2(web["centre"][0], web["centre"][1])))
	return maxf(off, absf(mine["span"] - web["span"]))


func _v3(a: Array) -> Vector3:
	return Vector3(a[0], a[1], a[2])


func _a3(v: Vector3) -> Array:
	return [v.x, v.y, v.z]


func _q4(b: Basis) -> Array:
	var q := b.get_rotation_quaternion()
	return [q.x, q.y, q.z, q.w]
