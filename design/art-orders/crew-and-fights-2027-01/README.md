# Crew faces and the fights: an order for GPT

Status: **order, 1 January 2027. Nothing here is approved art.**

The owner, about four crew portraits that had been drawn by code:

> *"What the hell are these.. they look very off"*

A second set, made by a picture maker, was turned down too:

> *"Those aren't good either"*
> *"They are too different of a style"*

So **the style comes before everything else in this order.**

> *"Or make an art request PR to chatgpt. Might as well put more things there as well if you need some"*

Eight parts, most important first. Each part can be delivered by itself. Parts 6 to 8
and the raver in part 1 were added later the same day, when the owner asked for
the order to be expanded.

| Part | What | Pictures |
|---|---|---|
| 1 | Six people who have no proper drawing | 6, then 18 more once approved |
| 2 | The crew, hurt | 8 |
| 3 | Signs for the fight | 16 on one sheet |
| 4 | Two new women for the fights, front and back | 4 |
| 5 | People on the tram | 6 |
| 6 | The police, who are talked about and never seen | 6 |
| 7 | What people carry | 14 on two sheets |
| 8 | Paper, paint and signs for the walls | 18 on two sheets |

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

**Not like the first rejected set:** no face built from ovals and straight strokes, no
line of one even thickness, no mask looking straight ahead, no eyebrows drawn
as bars, no hair drawn as one flat helmet. And not like the second either: no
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

## Part 1: six people, whole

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
| `raver` | `ref-raver.jpg` | One of theirs. About twenty-five, wired, never quite still. Black mohawk in spikes, shaved sides, a studded collar. Black hooded jacket open over a black shirt with a dripping acid-green smiling face, very wide black trousers, heavy shoes. No lettering on the trousers, whatever the reference shows. One shoulder higher than the other, a grin with closed lips |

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
(`ref-battle.jpg`: this is the game now; its simple signs are what this replaces). Each
choice is a round button about 9 mm wide, so **the silhouette has to do the
work**: read it at 30 × 30 pixels.

> Sixteen hand-inked pictograms on one sheet, eight across and two down, evenly spaced with wide gaps, each about 400 × 400 pixels. Every one is a solid cream shape (#FFF6E2) with a rough black ink edge (#14110D) that swells and thins, like a stamp cut by hand, with at most three inner lines. Same size, same line, same hand for all. Transparent background. No letters, no numbers, no frames, no circles round them.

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
15. **Special**: a hand with two fingers crossed
16. **Reload**: three cartridges side by side

File: `signs.png`, with the order kept.

## Part 4: two new women for the fights

Fourteen of the fifteen fighters are men (`ref-fighters.jpg`). These drawings are turned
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

## Part 6: the police

In a fight the police are on their way from the first minute and can arrive, and
until now nobody has ever seen them. They are never fought. They arrive, and everybody
who can walk leaves. So they should look **calm, heavy and tired**, never like
soldiers and never like villains.

The uniform is invented, and plain: dark blue overalls tucked into boots, a dark blue
jacket with one pale reflective band round the chest and each arm, a soft peaked
cap. **No writing, no badge, no emblem, no real country's uniform.** A radio on the
shoulder and a torch on the belt. No gun to be seen, no helmet, no shield.

| File | Who |
|---|---|
| `officer-a-front`, `officer-a-back` | A man of about fifty-five, big, grey moustache, close to his pension |
| `officer-b-front`, `officer-b-back` | A woman of about thirty, strong, fair hair in a short plait, misses nothing |
| `officer-a`, `officer-b` | The same two as part 1 draws people: whole, turned a little to the left, thumbs in the belt (a) and torch held low (b) |

The `-front` and `-back` pictures follow the pose text in part 4 exactly.

## Part 7: what people carry

These are seen in the bag, in the shop and before a fight, each about 12 mm wide
on a phone. `ref-things.jpg` is what the game has now, and it is the weakest drawing
in it: lines of different weights, a pale rim on some, and a blue dot where the hand goes.
Same outline and shadow as the people, so a person could pick each one up.

> Seven objects on one sheet in a row, evenly spaced with wide gaps, each about 500 × 500 pixels, all lying at the same angle with the handle at the lower left. The style is that of `ref-style`: heavy dark ink outline that swells and thins, a few thin lines inside, flat muted colour with a little paper grain, one soft shadow tone. Used things, scratched and taped. Transparent background. No dots, no marks, no writing, no brand, no hands.

| File | In this order |
|---|---|
| `things-1.png` | Baseball bat with taped grip · short baton · length of chain with a cloth grip · iron pipe with a bend · folding knife, open · signal flare · bicycle lock |
| `things-2.png` | Plain old mobile phone with buttons · roll of bandage · brown paper packet tied with string · worn shoulder bag · bundle of worn banknotes with a rubber band, no readable print · pistol, plain and of no real make · sawn-off shotgun, plain and of no real make |

## Part 8: paper, paint and signs for the walls

The walls in the 3D places are clean, and a street in 2003 was not. Everything here is
**flat, seen straight on, with no wall behind it and no shadow on the ground**,
because it is laid on the 3D walls. Muted, rained on, torn at the corners.

`walls-1.png`: twelve pieces, four across and three down, transparent background.
Pictures only, **no letters at all**: a concert poster with a screaming accordion
player · a circus poster with a tired bear · a lost cat with torn-off strips below ·
a boxing night with two gloves · a flea market with a lamp and a chair · half a
poster, torn to the white paper · three layers of old paper peeling off · a sticker of a
fish with a crown · a sticker of an angry pigeon · a sprayed outline of a tram · a
sprayed crown, dripping · a stencil of a pair of boots.

`walls-2.png`: six shop signs, two across and three down, painted metal or old
neon tubes, switched off. Each with exactly one word, spelled exactly like this:
**KAHVI** · **GRILLI** · **KORJAAMO** · **PARTURI** · **KIRPPIS** · **SAUNA**. No other
letters. If a word comes out wrong, deliver the sign empty.

---

Nothing in this order goes to the game by itself, and no game file changes here.
