class_name NightPerson
extends NightActor
## One REAL person in a Night Shift fight: a skinned body instead of a stand-in.
##
## A port of `web/fight-module/body.js`. It is on trial in both builds: the
## stand-ins (`NightActor`) stay the ones used until the owner says otherwise.
## It is a NightActor, so a scene can hold either in the same variable and give
## either the same orders.
##
##   var person := NightPerson.new()
##   view.add_child(person)      # next to a NightPlace built with real_people
##   person.setup(unit)          # the stand-in's unit, and `body`: which one
##
## The bodies share one 24-joint skeleton, so one set of whole-body poses
## (`NightPoses`) drives every one: a pose says where the hips, chest, head, hands
## and feet are, and the arms and legs are solved to reach them. Feet stay where
## they are planted and a blow lands where the target is. No clips.
##
## Every joint is worked out here, in the body's own space, and only then given to
## the skeleton. The weapon, the tag and the tests read these numbers, so they are
## right on the same frame and without a picture.
##
## WHAT DIFFERS FROM THE WEB: a stand-in goes back to idle when a mode has run
## out and says so (`finished`), and so does this. A web body keeps the last pose
## until it is told; `stays` asks for that.

const BODY := "res://data/night/people/%s.glb"
const PAINT := "res://data/night/people/%s.jpg"
const LOOK := "res://scenes/night_person.gdshaderinc"

## Where the weapon ends, up from the hand.
const TIP := {"bat": 0.62, "knife": 0.17, "gun": 0.06, "fists": 0.0}
const MUZZLE := Vector3(0, 0.062, 0.15)
## The web hangs a tag this far over the top of the head.
const TAG_GAP := 0.24
## How long a body takes to get from what it was doing into what it does now.
const BLEND := 0.11
## Big enough for any pose, lying down included.
const ROOM := AABB(Vector3(-2.5, -0.5, -2.5), Vector3(5, 3.5, 5))

const RIM := {true: 0xBFEEE2, false: 0xFFD0B4}
const PALE := {true: 0xC4E6DC, false: 0xF0CBA6}
const DOTS := {true: 0x7FD0C4, false: 0xE08A6A}

## Screen pixels to one of the page's own: the web's devicePixelRatio. The ink
## line is this much heavier on a sharp screen. Static: it is the window's.
static var pixel_ratio := 1.0
## The ink line round everybody. `person-look.js` means to push the inside-out body
## OUT by the width of the line, but three.js has already turned the normals of an
## inside-out material round, so on the web it goes IN and nobody has a line (seen
## in v4.105). true is the line as it was meant; false is the picture as the web
## draws it today. Read when a body is set up.
static var outline := true

## What is in their hands: "bat", "knife", "gun" or "fists".
var kind := "fists"
## Which of them they are, and how tall that one stands, in metres.
var look := ""
var height := 1.8
## 0 is in the light; 1 is somebody who has no part in the blow being shown.
var dim := 0.0:
	set(value):
		dim = value
		_paint_dim()
## Standing about between fights: weight on both feet, the weapon pointing down.
var calm := false
## Hold the last pose when a mode has run out, as the web does, until the next
## order. `finished` is sent all the same.
var stays := false
## The ring under them. The close view of a blow is shown without.
var ring_shown := true:
	set(value):
		ring_shown = value
		if _ring: _ring.visible = value
## The weapon: +Y runs from the hand to the tip, +Z is where the knuckles point.
## Hidden when both hands are busy or they are down.
var weapon: Node3D:
	get: return _prop

# One body file, opened once and worn by everybody who is cast as it.
class Figure:
	var mesh: Mesh
	var skin: Skin
	var paint: Texture2D
	var names: PackedStringArray = []
	var parents: PackedInt32Array = []
	var at: PackedVector3Array = []     # where each joint is in the file
	var turn: Array[Quaternion] = []    # and how it is turned
	var step: PackedVector3Array = []   # from its parent, in the parent's space
	var arm: Vector2                    # upper and lower, in metres
	var leg: Vector2
	var hand_turn := {}                 # side -> from a grip to the hand's own turn
	var hand_grip := {}                 # side -> from the wrist into the palm

	func joint(name: String) -> int:
		return names.find(name)

static var _figures := {}  # look -> Figure

