# 2D pictures captured from the 3D models: design

Status: **portraits built and on as shipped** (2026-12-25, §7 "Portraits"). **Waves 1, 2 and 5 built, off as shipped** (people and beasts 2026-12-23; buildings and trees 2026-12-24, §7). The capture core and the figures (marchers, mounts, men and beasts in a fight) work and are tested; the switch `SPRITE_BAKE.on` is `false`. **People redone 2026-12-24** (the owner: "Fix people"; §5 "People made stouter"). Add `?bake=1` to the page's address to see it for one visit. "Whether it is on" below says why and what would turn it on.

The owner, 2026-12-23: "For 2d, why dont we just capture 3d models and turn into 2d?" and "we can just use everything in 3d and captured in 2d".

**Readers:** the owner, and the agents who build the later waves.

**Words used here:**
- A **figure px** is one px of a sprite: half a game px on the map, one game px on a field of its own.
- A **capture** (or picture) is a small canvas of one figure in one stance, one frame and one facing, taken of its 3D model.
- A **look** is what a figure wears and carries (`lookOf`, `beastLook`): one model body each.
- A **stand-in** is a picture of the same figure that is drawn while the exact one is not made yet.

## 1. The aim

One source of art. Today a soldier is drawn twice: a 16 px sprite for the 2D view (`gfx/figures.js`, `sprites.js`) and a model for the 3D view (`gfx/rig3d.js`, `unit3d.js`, `beast3d.js`). With captures the 2D view draws pictures taken of the models while the game runs, so a new look, weapon or animation is made once.

## 2. How a capture is made

All of it is `prototype/js/gfx/spritebake.js`.

1. **A painter asks.** `drawMarcherAt`, `drawMountAt` (`gfx/marchdraw.js`) and `drawUnitAt` (`gfx/render.js`) ask `SpriteBake.marcher`, `mount`, `fighter` or `downed` for the figure's picture.
2. **The 3D view's own code says how he stands.** `BakeUnits` is a `Units3D` that notes what it is asked to put instead of showing it. So `march`, `fight`, `down` and the beasts' code choose the stance, the frame and the facing exactly as in the 3D view. A rider and his mount are one figure of two or three bodies.
3. **Snapped to a few pictures.** The facing snaps to 8; one facing west is its eastern twin flipped (5 pictures for 8 facings). Each clip's time snaps to the table's frames (a walk 8, in a fight 4).
4. **Made, or waiting.** If the picture is in the cache it is drawn. If not, a job waits and the painter draws a stand-in, or the sprite when the figure has no picture at all. Asking never makes anything.
5. **Taken in the bake's own time.** Each frame `SpriteBake.idle()` (`main.js` `paintIdle`) has a few ms. It builds the bodies and stances asked for, then stands up to 16 waiting figures on a sheet of 4 by 4 cells and draws the sheet once with a small hidden renderer of its own (`BakeView`: a camera looking north and down by `pitch`, heights kept a px a px).
6. **Read back without waiting.** The sheet's px are asked into a buffer and a fence; a later frame reads them when the graphics chip says they are there. A frame never waits on the chip.
7. **Cut and kept.** Each cell is cut to its figure, rimmed with one px of ink and kept as a canvas with its foot point (`BakeCache`). The cache is bounded (`cap` pictures, `mb` MB); the longest undrawn go first.

A figure too big for its cell (a dragon) is taken again alone over four cells.

**Drawing.** `BakedFigure.draw()` draws the picture in a frame whose origin is the figure's foot and whose unit is a figure px, so it stands where the sprite stood. Picking boxes, health bars and banners still measure by the standing sprite, which is unchanged. The torch's flame, a shouldered flag and the wading cut use the anchors found on the model (`hand`, `free`, `back`).

**Small on the screen.** Under `small` (.95; 1.4 until 2026-12-24) of the screen's px a figure px, the sprite is drawn instead: see §5.

**Fallbacks.** The sprite is drawn when the switch is off, in a test run (unless a suite sets `SPRITE_BAKE.test`), with no WebGL 2 or no 3D library, for a look with no model, for your hero in flight, and in the 3D view (which draws the models themselves).

## 3. What wave 1 covers

| Figure | Painter | Stances |
|---|---|---|
| Marching men, your hero on foot and mounted, riders, beasts of a party | `drawMarcherAt` | stand, walk, march, run, climb, cliff, torch at night, wading |
| Mounts led or tied | `drawMountAt` | stand, walk, graze |
| Men and beasts in a fight, on the map and on a field of its own | `drawUnitAt` | guard, walk, run, every blow, aim, loose, load, block, hit, reel |
| Knocked down | `drawDownBaked` | fall, lie, rise |

