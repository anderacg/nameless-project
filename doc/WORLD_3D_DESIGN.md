# The world map in 3D

The owner, 2026-12-13, after the Ashford 3D demo (`ashford-3d-latest/`): "Now I want this to apply into the real game can you create just a small map with all features available?" Their choices: a 3D view of a small map, played for real (travel, towns, parties, fights), with every holding kind, the wilds and their sites, fights, and quests and trade.

**Status:** stage 1 built (2026-12-13). Stage 2 built (2026-12-13; the owner: "Now apply this 3d to all. I mean apply 3d to all remaining"): the fog, the night, the weather, the ground's life, names and marks at any angle, the ground's heights, the walls as models, fights on the map, the walked towns, a first speed pass and a setting (§4). Round 3 built (2026-12-14; the owner: "Go"): the walked town's buildings as models and its night, fights off the map (arena, your own field, lairs), marks over heads that stay over them when the view turns, and a cut corner's diagonal wall as a model. Round 4 built (2026-12-14; the owner: "Do the rest"): a cave's rock stands up, rings on the walls stand with their men, a cut corner with a part fallen is a model too, and the view steps itself down when frames are slow (`Pace3D`). Round 5 built (2026-12-14; the owner: "Ok fix them", of the pictures that looked wrong lying flat): the grass, the crops, the field things, the gardens' and yards' dressing and the pens' fences stand up; birds, leaves and chimney smoke are at their height; snow and fireflies stay on the screen. `prototype/js/gfx/world3d.js`, Three.js in `prototype/vendor/three/`.

## 1. How to play it

Open `Ashmark.html?view=3d`. A new game starts at once in the small world below (add `&menu` to get the menu instead). The game is the same game: the same clock, parties, towns, quests, trade and fights. Only the map's picture is made another way.

- **It opens turned and tilted** (`WORLD3D.start`), so it reads as 3D at once. The owner, 2026-12-13, on a phone: "I cant see 3d why?" Facing north at its own pitch it matches the 2D map exactly, and a phone had no way to turn it.
- **Phone:** twist two fingers to turn, slide two fingers up or down to tilt. The pinch still zooms.
- **Keys:** `[` and `]` turn, `;` and `'` tilt, Home faces north. With a mouse, drag with the middle button.
- **Names and marks** show at any angle, each at its place in 3D (`World3D.over`). A view let go near north at its own pitch still snaps there.
- **A hint** says how to turn it on the first frame. If WebGL or the library fails, a line says so and the map is drawn in 2D.
- **Remembered:** `?view=3d` is kept (`ashmark.view3d`), so the game opened from its home-screen icon draws in 3D too, but only `?view=3d` itself starts the small world. `?view=2d` forgets it.
- **Setting:** Settings → Graphics → 3D view (`PREFS.view3d`, the same stored key). It switches at once, in any game: on loads Three.js the first time, off brings the 2D map back.
- **Fights on the map** and **the towns you walk in** are drawn in 3D too, at the map's turn.
- Pinch, zoom stops, a drag, a tap or a click work as they always do. A tap lands where the ray from the camera meets the ground.
- Without `?view=3d` nothing changes: the script does nothing, and Three.js is not loaded.

**The small world** (`WORLD3D.small`): `{preset:'custom', w:320, h:224, holdings:12, sites:'many', mountains:'rugged', rivers:'wet', seed:'show1'}`, the smallest world the game makes. Seed `show1` was picked by a search because it has every feature:

| What | Count |
|---|---|
| Cities with walls | 5 |
| Castles with walls | 2 |
| Forts with walls | 3 |
| Towns | 1 |
| Villages | 3 |
| Hamlets | 10 |
| Bandit camps | 19 |
| Goblin camps | 4 |
| Hideouts | 9 |
| Encampments | 15 |
| Caves | 35 |
| Ruins | 25 |
| Crypts and tombs | 16 |
| Shrines | 21 |
| Outposts | 8 |
| Bridges | 14 |
| Fords | 25 |

## 2. The idea

One unit is one game px across. The map's y is doubled into depth, because the game draws its ground at half its depth (`PX.MODEL_CAMERA`).