var _figure: Figure
var _joints: Skeleton3D
var _skin_node: MeshInstance3D
var _shade: MeshInstance3D
var _cloth: ShaderMaterial
var _ink: ShaderMaterial
var _dots: ShaderMaterial
var _line := 0.0

var _time := 0.0
var _blend := 1.0
var _still := 0.0
var _over := false  # the mode has run out and `stays` keeps its last pose
var _from: PackedFloat64Array = []
var _pose_now: PackedFloat64Array = []

# Every joint as it is now, in the body's own space.
var _at: PackedVector3Array = []
var _turn: Array[Quaternion] = []

# The poses are written for a 1.80 m person: hips .95, shoulders 1.46, arm .53.
var _leg_k := 1.0
var _arm_k := 1.0
var _lift := 0.0
var _ankle := 0.0


func setup(unit: Dictionary) -> void:
	for old in get_children():
		remove_child(old)
		old.queue_free()
	var player := String(unit.get("side", "player")) == "player"
	var id := str(unit.get("id", ""))
	look = str(unit.get("body", ""))
	if not look in NightPeople.names():
		look = NightPeople.cast_fight([unit] if player else [], [] if player else [unit])[unit.get("id")]
	height = NightPeople.height_of(look)
	kind = held_kind(str(unit.get("equipment", "")))
	_gun = kind == "gun"
	_knife = kind == "knife"
	_side_ring = RING_PLAYER if player else RING_OPPONENT
	var given: Variant = unit.get("appearanceSeed")
	_time = ((int(given) if given is int or given is float else id.length() * 7) & 0xFFFFFFFF) % 9

	_figure = _open(look)
	_measure()
	_dress(player)

	covered = false
	peek = 0.0
	duck = 0.0
	calm = false
	_cover_blend = 0.0
	_selected = false
	_down = false
	_still = 0.0
	_blend = 1.0
	_from = PackedFloat64Array()
	_pose_now = PackedFloat64Array()
	_set_mode("idle", 1.0)
	_blend = 1.0
	if not bool(unit.get("alive", true)):
		_set_mode("down", 1.0)
		_elapsed = 1.0
		_blend = 1.0
	_pose(0.0)
	dim = dim
	ring_shown = ring_shown
	_paint_ring()
	for near in get_parent().get_children() if get_parent() else []:
		if near is NightPlace:
			stand_in(near)


## Take the light of this place. `setup` does it by itself when the place is next
## to them in the scene and already built.
func stand_in(place: NightPlace) -> void:
	if place.kit_name == "":
		return
	place.light_up(_cloth)
	place.light_up(_ink)
	place.light_up(_dots)
	for part: MeshInstance3D in _prop.get_children():
		part.material_override = place.plain(part.get_meta("colour"), part.get_meta("rough"), part.get_meta("metal"))


static func held_kind(equipment: String) -> String:
	if equipment.contains("handgun"):
		return "gun"
	if equipment == "folding-knife":
		return "knife"
	for empty: String in ["fist", "hands", "unarmed", "none"]:
		if equipment.contains(empty):
			return "fists"
	return "fists" if equipment == "" else "bat"


# ── Orders ───────────────────────────────────────────────────────────────────

## As a stand-in's, and "dodge": out of the way of a blow that missed.
func play(mode: String, duration: float = 0.8) -> void:
	if _down and mode != "rise":
		return
	if not (mode in HELD or mode in TIMED or mode == "dodge"):
		mode = "idle"
	if mode == _mode and mode in ["idle", "walk"]:
		# Asked again for what they are doing: no missed step, only more time.
		_duration = maxf(_duration, _elapsed + duration)
		return
	_set_mode(mode, duration)
	_paint_ring()
	_paint_dim()


## Exactly this far into what they are doing: the frame a blow lands on. Nothing
## if they are doing something else by now.
func at(mode: String, t: float) -> void:
	if _mode != mode:
		return
	_elapsed = t * _duration
	_blend = 1.0
	_pose(0.0)


## Hold still for a moment. Whoever was struck shakes; nobody else moves.
func stop(seconds: float) -> void:
	_still = seconds


## `stop` is still holding them.
func held() -> bool:
	return _still > 0.0


