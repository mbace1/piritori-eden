class_name NightBattle
extends Control
## A Night Shift fight on screen: the place, the people, and one cursor.
##
## The web's Night Shift (`web/fight-module/main.js`, `web/crew-run/ui.js`) is
## the reference for what is shown. How it is played is this build's own, since
## the port is the landscape and controller one (PORTING.md): there is ONE
## cursor on the board and it IS the preview. Resting it on a cell shows the
## way there, who could be hit from it, and what the rivals' plans would do to
## you if you stood on it; resting it on a rival shows the odds and the damage.
## One button does what is shown. Pad, keys, mouse and touch all move the same
## cursor and press the same button.
##
## `NightFight` holds the fight. This scene sends it commands, plays back the
## events it returns, and never keeps a rule or a number of its own.

signal battle_finished(fight: NightFight)

## What became of somebody, in words (`NightOuting.changes`).
const BECAME := {"home": "night.r_home", "hurt": "night.r_hurt", "carried": "night.r_carried",
	"missing": "night.r_missing", "arrested": "night.r_arrested"}

const WALK := 2.6              ## metres a second along a route
const ANGLE := 0.65            ## the web's default view
const MIN_TOUCH := 46.0

const YOU := PiritoriPalette.YOU
const THEM := Color("#E3A18A")
const DANGER := Color("#F08C7A")
const GOLD := Color("#E4CE92")
const POLICE := Color("#7DA7FF")
## Markings are interface, not paving: the place's film look would turn teal and
## salmon into the same grey, so each colour is undone first and arrives as itself.
const MARKS := """shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
#include "res://scenes/night_tone.gdshaderinc"
void fragment() {
	ALBEDO = encode(from_screen(COLOR.rgb));
	ALPHA = COLOR.a;
}
"""

## Pixels per point, when a picture or a test wants a phone's. 0 asks the screen.
static var screen_scale := 0.0

var fight: NightFight
var outing := {}
## Nothing is accepted while the last command is still being played back.
var busy := false
## 1 at normal speed; holding the button hurries the playback along.
var _rush := 1.0

var _view: SubViewport
var _screen: TextureRect
var _place: NightPlace
var _camera: Camera3D
var _marks: MeshInstance3D
var _lines: ImmediateMesh
var _sirens: OmniLight3D
var _actors := {}              ## id -> NightActor
var _shown := {}               ## id -> {hp, guard}: what the tags say while events play
var _tags: Control
var _floats: Array = []
var _tag_rects := {}

var _cursor := Vector2i.ZERO
var _angle := ANGLE
var _zoom := 1.0
## Touch shows first and does on the second tap; a mouse shows by hovering.
var _touched := ""
var _drag := Vector2.INF
var _dragged := false
var _device := "keys"          ## keys, pad or touch: which buttons are drawn
var _end_asked := false
var _stick_at := 0

var _top: PanelContainer
var _title: Label
var _job: Label
var _round: Label
var _heat: Control
var _heat_words: Label
var _dock: PanelContainer
var _face: Label
var _face_line: Label
var _top_words: BoxContainer
var _dock_rows: BoxContainer
var _tools: HFlowContainer
var _say: Label
var _buttons := {}             ## action -> NightButton
var _modal: Control
var _lines_box: ScrollContainer ## the open question's words
var _s := 1.0


# ── the start ──────────────────────────────────────────────────────────────

func begin(config: Dictionary) -> void:
	outing = config["outing"]
	# Nothing has been pressed yet: a phone is not told about its Enter key.
	if DisplayServer.is_touchscreen_available():
		_device = "touch"
	fight = NightFight.new(config, String(ContentRegistry.protagonist().get("id", "aatami")))
	_build_world()
	_build_hud()
	_sync()
	_cursor = NightRules.xy(fight.selected()["cell"])
	_layout()
	refresh()
	_ask_brief()


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	resized.connect(_layout)


func _build_world() -> void:
	_view = SubViewport.new()
	_view.own_world_3d = true
	_view.msaa_3d = Viewport.MSAA_2X
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_view)
	_screen = TextureRect.new()
	_screen.texture = _view.get_texture()
	_screen.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_screen.stretch_mode = TextureRect.STRETCH_SCALE
	_screen.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_screen)

	_place = NightPlace.new()
	_view.add_child(_place)
	var cover := {}
	for cell in fight.b["cover"]:
		var c: Dictionary = fight.b["cover"][cell]
		cover[cell] = {"hardBlock": c["hard"], "softBlock": c["soft"], "edge": c["edge"]}
	_place.build(String(outing.get("kit", "courtyard")), cover, outing.get("marks", {}))

	_camera = Camera3D.new()
	_camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	_view.add_child(_camera)
	_camera.make_current()

	_lines = ImmediateMesh.new()
	_marks = MeshInstance3D.new()
	_marks.mesh = _lines
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = MARKS
	_marks.material_override = m
	_marks.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_view.add_child(_marks)

	_sirens = OmniLight3D.new()
	_sirens.light_color = POLICE
	_sirens.light_energy = 0.0
	_sirens.omni_range = 9.0
	_view.add_child(_sirens)

	for u in NightRules.units(fight.b):
		var a := NightActor.new()
		_view.add_child(a)
		var look: Dictionary = u.duplicate()
		look["appearanceSeed"] = u["appearance_seed"]
		a.setup(look)
		_actors[u["id"]] = a


## Put everyone where the board says they are.
func _sync() -> void:
	for u in NightRules.units(fight.b):
		var a: NightActor = _actors[u["id"]]
		_shown[u["id"]] = {"hp": maxi(0, u["hp"]), "guard": u["guard"]}
		a.visible = not u["evacuated"]
		a.position = NightPlace.cell_to_world(u["cell"])
		if u["alive"]:
			_stand(u)


## Anyone beside a low wall crouches behind it, facing over it.
func _stand(u: Dictionary) -> void:
	var a: NightActor = _actors[u["id"]]
	var walls := NightRules.cover_edges(fight.b, u["cell"])
	a.covered = not walls.is_empty()
	if a.covered:
		var d: Vector2i = NightRules.EDGES[walls[0]["edge"]]
		a.face(Vector3(d.x, 0, -d.y))
	elif u["side"] == "player":
		a.face(Vector3(0, 0, -1))
	else:
		a.face(Vector3(0, 0, 1))


# ── the panels ─────────────────────────────────────────────────────────────

