class_name NightPoses
extends RefCounted
## Whole-body poses for the real people of a Night Shift fight.
##
## A port of `web/fight-module/body-poses.js`. The poses themselves are not
## written out again here: `tools/build-night-people.mjs` puts the web's own
## tables in `data/night-people.json`, so a pose changed on the web is a pose
## changed here. What is ported by hand is the code around them: how one pose
## becomes the next, the breathing, the crouch at a wall, and the walk.
##
## Written for a 1.80 m person who faces +Z with their right hand on -X, in
## metres and degrees. `NightPerson` fits them to the body that wears them.
##
## A pose is one flat list of numbers, because one is made for every person on
## every frame. The names below say where each part starts in it.

const HIPS := 0        ## x, y, z
const HIPS_TURN := 3   ## yaw, pitch, roll
const CHEST := 6       ## yaw, pitch, roll
const HEAD := 9        ## yaw, pitch, roll
const LEFT_HAND := 12
const RIGHT_HAND := 15
const LEFT_ELBOW := 18  ## which way it points
const RIGHT_ELBOW := 21
const LEFT_FOOT := 24   ## x, lift, z, yaw, pitch
const RIGHT_FOOT := 29
const WEAPON := 34      ## which way the held thing points
const BOTH_HANDS := 37  ## more than a half: the left hand is on it too
const LYING := 38       ## more than a half: the knees go with the hips
const NUMBERS := 39

const DATA := "res://data/night-people.json"
## The web's own short names, in the order above.
const _KEYS: Array[String] = ["h", "hr", "c", "n", "l", "r", "le", "re", "lf", "rf", "w", "two", "lie"]

static var _guard := {}  # kind of weapon -> pose
static var _act := {}    # mode, or mode/kind -> [[when, pose or null, ease], …]


## Where the body is at this moment of what it is doing. `calm` is a person in
## the yard between fights: weight on both feet, the weapon pointing down.
static func sample(mode: String, kind: String, elapsed: float, duration: float, time: float,
		cover := 0.0, peek := 0.0, calm := false, walk_speed := 1.45) -> PackedFloat64Array:
	_open()
	if mode == "walk":
		return _walk(kind, elapsed, walk_speed)
	var idle := _idle(kind, time, cover, peek, calm)
	var keys: Array = _act.get(mode, _act.get(mode + "/" + kind, _act.get(mode + "/fists", [])))
	if mode == "idle" or keys.is_empty():
		return idle
	var t := minf(1.0, elapsed / duration)
	var i := 0
	while i < keys.size() - 2 and t >= keys[i + 1][0]:
		i += 1
	var from: Array = keys[i]
	var to: Array = keys[i + 1]
	var k := clampf((t - from[0]) / (to[0] - from[0]), 0.0, 1.0)
	match to[2]:
		"in": k = k * k                       # gathers speed, like a swing
		"out": k = 1.0 - (1.0 - k) * (1.0 - k)  # settles
		_: k = k * k * (3.0 - 2.0 * k)        # both
	return mix(idle if from[1] == null else from[1], idle if to[1] == null else to[1], k)


## `t` of the way from one pose to another.
static func mix(a: PackedFloat64Array, b: PackedFloat64Array, t: float) -> PackedFloat64Array:
	var out := PackedFloat64Array()
	out.resize(NUMBERS)
	for i in BOTH_HANDS:
		out[i] = a[i] + (b[i] - a[i]) * t
	var nearer := a if t < 0.5 else b
	out[BOTH_HANDS] = nearer[BOTH_HANDS]
	out[LYING] = nearer[LYING]
	return out


static func _idle(kind: String, time: float, cover: float, peek: float, calm: bool) -> PackedFloat64Array:
	var breath := sin(time * 1.9)
	var sway := sin(time * 0.83)
	var idle: PackedFloat64Array
	if calm:
		idle = _with(_guard["base"], {HIPS: [sway * 0.012, 0.925, 0.0], HIPS_TURN: [-6.0, 0.0, 0.0],
			CHEST: [-4.0 + sway * 2.0, 2.0 + breath * 0.6, 0.0], HEAD: [sway * 8.0, 2.0, 0.0],
			LEFT_FOOT: [0.13, 0.0, 0.05, 14.0, 0.0], RIGHT_FOOT: [-0.13, 0.0, -0.03, -18.0, 0.0],
			WEAPON: [-0.1, -0.95, 0.28]})
	else:
		idle = _guard[kind].duplicate()
		idle[HIPS] += sway * 0.016
		idle[HIPS + 1] += breath * 0.008
		idle[CHEST] += sway * 2.5
		idle[CHEST + 1] += breath * 1.2
		idle[CHEST + 2] = 0.0
		idle[RIGHT_HAND + 1] += breath * 0.012
		idle[LEFT_HAND + 1] += breath * 0.012
	if cover > 0.001:
		var low := _with(idle, {HIPS: [-0.02, 0.60, -0.06], HIPS_TURN: [-24.0, 18.0, 0.0],
			CHEST: [-20.0, 30.0, 0.0], HEAD: [0.0, -2.0, 0.0], RIGHT_HAND: [-0.20, 0.92, 0.26],
			LEFT_HAND: [0.14, 0.98, 0.30], LEFT_FOOT: [0.16, 0.0, 0.20, 10.0, 0.0],
			RIGHT_FOOT: [-0.17, 0.03, -0.28, -20.0, 38.0]})
		idle = mix(idle, low, cover * (1.0 - peek))
	return idle


