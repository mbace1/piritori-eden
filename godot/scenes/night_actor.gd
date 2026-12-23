class_name NightActor
extends Node3D
## One person in a Night Shift fight (C.19).
##
## A port of `web/fight-module/stand-in.js`, line for line where it matters:
## the same ellipsoids, the same two-bone elbows and knees, the same numbers.
## The web draws only these neutral stand-ins in a fight (owner 2026-10-02,
## `DESIGN_AUTHORITY.md`), so there is no rig and no clip here to load. When the
## web's file changes, this one follows it, and `tests/test_night_actor.gd`
## compares the two joint by joint.
##
## The whole body is ONE MultiMesh of a ten-sided ball, posed again every frame.
## Limbs cannot come apart: each segment is drawn between two joints and the next
## one starts at the joint the last one ended on.
##
## The feet are the origin and +Z is forward, as on the web.

## A timed mode ran out and the figure went back to idle. `down` never sends it
## (nobody got up), and neither does a mode that another `play` cut short.
signal finished(mode: String)

## Keeps every pose and stops the idle breathing. Static: it is the player's
## setting, not one figure's.
static var reduced_motion := false

## The web's `a.covered`: this person is standing at a low wall, so their idle is
## a crouch until it is cleared. `play("duck")` is the same crouch for a while.
var covered := false
## The web's `a.peek`: 0 is down behind the wall, 1 is up over it to shoot.
var peek := 0.0
## How far the crouch has dropped the chest, in metres. The web lowers the point
## a hit lands on by this much.
var duck := 0.0

## Modes that have no end of their own. `grip` is the raised aim, held for as
## long as the player is choosing.
const HELD: Array[String] = ["idle", "down", "grip"]
const TIMED: Array[String] = ["walk", "strike", "shoot", "brace", "item", "hit",
	"duck", "rise", "talk", "reload"]

const MAX_PARTS := 26
## Where the web hangs a name tag, standing and lying.
const TAG_STANDING := 2.15
const TAG_DOWN := 0.45
## The lowest point of the body sits this far up, so it is on the paving and not
## in it.
const FLOOR := 0.015
## three.js starts a ball's ten sides on X and Godot starts them on Z. Without
## this quarter turn every torso is 5% narrower than the web's.
const QUARTER_TURN := Basis(Vector3(0, 0, -1), Vector3(0, 1, 0), Vector3(1, 0, 0))

const COAT_PLAYER := 0x458C81
const COAT_OPPONENT := 0xB86343
const RING_PLAYER := 0x8FC5AE
const RING_OPPONENT := 0xE3A18A
const RING_SELECTED := 0xE7F3D0

const TROUSERS := [0x222E35, 0x303337, 0x313A36, 0x3B3435, 0x26323A]
const SKIN := [0xC8AA8A, 0xB88E6D, 0xD0B397, 0x9B7057, 0x795744]
const SOLES := [0x8F958B, 0xD0CEC4, 0x626A6D, 0x9A8D7C]
const ACCENTS := [0x263037, 0x4A4339, 0x303936, 0x3D3034]

enum Paint { COAT, DARK, SKIN, SOLE, ACCENT }

## Godot turns a MultiMesh normal by the instance's matrix without undoing its
## scale, so a long thin limb is lit as if it were flat. This divides the scale
## out first, which is what three.js does for the web.
const BODY_SHADER := "
shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;

void vertex() {
	vec3 stretch = vec3(length(MODEL_MATRIX[0].xyz), length(MODEL_MATRIX[1].xyz),
		length(MODEL_MATRIX[2].xyz));
	vec3 n = NORMAL / stretch;
	NORMAL = n / stretch / length(n);
}

void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 0.68;
	METALLIC = 0.025;
}
"

# Everything that is the same for every figure is made once and shared.
static var _shared := {}

var _mode := "idle"
var _elapsed := 0.0
var _duration := 1.0
var _down := false
var _cover_blend := 0.0
var _walk_speed := 1.45
var _still_for := 0.0
var _last_at := Vector3.ZERO

