extends Node
## The real person of a Night Shift fight, held to the web's.
##
## Every number comes from `web/fight-module/body.js`, `body-poses.js` and
## `people.js` themselves, through `tools/night-person-vectors.mjs`. The rest asks
## the questions a wrong body fails on a screen: is it on the ground, is the
## weapon in the hand, does somebody who is down stay down, does the skin go with
## the skeleton. Whether it LOOKS right is a render:
## `tools/capture_night_person.tscn`.

const VECTORS := "res://tests/fixtures/night-person-web.json"
const TIMED: Array[String] = ["walk", "strike", "shoot", "brace", "item", "hit",
	"duck", "rise", "talk", "reload", "dodge"]
const STEP := 1.0 / 30.0
## A tenth of a millimetre. The two builds do the same sums, and Godot does them
## in single precision: what is reached is about a fiftieth of a millimetre, and
## half a hundredth of that is the rounding of the vectors themselves.
const CLOSE := 0.0001
## How far under the paving a sole may go, and somebody lying on an arm. These are
## what the web's own poses do, not what would be best.
const SOLE := 0.11
const LYING := 0.25

var _pass := 0
var _fail := 0
var _ended: Array[String] = []

func check(l: String, c: bool, d: String = "") -> void:
	if c: _pass += 1; print("  ok    %s" % l)
	else: _fail += 1; print("  FAIL  %s %s" % [l, d])

func _ready() -> void:
	var bail := Timer.new(); bail.wait_time = 80.0; bail.one_shot = true
	bail.timeout.connect(func(): print("NIGHT PERSON FAIL: timed out"); get_tree().quit(1))
	add_child(bail); bail.start()
	print("── night person ──")

	var web: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(VECTORS))
	_same_as_the_web(web)
	_same_exchange(web)
	_same_skin(web)
	_same_casting(web)
	_all_ten_bodies()
	_on_the_ground(web)
	_modes_end()
	_down_holds()
	_what_a_blow_asks()
	_the_rest_of_the_interface()

	print("NIGHT PERSON: %d passed, %d failed" % [_pass, _fail])
	get_tree().quit(1 if _fail else 0)


# ── Held to the web ──────────────────────────────────────────────────────────

func _same_as_the_web(web: Dictionary) -> void:
	var worst := {}
	var where := {}
	for pose: Dictionary in web.poses:
		var person := _make(web.units[int(pose.unit)])
		person.stays = true
		person.calm = pose.mode == "calm"
		person.covered = pose.mode in ["cover", "peek"]
		person.peek = 0.6 if pose.mode == "peek" else 0.0
		if pose.mode == "run":
			person.set_walk_speed(2.1)
		person.play({"calm": "idle", "cover": "idle", "peek": "idle", "run": "walk"}.get(pose.mode, pose.mode), 1.0)
		person.advance(float(pose.t))
		_compare(person, pose, web.joints, "%s %s %s" % [web.units[int(pose.unit)].body, pose.mode, pose.t], worst, where)
		person.free()
	for what: String in worst:
		check("%s: the web's in all %d poses" % [what, web.poses.size()], worst[what] < CLOSE,
			"off by %.6f at %s" % [worst[what], where[what]])
	print("        furthest off, in millimetres: ", _in_mm(worst))


## A whole blow between two of them: turning into a pose out of another, the exact
## frame of contact, the beat both are held still, the fall, and getting up.
func _same_exchange(web: Dictionary) -> void:
	var pair: Array[NightPerson] = [_make(web.cast[0]), _make(web.cast[1])]
	var worst := {}
	var where := {}
	for person in pair:
		person.stays = true
	for i in web.exchange.size():
		var step: Dictionary = web.exchange[i]
		var person := pair[int(step.who)]
		if step.has("put"):
			person.position = Vector3(step.put[0], 0, step.put[1])
			person.rotation.y = step.put[2]
		if step.has("covered"):
			person.covered = step.covered
		if step.has("play"):
			if step.play.size() > 1: person.play(step.play[0], step.play[1])
			else: person.play(step.play[0])
		if step.has("at"):
			person.at(step.at[0], step.at[1])
		if step.has("stop"):
			person.stop(step.stop)
		for k in 2:
			if step["for"] > 0:
				pair[k].advance(step["for"])
			_compare(pair[k], step.both[k], web.joints, "step %d" % i, worst, where)
	for what: String in worst:
		check("%s: the web's through a whole exchange" % what, worst[what] < CLOSE,
			"off by %.6f at %s" % [worst[what], where[what]])
	print("        furthest off, in millimetres: ", _in_mm(worst))
	for person in pair:
		person.free()


