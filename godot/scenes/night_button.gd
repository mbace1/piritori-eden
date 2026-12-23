class_name NightButton
extends Button
## One order on the fight's dock, with the button that gives it drawn on it:
## a pad's shape when a pad was used last, a key when keys were, neither under a
## finger. The pad's four faces are drawn, not typed, because no font here has
## them; a PlayStation pad gets its own shapes.

const PAD := {"do": 0, "brace": 2, "extra": 3, "next": "RB", "leave": "SELECT", "end": "START", "view": "RS"}
const PAD_PS := {"next": "R1", "leave": "CREATE", "end": "OPTIONS", "view": "R3"}
const KEYS := {"do": "ENTER", "brace": "B", "extra": "F", "next": "TAB", "leave": "L", "end": "E", "view": "V"}
const LETTERS := ["A", "B", "X", "Y"]
const FACE := [Color("#8FD694"), Color("#F08C7A"), Color("#7DB3F0"), Color("#F2C94C")]
const FACE_PS := [Color("#8FB4F0"), Color("#F08C9A"), Color("#E6A0DC"), Color("#7FDCC0")]

var action := ""
var _lit := false
var _device := "keys"
var _s := 1.0
var _text := ""


func _init(what: String = "", words: String = "", lit: bool = false) -> void:
	action = what
	_text = words
	text = words
	# The board has the pad and the keys; a click must not take them from it.
	focus_mode = Control.FOCUS_NONE
	light(lit)


func light(on: bool) -> void:
	if on == _lit and theme_type_variation != &"":
		return
	_lit = on
	theme_type_variation = PiritoriChrome.LIT if on else &"Button"
	_fit_text()  # the ground changes with the ink, or it is dark on dark


func show_as(words: String, enabled: bool, device: String) -> void:
	_text = words
	_device = device
	disabled = not enabled
	_fit_text()


func fit(s: float) -> void:
	_s = s
	custom_minimum_size.y = maxf(NightBattle.MIN_TOUCH, 44.0 * s)
	add_theme_font_size_override("font_size", int(round(16.0 * s)))
	_fit_text()


func _hint() -> Variant:
	if action == "" or _device == "touch":
		return null
	if _device == "keys":
		return KEYS.get(action)
	if _playstation() and PAD_PS.has(action):
		return PAD_PS[action]
	return PAD.get(action)


static func _playstation() -> bool:
	for id in Input.get_connected_joypads():
		var n := Input.get_joy_name(id).to_lower()
		if n.contains("sony") or n.contains("dualsense") or n.contains("dualshock") or n.contains("ps4") or n.contains("ps5") or n.contains("054c"):
			return true
	return false


## The hint is drawn at the left, so the words make room for it.
func _fit_text() -> void:
	text = _text
	var room := 0.0
	var h: Variant = _hint()
	if h is int:
		room = 26.0 * _s
	elif h is String:
		room = PiritoriFonts.body(600).get_string_size(h, HORIZONTAL_ALIGNMENT_LEFT, -1, int(12 * _s)).x + 16.0 * _s
	for state in ["normal", "hover", "pressed", "disabled"]:
		var hot: bool = state in ["hover", "pressed"]
		var lit_now: bool = _lit and state != "disabled"
		var sb: StyleBoxFlat = (PiritoriChrome.lit(hot) if lit_now else PiritoriChrome.button(PiritoriChrome.RULE, hot)).duplicate()
		if state == "disabled":
			sb.bg_color = PiritoriPalette.PANEL
		sb.content_margin_left = 12.0 * _s + room
		sb.content_margin_right = 12.0 * _s
		add_theme_stylebox_override(state, sb)
	queue_redraw()


func _draw() -> void:
	var h: Variant = _hint()
	if h == null:
		return
	var ink := PiritoriPalette.LANTERN_INK if _lit and not disabled else PiritoriPalette.TEXT_DIM
	if h is String:
		var font := PiritoriFonts.body(600)
		var px := int(12 * _s)
		var w := font.get_string_size(h, HORIZONTAL_ALIGNMENT_LEFT, -1, px).x
		var r := Rect2(8.0 * _s, size.y * 0.5 - 9.0 * _s, w + 10.0 * _s, 18.0 * _s)
		draw_rect(r, Color(ink, 0.55), false, 1.0)
		draw_string(font, Vector2(r.position.x + 5.0 * _s, size.y * 0.5 + 4.5 * _s), h, HORIZONTAL_ALIGNMENT_LEFT, -1, px, ink)
		return
	var c := Vector2(20.0 * _s, size.y * 0.5)
	var k := 10.0 * _s
	var ps := _playstation()
	draw_circle(c, k, PiritoriPalette.NIGHT)
	var tint: Color = (FACE_PS if ps else FACE)[h]
	if disabled:
		tint = PiritoriPalette.LOCKED_GREY
	if not ps:
		var font := PiritoriFonts.body(700)
		var w := font.get_string_size(LETTERS[h], HORIZONTAL_ALIGNMENT_LEFT, -1, int(14 * _s)).x
		draw_string(font, c + Vector2(-w * 0.5, 5.0 * _s), LETTERS[h], HORIZONTAL_ALIGNMENT_LEFT, -1, int(14 * _s), tint)
		return
	var q := 5.0 * _s
	var t := maxf(1.5, 1.7 * _s)
	match h:
		0:
			draw_line(c + Vector2(-q, -q), c + Vector2(q, q), tint, t, true)
			draw_line(c + Vector2(q, -q), c + Vector2(-q, q), tint, t, true)
		1: draw_arc(c, q, 0, TAU, 24, tint, t, true)
		2: draw_rect(Rect2(c - Vector2(q, q) * 0.92, Vector2(q, q) * 1.84), tint, false, t)
		3: draw_polyline(PackedVector2Array([c + Vector2(0, -q * 1.1), c + Vector2(q * 1.05, q * 0.8), c + Vector2(-q * 1.05, q * 0.8), c + Vector2(0, -q * 1.1)]), tint, t, true)