var _side_ring := RING_PLAYER
var _selected := false
var _gun := false
var _knife := false

# What the seed decided about this person.
var _width := 1.0
var _leg_width := 1.0
var _sole_length := 0.18
var _idle_phase := 0.0
var _long_coat := false
var _beanie := false
var _bag := false
var _scarf := false
var _paints: PackedColorArray = []

var _body: Node3D
var _multi: MultiMesh
var _prop: Node3D
var _ring: MeshInstance3D

# The pose as numbers. The support solve needs it, and so do the tests: a
# headless MultiMesh does not remember what it was given.
var _count := 0
var _painted := false
var _centers: PackedVector3Array = []
var _shapes: Array[Basis] = []


func setup(unit: Dictionary) -> void:
	for old in get_children():
		remove_child(old)
		old.queue_free()
	var player := String(unit.get("side", "player")) == "player"
	var muscle := String(unit.get("role", "")) == "muscle"
	var equipment := String(unit.get("equipment", "baseball-bat"))
	_gun = equipment.contains("handgun")
	_knife = equipment == "folding-knife"
	_side_ring = RING_PLAYER if player else RING_OPPONENT

	# The seed picks looks and never stats, by the web's own shifts, so a person
	# has the same coat, cap and bag in both builds.
	var raw: Variant = unit.get("appearanceSeed")
	var given := raw is int or raw is float
	var seed_bits := (int(raw) if given else _hash(String(unit.get("id", "")))) & 0xFFFFFFFF
	_width = (1.12 if muscle else 0.9) * (0.94 + ((seed_bits >> 4) % 9) * 0.012)
	_leg_width = 0.92 + ((seed_bits >> 9) % 7) * 0.025
	_long_coat = (seed_bits >> 12) % 3 == 0
	_beanie = (seed_bits >> 15) % 4 == 0
	_bag = (seed_bits >> 17) % 3 == 0
	_scarf = (seed_bits >> 19) % 5 == 0
	_sole_length = 0.18 + ((seed_bits >> 22) % 3) * 0.012
	_idle_phase = (seed_bits % 628) / 100.0
	var coat: Variant = unit.get("color")
	if not (coat is int or coat is float):
		coat = COAT_PLAYER if player else COAT_OPPONENT
	_paints = PackedColorArray([
		_rgb(int(coat)),
		_rgb(TROUSERS[(seed_bits >> 2) % TROUSERS.size()]),
		_rgb(SKIN[(seed_bits >> 7) % SKIN.size()]),
		_rgb(SOLES[(seed_bits >> 13) % SOLES.size()]),
		_rgb(ACCENTS[(seed_bits >> 18) % ACCENTS.size()]),
	])
	_build(equipment)

	covered = false
	peek = 0.0
	_cover_blend = 0.0
	_selected = false
	_down = false
	_set_mode("idle", 1.0)
	if not bool(unit.get("alive", true)):
		_set_mode("down", 1.0)
		_elapsed = 1.0
	_pose(0.0)
	_paint_ring()


## Start a mode. Timed ones run `duration` seconds and go back to idle. A walk
## goes on past its time while the figure is still being moved, so feet never
## slide in idle and never pace on the spot.
func play(mode: String, duration: float = 0.8) -> void:
	if _down and mode != "rise":
		return
	_set_mode(mode if mode in HELD or mode in TIMED else "idle", duration)
	_paint_ring()


func face(direction: Vector3) -> void:
	if Vector2(direction.x, direction.z).length_squared() > 0.000001:
		rotation.y = atan2(direction.x, direction.z)


func set_selected(on: bool) -> void:
	_selected = on
	_paint_ring()


func head_height() -> float:
	return TAG_DOWN if _down else TAG_STANDING


func current_mode() -> String:
	return _mode


## Ground speed in metres a second, which sets the step rate. The web walks a
## route at 2.1.
func set_walk_speed(speed: float) -> void:
	_walk_speed = speed