func _build_hud() -> void:
	_tags = Control.new()
	_tags.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_tags.draw.connect(_draw_tags)
	add_child(_tags)

	_top = PanelContainer.new()
	_top.add_theme_stylebox_override("panel", PiritoriChrome.bar(false))
	add_child(_top)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 18)
	_top.add_child(row)
	var words := BoxContainer.new()
	words.vertical = true
	words.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	words.add_theme_constant_override("separation", 0)
	row.add_child(words)
	_top_words = words
	_title = _label(words, 22, PiritoriPalette.TEXT, true)
	_title.autowrap_mode = TextServer.AUTOWRAP_OFF
	_title.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_job = _label(words, 14, PiritoriPalette.TEXT_DIM)
	var heat := VBoxContainer.new()
	heat.add_theme_constant_override("separation", 3)
	heat.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_child(heat)
	_heat_words = _label(heat, 13, PiritoriPalette.TEXT_DIM)
	_heat_words.autowrap_mode = TextServer.AUTOWRAP_OFF
	_heat = Control.new()
	_heat.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_heat.draw.connect(_draw_heat)
	heat.add_child(_heat)
	_round = _label(row, 18, PiritoriPalette.TEXT, true)
	_round.autowrap_mode = TextServer.AUTOWRAP_OFF
	_round.vertical_alignment = VERTICAL_ALIGNMENT_CENTER

	_dock = PanelContainer.new()
	_dock.add_theme_stylebox_override("panel", PiritoriChrome.bar(true))
	add_child(_dock)
	var col := BoxContainer.new()
	col.vertical = true
	col.add_theme_constant_override("separation", 6)
	_dock.add_child(col)
	_dock_rows = col
	# Who it is, then what the button would do: beside each other when there is
	# the width, under each other when there is not.
	var top := HFlowContainer.new()
	top.add_theme_constant_override("h_separation", 22)
	top.add_theme_constant_override("v_separation", 0)
	top.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col.add_child(top)
	var who := VBoxContainer.new()
	who.add_theme_constant_override("separation", 0)
	top.add_child(who)
	_face = _label(who, 20, PiritoriPalette.TEXT, true)
	_face.autowrap_mode = TextServer.AUTOWRAP_OFF
	_face_line = _label(who, 13, PiritoriPalette.TEXT_DIM)
	_face_line.autowrap_mode = TextServer.AUTOWRAP_OFF
	_say = _label(top, 16, PiritoriPalette.TEXT)
	_say.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_say.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_say.max_lines_visible = 2
	var tools := HFlowContainer.new()
	tools.add_theme_constant_override("h_separation", 8)
	tools.add_theme_constant_override("v_separation", 6)
	tools.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	col.add_child(tools)
	_tools = tools
	for spec in [["do", tr("night.do"), true], ["brace", tr("night.brace"), false], ["extra", "", false],
			["next", tr("night.next"), false], ["leave", tr("night.leave"), false], ["end", tr("night.end"), false]]:
		var b := NightButton.new(spec[0], spec[1], spec[2])
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		b.pressed.connect(_press.bind(spec[0]))
		tools.add_child(b)
		_buttons[spec[0]] = b


func _label(parent: Node, px: int, color: Color, title: bool = false) -> Label:
	var l := Label.new()
	l.add_theme_color_override("font_color", color)
	if title:
		l.theme_type_variation = PiritoriChrome.TITLE
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.set_meta("px", px)
	parent.add_child(l)
	return l


## Sizes are written for a 1280-wide window. Held in a hand the same 15 pixels
## come out at eight, so everything grows by what the screen takes away.
func _scale_text(node: Node) -> void:
	for c in node.get_children():
		if c.has_meta("px"):
			c.add_theme_font_size_override("font_size", int(round(float(c.get_meta("px")) * _s)))
		if c is NightButton:
			c.fit(_s)
		_scale_text(c)


func _layout() -> void:
	if fight == null or size.x < 2.0 or size.y < 2.0:
		return
	var window := Vector2(get_window().size) if get_window() != null else size
	var logical := get_viewport_rect().size
	var dense := screen_scale if screen_scale > 0.0 else maxf(1.0, DisplayServer.screen_get_scale())
	var css := window.x / dense / maxf(1.0, logical.x)
	_s = clampf(0.92 / maxf(css, 0.01), 1.0, 3.2)
	_scale_text(self)
	_heat.custom_minimum_size = Vector2(NightFight.POLICE_AT * 16.0, 10.0) * _s
	# A phone on its side is short: its bars go side by side instead of on top of
	# each other, and the height goes to the board.
	var flat := size.y < 480.0 * _s and size.x > size.y * 1.4
	_top_words.vertical = not flat
	_top_words.add_theme_constant_override("separation", 16 if flat else 0)
	_title.size_flags_horizontal = Control.SIZE_FILL if flat else Control.SIZE_EXPAND_FILL
	_title.text_overrun_behavior = TextServer.OVERRUN_NO_TRIMMING if flat else TextServer.OVERRUN_TRIM_ELLIPSIS
	_job.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_job.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_dock_rows.vertical = not flat
	_dock_rows.add_theme_constant_override("separation", 14 if flat else 6)
	_face_line.visible = not flat
	_tools.custom_minimum_size.x = minf(size.x * 0.62, 620.0 * _s) if flat else 0.0
	# Two lines, always, so the board does not jump as the words change.
	_say.custom_minimum_size = Vector2(minf((250.0 if flat else 400.0) * _s, size.x - 24.0), 46.0 * _s)
	for bar in [_top, _dock]:
		bar.size = Vector2(size.x, 0)
		bar.reset_size()
		bar.size.x = size.x
	_top.position = Vector2.ZERO
	_place_bars()
	_fit_ask()
	# Drawn at the window's own pixels, up to a size a phone can still fill.
	var pixels := size * (window.x / maxf(1.0, logical.x))
	pixels *= minf(1.0, 1920.0 / maxf(pixels.x, pixels.y))
	_view.size = Vector2i(pixels.max(Vector2(64, 64)))
	_look()


## The bars know their height only after their text has wrapped.
func _place_bars() -> void:
	await get_tree().process_frame
	if not is_inside_tree():
		return
	_top.size = Vector2(size.x, _top.get_combined_minimum_size().y)
	_dock.size = Vector2(size.x, _dock.get_combined_minimum_size().y)
	_dock.position = Vector2(0, size.y - _dock.size.y)
	var stage := Rect2(0, _top.size.y, size.x, maxf(80.0, _dock.position.y - _top.size.y))
	if _screen.position != stage.position or _screen.size != stage.size:
		_screen.position = stage.position
		_screen.size = stage.size
		_tags.position = stage.position
		_tags.size = stage.size
		var k := float(_view.size.x) / maxf(1.0, size.x)
		_view.size = Vector2i((stage.size * k).max(Vector2(64, 64)))
	_look()


func _look() -> void:
	if _screen.size.x < 2.0:
		return
	NightPlace.fit_camera(_camera, _screen.size, _angle, _zoom)
	_place.cutaway(_camera)
	_tags.queue_redraw()


# ── what the cursor means ──────────────────────────────────────────────────

func _cell() -> String:
	return NightRules.key(_cursor)


func _unit_at(cell: String) -> Dictionary:
	# Whoever stands there first, and only then whoever is lying there.
	var lying := {}
	for u in NightRules.units(fight.b):
		if u["cell"] == cell and not u["evacuated"]:
			if u["alive"]:
				return u
			lying = u
	return lying


