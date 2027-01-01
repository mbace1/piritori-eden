# Crew faces and the fights: an order for GPT

Status: **order, 1 January 2027. Nothing here is approved art.**

The owner, about four crew portraits that had been drawn by code (`faults.jpg`):

> *"What the hell are these.. they look very off"*
A second set, made by a picture maker, was turned down too:

> *"Those aren't good either"*
> *"They are too different of a style"*

So **the style comes before everything else in this order.**

> *"Or make an art request PR to chatgpt. Might as well put more things there as well if you need some"*

Five parts, most important first. Each part can be delivered by itself.

| Part | What | Pictures |
|---|---|---|
| 1 | Five people who have no proper drawing | 5, then 15 more once approved |
| 2 | The crew, hurt | 8 |
| 3 | Signs for the fight | 14 on one sheet |
| 4 | Two new women for the fights, front and back | 4 |
| 5 | People on the tram | 6 |

## The style

`ref-style.jpg` is the cast as it stands in the game, and it is the style for
all of this. Every person must look drawn by the same hand.

| | |
|---|---|
| Outer line | Dark blue-black ink, about 6 pixels thick on a 1536-pixel picture, swelling to 8 and thinning to 4. All the way round, no gaps, no pale rim |
| Inner lines | The same ink, 2 to 3 pixels, few and short |
| Colour | Flat and muted, a little paper grain, no gradients |
| Shadow | One tone, soft edge, on the right side and under the chin |
| Eyes | White with a small black pupil and a heavy upper lid. No coloured iris, no shine |
| Nose, ears, hands | Drawn with character, a little large, never pretty |

**Not like `faults.jpg`:** no face built from ovals and straight strokes, no
line of one even thickness, no mask looking straight ahead, no eyebrows drawn
as bars, no hair drawn as one flat helmet. And not the second row either: no
handsome comic-book realism, no fine hatching in hair and beard, no small
realistic eyes with irises, no shine, no smooth modelled cheeks. Put your picture
next to Esa, Kello and the buyer: if it could come from another book, do it again.

## How to work

1. **Test first: `driver-a` and `fixer-a`, and the two side by side with Esa** (`test-together.png`). The owner looks at these before the rest is made.
2. Attach the person's `ref-….jpg` and `ref-style.jpg`. Paste **THE LOOK**, then that one person's text. One paste, one picture.
3. Transparent background. If that is not possible, one flat grey, #96A0A5, with no shadow and no floor.
4. Add the files to this pull request, in `art-src/crew/incoming/`, at full size, with the exact prompt in a `.txt` of the same name. Only parts 3 and `test-together` are several things in one picture.
5. A delivered picture is a candidate. Only the owner approves it.

## THE LOOK

> Draw one person in the style of `ref-style`, as if the same hand had drawn all of them: a heavy dark ink outline that swells and thins, a few thin lines inside, flat muted colour with a little paper grain, one soft shadow tone, light from the upper left, white eyes with a small black pupil and heavy lids. A real adult with a particular face, tired, a little funny, never pretty and never a caricature. No fine shading, no gradients, no shine, nothing painterly, nothing like anime. Late autumn 2003, a working-class district in a northern European city. No writing anywhere, no logos, no brand marks, no stripes on shoes, sleeves or trouser legs, no weapons, no cigarettes.

## Part 1: five people, whole

Whole figure, hair to shoe soles, both feet on the ground, head turned a little
towards the left of the picture, nothing cut off. 1024 × 1536 or larger; the
person fills nine tenths of the height and the head is about one fifth of it.
Mouth closed, eyes open. Every visible hand has four fingers and one thumb; on a
hanging arm the thumb is on the side nearest the body.

The references are pictures of the 3D fighter, whole and close up. Take from them
**who it is**: face, hair, build, clothes, colours. Take nothing of how they are
drawn, and ignore the stiff pose.

| File | Reference | Who |
|---|---|---|
| `driver` **test** | `ref-driver.jpg` | Drives the van. Black, in his thirties, calm, sees trouble early. Short hair, a day's stubble. Navy work jacket with a plain yellow band on each arm, grey work trousers, keys on the belt, work boots. Both arms hang loose |
| `fixer` **test** | `ref-fixer.jpg` | Knows somebody everywhere. A woman in her late forties, sharp and dry. Black hair to the chin with one grey streak, tinted glasses pushed up into it. Long olive-grey coat over a plum turtleneck, dark trousers, boots. One hand in the coat pocket, a small crooked smile |
| `hired` | `ref-hired.jpg` | Takes any job going. In his thirties, thin, badly slept. Brown hair in his eyes, a short beard. Pale hooded sweater, dark padded waistcoat, worn red trousers torn at one knee, plain pale shoes. Both hands in the hoodie's pouch, elbows bent |
| `hired-b` | `ref-hired-b.jpg` | Takes any job going, and laughs about it. Late twenties. Long brown dreadlocks, a knitted band in green, yellow and red, a plaster over the nose, a goatee. Dark teal work jacket with rolled sleeves over a white shirt, sand-coloured loose trousers, brown boots. Arms crossed |
| `leather` | `ref-leather.jpg` | One of theirs, not ours. About fifty, big and heavy, short greying hair, a broken nose, a moustache a few days old. Black leather jacket mended at one elbow, mustard jumper, black jeans, boots. Fists closed at his sides, no weapon |

