# The view from the seat

What Aatami sees while he rides (`art/v3/rides/`), on trial since v4.112. A real
piece of Kallio in 3D, built from the same street map as the game's, seen from
inside a tram; and a tunnel, seen from inside the metro. Nobody is in the
picture: the only 3D Aatami there is, is a stand-in.

    NODE_PATH=$(npm root -g) node web/tools/build-ride-pictures.cjs          all three
    NODE_PATH=$(npm root -g) node web/tools/build-ride-pictures.cjs metro    one

- `ride.html` the seat, the tunnel and the day; `?m=night|day|metro`
- `inside.js` the car and the wet glass, `city.js` the streets and houses
- `city.json`, `ground.webp`, `light.webp` made by `prep.py` from `map/`
- on foot (`walk-night.mp4`) is not made here: it is the fight's own tram street,
  `NODE_PATH=$(npm root -g) node web/tools/build-door-pictures.cjs --walk`
- the houses are the right size on the right streets, and otherwise invented
