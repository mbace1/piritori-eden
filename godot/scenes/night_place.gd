class_name NightPlace
extends Node3D
## The set a Night Shift fight stands in: walls, roofs, wet ground, lamps, signs.
##
## The web is the original (PORTING.md §1). `web/crew-run/layouts.js` says what a
## place is, `tools/build-night-places.mjs` works out where every piece lands, and
## this file only puts the pieces there. Nothing about a place is decided here;
## a wall in the wrong spot is a bug in the script or in layouts.js.
##
##   var place := NightPlace.new()
##   add_child(place)
##   place.build("courtyard", cover, {"fights": 1, "police": true, "hurt": false})
##   NightPlace.fit_camera(camera, viewport_size, angle, zoom)
##   place.cutaway(camera)   # whenever the camera has moved
##
## THREE LAYERS, so each light and camera asks only for what it needs. The set
## works its own lamps out (night_place.gdshaderinc says why), so the Light3D
## nodes skip it and light the people alone. The shadowed lamp costs a second
## draw of whatever takes its shadow, so only the ground and what stands on it
## does. Anything on the default layer 1 — a stand-in — is lit by all of them.
## A real person (NightPerson) works the light out the way the set does, on a
## layer of their own: the shadowed lamp reaches it, the reflection does not see
## it. Say `real_people = true` before `build` and the place is lit as the web
## lights it for them, which is brighter.

const CELL := 1.17
const DATA := "res://data/night-places.json"
const KIT_DIR := "res://data/night/"
const SHADER := "res://scenes/night_place.gdshaderinc"
const FONT := "res://ui/fonts/BarlowCondensed-SemiBold.ttf"
const FALLBACK := "courtyard"

const LAYER_PERSON := 1 << 16
const LAYER_SET := 1 << 17
const LAYER_COVER := 1 << 18
const LAYER_GROUND := 1 << 19

## Kit pieces low and near enough to stand in the shadowed lamp's light.
const TAKES_SHADOW: Array[String] = ["container", "low_wall", "pallets", "drain", "ground_litter"]
## Everything a place draws, so nothing is dropped while a run is lifted.
const EXTENT := AABB(Vector3(-60, -3, -60), Vector3(160, 14, 120))
## The web shrinks its paintings to this before it uses them.
const PAINT_SIZE := 1024
## The reflection's height in pixels; its width follows the screen's shape, and
## a landscape one is then about the web's 256 by 256.
const MIRROR_HEIGHT := 192
const MIRROR_EVERY := 0.1
## Letters are drawn once into one sheet this wide, a row to a sign.
const SHEET_WIDTH := 512

## three.js divides a lamp's light by pi and Godot does not.
const PER_PI := 1.0 / PI
## Godot tone-maps a shadowed light by itself and adds the result to the
## picture, which nearly doubles it on a body already lit. This is the share of
## the lamp that leaves a grey ball within a tenth of the web's brightness
## (tools/capture_night_place.gd stands them there).
const SHADOWED_SHARE := 0.55

## The signs' flicker stops for a player who asked for less motion.
static var reduced_motion := false

static var _book: Dictionary = {}
static var _paint: Dictionary = {}
static var _shaders: Dictionary = {}
static var _motifs: Dictionary = {}
## Held on to: a font let go after drawing takes its letters' pictures with it,
## and every sign is a row of white blocks.
static var _font: Font

## The place that was built, after any fallback.
var kit_name := ""
## Motifs a place asked for and the kit does not have. Empty, or it is a bug.
var missing: Array[String] = []
## The web turns its lights up when real people stand in the place.
var real_people := false

var _place: Dictionary = {}
var _look: Dictionary = {}
var _materials: Dictionary = {}
var _lifts: Array[Dictionary] = []
var _pieces: Array[Dictionary] = []
var _batches: Array[Dictionary] = []
var _card_batches: Array[Dictionary] = []
var _parts: Dictionary = {}
var _signs: Array[Node3D] = []
## What can stand in front of somebody; read off the pieces when first asked.
var _solid: Array[Dictionary] = []
var _set: Node3D
var _mirror: SubViewport
var _mirror_eye: Camera3D
var _mirror_seen := Projection()
var _mirror_wanted := false
var _mirror_wait := 0.0
var _paving: ShaderMaterial


# ---- the interface ----------------------------------------------------------

## The middle of a cell on the ground. The board is 6 wide and 8 deep, centred;
## row 0 is the near, south edge.
static func cell_to_world(cell: String) -> Vector3:
	var at := cell.split(",")
	return Vector3((float(at[0]) - 2.5) * CELL, 0.0, (3.5 - float(at[1])) * CELL)


## Build a place around its cover. `cover` is the fight's own map, cell to
## {hardBlock, softBlock, edge}; `marks` is what earlier fights left here.
func build(kit: String, cover: Dictionary, marks: Dictionary = {}) -> void:
	_clear()
	var book := _read()
	if book.is_empty():
		return
	var places: Dictionary = book["places"]
	kit_name = kit if places.has(kit) else FALLBACK
	_place = places[kit_name]
	_look = book["look"]
	if real_people:
		_light_for_people()
	_set = Node3D.new()
	_set.name = kit_name
	add_child(_set)
	for spec: Dictionary in _place["lifts"]:
		var node := Node3D.new()
		node.name = "run-" + String(spec["id"])
		_set.add_child(node)
		_lifts.append({"id": spec["id"], "normal": _v2(spec["normal"]), "low": spec["low"], "modules": spec["modules"],
			"node": node, "plinths": null, "shown": true})
	_place_kit(cover)
	_place_masonry()
	_place_ground()
	_place_glows()
	_place_signs()
	_place_aftermath(marks)
	_place_plinths()
	_light_the_people()
	_place_mirror()


## Lift the runs whose face turns away from the camera, the way a tactics game
## takes off the near walls, and leave their plinths. A low run always stays.
func cutaway(camera: Camera3D) -> void:
	if _lifts.is_empty():
		return
	var look := -camera.global_basis.z
	var changed := false
	for lift in _lifts:
		if lift["low"]:
			continue
		var shown := _stands(lift, look)
		if shown == lift["shown"]:
			continue
		lift["shown"] = shown
		(lift["node"] as Node3D).visible = shown
		(lift["plinths"] as Node3D).visible = not shown
		changed = true
	if changed:
		_show_kit()
	_aim_mirror(camera, changed)


## Whether a run of buildings stands when seen along `look`.
static func _stands(lift: Dictionary, look: Vector3) -> bool:
	var normal: Vector2 = lift["normal"]
	return lift["low"] or -(normal.x * look.x + normal.y * look.z) / maxf(0.0001, Vector2(look.x, look.z).length()) > -0.1


## In a close view of somebody at `near`, a sign that hangs between them and the
## camera is taken down (web `locations.js` `clearView`). INF puts them all back.
func clear_view(camera: Camera3D, near: Vector3 = Vector3.INF) -> void:
	var look := -camera.global_basis.z
	var edge := -INF if near == Vector3.INF else near.dot(look) - 0.4
	for board in _signs:
		board.visible = board.global_position.dot(look) > edge


## Whether anything of the place stands between `point` and a camera looking
## along `look`: the real shapes of whatever would be standing in that view.
func in_the_way(point: Vector3, look: Vector3) -> bool:
	# Past the reach of an arm, and no further than the board is wide.
	var from := point - look * 0.3
	var to := point - look * 9.0
	for solid in _solids():
		if solid["lift"] >= 0 and not _stands(_lifts[solid["lift"]], look):
			continue
		if not (solid["box"] as AABB).intersects_segment(from, to):
			continue
		var back: Transform3D = solid["back"]
		if not (solid["shape"] as TriangleMesh).intersect_segment(back * from, back * to).is_empty():
			return true
	return false


