class_name NightViews
extends RefCounted
## Where the camera stands in a Night Shift fight with real people in it.
##
## A port of the web's `fight-module/framing.js` (`fitPeople`) and
## `blow-camera.js`, held to them number by number (`tests/test_night_views.gd`).
## Nothing here moves a camera or knows about a fight: points in, a view out.
##
## A view is {turn: Basis, at: Vector3, centre: Vector2, span: float}: a level,
## parallel picture `span` metres high, looking along `turn`, whose middle is
## `centre` metres right of and above the line from `at`.

const LANES := 6
const ROWS := 8
const CELL := 1.17

## How far a close view may swing to see past a bin, in the order it is tried
## (degrees). Never so far that the two people swap sides.
const SPIN: Array[float] = [0.0, 18.0, -18.0, 34.0, -34.0, 50.0, -50.0]


## Everybody in `points`, a step of room round them, and never past the edge of
## the board. The window eases from where it was (`last`), so a step or a fall
## never makes the picture jump; a turn, a zoom or a new screen starts it fresh.
static func people(points: Array, size: Vector2, angle: float, zoom: float, last: Dictionary = {}, ease_by: float = 1.0) -> Dictionary:
	const DOWN := deg_to_rad(30.0)
	const BACK := 13.0
	const ROOM := 0.9
	const TOP := 40.0
	const BOTTOM := 14.0
	var at := Vector3(sin(angle) * BACK, 0.55 + BACK * tan(DOWN), cos(angle) * BACK)
	var turn := Basis.looking_at(Vector3(0, 0.55, 0) - at)
	var edge := Vector2(LANES * CELL / 2 + 0.1, ROWS * CELL / 2 + 0.1)
	var seen: Array[Vector3] = []
	for p: Vector3 in (points if not points.is_empty() else [Vector3.ZERO]):
		for dx: float in [-ROOM, ROOM]:
			for dz: float in [-ROOM, ROOM]:
				for y: float in [0.0, 2.0]:
					seen.append(Vector3(clampf(p.x + dx, -edge.x, edge.x), y, clampf(p.z + dz, -edge.y, edge.y)))
	var box := _box(turn, at, seen)
	var aspect := size.x / size.y
	var goal := {"middle": box.get_center(),
		"overview": maxf(5.6, maxf(box.size.x / (aspect * 0.96), box.size.y / maxf(0.3, 1.0 - (TOP + BOTTOM) / size.y)))}
	var key := [size, angle, zoom]
	var from: Dictionary = last["eased"] if last.get("key") == key else goal
	var eased := {"middle": (from["middle"] as Vector2).lerp(goal["middle"], ease_by),
		"overview": lerpf(from["overview"], goal["overview"], ease_by)}
	var span: float = eased["overview"] / zoom
	return {"turn": turn, "at": at, "span": span, "key": key, "eased": eased,
		"centre": (eased["middle"] as Vector2) + Vector2(0, (TOP - BOTTOM) * span / (2.0 * size.y))}


## A swing: both people whole, side-on to the line between them, and room for
## whoever is about to go down (`fall` is the way they fall, or nothing).
static func blow(from: Vector3, to: Vector3, fall: Vector3, size: Vector2, angle: float, turned: float = 0.0) -> Dictionary:
	var way := (to - from) * Vector3(1, 0, 1)
	if way.length_squared() < 0.01:
		return {}
	way = way.normalized()
	var eye := _side_of(way, angle) * 11.0 - way * 2.2
	eye.y = 4.4 if size.x < size.y else 3.6
	var middle := from.lerp(to, 0.5)
	middle.y = 0.86
	var see := _around(from, 0.62, -0.05, 2.05) + _around(to, 0.62, -0.05, 2.05)
	if fall != Vector3.ZERO:
		see += _fallen(to, fall)
	return _shot(middle, eye.rotated(Vector3.UP, turned), see, size, 0.72, 0.9)


