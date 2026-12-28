# The people in the meetings: an order for GPT

Status: **order, 28 December 2026. Nothing here is approved art.**

The game's meetings are now played live: people drawn in ink stand in a drawn 3D
place, talk, blink and breathe (`ref-in-the-game.jpg`). They need whole bodies.
We stretched the old drawings into bodies with code, and the hands went wrong.
The owner, 28 December:

> *"The man in the coat had his thumb on the wrong side … the brown coat with the papers in his hand."*
> *"But others too.. send these back to the gpt PR if they are failing this much."*
> *"Make a PR for GPT with references and instructions."*

> *"Have a unified style as much as possible."*

So: **redraw each person whole, as if one hand had drawn them all.** Keep the
person. Do not repair our versions.

## One style

The reference drawings come from different batches, and it shows: Aatami is
drawn like a comic hero with fine shading, Leena and the runner are thin and
flat, Esa, Kello and the buyer are heavy and rough, Sean is a painting. **From
now on `ref-esa`, `ref-kello` and `ref-buyer` are the style.** Every person,
Aatami too, is drawn that way. From the other references take only *who it is*:
face, hair, build, clothes, colours.

The same for everybody:

| | |
|---|---|
| Outer line | Dark blue-black ink, about 6 pixels thick on a 1536-pixel picture, swelling to 8 and thinning to 4. All the way round, no gaps, no pale rim |
| Inner lines | The same ink, 2 to 3 pixels, few and short: folds at elbows and knees, seams, wrinkles |
| Colour | Flat and muted, a little paper grain in it, no gradients |
| Shadow | One tone, soft edge, on the right side and under the chin, sleeves and hems |
| Eyes | White with a small black pupil and a heavy upper lid. No coloured iris, no shine |
| Nose, ears, hands | Drawn with character, a little large, never pretty |
| Head | About one fifth of the height, for everybody |

## What went wrong (`faults.jpg`, do not copy these)

| No. | Who | Fault |
|---|---|---|
| 1 | Esa | The hand is too small and hangs off the cuff like a glove; two fingers have a gap between them |
| 2 | Buyer | **The thumb is on the wrong side**: it lies on top of the papers, and the hand cannot be holding them |
| 3 | Buyer | The knitting on the scarf looks like letters |
| 4 | Kello | Fingers melt together; it cannot be read which way the hand faces |
| 5 | Kello | A bare patch of skin instead of a hand going into a pocket |
| 6 | Watcher | Both arms are bent rubber: no elbows, no wrists, no hands in the pouch |
| 7 | Dog owner | The fist is a mitten with lines on it |
| 8 | Dog owner | The other arm ends at the coat, with no hand |

## How to work

1. **Test first: the buyer, Esa and Aatami, picture A only**, and one extra picture, `test-together.png`: the three side by side on one ground line. If they do not look like one cast, stop there. The owner looks at these before the rest is made.
2. For each picture attach that person's `ref-….jpg`, plus `ref-esa.jpg` and `ref-kello.jpg` (the style to match). Paste **THE LOOK**, then **HANDS**, then that one person's text. One paste, one picture.
3. Zoom in on both hands before you deliver, and go through the check list below. Redo the picture if one line fails.
4. Add the files to this pull request, in `art-src/talk/incoming/`, at full size, with the exact prompt in a `.txt` of the same name. No collage.
5. A delivered picture is a candidate. Only the owner approves it.

## THE LOOK

> Draw one person, whole, from the top of the hair to the soles of the shoes, standing on both feet, turned to the viewer as in the reference. Portrait picture, 1024 × 1536 or larger; the person fills nine tenths of the height, with nothing cut off. Transparent background; if that is not possible, one flat grey, #96A0A5, with no shadow and no floor. Keep the person in the attached reference exactly: the same face, hair, build, clothes and colours. Change the pose, and draw it in the style of `ref-esa` and `ref-kello`, as if the same hand had drawn all of them: a heavy dark ink outline that swells and thins, a few thin lines inside, flat muted colour with a little paper grain, one soft shadow tone, light from the upper left, white eyes with a small black pupil and heavy lids. No fine shading, no gradients, no shine, nothing painterly, nothing like anime. The head is about one fifth of the height. Mouth closed, eyes open, hair off the mouth. Late autumn 2003, a working-class district in a northern European city. No writing anywhere, no logos, no brand marks, no stripes on shoes, sleeves or trouser legs, no weapons, no cigarettes.

## HANDS

