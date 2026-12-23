class_name NightStaging
extends Node3D
## How one swing or one shot is SHOWN with real people: turn to face, a close
## view, a step in, contact, a held beat, the fall, and back to the board.
##
## A port of the web's `fight-module/blow.js`, with its numbers. Nothing here
## decides anything: `NightFight` has already said who was hit, and this is told
## and acts it out. `NightBattle` lends it the clock, the people, the camera and
## the words over their heads.

## Metres between two people when a swing lands.
const REACH := {"bat": 0.98, "knife": 0.86, "fists": 0.80}
const SWING := 0.95
const LANDS := 0.44
const SHOT := 0.75
const FIRES := 0.39
## How long a knockdown takes, and how far into it the paving is.
const FALLS := 1.05
const GROUND := 0.62
## Seconds both bodies are held still when it lands, and how far a body is
## shoved. A knockdown gets half as much again.
const HELD := {"body": 0.13, "guard": 0.07}
const SHOVED := {"body": 0.20, "guard": 0.08}
const JOLT := {"body": 0.65, "guard": 0.4}

const BURST := {"body": Color("#D9482F"), "guard": Color("#86B9BD"), "cover": Color("#B7AA92")}
## What flies off it, and for how long.
const CHIP := {"body": Color("#E8B291"), "guard": Color("#99D9DF"), "cover": Color("#C6B392"), "miss": Color("#8EA2AB")}
const CHIPS := 10
const FLIES := 0.6
const INK := Color("#0A0705")
const PAPER := Color("#F7E8C6")
const RIBBON := Color("#F4DFB8")
const FLASH := Color("#FFDF99")

## Flat ink, drawn over everything: it is a mark on the picture, not a thing.
const FLAT := """shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled%s;
#include "res://scenes/night_tone.gdshaderinc"
uniform float left = 1.0;
uniform vec3 tint = vec3(1.0);
void fragment() {
	ALBEDO = encode(from_screen(COLOR.rgb * tint));
	ALPHA = COLOR.a * left;
}
"""

var _b: NightBattle
var _bursts: Array[Dictionary] = []
var _flying: Array[Dictionary] = []
var _trail: Array[Dictionary] = []
var _sweeping: NightPerson
## Who is in the blow being shown, so nobody turns them away from each other.
var fighting: Array = []
var _jolt := 0.0
var _jolt_at := -1.0
var _ribbon: ImmediateMesh
var _over: ShaderMaterial


func _init(battle: NightBattle) -> void:
	_b = battle


func _ready() -> void:
	_over = _material(", depth_test_disabled")
	_over.render_priority = 20
	_ribbon = ImmediateMesh.new()
	var node := MeshInstance3D.new()
	node.mesh = _ribbon
	node.material_override = _material("")
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.custom_aabb = AABB(Vector3(-20, -2, -20), Vector3(40, 8, 40))
	add_child(node)


func attack(e: Dictionary) -> void:
	if _b.actor(e["id"]).kind == "gun":
		await _shot(e)
	else:
		await _blow(e)


# ── a swing ────────────────────────────────────────────────────────────────

func _blow(e: Dictionary) -> void:
	var a: NightPerson = _b.actor(e["id"])
	var b: NightPerson = _b.actor(e["target"])
	var home := a.position
	var there := b.position
	var way := (there - home) * Vector3(1, 0, 1)
	var gap := way.length()
	way = way.normalized()
	var impact: String = e["impact"]
	fighting = [e["id"], e["target"]]
	# Each pose is held until the next order, however long the picture takes.
	a.stays = true
	b.stays = true
	a.covered = false
	b.covered = false
	a.play("idle")
	var step := home + way * maxf(0.0, gap - REACH[a.kind])
	_b.open_view({"kind": "blow", "id": e["id"], "target": e["target"], "from": step, "to": there,
		"fall": way if e["down"] else Vector3.ZERO})
	var turn_a := _turning(a, way)
	var turn_b := _turning(b, -way)
	await _b.tween(0.34, func(t: float) -> void:
		_b.view_strength(t)
		turn_a.call(_gently(t))
		turn_b.call(_gently(t)))
	if not is_inside_tree():
		return
	a.play("strike", SWING)
	_sweeping = a
	_trail.clear()
	if impact == "guard":
		b.play("brace", 0.8)
	var did := {}
	var air := _b.air(a, SWING * LANDS)
	await _b.tween(SWING * LANDS, func(t: float) -> void:
		air.call(t)
		if t > 0.5 and not did.has("step"):
			did["step"] = true
			_b.hear("step", a.position)
		a.position = home.lerp(step, _gently(maxf(0.0, (t - 0.35) / 0.65)))
		if impact == "miss" and t > 0.78 and not did.has("gone"):
			did["gone"] = true
			b.play("dodge", 0.7))
	if not is_inside_tree():
		return
	a.at("strike", LANDS)
	var where := there + way * (-0.04 if impact == "miss" else -0.14)
	where.y = b.height * (0.83 if impact == "body" else 0.94 if impact == "miss" else 0.79)
	var shoved: Vector3 = await _land(a, b, e, where, way)
	if not is_inside_tree():
		return
	_b.hear("step", a.position, 0.8)
	await _b.tween(0.34, func(t: float) -> void:
		_b.view_strength(1.0 - t)
		a.position = step.lerp(home, _gently(t))
		if not e["down"]:
			b.position = shoved.lerp(there, _gently(t)))
	if not is_inside_tree():
		return
	_settle(a, b, e, home, there)