## Everything that can hide a person, once: {box, back, shape, lift}.
func _solids() -> Array[Dictionary]:
	if not _solid.is_empty():
		return _solid
	for batch in _batches:
		var mesh: Mesh = (batch["many"] as MultiMesh).mesh
		var shape := mesh.generate_triangle_mesh()
		if shape == null:
			continue
		for i in (batch["at"] as Array).size():
			var at: Transform3D = batch["at"][i]
			var box := at * mesh.get_aabb()
			if box.end.y > 0.35:
				_solid.append({"box": box, "back": at.affine_inverse(), "shape": shape, "lift": batch["lifts"][i]})
	for i in _lifts.size() + 1:
		var root: Node3D = _set if i == _lifts.size() else _lifts[i]["node"]
		for node in root.get_children():
			if node is MeshInstance3D and (node as MeshInstance3D).mesh.get_aabb().end.y > 0.35:
				var mesh := (node as MeshInstance3D).mesh
				_solid.append({"box": mesh.get_aabb(), "back": Transform3D.IDENTITY, "shape": mesh.generate_triangle_mesh(), "lift": -1 if i == _lifts.size() else i})
	return _solid


## The web's battle camera (web/fight-module/framing.js `fitBattleCamera`): the
## whole board with headroom, whatever the screen's shape. The fighters never
## decide the fit, so nobody falling moves the camera.
static func fit_camera(camera: Camera3D, size: Vector2, angle: float, zoom: float) -> void:
	const LANES := 6
	const ROWS := 8
	const ELEVATION := 10.0
	var at := Vector3(sin(angle) * 13.0, ELEVATION, cos(angle) * 13.0)
	var turn := Basis.looking_at(Vector3(0, 0.55, 0) - at)
	var low := Vector2.INF
	var high := -Vector2.INF
	for x: float in [-1.0, 1.0]:
		for z: float in [-1.0, 1.0]:
			for y: float in [0.0, 2.3]:
				var corner := Vector3(x * (LANES * CELL / 2 + 0.45), y, z * (ROWS * CELL / 2 + 0.45)) - at
				var seen := Vector2(corner.dot(turn.x), corner.dot(turn.y))
				low = low.min(seen)
				high = high.max(seen)
	# Room for the interface: a band above, a little below and at the sides.
	var top := minf(66.0, size.y * 0.22)
	var bottom := 24.0
	var side := 16.0
	var aspect := size.x / size.y
	var safe := Vector2(maxf(0.3, 1.0 - 2.0 * side / size.x), maxf(0.3, 1.0 - (top + bottom) / size.y))
	var span := maxf((high.x - low.x) / (aspect * safe.x), (high.y - low.y) / safe.y) / zoom
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.keep_aspect = Camera3D.KEEP_HEIGHT
	camera.size = span
	camera.near = 0.1
	camera.far = 60.0
	camera.h_offset = (low.x + high.x) / 2.0
	camera.v_offset = (low.y + high.y) / 2.0 + (top - bottom) * span / (2.0 * size.y)
	if camera.is_inside_tree():
		camera.global_transform = Transform3D(turn, at)
	else:
		camera.transform = Transform3D(turn, at)


## What was built, for the tests and the capture tool.
func metrics() -> Dictionary:
	var hidden: Array[String] = []
	var plinths := 0
	for lift in _lifts:
		if not lift["shown"]:
			hidden.append(lift["id"])
			plinths += int(lift["plinth_count"])
	return {"place": kit_name, "pieces": _pieces.size(), "batches": _batches.size(), "runs": _lifts.size(),
		"hidden": hidden, "plinths_shown": plinths, "signs": (_place.get("signs", []) as Array).size(), "missing": missing}


## Every kit piece as {motif, at, turn, lift, cover}: `lift` is the run that
## carries it (-1 for the open set) and `cover` is whether the fight put it there.
func pieces() -> Array[Dictionary]:
	return _pieces


## The liftable runs as {id, low, shown, modules}; `modules` index `pieces()`.
func runs() -> Array[Dictionary]:
	return _lifts


# ---- reading ----------------------------------------------------------------

static func _read() -> Dictionary:
	if _book.is_empty():
		var text := FileAccess.get_file_as_string(DATA)
		var parsed: Variant = JSON.parse_string(text) if text != "" else null
		if parsed is Dictionary:
			_book = parsed
		else:
			push_error("NightPlace: no %s — run: node tools/build-night-places.mjs" % DATA)
	return _book


## A painting at the size the web uses it, with mipmaps: the importer makes none
## for a texture nobody has used in 3D, and without them the setts boil.
static func _painting(key: String) -> Texture2D:
	if not _paint.has(key):
		var source: Texture2D = load(KIT_DIR + String(_read()[key]))
		var image := source.get_image()
		if image.is_compressed():
			image.decompress()
		image.resize(PAINT_SIZE, PAINT_SIZE, Image.INTERPOLATE_BILINEAR)
		image.generate_mipmaps()
		_paint[key] = ImageTexture.create_from_image(image)
	return _paint[key]


## A motif as its meshes: [{mesh, surface material name, where it sits}].
static func _motif(name: String) -> Array:
	if _motifs.is_empty():
		var kit: Node = (load(KIT_DIR + String(_read()["kit"])) as PackedScene).instantiate()
		for motif: String in _read()["motifs"]:
			var root := kit.find_child(motif, true, false) as Node3D
			var parts := []
			if root != null:
				_gather(root, _within(root, kit), parts)
			_motifs[motif] = parts
		kit.free()
	return _motifs.get(name, [])


static func _within(node: Node3D, root: Node) -> Transform3D:
	var at := node.transform
	var up := node.get_parent()
	while up != root and up is Node3D:
		at = (up as Node3D).transform * at
		up = up.get_parent()
	return at


static func _gather(node: Node3D, at: Transform3D, parts: Array) -> void:
	if node is MeshInstance3D:
		var mesh := (node as MeshInstance3D).mesh
		var skin := mesh.surface_get_material(0)
		parts.append({"mesh": mesh, "material": skin.resource_name if skin else "", "at": at})
	for child in node.get_children():
		if child is Node3D:
			_gather(child, at * (child as Node3D).transform, parts)


# ---- the kit ----------------------------------------------------------------