## The skeleton is worth nothing if the skin does not go with it. Points of every
## body, moved the way the engine moves them, against where three.js puts them.
func _same_skin(web: Dictionary) -> void:
	for row: Dictionary in web.skin:
		var person := _make({"id": row.body, "side": "player", "equipment": "baseball-bat", "appearanceSeed": 3, "body": row.body})
		person.play("strike", 1.0)
		person.advance(0.44)
		var skin := _skin_of(person)
		var points: PackedVector3Array = skin.points
		var worst := 0.0
		var lost := 0
		for k in row.from.size() / 3:
			var from := _vec(row.from, k * 3)
			var best := -1
			for i in points.size():
				if points[i].distance_squared_to(from) < 0.0000000003 and (best < 0 or
						points[i].distance_squared_to(from) < points[best].distance_squared_to(from)):
					best = i
			if best < 0: lost += 1
			else: worst = maxf(worst, _moved(skin, best).distance_to(_vec(row.to, k * 3)))
		check("%s: the skin goes where the web's goes" % row.body, lost == 0 and worst < CLOSE,
			"off by %.5f, %d points not in the mesh" % [worst, lost])
		person.free()


func _same_casting(web: Dictionary) -> void:
	for i in web.casts.size():
		var row: Dictionary = web.casts[i]
		var cast := NightPeople.cast_fight(row.crew, row.rivals, row.get("lead"))
		check("cast %d is the web's (%d people)" % [i, cast.size()], cast == row.cast, "%s, web %s" % [cast, row.cast])
	var wrong: Array = web.equipment.keys().filter(func(e: String) -> bool: return NightPerson.held_kind(e) != web.equipment[e])
	check("everything they can carry is held as on the web", wrong.is_empty(), str(wrong))


func _compare(person: NightPerson, web: Dictionary, joints: Array, label: String, worst: Dictionary, where: Dictionary) -> void:
	var off := {"every joint": 0.0, "the weapon": 0.0, "the tag's place": 0.0, "the crouch": absf(person.duck - web.duck)}
	for i in joints.size():
		var there: Vector3 = person.transform * (person._at[person._figure.joint(joints[i])] + person._joints.position)
		off["every joint"] = maxf(off["every joint"], there.distance_to(_vec(web.at, i * 3)))
	if person.weapon.visible != (web.weapon != null):
		off["the weapon"] = 9.0
	elif web.weapon != null:
		off["the weapon"] = maxf(maxf(person.hand().distance_to(_vec(web.weapon, 0)), person.tip().distance_to(_vec(web.weapon, 3))),
			maxf(person.muzzle_position().distance_to(_vec(web.weapon, 6)), (person.basis * person.weapon.basis.x).distance_to(_vec(web.side, 0))))
	off["the tag's place"] = maxf(person.crown().distance_to(_vec(web.crown, 0)),
		absf(person.head_height() - NightPerson.TAG_GAP - web.crown[1]))
	for what: String in off:
		if not worst.has(what) or not (off[what] <= worst[what]):
			worst[what] = off[what]
			where[what] = label


# ── What a wrong body fails on a screen ──────────────────────────────────────

func _all_ten_bodies() -> void:
	check("there are fifteen bodies", NightPeople.names().size() == 15, str(NightPeople.names()))
	for look: String in NightPeople.names():
		var person := _make(_unit(look))
		var mesh := person._skin_node.mesh
		var arrays := mesh.surface_get_arrays(0)
		var points: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
		var rest: PackedFloat32Array = arrays[Mesh.ARRAY_CUSTOM0]
		var tones := {}
		for tone: Color in arrays[Mesh.ARRAY_COLOR]:
			tones[tone] = true
		var bound := 0
		for i in person._skin_node.skin.get_bind_count():
			if person._joints.find_bone(person._skin_node.skin.get_bind_name(i)) >= 0:
				bound += 1
		var twin := _make(_unit(look))
		check("%s loads, dressed, painted and bound to 24 joints" % look,
			person.look == look and points.size() > 5000 and tones.size() > 200 and bound == 24
				and person._figure.paint != null and rest.size() == points.size() * 3
				and Vector3(rest[30], rest[31], rest[32]).is_equal_approx(points[10])
				and absf(_high(points) - person.height) < 0.05,
			"%d points, %d tones, %d joints, %.2f m of %.2f" % [points.size(), tones.size(), bound, _high(points), person.height])
		check("%s is one mesh however many wear it" % look, twin._skin_node.mesh == mesh and twin._skin_node.skin == person._skin_node.skin)
		person.free()
		twin.free()


