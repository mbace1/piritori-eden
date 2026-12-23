extends Node
## The Night Shift figure, held to the web's.
##
## The poses come from `web/fight-module/stand-in.js` itself, through
## `tools/night-actor-vectors.mjs`. The rest asks the questions a wrong figure
## fails on a screen: is it in one piece, is it on the ground, is the weapon in
## the hand, does it get back to idle. Whether it LOOKS right is a render:
## `tools/capture_night_actor.tscn`.

const VECTORS := "res://tests/fixtures/night-actor-web.json"
const TIMED: Array[String] = ["walk", "strike", "shoot", "brace", "item", "hit",
	"duck", "rise", "talk", "reload"]
const STEP := 1.0 / 30.0
## Half a millimetre: the vectors are written to a tenth of one.
const CLOSE := 0.0005
## An elbow, a knee, a wrist, an ankle or a hip may not open by more than this.
const JOINT_GAP := 0.005
## The web's own slack: a slender build's sleeve starts up to 2.4 cm off the
## chest. The port keeps the web's numbers, so the gate allows that and no more.
const BODY_GAP := 0.03

var _pass := 0
var _fail := 0
var _ended: Array[String] = []

func check(l: String, c: bool, d: String = "") -> void:
	if c: _pass += 1; print("  ok    %s" % l)
	else: _fail += 1; print("  FAIL  %s %s" % [l, d])

func _ready() -> void:
	var bail := Timer.new(); bail.wait_time = 60.0; bail.one_shot = true
	bail.timeout.connect(func(): print("NIGHT ACTOR FAIL: timed out"); get_tree().quit(1))
	add_child(bail); bail.start()
	print("── night actor ──")

	_same_as_the_web()
	_modes_end()
	_down_holds()
	_in_one_piece()
	_walk_follows_the_feet()
	_the_rest_of_the_interface()

	print("NIGHT ACTOR: %d passed, %d failed" % [_pass, _fail])
	get_tree().quit(1 if _fail else 0)


func _same_as_the_web() -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(VECTORS))
	var worst := {"joint": 0.0, "size": 0.0, "body": 0.0, "weapon": 0.0}
	var where := {}
	var miscounted: Array = []
	for pose: Dictionary in data.poses:
		var actor := _make(data.units[int(pose.unit)])
		actor.play(pose.mode, 1.0)
		actor._elapsed = float(pose.t)
		actor._pose(float(pose.t))
		var label := "%s %s %s" % [data.units[int(pose.unit)].id, pose.mode, pose.t]
		if actor._count * 3 != pose.centers.size():
			miscounted.append(label)
			actor.free()
			continue
		var off := {"joint": 0.0, "size": 0.0, "body": 0.0, "weapon": 0.0}
		for i in actor._count:
			var s := actor._shapes[i]
			off.joint = maxf(off.joint, actor._centers[i].distance_to(_vec(pose.centers, i * 3)))
			off.size = maxf(off.size, Vector3(s.x.length(), s.y.length(), s.z.length())
				.distance_to(_vec(pose.sizes, i * 3)))
		off.body = maxf(absf(actor._body.position.y - pose.rise),
			actor._body.basis.y.distance_to(Vector3(0, cos(pose.tip), sin(pose.tip))))
		if actor._prop.visible != (pose.weapon != null):
			off.weapon = 9.0
		elif pose.weapon != null:
			var aim := Basis.from_euler(Vector3(pose.weapon[3], 0, pose.weapon[4]), EULER_ORDER_XYZ)
			off.weapon = maxf(actor._prop.position.distance_to(_vec(pose.weapon, 0)),
				maxf(actor._prop.basis.y.distance_to(aim.y), actor._prop.basis.z.distance_to(aim.z)))
		for key: String in off:
			if off[key] > worst[key]:
				worst[key] = off[key]
				where[key] = label
		actor.free()
	check("the web's body has the same parts in all %d poses" % data.poses.size(),
		miscounted.is_empty(), str(miscounted))
	for i in data.units.size():
		var actor := _make(data.units[i])
		var worn: Array = []
		for tone in actor._paints:
			if not worn.has(tone.to_rgba32() >> 8):
				worn.append(tone.to_rgba32() >> 8)
		worn.sort()
		var wanted: Array = data.colors[i].map(func(c: float) -> int: return int(c))
		check("%s wears the web's colours" % data.units[i].id, worn == wanted, "%s, web %s" % [worn, wanted])
		actor.free()
	for key: String in worst:
		check("%s matches the web" % key, worst[key] < CLOSE,
			"off by %.4f at %s" % [worst[key], where.get(key)])