## How far through what they are doing they are. 1 is its end, and it goes on
## counting past that for as long as they are left in it.
func progress() -> float:
	return _elapsed / _duration


func head_height() -> float:
	return _crown_height() + TAG_GAP


## The place a tag hangs over, in world space: over the feet, or over the head of
## somebody who is down.
func crown() -> Vector3:
	var over := position
	if _down:
		over = transform * (_at[_figure.joint("Head")] + _joints.position)
	return _outside(Vector3(over.x, position.y + _crown_height(), over.z))


## The end of the weapon, in world space.
func tip() -> Vector3:
	return _outside(transform * (_prop.transform * Vector3(0, TIP[kind], 0)))


## The hand end of the weapon, in world space.
func hand() -> Vector3:
	return _outside(transform * _prop.position)


func muzzle_position() -> Vector3:
	return _outside(transform * (_prop.transform * MUZZLE))


func advance(delta: float) -> void:
	_pace_line()
	if _still > 0.0:
		_still -= delta
		var shaken := _still > 0.0 and _mode in ["hit", "down", "brace"] and not reduced_motion
		_joints.position.x = sin(_still * 150.0) * 0.018 if shaken else 0.0
		return
	_joints.position.x = 0.0
	_elapsed += delta
	if _down and _elapsed - delta >= _duration and _blend >= 1.0:
		return # lying still
	if not reduced_motion:
		_time += delta
	_pose(delta)
	_still_for = _still_for + delta if position.is_equal_approx(_last_at) else 0.0
	_last_at = position
	if _mode in HELD or _elapsed < _duration or _over:
		return
	if _mode == "walk" and _still_for < 0.1:
		return
	var ended := _mode
	if stays and ended != "walk":
		_over = true
	else:
		_set_mode("idle", 1.0)
	finished.emit(ended)


func _set_mode(mode: String, duration: float) -> void:
	_from = _pose_now
	_blend = 0.0
	_over = false
	super(mode, duration)
	_prop.visible = not mode in ["item", "talk", "down", "rise"]


# ── The pose ─────────────────────────────────────────────────────────────────

func _pose(delta: float) -> void:
	# `duck` is the idle stance at a wall, as it is for a stand-in.
	var stance := "idle" if _mode == "duck" else _mode
	var low := 1.0 if (covered or _mode == "duck") and stance != "walk" and not _down else 0.0
	_cover_blend = lerpf(_cover_blend, low, 1.0 - exp(-14.0 * delta))
	var next := NightPoses.sample(stance, kind, _elapsed, _duration, _time, _cover_blend, peek, calm, _walk_speed)
	if _blend < 1.0:
		_blend = minf(1.0, _blend + delta / BLEND)
		_pose_now = next if _from.is_empty() else NightPoses.mix(_from, next, _blend * _blend * (3.0 - 2.0 * _blend))
	else:
		_pose_now = next
	duck = 0.26 * _cover_blend * (1.0 - peek)
	_apply(_pose_now)
	_shade.position = Vector3(_pose_now[NightPoses.HIPS] * 0.6, 0.013, _pose_now[NightPoses.HIPS + 2] * 0.6)


func _apply(p: PackedFloat64Array) -> void:
	var hips := _euler(p, NightPoses.HIPS_TURN)
	var chest := _euler(p, NightPoses.CHEST)
	var head := _euler(p, NightPoses.HEAD)
	var f := _figure
	var root := f.joint("Hips")
	_at[root] = Vector3(p[0], p[1] * _leg_k, p[2])
	_set_turn(root, hips * f.turn[root])
	_joints.set_bone_pose_position(root, _at[root])
	_face("Spine02", hips.slerp(chest, 0.34))
	_face("Spine01", hips.slerp(chest, 0.68))
	_face("Spine", chest)
	_face("neck", chest.slerp(head, 0.5))
	_face("Head", head)
	_face("head_end", head)
	_face("headfront", head)
	# With the arm down the collarbone comes down too, or the shoulder is a coat hanger's.
	for one: Array in [["Left", NightPoses.LEFT_HAND], ["Right", NightPoses.RIGHT_HAND]]:
		var out := signf(_figure.at[_figure.joint(one[0] + "Arm")].x)
		_face(one[0] + "Shoulder", chest * Quaternion(Vector3(0, 0, -out), 0.3 * _low(p[one[1] + 1], p[one[1] + 2])))
	var aim := _vec(p, NightPoses.WEAPON).normalized()
	_put_hand("Left", p, NightPoses.LEFT_HAND, NightPoses.LEFT_ELBOW, aim)
	_put_hand("Right", p, NightPoses.RIGHT_HAND, NightPoses.RIGHT_ELBOW, aim)
	_put_foot("Left", p, NightPoses.LEFT_FOOT, 0.12, hips)
	_put_foot("Right", p, NightPoses.RIGHT_FOOT, -0.12, hips)