## One end of a shot: the person at `on`, three-quarters from the front. `way` is
## where they face, so shooter and target look at each other across the cut;
## `line` is the way the bullet goes.
static func solo(on: Vector3, way: Vector3, line: Vector3, fall: Vector3, size: Vector2, angle: float, turned: float = 0.0) -> Dictionary:
	var eye := _side_of(line, angle) * 9.0 + way * 6.2
	eye.y = 3.8 if size.x < size.y else 3.1
	var reach := on + way * 0.72
	reach.y = 1.4
	var see := _around(on, 0.46, -0.05, 2.0)
	see.append(reach)
	if fall != Vector3.ZERO:
		see += _fallen(on, fall)
	return _shot(Vector3(on.x, 0.95, on.z), eye.rotated(Vector3.UP, turned), see, size, 0.66, 0.82)


## The smallest swing that leaves the least in front of the people. `view` takes
## a turn in radians and gives a view; `hidden` takes a view and says how many
## points on them something stands in front of.
static func clear_turn(view: Callable, hidden: Callable) -> float:
	var best := 0.0
	var least := INF
	for degrees in SPIN:
		var turned := deg_to_rad(degrees)
		var shot: Dictionary = view.call(turned)
		if shot.is_empty():
			return 0.0
		var n: float = hidden.call(shot)
		if n < least:
			least = n
			best = turned
			if n <= 0.0:
				break
	return best


## Part of the way from one view to another, starting and arriving gently.
static func blend(a: Dictionary, b: Dictionary, amount: float) -> Dictionary:
	if b.is_empty() or amount <= 0.0:
		return a
	var t := amount * amount * (3.0 - 2.0 * amount)
	return {"at": (a["at"] as Vector3).lerp(b["at"], t),
		"turn": Basis((a["turn"] as Basis).get_rotation_quaternion().slerp((b["turn"] as Basis).get_rotation_quaternion(), t)),
		"centre": (a["centre"] as Vector2).lerp(b["centre"], t), "span": lerpf(a["span"], b["span"], t)}


static func apply(camera: Camera3D, view: Dictionary) -> void:
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.keep_aspect = Camera3D.KEEP_HEIGHT
	camera.near = 0.1
	camera.far = 60.0
	camera.size = view["span"]
	camera.h_offset = (view["centre"] as Vector2).x
	camera.v_offset = (view["centre"] as Vector2).y
	var to := Transform3D(view["turn"], view["at"])
	if camera.is_inside_tree():
		camera.global_transform = to
	else:
		camera.transform = to


## The view a camera has now, so another can be blended from it.
static func of(camera: Camera3D) -> Dictionary:
	return {"turn": camera.global_basis.orthonormalized(), "at": camera.global_position,
		"centre": Vector2(camera.h_offset, camera.v_offset), "span": camera.size}


static func _shot(middle: Vector3, eye: Vector3, see: Array[Vector3], size: Vector2, tall: float, wide: float) -> Dictionary:
	var turn := Basis.looking_at(-eye)
	var box := _box(turn, middle + eye, see)
	return {"turn": turn, "at": middle + eye, "centre": box.get_center(),
		"span": maxf(box.size.y / tall, box.size.x / (size.x / size.y * wide))}


static func _box(turn: Basis, at: Vector3, see: Array[Vector3]) -> Rect2:
	var box := Rect2()
	for i in see.size():
		var d := see[i] - at
		var p := Vector2(d.dot(turn.x), d.dot(turn.y))
		box = Rect2(p, Vector2.ZERO) if i == 0 else box.expand(p)
	return box


## Which side of the line between two people the planning view is on.
static func _side_of(way: Vector3, angle: float) -> Vector3:
	var side := Vector3(-way.z, 0, way.x)
	return -side if side.dot(Vector3(sin(angle), 0, cos(angle))) < 0.0 else side


static func _around(p: Vector3, r: float, low: float, high: float) -> Array[Vector3]:
	var out: Array[Vector3] = []
	for x: float in [-r, r]:
		for z: float in [-r, r]:
			for y: float in [low, high]:
				out.append(Vector3(p.x + x, y, p.z + z))
	return out


static func _fallen(p: Vector3, way: Vector3) -> Array[Vector3]:
	var out: Array[Vector3] = []
	for x: float in [-0.4, 0.4]:
		for y: float in [0.0, 0.5]:
			out.append(p + way * 1.35 + Vector3(x, y, 0))
	return out