Files are `<name>-a.png`. **Once a person is approved**, three more that let
them talk: *"the same picture, unchanged in every line, size and position; change
only what is named"*:

| File | Change |
|---|---|
| `<name>-b.png` | The mouth is half open, as when saying "eh" |
| `<name>-c.png` | The mouth is open, as when saying "ah" |
| `<name>-d.png` | The eyes are closed, the mouth as in `-a` |

## Part 2: the crew, hurt

Head and shoulders, square, 1024 × 1024. These sit in the corner of the fight,
about a centimetre wide on a phone, so one thing must be readable at a glance:
**this one is in a bad way.** Same person, same clothes, same angle as the
normal picture. Head low, one eye half shut, teeth together or mouth pulled
down, hair out of place, one plain bruise or a small cut on the cheek or brow.
No gore, no blood running.

`aatami-hurt`, `runner-hurt`, `muscle-hurt`, `watcher-hurt` (the faces are in
`ref-style.jpg` and in the pictures already delivered in `art-src/talk/incoming/`
in pull request 140), then `driver-hurt`, `fixer-hurt`, `hired-hurt`, `hired-b-hurt`
once their part 1 is approved.

## Part 3: signs for the fight

The choices in a fight stand round the person in the street
(`ref-battle.jpg`, a sketch; its simple signs are what this replaces). Each
choice is a round button about 9 mm wide, so **the silhouette has to do the
work**: read it at 30 × 30 pixels.

> Fourteen hand-inked pictograms on one sheet, seven across and two down, evenly spaced with wide gaps, each about 400 × 400 pixels. Every one is a solid cream shape (#FFF6E2) with a rough black ink edge (#14110D) that swells and thins, like a stamp cut by hand, with at most three inner lines. Same size, same line, same hand for all. Transparent background. No letters, no numbers, no frames, no circles round them.

In this order:

1. **Hit**: a fist coming forward
2. **Swing**: a fist round the grip of a short pipe
3. **Step**: a shoe in mid-step
4. **Guard**: two raised forearms, crossed
5. **Shove**: two open palms pushing
6. **Hold**: a hand gripping a sleeve at the wrist
7. **Throw**: a crate in the air with two short speed lines
8. **Tell him to go**: a hand pointing away
9. **Way out**: an open gate with an arrow through it
10. **Bandage**: a roll of bandage with its end loose
11. **Help up**: one hand pulling another
12. **Run**: two legs running
13. **Pick it up**: a hand over a paper bag
14. **End turn**: an hourglass lying on its side

File: `signs.png`, with the order kept.

## Part 4: two new women for the fights

Eleven of the twelve fighters are men (`ref-fighters.jpg`). These drawings are turned
into 3D bodies, so the pose matters more than anything.

> The whole person from the front, standing straight, arms straight out to the sides at shoulder height, palms down, fingers together, legs a little apart, feet pointing at the viewer, face straight ahead, mouth closed. Nothing held, no bag, hair close to the head and neck. Landscape picture, 1536 × 1024 or larger, nothing cut off.

And the same person from the back: same size, same pose, same line for shoulders, waist and feet.

| File | Who |
|---|---|
| `docker-front`, `docker-back` | About forty, broad and strong, works at the harbour. Short fair hair, weathered face. Orange-brown work jacket closed to the neck, dark blue work trousers, heavy boots |
| `courier-front`, `courier-back` | Mid twenties, Somali-Finnish, quick and wary. Dark brown skin, a plain charcoal headscarf tucked into the collar. Mustard windbreaker, dark trousers, plain running shoes |

They are ordinary people who can look after themselves, not villains and not pin-ups.

## Part 5: people on the tram

Seen from across the aisle, sitting on a wooden tram bench, from the knees up,
facing the viewer. 1024 × 1024, transparent background, no seat drawn. All six
are tired and mind their own business. Mouth closed.

`tram-1` an old man with a flat cap and a shopping net of oranges. `tram-2` a
nurse going home, coat over the uniform, eyes closed. `tram-3` a teenager in a
big hood with wired headphones. `tram-4` a woman with a small boy asleep
against her. `tram-5` a builder with dusty trousers and a lunch box. `tram-6` a
woman in a good coat, holding a letter with no writing to be seen.

---

Nothing in this order goes to the game by itself, and no game file changes here.