## The one thing the button would do with the cursor where it is, and the words
## for it: {type, value, say, tone}. `type` is empty when it would do nothing,
## and then the words are why.
func intent() -> Dictionary:
	var b := fight.b
	var u := fight.selected()
	var cell := _cell()
	var acted: bool = b["acted"].has(u["id"])
	var moved: bool = b["moved"].has(u["id"])
	if not u["alive"]:
		return {"type": "", "value": "", "say": tr("night.pick_someone")}
	var at := _unit_at(cell)
	if not at.is_empty() and at["side"] == "opponent" and at["alive"]:
		var f := fight.forecast(u, at)
		if acted:
			return {"type": "", "value": "", "say": tr("night.acted") % _call(u)}
		if not f["valid"]:
			return {"type": "", "value": "", "say": "%s: %s" % [_call(at), _why(f["reason"])]}
		var say := tr("night.attack_say") % [_weapon(u), _call(at), f["chance"], f["hp"], f["guard"]]
		if f["cover"] == "partial":
			say += " " + tr("night.behind_wall")
		elif f["flanked"]:
			say += " " + tr("night.flanked")
		return {"type": "attack", "value": at["id"], "say": say, "label": tr("night.do_attack")}
	if not at.is_empty() and at["side"] == "player":
		if at["id"] == u["id"]:
			if NightRules.xy(cell).y == 0 and b["mission"]["goal"] == "getaway" and not acted:
				return {"type": "extract", "value": "", "say": tr("night.extract_say") % _call(u), "label": tr("night.do_extract")}
			return {"type": "", "value": "", "say": tr("night.your_move") % _call(u) if not (acted and moved) else tr("night.all_done") % _call(u)}
		if at["alive"]:
			if u["kit"] == "medical" and not u["medical_used"] and not acted and at["hp"] < at["max_hp"] and NightRules.distance(u["cell"], cell) <= 1:
				return {"type": "aid", "value": at["id"], "say": tr("night.aid_say") % _call(at), "label": tr("night.do_aid")}
			return {"type": "select", "value": at["id"], "say": tr("night.take_over") % _call(at), "label": tr("night.do_select")}
		if at["helped"]:
			return {"type": "", "value": "", "say": tr("night.helped_once") % _call(at)}
		if NightRules.distance(u["cell"], cell) <= 1 and not acted:
			return {"type": "help", "value": at["id"], "say": tr("night.help_say") % _call(at), "label": tr("night.do_help")}
		return {"type": "", "value": "", "say": tr("night.get_beside") % _call(at)}
	if NightRules.is_wall(b, cell):
		return {"type": "", "value": "", "say": tr("night.solid")}
	if moved:
		return {"type": "", "value": "", "say": tr("night.moved") % _call(u)}
	var reach := NightRules.routes(b, u)
	if not reach.has(cell):
		return {"type": "", "value": "", "say": tr("night.too_far") % _call(u)}
	var bits: Array = [tr("night.steps") % reach[cell].size()]
	var shots: Array = []
	if not acted:
		for t in NightRules.targets(b, u, cell):
			shots.append("%s %d%%" % [_call(t), fight.forecast(u, t, cell)["chance"]])
	if not shots.is_empty():
		bits.append(tr("night.from_here") % ", ".join(shots))
	var total: Dictionary = NightRules.threats(b, {"id": u["id"], "cell": cell})["totals"].get(u["id"], {})
	if total.is_empty():
		bits.append(tr("night.nobody_reaches"))
	else:
		bits.append(tr("night.then_risk") % [total["hp"], total["guard"]])
	return {"type": "move", "value": cell, "say": " ".join(bits), "label": tr("night.do_move")}


func _why(reason: String) -> String:
	match reason:
		"Out of range": return tr("night.why_range")
		"Line blocked": return tr("night.why_blocked")
		"Reload required": return tr("night.why_reload")
	return tr("night.why_none")


## What people are called while it is going on. No two on a board share a first
## name (`PiritoriPlaces.stage_fight`), and a short tag hides less of the fight.
func _call(u: Dictionary) -> String:
	return String(u["name"]).get_slice(" ", 0)


func _weapon(u: Dictionary) -> String:
	match u["equipment"]:
		"folding-knife": return tr("night.knife")
		"first-handgun": return tr("night.gun")
	return tr("night.bat")


## The fifth button is whatever this person has besides hitting and bracing.
func _extra() -> Dictionary:
	var u := fight.selected()
	if not u["alive"] or fight.b["acted"].has(u["id"]):
		return {}
	if u["max_ammo"] > 0 and u["ammo"] < u["max_ammo"]:
		return {"type": "reload", "label": tr("night.reload") % [u["ammo"], u["max_ammo"]]}
	if u["items"].has("training-bandage") and u["hp"] < u["max_hp"]:
		return {"type": "item", "label": tr("night.bandage")}
	if u["kit"] == "boots" and fight.b["moved"].has(u["id"]):
		return {"type": "sprint", "label": tr("night.sprint")}
	if fight.b["mission"]["goal"] == "fight" and NightRules.xy(u["cell"]).y == 0:
		return {"type": "extract", "label": tr("night.do_extract")}
	return {}


# ── orders ─────────────────────────────────────────────────────────────────

func _press(action: String) -> void:
	if _modal != null:
		return
	if busy:
		_rush = 4.0
		return
	if action != "end":
		_end_asked = false
	match action:
		"do":
			var want := intent()
			if want["type"] != "":
				order(want["type"], want["value"])
			else:
				_nudge()
		"brace":
			order("brace")
		"extra":
			var extra := _extra()
			if not extra.is_empty():
				order(extra["type"])
		"next":
			_next_person(1)
		"leave":
			_ask_leave()
		"end":
			# Ending the round with people still able to act is asked once.
			if not _idle().is_empty() and not _end_asked:
				_end_asked = true
				refresh()
			else:
				_end_asked = false
				order("end")


func _nudge() -> void:
	var t := create_tween()
	_say.modulate = DANGER
	t.tween_property(_say, "modulate", Color.WHITE, 0.4)


## Yours who are standing and have not acted.
func _idle() -> Array:
	return fight.b["players"].filter(func(p): return p["alive"] and not fight.b["acted"].has(p["id"]))


func _next_person(step: int) -> void:
	var up: Array = fight.b["players"].filter(func(p): return p["alive"])
	if up.is_empty():
		return
	var i := up.find(fight.selected())
	for n in up.size():
		var p: Dictionary = up[posmod(i + step * (n + 1), up.size())]
		if not (fight.b["acted"].has(p["id"]) and fight.b["moved"].has(p["id"])) or n == up.size() - 1:
			fight.command("select", p["id"])
			_cursor = NightRules.xy(p["cell"])
			break
	refresh()


## The nearest rivals in turn, whoever can be hit from here first.
func _next_target(step: int) -> void:
	var u := fight.selected()
	var up: Array = fight.b["enemies"].filter(func(e): return e["alive"])
	if up.is_empty() or not u["alive"]:
		return
	up.sort_custom(func(a, c):
		var va: bool = fight.forecast(u, a)["valid"]
		var vc: bool = fight.forecast(u, c)["valid"]
		if va != vc:
			return va
		return NightRules.distance(u["cell"], a["cell"]) < NightRules.distance(u["cell"], c["cell"]))
	var i := -1 if step > 0 else 0
	for n in up.size():
		if up[n]["cell"] == _cell():
			i = n
	_cursor = NightRules.xy(up[posmod(i + step, up.size())]["cell"])
	refresh()


## The one way this scene changes the fight.
func order(type: String, value: String = "") -> bool:
	if busy or _modal != null and type != "police":
		return false
	var said := fight.command(type, value)
	if not said["ok"]:
		_nudge()
		return false
	_touched = ""
	if type == "select":
		_cursor = NightRules.xy(fight.selected()["cell"])
		refresh()
		return true
	busy = true
	_rush = 1.0
	refresh()
	await _play(said["events"])
	busy = false
	_sync()
	if not fight.active():
		refresh()
		_ask_result()
		return true
	if not fight.selected()["alive"]:
		_next_person(1)
	elif type in ["move", "end", "help"]:
		_cursor = NightRules.xy(fight.selected()["cell"])
	elif fight.b["acted"].has(fight.b["selected"]) and fight.b["moved"].has(fight.b["selected"]):
		_next_person(1)
	refresh()
	if fight.police_waiting():
		_ask_police()
	return true


# ── playing back what happened ─────────────────────────────────────────────

func _wait(seconds: float) -> void:
	var left := seconds
	while left > 0.0:
		await get_tree().process_frame
		if not is_inside_tree():
			return
		left -= get_process_delta_time() * _rush


