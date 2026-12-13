# Ashford in 3D (today's designs)

The owner's 3D walk-around (`ashford-3d/`, 2026-12-13) made again from what the game draws today, at the owner's ask the same day: "Ok can you then do the same concept using latest designs?"

Open `index.html` in a browser with WebGL. Nothing to install, no server. `node build.cjs` makes one offline file, `dist/index.html`, for a phone.

## What it is

Nothing here is drawn by hand. Everything comes from the running game (seed 1), baked by `bake.cjs` into `assets.js`.

- **Buildings.** Ashford's 22 lots, each the game's own model (`lotModel`, at the finer detail 2): the citadel with its towers and hall, the townhouses, the cottage, the smithy, the market stalls, the crates and barrels, the well, the farm and the barn. Each is placed as the map places it (`lotDrawBox`, `modelOffset`), its faces in one texture atlas, its windows lit at night.
- **Ground.** The map's own painting of the land round the town (`WorldArt.chunk`, its 2x fine canvas): the stone roads, the river and the ford, the yards and the fields.
- **Standing things.** The 1,122 things that stand on that ground (trees, bushes, stones, flowers, reeds, logs: each chunk's `props`), each its own picture on its foot, turned to the camera.
- **People.** Drawn as the game draws them on the map (`peopleSprite`, standing and four steps of the walk):
  - you, in your charcoal coat and crimson cape;
  - Brann and Elske walking behind you, and Tavi at the market;
  - the town's men in the Vale's colour (`spriteLook`'s tint): gate guards, a watchman, an archer, militia;
  - farmers, a builder, a woodcutter and a fisher.
- **Walking.** Where you can walk is the game's own: its passable land (`terrAt`, `passable`) and its buildings' footings (`modelFooting`), on 4 px cells.
- **Interface.** The owner's own from `ashford-3d/`, kept the same (the owner, 2026-12-13: "Why dont keep ui the same?"): its gold-framed panels, the shield crest, the button bar and the close-up picker. Only the Home button's way back is the ford.

## Playing

- **Walk:** tap or click the ground (or WASD and the arrows).
- **View:** drag to turn and tilt; pinch or scroll to zoom.
- **Keys:**
  - Q and E: turn;
  - C: close-up (`[` and `]` step through the 14 people);
  - N: night;
  - F: the castle;
  - R: back to the ford.

## Scale

One 3D unit is one game px across. The map's y is doubled into depth, because the game draws the ground at half its depth (`engine/model.js` `MODEL_CAMERA`). So the models' own points, the painted ground and the people agree. A tile is 16 x 32 units, and a person stands about 10 units tall.

## Editing

| File | What it holds |
|---|---|
| `game.js` | The scene. Its tables at the top: `VIEW` (camera), `WALK` (speeds), `PLACES` (spots in map px) and `CAST` (who stands where and what they do). |
| `index.html` | The page and its interface (`ashford-3d/index.html`'s). |
| `bake.cjs` | The bake. |
| `assets.js` | What the bake writes. Don't edit it by hand. |

To bake again after the game changes:

```
cd ashford-3d-latest
node bake.cjs [seed] [town]
```

It needs Playwright's Chromium. It serves the repo itself, starts a game, and reads the town from it. `PLACES` are in Ashford's map px for seed 1; another seed or town needs its own.
