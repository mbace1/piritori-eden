# The fight's controls stand in the street

1 January 2027. The owner, choosing between three mock-ups:

> *"B on the street, and it translates better to controller and landscape. Only
> certain things need to be shown like how to change character, special attacks,
> etc. Do some research here to get it right"*

There is no panel. What you can do stands round the person whose go it is.

## What is on the screen, and when

| Always | Only when it is true |
|---|---|
| The goal, the police, the round (top left) | The blow that is coming: a red arrow with its odds |
| Your people: face, name, health; tap one to change (bottom left) | Special, when this one can shove, hold, throw, bandage, reload or leave |
| End round and Auto (bottom right) | Hit, when somebody can be reached |
| Round the active person: Hit, Guard, Step | The answers to a choice, beside the person it is about |

Nothing says the same thing twice. Costs, squares, names of rules and the rivals'
plans in words are gone from the screen; the full sentence is still read out by a
screen reader.

## One layout for three hands

The four signs lie the way the four buttons lie on a controller, so the place of a
sign IS its button: left Hit (square), top Guard (triangle), right Special
(circle), under Step (cross). L1 and R1 change person, the touchpad ends the round,
the left stick points. The button marks are drawn only while a controller is in use.

On a touch screen the same signs are at least 44 pixels wide. Upright, a card goes
beside the person it is about; the one about a square goes low in the middle, off the
squares. A sign may step aside for a person but keeps its side of the ring.

## What the research said

- Put a command on a face button, and show which:
  [Persona's menus](https://www.siliconera.com/what-makes-the-ui-and-menus-in-persona-games-so-good/).
  Its style is also [hard to read at first](https://inverse.com/gaming/persona-5-tactica-user-interface), so ours has words under every sign.
- Keep [the standard meaning of the buttons](https://developer.android.com/games/sdk/game-controller/recommended-practices): cross says yes, circle goes back.
- Clarity wins [every time](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) (Into the Breach).
- A full ring is [covered by the hand](https://300mind.studio/blog/radial-menus-in-game-design/) on a phone, so there are four signs and no more; the rest is behind Special.
- [Say the buttons on the screen](https://news.ubisoft.com/en-us/article/3geL8IbYETmgHk6W017HpS/mario-rabbids-sparks-of-hope-accessibility-spotlight) (Mario + Rabbids).
- Players notice [awkward controller buttons](https://steamcommunity.com/app/1590760/discussions/0/632292986466603528) (Metal Slug Tactics).

## Where it is

`web/fight-module/street.js` decides what is shown and finds it room
(`web/test/street.mjs`); `web/night3d/street.css` draws it. It decides no rules:
the buttons are the page's own. The plain figures page (`?people=old`) keeps the
old panel.

## Lying down (v4.156)

The owner, 1 January 2027: *"Faces in landscape could be up and down left side, so we can zoom in a bit closer to the battle."* Width is to spare there and height is not, so the faces stand in a column and the lens treats that column as an edge.