func _play(events: Array) -> void:
	for e in events:
		if not is_inside_tree():
			return
		var a: NightActor = _actors.get(e["id"])
		match e["type"]:
			"move":
				await _walk(a, e["path"])
			"attack":
				await _swing(a, _actors[e["target"]], e)
			"brace":
				a.play("brace", 0.5)
				Sound.fight("guard")
				_shown[e["id"]]["guard"] = NightRules.find(NightRules.units(fight.b), e["id"])["guard"]
				_float(a, tr("night.f_brace"), YOU)
				await _wait(0.4)
			"reload":
				a.play("reload", 0.6)
				Sound.fight("reload")
				_float(a, tr("night.f_reload"), GOLD)
				await _wait(0.5)
			"item":
				a.play("item", 0.6)
				_shown[e["id"]]["hp"] = maxi(0, NightRules.find(NightRules.units(fight.b), e["id"])["hp"])
				await _wait(0.5)
			"help":
				a.play("item", 0.5)
				await _wait(0.4)
				_actors[e["target"]].play("rise", 0.7)
				await _wait(0.6)
			"extract":
				if a.visible and a.current_mode() != "down":
					await _leave(a)
				a.visible = false
			"hold":
				_float(a, tr("night.f_hold"), PiritoriPalette.TEXT_DIM)
				await _wait(0.3)


func _walk(a: NightActor, path: Array) -> void:
	a.covered = false
	a.play("walk", 10.0)
	for cell in path:
		await _step(a, NightPlace.cell_to_world(cell))
	a.play("idle")


## Off the near edge of the board and gone.
func _leave(a: NightActor) -> void:
	a.play("walk", 10.0)
	await _step(a, a.position + Vector3(0, 0, 1.7))


func _step(a: NightActor, to: Vector3) -> void:
	var from := a.position
	var d := to - from
	if d.length() < 0.01:
		return
	a.face(d)
	var seconds := d.length() / WALK
	var t := 0.0
	while t < 1.0:
		await get_tree().process_frame
		if not is_inside_tree():
			return
		t = minf(1.0, t + get_process_delta_time() * _rush / seconds)
		a.position = from.lerp(to, t)
		_tags.queue_redraw()


func _swing(a: NightActor, t: NightActor, e: Dictionary) -> void:
	var f: Dictionary = e["forecast"]
	var gun: bool = _is_gun(e["id"])
	var d := t.position - a.position
	a.covered = false
	a.face(d)
	a.play("shoot" if gun else "strike", 0.85)
	# A blow is a short step in, and back (web `main.js`).
	var home := a.position
	var lean := create_tween()
	if not gun:
		lean.tween_property(a, "position", home + d.normalized() * 0.16, 0.24)
		lean.tween_property(a, "position", home, 0.30)
	else:
		lean.tween_interval(0.01)
	await _wait(0.32)
	Sound.fight("shot" if gun else ("hit" if e["hit"] else "miss"))
	var s: Dictionary = _shown[e["target"]]
	match e["impact"]:
		"body":
			s["hp"] = maxi(0, s["hp"] - f["hp"])
			s["guard"] = maxi(0, s["guard"] - f["guard"])
			_float(t, "−%d" % f["hp"], DANGER, true)
			t.face(-d)
			t.play("hit", 0.55)
		"guard":
			s["guard"] = maxi(0, s["guard"] - f["guard"])
			_float(t, tr("night.f_guard") % f["guard"], YOU)
			t.face(-d)
			t.play("brace", 0.55)
			if not gun:
				Sound.fight("guard")
		"cover":
			_float(t, tr("night.f_wall"), GOLD)
		_:
			_float(t, tr("night.f_miss"), PiritoriPalette.TEXT_DIM)
	await _wait(0.5)
	lean.kill()
	a.position = home
	if e["down"]:
		t.play("down", 0.7)
		Sound.fight("down")
		_float(t, tr("night.f_down"), DANGER, true)
		await _wait(0.7)
	else:
		_stand(NightRules.find(NightRules.units(fight.b), e["target"]))
	var u := NightRules.find(NightRules.units(fight.b), e["id"])
	if u["alive"]:
		a.play("idle")


func _is_gun(id: String) -> bool:
	return NightRules.weapon(NightRules.find(NightRules.units(fight.b), id))["magazine"] > 0


func _float(a: NightActor, text: String, color: Color, big: bool = false) -> void:
	_floats.append({"at": a.position + Vector3(0, 1.5, 0), "text": text, "color": color, "big": big, "t": 0.0})


func _process(delta: float) -> void:
	if fight == null:
		return
	if busy:
		_tags.queue_redraw()
	for i in range(_floats.size() - 1, -1, -1):
		_floats[i]["t"] += delta * _rush / 1.1
		if _floats[i]["t"] >= 1.0:
			_floats.remove_at(i)
		_tags.queue_redraw()
	# The police are on their way: their light comes in at their end, slowly
	# (once in two seconds), or simply stays on when motion is reduced.
	var pol: Dictionary = fight.b["mission"]["police"]
	var on: bool = pol["after_round"] >= 0
	_sirens.visible = on
	if on:
		_sirens.position = NightPlace.cell_to_world("2,%d" % pol["y"]) + Vector3(0.6, 2.4, 1.4 if pol["y"] == 0 else -1.4)
		_sirens.light_energy = 1.4 if NightActor.reduced_motion else 1.4 + 1.2 * sin(Time.get_ticks_msec() * 0.00314)
	_steer(delta)


# ── the ground ─────────────────────────────────────────────────────────────

func refresh() -> void:
	if fight == null or _title == null:
		return
	var b := fight.b
	var m: Dictionary = b["mission"]
	var getaway: bool = m["goal"] == "getaway"
	var u := fight.selected()
	_title.text = m["place"] if m["place"] != "" else tr("night.somewhere")
	if getaway:
		var out: int = b["players"].filter(func(p): return p["evacuated"]).size()
		_job.text = tr("night.job_getaway") % [out, b["players"].size()]
	else:
		_job.text = tr("night.job_fight") % b["enemies"].filter(func(e): return e["alive"]).size()
	_round.text = tr("night.round") % b["round"]
	var pol: Dictionary = m["police"]
	if pol["after_round"] >= 0:
		# Which end they come in at is the blue on the ground.
		_heat_words.text = tr("night.police_here").to_upper() if pol["arrived"] else tr("night.police_due") % pol["after_round"]
		_heat_words.add_theme_color_override("font_color", POLICE)
	else:
		_heat_words.text = tr("night.heat")
	_heat.queue_redraw()

	var want := intent()
	_face.text = _call(u)
	var left: Array = []
	left.append(tr("night.can_move") if not b["moved"].has(u["id"]) else tr("night.has_moved"))
	left.append(tr("night.can_act") if not b["acted"].has(u["id"]) else tr("night.has_acted"))
	if u["carrying"]:
		left.append(tr("night.carries_it"))
	_face_line.text = "%s · %s" % [_weapon(u), " · ".join(left)]
	if _end_asked:
		_say.text = tr("night.end_anyway") % ", ".join(_idle().map(_call))
	else:
		_say.text = tr("night.they_act") if busy else String(want["say"])
	var extra := _extra()
	_buttons["do"].show_as(want.get("label", tr("night.do")), want["type"] != "" and not busy, _device)
	_buttons["brace"].show_as(tr("night.brace"), not busy and u["alive"] and not b["acted"].has(u["id"]), _device)
	_buttons["extra"].visible = not extra.is_empty()
	_buttons["extra"].show_as(extra.get("label", ""), not busy, _device)
	_buttons["next"].show_as(tr("night.next"), not busy, _device)
	_buttons["leave"].show_as(tr("night.leave"), not busy, _device)
	_buttons["end"].show_as(tr("night.end"), not busy, _device)
	_buttons["end"].light(_idle().is_empty() or _end_asked)
	for id in _actors:
		_actors[id].set_selected(id == b["selected"] and not busy)
	_draw_ground(want)
	_tags.queue_redraw()
	_place_bars()


