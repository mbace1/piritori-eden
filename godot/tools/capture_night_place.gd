extends Node
## Render a Night Shift place so it can be LOOKED at, from where the web looks.
##
##   PIRITORI_SHOT_DIR    where the picture goes
##   PIRITORI_SHOT_KIT    courtyard | street | yard | quay
##   PIRITORI_SHOT_ANGLE  the camera's angle, radians (the fight opens at 0.65)
##   PIRITORI_SHOT_MARKS  anything: leave the police tape, the glass and the stain
##   PIRITORI_SHOT_BALLS  anything: stand grey balls about, to see the light people get

## The cover the web's own courtyard fight opens with, so the two pictures match.
const COVER := {
	"0,3": {"hardBlock": true}, "5,4": {"hardBlock": true}, "2,6": {"hardBlock": true},
	"1,3": {"softBlock": true, "edge": "north"}, "4,4": {"softBlock": true, "edge": "south"},
	"3,1": {"softBlock": true, "edge": "east"}, "1,6": {"softBlock": true, "edge": "west"},
}
const SIZE := Vector2i(1366, 768)


func _ready() -> void:
	var out := OS.get_environment("PIRITORI_SHOT_DIR")
	if out == "":
		out = "user://"
	var kit := OS.get_environment("PIRITORI_SHOT_KIT")
	if kit == "":
		kit = "courtyard"
	var angle := 0.65
	if OS.get_environment("PIRITORI_SHOT_ANGLE") != "":
		angle = float(OS.get_environment("PIRITORI_SHOT_ANGLE"))
	var marks := {}
	if OS.get_environment("PIRITORI_SHOT_MARKS") != "":
		marks = {"fights": 2, "police": true, "hurt": true}

	await get_tree().process_frame
	# Its own viewport, so the picture is this size whatever the window is.
	var view := SubViewport.new()
	view.size = SIZE
	view.msaa_3d = Viewport.MSAA_4X
	view.positional_shadow_atlas_size = 4096
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(view)
	var camera := Camera3D.new()
	view.add_child(camera)
	var place := NightPlace.new()
	view.add_child(place)
	var began := Time.get_ticks_msec()
	place.build(kit, COVER, marks)
	print("built in %d ms" % (Time.get_ticks_msec() - began))
	if OS.get_environment("PIRITORI_SHOT_BALLS") != "":
		_balls(view)
	NightPlace.fit_camera(camera, SIZE, angle, 1.0)
	place.cutaway(camera)
	for i in 4:
		await get_tree().process_frame
	await RenderingServer.frame_post_draw

	# This renderer does not count what it draws into the shadow map, so what
	# casts a shadow is counted here: each is one more draw.
	print("%s %.3f: %d draw calls, %d more in the reflection when the camera moves, %d cast a shadow, %d triangles, %d nodes  %s" % [
		kit, angle, _drawn(view, RenderingServer.VIEWPORT_RENDER_INFO_DRAW_CALLS_IN_FRAME),
		_drawn(place.find_child("mirror", true, false) as SubViewport, RenderingServer.VIEWPORT_RENDER_INFO_DRAW_CALLS_IN_FRAME),
		_casting(place), _drawn(view, RenderingServer.VIEWPORT_RENDER_INFO_PRIMITIVES_IN_FRAME), _count(place), place.metrics()])
	var path := out.path_join("godot-%s-%s%s.png" % [kit, str(angle), ("-marks" if not marks.is_empty() else "") + ("-balls" if OS.get_environment("PIRITORI_SHOT_BALLS") != "" else "")])
	view.get_texture().get_image().save_png(path)
	print("wrote ", path)
	get_tree().quit(0)


func _drawn(view: SubViewport, what: RenderingServer.ViewportRenderInfo) -> int:
	return RenderingServer.viewport_get_render_info(view.get_viewport_rid(), RenderingServer.VIEWPORT_RENDER_INFO_TYPE_VISIBLE, what)


func _casting(node: Node) -> int:
	var drawn := node as GeometryInstance3D
	var n := 1 if drawn != null and drawn.is_visible_in_tree() and drawn.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF else 0
	for child in node.get_children():
		n += _casting(child)
	return n


func _balls(view: Node) -> void:
	var grey := StandardMaterial3D.new()
	grey.albedo_color = Color(0.6, 0.6, 0.6)
	grey.roughness = 0.85
	var ball := SphereMesh.new()
	ball.radius = 0.45
	ball.height = 0.9
	for cell: String in ["1,1", "4,2", "1,5", "3,4", "4,6", "0,7"]:
		var node := MeshInstance3D.new()
		node.mesh = ball
		node.material_override = grey
		node.position = NightPlace.cell_to_world(cell) + Vector3(0, 0.9, 0)
		view.add_child(node)


func _count(node: Node) -> int:
	var n := 1
	for child in node.get_children():
		n += _count(child)
	return n