Not covered, so still sprites: any figure another painter draws (corpses, the pictures in windows and encounters), and your hero in the air.

## 4. The core, for later waves

`BakeView.shot(jobs)` knows nothing of soldiers. A job is `{stand(view, x, y), done(pic), wide}`: `stand` puts the job's model in the view's scene with its foot at `(x, y)` and returns whether it could; `done` is handed the cut picture (`pic.ax`, `pic.ay`: its foot in it; `pic.res`: its px a figure px; `pic.edge`: it ran out of its cell). `BakeCache` keeps any picture by a key. A later wave adds its own kind of job and its own "who asks" function beside `marcher` and `fighter`; the budget, the readback, the cut, the rim and the cache are shared.

What stands still (a building, a tree) has a job of its own, `StillJob` (§7): any size, packed in rows on the same sheet through `BakeView.expose`, in its own light.

## 5. What was found

Measured in headless Chromium with software graphics on 4 cores, where the whole game runs at 7 to 17 frames a second. **Nothing was measured on a phone or on any real graphics chip.**

**Looks.**
- At 2 screen px a figure px (the map's own zoom, a fight on the map) the captures read well: eight facings, the model's own weapons, shields and mounts, the same figure as the 3D view.
- As first built they were slimmer and paler than the sprites, with no faces: see "People made stouter".
- A rider heading north or south is seen end on, as in the 3D view. The sprites only ever face east or west.
- A pole-arm man carries his army's flag on his back, as the 3D view has it, not on his spear.
- **As first built, at 1 screen px a figure px the captures were clearly worse than the sprites** (no longer): a 16 px model picture is a blur of a few px beside a sprite drawn for that size. A field battle seen whole and the map zoomed far out are at that size. So under `small` the sprite is drawn, and the two styles change places as you zoom.

**People made stouter** (2026-12-24, the owner: "Fix people"). All in the table `SPRITE_BAKE`; the 3D view keeps its own bodies.
- `bold`: a person's legs, trunk, head and arms are built wider and deeper for a capture only (`rig3d.js` `rigBold`), what he holds thicker, a pole at least a px of the sheet (a spear's shaft broke into pieces), and he has two eyes. A troll is left as he is.
- `pitch` .5 to .3 rad: the camera saw the crown of a head and hid the face under the hair.
- `turn` .35 to .6 rad: side on, a man was a sliver; now he is seen three quarters, as the sprites are.
- `rich` 1.2: stronger colours. `crease`: where one part lies behind another its edge is shaded, so an arm stands off the trunk. The shader writes how near each px is in its alpha; `BakeView.cut` reads it.
- `ink`'s fifth number: the rim of a half-size picture is lighter; at full strength it filled the gap between the legs.
- With these a man reads at 1 screen px a figure px too, so `small` is .95. Only a field seen whole from far off still draws sprites.

**Speed.**
- The renderer is made once in 12 to 52 ms; the first shot costs 4 to 23 ms.
- A shot of 16 figures takes about 0.7 ms to stand and send; its px come back in a later frame in 2 to 4 ms; a cut is about 0.23 ms a figure. All in, 0.5 to 1 ms a figure.
- **A body is the long step: 8 ms each on average, 27 to 35 ms at worst**; a stance 1.7 ms. That is the 3D view's own model building (`UnitStore.body`), once for each look. One is built a frame at most, but it cannot be split from here.
- Asking and drawing costs about 15 µs a figure more than a sprite.
- The frame's average with an army walking was the same on and off (74 ms).

**Memory.**
- A picture is 4.4 to 4.9 KB. An army of 14 to 24 on the map asks 120 to 400 (under 2 MB).
- **A fight asks many more**: every stance of the legs under every blow, five ways round, is about 150 pictures a look. A fight of 25 on the map made 2,200 pictures (9.7 MB) in 45 s after the cuts below; before them it filled the cap.
- The cuts (`SPRITE_BAKE.fight`, `under`): 4 frames of a walk and of a blow in a fight, 2 of the legs under a blow, and 2 heads of hair and skins a kind instead of 6.
- The models' own store is 9.4 MB, and as much again on the graphics chip. The 3D library (670 KB) is fetched when the captures are first wanted.

**While warming.** On this slow machine every frame is late, so the bake gets its least share (1 ms). A fight on the map begun cold at double speed drew a stand-in for 44% of its figures over 45 s; a fight on a field 10%; a march 2 to 15%. A machine with time to spare has many times that share.

## 6. Whether it is on