> Each visible hand has four fingers and one thumb, is as long as the face from chin to hairline, and joins the sleeve with a wrist. With an arm hanging at the side, the thumb points forward and in towards the thigh, never outwards. A hand in a pocket goes in at the wrist, and the cloth bulges over the knuckles. A hand that holds something is wrapped round it: the thumb is on one side of the thing and the fingers are on the other.

**Check before you deliver**

- [ ] Count: four fingers and one thumb on every visible hand
- [ ] Hanging arm: the thumb is on the side nearest the body
- [ ] Held thing: thumb on one side, fingers on the other, and it could not fall
- [ ] Elbows sit at the waist, and hanging hands end at mid-thigh
- [ ] It is still the same person as in the reference
- [ ] Put beside Esa, it looks drawn by the same hand: same line, same flat colour, same eyes
- [ ] Nothing is cut off, no letters, no stripes, no logo

## The people

"Left" and "right" below are always sides **of the picture**, not of the person.

| File | Reference | Pose |
|---|---|---|
| `buyer` **test** | `ref-buyer.jpg` | He holds a brown folder of papers at his side, on the left of the picture. The arm hangs straight. He holds the folder by its top edge: **four fingers in front of it, pointing down, and the thumb behind it, out of sight.** The other hand is in the coat pocket. Keys on the belt. Plain knitted scarf |
| `esa` **test** | `ref-esa.jpg` | The hand on the left is deep in the coat pocket, holding on to something in there. The other arm hangs loose, thumb towards the coat. A small crooked smile |
| `aatami` **test** | `ref-aatami.jpg` | The main person: young, lean, tired, stubborn. The same messy brown hair to the jaw, green cardigan, striped shirt, canvas bag, dark jeans, **redrawn in the style of the others**. Both hands in the trouser pockets, thumbs in too. Plain shoes, without the stripes in the reference |
| `kello` | `ref-kello.jpg` | He counts trams. On the right he holds a small closed notebook against his chest, fingers in front and thumb behind. The other hand is in the parka pocket. A pencil stub behind the ear |
| `watcher` | `ref-watcher.jpg` | Both hands in the front pouch of the hoodie, elbows clearly bent. Headphones round the neck |
| `dogowner` | `ref-dogowner.jpg` | A coiled yellow dog lead in one closed hand at her waist: the loops pass through the fist, the thumb closes over the fingers. The other arm hangs, with the hand visible |
| `leena` | `ref-leena.jpg` | Both hands in the coat pockets, thumbs hidden. Weight on one leg, waiting |
| `jaska` | `ref-jaska.jpg` | A small piece of cardboard in one hand, held by its edge between thumb and fingers. The other hand is in the trouser pocket. Keep the small coloured patch. The jumper has folds and a shadow: ours is a flat black shape |
| `runner` | `ref-runner.jpg` | Both hands in the jacket pockets, shoulders up against the cold. Plain trousers and plain shoes |
| `muscle` | `ref-muscle.jpg` | Arms crossed on the chest, both hands tucked under the arms and not visible |
| `sean` | `ref-sean.jpg` | The barman from this painting, redrawn in the look above with a head and body as in `ref-esa`: full brown beard, white shirt with rolled sleeves, dark green waistcoat, dark trousers, a bar towel over one shoulder. Arms hang loose, both hands visible |

Three have no drawing at all. How they look is a suggestion, not canon. Make two
different candidates of each, `-1` and `-2`.

| File | Who | Suggestion |
|---|---|---|
| `anne` | Counts money at an exchange counter | Tired and precise, in her fifties. Reading glasses low on the nose, a grey-blue cardigan over a blouse. Hands folded in front, fingers over fingers |
| `clerk` | At a bank in Pasila | About thirty-five, neat, polite, already thinking of the next customer. Dark suit that has been worn too often, plain tie. A thin brochure held in both hands, thumbs in front and fingers behind, nothing printed on it |
| `mei-lan` | Runs the Jade Lantern's lunch queue first, a family's business second | In her forties, calm, sees everything. Dark plain shirt with rolled sleeves, a long apron, hair tied up. A folded cloth in one hand, the other hand on her hip with the thumb behind |

## After a person is approved: three more pictures

These make them talk. Attach the approved picture A and paste:

> The same picture, unchanged in every line, size and position. Change only what is named.

| File | Change |
|---|---|
| `<name>-b.png` | The mouth is half open, as when saying "eh" |
| `<name>-c.png` | The mouth is open, as when saying "ah" |
| `<name>-d.png` | The eyes are closed, the mouth as in A |

Picture A is `<name>-a.png`. We cut the pieces and place the people in the game.

---

Nothing in this order goes to the game by itself, and no game file changes here.