func _draw_ground(want: Dictionary) -> void:
	_lines.clear_surfaces()
	var tris: Array = []
	var b := fight.b
	var u := fight.selected()
	var pol: Dictionary = b["mission"]["police"]
	if b["mission"]["goal"] == "getaway":
		for x in NightRules.LANES:
			_tile(tris, "%d,0" % x, Color(YOU, 0.10), Color(YOU, 0.55))
	for c in pol["cells"]:
		_tile(tris, c, Color(POLICE, 0.16), Color(POLICE, 0.7))
	for cell in b["cover"]:
		var cover: Dictionary = b["cover"][cell]
		if cover["soft"]:
			_edge(tris, cell, cover["edge"], Color(GOLD, 0.65))
	if fight.active() and not busy:
		if u["alive"] and not b["moved"].has(u["id"]):
			for cell in NightRules.routes(b, u):
				if cell != u["cell"]:
					_tile(tris, cell, Color(YOU, 0.13), Color(YOU, 0.30))
		var preview := {}
		if want["type"] == "move":
			preview = {"id": u["id"], "cell": want["value"]}
			var at: String = u["cell"]
			for c in NightRules.routes(b, u)[want["value"]]:
				_line(tris, at, c, Color(YOU, 0.9), 0.07)
				at = c
		for v in NightRules.threats(b, preview)["views"]:
			var e := NightRules.find(b["enemies"], v["id"])
			if not v["valid"] or not e["alive"]:
				continue
			if v["to"] != e["cell"]:
				_tile(tris, v["to"], Color(THEM, 0.12), Color(THEM, 0.5))
				var from: String = e["cell"]
				for c in v["path"]:
					_line(tris, from, c, Color(THEM, 0.45), 0.04)
					from = c
			if v["type"] == "attack":
				var target: String = preview["cell"] if preview.get("id", "") == v["target"] else NightRules.find(b["players"], v["target"])["cell"]
				_line(tris, v["to"], target, Color(DANGER, 0.8), 0.05, true)
		_ring(tris, _cell(), Color.WHITE if want["type"] != "" else Color(0.75, 0.75, 0.72, 0.8))
	if tris.is_empty():
		return
	_lines.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for v in tris:
		_lines.surface_set_color(v[1])
		_lines.surface_add_vertex(v[0])
	_lines.surface_end()


func _quad(tris: Array, a: Vector3, b: Vector3, c: Vector3, d: Vector3, color: Color) -> void:
	for p in [a, b, c, a, c, d]:
		tris.append([p, color])


func _tile(tris: Array, cell: String, fill: Color, edge: Color) -> void:
	var o := NightPlace.cell_to_world(cell) + Vector3(0, 0.03, 0)
	var h := 0.53
	_quad(tris, o + Vector3(-h, 0, -h), o + Vector3(h, 0, -h), o + Vector3(h, 0, h), o + Vector3(-h, 0, h), fill)
	_frame(tris, o, h, 0.03, edge)


func _frame(tris: Array, o: Vector3, h: float, w: float, color: Color) -> void:
	for side in [[Vector3(-h, 0, -h), Vector3(h, 0, -h)], [Vector3(h, 0, -h), Vector3(h, 0, h)],
			[Vector3(h, 0, h), Vector3(-h, 0, h)], [Vector3(-h, 0, h), Vector3(-h, 0, -h)]]:
		_ribbon(tris, o + side[0], o + side[1], w, color)


func _ribbon(tris: Array, a: Vector3, b: Vector3, w: float, color: Color) -> void:
	var d := (b - a).normalized()
	var n := Vector3(-d.z, 0, d.x) * w * 0.5
	_quad(tris, a - n, b - n, b + n, a + n, color)


## The cursor: four corners, so what is on the cell stays readable.
func _ring(tris: Array, cell: String, color: Color) -> void:
	var o := NightPlace.cell_to_world(cell) + Vector3(0, 0.05, 0)
	var h := 0.57
	for sx in [-1.0, 1.0]:
		for sz in [-1.0, 1.0]:
			var corner := o + Vector3(sx * h, 0, sz * h)
			_ribbon(tris, corner, corner - Vector3(sx * 0.32, 0, 0), 0.08, color)
			_ribbon(tris, corner, corner - Vector3(0, 0, sz * 0.32), 0.08, color)


func _edge(tris: Array, cell: String, edge: String, color: Color) -> void:
	var d: Vector2i = NightRules.EDGES[edge]
	var o := NightPlace.cell_to_world(cell) + Vector3(d.x * 0.585, 0.04, -d.y * 0.585)
	var along := Vector3(absf(d.y), 0, absf(d.x)) * 0.55
	_ribbon(tris, o - along, o + along, 0.07, color)


func _line(tris: Array, from: String, to: String, color: Color, w: float, dashed: bool = false) -> void:
	var a := NightPlace.cell_to_world(from) + Vector3(0, 0.06, 0)
	var b := NightPlace.cell_to_world(to) + Vector3(0, 0.06, 0)
	if not dashed:
		_ribbon(tris, a, b, w, color)
		return
	var n := maxi(2, int(a.distance_to(b) / 0.24))
	for i in range(0, n, 2):
		_ribbon(tris, a.lerp(b, float(i) / n), a.lerp(b, float(i + 1) / n), w, color)


# ── names, health and plans, over the heads ────────────────────────────────

func _to_screen(at: Vector3) -> Vector2:
	return _camera.unproject_position(at) / Vector2(_view.size) * _screen.size


