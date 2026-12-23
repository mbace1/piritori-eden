extends Node
## Contact sheets of the Night Shift figure, so it can be LOOKED at: every mode
## at three moments, with each weapon, on both sides. The gate knows the joints
## are where the web puts them. It does not know whether a strike reads.
##
##   PIRITORI_SHOT_DIR=/tmp/shots xvfb-run -a godot --path . \
##     --rendering-driver opengl3 res://tools/capture_night_actor.tscn

const PAGES := [
	["idle", "walk", "strike", "shoot", "grip", "brace"],
	["item", "hit", "talk", "reload", "duck", "down", "rise"],
]
const WEAPONS := ["baseball-bat", "folding-knife", "first-handgun"]
const MOMENTS := [0.2, 0.5, 0.85]
const COLUMN := 1.95
const ROW := 3.1
## The fight camera's own pitch: 10 up for every 13 back.
const PITCH := -0.63
const PIXELS_PER_METRE := 100.0

func _ready() -> void:
	var out: String = OS.get_environment("PIRITORI_SHOT_DIR")
	if out == "": out = "user://"
	for side in ["player", "opponent"]:
		for page in PAGES.size():
			var view := _sheet(side, PAGES[page])
			for i in range(3): await get_tree().process_frame
			await RenderingServer.frame_post_draw
			var path := out.path_join("night-actor-%s-%d.png" % [side, page + 1])
			view.get_texture().get_image().save_png(path)
			print("wrote ", path)
			view.queue_free()
	get_tree().quit(0)


func _sheet(side: String, modes: Array) -> SubViewport:
	var columns := WEAPONS.size() * MOMENTS.size()
	var width := columns * COLUMN + 1.6
	var height := modes.size() * ROW * sin(-PITCH) + 1.5
	var view := SubViewport.new()
	view.size = Vector2i(roundi(width * PIXELS_PER_METRE), roundi(height * PIXELS_PER_METRE))
	view.own_world_3d = true
	view.msaa_3d = Viewport.MSAA_4X
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(view)
	_stage(view, height)

	for row in modes.size():
		var mode: String = modes[row]
		var z := (row - (modes.size() - 1) * 0.5) * ROW + 0.7
		_label(view, mode, Vector3(-width * 0.5 + 0.75, 0.9, z))
		for column in columns:
			var actor := NightActor.new()
			view.add_child(actor)
			actor.set_process(false)
			var seed_bits: int = [1, 3000100, 6][column / MOMENTS.size()] + column / MOMENTS.size() * 65536
			actor.setup({"id": "sheet", "side": side, "equipment": WEAPONS[column / MOMENTS.size()],
				"role": "runner" if column / MOMENTS.size() == 1 else "muscle", "appearanceSeed": seed_bits})
			actor.position = Vector3((column - (columns - 1) * 0.5) * COLUMN + 0.7, 0, z)
			actor.rotation.y = 0.65
			actor.set_selected(mode == "idle" and column % 3 == 1)
			actor.play(mode, 0.8)
			for i in 20:
				actor.advance(0.8 * MOMENTS[column % 3] / 20.0)
	return view


func _stage(view: SubViewport, height: float) -> void:
	var ground := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(60, 60)
	ground.mesh = plane
	var stone := StandardMaterial3D.new()
	stone.albedo_color = Color("#565F62")
	stone.roughness = 0.9
	ground.material_override = stone
	view.add_child(ground)

	var sun := DirectionalLight3D.new()
	sun.light_color = Color("#FFE2BD")
	sun.light_energy = 0.6
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 30.0
	sun.shadow_normal_bias = 3.0
	sun.shadow_blur = 0.0
	sun.basis = Basis.looking_at(Vector3(5, -9, -6))
	view.add_child(sun)
	var world := WorldEnvironment.new()
	world.environment = Environment.new()
	world.environment.background_mode = Environment.BG_COLOR
	world.environment.background_color = Color("#22292D")
	world.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	world.environment.ambient_light_color = Color("#A4BFD0")
	world.environment.ambient_light_energy = 0.35
	view.add_child(world)

	var camera := Camera3D.new()
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.size = height
	camera.basis = Basis(Vector3.RIGHT, PITCH)
	camera.position = Vector3(0, 0.8, 0) + camera.basis.z * 16.0
	view.add_child(camera)


func _label(view: SubViewport, text: String, at: Vector3) -> void:
	var label := Label3D.new()
	label.text = text
	label.font_size = 48
	label.pixel_size = 0.006
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.position = at
	view.add_child(label)