# ── a shot ─────────────────────────────────────────────────────────────────

## A shot is two pictures: who fires, then who it was fired at. The street
## between them can be the length of the board, and on a phone one picture of
## both would make two dots of them.
func _shot(e: Dictionary) -> void:
	var a: NightPerson = _b.actor(e["id"])
	var b: NightPerson = _b.actor(e["target"])
	var home := a.position
	var there := b.position
	var way := ((there - home) * Vector3(1, 0, 1)).normalized()
	var impact: String = e["impact"]
	fighting = [e["id"], e["target"]]
	# Each pose is held until the next order, however long the picture takes.
	a.stays = true
	b.stays = true
	_b.stance(e["id"])
	_b.stance(e["target"])
	var hidden := a.covered
	_b.open_view({"kind": "solo", "id": e["id"], "target": e["target"], "subject": e["id"], "from": home,
		"way": way, "line": way, "fall": Vector3.ZERO}, 1.0)
	a.play("grip", 0.3)
	a.face(way)
	var turn_b := _turning(b, -way)
	await _b.tween(0.42, func(t: float) -> void:
		if not b.covered:
			turn_b.call(_gently(minf(1.0, t * 1.4)))
		if hidden:
			a.peek = maxf(a.peek, minf(1.0, t * 2.2)))
	if not is_inside_tree():
		return
	a.play("shoot", SHOT)
	await _b.tween(SHOT * (FIRES - 0.12))
	if not is_inside_tree():
		return
	a.at("shoot", FIRES)
	var where := there - way * 0.14
	where.y = (0.98 if impact == "miss" else 0.72) * b.height - b.duck
	if impact == "miss":
		where += Vector3(-way.z, 0, way.x) * 0.34
	elif impact == "cover":
		where = _b.cover_point(e["forecast"])
	if impact == "guard":
		b.play("brace", 0.7)
	elif impact != "body" and not b.covered:
		b.play("dodge", 0.7)
	if not NightActor.reduced_motion:
		_shake(0.5)
	_trace(a.muzzle_position(), where)
	_b.hear("shot", a.position)
	await _b.tween(0.2)
	if not is_inside_tree():
		return
	_b.open_view({"kind": "solo", "id": e["id"], "target": e["target"], "subject": e["target"], "from": there,
		"way": -way, "line": way, "fall": way if e["down"] else Vector3.ZERO}, 1.0)
	var shoved: Vector3 = await _land(a, b, e, where, way)
	if not is_inside_tree():
		return
	if not e["down"]:
		await _b.tween(0.2, func(t: float) -> void: b.position = shoved.lerp(there, _gently(t)))
		if not is_inside_tree():
			return
	a.peek = 0.0
	_settle(a, b, e, home, there)


# ── what both share ────────────────────────────────────────────────────────

## Contact: the exact frame it lands on, held, with everything at once. Returns
## where the shove left whoever was hit.
func _land(a: NightPerson, b: NightPerson, e: Dictionary, where: Vector3, way: Vector3) -> Vector3:
	var calm := NightActor.reduced_motion
	var impact: String = e["impact"]
	var there := b.position
	var big := 1.35 if e["down"] else 1.0
	var held: float = 0.0 if calm else HELD.get(impact, 0.0) * big
	var push: float = SHOVED.get(impact, 0.0) * big
	if impact == "body":
		b.play("down" if e["down"] else "hit", FALLS if e["down"] else 0.62)
	if impact != "miss":
		_burst(where - way * 0.12, impact, (0.28 if impact == "body" and a.kind != "gun" else 0.20) * big)
	if not calm:
		_chips(where, impact)
	a.stop(held)
	b.stop(held)
	if not calm and JOLT.has(impact):
		_shake(1.0 if e["down"] else JOLT[impact])
	_b.landed(e, where)
	if e["down"]:
		_b.later(held + FALLS * GROUND, func() -> void: _b.hear("fall", there))
	await _b.tween(held + 0.01)
	var shoved := there + way * push
	await _b.tween(0.42, func(t: float) -> void: b.position = there.lerp(shoved, 1.0 - pow(1.0 - t, 3.0)))
	# Long enough to read what it did.
	await _b.tween(0.45 if e["down"] else 0.18)
	return shoved