## The web plants the ANKLES, so a turned sole goes a little under the paving and
## so does an arm that is lain on. Here it is as far under as there, and nobody
## floats or sinks to the knee.
func _on_the_ground(web: Dictionary) -> void:
	for row: Dictionary in web.footing:
		var off := 0.0
		var low := INF
		var high := -INF
		var lying := 0.0
		for mode: String in row.low:
			var person := _make(_unit(row.body))
			person.stays = true
			person.covered = mode == "cover"
			person.play("idle" if mode == "cover" else mode, 1.0)
			person.advance(row.low[mode][0])
			var there := _lowest(person)
			off = maxf(off, absf(there - row.low[mode][1]))
			if mode == "down":
				lying = there
			else:
				low = minf(low, there)
				high = maxf(high, there)
			person.free()
		check("%s stands and lies on the paving as the web's does" % row.body,
			off < CLOSE and low > -SOLE and high < 0.01 and lying > -LYING and lying < 0.0,
			"off by %.5f, soles from %.3f to %.3f, lying %.3f" % [off, low, high, lying])


func _modes_end() -> void:
	for mode in TIMED:
		var person := _make(_unit("hired"))
		_run(person, 0.2)
		_ended.clear()
		person.play(mode, 0.5)
		var started := person.current_mode() == mode
		_run(person, 0.4)
		var early := not _ended.is_empty()
		_run(person, 0.4)
		check("%s plays, ends once and is idle" % mode,
			started and not early and _ended == [mode] and person.current_mode() == "idle",
			"started=%s early=%s ended=%s now=%s" % [started, early, _ended, person.current_mode()])
		person.free()

	var person := _make(_unit("hired"))
	person.play("juggle")
	check("an unknown mode is idle", person.current_mode() == "idle", person.current_mode())
	person.play("grip")
	_run(person, 5.0)
	check("grip is held until the next order", person.current_mode() == "grip", person.current_mode())
	_ended.clear()
	person.stays = true
	person.play("strike", 0.4)
	_run(person, 1.0)
	check("told to stay, they keep the last pose and still say it is over",
		person.current_mode() == "strike" and _ended == ["strike"] and person.progress() > 2.0,
		"%s %s %.2f" % [person.current_mode(), _ended, person.progress()])
	person.stays = false

	# Walked from outside: the step goes on while they are moved, and no longer.
	_ended.clear()
	person.play("walk", 0.3)
	for i in 30:
		person.position.z += 1.45 * STEP
		person.advance(STEP)
		if i == 10: person.play("walk", 0.3)
	var walked := person.current_mode() == "walk" and _ended.is_empty()
	_run(person, 0.3)
	check("a walk lasts as long as they are moved", walked and _ended == ["walk"] and person.current_mode() == "idle", str(_ended))
	person.free()


func _down_holds() -> void:
	for look in ["hired", "bruiser"]:
		var person := _make(_unit(look))
		person.play("down", 0.7)
		_run(person, 1.0)
		var lying := person._at.duplicate()
		for order in ["idle", "strike", "walk", "hit"]:
			person.play(order)
			_run(person, 0.5)
		check("%s, once down, stays down" % look, person.current_mode() == "down" and person._at == lying
			and person.head_height() < 0.9 and not person.weapon.visible, person.current_mode())
		person.play("rise", 0.6)
		_run(person, 1.5)
		check("%s gets up when helped" % look, person.current_mode() == "idle" and person.head_height() > 1.7 and person.weapon.visible)
		person.free()
	var fallen := _unit("fixer")
	fallen["alive"] = false
	var person := _make(fallen)
	check("somebody already down starts on the ground", person.current_mode() == "down" and person.head_height() < 0.9
		and _lowest(person) > -LYING, "%.2f" % person.head_height())
	person.free()


