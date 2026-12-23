# Piritori → Eden — Godot port

Era I vertical slice (Kallio, 2003). Structure follows `../GODOT_HANDOFF.md` §4.

**Engine:** Godot 4.7.2 stable (handoff targets 4.3+)

## Setup — one command

The canonical JSON and registered art live *above* this folder and Godot can
only load from `res://`, so they are copied in:

```sh
node tools/sync-data.mjs               # copy canon -> data/
node tools/sync-data.mjs --check       # gate: fail if data/ has drifted
node tools/build-map-geometry.mjs      # structural SVG -> data/map-geometry.json
node tools/build-map-geometry.mjs --check
node tools/build-night-places.mjs      # web/crew-run/layouts.js -> data/night-places.json, and the kit it stands on
node tools/build-night-places.mjs --check
node tools/build-night-people.mjs      # the ten bodies of web/fight-module -> data/night/people/ and data/night-people.json
node tools/build-night-people.mjs --check
node tools/build-night-sounds.mjs      # web/fight-module/fight-sounds.js -> data/night/sounds/, played out by the web's own synth
node tools/build-night-sounds.mjs --check
node tools/check-locale.mjs            # gate: locale coverage and drift
```

`data/` is git-ignored on purpose. Two committed copies of canon is how a
second lineage starts. The copy is verified two ways: byte comparison for the
JSON, and sha256 against `art/v3/manifest.json` for every registered asset.

Nothing here rewrites canon values. `map/kallio-era1-2003-v1.json` and
`content/era1-slice-v1.json` remain the comparison source (handoff §3), and all
IDs stay the authored strings.

## Run

```sh
godot --path .                                  # play
tools/run-tests.sh                              # every gate below, one command — see why
```

`tools/run-tests.sh` is the one to actually run. It (1) forces an import pass
first — `locale/*.translation` is gitignored and only regenerates when the
EDITOR opens the project, so a checkout that pulled a `locale/ui.csv` change
without ever opening the editor silently runs gates against STALE compiled
translations and reports failures that are not real (found 2026-08-28: two
keys "failed" in every language until one import pass fixed all of it); and
(2) wraps each gate in a timeout, so a scene with a parse error — which means
its own `quit()` never runs — times out with a named failure instead of
hanging until something external kills it (`QUEUE.md`, ~6m40s the first
time). Pass test names to run a subset: `tools/run-tests.sh test_battle`.

