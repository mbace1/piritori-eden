class_name NightPeople
extends RefCounted
## Who is played by which body in a Night Shift fight.
##
## A port of the casting in `web/fight-module/people.js`. The lists it chooses
## from are the web's own, brought over by `tools/build-night-people.mjs` in
## `data/night-people.json`; the choosing is ported by hand. The web's switch
## (`?people=new`, kept in the browser) is not here: whether to use these bodies
## at all is for the scene to say.

const DATA := "res://data/night-people.json"

static var _data := {}


## Every body there is.
static func names() -> Array:
	return _open().people.keys()


## How tall a body stands, in metres.
static func height_of(body: String) -> float:
	return float(_open().people[body].height) if _open().people.has(body) else 1.8


## A body for everybody in the fight: unit id -> body name.
##
## Nobody shares a body while there is one left, and a crew member keeps theirs
## whoever they are sent out with, because the whole crew is cast and not only
## the three who went. So give it the whole crew, in the crew's own order.
##
## `crew` rows need `id`, `aptitudes` (or `role`); `rivals` rows need `id`,
## `role` and `tough`. `lead` is the id of the person the story is about.
static func cast_fight(crew: Array, rivals: Array, lead: Variant = null) -> Dictionary:
	var lists: Dictionary = _open().casting
	var cast := {}
	var taken := {}
	var give := func(id: Variant, wants: Array) -> void:
		var body: String = wants[0]
		for want: String in wants:
			if not taken.has(want):
				body = want
				break
		cast[id] = body
		taken[body] = true

	# The first aptitude decides (COMBAT.md §9.12). Names, stats and gear never do.
	var later := []
	for person: Dictionary in _first(crew, func(p: Dictionary) -> bool: return lead != null and p.id == lead):
		var want: Variant = lists.lead if lead != null and person.id == lead else _wanted(person, lists.look)
		if want != null and not taken.has(want):
			give.call(person.id, [want])
		else:
			later.append(person)
	for person: Dictionary in later:
		give.call(person.id, _turned(lists.crew, _hash(str(person.id))))

	# The heavies choose first, so a boss is never left with the last thin coat.
	# Esa's body, `enforcer`, comes last: he sells to Aatami and is nobody's stranger.
	for rival: Dictionary in _first(rivals, _heavy):
		var order := _hash(str(rival.id))
		if _heavy(rival):
			give.call(rival.id, _turned(lists.heavy.slice(0, 2), order) + lists.heavy.slice(2) + lists.light + lists.crew + ["enforcer"])
		else:
			give.call(rival.id, _turned(lists.light.slice(0, 3), order) + lists.light.slice(3) + lists.heavy + lists.crew + ["enforcer"])
	return cast


static func _wanted(person: Dictionary, look: Dictionary) -> Variant:
	var aptitudes: Variant = person.get("aptitudes")
	var first: Variant = aptitudes[0] if aptitudes is Array and not aptitudes.is_empty() else null
	return look.get(first, look.get(person.get("role")))


static func _heavy(rival: Dictionary) -> bool:
	return bool(rival.get("tough", false)) or str(rival.get("role")) in ["muscle", "enforcer"]


## Whoever `test` picks goes to the front; nobody else changes places.
static func _first(people: Array, test: Callable) -> Array:
	return people.filter(test) + people.filter(func(p: Dictionary) -> bool: return not test.call(p))


static func _turned(list: Array, by: int) -> Array:
	return range(list.size()).map(func(i: int) -> String: return list[(i + by) % list.size()])


## FNV-1a, the web's own.
static func _hash(text: String) -> int:
	var h := 2166136261
	for i in text.length():
		h = ((h ^ text.unicode_at(i)) * 16777619) & 0xFFFFFFFF
	return h


static func _open() -> Dictionary:
	if _data.is_empty():
		_data = JSON.parse_string(FileAccess.get_file_as_string(DATA))
	return _data