## Where a shot leaves the gun, in world space.
func muzzle_position() -> Vector3:
	return _prop.to_global(Vector3(0, 0.05, 0.29))


func _process(delta: float) -> void:
	advance(delta)


## One frame. Public so a test or a contact sheet can stop the clock.
func advance(delta: float) -> void:
	if _down and _elapsed >= _duration:
		return
	_elapsed += delta
	_pose(delta)
	_still_for = _still_for + delta if position.is_equal_approx(_last_at) else 0.0
	_last_at = position
	if _mode in HELD or _elapsed < _duration:
		return
	if _mode == "walk" and _still_for < 0.1:
		return
	var ended := _mode
	_set_mode("idle", 1.0)
	finished.emit(ended)


func _set_mode(mode: String, duration: float) -> void:
	_mode = mode
	_elapsed = 0.0
	_duration = maxf(duration, 0.01)
	_down = mode == "down"
	_prop.visible = not mode in ["item", "talk", "down"]


# ── The pose ─────────────────────────────────────────────────────────────────

func _pose(delta: float) -> void:
	# `duck` is the idle stance at a wall; everything below treats it as that.
	var stance := "idle" if _mode == "duck" else _mode
	var at_wall := covered or _mode == "duck"
	var low := 1.0 if at_wall and stance != "walk" and not _down else 0.0
	_cover_blend = lerpf(_cover_blend, low, 1.0 - exp(-18.0 * delta))
	if low == 0.0 and _cover_blend < 0.001:
		_cover_blend = 0.0
	_count = 0

	var t := minf(1.0, _elapsed / _duration)
	var pulse := sin(PI * t)
	var ease := t * t * (3.0 - 2.0 * t)
	var walking := stance == "walk"
	var cycle := _elapsed * TAU * _walk_speed / 0.68
	var breathing := stance == "idle" and _cover_blend == 0.0 and not reduced_motion
	var sway := sin(_elapsed * 1.35 + _idle_phase) * 0.018 if breathing else 0.0
	var breath := sin(_elapsed * 1.7 + _idle_phase) * 0.008 if breathing else 0.0
	var lean := 0.0
	match stance:
		"strike": lean = pulse * 0.18
		"hit": lean = -pulse * 0.16
		"idle": lean = 0.06 if at_wall else 0.06 * _cover_blend
	duck = 0.26 * _cover_blend * (1.0 - peek)

	var hips := Vector3(sway * 0.45, 0.90 - duck, -duck * 0.26)
	_put(Vector3(sway, 1.20 - duck + breath, 0.02 + lean),
		Vector3(0.255 * _width, 0.365 if _long_coat else 0.34, 0.17), Paint.COAT)
	_put(hips, Vector3(0.20 * _width, 0.16, 0.15), Paint.DARK)
	if _long_coat:
		_put(Vector3(sway * 0.6, 1.00 - duck, -0.005),
			Vector3(0.245 * _width, 0.24, 0.155), Paint.COAT)
	if _bag:
		_put(Vector3(sway, 1.20 - duck, -0.18), Vector3(0.19 * _width, 0.23, 0.09), Paint.ACCENT)
	# Head, hair, then what is worn on it, then the nose and the brow.
	_put(Vector3(sway, 1.65 - duck, 0.03 + lean), Vector3(0.166, 0.20, 0.165), Paint.SKIN)
	_put(Vector3(sway, 1.77 - duck, 0.007 + lean), Vector3(0.17, 0.105, 0.16), Paint.DARK)
	if _beanie:
		_put(Vector3(sway, 1.86 - duck, 0.005 + lean), Vector3(0.145, 0.085, 0.145), Paint.ACCENT)
	if _scarf:
		_put(Vector3(sway, 1.49 - duck, 0.015 + lean), Vector3(0.18 * _width, 0.055, 0.15), Paint.ACCENT)
	_put(Vector3(sway, 1.66 - duck, 0.19 + lean), Vector3(0.06, 0.05, 0.05), Paint.SKIN)
	_put(Vector3(sway, 1.715 - duck, 0.188 + lean), Vector3(0.075, 0.016, 0.018), Paint.DARK)

	for side: float in [-1.0, 1.0]:
		var phase := cycle + (PI if side < 0.0 else 0.0)
		var swing := sin(phase) if walking else 0.0
		var hip := hips + Vector3(side * 0.125, 0, 0)
		var foot := Vector3(side * 0.135 + sway * 0.3, 0.105 + maxf(0.0, swing) * 0.14,
			cos(phase) * 0.22 if walking else 0.04)
		foot = _reach(hip, foot, 0.42, 0.40)
		var knee := _bend(hip, foot, 0.42, 0.40, Vector3(0, 0, 1))
		_limb(hip, knee, 0.105 * _width * _leg_width, Paint.DARK)
		_limb(knee, foot, 0.083 * _leg_width, Paint.DARK)
		_put(foot + Vector3(0, -0.035, 0.055),
			Vector3(0.105 * (0.95 + _leg_width * 0.05), 0.069, _sole_length), Paint.SOLE)

		var shoulder := Vector3(side * 0.245 * _width + sway, 1.43 - duck + breath * 0.5, 0.01 + lean)
		var hand := _reach(shoulder, _hand(stance, side, t, pulse, sway, swing), 0.31, 0.29)
		var elbow := _bend(shoulder, hand, 0.31, 0.29, Vector3(side, 0.1, 0.35))
		_limb(shoulder, elbow, 0.09 * _width, Paint.COAT)
		_limb(elbow, hand, 0.075, Paint.COAT)
		_put(hand, Vector3(0.068, 0.077, 0.065), Paint.SKIN)
		if side < 0.0:
			_hold(stance, hand, pulse)

	if not _painted:
		_multi.visible_instance_count = _count
		_painted = true
	var tip := 0.0
	if stance == "rise":
		tip = -PI * 0.5 * (1.0 - ease)
	elif _down:
		tip = -PI * 0.5 * ease
	_settle(tip)