func _modes_end() -> void:
	for mode in TIMED:
		var actor := _make(_unit(7))
		_run(actor, 0.2)
		_ended.clear()
		actor.play(mode, 0.5)
		var started := actor.current_mode() == mode
		_run(actor, 0.4)
		var early := not _ended.is_empty()
		_run(actor, 0.4)
		check("%s plays, ends once and is idle" % mode,
			started and not early and _ended == [mode] and actor.current_mode() == "idle",
			"started=%s early=%s ended=%s now=%s" % [started, early, _ended, actor.current_mode()])
		actor.free()
	var odd := _make(_unit(7))
	odd.play("juggle")
	check("an unknown mode is idle", odd.current_mode() == "idle", odd.current_mode())
	odd.play("grip")
	_run(odd, 5.0)
	check("grip is held until the next order", odd.current_mode() == "grip", odd.current_mode())
	odd.free()


func _down_holds() -> void:
	var actor := _make(_unit(3))
	_ended.clear()
	actor.play("down", 0.7)
	_run(actor, 3.0)
	for mode in ["idle", "hit", "walk", "down"]:
		actor.play(mode, 0.2)
		_run(actor, 0.5)
	check("down holds until rise", actor.current_mode() == "down" and _ended.is_empty(),
		"%s %s" % [actor.current_mode(), _ended])
	check("a body lies along the ground", _top(actor) < 0.6, "top=%.2f" % _top(actor))
	check("its tag comes down with it", is_equal_approx(actor.head_height(), 0.45))
	actor.play("rise", 0.7)
	_run(actor, 1.0)
	check("rise gets them back up", _ended == ["rise"] and actor.current_mode() == "idle"
		and _top(actor) > 1.7, "%s top=%.2f" % [_ended, _top(actor)])
	actor.free()
	var gone := _unit(3)
	gone["alive"] = false
	actor = _make(gone)
	check("someone already down is set up lying", actor.current_mode() == "down" and _top(actor) < 0.6,
		"top=%.2f" % _top(actor))
	actor.free()


func _in_one_piece() -> void:
	var opened: Array = []
	var apart: Array = []
	var afloat: Array = []
	var dropped: Array = []
	var heights: Array[float] = []
	for person in 6:
		var actor := _make(_unit(person * 40009 + 5, ["baseball-bat", "folding-knife", "first-handgun"][person % 3],
			"muscle" if person % 2 else "runner"))
		_run(actor, 0.5)
		heights.append(_top(actor))
		for mode: String in TIMED + ["idle", "grip", "down"]:
			actor.play(mode, 1.0)
			for frame in 12:
				actor.advance(1.0 / 12.5)
				var label := "%s %s f%d" % [person, mode, frame]
				if not _joints_closed(actor):
					opened.append(label)
				if _loose_parts(actor) > 0:
					apart.append(label)
				# The soles are the only thing a standing person stands on.
				var low := _lowest(actor)
				if absf(low.y - NightActor.FLOOR) > 0.001 or (actor._body.basis.y.y > 0.99 and low.x > 0.08):
					afloat.append(label)
				if actor._prop.visible and _hand_gap(actor) > 0.001:
					dropped.append(label)
		actor.free()
	check("no joint opens in any mode", opened.is_empty(), str(opened.slice(0, 6)))
	check("nobody comes apart in any mode", apart.is_empty(), str(apart.slice(0, 6)))
	check("feet stay on the ground, and bodies on it", afloat.is_empty(), str(afloat.slice(0, 6)))
	check("the weapon stays in the hand", dropped.is_empty(), str(dropped.slice(0, 6)))
	check("everyone is within 5% of 1.88 m",
		heights.min() > 1.88 * 0.95 and heights.max() < 1.88 * 1.05, str(heights))


func _walk_follows_the_feet() -> void:
	var actor := _make(_unit(2))
	actor.play("walk", 0.3)
	for i in 30:
		actor.position.z += 2.1 * STEP
		actor.advance(STEP)
	check("a walk lasts as long as the figure is moved", actor.current_mode() == "walk", actor.current_mode())
	_run(actor, 0.3)
	check("and stops when it does", actor.current_mode() == "idle", actor.current_mode())
	actor.free()