**Off as shipped.** The reasons, in order:
1. **Not measured on a phone.** The target is a phone in landscape. The bodies' 8 to 35 ms, the second graphics context, the store's memory and thousands of small canvases all need a real device.
2. **Two styles by zoom.** Captures from .95 screen px a figure px up (1.4 until 2026-12-24), sprites below: only a field battle seen whole or the map zoomed far out. The dead on the ground are still sprites.
3. **Fights are heavy.** A large fight asks more pictures than the cap holds, so pictures are made again as they come round, and stand-ins show while they are.

**What would turn it on:** a look at `?bake=1` on the owner's phone and PC (a march by day and night, a fight on the map, a field battle zoomed in), and the frame timings there (`SpriteBake.note()` is in the frame timings and the console). If the map is good and fights are not, `SPRITE_BAKE.fight.on` leaves fights to the sprites.

## 7. Later waves

### Buildings and trees (waves 2 and 5, built 2026-12-24; the owner: "Ok go for the buildings and trees")

`gfx/stillbake.js` (`STILL_BAKE`, `StillJob`, `Stills`). One picture each, no frames, taken after the figures that wait, in the same share of the frame, under the same switch.

- **A building** is the 3D view's mesh of its model, seen by a camera that lays the ground at half depth and keeps a height a px, as the painted picture does. So its picture fits the painted one's own frame px for px, and the flag, door, chimney smoke, lit windows, shadow, footing and pointer all stay as they are. It keeps the painted heights, not the 3D view's taller ones. It also has the yard's hedges, gardens and trees (`px.D`), which the 3D view leaves out. A burnt house is charred as before; a frost house lies under snow.
- **A tree** is the 3D forest's model of its kind, as tall as the painted one, on the same foot, swaying with the wind. Six looks a kind. No rim. Where nearer ground hides part of a painted tree, the capture is cut too (`cutUp`, `Stills.hide`). On a battle's own field it is taken as sharp as the men there; the field's cone "pine" is taken of the fir.
- **Cost** (this container, no graphics chip): a village 62 pictures, .24 MB, 1 to 3 ms each. A building's model is made in steps, most under 12 ms; a city's great hall has one first step of 40 ms or so, once.
- **Still painted:** town walls and towers, sites (camps, ruins, outposts), a building going up, bushes, stumps and boulders, the far zoomed-out map, and a battle's woods seen from far off.

### Portraits (built 2026-12-25, on as shipped; the owner: "Please use 3d model for faces or portrait (if any) for now. Use for all things")