## An arm that hangs, hangs from its own shoulder (v4.154): on a broad back the
## hands of a narrower one pulled the elbows out and the shoulders up.
func _hangs(x: float, y: float, z: float, from: float) -> float:
	var out := absf(from) / _arm_k + 0.05
	if x * from <= 0.0 or absf(x) >= out:
		return x
	return x + (signf(from) * out - x) * _low(y, z)


## How much of an arm hangs: 1 beside the thigh, 0 from the belt up or out in front.
func _low(y: float, z: float) -> float:
	return clampf((1.05 - y) / 0.12, 0.0, 1.0) * clampf((0.20 - absf(z)) / 0.08, 0.0, 1.0)


func _put_hand(side: String, p: PackedFloat64Array, to: int, elbow: int, aim: Vector3) -> void:
	var f := _figure
	var way := _bend_to(side + "Arm", side + "ForeArm", side + "Hand", f.arm,
		Vector3(_hangs(p[to], p[to + 1], p[to + 2], f.at[f.joint(side + "Arm")].x) * _arm_k, p[to + 1] * _leg_k + _lift, p[to + 2] * _arm_k), _vec(p, elbow), Vector3(0, 0, -1))
	# A held thing runs along the thumb; an empty hand follows the forearm.
	if _prop.visible and kind != "fists" and (side == "Right" or p[NightPoses.BOTH_HANDS] > 0.5):
		var fingers := way - aim * way.dot(aim)
		if fingers.length_squared() < 0.02:
			fingers = Vector3(0, 0, 1) - aim * aim.z
		_face(side + "Hand", _frame(fingers, aim) * f.hand_turn[side])
	else:
		_face(side + "Hand", _turned(side + "ForeArm"))
	if side == "Left":
		return
	var wrist := f.joint("RightHand")
	var z := way - aim * way.dot(aim)
	if z.length_squared() < 0.01:
		z = Vector3(0, 1, 0) - aim * aim.y
	z = z.normalized()
	_prop.transform = Transform3D(Basis(aim.cross(z), aim, z),
		_at[wrist] + _turned("RightHand") * f.hand_grip["Right"] + _joints.position)


func _put_foot(side: String, p: PackedFloat64Array, to: int, out: float, hips: Quaternion) -> void:
	var yaw := deg_to_rad(p[to + 3])
	var knee := Vector3(sin(yaw) + out, 0, cos(yaw))
	if p[NightPoses.LYING] > 0.5:
		knee = hips * knee
	_bend_to(side + "UpLeg", side + "Leg", side + "Foot", _figure.leg,
		Vector3(p[to] * _leg_k, _ankle + p[to + 1] * _leg_k, p[to + 2] * _leg_k), knee, Vector3(0, 0, 1))
	var flat := Quaternion.from_euler(Vector3(deg_to_rad(p[to + 4]), yaw, 0))
	_face(side + "Foot", flat)
	_face(side + "ToeBase", flat)


## Two bones to a target, bent toward the pole. Returns the lower bone's way.
func _bend_to(upper: String, lower: String, end: String, bones: Vector2, target: Vector3, pole: Vector3, rest_pole: Vector3) -> Vector3:
	var f := _figure
	var a := f.joint(upper)
	var b := f.joint(lower)
	var root := _where(a)
	var span := target - root
	var distance := clampf(span.length(), absf(bones.x - bones.y) + 0.02, (bones.x + bones.y) * 0.998)
	var axis := span.normalized()
	var reach := root + axis * distance
	var side := (pole - axis * pole.dot(axis)).normalized()
	var along := (bones.x * bones.x - bones.y * bones.y + distance * distance) / (2.0 * distance)
	var middle := root + axis * along + side * sqrt(maxf(0.0, bones.x * bones.x - along * along))
	_face(upper, _frame(middle - root, side) * _frame(f.at[b] - f.at[a], rest_pole).inverse())
	_face(lower, _frame(reach - middle, side) * _frame(f.at[f.joint(end)] - f.at[b], rest_pole).inverse())
	return (reach - middle).normalized()