func _the_rest_of_the_interface() -> void:
	var actor := _make(_unit(2))
	actor.face(Vector3(3, 5, 0))
	check("face turns +Z to the target", actor.global_basis.z.is_equal_approx(Vector3.RIGHT), str(actor.global_basis.z))
	actor.face(Vector3.ZERO)
	check("and ignores no direction at all", actor.global_basis.z.is_equal_approx(Vector3.RIGHT))
	var before := _ring_colour(actor)
	actor.set_selected(true)
	var chosen := _ring_colour(actor)
	actor.set_selected(false)
	check("selection shows on the ring and goes away", chosen != before and _ring_colour(actor) == before)
	var rival := _unit(2)
	rival["side"] = "opponent"
	var other := _make(rival)
	check("the two sides have different rings and coats",
		_ring_colour(other) != before and other._paints[0] != actor._paints[0])

	NightActor.reduced_motion = true
	actor.advance(0.4)
	var held := actor._centers.duplicate()
	actor.advance(0.9)
	check("reduced motion stops the breathing", actor._centers == held)
	actor.play("brace", 1.0)
	actor.advance(0.5)
	check("but keeps the poses", actor._centers != held)
	NightActor.reduced_motion = false

	var nodes := actor.find_children("*", "", true, false).size() + 1
	check("a figure is ten nodes or fewer", nodes <= 10, str(nodes))
	check("two figures share their materials and meshes",
		actor._multi.mesh == other._multi.mesh
		and actor.get_node("Body/Parts").material_override == other.get_node("Body/Parts").material_override)
	actor.free()
	other.free()


# ── Measuring ────────────────────────────────────────────────────────────────

func _unit(seed_bits: int, equipment := "baseball-bat", role := "runner") -> Dictionary:
	return {"id": "t%d" % seed_bits, "name": "Test", "label": "1", "side": "player",
		"role": role, "equipment": equipment, "appearanceSeed": seed_bits, "alive": true}


## On its own clock: the test turns the frames, not the tree.
func _make(unit: Dictionary) -> NightActor:
	var actor := NightActor.new()
	add_child(actor)
	actor.set_process(false)
	actor.setup(unit)
	actor.finished.connect(func(mode: String): _ended.append(mode))
	return actor


func _run(actor: NightActor, seconds: float) -> void:
	for i in roundi(seconds / STEP):
		actor.advance(STEP)


func _vec(list: Array, at: int) -> Vector3:
	return Vector3(list[at], list[at + 1], list[at + 2])


func _reach_up(shape: Basis) -> float:
	return Vector3(shape.x.y, shape.y.y, shape.z.y).length()


func _top(actor: NightActor) -> float:
	var top := -INF
	for i in actor._count:
		top = maxf(top, (actor._body.transform * actor._centers[i]).y
			+ _reach_up(actor._body.basis * actor._shapes[i]))
	return top


## x: the half-height of the lowest part (a sole's is 0.069), y: how low it is.
func _lowest(actor: NightActor) -> Vector2:
	var low := Vector2(0, INF)
	for i in actor._count:
		var half := _reach_up(actor._body.basis * actor._shapes[i])
		var y := (actor._body.transform * actor._centers[i]).y - half
		if y < low.y:
			low = Vector2(half, y)
	return low


## The last twelve parts are the limbs, six to a side: thigh, shin, shoe, upper
## arm, forearm, hand. The hips are always the second part.
func _joints_closed(actor: NightActor) -> bool:
	for thigh in [actor._count - 12, actor._count - 6]:
		for pair in [[1, thigh], [thigh, thigh + 1], [thigh + 1, thigh + 2],
				[thigh + 3, thigh + 4], [thigh + 4, thigh + 5]]:
			if not _touch(actor, pair[0], pair[1], JOINT_GAP):
				return false
	return true


## How many parts cannot be reached from the chest by stepping between parts
## that touch.
func _loose_parts(actor: NightActor) -> int:
	var joined := [0]
	var waiting := range(1, actor._count)
	var next := 0
	while next < joined.size():
		for part: int in waiting.duplicate():
			if _touch(actor, joined[next], part, BODY_GAP):
				joined.append(part)
				waiting.erase(part)
		next += 1
	return waiting.size()


## Two ellipsoids touch when some point of one's skin is inside the other, give
## or take `slack`.
func _touch(actor: NightActor, a: int, b: int, slack: float) -> bool:
	return _dips_into(actor, a, b, slack) or _dips_into(actor, b, a, slack)


func _dips_into(actor: NightActor, a: int, b: int, slack: float) -> bool:
	var inside := actor._shapes[b].inverse()
	for i in 12:
		for j in 9:
			var up := PI * j / 8.0
			var round_by := TAU * i / 12.0
			var skin := Vector3(sin(up) * cos(round_by), cos(up), sin(up) * sin(round_by))
			var away := actor._centers[a] + actor._shapes[a] * skin - actor._centers[b]
			if (inside * (away - away.limit_length(slack))).length_squared() <= 1.0:
				return true
	return false


## From the weapon's grip to the nearest hand-sized part.
func _hand_gap(actor: NightActor) -> float:
	var best := INF
	for i in actor._count:
		if absf(actor._shapes[i].x.length() - 0.068) < 0.0001:
			best = minf(best, actor._centers[i].distance_to(actor._prop.position))
	return best


func _ring_colour(actor: NightActor) -> Color:
	return (actor.get_node("Ring").material_override as StandardMaterial3D).albedo_color