func _place_kit(cover: Dictionary) -> void:
	for spec: Dictionary in _place["kit"]:
		_put(spec["motif"], _v3(spec["at"]), spec["turn"], int(spec["lift"]), false)
	# Cover is the fight's own map; scenery never decides what stops a bullet.
	var edges: Dictionary = _read()["edges"]
	for cell: String in cover:
		var on: Dictionary = cover[cell]
		# A finger's width up, so that the underside casts instead of fighting the
		# ground for the same depth.
		var at := cell_to_world(cell) + Vector3(0, 0.01, 0)
		if on.get("hardBlock", false):
			_put("container", at, 0.0, -1, true)
		elif edges.has(on.get("edge", "")):
			var d := _v2(edges[on["edge"]])
			_put("low_wall", at + Vector3(d.x, 0, -d.y) * CELL / 2.0, PI / 2 if d.x != 0.0 else 0.0, -1, true)

	# One batch per mesh and material for the whole place, as on the web: a batch
	# per run cost a third more draws, so an instance knows its run instead.
	var bins := {}
	for i in _pieces.size():
		var piece := _pieces[i]
		var place := Transform3D(Basis(Vector3.UP, piece["turn"]), piece["at"])
		for part: Dictionary in _motif(piece["motif"]):
			var key: String = str((part["mesh"] as Mesh).get_rid().get_id()) + part["material"]
			if not bins.has(key):
				bins[key] = {"mesh": part["mesh"], "material": part["material"], "shadow": false,
					# The lamp's own hood stands round its light and would put it out:
					# the web's shadow starts half a metre further on.
					# And a leaf is too thin to do anything but shade itself.
					"casts": part["material"] != "lit" and piece["motif"] not in ["lamp", "ground_litter", "drain"], "at": [], "lifts": []}
			bins[key]["at"].append(place * (part["at"] as Transform3D))
			bins[key]["lifts"].append(piece["lift"])
			if piece["motif"] in TAKES_SHADOW:
				bins[key]["shadow"] = true
	for key: String in bins:
		var bin: Dictionary = bins[key]
		var many := MultiMesh.new()
		many.transform_format = MultiMesh.TRANSFORM_3D
		# Three buildings, three plasters: a tint on the instance.
		var tinted: bool = bin["material"] == "plaster"
		many.use_colors = tinted
		many.mesh = bin["mesh"]
		many.instance_count = (bin["at"] as Array).size()
		for i in many.instance_count:
			many.set_instance_transform(i, bin["at"][i])
			if tinted:
				many.set_instance_color(i, _tint(bin["lifts"][i]))
		var node := MultiMeshInstance3D.new()
		node.name = "kit-" + String(bin["material"])
		node.multimesh = many
		_dress(node, bin["material"], bin["shadow"])
		if bin["casts"]:
			node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		_set.add_child(node, true)
		_batches.append({"many": many, "at": bin["at"], "lifts": bin["lifts"]})


func _put(motif: String, at: Vector3, turn: float, lift: int, is_cover: bool) -> void:
	if _motif(motif).is_empty():
		if motif not in missing:
			missing.append(motif)
			push_error("NightPlace: the kit has no motif '%s'" % motif)
		return
	_pieces.append({"motif": motif, "at": at, "turn": turn, "lift": lift, "cover": is_cover})


func _show_kit() -> void:
	var gone := Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO)
	for batch in _batches:
		var many: MultiMesh = batch["many"]
		for i in many.instance_count:
			var lift: int = batch["lifts"][i]
			many.set_instance_transform(i, batch["at"][i] if _shown(lift) else gone)
	for batch in _card_batches:
		for i in (batch["rows"] as Array).size():
			(batch["many"] as MultiMesh).set_instance_transform(i, batch["rows"][i]["at"] if _shown(batch["rows"][i]["lift"]) else gone)


func _shown(lift: int) -> bool:
	return lift < 0 or _lifts[lift]["shown"]


func _tint(lift: int) -> Color:
	return _rgb(_place["lifts"][lift]["tint"]) if lift >= 0 else Color.WHITE


# ---- what the kit does not hold ---------------------------------------------

## The buildings behind the façades, the roofs and chimneys, the kerbs and the
## tram: boxes, merged to one mesh per run and material.
func _place_masonry() -> void:
	for b: Dictionary in _place["boxes"]:
		var e: Array = b["box"]
		_box(_part(int(b["lift"]), b["mat"], b.get("ground", false)), Vector3(e[0], e[2], e[4]), Vector3(e[1], e[3], e[5]), Color.WHITE, 1.0 / 3.0)
	for roof: Dictionary in _place["roofs"]:
		var points: Array = roof["points"]
		for i in range(0, points.size(), 3):
			_triangle(_part(int(roof["lift"]), "roof", false), _v3(points[i]), _v3(points[i + 1]), _v3(points[i + 2]))
	for stack: Dictionary in _place["chimneys"]:
		var half := Vector3(0.31, 0.75, 0.31)
		_box(_part(int(stack["lift"]), "brick", false), _v3(stack["at"]) - half, _v3(stack["at"]) + half, Color.WHITE, 0.0)
	for piece: Dictionary in _place["pieces"]:
		var half := _v3(piece["size"]) / 2.0
		var turn := Transform3D(Basis(Vector3.BACK, piece.get("tilt", 0.0)), _v3(piece["at"]))
		_box(_part(-1, piece["mat"], piece.get("ground", false)), -half, half, Color.WHITE, 0.0, turn)
	for c: Dictionary in _place["cylinders"]:
		_cylinder(_part(-1, c["mat"], false, c.get("shadow", false)), c)
	_raise_parts()


func _place_ground() -> void:
	var floor_look: Dictionary = _look["floor"]
	var paving_look: Dictionary = _look["paving"]
	var f: Array = _place["floor"]
	var p: Array = _place["paving"]
	var size := _v2(paving_look["size"])
	var centre := _v2(paving_look["centre"])
	var repeat := _v2(paving_look["repeat"])

	var bare := _surface(["RECEIVES", "TILED"])
	bare.set_shader_parameter("colour", _v3(floor_look["colour"]))
	bare.set_shader_parameter("rough", floor_look["rough"])
	bare.set_shader_parameter("paint", _painting("plaster"))
	var tile := _v2(floor_look["tile"])
	bare.set_shader_parameter("tile", Vector4(f[0], f[3], 1.0 / tile.x, 1.0 / tile.y))
	_sheet("floor", f, 0.0, bare, LAYER_GROUND)
	for more: Array in _place.get("floor_more", []):
		_sheet("floor-more", more, 0.0, bare, LAYER_GROUND)

	_paving = _surface(["RECEIVES", "TILED", "PAVING"])
	_paving.set_shader_parameter("colour", _v3(paving_look["colour"]))
	_paving.set_shader_parameter("paint", _painting("setts"))
	_paving.set_shader_parameter("tile", Vector4(centre.x - size.x / 2, centre.y + size.y / 2, repeat.x / size.x, repeat.y / size.y))
	_sheet("wet-paving", p, 0.006, _paving, LAYER_GROUND)

	for flat: Dictionary in _place["flats"]:
		_sheet(flat["mat"], flat["rect"], flat["y"], _material(flat["mat"], flat["mat"] == "asphalt"), LAYER_GROUND)


