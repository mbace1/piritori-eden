extends Node
## What a Night Shift fight sounds like in this build: the web's sounds, at the
## web's loudness, from the right side, through the one switch. Everything is
## measured on what the engine really mixes, since a gate has no ears.

const DIR := "res://data/night/sounds/"
const BATTLE := "res://scenes/night_battle.gd"

var _ok := 0
var _fail := 0
var _tap: AudioEffectCapture


func check(what: String, ok: bool, detail: String = "") -> void:
	if ok:
		_ok += 1
	else:
		_fail += 1
		print("  FAIL %s   %s" % [what, detail])


func _ready() -> void:
	var was := Sound.on
	Sound.set_sound(true)
	# The bed would be in every measurement.
	Sound._rain.stop()
	Sound._hum.stop()
	Sound._bell_timer.stop()
	_tap = AudioEffectCapture.new()
	AudioServer.add_bus_effect(0, _tap)
	await get_tree().process_frame

	var book: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "sounds.json"))
	check("the web's sounds are here", book.size() >= 18, str(book.keys()))
	check("all of them go through the one switch", Sound.state()["routed_to_master"])

	# Loudest against loudest: what comes out of the engine is what the web plays.
	var off := ""
	for name: String in ["shot", "hit-bat", "guard", "fall", "step"]:
		var want := _peak_of(name) * 0.9
		var got: Array = await _heard(name, 0.0)
		if absf(linear_to_db(maxf(got[0], 0.0001) / want)) > 1.5 or absf(linear_to_db(got[0] / maxf(got[1], 0.0001))) > 0.3:
			off += "%s %.3f/%.3f for %.3f  " % [name, got[0], got[1], want]
	check("each is as loud here as on the web, and in the middle", off == "", off)

	var left: Array = await _heard("hit-bat", -1.0)
	var right: Array = await _heard("hit-bat", 1.0)
	check("a blow on the left is heard on the left", left[0] > left[1] * 1.4 and right[1] > right[0] * 1.4, "%s %s" % [left, right])

	Sound.hush(true)
	var gone: bool = Sound.state()["master_muted"]
	Sound.hush(false)
	check("a page out of sight is quiet", gone and not Sound.state()["master_muted"])
	var n := Sound.played.size()
	Sound.set_sound(false)
	Sound.fight("shot")
	check("off is off", Sound.played.size() == n and Sound.state()["players"] == 0)
	Sound.hush(true)
	Sound.hush(false)
	check("and coming back to the page does not turn it on", Sound.state()["master_muted"])
	Sound.set_sound(true)
	check("on again, the fight has its voices back", Sound._fight_voices.size() == Sound.FIGHT_VOICES)

	# Every sound the scripts ask for exists, and every sound there is is asked for.
	var asked := {}
	var words := RegEx.create_from_string("\"((?:hit|swing|miss|guard|wall|shot|reload|fall|step|cloth|bandage|sirens)[a-z-]*)\"")
	for path: String in [BATTLE, "res://scripts/night/night_staging.gd"]:
		for m in words.search_all(FileAccess.get_file_as_string(path)):
			asked[m.get_string(1)] = true
	var spare: Array = []
	for name: String in book:
		var stem := name.get_slice("-", 0) + "-"
		# The rules know the shove and the throw; this screen has no button for them yet.
		if name in ["shove", "grab", "smash", "splash", "tumble", "tram-bell", "tram-roll"]:
			continue
		if not asked.has(name) and not (stem in ["hit-", "swing-"] and asked.has(stem)):
			spare.append(name)
	check("nothing is made that no fight ever plays", spare.is_empty(), str(spare))
	check("a swing starts before it arrives", Sound.fight_lead("swing-bat") > 0.02 and Sound.fight_lead("shot") == 0.0)

	Sound.set_sound(was)
	AudioServer.remove_bus_effect(0, AudioServer.get_bus_effect_count(0) - 1)
	print("NIGHT SOUND %s: %d checks, %d failed." % ["OK" if _fail == 0 else "FAIL", _ok + _fail, _fail])
	get_tree().quit(1 if _fail > 0 else 0)


## The loudest moment, left and right, of one sound as the engine mixes it.
func _heard(name: String, across: float) -> Array:
	Sound._takes.clear()
	_tap.clear_buffer()
	Sound.fight(name, across)
	var peak := [0.0, 0.0]
	var until := Time.get_ticks_msec() + 450
	while Time.get_ticks_msec() < until:
		await get_tree().process_frame
		for f in _tap.get_buffer(_tap.get_frames_available()):
			peak[0] = maxf(peak[0], absf(f.x))
			peak[1] = maxf(peak[1], absf(f.y))
	for p in Sound._fight_voices:
		p.stop()
	return peak


func _peak_of(name: String) -> float:
	var bytes := FileAccess.get_file_as_bytes(DIR + name + "-0.wav")
	var peak := 0
	for i in range(44, bytes.size() - 1, 2):
		peak = maxi(peak, absi(bytes.decode_s16(i)))
	return peak / 32767.0