func _draw_tags() -> void:
	if fight == null or _camera == null:
		return
	var b := fight.b
	var font := PiritoriFonts.body(600)
	var small := int(13 * _s)
	var want := intent() if fight.active() else {"type": ""}
	var preview := {"id": b["selected"], "cell": want["value"]} if want["type"] == "move" else {}
	var threat := NightRules.threats(b, preview)
	_tag_rects.clear()
	var tags: Array = []
	var bodies: Array = []
	for u in NightRules.units(b):
		var a: NightActor = _actors[u["id"]]
		if not a.visible or u["evacuated"] and not busy:
			continue
		var player: bool = u["side"] == "player"
		var down: bool = a.current_mode() == "down"
		if down and not player:
			continue
		var lines: Array = []
		if down:
			lines.append([tr("night.t_down"), DANGER])
		elif player and not busy:
			var t: Dictionary = threat["totals"].get(u["id"], {})
			if not t.is_empty():
				lines.append([tr("night.t_may_fall") if t["hp"] >= u["hp"] else tr("night.t_risk") % [t["hp"], t["guard"]],
					DANGER if t["hp"] > 0 else GOLD])
		elif not busy:
			for v in threat["views"]:
				if v["id"] == u["id"]:
					lines.append_array(_plan_words(v))
		var head := _to_screen(a.global_position + Vector3(0, a.head_height(), 0))
		var feet := _to_screen(a.global_position)
		var body := Rect2(head, Vector2.ZERO).expand(feet)
		body = body.grow_individual(body.size.y * 0.2, 0, body.size.y * 0.2, 0)
		var w := font.get_string_size(_call(u), HORIZONTAL_ALIGNMENT_LEFT, -1, small).x
		for l in lines:
			w = maxf(w, font.get_string_size(l[0], HORIZONTAL_ALIGNMENT_LEFT, -1, small).x)
		w = maxf(w, _pip_width(u)) + 15.0 * _s
		bodies.append(body)
		tags.append({"u": u, "lines": lines, "head": head, "body": body,
			"size": Vector2(w, (30.0 + 17.0 * lines.size()) * _s)})
	if fight.active() and not busy:
		var here := NightPlace.cell_to_world(_cell())
		var chosen := Rect2(_to_screen(here), Vector2.ZERO)
		for corner in [Vector3(-0.5, 0, -0.5), Vector3(0.5, 0, -0.5), Vector3(0.5, 0, 0.5), Vector3(-0.5, 0, 0.5)]:
			chosen = chosen.expand(_to_screen(here + corner))
		bodies.append(chosen)
	# Each tag goes where it hides the least: over the head if it can, else
	# beside or under the body, else further up. Nearest the camera chooses first.
	tags.sort_custom(func(p, q): return p["head"].y > q["head"].y)
	var placed: Array = []
	for t in tags:
		var r := _place_tag(t, placed, bodies)
		placed.append(r)
		_draw_tag(t["u"], t["lines"], r, t["head"], font, small)
		_tag_rects[t["u"]["id"]] = r
	for f in _floats:
		var px := int((26.0 if f["big"] else 19.0) * _s)
		var at := _to_screen(f["at"] + Vector3(0, f["t"] * 0.7, 0))
		var wide := PiritoriFonts.display(700).get_string_size(f["text"], HORIZONTAL_ALIGNMENT_LEFT, -1, px).x
		var alpha := clampf((1.0 - f["t"]) * 2.5, 0.0, 1.0)
		var p := at - Vector2(wide * 0.5, 0)
		_tags.draw_string_outline(PiritoriFonts.display(700), p, f["text"], HORIZONTAL_ALIGNMENT_LEFT, -1, px, int(7 * _s), Color(0.03, 0.04, 0.05, alpha))
		_tags.draw_string(PiritoriFonts.display(700), p, f["text"], HORIZONTAL_ALIGNMENT_LEFT, -1, px, Color(f["color"], alpha))


func _place_tag(t: Dictionary, placed: Array, bodies: Array) -> Rect2:
	var box: Vector2 = t["size"]
	var body: Rect2 = t["body"]
	var gap := 4.0 * _s
	var above := Vector2(t["head"].x - box.x * 0.5, body.position.y - box.y - gap)
	var spots: Array = [above,
		Vector2(body.end.x + gap, body.position.y), Vector2(body.position.x - box.x - gap, body.position.y),
		above + Vector2(box.x * 0.5, 0), above - Vector2(box.x * 0.5, 0),
		Vector2(t["head"].x - box.x * 0.5, body.end.y + gap)]
	for n in 4:
		spots.append(above - Vector2(0, (box.y + 3.0) * (n + 1) * 0.6))
	var best := Rect2()
	var least := INF
	for i in spots.size():
		var at: Vector2 = spots[i]
		at.x = clampf(at.x, 4.0, maxf(4.0, _tags.size.x - box.x - 4.0))
		at.y = clampf(at.y, 2.0, maxf(2.0, _tags.size.y - box.y - 2.0))
		var r := Rect2(at, box)
		var cost := 0.03 * i * box.x * box.y + at.distance_to(spots[i]) * box.y
		for other in placed:
			cost += 6.0 * r.grow(2.0).intersection(other).get_area()
		for other in bodies:
			cost += 1.5 * r.intersection(other).get_area()
		if cost < least:
			least = cost
			best = r
	return best


## A plan that is only walking is drawn on the ground, so the tag says nothing.
func _plan_words(v: Dictionary) -> Array:
	if not v["valid"]:
		return [[tr("night.p_cancelled"), PiritoriPalette.TEXT_DIM]]
	if v["type"] == "attack":
		return [["→ %s %d%% −%d" % [_call(NightRules.find(fight.b["players"], v["target"])), v["chance"], v["hp"] + v["guard"]], DANGER]]
	if v["type"] == "reload":
		return [[tr("night.p_reload"), PiritoriPalette.TEXT_DIM]]
	return []


func _pip_width(u: Dictionary) -> float:
	return (u["max_hp"] * 9.0 + 5.0 + _shown[u["id"]]["guard"] * 9.0) * _s


func _draw_tag(u: Dictionary, lines: Array, r: Rect2, head: Vector2, font: Font, px: int) -> void:
	var player: bool = u["side"] == "player"
	var side := YOU if player else THEM
	var mine: bool = u["id"] == fight.b["selected"] and not busy
	if r.end.y < head.y - 10.0 * _s:
		_tags.draw_line(Vector2(head.x, r.end.y), head, Color(side, 0.5), maxf(1.0, _s))
	_tags.draw_rect(r, Color(0.035, 0.05, 0.062, 0.90))
	_tags.draw_rect(Rect2(r.position, Vector2(3.0 * _s, r.size.y)), side)
	if mine:
		_tags.draw_rect(r, side, false, maxf(1.5, 1.5 * _s))
	var x := r.position.x + 8.0 * _s
	var y := r.position.y + 14.0 * _s
	_tags.draw_string(font, Vector2(x, y), _call(u), HORIZONTAL_ALIGNMENT_LEFT, -1, px, PiritoriPalette.TEXT)
	y += 5.0 * _s
	var s: Dictionary = _shown[u["id"]]
	for i in int(u["max_hp"]):
		var pip := Rect2(x + i * 9.0 * _s, y, 7.0 * _s, 7.0 * _s)
		if i < s["hp"]:
			_tags.draw_rect(pip, side)
		else:
			_tags.draw_rect(pip.grow(-0.5 * _s), Color(side, 0.45), false, 1.2 * _s)
	# Guard is a different shape, not only a different colour: a diamond.
	for i in int(s["guard"]):
		var c := Vector2(x + (u["max_hp"] * 9.0 + 5.0 + i * 9.0 + 3.5) * _s, y + 3.5 * _s)
		var k := 4.2 * _s
		_tags.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -k), c + Vector2(k, 0), c + Vector2(0, k), c + Vector2(-k, 0)]), GOLD)
	y += 20.0 * _s
	for l in lines:
		_tags.draw_string(font, Vector2(x, y), l[0], HORIZONTAL_ALIGNMENT_LEFT, -1, px, l[1])
		y += 17.0 * _s


func _draw_heat() -> void:
	var heat: int = fight.b["mission"]["heat"]
	var called: bool = fight.b["mission"]["police"]["after_round"] >= 0
	for i in NightFight.POLICE_AT:
		var r := Rect2(i * 16.0 * _s, 0, 13.0 * _s, 9.0 * _s)
		if i < heat:
			_heat.draw_rect(r, POLICE if called else PiritoriPalette.LANTERN)
		else:
			_heat.draw_rect(r.grow(-0.6 * _s), PiritoriPalette.LINE_STRONG, false, 1.2 * _s)


# ── the questions: before, the police, leaving, after ──────────────────────