## Where a hand is going, before the arm's own length has its say.
func _hand(stance: String, side: float, t: float, pulse: float, sway: float, swing: float) -> Vector3:
	match stance:
		"brace":
			return Vector3(side * 0.19, 1.48 - duck, 0.28)
		"shoot", "grip":
			var recoil := maxf(0.0, 1.0 - absf(t - 0.38) * 9.0) if stance == "shoot" else 0.0
			return Vector3(side * 0.075, 1.36 - duck + recoil * 0.055, 0.52 - recoil * 0.10)
		"reload":
			return Vector3(side * 0.08, 1.14 - duck, 0.27 + (pulse * 0.12 if side > 0.0 else 0.0))
		"strike" when side < 0.0:
			if _knife:
				return Vector3(-0.15, 1.15, 0.06 + pulse * 0.48)
			# A slow draw back, then the bat comes through and past the target.
			var arc := sin((t if t < 0.3 else 0.3 + (t - 0.3) / 0.7) * PI)
			return Vector3(-0.34 + arc * 0.43, 1.20 + arc * 0.25, 0.10 + arc * 0.32)
		"item":
			return Vector3(side * 0.07, 1.10, 0.28)
		"talk" when side < 0.0:
			return Vector3(-0.36, 1.23, 0.22 + pulse * 0.10)
		"idle" when _gun and _cover_blend > 0.01:
			return Vector3(side * 0.08, 1.12 - duck, 0.30)
	return Vector3(side * 0.32 + sway, 1.00 - duck, 0.09 - swing * 0.17)


## The weapon goes with the right hand, always.
func _hold(stance: String, hand: Vector3, pulse: float) -> void:
	var pitch := 0.0
	var roll := 0.0 if _gun else -0.16
	if stance == "strike":
		pitch = PI * 0.5 if _knife else -0.65 + pulse * 2.0
		if not _knife:
			roll = -1.3 + pulse * 2.1
	elif _gun and stance == "idle":
		pitch = 0.85
	# three.js composes its default angles as X * Y * Z; Godot's default is not.
	_prop.transform = Transform3D(Basis.from_euler(Vector3(pitch, 0, roll), EULER_ORDER_XYZ), hand)


