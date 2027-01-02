# Strategic zoom: one map, from the street to the realm

Status: **built** (2026-12-10). The owner: "Can you design the strategic map zoom out and zoom in seamlessly?", then "Go with your recommendations": §9's five answers are the recommended ones. Built: step 0 (measured, below), step 1 (`world/worldcamera.js` `WorldCamera`: the camera behind one class), step 2 (the march: §11), step 3 (the realm: §11), step 4 (the country: §11) and step 5 (`tests/strategiczoom.js`, `prototype/README.md`). Every fingerprint held (worldprint seed 1, the battle suites and aishare, rts seeds 1, 2 and 44).

**In 3D** (2027-01-01, the owner: no "2d sprites or units display" in the world): Country's painted pictures, with their people and houses drawn in, are not made or shown. The 3D land fades straight to the paper map, its banners, names and icons (`gfx/farview.js`).

## 1. Today

- **One scale.** The map is drawn at the lab's scale (`data/world.js` `WORLD_VIEW`, `core/core.js` `labScale`, `MAPZOOM`). A phone in landscape shows 211 × 98 game px: 13 tiles across. You can zoom in to twice that; you cannot zoom out (2026-11-15).
- **The full map is another window** (`ui/map.js`; M, or a tap on the minimap): the paper map, with its own pinch and drag. The world waits while it is open. You cannot give an order from it.
- **So there is a gap.** A Normal world is 448 × 320 tiles: 34 of today's screens across. A Huge one is 1024 × 768: 78 screens. Between "13 tiles" and "the whole world on paper" there is nothing, and going from one to the other is opening a window.
- **What you know is already kept.** Land you never saw is dark (`world/fog.js` `seenTile`); land you saw is drawn dimmer; a party shows only in your sight (`inSight`); a holding in its colours as you last saw it. The far parties' brains run by their distance from you, not from the camera (`WORLD_LOD`), so looking far costs the simulation nothing.

### Measured: today's painter drawn farther out

One frame of the map at Ashford, all land seen, on this server (software drawing, no phone: read the ratios, not the numbers; `tests/zzzoom.js`, a probe, not committed):

| View, game px across | Against today | A frame |
|---|---|---|
| 211 | ×1 | 8.5 ms |
| 506 | ×2.4 out | 16.7 ms |
| 1012 | ×4.8 out | 60.9 ms |
| 2024 | ×9.6 out | 176 ms |

To ×2.4 the cost doubles. Past it the cost follows the area: every tree, building and wall piece in view is drawn one by one, sorted by depth. So the live painter can carry the first step out, and no more. Farther out the land must be a kept picture.

### Measured: a phone-sized view on a slowed CPU (step 0)

The real view at 844 × 390 CSS px, the CPU slowed four times, standing in Ashford (`tests/zzperf.js`, a probe, not committed). The server draws in software, so read the ratios. A phone's map is 8 device px a game px (its picture is capped at 2 device px a CSS px: `ui/ui.js` `RES_CAP`), not the 12 that §3 says.

| Device px a game px | View, game px | Against today | Drawing a frame (median) |
|---|---|---|---|
| 8 | 211 × 98 | ×1 | 39 ms |
| 4 | 422 × 195 | ×2 out | 80 ms |
| 2 | 844 × 390 | ×4 out | 110 to 124 ms |

So on a phone today's painter carries one step out, at twice a frame's cost, and no more. March ends there at half today's scale; what lies farther is Country's kept pictures.

## 2. The idea

One camera and one gesture. Pinch out, and the land draws away without a stop until the realm lies on the screen as the paper map. Pinch in, and you are back in the street. No window opens, nothing loads, and by default the world keeps running.

What is drawn changes with the distance, in four **bands**. Each band fades into the next over a short stretch of the zoom, so nothing pops.

## 3. The bands