The gates it runs, if you want to call one directly instead (skips both of
the above — do the import pass yourself first, or trust it's fresh):

```sh
godot --headless --path . res://tests/test_spine.tscn        # data spine
godot --headless --path . res://tests/test_shell.tscn        # interface
godot --headless --path . res://tests/test_locale.tscn       # en/fi/ja
godot --headless --path . res://tests/test_battle.tscn       # combat model
godot --headless --path . res://tests/test_battle_ui.tscn    # battle screen
godot --headless --path . res://tests/test_playthrough.tscn  # the ten-day chapter
godot --headless --path . res://tests/test_story.tscn        # road, board, story, cut, chapter turn, doors, standing vs the web
godot --headless --path . res://tests/test_night.tscn       # Night Shift's rules, against whole fights from the web
godot --headless --path . res://tests/test_night_actor.tscn # Night Shift's people: every pose, against the web's
godot --headless --path . res://tests/test_night_ui.tscn    # Night Shift played with pad, keys, mouse and finger
godot --headless --path . res://tests/test_night_place.tscn # the four Night Shift places, their cutaway and camera
godot --headless --path . res://tests/test_night_person.tscn # the people on trial, joint by joint, against the web's
godot --headless --path . res://tests/test_night_views.tscn  # their cameras, against the web's
godot --headless --path . res://tests/test_night_people.tscn # and whole fights with them: same result, nothing left behind
godot --headless --path . res://tests/test_night_sound.tscn  # a fight's sounds, measured out of the mixer
node tools/web-reference.mjs --check                        # the web numbers test_story holds to
godot --path . res://tools/capture_battle.tscn   # battle screenshot; PIRITORI_SHOT_BATTLE picks the battle id
godot --path . res://tools/capture_night.tscn  # a Night Shift fight, start to end; PIRITORI_SHOT_SIZE/LANG/KIT/GOAL/DEVICE
godot --path . --fixed-fps 20 res://tools/capture_night_blows.tscn  # one blow or shot, frame by frame, with the people on trial; PIRITORI_SHOT_WHAT
godot --path . res://tools/capture_night_place.tscn  # a Night Shift place; PIRITORI_SHOT_KIT and _ANGLE pick which and from where
godot --path . res://tools/capture.tscn          # write screenshots (needs a GPU)
```

`PIRITORI_SHOT_DIR` sets where `capture.tscn`/`capture_battle.tscn` write
their PNGs. Check counts drift — the tests print their own — so none are
repeated here a second time to disagree with them.

The shell gate drives real `Button` nodes found by their authored label, never
the model directly — AGENTS.md §4, the rule that a gate calling the model proves
the model and says nothing about the interface.

`capture.tscn` exists because the standing lesson in this repo is that a gate
which certifies *works* cannot see *looks*. Three real bugs were found only by
looking at its output: a duplicated lead, a rail collapsed to one character per
line, and a board squeezed until its labels collided.

## What is implemented

| Handoff §9 gate | State |
|---|---|
| 1. opens on the full Kallio map with Piritori highlighted | **done** — all twelve anchors, north up, routes on graph edges |
| 2. buy the first pack, reveal the profitable sale | **done** — €45 buy, €68 Siltasaari sale, both authored |
| 3. same campaign state across all five modes | **done** — City, Location, Market, Mission/Battle and News/Events all read and write one `GameState` |
| 4. complete the seven-day slice | **done**, and since v4.65 ten days — all 20 blocks play (a door taken on each free block), every authored effect lands, the chapter closes on the shipment night and Pasila is only forecast |
| 5. resolve a 2v2 and a 3v3 | **done** — both build from canon and resolve; entered from the mission that signals them |
| 6. save, quit, reload, resume | **done** — autosaves at every decision boundary |
| 7. reflow at phone portrait / landscape / desktop | **done** — gated at 390×844, 844×390, 1920×1080 |
| 8. resolve every referenced ID without fallback | **done** — `ContentRegistry` errors rather than substituting |

## Structure

```text
autoload/
  content_registry.gd   canonical IDs; missing references are errors
  game_state.gd         the one serialisable campaign model + effects grammar
  save_service.gd       autosave at decision boundaries
scenes/
  app_shell.tscn/.gd    status strip + world + rail/sheet, landscape & portrait
  city_map.gd           twelve anchors, north up, routes on graph edges
  location_stage.gd     stage art + LOOK/ACT/LEAVE, copy as live UI
  market_ledger.gd      only earned offers, commitment shown first
scenes/news_event.gd    the TV bulletin: CRT shell, lower third, source tiers
scenes/kallio_street.gd the drawn street at night: the arrival and the road stand on it
scenes/arrival.gd       the New-Game arrival (web v4.59/v4.61): any input skips it
scenes/road_stage.gd    what happened on the road, on its card (web v4.58)
scenes/night_place.gd   the set of a Night Shift fight, in 3D from data/night-places.json;
                        it carries its own light, because the renderer tone-maps each
                        shadowed lamp apart (night_place.gdshaderinc, night_tone.gdshaderinc)
scenes/night_person.gd  one of the people on trial (`?people=new`): a skinned body, posed joint by
                        joint. night_actor.gd is the stand-in, and the default
scripts/night/          the fight's rules (night_rules, night_fight), its door to the campaign
                        (night_outing), and for the people on trial: who plays whom (night_people),
                        their poses, the cameras (night_views) and the staging of a blow (night_staging)
scenes/story_ledger.gd  MISSIONS: briefings and the case board (web v4.62)
scripts/city/           road, market_model + board, toko, story, visits, chapter — the
                        rules the web keeps in web/js/v3/{road,board,toko,story,visits,chapter}.js
autoload/sound.gd       synthesised sound on one master bus, SOUND on/off (web v4.59)
ui/
  palette.gd            ART_BIBLE §4.2 accents, each paired with a glyph
  map_style.gd          the map's authored treatment, from the SVG <style>
  icon.gd               command and stat icons, drawn in code
tests/                  spine + interface gates
tools/                  sync-data.mjs, build-map-geometry.mjs, build-night-places.mjs, capture.tscn,
                        web-reference.mjs (runs the web modules for test_story),
                        capture_city_story.tscn (stills of the v4.58-v4.62 screens)
```

## Rules worth knowing before editing

- **Colour never carries a rule alone** (ART_BIBLE §4.2). Every state that has a
  colour also has a glyph or a word. `PiritoriPalette.state_glyph()` is the
  partner to `anchor_color()`.
- **Copy is live Godot UI, never painted into the stage** (handoff §5). The
  opening text is a `Label` for exactly this reason; a `draw_string` version
  could not reflow and was invisible to assistive tech.
- **44px is the floor, 48 is preferred** (UX_SPEC). The shell gate measures it.
- **The schedule gates content.** `content/era1-slice-v1.json`'s `schedule`
  puts one encounter in each spine block (17 of 20; the other three are doors,
  v4.65). `piritori_first_buy` hosts both
  the day 1 purchase and the day 5 firearm scene, so revealing by *site* leaks
  day 5 content onto day 1. Reveal by schedule; `test_spine.gd` guards it.
- **JSON numbers arrive as floats.** `int()` them before display or the rail
  reads "Day 1.0".
- Era II (Pasila, 2024–2025) is canon but **production-gated**. Do not build it
  until `DESIGN_LOCKS.md` §12.1 is satisfied.

## Languages — en / fi / ja

**Owner extension, 2026-08-20.** UX_SPEC §13 says "Finnish and English are
complete slice languages"; Japanese was added on direct owner instruction. That
is recorded here and in `autoload/loc.gd` rather than left as a silent
contradiction (AGENTS.md §1), and UX_SPEC should list three languages when it is
next revised.

Strings live in `locale/ui.csv` (Godot's CSV translation format, one column per
language). English is the per-key fallback, which is the house rule — but that
fallback is *silent*, which is precisely how this repo once shipped English-only
entries in two packs with every gate green. So `tools/check-locale.mjs` fails on
a missing cell, on a fi/ja cell identical to its English one, on mismatched
format specifiers, on a `tr()` key with no row, and on a row nothing uses.

Language changes at a decision boundary and does not restart the run (§13); the
shell rebuilds presentation only and `test_shell.gd` asserts cash, block and
flags survive the switch.

**What is NOT translated, deliberately.** The authored slice — encounter prose,
choice labels, forecasts, crew names — is owner-written narrative in
`content/era1-slice-v1.json` and exists in English. Machine-translating it and
presenting the result as canon would be fabrication, so the UI states
`Loc.CONTENT_LANGUAGE` plainly instead ("Story text is authored in English
only."). When the owner supplies translated content packages, point
`CONTENT_LANGUAGE` at them.

**Both packs need a native read.** They were written to fit the game's register
by someone who is not a native speaker of either language — the same caveat
`toko/` records about its own fi/ja packs. Treat them as drafts.

Japanese needs glyphs the bundled Godot font does not carry, so `ui/fonts.gd`
asks the system for a face and lets Godot fall back per glyph, rather than
committing a multi-megabyte Noto binary. `test_locale.gd` measures a CJK string
and fails if it comes back tofu-width.

## The city map

Built to MAP.md §6's twelve-layer contract, back to front: paper backing, water,
district relief, rail and road cuts, block collage, transit corridors, ordinary
people flow, crew and goods flow, anchors, selection, labels, chrome.

Geometry is the canonical structural drawing `map/kallio-era1-2003-v1.svg`,
flattened to board-space polylines by `tools/build-map-geometry.mjs`. Treatment
is that file's own `<style>` block, transcribed into `ui/map_style.gd` — road
casing widths, the tan fibre coast stroke, rail tie dashes, tram green and metro
orange all come from there rather than from taste.

Two things are elaborated rather than copied, and MAP.md §2 is what permits it:
the nineteen authored block masses are subdivided into a denser cut-card collage,
and the land is given a lighter street bed so the gaps between blocks read as
streets. §2 allows "no more than 12% local displacement" to "labels, minor blocks
and decorative streets" while "public anchors, coastline, rail edge and major
corridor order may not be mirrored or rearranged" — so anchors, coast, rail and
corridors are untouched and the subdivision is seeded to be identical every run.

Routes are drawn from the graph, never straight: `_corridor()` walks the 22 public
edges breadth-first, so a line never crosses water or a block.

## Formation battle

GAME_DESIGN_DOCUMENT §13. The combat core is salvaged from the standalone
starter kit — it was genuinely good: seeded RNG, telegraphed intent, forecast
before commitment, morale, cover, and pure logic with no scene references
(`FightManager extends RefCounted`).

What was replaced is everything that duplicated canon. The kit shipped its own
hardcoded weapon catalogue and a `from_enemy_data(EnemyData)` constructor for
hand-authored enemies; both are gone. `EquipmentRules` reads the slice's
`equipment` array — reach patterns and all — and `BattleBuilder` turns a
canonical battle record into the manager's `battle_def`. Two authoring paths for
one thing is two sources of truth.

Canon does not specify combat NUMBERS (§13.8 calls the values a "PROPOSED
minimal set"), so harm/nerve tuning and opponent role profiles are the port's,
kept in one visible table each rather than scattered.

**These battles have no elimination path, deliberately.** In the 2v2, Pauli
stands behind park-bench cover in the middle row and no non-piercing weapon can
reach him. The authored objective agrees — "defeating every opponent is
unnecessary" — and §13.10 says killing everyone "should rarely be the optimal
requirement". Withdrawal and negotiation are the real exits, and `test_battle.gd`
asserts that attrition alone does NOT end the fight.

The screen follows §13.3's LOCKED composition: isometric encounter above a
substantial console, narrow top strip for round state and intent, console
grouped crew-left / actions-centre / automation-and-withdrawal-right. Only
occupied, selected, targeted and reachable cells are drawn — the grid is a rule
beneath the scene, not a checkerboard.

## The ten-day chapter (was the seven-day slice)

`test_playthrough.gd` walks every block of the schedule through the real model
(twenty since v4.65), taking the first door on each free block and the first
affordable choice at each, and asserts the chapter closes — the shipment run or
missed on day 10's night — with the Pasila ending only forecast. The four
endings are the era's result now (H8), and the gate checks that each is where
some road points. It is the eeri lesson applied: the prover proves geometry, the
playthrough proves the thing is finishable.

The slice speaks 35 effect verbs. Implementing only the obvious ones left twenty
unhandled, and an unknown verb merely warns — invisible at runtime. The gate now
fails if the slice uses a verb the model does not implement.

Death has exactly one authored path, and it is worth knowing before touching
combat: `battle-courtyard-3v3` says "Only an unresolved, clearly flagged critical
wound at the final settlement can become death", with stated mitigations and
"no hidden death roll". So `crew-outcome:critical-wound-possible` arms it,
`resolve-critical-wound` clears it, and `_apply_final_settlement()` is the only
place a death is ever recorded. `pasila-haunted` is the ending that needs one.

## News and events

Era I is television-led, so a bulletin ARRIVES on its scheduled day rather than
being browsed to: `_play_scheduled_news_if_due()` fires when the city opens and
the schedule's `news_before` names one. It can be re-watched from the NEWS
command afterwards.

ART_BIBLE §13.1 gives the channel its material — CRT shell, studio frame, lower
third, dated source tag, scanline roll — and forbids "a modern app grid or
smartphone shell". §13.3 requires that documented fact, inference, accusation
and fiction "each receive a distinct written status, not only a colour", so the
tier names are spelled out and the colour is only a second channel.

The presenter IS the §13.2 3D exception, and he is built: `presenter_3d.gd`
renders the rigged Arvo model in a SubViewport inside the tube, with a shader
doing the posterisation, scanlines, analogue softness and restrained bloom that
§13.2 requires. Idle motion is breathing and a periodic glance at the script;
a blink needs blendshapes the mesh does not carry. Everything around him — CRT
shell, lower third, the room — stays cut-cardstock.

The model lives in `art-src/work/arvo/` and is git-ignored, like every other
generated intermediate. Approving it means registering it in
`art/v3/manifest.json`, after which sync-data.mjs carries it like any other
asset. Until then `install`-style staging into `data/art/presenter/` is what
makes it appear.

Two traps in that scene: a child Control draws OVER its parent's `_draw()`, so
the lower third has to be its own node stacked after the presenter or the 3D
render buries it. And `_build()` originally freed every child, including the
mounted presenter — a `queue_free`'d node is not null, it is a dangling
reference that errors the moment `_process` touches it.

`accusation` is null in the one authored bulletin — the slice makes no contested
claim there — and empty tiers are omitted rather than shown blank.

## The browser build

```sh
./tools/export-web.sh            # build into ../../piritori-godot/
./tools/export-web.sh --serve    # and serve it on :8765
```

Needs the Godot WEB export templates for the matching version; the script says
how to fetch them. They are ~40MB of a 1.2GB all-platform archive.

**Threads are off, and that is not a preference.** Godot's web export wants
SharedArrayBuffer, which requires the COOP and COEP response headers. GitHub
Pages serves static files and cannot set headers, so a threaded build loads to a
black screen there with nothing but a console error. `export_presets.cfg` sets
`variant/thread_support=false`, and the script greps the built wasm for
`pthread` rather than trusting the setting — the flag can be right and the
template still wrong.

Size, measured rather than guessed: 63MB on disk, **~33MB over the wire** once
gzip is applied. The wasm compresses well (37.7 -> 9.6MB); the pack barely moves
because it is already-compressed art.

The single biggest lever was one import setting. Arvo's model arrived with a
2048-square texture — 6.3MB — for a man rendered inside a television at roughly
584x326 and posterised to ten colours. Capping it at 512 in the texture's
`.import` took 6MB off the download and changed nothing visible. The registered
`.glb` is untouched and keeps its manifest sha256.

The build output is git-ignored. It is a derived artefact and belongs on the
deployed site, not in the source tree.

## Placeholders, labelled as such

The map relief and the Piritori stage are code-drawn placeholders and say so on
screen (handoff §6). Registered art from `art/v3/manifest.json` is used where it
exists — Karhupuisto, the Toko interior and the courtyard — and no art is ever
silently substituted for a missing asset.