## Tip the body and set it down on its lowest point, whatever that is: a sole
## when standing, a shoulder blade when lying. This is why nobody is ever in the
## floor or above it.
func _settle(tip: float) -> void:
	var turn := Basis(Vector3.RIGHT, tip)
	var lowest := INF
	for i in _count:
		var s := turn * _shapes[i]
		lowest = minf(lowest, (turn * _centers[i]).y - Vector3(s.x.y, s.y.y, s.z.y).length())
	_body.transform = Transform3D(turn, Vector3(0, FLOOR - lowest, 0))


# ── Limbs ────────────────────────────────────────────────────────────────────

func _put(at: Vector3, size: Vector3, paint: Paint, turn := Basis.IDENTITY) -> void:
	var shape := Basis(turn.x * size.x, turn.y * size.y, turn.z * size.z)
	_centers[_count] = at
	_shapes[_count] = shape
	_multi.set_instance_transform(_count, Transform3D(shape * QUARTER_TURN, at))
	if not _painted:
		_multi.set_instance_color(_count, _paints[paint])
	_count += 1


func _limb(from: Vector3, to: Vector3, radius: float, paint: Paint) -> void:
	var span := to - from
	var along := span.normalized()
	# A ball has no top, so point the short way round: a leg hangs almost straight
	# down, where the turn from UP is undefined and the limb would spin.
	if along.y < 0.0:
		along = -along
	_put((from + to) * 0.5, Vector3(radius, span.length() * 0.5 + radius * 0.18, radius), paint,
		Basis(Quaternion(Vector3.UP, along)))


## The end of a limb, pulled in to what the two bones can reach.
func _reach(root: Vector3, end: Vector3, upper: float, lower: float) -> Vector3:
	var span := end - root
	return root + span.normalized() * clampf(span.length(), 0.02, upper + lower - 0.002)


## The elbow or knee between them, bending toward `pole`.
func _bend(root: Vector3, end: Vector3, upper: float, lower: float, pole: Vector3) -> Vector3:
	var span := end - root
	var distance := span.length()
	var axis := span / distance
	var side := (pole - axis * pole.dot(axis)).normalized()
	var along := (upper * upper - lower * lower + distance * distance) / (2.0 * distance)
	return root + axis * along + side * sqrt(maxf(0.0, upper * upper - along * along))


# ── Building ─────────────────────────────────────────────────────────────────

func _build(equipment: String) -> void:
	_centers.resize(MAX_PARTS)
	_shapes.resize(MAX_PARTS)
	_painted = false

	_body = Node3D.new()
	_body.name = "Body"
	add_child(_body)
	_multi = MultiMesh.new()
	_multi.transform_format = MultiMesh.TRANSFORM_3D
	_multi.use_colors = true
	_multi.mesh = _share("ball", _make_ball)
	_multi.instance_count = MAX_PARTS
	var parts := MultiMeshInstance3D.new()
	parts.name = "Parts"
	parts.multimesh = _multi
	parts.material_override = _share("cloth", _make_cloth)
	# Big enough for any pose, so no frame spends time measuring the body.
	parts.custom_aabb = AABB(Vector3(-1, -0.5, -1), Vector3(2, 3, 2))
	_body.add_child(parts)

	_prop = Node3D.new()
	_prop.name = "Weapon"
	_body.add_child(_prop)
	var metal := _rgb(0x292F32) if _gun else _rgb(0xA4B0B5) if _knife else _rgb(0x796348)
	var weapon := _flat(_prop, _share("weapon:" + equipment, _make_weapon),
		_share("metal:" + equipment, func() -> Material: return _solid(metal, 0.58, 0.6 if _gun else 0.0)))
	weapon.position = Vector3(0, 0.05, 0.13) if _gun else Vector3(0, 0.13 if _knife else 0.25, 0.06)
	var handle := _flat(_prop, _share("handle:%s" % _gun, _make_handle),
		_share("rubber", func() -> Material: return _solid(_rgb(0x252B2C), 0.8, 0.0)))
	handle.position = Vector3(0, -0.02, 0)

	# The ring and the contact shadow stay on the paving when the body falls.
	_ring = _flat(self, _share("ring", func() -> Mesh: return _make_annulus(0.34, 0.39, 32)), null)
	_ring.name = "Ring"
	_ring.position.y = 0.025
	var shadow := _flat(self, _share("shadow", func() -> Mesh: return _make_annulus(0.0, 0.46, 24)),
		_share("shade", func() -> Material: return _paper(Color(_rgb(0x071119), 0.32))))
	shadow.name = "Shadow"
	shadow.position.y = 0.014