func _settle(a: NightPerson, b: NightPerson, e: Dictionary, home: Vector3, there: Vector3) -> void:
	_sweeping = null
	fighting = []
	a.position = home
	a.stays = false
	b.stays = false
	a.play("idle")
	_b.stance(e["id"])
	if not e["down"]:
		b.position = there
		b.play("idle")
		_b.stance(e["target"])
	_b.close_view()


static func _gently(t: float) -> float:
	return t * t * (3.0 - 2.0 * t)


## Called with 0 to 1, turns somebody from where they look to look along `way`.
func _turning(who: NightPerson, way: Vector3) -> Callable:
	var from := who.rotation.y
	var by := angle_difference(from, atan2(way.x, way.z))
	return func(k: float) -> void:
		if who.current_mode() != "down":
			who.rotation.y = from + by * k


# ── every frame ────────────────────────────────────────────────────────────

## Who looks at whom, who is dimmed, and what is still in the air.
func tick(delta: float, close: bool) -> void:
	var rules := NightRules.units(_b.fight.b)
	var standing := rules.filter(func(u): return u["alive"] and not u["evacuated"])
	for u in rules:
		var a: NightPerson = _b.actor(u["id"])
		var out: bool = close and not u["id"] in fighting
		a.dim = lerpf(a.dim, 1.0 if out else 0.0, 1.0 - exp(-16.0 * delta))
		a.ring_shown = not close
		# Nobody stands with their back to a fight: turn to the nearest rival. The
		# two in the blow keep facing each other, since the rules have already
		# counted whoever falls as fallen.
		if a.current_mode() != "idle" or a.covered or u["id"] in fighting:
			continue
		var best: NightPerson = null
		for v in standing:
			if v["side"] == u["side"]:
				continue
			var other: NightPerson = _b.actor(v["id"])
			if best == null or other.position.distance_squared_to(a.position) < best.position.distance_squared_to(a.position):
				best = other
		if best != null:
			var to := best.position - a.position
			a.rotation.y += angle_difference(a.rotation.y, atan2(to.x, to.z)) * (1.0 - exp(-6.0 * delta))
	_draw_ribbon(delta)
	for i in range(_bursts.size() - 1, -1, -1):
		var burst := _bursts[i]
		burst["t"] += delta / burst["life"]
		var t: float = burst["t"]
		var node: MeshInstance3D = burst["node"]
		if t >= 1.0:
			node.queue_free()
			_bursts.remove_at(i)
		elif burst["life"] < 0.15:
			# A line fades where it is; a flash goes out.
			if burst["fades"]:
				(node.material_override as ShaderMaterial).set_shader_parameter("left", 1.0 - t)
			else:
				node.scale = Vector3.ONE * (1.0 - t)
		else:
			node.scale = Vector3.ONE * (0.55 + t * 1.02 if t < 0.5 else 1.06 + (t - 0.5) * 0.18)
	for i in range(_flying.size() - 1, -1, -1):
		_flying[i]["t"] += delta / FLIES
		if _flying[i]["t"] >= 1.0:
			_flying[i]["node"].queue_free()
			_flying.remove_at(i)
		else:
			_fly(_flying[i]["node"], _flying[i]["t"])
	if _jolt_at >= 0.0:
		_jolt_at += delta
		if _jolt_at > 0.32:
			_jolt_at = -1.0


## Splinters, brick and grit off the point it landed on.
func _chips(at: Vector3, impact: String) -> void:
	var cube := BoxMesh.new()
	cube.size = Vector3.ONE * 0.045
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.mesh = cube
	many.instance_count = CHIPS
	var node := MultiMeshInstance3D.new()
	node.multimesh = many
	node.material_override = _material("")
	var c: Color = CHIP[impact]
	(node.material_override as ShaderMaterial).set_shader_parameter("tint", Vector3(c.r, c.g, c.b))
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.custom_aabb = AABB(-Vector3.ONE, Vector3.ONE * 2.0)
	add_child(node)
	node.global_position = at
	_fly(node, 0.0)
	_flying.append({"node": node, "t": 0.0})