## A panel over the fight with a title, some lines and buttons. The first
## button has the focus, so a pad or Enter answers it.
func _ask(title: String, lines: Array, answers: Array) -> void:
	_close_ask()
	_modal = Control.new()
	_modal.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(_modal)
	_modal.size = size
	var shade := ColorRect.new()
	shade.color = Color(0.02, 0.03, 0.04, 0.62)
	shade.set_anchors_preset(Control.PRESET_FULL_RECT)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_modal.add_child(shade)
	var middle := CenterContainer.new()
	middle.set_anchors_preset(Control.PRESET_FULL_RECT)
	_modal.add_child(middle)
	var card := PanelContainer.new()
	card.add_theme_stylebox_override("panel", PiritoriChrome.margins(PiritoriChrome.panel(), 22, 18))
	middle.add_child(card)
	var all := VBoxContainer.new()
	all.add_theme_constant_override("separation", 8)
	card.add_child(all)
	# The words may scroll; the answers may not, or a fight cannot begin.
	_lines_box = ScrollContainer.new()
	_lines_box.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	all.add_child(_lines_box)
	var col := VBoxContainer.new()
	col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col.add_theme_constant_override("separation", 8)
	_lines_box.add_child(col)
	_label(col, 28, PiritoriPalette.TEXT, true).text = title
	for l in lines:
		if l is Array:
			_label(col, 16, l[1]).text = l[0]
		else:
			_label(col, 16, PiritoriPalette.TEXT).text = l
	var first: Button = null
	for a in answers:
		var btn := NightButton.new("", a[0], first == null)
		btn.focus_mode = Control.FOCUS_ALL
		btn.show_as(a[0], true, "touch")
		btn.pressed.connect(a[1])
		all.add_child(btn)
		if first == null:
			first = btn
	_scale_text(_modal)
	first.grab_focus()
	_fit_ask()


## The question as wide as the screen has room for, and never taller than it.
## Asked again whenever the screen changes: the first question is put before the
## game around this one has said how big the fight is.
func _fit_ask() -> void:
	if _modal == null:
		return
	_modal.size = size
	_lines_box.custom_minimum_size.x = minf(560.0 * _s, size.x - 70.0)
	_lines_box.custom_minimum_size.y = 0.0
	# Text knows its height once it has wrapped to that width.
	for i in 2:
		await get_tree().process_frame
		if _modal == null:
			return
	var card: Control = _lines_box.get_parent().get_parent()
	var words: float = (_lines_box.get_child(0) as Control).get_combined_minimum_size().y
	var rest := card.get_combined_minimum_size().y - _lines_box.get_combined_minimum_size().y
	_lines_box.custom_minimum_size.y = clampf(words, 40.0, maxf(40.0, size.y - rest - 24.0))


func _close_ask() -> void:
	if _modal != null:
		_modal.queue_free()
		remove_child(_modal)
		_modal = null


func _ask_brief() -> void:
	var m: Dictionary = fight.b["mission"]
	var names := func(list: Array) -> String:
		return ", ".join(list.map(func(u): return "%s (%s)" % [u["name"], _weapon(u)]))
	var lines: Array = []
	if String(outing.get("opening", "")) != "":
		lines.append([outing["opening"], GOLD])
	lines.append_array([tr("night.brief_getaway") if m["goal"] == "getaway" else tr("night.brief_fight"),
		[tr("night.brief_us") % names.call(fight.b["players"]), YOU],
		[tr("night.brief_them") % names.call(fight.b["enemies"]), THEM]])
	for p in fight.b["players"]:
		if p["carrying"]:
			lines.append(tr("night.brief_carrier") % p["name"])
	lines.append([tr("night.brief_heat") if m["heat"] < 2 else tr("night.brief_hot"), PiritoriPalette.TEXT_DIM])
	lines.append([tr("night.brief_how"), PiritoriPalette.TEXT_DIM])
	_ask(m["place"] if m["place"] != "" else tr("night.somewhere"), lines, [[tr("night.go"), _close_ask]])


## The fight has stopped: the police are here. Each answer says who it costs.
func _ask_police() -> void:
	var who := func(ids: Array) -> String:
		return ", ".join(ids.map(func(id): return NightRules.find(fight.b["players"], id)["name"]))
	var back := fight.police_outcome("BACK_OFF")
	var help := fight.police_outcome("HELP_FRIENDS")
	var answer := func(posture: String) -> Callable:
		return func():
			_close_ask()
			order("police", posture)
	if back["taken"].is_empty():
		# Aatami is never taken, so somebody can be down and nobody at risk.
		var down: Array = fight.b["players"].filter(func(p): return not p["alive"] and not p["evacuated"])
		var line := tr("night.police_nobody_down") if down.is_empty() else tr("night.police_carried") % down[0]["name"]
		_ask(tr("night.police_here"), [line], [[tr("night.police_clear"), answer.call("BACK_OFF")]])
		return
	var lines: Array = [tr("night.police_back") % who.call(back["taken"])]
	if help["taken"].is_empty():
		lines.append(tr("night.police_help_free") % who.call(help["saved"]))
	else:
		lines.append(tr("night.police_help") % [who.call(help["saved"]), who.call(help["taken"])])
	_ask(tr("night.police_here"), lines, [[tr("night.back_off"), answer.call("BACK_OFF")], [tr("night.help_friends"), answer.call("HELP_FRIENDS")]])


func _ask_leave() -> void:
	var down: Array = fight.b["players"].filter(func(p): return not p["alive"] and not p["evacuated"])
	var lines: Array = [tr("night.leave_cost")]
	if not down.is_empty():
		lines.append([tr("night.leave_behind") % ", ".join(down.map(func(p): return p["name"])), DANGER])
	_ask(tr("night.leave_title"), lines, [[tr("night.stay"), _close_ask],
		[tr("night.leave"), func():
			_close_ask()
			order("withdraw")]])
	_modal.set_meta("back", true)


func _ask_result() -> void:
	var lines: Array = []
	for c in NightOuting.changes(fight):
		lines.append([tr(BECAME[c["effect"]]) % c["name"], PiritoriPalette.TEXT if c["effect"] == "home" else (GOLD if c["effect"] in ["hurt", "carried"] else DANGER)])
	_ask(headline(fight), lines, [[tr("night.done"), func():
		_close_ask()
		battle_finished.emit(fight)]])


## How it ended, in one line. The city says the same afterwards.
static func headline(f: NightFight) -> String:
	var m: Dictionary = f.b["mission"]
	var key := "night.end_down"
	match m["end"]:
		"police": key = "night.end_police"
		"withdraw": key = "night.end_withdraw"
		"loss": key = "night.end_loss"
		_:
			if m["goal"] == "getaway":
				key = "night.end_getaway"
			elif m["routed"]:
				key = "night.end_routed"
	return TranslationServer.translate(key)


# ── pad, keys, mouse and touch ─────────────────────────────────────────────

## The board step nearest to a direction on the screen, whichever way the
## camera has been turned.
func _step_for(dir: Vector2) -> Vector2i:
	var right := Vector2(cos(_angle), -sin(_angle))
	var up := Vector2(-sin(_angle), -cos(_angle))
	var world := right * dir.x - up * dir.y
	if absf(world.x) >= absf(world.y):
		return Vector2i(signi(int(signf(world.x))), 0)
	return Vector2i(0, -signi(int(signf(world.y))))


func _move_cursor(dir: Vector2) -> void:
	if busy or _modal != null:
		return
	var to := _cursor + _step_for(dir)
	_cursor = Vector2i(clampi(to.x, 0, NightRules.LANES - 1), clampi(to.y, 0, NightRules.ROWS - 1))
	_end_asked = false
	_touched = ""
	refresh()