## Turn a joint this far from how it is in the file.
func _face(joint: String, by: Quaternion) -> void:
	var i := _figure.joint(joint)
	if i >= 0:
		_at[i] = _where(i)
		_set_turn(i, by * _figure.turn[i])


func _set_turn(i: int, turn: Quaternion) -> void:
	var parent := _figure.parents[i]
	_turn[i] = turn
	_joints.set_bone_pose_rotation(i, turn if parent < 0 else _turn[parent].inverse() * turn)


## Where a joint is, from its parent, which has already been placed.
func _where(i: int) -> Vector3:
	var parent := _figure.parents[i]
	return _at[parent] + _turn[parent] * _figure.step[i]


## How far a joint is turned from the file.
func _turned(joint: String) -> Quaternion:
	var i := _figure.joint(joint)
	return _turn[i] * _figure.turn[i].inverse()


func _crown_height() -> float:
	var head := _figure.joint("Head")
	var top := _at[head].y + height - _figure.at[head].y
	return maxf(0.3, top - 0.1) if _down else maxf(top, 0.9)


func _outside(point: Vector3) -> Vector3:
	var parent := get_parent_node_3d()
	return parent.to_global(point) if parent and parent.is_inside_tree() else point


static func _vec(p: PackedFloat64Array, i: int) -> Vector3:
	return Vector3(p[i], p[i + 1], p[i + 2])


## yaw, pitch, roll in degrees
static func _euler(p: PackedFloat64Array, i: int) -> Quaternion:
	return Quaternion.from_euler(Vector3(deg_to_rad(p[i + 1]), deg_to_rad(p[i]), deg_to_rad(p[i + 2])))


## A frame with x along `way` and z leaning toward `pole`.
static func _frame(way: Vector3, pole: Vector3) -> Quaternion:
	var x := way.normalized()
	var z := pole - x * pole.dot(x)
	if z.length_squared() < 0.000001:
		z = Vector3(0, 0, 1) - x * x.z
	z = z.normalized()
	return Basis(x, z.cross(x), z).get_rotation_quaternion()


# ── The body they wear ───────────────────────────────────────────────────────

static func _open(name: String) -> Figure:
	if _figures.has(name):
		return _figures[name]
	var scene: Node = (load(BODY % name) as PackedScene).instantiate()
	var node: MeshInstance3D = scene.find_children("*", "MeshInstance3D", true, false)[0]
	var bones: Skeleton3D = scene.find_children("*", "Skeleton3D", true, false)[0]
	var f := Figure.new()
	f.paint = load(PAINT % name)
	f.skin = node.skin
	f.mesh = _with_rest(node.mesh)
	for i in bones.get_bone_count():
		f.names.append(bones.get_bone_name(i))
		f.parents.append(bones.get_bone_parent(i))
		f.at.append(Vector3.ZERO)
		f.turn.append(Quaternion.IDENTITY)
	for i in f.skin.get_bind_count():
		var joint := f.joint(f.skin.get_bind_name(i))
		var rest := f.skin.get_bind_pose(i).affine_inverse()
		f.at[joint] = rest.origin
		f.turn[joint] = rest.basis.get_rotation_quaternion()
	for i in f.names.size():
		var parent := f.parents[i]
		f.step.append(f.at[i] if parent < 0 else f.turn[parent].inverse() * (f.at[i] - f.at[parent]))
	scene.free()

	var spot := func(joint: String) -> Vector3: return f.at[f.joint(joint)]
	f.arm = Vector2(spot.call("RightArm").distance_to(spot.call("RightForeArm")),
		spot.call("RightForeArm").distance_to(spot.call("RightHand")))
	f.leg = Vector2(spot.call("RightUpLeg").distance_to(spot.call("RightLeg")),
		spot.call("RightLeg").distance_to(spot.call("RightFoot")))
	# How each hand rests in the file: which way the fingers and the palm lie. Most
	# bodies hold their arms straight out; one holds them lower.
	var arm_k := (f.arm.x + f.arm.y) / 0.53
	for side: String in ["Left", "Right"]:
		var fingers: Vector3 = (spot.call(side + "Hand") - spot.call(side + "ForeArm")).normalized()
		var thumb := (Vector3(0, 0, 1) - fingers * fingers.z).normalized()
		var palm := (Vector3(0, -1, 0) + fingers * fingers.y).normalized()
		f.hand_turn[side] = _frame(fingers, thumb).inverse()
		f.hand_grip[side] = fingers * 0.085 * arm_k + palm * 0.028 * arm_k
	_figures[name] = f
	return f