func _what_a_blow_asks() -> void:
	for row: Array in [["baseball-bat", "bat", 0.62], ["folding-knife", "knife", 0.17], ["first-handgun", "gun", 0.06], ["fists", "fists", 0.0]]:
		var person := _make(_unit("driver", row[0]))
		var furthest := 0.0
		var broken := 0
		for mode in ["idle", "walk", "strike", "shoot", "grip", "brace", "hit", "dodge", "reload", "duck"]:
			person.play(mode, 0.6)
			for i in 20:
				person.advance(STEP)
				var palm: Vector3 = person._at[person._figure.joint("RightHand")]
				furthest = maxf(furthest, person.weapon.position.distance_to(palm))
				for at in person._at:
					if not at.is_finite() or at.length() > 3.0: broken += 1
				for i_bone in person._joints.get_bone_count():
					if not person._joints.get_bone_pose_rotation(i_bone).is_normalized(): broken += 1
				if not person.weapon.transform.is_finite(): broken += 1
		check("a %s stays in the hand through every mode" % row[1], person.kind == row[1] and furthest < 0.11
			and absf(person.hand().distance_to(person.tip()) - row[2]) < 0.001, "%.3f from the wrist" % furthest)
		check("nothing comes apart with a %s" % row[1], broken == 0, str(broken))
		person.free()

	var person := _make(_unit("hired"))
	person.play("strike", 1.0)
	person.at("strike", 0.44)
	var struck := person._at.duplicate()
	check("`at` is that very moment", person._at == _frozen("strike", 0.44) and is_equal_approx(person.progress(), 0.44))
	person.at("shoot", 0.1)
	check("`at` leaves them alone when they are doing something else", person._at == struck)
	person.stop(0.13)
	person.advance(0.1)
	check("`stop` holds them still", person.held() and person._at == struck and person._joints.position.x == 0.0)
	person.advance(0.05)
	check("and lets go", not person.held())
	person.advance(0.1)
	check("and they carry on", person._at != struck)
	person.play("hit", 0.6)
	person.stop(0.2)
	person.advance(0.03)
	check("whoever was hit shakes", absf(person._joints.position.x) > 0.0005, str(person._joints.position.x))
	NightActor.reduced_motion = true
	person.advance(0.03)
	check("but not when less motion was asked for", person._joints.position.x == 0.0)
	person.free()
	person = _make(_unit("hired"))
	var before := person._at.duplicate()
	_run(person, 0.7)
	check("nor does anybody breathe", person._at == before)
	NightActor.reduced_motion = false
	_run(person, 0.7)
	check("they breathe otherwise", person._at != before)
	person.free()


func _the_rest_of_the_interface() -> void:
	var holder := Node3D.new()
	add_child(holder)
	holder.position = Vector3(5, 0, 0)
	var person := NightPerson.new()
	holder.add_child(person)
	person.set_process(false)
	person.setup(_unit("enforcer", "first-handgun"))
	person.position = Vector3(1, 0, 2)
	person.face(Vector3(1, 0, 0))
	person.play("grip")
	_run(person, 0.5)
	check("faces where it is told", is_equal_approx(person.rotation.y, PI / 2))
	check("the muzzle is out in front, in world space", person.muzzle_position().x > 6.4 and person.muzzle_position().x < 7.2
		and person.muzzle_position().distance_to(person.weapon.to_global(NightPerson.MUZZLE)) < 0.0001, str(person.muzzle_position()))
	check("so are the tip and the hand", person.tip().distance_to(person.weapon.to_global(Vector3(0, 0.06, 0))) < 0.0001
		and person.hand().distance_to(person.weapon.global_position) < 0.0001)
	check("the tag goes over the head", person.head_height() > 1.9 and person.head_height() < 2.2
		and absf(person.crown().x - 6.0) < 0.001, "%.2f" % person.head_height())

	check("the ring is under them", person._ring.visible)
	person.ring_shown = false
	check("and goes when it is told", not person._ring.visible)
	person.ring_shown = true
	check("and comes back", person._ring.visible)
	person.set_selected(true)
	check("being picked shows on it", person._ring.scale.x > 1.1)
	person.set_selected(false)

	person.dim = 0.7
	check("dimmed, the whole of them is", person._cloth.get_shader_parameter("dim") == 0.7 and person._ink.get_shader_parameter("dim") == 0.7)
	person.dim = 0.0
	person.play("down", 0.3)
	check("nobody is looked for once they are down", person._dots.get_shader_parameter("dim") == 1.0)
	check("they can stand where a stand-in does", person is NightActor)

	# No place next to them: they were lit by nothing but the paint. Now there is.
	var place := NightPlace.new()
	place.real_people = true
	holder.add_child(place)
	place.build("courtyard", {})
	var other := NightPerson.new()
	holder.add_child(other)
	other.set_process(false)
	other.setup(_unit("hired"))
	check("they take the light of the place next to them", other._cloth.get_shader_parameter("lamps") == 3
		and other._cloth.get_shader_parameter("lamp_range") == 21.0 and other._ink.get_shader_parameter("air") != null
		and other.weapon.get_child(0).material_override is ShaderMaterial)
	holder.free()

	for side in [["player", NightActor.RING_PLAYER], ["enemy", NightActor.RING_OPPONENT]]:
		var unit := _unit("hired")
		unit["side"] = side[0]
		var one := _make(unit)
		check("a %s stands in their side's ring" % side[0], one._side_ring == side[1])
		one.free()
	NightPerson.outline = false
	var bare := _make(_unit("hired"))
	NightPerson.outline = true
	var lined := _make(_unit("hired"))
	check("the ink can go in, as the web's does today, or out", bare._ink.get_shader_parameter("outward_by") == -1.0
		and lined._ink.get_shader_parameter("outward_by") == 1.0)
	bare.free()
	lined.free()
	var nobody := _make({"id": "rust-1", "side": "opponent", "role": "muscle", "equipment": "baseball-bat"})
	check("a unit that names no body is cast by the rules", nobody.look in ["heavy", "bruiser"], nobody.look)
	nobody.free()