func _use(device: String) -> void:
	if device != _device:
		_device = device
		refresh()


## The sticks: left moves the cursor a cell at a time and repeats while held,
## right turns the view.
func _steer(delta: float) -> void:
	if _modal != null or Input.get_connected_joypads().is_empty():
		return
	var pad: int = Input.get_connected_joypads()[0]
	var left := Vector2(Input.get_joy_axis(pad, JOY_AXIS_LEFT_X), Input.get_joy_axis(pad, JOY_AXIS_LEFT_Y))
	if left.length() > 0.55:
		var now := Time.get_ticks_msec()
		if now >= _stick_at:
			_stick_at = now + (320 if _stick_at == 0 else 130)
			_use("pad")
			_move_cursor(left)
	else:
		_stick_at = 0
	var turn := Input.get_joy_axis(pad, JOY_AXIS_RIGHT_X)
	var near := Input.get_joy_axis(pad, JOY_AXIS_RIGHT_Y)
	if absf(turn) > 0.25 or absf(near) > 0.35:
		_angle = wrapf(_angle + (turn if absf(turn) > 0.25 else 0.0) * delta * 1.8, -PI, PI)
		_zoom = clampf(_zoom - (near if absf(near) > 0.35 else 0.0) * delta * 0.9, 0.7, 1.7)
		_look()


func _unhandled_input(event: InputEvent) -> void:
	if fight == null or not is_visible_in_tree():
		return
	if _modal != null:
		# Back is the same as staying, where staying is one of the answers.
		if _modal.has_meta("back") and event.is_action_pressed("ui_cancel"):
			_close_ask()
			accept_event()
		return
	if event is InputEventJoypadButton and event.pressed:
		_use("pad")
		match event.button_index:
			JOY_BUTTON_A: _press("do")
			JOY_BUTTON_B: _home()
			JOY_BUTTON_X: _press("brace")
			JOY_BUTTON_Y: _press("extra")
			JOY_BUTTON_LEFT_SHOULDER: _next_target(1)
			JOY_BUTTON_RIGHT_SHOULDER: _press("next")
			JOY_BUTTON_START: _press("end")
			JOY_BUTTON_BACK: _press("leave")
			JOY_BUTTON_DPAD_LEFT: _move_cursor(Vector2.LEFT)
			JOY_BUTTON_DPAD_RIGHT: _move_cursor(Vector2.RIGHT)
			JOY_BUTTON_DPAD_UP: _move_cursor(Vector2.UP)
			JOY_BUTTON_DPAD_DOWN: _move_cursor(Vector2.DOWN)
			_: return
		accept_event()
	elif event is InputEventKey and event.pressed:
		_use("keys")
		var once: bool = not event.echo
		match event.keycode:
			KEY_LEFT, KEY_A: _move_cursor(Vector2.LEFT)
			KEY_RIGHT, KEY_D: _move_cursor(Vector2.RIGHT)
			KEY_UP, KEY_W: _move_cursor(Vector2.UP)
			KEY_DOWN, KEY_S: _move_cursor(Vector2.DOWN)
			KEY_ENTER, KEY_KP_ENTER, KEY_SPACE:
				if once: _press("do")
			KEY_B:
				if once: _press("brace")
			KEY_F:
				if once: _press("extra")
			KEY_T:
				if once: _next_target(1)
			KEY_TAB:
				if once: _next_person(-1 if event.shift_pressed else 1)
			KEY_E:
				if once: _press("end")
			KEY_L:
				if once: _press("leave")
			KEY_ESCAPE: _home()
			_: return
		accept_event()


## Back to whoever is selected.
func _home() -> void:
	if busy:
		return
	_end_asked = false
	_cursor = NightRules.xy(fight.selected()["cell"])
	refresh()


func _gui_input(event: InputEvent) -> void:
	if fight == null or _modal != null:
		return
	# A finger arrives here as a mouse that says it is not one.
	var finger: bool = event.device == InputEvent.DEVICE_ID_EMULATION
	if event is InputEventMouseMotion:
		if _drag != Vector2.INF:
			if _dragged or event.position.distance_to(_drag) > 12.0 * _s:
				_dragged = true
				_angle = wrapf(_angle - event.relative.x * 0.006 / _s, -PI, PI)
				_look()
		elif not finger and not busy:
			var c := _pick(event.position)
			if c != Vector2i(-1, -1) and c != _cursor:
				_cursor = c
				_end_asked = false
				_use("keys")
				refresh()
	elif event is InputEventMouseButton:
		if event.button_index == MOUSE_BUTTON_LEFT:
			if event.pressed:
				_drag = event.position
				_dragged = false
			else:
				var tapped := not _dragged
				_drag = Vector2.INF
				if tapped:
					_tap(event.position, finger)
		elif event.pressed and event.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
			_zoom = clampf(_zoom + (0.08 if event.button_index == MOUSE_BUTTON_WHEEL_UP else -0.08), 0.7, 1.7)
			_look()
		elif event.pressed and event.button_index == MOUSE_BUTTON_RIGHT:
			_home()
	elif event is InputEventMagnifyGesture:
		_zoom = clampf(_zoom * event.factor, 0.7, 1.7)
		_look()


func _tap(at: Vector2, finger: bool) -> void:
	if busy:
		_rush = 4.0
		return
	var c := _pick(at)
	if c == Vector2i(-1, -1):
		return
	_use("touch" if finger else "keys")
	_cursor = c
	_end_asked = false
	var want := intent()
	# A finger cannot hover, so its first tap shows and the second does. Taking
	# over one of your own costs nothing and needs no second tap.
	if finger and want["type"] != "select" and _touched != _cell():
		_touched = _cell()
		refresh()
		return
	_press("do")


## The cell under a point: whoever's body or tag is there, else the ground.
func _pick(at: Vector2) -> Vector2i:
	var p := at - _screen.position
	if not Rect2(Vector2.ZERO, _screen.size).has_point(p):
		return Vector2i(-1, -1)
	var best := Vector2i(-1, -1)
	var nearest := INF
	for u in NightRules.units(fight.b):
		var a: NightActor = _actors[u["id"]]
		if u["evacuated"] or not u["alive"] and u["side"] == "opponent":
			continue
		var feet := _to_screen(a.position)
		var head := _to_screen(a.position + Vector3(0, a.head_height(), 0))
		var body := Rect2(head, Vector2.ZERO).expand(feet).grow_individual(16.0 * _s, 0, 16.0 * _s, 6.0 * _s)
		if (body.has_point(p) or _tag_rects.get(u["id"], Rect2()).has_point(p)) and p.distance_to((head + feet) * 0.5) < nearest:
			nearest = p.distance_to((head + feet) * 0.5)
			best = NightRules.xy(u["cell"])
	if best != Vector2i(-1, -1):
		return best
	var q := p / _screen.size * Vector2(_view.size)
	var from := _camera.project_ray_origin(q)
	var dir := _camera.project_ray_normal(q)
	if absf(dir.y) < 0.001:
		return best
	var hit := from - dir * (from.y / dir.y)
	var origin := NightPlace.cell_to_world("0,0")
	var step := NightPlace.cell_to_world("1,1") - origin
	var c := Vector2i(roundi((hit.x - origin.x) / step.x), roundi((hit.z - origin.z) / step.z))
	return c if c.x >= 0 and c.x < NightRules.LANES and c.y >= 0 and c.y < NightRules.ROWS else best