## The same mesh with every point's place at rest beside it, in CUSTOM0: by the
## time a shader sees a point the skeleton has moved it. Made here and not in the
## file, where it would be another two megabytes to download.
static func _with_rest(mesh: Mesh) -> Mesh:
	var arrays := mesh.surface_get_arrays(0)
	arrays[Mesh.ARRAY_CUSTOM0] = (arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array).to_byte_array().to_float32_array()
	arrays[Mesh.ARRAY_TANGENT] = null
	var out := ArrayMesh.new()
	out.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {},
		Mesh.ARRAY_CUSTOM_RGB_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	return out


func _measure() -> void:
	var f := _figure
	_at = f.at.duplicate()
	_turn = f.turn.duplicate()
	_ankle = f.at[f.joint("RightFoot")].y
	_leg_k = f.at[f.joint("Hips")].y / 0.95
	_arm_k = (f.arm.x + f.arm.y) / 0.53
	_lift = f.at[f.joint("RightArm")].y - 1.46 * _leg_k


func _dress(player: bool) -> void:
	var f := _figure
	_joints = Skeleton3D.new()
	_joints.name = "Body"
	for i in f.names.size():
		_joints.add_bone(f.names[i])
		var parent := f.parents[i]
		if parent >= 0:
			_joints.set_bone_parent(i, parent)
		_joints.set_bone_rest(i, Transform3D(Basis(f.turn[i] if parent < 0 else f.turn[parent].inverse() * f.turn[i]), f.step[i]))
	_joints.reset_bone_poses()
	add_child(_joints)
	_body = _joints

	# Three drawings of one skinned body, so the skin is worked out once.
	_cloth = _paint("CLOTH", {"map": f.paint, "rim_colour": _beam(RIM[player])})
	_ink = _paint("INK", {"pale_colour": _beam(PALE[player]), "outward_by": 1.0 if outline else -1.0})
	_dots = _paint("HIDDEN", {"dot_colour": _beam(DOTS[player])})
	_cloth.next_pass = _ink
	_ink.next_pass = _dots
	# Under every other see-through thing: the web draws the dots before those.
	_dots.render_priority = -100
	_line = 0.0
	_pace_line()

	_skin_node = MeshInstance3D.new()
	_skin_node.name = "Skin"
	_skin_node.mesh = f.mesh
	_skin_node.skin = f.skin
	_skin_node.material_override = _cloth
	_skin_node.custom_aabb = ROOM
	_skin_node.layers = NightPlace.LAYER_PERSON
	_joints.add_child(_skin_node)
	_skin_node.skeleton = NodePath("..")

	_prop = Node3D.new()
	_prop.name = "Weapon"
	add_child(_prop)
	_arm_with(kind)

	# The ring and the contact shadow stay on the paving when the body falls.
	_ring = _flat(self, _share("person ring", func() -> Mesh: return _make_annulus(0.34, 0.375, 40)), null)
	_ring.name = "Ring"
	_ring.position.y = 0.022
	_shade = _flat(self, _share("person shadow", func() -> Mesh: return _make_annulus(0.0, 0.42, 24)),
		_share("person shade", func() -> Material: return _paper(Color(_rgb(0x03070B), 0.5))))
	_shade.name = "Shadow"
	# It follows the hips. However near the camera that brings it, it is under the ring.
	_shade.sorting_offset = -1.0