func _paint_ring() -> void:
	var tint := _rgb(RING_SELECTED if _selected else _side_ring)
	tint.a = 0.25 if _down else 1.0
	# Priority 1: the web paints the ring over the contact shadow, not under it.
	_ring.material_override = _share("ring:" + tint.to_html(), func() -> Material: return _paper(tint, 1))
	_ring.scale = Vector3.ONE * (1.18 if _selected else 1.0)


func _flat(parent: Node3D, mesh: Mesh, material: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.material_override = material
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(node)
	return node


static func _share(key: String, make: Callable) -> Resource:
	if not _shared.has(key):
		_shared[key] = make.call()
	return _shared[key]


func _make_ball() -> Mesh:
	var ball := SphereMesh.new()
	ball.radius = 1.0
	ball.height = 2.0
	ball.radial_segments = 10
	ball.rings = 7
	return ball


func _make_cloth() -> Material:
	var cloth := ShaderMaterial.new()
	cloth.shader = Shader.new()
	cloth.shader.code = BODY_SHADER
	return cloth


func _make_weapon() -> Mesh:
	if _gun or _knife:
		var box := BoxMesh.new()
		box.size = Vector3(0.075, 0.10, 0.29) if _gun else Vector3(0.028, 0.20, 0.07)
		return box
	var bat := CylinderMesh.new()
	bat.top_radius = 0.046
	bat.bottom_radius = 0.025
	bat.height = 0.69
	bat.radial_segments = 10
	bat.rings = 0
	return bat


func _make_handle() -> Mesh:
	var box := BoxMesh.new()
	box.size = Vector3(0.06, 0.15 if _gun else 0.12, 0.075)
	return box


## A flat ring on the ground, or a disc when `inner` is nothing.
static func _make_annulus(inner: float, outer: float, steps: int) -> Mesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in steps + 1:
		var spoke := Vector3(cos(TAU * i / steps), 0, sin(TAU * i / steps))
		st.set_normal(Vector3.UP)
		st.add_vertex(spoke * inner)
		st.set_normal(Vector3.UP)
		st.add_vertex(spoke * outer)
	return st.commit()


static func _solid(color: Color, roughness: float, metallic: float) -> Material:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = roughness
	mat.metallic = metallic
	mat.diffuse_mode = BaseMaterial3D.DIFFUSE_LAMBERT
	return mat


## Paint on the paving: unlit, and it never hides what is drawn over it.
static func _paper(color: Color, priority := 0) -> Material:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.depth_draw_mode = BaseMaterial3D.DEPTH_DRAW_DISABLED
	mat.render_priority = priority
	return mat


## 0xRRGGBB, as the web writes a colour. Not taken out of sRGB: 4.7 does that to
## a MultiMesh's colours itself, and doing it twice turns every coat to mud.
static func _rgb(value: int) -> Color:
	return Color.hex((value << 8) | 0xFF)


## FNV-1a, the web's own, so an id with no seed still finds the same person.
static func _hash(text: String) -> int:
	var h := 2166136261
	for i in text.length():
		h = ((h ^ text.unicode_at(i)) * 16777619) & 0xFFFFFFFF
	return h