Scales are for a phone on its side, where today's view is 8 device px a game px (its picture is drawn at 2 device px a CSS px at most). Other screens get the same bands by the same rule: how many game px the view holds (`STRATEGIC_ZOOM.area`).

| Band | Device px a game px | Against today | The land | What stands and moves | Words |
|---|---|---|---|---|---|
| **Street** | 16 to 8 | ×2 in to ×1 | Today's painter | Everything, as today | As today |
| **March** | under 8 to 4 | to ×2 out | Today's painter | Parties, buildings, walls and trees as today. Fading out: grass sway, falling leaves, birds, a holding's folk, the wall watch, footprints | As today |
| **Country** | under 4 to 1 | to ×8 out | A kept flat picture of each chunk, its trees, buildings and walls drawn into it (§6) | A party is a banner in its colours with a size mark. You are your own banner, always drawn. Camps, lairs and sites are their map glyphs | Holdings' names, biggest first; realms' borders fade in |
| **Realm** | under 1 | to the whole world | The paper map (`ui/map.js` `fullMapPic`: today's) | Holdings as the paper map's glyphs; you; parties in your sight as dots in their colours; your quests' goals and the rumours' "?" | The paper map's names, realm tints and borders |

- **Weather, night and the light map** belong to the painted land. They fade out through Country: the paper map is a map, in daylight ink.
- **The lift** (the land raised by its height) stays in Street and March. A Country chunk is flat with its lift drawn in.
- **The picture `strategic-zoom-levels.png`** sent with this design shows the five stops. Stops 1 to 4 are real frames of today's painter drawn farther out; stop 5 is today's full map. The banners and names of Country are not drawn in it.

## 4. Seamless: how it moves

- **While two fingers are down** the zoom follows them exactly, about the point between them (the wheel on a desktop, about the cursor). The frame last drawn sharp is stretched by the browser, and drawn again sharp a few times a second: a pinch never waits for the painter.
- **Let go** and the camera glides to the nearest **stop**, where the art is sharp (as the battle's camera does: `battle/camera.js` `camSettle`). The stops are whole device px a game px in Street and March (16 down to 4, two at a time: the finer art's step), then 3, 2 and 1 in Country, then the paper map's own steps (`FULLMAP.zooms`) down to the whole world.
- **Drag** pans (new: until now a drag still travelled to where the press began). In Street the camera follows you again as soon as you walk; from March out it stays where you put it.
- **Back to me:** a button on the map (and Esc) glides the camera home to your band at the Street stop you last used.
- **M, the Map button, a tap on the minimap:** glide out to the Realm stop and, pressed again, back. About 350 ms. The minimap is hidden from Country out (it would show less than the screen).
- **− and +** step from stop to stop.

## 5. What you can do from afar

- **Travel:** tap any land, seen or not (the owner, 2027-01-01), and your band sets out for it, by the same order a tap gives today. A hold opens the same ring.
- **Look:** tap a holding, a banner or a mark for its card, as today. On the Realm band a tap on a quest's goal tracks it.
- **Time:** the speed buttons work at every band.
- **Called back:** an encounter, a fight, a window or anything else that needs you glides the camera home first. A fight on the map then has the same zoom, the painter's stops only, about the pointer or the fingers (2026-12-25; README, "Zoom and view in a fight on the map").
- **Not from afar:** nothing new is learned. Unseen land stays dark, then bare paper. A band outside your sight is not drawn.

## 6. How it is built

- **`WorldCamera`** (new, `world/camera.js`): where the view is and its scale, a target to glide to, the pinch's anchor, the stops. It owns what `MAPZOOM` and `G.cam` hold for the map today; a click's place on the map comes from it (`toWorld`) wherever code now adds `G.cam.x`. One table, `STRATEGIC_ZOOM` (`data/world.js`): the bands' edges, the fades' widths, the stops, the glide's time, what each band draws.
- **Bands as data.** Each thing the map draws names the bands it is drawn in (a row of `STRATEGIC_ZOOM.draws`), and `WorldFrame` asks the camera. No `if (zoom < …)` spread through the painters.
- **Country's chunks** (`FarChunk`): one flat picture a 512 px chunk at 1 px a game px, the land with its trees, buildings, walls and moats drawn in. Made in the frame's spare time, nearest the camera first (as the wall pictures are since 2026-12-10: `TownWall.warm`), and kept under a cap. Until a chunk is made its place shows the paper map's picture of it, which is always there. Made again when what stands on it changes (a wall raised, a building pulled down, a season). At ×12 out a phone sees 5 × 3 chunks: about 15 MB kept with a ring round them.
- **Realm:** `fullMapPic` and its marks, drawn onto the map's canvas by the camera. The full map's window goes; its legend becomes a small window in the frame rule, opened by a Legend button shown on the Realm band. "Show on map" (Quests, the Chronicle) glides the camera there and offers Back.
- **Fades:** two bands are drawn in a fade's stretch, the nearer one over the farther by its share. A fade is short (a fifth of a band), so two painters run together only briefly.
- **The cost's rule:** at every stop a frame costs no more than today's Street frame on the phone. Step 0 measures it; a band's edge moves in until it holds.

## 7. What changes for the player

- Pinch on the map zooms out as well as in.
- M and the minimap no longer open a window: they glide the same map out and back.
- The world runs while you look at the realm (§9 Q2), and you can send your band across it with one tap.
- The full map's legend is behind a button.

## 8. Build order

Each step can ship alone.

0. **Measure on a phone-speed CPU:** a frame at each stop with today's painter; the memory of kept chunks at Normal and Huge. Fix the bands' edges from it.
1. **`WorldCamera`, nothing new seen:** the map's camera and zoom behind one class, today's range. A refactor: every fingerprint holds.
2. **March:** pinch out to ×3 with today's painter, the stops, the glide, the small things fading. The smallest step that is already useful.
3. **Realm:** the paper map on the map's own canvas, the fade to it, M's glide, travel by a tap, the Legend button; the window removed.
4. **Country:** the kept chunks, banners for parties, names and borders. Until this step the fade runs from March straight to the paper map.
5. **Tests and docs:** a suite of its own (the stops, the bands' draws, what is known and unknown at each band, a tap's place at every scale, the glide home when called); `prototype/README.md`.

## 9. Questions for the owner (answered 2026-12-10: all as recommended)

| | Question | Recommended |
|---|---|---|
| Q1 | The far look: the paper map, or the painted land all the way out? | **The paper map** (chosen). It is built, you liked it (2026-11-08), it reads at a glance, and it is cheap on a Huge world. The painted land carries the first ×12. |
| Q2 | Does the world run while you are zoomed out? | **Yes** (chosen), with the speed buttons there. It is one map now, not a window. (Today the full map stops the world.) |
| Q3 | Orders from afar: travel by a tap at any band, or look only? | **Travel by a tap** (chosen). It is the reason to have a strategic view. |
| Q4 | How far in? | **As today**, ×2 (chosen). |
| Q5 | Parties on the Country band: a banner with a size mark, or their small figures? | **A banner** (chosen). A figure 3 px tall says nothing; a banner says whose and how many. |

## 10. Risks

- **Memory on a phone** for Country's chunks. Bounded by the band (15 chunks in view at its far end) and a cap; step 0 measures it.
- **Soft art during a pinch.** Between stops the picture is stretched. It is sharp again within a moment of letting go; the battle's camera already works so.
- **Every click's place** passes through the camera. Step 1 is a refactor of its own for that reason, checked by the fingerprints and the click tests.
- **A chunk's picture going stale** (a wall raised, a season turning). Each change that repaints a chunk today marks its far picture too.

## 11. As built

### Step 2: the march (2026-12-10)

- **The range:** `core/core.js` `MAPZOOM.near` (the street's far end: the lab's scale), `far` (the farthest the land's painter is asked for: a step of the finer art at a time while the view holds no more than `STRATEGIC_ZOOM.area` game px: a phone 100,000, a desktop 600,000) and `out` (the scale drawn past `near`: the camera's, never stored). A phone on its side: stops 16, 14, 12, 10, 8, then 6 and 4.
- **The pinch:** `WorldCamera#pinchStart`, `pinchMove`, `pinchEnd`. The scale follows the fingers; the map is drawn at the stop just farther and the canvas stretched (`css`: a CSS `scale`), so the screen is always covered. Zooming out, the farther stop is drawn at once; zooming in, every `redraw` ms. In the probe the map's point under the fingers stays within 0.1 game px.
- **The glide:** `glideTo`, `settle`: 220 ms a step, 160 ms from where a pinch is let go.
- **Where it looks:** `place`. Following (`render.js` `camFollow`) until a drag (`pan`) or a zoom past the street lets it loose (`free`, its middle `cx`, `cy`). In the street it goes home as soon as you walk; `home` (Back to me, Esc) from anywhere; `rest` at once when the mode is not one of `STRATEGIC_ZOOM.keep`.
  - **Since 2027-01-02 that is the player's choice** (the owner: "Stop forcing camera to player units. Let them decide where to focus with options."; `world/camfocus.js`): Free, the default, never goes home by itself; Me does as above; Chosen does so after the chosen army.
- **A click's place:** `at` reads through the stretched canvas (`input.js` `toCanvas` already measures the canvas as it is shown), so every click, tip and ring needs no change.
- **Left out in the march** (`STRATEGIC_ZOOM.draws`): footprints, birds, fish and critters. They are left out at the stop, not faded: between two stops the picture is a stretched one anyway. The folk and the wall watch were left out too until 2026-12-14 (the owner: "Townfolks or some figures gone after zoomout a bit"): a town emptied one step out. They are few (a town's folk 28 at most, only round you), so they stay.
- **Not as designed:** the grass still sways in the march (it is one buffer with the grass itself). The minimap stays (the realm step hides it).
- **Cost** on this server, a phone-sized view, not slowed: 5.1 ms a frame in the street, 12.8 ms at the march's far stop.
- **Tests:** `tests/strategiczoom.js` (the fixed view forced: `STRATEGIC_ZOOM.force`).

### Step 3: the realm (2026-12-10)

- **The stops go on** past `MAPZOOM.far` (`WorldCamera#stops`): whole device px a game px down to 1 (the country band, the paper standing in until step 4), then `FULLMAP.zooms` as px a tile, each at least `STRATEGIC_ZOOM.gap` times farther than the last, ending at the first that shows the whole world (`end`). A phone, a Normal world: 3, 2, 1, 0.75, 0.5, 0.375, 0.25, 0.125.
- **Afar** (`WorldCamera#afar`: `s < far`) the canvas stays fitted at `far` and is not stretched. `gfx/farview.js` `FarView.frame` draws the paper on it in device px at the camera's exact scale every frame (0.4 ms), so nothing waits for a stop. `at` is flat there; `keepIn` holds the sheet on the screen and centres a world smaller than it.
- **The fade** (§4): from `far` to `far × STRATEGIC_ZOOM.fade` the painted world is drawn first, copied (`FarView.keep`), the paper drawn, and the copy laid back shrunk with `WorldCamera#land` as its alpha. 25 ms a frame in that stretch.
- **The paper** (`FarView.draw`, its look in `STRATEGIC_ZOOM.paper`): the full map's picture (`fullMapPic`, smooth), grain, the inked edge, the table; crossings, holdings (marks, names from `FULLMAP.names` px a tile or tier 3), sites, provinces' danger plates, quest pins, rumours, parties in sight as dots, the goal, you.
- **The picture's upkeep** (`FarView.pic`, `changed`, `patch`): one picture a scale (a tile a px, coarser for the farthest), keyed by what you have seen and the realms' land. Land learned is patched in at most every `paper.remake` ms, a box for each place learned (tiles within `paper.near` of each other); past `paper.rough` of the map patched, or on a change of land, the whole is made again (182 ms, a Normal world).
- **Travel** (§5): `FarView.tap`: the nearest seen holding or site within `STRATEGIC_ZOOM.tap` px, else the place, unseen land too (2027-01-01: `world/unknown.js`); the table refused.
- **The buttons** (`#camBar`): Back to me, the way back of Show on map (`WorldCamera#show`, `back`), Legend (`ui/map.js` `mapLegendOpen`, a window in the frame rule). M, the Map button and the minimap: `survey` (out to `end`, again home).
- **Not as designed:** no ring and no hover card afar (a tap travels); M again goes home, not back to where the view was; a patch has square realm edges until the next whole making; the full-map window stays for the tests' fixed view (`MapCam.live()` false).
- **The switch:** `STRATEGIC_ZOOM.realm` off ends the zoom with the march.
- **Tests:** `tests/strategiczoom.js`, "the map from afar".

### Step 4: the country (2026-12-10)

- **Measured first** (a probe in the real view, this server, not slowed): the frame's scene pass run for a window of the map (`render.js` `WorldFrame#scene`, split from `draw` for it) costs 16 to 40 ms for 512 game px once the buildings' and walls' pictures exist; the first time near a town 344 ms and 2.6 s, nearly all of it the walls and buildings made on the spot. A window of 256 costs 11 ms, of 128 6 ms. Made at the march's fine px (2) and shrunk to 1 px a game px it keeps the trees; made at 1 px the trees are missing (the painter keeps them apart from the ground only at fine px).
- **As built** (`gfx/farview.js`): `ChunkFrame` is the frame's scene pass for a window, its ground the painted chunks as they are, nobody on it (`everyone` empty). `FarChunk` is one chunk's picture: made a window at a time (`STRATEGIC_ZOOM.country.win`, 256; `phoneWin` 128) into a canvas of its own and shown once whole; first the holdings within `reach` px have their buildings and walls made (`gfx/structures.js` `lotWarmOne`, `world/townwalls.js` `TownWall.unready`, `ahead`: split from `lotWarm` and `TownWall.warm`), one a call, and the painted chunks under and round it asked of the painter (`WorldArt` queue). One chunk at a time: the painter keeps 16 chunks (10 on a phone), and several pictures asking at once pushed each other's out.
- **When:** `FarView.idle` in the frame's spare time (`main.js` `paintIdle`), only while the view rests in the country (not moving, 1 device px a game px or nearer), the chunks in view first, nearest the middle, then a ring. At most `cap` kept (64; 24 on a phone, 1 MB each), the farthest let go.
- **Shown** (`FarChunk#view`) only where you know the land: masked by what you know, a tile's edge soft, brought up to date when you learn more. Drawn whole down to 1 device px a game px, fading out to `country.fade` of it; a whole device px each so the pictures meet with no seam.
- **Kept fresh:** made again when the painter lets that land go (`WorldArt.forget`, `invalidate`: a building raised, a lair cleared), when a realm's land changes (`landVer`), or after `stale` ms (two minutes: fields, damage, the season).
- **On it:** holdings whose buildings show are named only; a party in sight is a banner in its colours with its men's count (`FarView.banner`, `country.flag`); crossings drawn in need no mark.
- **Cost** (the probe): 8 pictures made in about 30 s in a test page, where the painter has no workers (in play its workers paint); the longest window 13 to 20 ms; a frame 0.1 to 2 ms.
- **Not as designed:** the weather and the night are not on the pictures (a map's daylight). The painter's chunks the pictures ask for can push out those round you; they are painted again when you come back. A picture is softer than the march (made fine and shrunk).
- **Tests:** `tests/strategiczoom.js`, "the country".