`gfx/busts.js` (`BUSTS`, `BustModel`, `Bust`, `Busts`). Every face the game shows is a picture taken of the model the map shows for that person or beast. This is on in the 2D view and the 3D view, whatever `SPRITE_BAKE.on` says: it has its own switch, `BUSTS.on` (`?busts=0` or `?busts=1` for one visit). Off, every picture is the one it was before (a painting, the portrait engine's face, a sprite).

- **One entry.** `Busts.pic(look, old)` gives an `<img>`'s address. `look` is the look the map's figure is built from, or its sprite. `old()` is the picture as it was, given back when the switch is off, when the thing has no model, and when the renderer cannot be made.
- **The model.** `BustModel` builds the look's own rig (`Rig3D`, your hero's own cut, a beast's `beastRig`), stands it at ease off its mount, turns it a little and sets its corners where its joints hold them. It has two eyes, as the captures' small figures have (`BUSTS.eyes`). A person's frame runs from over the head or hat to under the shoulders. A beast's is its head; one with no head of its own, or a slime, is shown whole.
- **The shot.** The captures' hidden renderer takes it (`SpriteBake.lens` makes the camera and its sheet alone; `BakeView#each` draws each picture in its own box of the sheet; `BakeView#read` reads it back). No second renderer, none a picture. In the 3D view this hidden renderer is made at the first portrait; nothing of the figures' is made with it.
- **The size.** The picture is as large as its box on the screen needs: the box's width times the screen's px a page px (3 at most), in three sizes (64, 128, 256 px). It is drawn twice as large and brought down. A box that shows it larger later asks for a larger one, once.
- **The wait.** Till a picture is made, its blank stands in the box (a `blob:` address of its own). The page's `<img>`s are looked over and given the picture when it is made. Both are square, so no box moves.
- **Kept.** By look, 240 pictures and 12 MB at most. The longest unseen go first; what is on the page goes last. A dropped picture that a kept page still names is begun again.
- **No renderer.** No WebGL 2, no 3D library, or the renderer lost three times: every picture is the one it was before, on the page too.
- **Cost** (this container, no graphics chip): 15 to 25 ms a picture, most of it building the model; one to three a frame, only while a frame has time. 5 to 50 KB each.
- **Five shots** (2027-01-01, the owner: "Recheck all portrait and fix to 3d models. If no models exist create new one for that"; `BUSTS.shots`): `bust`; `whole`, all of a man (the smithy, the climb of upgrades, a unit card's "View figure"); `ride`, with his mount; `arms`, a weapon alone; `scene`, a past of New Game.
- **The eight pasts** had no model: `gfx/pastscenes.js` builds each as a small place of the game's own models (houses of your race's culture, trees, market stalls, standing stones) round your hero, his race's face and the past's weapon. Lit by its own sun or moon with a shadow map, sky and fog in its shader, averaged over several passes. `PastScene#busy` builds it a step at a time. Taken beforehand by `scripts/bake-pasts.cjs` and kept as 32 files (4 races, 8 pasts; 1 MB in all), so New Game shows them at once.
- **Not a model's picture:** flags and devices, gear's icons, the march's formation figures, a place's banner.

### What is left

Each is a new kind of job on the same core (§4).

| Wave | What | Notes |
|---|---|---|
| 2 | Town walls and towers | The buildings are built (above); the walls are drawn in pieces by `gfx/defenceart.js`. |
| 3 | Sites and camps | Hideouts, ruins, tents, fires (`world/sites.js`, `campsite.js`). |
| 4 | Props | Carts, crates, fences, siege engines. |
| 5 | Bushes and stones | The trees are built (above). What the workers paint into the ground's tiles cannot be a capture. |
| 6 | Animals of the wild | The beasts' code already goes through the core (`Beasts3D`): mostly "who asks". |
| 7 | Effects | Flames, arrows, blood: animated and lit; likely the last to be worth it. |

## 8. Open questions

1. **Small figures.** Answered 2026-12-24 by one bolder body for every size (`bold`). Under .95 screen px a figure px the sprite still stands.
2. **The profile.** Answered 2026-12-24: three quarters (`turn` .6 rad), as the sprites.
3. **Hair and skins in a fight.** Two a kind (`fight.looks`) halves the pictures. Six is the models' own.
4. **Bodies off the frame.** Building a body in slices, or in a worker, would end the long step for the 3D view too. That is `rig3d.js` and `unit3d.js`.
5. **A setting.** A switch in the game's settings, beside the 3D view's, once it is on for anyone.
6. **Saved between visits.** Pictures could be kept on the device so a second visit does not take them again. Not built: the cache is refilled in seconds on a machine with time to spare.

## 9. Files and tests

- `prototype/js/gfx/spritebake.js`: `SPRITE_BAKE` (the one table), `Lib3D`, `BakeView`, `BakeCache`, `BakeStore`, `BakeUnits`, `BakedFigure`, `SpriteBake`.
- `gfx/marchdraw.js` (`drawMarcherAt`, `drawMountAt`, `wadeDraw`, `drawWading`), `gfx/render.js` (`drawUnitAt`, `drawUnitBaked`, `drawDownBaked`), `main.js` (`paintIdle`).
- `gfx/unit3d.js`: `UnitStore`'s rows can be given, `Units3D#torch` and `Units3D#wears` are methods of their own so the bake can change them. `gfx/world3d.js`: the library is fetched through `Lib3D`. The 3D view is unchanged.
- `gfx/stillbake.js`: `STILL_BAKE`, `StillJob`, `Stills`, `STILL_GLSL`. Asked by `gfx/structures.js` (`drawLot`), `gfx/worldterrain.js` (`stillTree`), `gfx/render.js` (`drawProp`) and `gfx/sprites.js` (`drawObstacle`). `gfx/buildings3d.js`: `modelMeshSteps`, `facesMeshSteps` (the same meshes, a step at a time).
- `gfx/busts.js`: `BUSTS`, `BustModel`, `Bust`, `Busts`, `BUST_GLSL`. Asked by `ui/battlehud.js` (`portrait`, `hudPic`, `spritePic`, `critterPic`, `figurePic`, `hudLook`), `ui/characterportraits.js` (`lordPic`), `ui/bossbar.js`, `story/conversation.js` (`Speaker#pic`, `Speaker#fig`), `data/dialogue.js` (`TALK_FIG`). `gfx/spritebake.js`: `SpriteBake.lens`, `BakeView#each`, `BakeView#read`.
- `prototype/tests/spritebake.js`: 30 checks. `prototype/tests/stillbake.js`: 19 checks. `prototype/tests/busts.js`: 50 checks.