## One stride covers what the feet cover, so nothing slides: the planted foot
## moves back at exactly the speed the body moves forward.
static func _walk(kind: String, elapsed: float, speed: float) -> PackedFloat64Array:
	var run := speed > 1.7
	var stride := 1.55 if run else 1.15
	var phase := fmod(elapsed * speed / stride, 1.0)
	var side := sin(phase * TAU)
	var ahead := cos(phase * TAU)
	var bob := cos(phase * TAU * 2.0)
	var swing := ahead * (0.26 if run else 0.17)
	var held: PackedFloat64Array = _guard[kind]
	var bat := kind == "bat"
	return _with(_guard["base"], {
		LEFT_FOOT: _step(phase, 0.09, run, stride), RIGHT_FOOT: _step(fmod(phase + 0.5, 1.0), -0.09, run, stride),
		HIPS: [side * 0.018, (0.87 if run else 0.905) - bob * (0.03 if run else 0.018), 0.0],
		HIPS_TURN: [ahead * 9.0, 10.0 if run else 4.0, side * 2.0],
		CHEST: [-ahead * 12.0, 18.0 if run else 8.0, 0.0],
		HEAD: [0.0, 4.0 if run else 2.0, 0.0],
		LEFT_HAND: [0.23, 1.12 if run else 0.98, 0.10 - swing],
		LEFT_ELBOW: [0.5, -0.4, -1.0], RIGHT_ELBOW: [-0.5, -0.4, -1.0],
		RIGHT_HAND: [-0.25, 1.06 if run else 0.98, 0.08 + swing * 0.6] if bat
			else [-0.23, 1.12 if run else 0.98, 0.10 + swing],
		WEAPON: [-0.05, 0.55, 0.80] if bat else [held[WEAPON], held[WEAPON + 1], held[WEAPON + 2]],
	})


## One foot at this point of the stride: on the ground going back, or in the air
## coming forward.
static func _step(at: float, x: float, run: bool, stride: float) -> Array:
	var duty := 0.40 if run else 0.58
	var half := stride * duty / 2.0
	var yaw := 6.0 if x > 0.0 else -6.0
	if at < duty:
		var down := at / duty
		return [x, 0.0, half - 2.0 * half * down, yaw,
			(down - 0.7) * 90.0 if down > 0.7 else -14.0 * (1.0 - minf(1.0, down * 5.0))]
	var up := (at - duty) / (1.0 - duty)
	var eased := up * up * (3.0 - 2.0 * up)
	return [x, sin(PI * up) * (0.26 if run else 0.13), -half + 2.0 * half * eased, yaw,
		(46.0 if run else 28.0) * (1.0 - up) - 16.0 * up]


static func _with(pose: PackedFloat64Array, parts: Dictionary) -> PackedFloat64Array:
	var out := pose.duplicate()
	for start: int in parts:
		var numbers: Array = parts[start]
		for i in numbers.size():
			out[start + i] = numbers[i]
	return out


# ── The web's tables ─────────────────────────────────────────────────────────

static func _open() -> void:
	if not _guard.is_empty():
		return
	var poses: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DATA)).poses
	for mode: String in poses.act:
		var moves: Variant = poses.act[mode]
		if moves is Array:
			_act[mode] = _keys(moves)
		else:  # a strike is a different one for every weapon
			for kind: String in moves:
				_act[mode + "/" + kind] = _keys(moves[kind])
	for kind: String in poses.guard:
		_guard[kind] = _flat(poses.guard[kind])
	_guard["base"] = _flat(poses.base)


static func _keys(moves: Array) -> Array:
	return moves.map(func(key: Array) -> Array:
		return [float(key[0]), null if key[1] == null else _flat(key[1]), key[2] if key.size() > 2 else "s"])


static func _flat(pose: Dictionary) -> PackedFloat64Array:
	var out := PackedFloat64Array()
	for key in _KEYS:
		if pose[key] is Array:
			out.append_array(PackedFloat64Array(pose[key]))
		else:
			out.append(pose[key])
	return out