static func _fly(node: MultiMeshInstance3D, t: float) -> void:
	for i in CHIPS:
		var turn := i * 2.399
		node.multimesh.set_instance_transform(i, Transform3D(Basis.from_euler(Vector3(t * i, t * 3.0, 0)).scaled(Vector3.ONE * (1.0 - t * 0.7)),
			Vector3(cos(turn) * t * 0.48, sin(turn) * t * 0.32 + t * 0.22 - t * t * 0.3, sin(turn * 1.7) * t * 0.32)))
	(node.material_override as ShaderMaterial).set_shader_parameter("left", 1.0 - t * t)


## How far the picture is knocked this frame, right and up, as a share of its
## height. Nothing at all unless something has just landed.
func jolt() -> Vector2:
	if _jolt_at < 0.0:
		return Vector2.ZERO
	var left := 1.0 - _jolt_at / 0.32
	return Vector2(sin(_jolt_at * 92.0), cos(_jolt_at * 71.0) * 0.7) * 0.012 * _jolt * left * left


func _shake(power: float) -> void:
	_jolt = power
	_jolt_at = 0.0


# ── ink ────────────────────────────────────────────────────────────────────

static func _material(more: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = FLAT % more
	return m


## Where it lands: a flat inked burst, on screen for a seventh of a second.
func _burst(where: Vector3, impact: String, size: float) -> void:
	var mesh := ImmediateMesh.new()
	# One surface, so the colours go down in the order they are written.
	mesh.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for layer: Array in [[1.16, INK], [1.0, BURST[impact]], [0.58, PAPER]]:
		_star(mesh, size * layer[0], layer[1])
	mesh.surface_end()
	var node := _mark(mesh, where, 0.144)
	node.basis = _b.camera_basis() * Basis(Vector3.BACK, 0.3)


## Nine points of uneven length, as somebody would ink them.
static func _star(mesh: ImmediateMesh, size: float, colour: Color) -> void:
	mesh.surface_set_color(colour)
	var rim: Array[Vector3] = []
	for i in 18:
		var a := i / 9.0 * PI
		var r := size * 0.46 if i % 2 else size * (0.72 + 0.28 * absf(sin(i * 2.3)))
		rim.append(Vector3(cos(a) * r, sin(a) * r, 0))
	for i in 18:
		for p in [Vector3.ZERO, rim[i], rim[(i + 1) % 18]]:
			mesh.surface_add_vertex(p)


## The line a bullet took, and the flash it left behind.
func _trace(from: Vector3, to: Vector3) -> void:
	var line := ImmediateMesh.new()
	var right := _b.camera_basis().z.cross(to - from).normalized() * 0.012
	line.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	line.surface_set_color(FLASH)
	for p in [from - right, from + right, to + right, from - right, to + right, to - right]:
		line.surface_add_vertex(p - from)
	line.surface_end()
	_mark(line, from, 0.12, true)
	var flash := ImmediateMesh.new()
	flash.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	_star(flash, 0.13, FLASH)
	flash.surface_end()
	_mark(flash, from, 0.12).basis = _b.camera_basis()


func _mark(mesh: ImmediateMesh, at: Vector3, life: float, fades: bool = false) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.material_override = _over.duplicate() if fades else _over
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)
	node.position = at
	_bursts.append({"node": node, "t": 0.0, "life": life, "fades": fades})
	return node


## What the weapon leaves in the air: a pale ribbon that dies almost at once.
func _draw_ribbon(delta: float) -> void:
	var a := _sweeping
	var still: bool = a != null and a.held()
	for p in _trail:
		p["life"] -= delta * (0.15 if still else 1.0)
	while not _trail.is_empty() and _trail[0]["life"] <= 0.0:
		_trail.pop_front()
	if a != null and not still and a.current_mode() == "strike":
		var t: float = a.progress()
		if t > 0.385 and t < 0.60:
			_trail.append({"tip": a.tip(), "root": a.hand().lerp(a.tip(), 0.45), "life": 0.13})
	_ribbon.clear_surfaces()
	if _trail.size() < 2:
		return
	_ribbon.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	_ribbon.surface_set_color(Color(RIBBON, 0.42))
	for i in _trail.size():
		var tip: Vector3 = _trail[i]["tip"]
		_ribbon.surface_add_vertex(tip)
		_ribbon.surface_add_vertex(tip.lerp(_trail[i]["root"], float(i) / (_trail.size() - 1)))
	_ribbon.surface_end()