# ── Helpers ──────────────────────────────────────────────────────────────────

func _unit(look: String, equipment := "baseball-bat") -> Dictionary:
	return {"id": "test", "side": "player", "equipment": equipment, "appearanceSeed": 7, "body": look}


func _make(unit: Dictionary) -> NightPerson:
	var person := NightPerson.new()
	add_child(person)
	person.set_process(false)
	person.setup(unit)
	person.finished.connect(func(mode: String) -> void: _ended.append(mode))
	return person


func _run(person: NightPerson, seconds: float) -> void:
	for i in roundi(seconds / STEP):
		person.advance(STEP)


func _frozen(mode: String, t: float) -> PackedVector3Array:
	var person := _make(_unit("hired"))
	person.play(mode, 1.0)
	person.at(mode, t)
	var at := person._at.duplicate()
	person.free()
	return at


## Everything needed to move a point of the skin the way the engine does: the
## skeleton as the ENGINE has it, not the numbers the body worked out.
func _skin_of(person: NightPerson) -> Dictionary:
	var arrays := person._skin_node.mesh.surface_get_arrays(0)
	var moves: Array[Transform3D] = []
	for i in person._skin_node.skin.get_bind_count():
		var bone := person._joints.find_bone(person._skin_node.skin.get_bind_name(i))
		moves.append(person._joints.get_bone_global_pose(bone) * person._skin_node.skin.get_bind_pose(i))
	return {"points": arrays[Mesh.ARRAY_VERTEX], "bones": arrays[Mesh.ARRAY_BONES], "weights": arrays[Mesh.ARRAY_WEIGHTS], "moves": moves}


func _moved(skin: Dictionary, i: int) -> Vector3:
	var out := Vector3.ZERO
	var whole := 0.0
	for k in 4:
		var weight: float = skin.weights[i * 4 + k]
		if weight > 0.0:
			out += skin.moves[skin.bones[i * 4 + k]] * skin.points[i] * weight
			whole += weight
	return out / whole


func _lowest(person: NightPerson) -> float:
	var skin := _skin_of(person)
	var low := INF
	for i in skin.points.size():
		low = minf(low, _moved(skin, i).y)
	return low


func _high(points: PackedVector3Array) -> float:
	var top := -INF
	for p in points:
		top = maxf(top, p.y)
	return top


static func _vec(numbers: Array, i: int) -> Vector3:
	return Vector3(numbers[i], numbers[i + 1], numbers[i + 2])


static func _in_mm(worst: Dictionary) -> String:
	return ", ".join(worst.keys().map(func(k: String) -> String: return "%s %.3f" % [k, worst[k] * 1000.0]))