static func _paint(what: String, values: Dictionary) -> ShaderMaterial:
	var skin := ShaderMaterial.new()
	skin.shader = _share("person " + what, func() -> Shader:
		var modes: String = {
			"CLOTH": "fog_disabled, ambient_light_disabled;\nstencil_mode write, compare_always, 1",
			"INK": "fog_disabled, unshaded, cull_front, skip_vertex_transform;\nstencil_mode write, compare_always, 1",
			"HIDDEN": "fog_disabled, unshaded, skip_vertex_transform, depth_draw_never, depth_test_inverted;\nstencil_mode read, compare_not_equal, 1",
		}[what]
		var shader := Shader.new()
		shader.code = "shader_type spatial;\nrender_mode %s;\n#define %s\n#include \"%s\"\n" % [modes, what, LOOK]
		return shader)
	for name: String in values:
		skin.set_shader_parameter(name, values[name])
	return skin


static func _beam(hex: int) -> Vector3:
	var c := _rgb(hex).srgb_to_linear()
	return Vector3(c.r, c.g, c.b)


## The ink is measured in the screen's own pixels, and the shader works out the
## rest from the size of the picture.
func _pace_line() -> void:
	if _line != pixel_ratio:
		_line = pixel_ratio
		_ink.set_shader_parameter("ratio", _line)
		_dots.set_shader_parameter("ratio", _line)


func _paint_dim() -> void:
	if not _cloth:
		return
	_cloth.set_shader_parameter("dim", dim)
	_ink.set_shader_parameter("dim", dim)
	# Nobody looks for somebody who is down, or has no part in this.
	_dots.set_shader_parameter("dim", 1.0 if _down else dim)


## The web's four things to hold, made of a few plain shapes.
func _arm_with(what: String) -> void:
	match what:
		"bat":
			_part("bat", _make_bat, 0xB98A52, 0.55)
			_part("bat grip", _make_grip, 0x1C1D20, 0.9).position.y = 0.02
		"knife":
			_part("knife grip", _box.bind(Vector3(0.022, 0.11, 0.030)), 0x20242A, 0.7)
			_part("knife blade", _box.bind(Vector3(0.006, 0.115, 0.024)), 0xD5DDE2, 0.25, 0.9).position = Vector3(0, 0.112, 0.002)
		"gun":
			var grip := _part("gun grip", _box.bind(Vector3(0.028, 0.10, 0.042)), 0x17191C, 0.7)
			grip.position.z = -0.004
			grip.rotation.x = 0.18
			_part("gun slide", _box.bind(Vector3(0.030, 0.038, 0.175)), 0x2A2E33, 0.42, 0.6).position = Vector3(0, 0.062, 0.055)


func _part(what: String, make: Callable, colour: int, rough: float, metal := 0.0) -> MeshInstance3D:
	var node := _flat(_prop, _share("held " + what, make),
		_share("held stuff " + what, func() -> Material: return _solid(_rgb(colour), rough, metal)))
	node.layers = NightPlace.LAYER_PERSON
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	node.set_meta("colour", _rgb(colour))
	node.set_meta("rough", rough)
	node.set_meta("metal", metal)
	return node


static func _box(size: Vector3) -> Mesh:
	var box := BoxMesh.new()
	box.size = size
	return box


static func _make_grip() -> Mesh:
	var grip := CylinderMesh.new()
	grip.top_radius = 0.0165
	grip.bottom_radius = 0.0165
	grip.height = 0.17
	grip.radial_segments = 10
	grip.rings = 0
	return grip


## A bat turned on a lathe: how thick it is at each height.
static func _make_bat() -> Mesh:
	const LINE := [[0, -0.09], [0.021, -0.09], [0.021, -0.075], [0.0135, -0.06], [0.0135, 0.16],
		[0.022, 0.36], [0.031, 0.52], [0.033, 0.63], [0.026, 0.67], [0, 0.68]]
	const SIDES := 12
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in LINE.size() - 1:
		for k in SIDES:
			var corners: Array[Vector3] = []
			for c: Vector2i in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(1, 1), Vector2i(0, 0), Vector2i(1, 1), Vector2i(0, 1)]:
				var way := TAU * (k + c.y) / SIDES
				corners.append(Vector3(sin(way) * LINE[i + c.x][0], LINE[i + c.x][1], cos(way) * LINE[i + c.x][0]))
			for corner in corners:
				st.add_vertex(corner)
	st.index()
	st.generate_normals()
	return st.commit()