The camera is orthographic, one unit to one screen px, pitched 30°. Facing north at that pitch, a ground point lands on the screen exactly where the 2D map draws it. Heights are stood up by 1/cos 30° so a building's front is as tall as its picture.

So the 3D map lies exactly over the 2D one. The map's own canvas stays on top, cleared, and draws what goes over the map as before: labels, ways and marks (only while the view faces north at its own pitch), and the minimap.

The game's 2D pictures (people, sites, walls, flags) are drawn for a camera facing north. They stand as pictures turned to the camera, each at its foot's depth. That reproduces the 2D painter's order by feet, and it holds while the view turns a little. That is why turning is kept within ±0.6 rad.

## 3. The parts (stage 1, built)

| Class | What it does |
|---|---|
| `View3D` | The WebGL canvas `#world3d`, placed under the map's canvas at the same size and transform. The camera follows `MapCam.mid`. Sky and ground light and a sun with shadows. Night from `darkness()`: the light dims and windows glow. `at(p)` casts a ray onto the ground for taps. |
| `Ground3D` | Each painted chunk of the land (`WorldArt` chunks, the finer picture when there is one) is laid on the land's heights (`drape`): each px at the ground row it shows (the chunk's `rec.dep`) and as high above it as the painter drew it, stood up by 1/cos 30°, a vertex every `WORLD3D.step` px. A cliff's face (one ground row, many px) stands upright. Facing north at the view's pitch it is still the painted picture. Its trees, bushes and stones (`rec.props`, not the ones baked into the picture) are one mesh of pictures stood on their feet. The painter is kept at its work by drawing its view onto a 1 px canvas, with the view widened by the margin. Land never seen is hidden. |
| `Walls3D` | A cut corner's diagonal strips are one instance of their corner's model (`DefenceArt.aslant`; its own parts only, not the walls it joins for its outline), at the strips' mean lift, laid when all its strips are in sight. A cut corner with a part fallen gets a model of its own (not shared): only the texels its strips still show (`mod.own`) are kept, the rest cut out. Each piece of a ring that is a module's picture (`DefenceArt`: the 3D view keeps its model on it, `R`) is laid as that model's faces: one mesh a module, an instance a piece, as high as the piece's lift. A face is coloured as the picture paints it where the picture shows it (snow, doors, banners), else by the model's own texels (backs, north faces). Pieces with no model (a gate's dark, a flag, the moat's lap, a cut corner's strip) stay standing pictures. |
| `Lots3D` | Each holding's building is its own model at the finer detail (`lotModel(t,l,2)`). Its faces are laid in 3D and coloured texel by texel as the model's picture paints them (`PX.faceTexel`, new in `engine/model.js`). It is placed where the map puts its picture (`lotDrawBox`, `modelOffset`). It casts and takes shadows, and its windows light at night. At most `WORLD3D.lots` are built a frame. |
| `Flat3D` | What lies flat, on one sheet a little wider than the view, laid just over the ground. The realms' tint, the tracks and the estates' fields and yards (the frame's `flat` pass) are kept and made again when the view moves or after a short time. Over them, as often as the pace says (`WORLD3D.pace`, 20 times a second at first), the ground's life: the grass in the wind (`terrainEnts`), the water's glints and fish (`drawEnv` 0), the ripples and flyers' shadows (`ambientFlat`), at the scene's fine px. In 3D the grass and the estates' standing parts are taken off the sheet and stood up (`Grass3D`, `Stand3D`). |
| `Cards3D` | Pictures stood on their feet, each a card facing the camera (`standMat`), all in one mesh grown as needed. `Grass3D` stands each clump of grass from the grass atlas (`PX.flora.grassAtlas`) at its lean, its foot's place kept on the clump (`A3`); the flat sheet then has no grass. `Stand3D` stands the estates' parts from its own packed sheet (`Atlas3D`, `WORLD3D.stand.atlas` px, cleared when full): a field's crops row by row (`CropWind`'s plants, its mask, its lean), cut into `WORLD3D.stand.cut` px wide pieces; its stooks, haystacks and trees whole (`farmPlot`'s list); a pen's fence and a yard's dressing (`dressPic`, `DRESS_ART`) in 8 px pieces, each on its own foot. The soil, beds, paths and shadows stay on the flat sheet (`dressTwo`: a dressing drawn twice, its lying and its standing parts; `lie(fn)` marks what lies). |
| `Veil3D` | The fog of war (`drawWorldFog`) and the night (the frame's `night` pass: the light map, the fires' glow) drawn twice on two sheets over the view, once on black and once on mid grey, at half a px a game px. Everything these draw is the scene times M plus A, so the black sheet is A and the grey one M/2 + A. Every material then takes its colour times M plus A at the ground point under it (`View3D.veiled`; a standing picture at its foot). The lights stay at day: the night is the veil's, as in 2D. |
| `Tape` | A 2D context that records instead of drawing. A map entry's drawing (each `WORLD_ENT`'s `f`) is recorded about its foot, with its box. A call put in a call's place (`render.js` `reduced`, `depth.js` `dbImage`) stays on the tape and is never replayed. Replaying it once sent the sheet's own `drawImage` back into the tape, which looped without end. Asked its transform, it answers at the sheet's scale (`WORLD3D.fine`), and it takes a transform set whole at that scale too. Figures pick their picture by how large they are drawn (`reduced`, `mapPic`). At 1 px a game px the hero took the half-size marching picture and stood as a blur (the owner, 2026-12-13: "why hero figure is like that?"). |
| `Sheet3D` | The recorded pictures are packed in rows on a sheet at 2 fine px a game px, each stood on its foot. Two sheets: what stands (`st`), uploaded only when it changes, and what moves, every frame. |
| `ViewPad` | The camera's buttons in the bottom-left corner on the map while the view is on (`ui/hud.js`; the owner, 2026-12-14: "Add camera control buttons section to the bottom left panel along side other buttons"): turn anticlockwise and clockwise, higher, lower, North. A tap is a step of `WORLD3D.key` (`World3D.cam`, which the keys use too); held past `VIEW_PAD.hold` it goes on at `VIEW_PAD.rate` rad a second, frame by frame, and snaps to north when let go near it. |
| `World3D` | Off unless asked for. Loads Three.js, starts the small world, and runs a frame in the map's place (`render.js` `frameDraw`). `MapCam.at` asks it for the point under a tap. The entries' names, tags, bars and lights are queued as in 2D (`TXTQ` and the others), the places' first. |
| Fights on the map | `worldbattle.js` `base` runs the 3D frame in the map's place. The fight's men, mounts, obstacles and fallen (`render.js` `fightEnts`, the list the 2D overdraw takes too) stand among the map's own, each drawn under the field's transform and stood at its foot (`World3D.fight`). The rest of `drawBattle` over the field (rings, order lines, arrows, effects, health, name plates) is recorded (`World3D.lay`) and put down where its points are (`unlay`), as `World3D.over` does. A leader's name plate, queued in the sheet's px, is put in the screen's (`World3D.plates`). Facing north it matches the 2D fight. |
| `Town3D` | The walked town (`drawScene`) in its own 3D scene on the same canvas and turn (`ownScene`). Its painted ground (`sceneCv`) is laid on its heights (`MapLayout` `liftAt`). Its wall, tower and gate pieces with a model are the map's modules (`Walls3D` `mod`) at a scene px a picture px. Each building is its own model (`sceneBldModel`, the one its picture is drawn from; `modelMesh`, shared with `Lots3D`), up by its land; a ruined one stays a picture. Its props stand on one sheet kept while they do not change, its folk on another, each drawn by `sceneEnt` about its foot (`sceneEnts`, `sceneEnt`: the 2D loop split in two). Its names are drawn over it and put where their points are (`lay`). Its night is a veil of its own (`veilOver`: `sceneNight`, the 2D overlay, drawn on black and on grey, made again only when the dark changes), so it darkens the ground, the models and the folk alike, and the windows glow (`glowAt`). A tap lands on its ground (`World3D.tap`, `sceneClick`). |
| `Field3D` | A fight off the map (an arena, your own field, a lair) in its own 3D scene on the same canvas and turn. The field's ground (`fieldBase`, `fieldEdges`) is drawn once, whole, onto a canvas laid flat; its flat marks (`fieldFlat`: water, the fallen, rings, order lines, the box) are drawn each frame onto a second sheet over a box about the view; its men and obstacles (`battleEnts`, `drawFieldEnt`) stand at their feet on a sheet as on the map; its fog is its veil. While it draws, the battle camera's view is widened to that box (`camera.js` `CAM_WIDE`). The rest of `drawBattle` is recorded and put down where its points are (`lay`). A tap lands on its ground (`toField` asks `World3D.fieldAt`, `fromField` asks `World3D.fieldTo`). In a cave or cellar the rock (`InteriorLayout` `d` at least 1) is stood up its painted face's height (`INTERIOR.face`, 10 px) on a grid every `WORLD3D.caveStep` px, its top showing the picture's row a face higher (`relief`). Facing north it matches the 2D fight. |
| `Pace3D` | Keeps the average time between frames. Once it has stayed over `WORLD3D.pace.budget` (42 ms) for `hold` (2.5 s), not counting the first `grace` (6 s, while the land is still being painted), it takes a step down: the ground's life 8 times a second, then the 3D canvas at 3/4 of its px, then 1/2 and no shadows. Measured headless at phone size and twice its px (2026-12-14): 250 ms a frame, 167 at 3/4, 83 at 1/2 without shadows. A step is logged (`3D view: pace step n`). |
| `World3D.over` | What the 2D map draws over its scene goes on the map's own canvas over the 3D view: the flyers, the marks on the men, the weather, the sky, the grid, then the ways, names and marks, then the minimap. Each pass is recorded on a tape in the screen's px. Each call is then drawn moved by as far as its point has moved from the 2D map to the 3D view (`View3D.P`, the camera's projection): a picture or a name stays upright at its place, a line is moved point by point, and a fill moves as far as the point before it. Facing north at the view's own pitch nothing moves (checked: 0 px). |

**Hooks in other files:**
- `render.js` `frameDraw` tries `World3D.frame()` before `drawWorld()`. `drawBattle` records what it draws over a fight on the map while the view is live (`World3D.lay`, `unlay`) and lists its figures once (`fightEnts`, `drawFieldEnt`).
- `worldbattle.js` `base` runs `World3D.frame()` in place of `drawWorld()` while the view is live.
- `scenedraw.js` `drawScene` is split into `sceneEnts` and `sceneEnt`, and asks `World3D.town` first; `scene.js` `sceneClick` asks `World3D.tap`.
- `ui.js` gains `PREFS.view3d` (Settings → Graphics → 3D view), which calls `World3D.set`.
- `worldcamera.js` `MapCam.at` defers to `World3D.at` while it is live.
- `structures.js` gives a building's entry its `lot` and `town`, so the 3D view can draw it as a model and still record its flag, fire and lights. While a building is laid in 3D, `drawLot`, `drawRotors` and `depthPic` are switched off for its entry.
- `engine/model.js` gains `PX.faceTexel`.
- `scenedraw.js` `DefenceArt.cut` keeps a module's model on its picture (`R`) while the 3D view is on, and its pieces name it (`mod`); `townwalls.js` carries it to the map's pieces and names each wall entry's piece (`wp`, in `WORLD_ENT`).
- `render.js` `drawBattle` is split into parts for `Field3D` (`fieldGroundLayer`, `fieldBase`, `fieldEdges`, `fieldFlat`); drawn in 2D in the same order as before. `camera.js` gains `CAM_WIDE`, and `toField`/`fromField` ask the 3D view first.
- A mark over a head is drawn under `layUp(u)`: the tape keeps its height u over its foot, and the 3D view stands it u over where the foot shows, so it stays over the man when the view turns. Each `layUp` is one mark: all its calls move by its first point's move, so it faces the screen like the HUD, never turned or squashed with the ground (the owner, 2026-12-14: "make them face to camera the same as hud"). Its height is given in the units it is drawn in (a ring under the field's zoom, a badge in the screen's) and kept in the tape's.
- `render.js` `drawBattle`'s missiles: each one in flight is drawn under `layUp` its height over its shadow, so it flies over the ground and not along it. Its picture is turned to its flight as the 3D view shows it (`World3D.heading`: its velocity projected; facing north, the 2D angle to the degree). Its motion blur is left out in 3D, since it is drawn along the 2D flight (the owner, 2026-12-14: "Can you also check for projectiles?") (`moraleicons.js` icons and flags, `battlehud.js` group bars, `individualhealth.js` bars, `worldui.js` difficulty stars and the wildlife mark). `iconShown` gives a tap the icon where the 3D view shows it.
- `scenedraw.js` gains `sceneBldModel` and `sceneNight` (taken out of `sceneBld` and `drawScene`); a cut corner's strips carry its model (`mod.band`), and one with a part fallen what of it stands (`mod.own`).
- Things in the air are drawn under `layUp` their height (the owner, 2026-12-14: "Ok fix them"): the birds and the field's birds (`ambient.js` `ambientAir`, `ambientBattle`, their `alt`), the falling leaves (`wind.js` `Leaves`, their `z`), each puff of a chimney's smoke (`worldart.js` `drawEnv`, up from its holding's foot row). Snow and fireflies are drawn under `layStill`: the tape keeps them where they are on the screen, since they fill the air of the view and have no foot.
- `battlehud.js` `drawSelection(only)` stands a man's ring on a wall his height over his foot (`layUp`); `'flat'` draws those on the ground, `'up'` those on a wall. `render.js` `fieldFlat(edges,sel)` passes it on: the 3D field draws the ground's rings on its flat sheet, and `drawBattle` the wall's over it.
- Everything standing is lifted as `liftDraw` lifts it: its picture at its ground's lift / cos 30°, its names and lights queued up by it.

None of these change anything while the view is off: `worldprint -Seed 1` W1–W8 held.

## 4. Not yet (the next stages)

1. **Walls and towers as models.** Built (`Walls3D`). A cut corner's diagonal wall too (round 3), when it stands whole; one with a fallen part too (round 4), cut to what of it stands.
2. **The ground's heights.** Built (`drape`): the land, the flat sheet and everything standing are as high as the 2D map draws them.
3. **Fog of war over the 3D map.** Built (`Veil3D`): the dim of remembered land, the dark of land never seen and the soft rim. Figures out of sight are not drawn. The remembered scene (buildings as last seen) is not kept.
4. **Labels and marks at any angle.** Built (`World3D.over`).
5. **Fights in 3D.** Built: on the map (`World3D.fight`, `lay`) and off it (`Field3D`, round 3). A cave's rock stands up its painted face's height (round 4); selection rings stand with men on a wall (round 4).
6. **The town scene in 3D.** Built (`Town3D`). Its buildings are models and its night is lit (round 3); a ruined building stays a picture. The 2D town has no fog of war, so neither has this.
7. **Night lights.** Built: the light map and the fires' glow are part of the veil, so they light the ground, the buildings and the figures. Windows glow too.
8. **Weather and sky.** Built: the clouds' shadows, smoke, snow and the climate's air (`World3D.over`), the sky's haze and fall (`WeatherArt.drawMap`), the birds, leaves and gusts. The ground's life is on `Flat3D`. Birds, leaves and smoke at their height, snow and fireflies on the screen (round 5).
10. **Speed.** First pass built. Measured by a wall ring, headless (2026-12-13): the wall modules are left out of a frame when none is in view (`cullBy`: 122 draw calls for 207 modules nearby), and the ground's life is drawn 20 times a second, not every frame (it was 37 ms of a 60 ms frame). Still to do on a real phone: budgets for chunk planes and lot meshes, the props of nearby chunks merged, each sheet's quads not made again every frame. Round 4: the view steps itself down when frames are slow (`Pace3D`). Most of a slow frame is the sheets' uploads (the flat sheet is about 1190×964 at the scene's px, the veil two 298×241 a frame); the canvas's px is the biggest lever. Not measured on a real phone.
11. **A setting.** Built: Settings → Graphics → 3D view.