## A flat piece of ground, seen from above only: the reflection looks up from
## underneath and must not see it.
func _sheet(title: String, rect: Array, y: float, material: Material, layer: int) -> void:
	var at := {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
	_quad(at, Vector3(rect[0], y, rect[3]), Vector3(rect[1] - rect[0], 0, 0), Vector3(0, 0, rect[2] - rect[3]), Color.WHITE, Vector2.ONE)
	var node := MeshInstance3D.new()
	node.name = title
	node.mesh = _mesh(at)
	node.material_override = material
	node.layers = layer
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_set.add_child(node, true)


func _place_plinths() -> void:
	for i in _lifts.size():
		var at := {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
		var cut: Dictionary = _place["materials"]["plinth_cut"]
		var count := 0
		for p: Dictionary in _place["plinths"]:
			if int(p["lift"]) != i:
				continue
			count += 1
			var e: Array = p["box"]
			var h: float = p["height"]
			_box(at, Vector3(e[0], 0, e[2]), Vector3(e[1], h, e[3]), _rgb(p["colour"]), 0.0)
			_box(at, Vector3(e[0] - 0.01, h, e[2] - 0.01), Vector3(e[1] + 0.01, h + 0.05, e[3] + 0.01), _rgb(cut["colour"]), 0.0)
		var node := MeshInstance3D.new()
		node.name = "plinths-" + String(_lifts[i]["id"])
		if count > 0:
			node.mesh = _mesh(at)
		node.visible = false
		_dress(node, "plinth", false)
		_set.add_child(node)
		_lifts[i]["plinths"] = node
		_lifts[i]["plinth_count"] = count


# ---- lamps, signs and what earlier fights left ------------------------------

## The halo round a lamp or a sign: one batch of cards that face the camera.
func _place_glows() -> void:
	var halos: Array[Dictionary] = []
	for lamp: Dictionary in _place["lamps"]:
		halos.append(_halo(_v3(lamp["glow"]), Vector2(2, 2), Color(1, 1, 1, _look["glow"]), int(lamp["lift"]), false))
	for board: Dictionary in _place["signs"]:
		var turn := Basis(Vector3.UP, board["turn"])
		var at := _v3(board["at"]) + turn * Vector3(0, 0, board["glow"]["off"])
		var tint := _rgb(board["tint"])
		tint.a = _look["sign_glow"]
		halos.append(_halo(at, _v2(board["glow"]["size"]), tint, int(board["lift"]), board["flicker"]))
	_card_batches.append({"many": _cards(halos, "glows", _shader("glow", GLOW_SHADER), LAYER_SET), "rows": halos})

	var spills: Array[Dictionary] = []
	for board: Dictionary in _place["signs"]:
		var spill: Dictionary = board["spill"]
		var size := _v2(spill["size"])
		var turn := Basis(Vector3.UP, spill["turn"]) * Basis(Vector3.RIGHT, -PI / 2) * Basis.from_scale(Vector3(size.x, size.y, 1))
		var tint := _rgb(board["tint"])
		tint.a = _look["sign_spill"]
		spills.append({"at": Transform3D(turn, _v3(spill["at"])), "colour": tint, "lift": int(board["lift"]), "flicker": board["flicker"]})
	_card_batches.append({"many": _cards(spills, "spills", _shader("spill", GLOW_SHADER.replace("//BILLBOARD", "/*").replace("//END", "*/")), LAYER_GROUND), "rows": spills})

	var wisps: Array[Dictionary] = []
	for i in 5:
		var at := _v3(_place["wisps"]) + Vector3((i - 2) * 0.7, 0, 0)
		wisps.append({"at": Transform3D(Basis.from_scale(Vector3(2.5, 0.65, 1)), at), "colour": Color("#77949d").srgb_to_linear(), "lift": -1, "flicker": false})
	_cards(wisps, "wisps", _shader("wisp", WISP_SHADER), LAYER_SET)

	for s: Array in _place["streaks"]:
		var card := ShaderMaterial.new()
		card.shader = _shader("streak", STREAK_SHADER)
		_sheet("streak", s.slice(0, 4), s[4], card, LAYER_GROUND)


func _halo(at: Vector3, size: Vector2, colour: Color, lift: int, flicker: bool) -> Dictionary:
	return {"at": Transform3D(Basis.from_scale(Vector3(size.x, size.y, 1)), at), "colour": colour, "lift": lift, "flicker": flicker}


func _cards(rows: Array[Dictionary], title: String, shader: Shader, layer: int) -> MultiMesh:
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.use_colors = true
	many.use_custom_data = true
	many.mesh = QuadMesh.new()
	many.instance_count = rows.size()
	for i in rows.size():
		many.set_instance_transform(i, rows[i]["at"])
		many.set_instance_color(i, rows[i]["colour"])
		many.set_instance_custom_data(i, Color(1.0 if rows[i]["flicker"] and not reduced_motion else 0.0, i, 0, 0))
	if rows.is_empty():
		return many
	var node := MultiMeshInstance3D.new()
	node.name = title
	node.multimesh = many
	var card := ShaderMaterial.new()
	card.shader = shader
	node.material_override = card
	node.layers = layer
	node.custom_aabb = EXTENT
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_set.add_child(node)
	return many


## Lit boxes on the walls and blades out from them. The letters are drawn once,
## all of a place's into one sheet, and the police tape's row goes under them.
func _place_signs() -> void:
	var signs: Array = _place["signs"]
	var rows: Array[Dictionary] = []
	var y := 0
	for board: Dictionary in signs:
		var size := _v2(board["size"])
		var tall := roundi(SHEET_WIDTH * size.y / size.x)
		rows.append({"text": board["text"], "colour": Color(String(board["colour"])), "y": y, "tall": tall})
		y += tall
	rows.append({"tape": true, "y": y, "tall": 40})
	y += 40
	var sheet := SubViewport.new()
	sheet.name = "letters"
	sheet.size = Vector2i(SHEET_WIDTH, y)
	sheet.disable_3d = true
	sheet.transparent_bg = false
	sheet.render_target_update_mode = SubViewport.UPDATE_ONCE
	var pen := Control.new()
	pen.size = sheet.size
	pen.draw.connect(_letter.bind(pen, rows))
	sheet.add_child(pen)
	_set.add_child(sheet)
	var letters := sheet.get_texture()

	for i in signs.size():
		var board: Dictionary = signs[i]
		var size := _v2(board["size"])
		var blade: bool = board["blade"]
		var lift := int(board["lift"])
		var holder := Node3D.new()
		holder.name = "sign-" + String(board["text"]).to_lower().replace(" ", "-")
		holder.transform = Transform3D(Basis(Vector3.UP, board["turn"]), _v3(board["at"]))
		(_lifts[lift]["node"] if lift >= 0 else _set).add_child(holder)
		_signs.append(holder)

		var body := {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
		var half := Vector3((size.x + 0.06) / 2, (size.y + 0.06) / 2, 0.03 if blade else 0.045)
		_box(body, -half, half, Color.WHITE, 0.0)
		if blade:
			# A blade hangs from a bracket into the wall, which is its +x.
			var arm := Vector3((size.x + 0.16) / 2, 0.0175, 0.0175)
			_box(body, Vector3(0.08, size.y / 2 + 0.06, 0) - arm, Vector3(0.08, size.y / 2 + 0.06, 0) + arm, Color.WHITE, 0.0)
		var box := MeshInstance3D.new()
		box.mesh = _mesh(body)
		_dress(box, "sign_body", false)
		holder.add_child(box)

		var face := {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
		for way: float in ([1.0, -1.0] if blade else [1.0]):
			var out := way * (0.035 if blade else 0.05)
			_quad(face, Vector3(-size.x / 2 * way, -size.y / 2, out), Vector3(size.x * way, 0, 0), Vector3(0, size.y, 0), Color.WHITE, Vector2.ONE)
		var plate := MeshInstance3D.new()
		plate.mesh = _mesh(face)
		var inked := ShaderMaterial.new()
		inked.shader = _shader("sign", SIGN_SHADER)
		inked.set_shader_parameter("words", letters)
		inked.set_shader_parameter("row", Vector2(rows[i]["y"], rows[i]["tall"]) / y)
		inked.set_shader_parameter("flicker", board["flicker"] and not reduced_motion)
		plate.material_override = inked
		plate.layers = LAYER_SET
		plate.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		holder.add_child(plate)
	set_meta("letters", letters)
	set_meta("tape_row", Vector2(rows[-1]["y"], rows[-1]["tall"]) / y)


## The web draws these on a canvas: a dark plate, a thin frame, the word twice in
## the sign's colour with a wide blur, then the word in warm white.
func _letter(pen: Control, rows: Array[Dictionary]) -> void:
	if _font == null:
		_font = load(FONT)
	var font := _font
	for row in rows:
		var y: float = row["y"]
		var tall: float = row["tall"]
		if row.get("tape", false):
			var blue := Color("#1f4fbf")
			var white := Color("#f1f3f6")
			for i in 4:
				var ground := blue if i % 2 == 0 else white
				pen.draw_rect(Rect2(i * 128, y, 128, 40), ground)
				_word(pen, font, "POLIISI" if i % 2 == 0 else "POLIS", Vector2(i * 128 + 64, y + 21), 26, white if i % 2 == 0 else blue)
			continue
		var colour: Color = row["colour"]
		pen.draw_rect(Rect2(0, y, SHEET_WIDTH, tall), Color("#140e11"))
		pen.draw_rect(Rect2(9, y + 9, SHEET_WIDTH - 18, tall - 18), Color(colour, 0.5), false, 5.0)
		var text: String = row["text"]
		var size := tall * 0.6
		while size > 12 and font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, roundi(size)).x > SHEET_WIDTH * 0.84:
			size -= 2
		var at := Vector2(SHEET_WIDTH / 2.0, y + tall / 2 + size * 0.05)
		# The blur, as a stack of ever wider, ever fainter outlines.
		for step in range(10, 0, -1):
			_word(pen, font, text, at, size, Color(colour, 0.08), roundi(size * 0.075 * step))
		_word(pen, font, text, at, size, colour, 2)
		_word(pen, font, text, at, size, Color("#fff3ea"))


func _word(pen: Control, font: Font, text: String, middle: Vector2, size: float, colour: Color, outline := 0) -> void:
	var px := roundi(size)
	var wide := font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, px).x
	# A canvas centres a word on its em square, not on its line height.
	var up := font.get_ascent(px)
	var down := font.get_descent(px)
	var at := middle + Vector2(-wide / 2, (up - down) / 2 * px / (up + down))
	if outline > 0:
		pen.draw_string_outline(font, at, text, HORIZONTAL_ALIGNMENT_LEFT, -1, px, outline * 2, colour)
	else:
		pen.draw_string(font, at, text, HORIZONTAL_ALIGNMENT_LEFT, -1, px, colour)


## The place remembers: police tape across the way in, glass where people fought,
## a stain where somebody was hurt. All of it off the board.
func _place_aftermath(marks: Dictionary) -> void:
	var after: Dictionary = _place["aftermath"]
	var fights := int(marks.get("fights", 0))
	if marks.get("police", false):
		var tape: Dictionary = after["tape"]
		var from := _v3(tape["from"])
		var to := _v3(tape["to"])
		var half := Vector3(0, tape["half"], 0)
		var strip := {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
		const STEPS := 10
		for i in STEPS:
			var ends: Array[Vector3] = []
			for t: float in [float(i) / STEPS, float(i + 1) / STEPS]:
				ends.append(from.lerp(to, t) - Vector3(0, tape["sag"] * (1.0 - pow(2.0 * t - 1.0, 2.0)), 0))
			var first: int = strip["uv"].size()
			_quad(strip, ends[0] - half, ends[1] - ends[0], half * 2, Color.WHITE, Vector2.ONE)
			for k in range(first, strip["uv"].size()):
				strip["uv"][k].x = (i + strip["uv"][k].x) / STEPS * tape["repeat"]
		var lift := int(tape["lift"])
		var printed := _surface(["LETTERED"])
		printed.set_shader_parameter("rough", 0.5)
		printed.set_shader_parameter("words", get_meta("letters"))
		printed.set_shader_parameter("row", get_meta("tape_row"))
		_lay("aftermath-tape", _mesh(strip), printed, _lifts[lift]["node"] if lift >= 0 else _set)
	for i in mini(fights, (after["glass"] as Array).size()):
		var patch: Dictionary = after["glass"][i]
		var bits := {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
		for k in range(0, (patch["shards"] as Array).size(), 3):
			_triangle(bits, _v3(patch["shards"][k]), _v3(patch["shards"][k + 1]), _v3(patch["shards"][k + 2]))
		_lay("aftermath-glass", _mesh(bits), _material("glass_shard", false), _set)
		var neck := {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
		_cylinder(neck, patch["neck"])
		_lay("aftermath-bottle", _mesh(neck), _material("bottle", false), _set)
	if marks.get("hurt", false):
		var stain: Dictionary = after["stain"]
		var s: float = stain["size"]
		var at := _v3(stain["at"])
		var soak := ShaderMaterial.new()
		soak.shader = _shader("stain", STAIN_SHADER)
		var blots := PackedVector3Array()
		for b: Array in stain["blots"]:
			blots.append(_v3(b))
		soak.set_shader_parameter("blots", blots)
		_sheet("aftermath-stain", [at.x - s / 2, at.x + s / 2, at.z - s / 2, at.z + s / 2], at.y, soak, LAYER_GROUND)


func _lay(title: String, mesh: Mesh, material: Material, parent: Node3D) -> void:
	var node := MeshInstance3D.new()
	node.name = title
	node.mesh = mesh
	node.material_override = material
	node.layers = LAYER_SET
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(node, true)


# ---- light ------------------------------------------------------------------

## The web's other set of lights. Copies, because the book is shared.
func _light_for_people() -> void:
	var up: Dictionary = _look["people"]
	_look = _look.duplicate(true)
	_look["sky"] = up["sky"]
	_look["ground"] = up["ground"]
	_look["moon"]["intensity"] = up["moon"]
	_look["spot"]["range"] = up["reach"]
	_place = _place.duplicate(true)
	_place["probe"] = _place["probe_people"]
	for lamp: Dictionary in _place["lamps"]:
		lamp["intensity"] = up["shadowed_lamp"] if lamp["shadow"] else up["lamp"]


## The set lights itself; these are the same sky, moon and lamps for whoever
## stands in it, and the tone everything is seen through.
func _light_the_people() -> void:
	var people := 0xFFFFF & ~(LAYER_PERSON | LAYER_SET | LAYER_COVER | LAYER_GROUND)
	var air := Environment.new()
	air.background_mode = Environment.BG_COLOR
	air.background_color = Color(String(_look["background"]))
	# three's ACES at the web's exposure. Godot's has 1.8 baked in and rescales
	# its white; the second number undoes the rescaling.
	air.tonemap_mode = Environment.TONE_MAPPER_ACES
	air.tonemap_exposure = float(_look["exposure"]) / 0.6 / 1.8
	air.tonemap_white = 14.26
	# A sky nobody sees: light from above, the ground's from below, and the glow
	# of the place itself from the side it is on.
	var dome := ShaderMaterial.new()
	dome.shader = _shader("dome", DOME_SHADER)
	var up := _v3(_look["sky"])
	var down := _v3(_look["ground"])
	var probe: Dictionary = _place["probe"]
	dome.set_shader_parameter("mean", (up + down) / TAU + _v3(probe["mean"]))
	dome.set_shader_parameter("slope_x", _v3(probe["x"]) * 1.5)
	dome.set_shader_parameter("slope_y", ((up - down) / TAU + _v3(probe["y"])) * 1.5)
	dome.set_shader_parameter("slope_z", _v3(probe["z"]) * 1.5)
	var sky := Sky.new()
	sky.sky_material = dome
	sky.radiance_size = Sky.RADIANCE_SIZE_32
	air.sky = sky
	air.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	air.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	var world := WorldEnvironment.new()
	world.name = "air"
	world.environment = air
	add_child(world)

	var moon := DirectionalLight3D.new()
	moon.name = "moon"
	moon.light_color = Color(String(_look["moon"]["colour"]))
	moon.light_energy = float(_look["moon"]["intensity"]) * PER_PI
	moon.light_cull_mask = people
	var from := _v3(_look["moon"]["from"])
	moon.transform = Transform3D(Basis.looking_at(-from), from)
	add_child(moon)

	var spot: Dictionary = _look["spot"]
	# Three practicals at most: a fourth lamp still lights the set, which costs
	# no node, but not the people under it.
	for lamp: Dictionary in (_place["lamps"] as Array).slice(0, 3):
		var light := SpotLight3D.new()
		light.name = "lamp"
		light.light_color = Color(String(lamp["colour"]))
		light.light_energy = float(lamp["intensity"]) * PER_PI
		light.spot_range = spot["range"]
		light.spot_attenuation = spot["decay"]
		light.spot_angle = rad_to_deg(spot["angle"])
		light.spot_angle_attenuation = 1.0
		light.light_specular = 1.0
		light.light_cull_mask = people
		if lamp["shadow"]:
			light.shadow_enabled = true
			# The far sides cast, as three has it: a lit face can then not stripe
			# itself, and with no bias a shadow stays attached to what casts it.
			light.shadow_reverse_cull_face = true
			light.shadow_bias = 0.0
			light.shadow_normal_bias = 0.0
			light.light_energy *= SHADOWED_SHARE
			light.light_cull_mask = people | LAYER_PERSON | LAYER_COVER | LAYER_GROUND
		var at := _v3(lamp["at"])
		light.transform = Transform3D(Basis.looking_at(_v3(lamp["toward"]) - at), at)
		add_child(light, true)

	var rear := OmniLight3D.new()
	rear.name = "rear"
	rear.light_color = Color(String(_look["rear"]["colour"]))
	rear.light_energy = float(_look["rear"]["intensity"]) * PER_PI
	rear.omni_range = _look["rear"]["range"]
	rear.omni_attenuation = _look["rear"]["decay"]
	rear.light_cull_mask = people
	rear.position = _v3(_place["rear"])
	add_child(rear)


## The puddles' reflection: the set alone, seen from under the ground, drawn
## again only when the camera has moved and at most ten times a second.
func _place_mirror() -> void:
	_mirror = SubViewport.new()
	_mirror.name = "mirror"
	_mirror.size = Vector2i(MIRROR_HEIGHT, MIRROR_HEIGHT)
	_mirror.positional_shadow_atlas_size = 0
	_mirror.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_mirror_eye = Camera3D.new()
	_mirror_eye.cull_mask = LAYER_SET | LAYER_COVER
	# Light as light, not as a picture of it: the paving mixes this in first and
	# the tone comes after.
	var plain := Environment.new()
	plain.background_mode = Environment.BG_COLOR
	plain.background_color = Color(String(_look["background"]))
	plain.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	_mirror_eye.environment = plain
	_mirror.add_child(_mirror_eye)
	_set.add_child(_mirror)
	_paving.set_shader_parameter("mirrored", _mirror.get_texture())


func _aim_mirror(camera: Camera3D, force: bool) -> void:
	var screen := camera.get_viewport().get_visible_rect().size if camera.is_inside_tree() else Vector2(16, 9)
	var wide := clampi(roundi(MIRROR_HEIGHT * screen.x / maxf(screen.y, 1.0)), 64, MIRROR_HEIGHT * 3)
	if _mirror.size.x != wide:
		_mirror.size = Vector2i(wide, MIRROR_HEIGHT)
		force = true
	var at := camera.global_transform
	var flat := Vector3(1, -1, 1)
	_mirror_eye.projection = camera.projection
	_mirror_eye.keep_aspect = camera.keep_aspect
	_mirror_eye.size = camera.size
	_mirror_eye.fov = camera.fov
	_mirror_eye.near = camera.near
	_mirror_eye.far = camera.far
	_mirror_eye.h_offset = -camera.h_offset
	_mirror_eye.v_offset = camera.v_offset
	# Mirrored in the ground, then turned back into a camera (a mirror image is
	# left-handed, and no camera is).
	_mirror_eye.global_transform = Transform3D(Basis(at.basis.x * -flat, at.basis.y * flat, at.basis.z * flat), at.origin * flat + Vector3(0, 0.012, 0))
	var seen := _mirror_eye.get_camera_projection() * Projection(_mirror_eye.get_camera_transform().affine_inverse())
	if force or seen != _mirror_seen:
		_mirror_seen = seen
		_mirror_wanted = true


func _process(delta: float) -> void:
	_mirror_wait -= delta
	if not _mirror_wanted or _mirror_wait > 0.0:
		return
	_mirror_wanted = false
	_mirror_wait = MIRROR_EVERY
	_mirror.render_target_update_mode = SubViewport.UPDATE_ONCE
	_paving.set_shader_parameter("mirror_view", _mirror_seen)
	_paving.set_shader_parameter("mirror_ready", true)


# ---- materials --------------------------------------------------------------

func _dress(node: GeometryInstance3D, material: String, receives: bool) -> void:
	node.material_override = _material(material, receives)
	node.layers = LAYER_COVER if receives else LAYER_SET
	node.custom_aabb = EXTENT
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# The importer keeps coarser copies of a mesh for far away. Nothing here is
	# far away, and the coarse ones open seams between modules.
	node.lod_bias = 128.0


func _material(name: String, receives: bool) -> ShaderMaterial:
	var key := name + ("+" if receives else "")
	if not _materials.has(key):
		var spec: Dictionary = _place["materials"][name]
		var defines: Array[String] = []
		if receives:
			defines.append("RECEIVES")
		if spec.get("map", false):
			defines.append("MAPPED")
		match spec.get("wear", ""):
			"masonry": defines.append("MASONRY")
			"paint": defines.append("PAINTWORK")
		# Only the quay has anything below the ground.
		if kit_name == "quay" and name in ["stone", "hull", "water"]:
			defines.append("BELOW")
		var skin := _surface(defines)
		if spec.get("map", false):
			skin.set_shader_parameter("paint", _painting("plaster"))
		skin.set_shader_parameter("colour", _v3(spec["colour"]) if name != "plinth" else Vector3.ONE)
		skin.set_shader_parameter("rough", spec["rough"])
		skin.set_shader_parameter("metal", spec["metal"])
		skin.set_shader_parameter("emit", _v3(spec["emit"]))
		_materials[key] = skin
	return _materials[key]


func _surface(defines: Array[String]) -> ShaderMaterial:
	var key := " ".join(defines)
	if not _shaders.has(key):
		# Ground is seen from above only; the kit's modules are open at the back.
		var modes := "cull_back" if "TILED" in defines else "cull_disabled"
		modes += ", fog_disabled, " + ("ambient_light_disabled" if "RECEIVES" in defines else "unshaded")
		var code := "shader_type spatial;\nrender_mode %s;\n" % modes
		if "HELD" in defines:
			code += "stencil_mode write, compare_always, 1;\n"
		for d in defines:
			code += "#define %s\n" % d
		var shader := Shader.new()
		shader.code = code + "#include \"%s\"\n" % SHADER
		_shaders[key] = shader
	var skin := ShaderMaterial.new()
	skin.shader = _shaders[key]
	light_up(skin)
	return skin


## Give a material this place's light: every uniform of night_light.gdshaderinc.
func light_up(skin: ShaderMaterial) -> void:
	var probe: Dictionary = _place["probe"]
	var moon: Dictionary = _look["moon"]
	var lamps: Array = _place["lamps"]
	var at := PackedVector3Array()
	var toward := PackedVector3Array()
	var light := PackedVector3Array()
	var shadowed := -1
	for i in lamps.size():
		at.append(_v3(lamps[i]["at"]))
		toward.append((_v3(lamps[i]["toward"]) - _v3(lamps[i]["at"])).normalized())
		light.append(_beam(lamps[i]["colour"], lamps[i]["intensity"]))
		if lamps[i]["shadow"]:
			shadowed = i
	while at.size() < 4:
		at.append(Vector3.ZERO)
		toward.append(Vector3.DOWN)
		light.append(Vector3.ZERO)
	var values := {
		"sky_light": _v3(_look["sky"]), "ground_light": _v3(_look["ground"]),
		"around_mean": _v3(probe["mean"]), "around_x": _v3(probe["x"]), "around_y": _v3(probe["y"]), "around_z": _v3(probe["z"]),
		"moon_toward": _v3(moon["from"]).normalized(), "moon_light": _beam(moon["colour"], moon["intensity"]),
		"rear_at": _v3(_place["rear"]), "rear_light": _beam(_look["rear"]["colour"], _look["rear"]["intensity"]),
		"lamp_at": at, "lamp_toward": toward, "lamp_light": light, "lamp_range": _look["spot"]["range"], "lamps": lamps.size(), "shadowed": shadowed,
		"air": _before_tone(Color(String(_look["fog"]))), "air_reach": Vector2(_look["fog_from"], _look["fog_to"]),
	}
	for name: String in values:
		skin.set_shader_parameter(name, values[name])


## The plain stuff of the set in any colour, for a thing somebody is holding.
## It marks the stencil as its holder does (night_person.gdshaderinc says why).
func plain(colour: Color, rough: float, metal: float) -> ShaderMaterial:
	var key := "held %s %s %s" % [colour.to_html(), rough, metal]
	if not _materials.has(key):
		var skin := _surface(["HELD"])
		var c := colour.srgb_to_linear()
		skin.set_shader_parameter("colour", Vector3(c.r, c.g, c.b))
		skin.set_shader_parameter("rough", rough)
		skin.set_shader_parameter("metal", metal)
		_materials[key] = skin
	return _materials[key]


static func _beam(hex: String, intensity: float) -> Vector3:
	var c := Color(hex).srgb_to_linear()
	return Vector3(c.r, c.g, c.b) * intensity


## The light that ends up as this colour on the screen: the web lays its haze on
## after the tone, and this set's is under it.
static func _before_tone(screen: Color) -> Vector3:
	var c := screen.srgb_to_linear()
	var s := Vector3(c.r, c.g, c.b)
	s = Vector3(s.dot(Vector3(0.643038, 0.311187, 0.045775)), s.dot(Vector3(0.059269, 0.931436, 0.009295)), s.dot(Vector3(0.005962, 0.063929, 0.930118)))
	for i in 3:
		var a := 1.0 - 0.983729 * s[i]
		var b := 0.0245786 - 0.432951 * s[i]
		s[i] = (sqrt(b * b + 4.0 * a * (0.000090537 + 0.238081 * s[i])) - b) / (2.0 * a)
	s = Vector3(s.dot(Vector3(1.764741, -0.675778, -0.088963)), s.dot(Vector3(-0.147028, 1.160252, -0.013224)), s.dot(Vector3(-0.036337, -0.162436, 1.198773)))
	return s / 1.7


static func _shader(key: String, code: String) -> Shader:
	if not _shaders.has(key):
		var shader := Shader.new()
		shader.code = code
		_shaders[key] = shader
	return _shaders[key]


# ---- geometry ---------------------------------------------------------------

func _part(lift: int, material: String, ground: bool, shadow := false) -> Dictionary:
	var key := "%d/%s/%s/%s" % [lift, material, ground, shadow]
	if not _parts.has(key):
		_parts[key] = {"lift": lift, "material": material, "ground": ground, "shadow": shadow,
			"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "uv": PackedVector2Array()}
	return _parts[key]


func _raise_parts() -> void:
	for key: String in _parts:
		var part: Dictionary = _parts[key]
		var node := MeshInstance3D.new()
		node.name = part["material"]
		node.mesh = _mesh(part)
		_dress(node, part["material"], part["ground"])
		if part["material"] == "plaster" and part["lift"] >= 0:
			# A building wears its run's plaster. Not by vertex colour: that stops
			# at one, and these tints go above it.
			var worn := node.material_override.duplicate() as ShaderMaterial
			var tint := _tint(part["lift"])
			worn.set_shader_parameter("colour", _v3(_place["materials"]["plaster"]["colour"]) * Vector3(tint.r, tint.g, tint.b))
			node.material_override = worn
		if part["shadow"]:
			node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		(_lifts[part["lift"]]["node"] if part["lift"] >= 0 else _set).add_child(node, true)
	_parts.clear()


static func _mesh(at: Dictionary) -> ArrayMesh:
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = at["v"]
	arrays[Mesh.ARRAY_NORMAL] = at["n"]
	arrays[Mesh.ARRAY_COLOR] = at["c"]
	arrays[Mesh.ARRAY_TEX_UV] = at["uv"]
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


## One face from its corner and its two sides, u then v, seen from outside.
static func _quad(at: Dictionary, corner: Vector3, u: Vector3, v: Vector3, colour: Color, uv: Vector2) -> void:
	var n := u.cross(v).normalized()
	for step: Vector2 in [Vector2(0, 0), Vector2(1, 1), Vector2(1, 0), Vector2(0, 0), Vector2(0, 1), Vector2(1, 1)]:
		at["v"].append(corner + u * step.x + v * step.y)
		at["n"].append(n)
		at["c"].append(colour)
		at["uv"].append(step * uv)


## A box with its painting laid on in metres (`scale` repeats a metre), or once
## to a face when `scale` is nothing.
static func _box(at: Dictionary, a: Vector3, b: Vector3, colour: Color, scale: float, turn := Transform3D.IDENTITY) -> void:
	var d := b - a
	var x := Vector3(d.x, 0, 0)
	var y := Vector3(0, d.y, 0)
	var z := Vector3(0, 0, d.z)
	for face: Array in [
			[Vector3(b.x, a.y, b.z), -z, y], [a, z, y],
			[Vector3(a.x, b.y, b.z), x, -z], [a, x, z],
			[Vector3(a.x, a.y, b.z), x, y], [Vector3(b.x, a.y, a.z), -x, y]]:
		var u: Vector3 = face[1]
		var v: Vector3 = face[2]
		var uv := Vector2(u.length(), v.length()) * scale if scale > 0.0 else Vector2.ONE
		_quad(at, turn * (face[0] as Vector3), turn.basis * u, turn.basis * v, colour, uv)


static func _triangle(at: Dictionary, a: Vector3, b: Vector3, c: Vector3) -> void:
	var n := (b - a).cross(c - a).normalized()
	for p: Vector3 in [a, c, b]:
		at["v"].append(p)
		at["n"].append(n)
		at["c"].append(Color.WHITE)
		at["uv"].append(Vector2.ZERO)


## By hand, because Godot will not make one with three sides and the boat's bow
## has three.
static func _cylinder(at: Dictionary, spec: Dictionary) -> void:
	var turn := Basis.from_euler(_v3(spec.get("turn", [0, 0, 0])), EULER_ORDER_XYZ) * Basis.from_scale(_v3(spec.get("scale", [1, 1, 1])))
	var place := Transform3D(turn, _v3(spec["at"]))
	var upright := turn.inverse().transposed()
	var sides := int(spec["sides"])
	var up := Vector3(0, float(spec["height"]) / 2.0, 0)
	var slope := (float(spec["bottom"]) - float(spec["top"])) / float(spec["height"])
	for i in sides:
		var from := Vector3(sin(TAU * i / sides), 0, cos(TAU * i / sides))
		var to := Vector3(sin(TAU * (i + 1) / sides), 0, cos(TAU * (i + 1) / sides))
		var a: Vector3 = from * spec["bottom"] - up
		var b: Vector3 = to * spec["bottom"] - up
		var c: Vector3 = to * spec["top"] + up
		var d: Vector3 = from * spec["top"] + up
		var lean := Vector3(0, slope, 0)
		for corner: Array in [[a, from + lean], [c, to + lean], [b, to + lean], [a, from + lean], [d, from + lean], [c, to + lean],
				[up, up], [c, up], [d, up], [-up, -up], [a, -up], [b, -up]]:
			at["v"].append(place * (corner[0] as Vector3))
			at["n"].append((upright * (corner[1] as Vector3)).normalized())
			at["c"].append(Color.WHITE)
			at["uv"].append(Vector2.ZERO)


func _clear() -> void:
	for child in get_children():
		remove_child(child)
		child.queue_free()
	missing.clear()
	_materials.clear()
	_lifts.clear()
	_pieces.clear()
	_batches.clear()
	_card_batches.clear()
	_parts.clear()
	_signs.clear()
	_solid.clear()
	_mirror_seen = Projection()
	_mirror_wanted = false
	_mirror_wait = 0.0


static func _v2(a: Array) -> Vector2:
	return Vector2(a[0], a[1])


static func _v3(a: Array) -> Vector3:
	return Vector3(a[0], a[1], a[2])


static func _rgb(a: Array) -> Color:
	return Color(a[0], a[1], a[2])


# ---- the small shaders ------------------------------------------------------

## A soft round light, added to what is behind it. The web paints it on a canvas;
## these are the canvas's own three stops.
const GLOW_SHADER := """
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, fog_disabled, shadows_disabled;
#include "res://scenes/night_tone.gdshaderinc"
varying flat vec2 way;
void vertex() {
	way = INSTANCE_CUSTOM.xy;
	//BILLBOARD
	float wide = length(MODEL_MATRIX[0].xyz);
	float tall = length(MODEL_MATRIX[1].xyz);
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0] * wide, INV_VIEW_MATRIX[1] * tall, INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
	//END
}
void fragment() {
	float r = length(UV - 0.5) * 2.0;
	vec4 c = r < 0.2 ? mix(vec4(1.0, 0.8706, 0.6667, 0.7), vec4(1.0, 0.7451, 0.4314, 0.18), r / 0.2)
		: mix(vec4(1.0, 0.7451, 0.4314, 0.18), vec4(1.0, 0.6667, 0.3137, 0.0), (r - 0.2) / 0.8);
	float on = way.x > 0.5 && sin(TIME * 1.3) >= 0.82 && sin(TIME * 23.0) <= -0.2 ? 0.14 : 1.0;
	ALBEDO = encode(c.rgb * COLOR.rgb);
	ALPHA = r < 1.0 ? c.a * COLOR.a * on : 0.0;
}
"""

## A little steam in the far passage, never a wash over the whole picture.
const WISP_SHADER := """
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, fog_disabled, shadows_disabled;
#include "res://scenes/night_tone.gdshaderinc"
varying flat float which;
void vertex() {
	which = INSTANCE_CUSTOM.y;
	vec4 at = MODEL_MATRIX[3];
	at.x += sin(TIME * 0.17 + which) * 0.4;
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0] * 2.5, INV_VIEW_MATRIX[1] * 0.65, INV_VIEW_MATRIX[2], at);
}
void fragment() {
	float r = length(UV - 0.5) * 2.0;
	float a = r < 0.2 ? mix(0.7, 0.18, r / 0.2) : mix(0.18, 0.0, min((r - 0.2) / 0.8, 1.0));
	ALBEDO = encode(COLOR.rgb * vec3(1.0, 0.75, 0.43));
	ALPHA = a * (0.035 + 0.015 * sin(TIME * 0.3 + which));
}
"""

## The quay's lamp lying on the water.
const STREAK_SHADER := """
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, fog_disabled, shadows_disabled;
#include "res://scenes/night_tone.gdshaderinc"
void fragment() {
	ALBEDO = vec3(1.0, 0.7020, 0.3608);
	ALPHA = 0.3;
}
"""

## A sign's face is already the colour it should be on the screen, so the tone is
## taken off here and the engine puts it back. The reflection has no tone.
const SIGN_SHADER := """
shader_type spatial;
render_mode unshaded, cull_back, fog_disabled;
#include "res://scenes/night_tone.gdshaderinc"
uniform sampler2D words : source_color, repeat_disable, filter_linear;
uniform vec2 row;
uniform bool flicker = false;
void fragment() {
	// The sheet is drawn once and has no smaller copies of itself, and a sign is
	// a fifth of its size on the screen: average what each pixel covers.
	vec2 at = vec2(UV.x, row.x + (1.0 - UV.y) * row.y);
	vec2 across = dFdx(at);
	vec2 down = dFdy(at);
	vec3 c = vec3(0.0);
	for (int i = 0; i < 16; i++) {
		vec2 step_by = (vec2(float(i % 4), float(i / 4)) + 0.5) / 2.7 - 0.74;
		c += decode(texture(words, at + across * step_by.x + down * step_by.y).rgb) / 16.0;
	}
	if (flicker && sin(TIME * 1.3) >= 0.82 && sin(TIME * 23.0) <= -0.2) {
		c *= 0.35;
	}
	if (INV_VIEW_MATRIX[2].y >= 0.0) {
		c = from_screen(1.055 * pow(c, vec3(0.41666667)) - 0.055);
	}
	ALBEDO = encode(c);
}
"""

## Nine soft blots, one over the other, as the web's canvas lays them.
const STAIN_SHADER := """
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, fog_disabled, shadows_disabled;
#include "res://scenes/night_tone.gdshaderinc"
uniform vec3 blots[9];
void fragment() {
	vec2 at = vec2(UV.x, 1.0 - UV.y);
	vec4 all_over = vec4(0.0);
	for (int i = 0; i < 9; i++) {
		float r = length(at - blots[i].xy) / blots[i].z;
		vec4 c = r < 0.7 ? mix(vec4(58.0, 10.0, 8.0, 191.0), vec4(42.0, 8.0, 6.0, 115.0), r / 0.7)
			: mix(vec4(42.0, 8.0, 6.0, 115.0), vec4(30.0, 6.0, 5.0, 0.0), min((r - 0.7) / 0.3, 1.0));
		c /= 255.0;
		all_over = vec4(c.rgb * c.a + all_over.rgb * (1.0 - c.a), c.a + all_over.a * (1.0 - c.a));
	}
	ALBEDO = all_over.rgb / max(all_over.a, 0.001);
	ALPHA = all_over.a;
}
"""

const DOME_SHADER := """
shader_type sky;
#include "res://scenes/night_tone.gdshaderinc"
uniform vec3 mean;
uniform vec3 slope_x;
uniform vec3 slope_y;
uniform vec3 slope_z;
void sky() {
	COLOR = encode(mean + slope_x * EYEDIR.x + slope_y * EYEDIR.y + slope_z * EYEDIR.z);
}
"""
