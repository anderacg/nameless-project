# Castle parts: the check against the references, and the design for what is missing

Status: **checked and designed** (2026-12-12; the owner, with six references: "Design and check the current all castes layout and components. Kindly incorporate these design in the castle designs and document them well."). **P1 is built** (2026-12-12; the owner: "Go with recommendations"): the walked town shows the ward walls and the moat (§3.1). **P2 is built** (2026-12-12): the wall's section, with the great wall's gallery (§3.2). The other waves are not built. §2 is what stands today, §3 is the design for each part that is missing or half there, §5 is the order to build it in.

This document is the one place for a castle's **parts**. The two older designs keep their own subjects and point here:
- `doc/CASTLE_LAYOUT_DESIGN.md`: where the wards, gates, towers and buildings go (the plans and their eighteen arrangements).
- `doc/FORTIFICATIONS_DESIGN.md`: the pieces (stretch, tower, gate), their types (`DEFENCES`), the garrison on the walls and its defence in an assault.

A later design builds on this one: `doc/CASTLE_LINES_LEVELS_DESIGN.md` (walls in up to three lines, and wards on the land's own levels). Its waves come after this document's P1 and P2. It makes two parts here more general: the inner wall's rise (§3.2) becomes each line's, and the drawn motte (§3.6) becomes a real level of the land.

Pictures (`doc/concepts/castle-parts/`):
- `parts-wall.png`: the wall, the tower and the gate from outside, every part numbered; slate numbers are built, red ones are designed here.
- `parts-plan.png`: a castle's plan with every part, and a motte and bailey fort.
- `today-check.jpg`: today's castles on the map and walked, with what the check found.

Words used:
- **The map**: the world map, where a holding's walls stand on its own tiles (`MapPlan`, `TownWall`).
- **The walked town**: the scene you walk in on foot when you enter a holding (`scene/maplayout.js`, `scene/scene.js`).
- **The assault**: the fight at the walls (`battle/ringworks.js`, `wallgarrison.js`).
- **Batter**: a wall's foot that slopes outward (also called a plinth or talus).
- **Machicolations**: a parapet carried out on stone brackets (corbels), with holes in its floor to drop things through.
- **Allure**: the wall walk. **Bailey**: a ward. **Motte**: the mound a keep stands on.

## 1. The references

Six pictures from the owner (2026-12-12), kept by the owner, not in the repo.

| # | What it is | What it adds |
|---|---|---|
| 1 | A photo of a stone castle from inside its curtain | A stone stair built along the inside of the wall up to a wide walk; pointed merlons; a doorway from the walk into a tower |
| 2 | A labelled view from outside | Turrets on the main tower, embrasure, merlon, arrow loop, an inner curtain higher than the outer one, machicolations over the gateway, gatehouse towers, the batter, the moat |
| 3 | "Medieval castle battlements" | Merlon, parapet, wall walk (allure), machicolations, an arched door from the walk into a tower |
| 4 | "Parts of a castle": a motte and bailey, and a concentric castle | Motte, keep, scarp, palisade, bailey, hall, barracks, cowshed, workshops, stables, well, postern, ditch, drawbridge, main gate; allure, chapel, hoarding, gatehouse, barbican, curtain walls, watergate, moat |
| 5 | "Parts of a Castle": a cutaway | The great tower's rooms (solar, great hall, chapel), battlements, wall walk, mural tower, curtain, inner and outer bailey, well, gatehouse, portcullis, barbican, moat, drawbridge |
| 6 | A photo of a timber stair | A flight on posts with handrails up to a landing before a door in a stone wall |

## 2. The check

**How it was checked.** The world of seed 1: 19 walled holdings (5 cities, 9 castles, 5 forts). Each was pictured on the map; one of each kind and arrangement was pictured as the walked town (`today-check.jpg`). Each part was then looked for in the data and the code that draws it. "Built" below means it is drawn and, where it has a rule, the rule works.

### 2.1 The layouts today

| Kind | Arrangement (`CASTLE_PLANS`, `CITY_PLANS`) | Holdings on seed 1 |
|---|---|---|
| Castle | A, Corner keep | Wardenhall, Granitegate, Redspire, Tidewatch |
| Castle | C, Ring within a ring | Dunrak, Silverbough, Skullrock |
| Castle | no plan (the fitted ring of before the plans) | Highmoor, Brinewatch |
| Fort | A, Stockade | Frosthelm, Gullhaven, Thistledown |
| Fort | C, Ringwork | Coldmarch |
| Fort | F, Horde ring | Dustfang |
| City | A, Corner citadel | Ashford, Sunreach |
| City | no plan | Karn Hold, Saltmere, Elderglen |

What holds, against the references' plans:
- **One gatehouse and a postern** at a castle or fort; a city has a gate for each great road, four at most. 14 of the 19 have a postern.
- **Towers at even spacing**: corners, a pair at each gate, mural towers between (5 to 17 a holding).
- **Two wards** where the plan has them: the keep's ward has its own wall, gate and drums on the map (Wardenhall, Tidewatch, Dunrak's inner ring, Ashford's citadel).
- **A moat** all the way round 7 of the 14 stone rings, a bridge before each gate.
- **The works stay outside**: farms, lumber camps, mines and quarries along the road before the gate.

What does not hold:

| # | Finding | Where seen |
|---|---|---|
| L1 | **The walked town is behind the map.** It has the curtain, towers, gates and stairs, but not the inner ward's wall, not the citadel's wall, and not the moat or its bridge. The code that lays it out (`scene/maplayout.js`) never reads `WardWall` or the moat | Wardenhall, Dunrak, Ashford |
| L2 | **The wards are not courts.** Inside the curtain the ground is the land's own: grass, and woods where the land has them. The references show a bailey as bare, used ground | Coldmarch (a pine wood inside), Tidewatch, Wardenhall |
| L3 | **The courts are thin.** A castle's ward of 22 by 25 tiles holds the keep and six buildings. The slots for a stable, chapel, guard house and stores (`CASTLE_LAYOUT_DESIGN.md` §3, "Empty until step 5") were never filled | Dunrak, every castle |
| L4 | **Five holdings have no plan** and keep the ring fitted before the plans. Why each was refused is not measured here | Highmoor, Brinewatch, Karn Hold, Saltmere, Elderglen |
| L5 | **Only six of the eighteen arrangements appear** on seed 1. No motte and bailey fort, no shell on a mound, no spur, no water castle, so the references' motte is seen nowhere in this world | seed 1 |
| L6 | **The inner curtain is as high as the outer one** (`WardWall` takes its curtain's wall level). Reference 2 has it higher, so its men shoot over the outer wall | every inner ward |
| L7 | **Stairs stand against north walls only** (built 2026-12-12). A stretch of walk with no north side has no way up of its own | every walled holding |

### 2.2 The parts today

Ref: the reference pictures that show the part.

**The wall**

| Part | Ref | Today | Where it lives |
|---|---|---|---|
| Curtain wall | 1 to 5 | Built: palisade, stone wall, great wall | `DEFENCES.wall` (`data/defences.js`) |
| Wall walk (allure) | 1, 3, 4, 5 | Built: drawn, the garrison stands and shoots from it, you can walk it in peace | `wall.*.watch`; `world/wallwatch.js`; `scene/battlements.js` |
| Parapet, merlon, embrasure | 1, 2, 3 | Built: an outer parapet of merlons, a lower rail on the court side | `wall.*.crown`, `para`, `kerb`, `rail` |
| Arrow loop | 2 | Built in stone walls and towers. None in a merlon: a merlon is 9 px wide | `wall.*.slit`; `engine/defmodels.js` `slitOn` |
| Batter (plinth) | 2 | **Missing.** Walls and towers rise straight from the ground | |
| Machicolations | 2, 3 | **Missing.** Pitch is poured on a ram's crew in the assault (`SIEGE_FIGHT.pitch`), but nothing on the gate shows where from | |
| Hoarding | 4 | Half: a palisade's corner tower has a jettied gallery (`tower.hoard`). The gallery along a stretch is designed (`FORTIFICATIONS_DESIGN.md` §3), not built | |
| Inner curtain higher than the outer | 2 | **Missing** (L6) | |
| Stone stair along the wall | 1 | Built on the map for every wall (2026-12-27, §3.4) | `world/wallstairs.js` `WallStairs` |
| Timber stair with a landing and handrails | 6 | Built on the map for every wall (2026-12-27, §3.4) | `world/wallstairs.js` `WallStairs` |
| Door from the walk into a tower | 1, 3 | Built | `engine/defmodels.js` (doors, landings) |

**The towers**

| Part | Ref | Today | Where it lives |
|---|---|---|---|
| Mural and corner towers | 2, 5 | Built: round at corners, square between, roofed or open by culture | `DEFENCES.tower`, `base.at` |
| Great tower | 2, 5 | Built: two tiers, the upper set back, its banner | `tower.great` |
| Turrets on the main tower | 2 | Half: the keep (the building) has corner turrets in Vale and League looks; the wall's great tower has none | `engine/buildmodels.js` `keep` |
| The great tower's rooms (hall, solar, chapel) | 5 | Not a part of the layout: the keep is one building and its window (the Hall) is its inside | `ui/` |

**The gate**

| Part | Ref | Today | Where it lives |
|---|---|---|---|
| Gatehouse and its towers | 2, 4, 5 | Built | `gate.gatehouse`, `greatgate`; `tower.gatetower` |
| Portcullis | 5 | Built: drawn raised, down when the gate is shut | `gfx/scenedraw.js` |
| Postern | 4 | Built | `gate.wicket`, `postern` |
| Machicolations over the gateway | 2 | **Missing** | |
| Drawbridge | 4, 5 | **Missing.** A fixed bridge crosses the moat | |
| Barbican | 4, 5 | **Missing.** Named as a gate type in `FORTIFICATIONS_DESIGN.md` §3 and as "later" in the castle's plan | |
| Watergate | 4 | **Missing.** A port city is open to its water on that side; nothing else opens to water | |

**Outside the wall**

| Part | Ref | Today | Where it lives |
|---|---|---|---|
| Moat | 2, 4, 5 | Built on the map and in the assault: water two tiles wide, all the way round. Not in the walked town (L1) | `MapPlan#ditch`, `TOWN_WALL.moat` |
| Dry ditch, scarp, bank | 4 | **Missing.** A fort's palisade stands on flat ground | |
| Motte | 4 | **Missing.** Two arrangements are named for it (fort B, castle D) but no mound is drawn under any ward | |
| Palisade | 4 | Built | `wall.palisade` |

**Inside the wall**

| Part | Ref | Today | Where it lives |
|---|---|---|---|
| Inner and outer ward (bailey) | 4, 5 | Built as walls on the map; the ground is not a court (L2) | `CastlePlan`, `WardWall` |
| Keep, hall | 4, 5 | Built, each culture its own | `engine/build-*.js` |
| Well | 4, 5 | Built: one in the court | `CASTLE_PLANS.*.nooks` |
| Smithy, granary, brewhouse, workshops | 4 | Built: the holding's own inner works | `INNER`, `world/lots.js` |
| Barracks | 4 | Half: the garrison's houses are cottages. The walked town draws a barracks where the holding recruits | `SETTLEMENT.model` (`data/scenes.js`) |
| Stable | 4 | Half: none on the map; the walked town draws one where the holding sells horses | as above |
| Chapel | 4, 5 | **Missing** in castles and forts. The model exists (`engine/buildmodels.js` `chapel`) | |
| Guard house, stores, kitchen | plan | **Missing** (L3) | |
| Cowshed | 4 | Built outside: the pasture's barn | `ESTATES` |

**In short.** The trace, the towers, the gatehouse, the walk and the moat match the references. Missing are the parts that give a castle its outline (batter, machicolations, turrets, the higher inner wall), the gate's outer works (drawbridge, barbican, watergate), the earthworks (motte, ditch), and the things that make a ward look lived in. And the walked town does not yet show what the map shows.

## 3. The design

The rules for all of it:
- **A part is a row or a field in a table**, never a special case: a wall's batter is a field of its `DEFENCES.wall` row, a barbican is a `DEFENCES.gate` row, a stair's kind is a row of `BATTLEMENTS.kinds`. A culture changes a part through its own style (`PX.registerDefenceStyle`), as today.
- **One plan, three views.** A part is laid once, in `MapPlan` (or `CastlePlan` for what stands in a ward), and the map, the walked town and the assault all draw it from there. L1 is the proof of why.
- **A look first, a rule only where a reference part has one job.** The rules are few, each one number in a table (§4).
- **Nothing is added to the economy.** New buildings are looks, as today's nooks.
- All numbers below are first numbers.

### 3.1 The walked town matches the map (L1)

**Built** (P1, 2026-12-12): `scene/maplayout.js` `WardLayout` (each `WardWall` on the walked town's grid, its pieces cut and named as the map's), its tiles shut and its gate a way through; `gfx/scenedraw.js` draws it with `DefenceArt` as the map does; `scene/battlements.js` `WallWalk` takes the wards' own beats (`WatchGround` on each ward wall), so stairs come to ward walls too (17 on seed 1's 9 holdings with a ward wall). The moat: `MapPlan#ditch`'s water and fill are water in the walked town, its bridges and spans decks. Tests: `tests/castleparts.js`.

The walked town's layout reads the same pieces the map and the assault read.
- **Ward walls.** `MapLayout` takes `WardWall.all(plan)`: their tiles shut, their gates open, their drums; `DefenceArt` draws them with the pictures the map already has. The inner ward's walk is walked like the curtain's (`WatchGround` already makes its beats; `WallWalk` takes them, and a stair against its north wall).
- **The moat.** The scene's edge grows to hold the moat's band (`TOWN_WALL.moat.width` tiles and one of bank). Its tiles are water (`S_WATER`), its bridges are decks (`S_PIER`); the way in is over the bridge.
- **Later parts** (barbican, drawbridge, watergate) come to the walked town with their own wave, by the same road.

### 3.2 The wall's section: batter, machicolations, turrets, the higher inner wall

**Batter.** The foot of a stone wall and of its towers slopes out (`parts-wall.png`, 4).
- Data: `batter:[high, out]` px on a wall's row. Stone wall `[5,2]`, great wall `[7,3]`. A tower and a gate tower take their wall's. A palisade has none (it gets a bank, §3.6).
- Drawn: on a face you see (a south face, a cut corner's, a tower's front) the lowest `high` px lean out `out` px, in the stone's next tone down, with a lit top edge where the slope ends. A round tower's foot flares. On a wall seen from above (east and west sides) its base is `out` px wider on the country side.
- In a moat the water's lap covers it (`MoatArt.laps`), so a moated wall shows only its top edge.
- Rule: none. It is the outline the references have.

**Machicolations: taken off** (built 2026-12-12; off the towers and then the gatehouses on 2026-12-28, the owner's marked picture of a gate: "remove those weird platform around tower"). Every tower and gatehouse goes straight up to its battlements; the 3D view keeps a course a px out under them, as every stone wall has. The recipe is gone with them (`engine/defmodels.js`).
- Rule, kept: a stone gatehouse has pitch holes in the roof of its passage (`holes:true` on `gate.gatehouse` and `gate.greatgate`; not the elves' nor the Horde's; not drawn). At such a gate the pitch reaches 36 px (28 elsewhere) and hurts half again as much: `SIEGE_FIGHT.pitch.holes:{r:36,hurt:1.5}`. A timber gate throws stones as before.

**Turrets.** Four small turrets on the corners of the great tower's top tier, standing clear above its parapet (`parts-wall.png`, 13).
- Data: `tower.great.turrets:[n, r, up]`, `[4,3,6]`: four, 3 px in radius, 6 px over the parapet.
- By culture, through its style: Vale, crenellated; the League, under teal cones; Karn, none (its great tower is a drum); Sylvan, slim spires; the Horde, horn posts.
- Rule: none.

**The inner curtain, a level higher** (L6; `parts-wall.png`, 11).
- Data: `CASTLE_PLANS.inner.rise` 4 px. A ward's own wall is drawn `rise` higher than its curtain (stone 22 to 26, great 26 to 30), its drums with it. A ring within a ring's inner ring and a city's citadel the same.
- Rule: none new. The inner ward is already the garrison's second line (`FORTIFICATIONS_DESIGN.md` §11).

**Built** (P2, 2026-12-12):
- Data: `batter` and `gallery` on `DEFENCES.wall` rows (stone `batter:[5,2]`; great `[7,3]`, `gallery:[12,2]`); `holes` on the gatehouse and the great gate; `turrets:[4,3,6]` on the great tower; `CASTLE_PLANS.inner.rise` 4. The cultures' styles (`engine/defmodels.js`): the League's batter `[4,2]`, Karn's `[8,3]`, none on the elves' or the Horde's, nor machicolations.
- The rise: `world/defences.js` `Defences` takes a ward's `rise` (`new Defences(lay, wall, cul, rise)`, from `WardWall` and `WardLayout`); its wall rows come back that much higher (`Defences#up`), so every reader (the pictures, the watch, the stairs, the fight) has it with no change of its own.
- Drawn: a wall tile (`gfx/scenedraw.js` `DefenceArt`) is its full tile up to the batter's height, its face over it set back by `out` on its country sides, its parapet and crest with it; the gallery's loops lit in its face between the slits. A tower's foot (`engine/defmodels.js` `batter`) a box or a drum `out` wider; its parapet on corbels with a dark band behind them (`top`, `corbels`); the great tower's turrets on its top tier's corners (`turrets`); a gatehouse's front and back out on corbels.
- Doors first: a tower with a door on the ground has no battered foot (it would stand before the sill), and no corbel hangs over a landing's bay, cut up through the tower over a walk door (`tests/townwalls.js` D9 holds).
- Not drawn yet: turrets in the other cultures' looks (spires, horn posts): their recipes have no top to stand them on.
- **The main gate** (2026-12-28; the owner, of a postern at the end of a footbridge: "Is this the main gate? Make sure the main gate is big enough and not blocked by environment or landscape"). One look tells a main gate from a small one:
  - Its opening is 28 px wide on the plan, a postern's or a wicket's 14 (they were 18 to 24 against 14 and 15). That is all its one tile takes: the ring's tiles, its roads and a siege's ground stay as they were. It is taller too: 44 px in a gatehouse, 50 in a great gate, 30 in a timber one (`DEFENCES.gate` `arch`, `rise`).
  - Its two towers stand back from the way by as far as they stand out of the wall (`DefenceArt.fit` `dx`, `dy`), so none covers the opening. The lane men and riders walk is as wide as the opening (`gateLanes`): 13 px of the map, 8 before.
  - Its front (`gfx/portals3d.js` `front`): a second ring of stone round the arch, in its people's own arch and stones (round in the Vale, flat with runes in Karn, pointed for the elves, a low arch with a teal keystone in the League, a timber lintel under horns for the Horde), and the holder's banner over it. No corbels and no steps.
  - Its bridge over a moat is a cart's, 28 px of plank; a postern's stays a footbridge, 20 (`SETTLE_ART.moat` `road`, `deck`).
  - Where it stands: doc/CASTLE_LAYOUT_DESIGN.md, "The way out of a main gate". Tests: `castlelook`.
- **Taller, with shaped faces** (2026-12-26, the owner: "current castle looks so flat"; `BUILDINGS_DESIGN.md` §2.13): the walks went from 13, 16, 22 and 26 px to 20, 26, 36 and 44 (palisade, outer, stone, great); the batters to `[8,2]` and `[10,3]`, the great wall's gallery to `[20,2]`. The numbers above are those of 2026-12-12; `data/defences.js` has today's.
- The pitch rule: `battle/ringworks.js` marks a gate with pitch holes (`g.holes`), `battle/siegeworks.js` `pitchStep` uses `SIEGE_FIGHT.pitch.holes` at it.
- The gallery (`CASTLE_LINES_LEVELS_DESIGN.md` §4): `RingWorks#galleries` (loops along the curtain's stretches, rooms behind them like a tower's slit's), `WallGarrison#place` puts a third of the shooters there on your side (`WALL_GARRISON.gallery` 1.5), unseen; they fall back with their stretch.
- Tests: `tests/castleparts.js` (the rise, the rows by culture, the recipes' boxes), `tests/ringfight.js` (the pitch's reach, the gallery manned).

### 3.3 The gate: drawbridge, barbican, watergate

**Drawbridge** (`parts-plan.png`, 2).
- Where: a moated holding's gatehouse. The tile of its bridge next to the gate is the drawbridge; the rest of the bridge stays fixed.
- Data: `TOWN_WALL.moat.draw:{span:1,fill:1}`.
- Drawn: down, planks and two chains up to the gatehouse's face. Raised, it stands against the gateway and the tile is water.
- When it is raised: while the holding is besieged. Then no one crosses there on the map, as with any moat tile.
- Rule in a siege: a ram cannot reach the gate until the besieger has filled the gap. Making the ram takes `fill` day more.
- A postern over a moat has a plank footbridge, taken in when the holding is besieged.

**Barbican** (`parts-plan.png`, 1).
- What: an outer gate before the gatehouse, joined to it by two short walls. The space between is the neck.
- Where: the gate on the greater road of a holding with great walls, by a hash of its place under a share (as the moat is chosen): `TOWN_WALL.barbican:{wall:3,share:.5,deep:3}`. Only where `deep` tiles before the gate (beyond its moat, if it has one) are dry, level, and free of lots and of a river's bridge. With a moat it stands on the far bank, and the drawbridge lies between it and the gatehouse.
- Data: a `DEFENCES.gate` row, `barbican:{n:'Barbican',look:'house',rise:10,arch:[20,24],leaf:[10,14],neck:[3,3]}`. Its pieces are named like the rest: `gB` the outer gate, `B1` and `B2` the neck's walls.
- Laid in `MapPlan`, outside its ring. The road already runs straight through a gate, so it runs through the neck. Lots and other roads keep off its tiles.
- Rule in the assault: a ram must break two gates, the outer one at `SIEGE_WALL.hp` × .6. Men in the neck stand in the firing cones of the two neck walls and the gatehouse; no new rule is needed for that.

**Watergate** (`parts-plan.png`, 15).
- What: a low arch in the curtain at the water, a grille in it, a quay of two tiles before it.
- Where: one a holding at most. Where its moat meets a river or a lake (`MapPlan#ditch` already joins them there, `moat.join`), or where its curtain runs along open water (a water castle; a port's side that is walled).
- Data: a `DEFENCES.gate` row, `watergate:{n:'Watergate',look:'house',rise:4,arch:[14,12],grille:true,quay:[2,1]}`.
- Not a way in on foot: water lies before it.
- Rule: a besieged holding with a watergate on a river, a lake or the sea is not wholly shut. `SIEGE_SHUT` gains `water:.5`: it still makes half its yield (a quarter today), and its stores run down at half the rate.
- Later, with boats: a way out by night.

### 3.4 Stairs: three kinds, so every walk has a way up (L7)

The view looks north, so a flight can only be seen in some places. Each kind fits one.

| Kind | Where | What it is | Status |
|---|---|---|---|
| `along` | Against the court side of a north wall | A stone flight built along the wall, the walk's rail open at its head (reference 1) | Built 2026-12-12 |
| `up` | Against the court side of an east or west wall | A flight that rises northward along the wall to a landing at the walk, a handrail on its court side (reference 6) | Designed |
| `tower` | Any tower with a door on the court's ground and a door on the walk | You go in at one door and come out at the other. This serves south walls, whose court side is hidden behind the wall | Designed |

- Data: `BATTLEMENTS.kinds:{along:{...today's numbers}, up:{wide:10,rise:5,land:[10,8],rail:[5,6]}, tower:{fade:.35}}`. `land` is the landing's width and depth in px; `rail` is a post's height and the gap between posts.
- **Material**: stone where the wall is stone; timber on posts for a palisade and for timber cultures, as today. A timber flight of any kind gets the handrail and, at its head, a landing of boards on posts.
- **The tower stair**: E at the tower's ground door ("Up the tower"), a short fade (`fade` seconds), and you stand at its walk door. The same down.
- **How many**: as today, one for each stretch of walk about `BATTLEMENTS.every` px, the kind chosen by the side the wall is on.
- **On the map**: the same flights are drawn (a picture only; you climb in the walked town).

**Built on the world map** (2026-12-27; the owner: "Make sure paths on walls are walkable and accessible via stairs or buildings e.g. guardhouse"). The walked town these three kinds were drawn for is gone (2026-12-19), so the map has its own:

- **Stairs** (`world/wallstairs.js` `WallStairs`, `WallFlight`; numbers `WALL_STAIRS`). A flight along the court side of its wall to a landing, or straight up to the walk where there is no room along it. Stone with a stone wall, timber on posts with a palisade. The walk's rail is open at its head. Each joined length of walk gets its first by a gate, then one wherever the nearest is `every` half tiles off, its best places first. Never on a lot, a road, a gate's way, water or a cut corner.
- **Doors.** A gate's towers have a door at their foot on the court's side, where that ground is open. A tower's walk doors were there.
- **One set for all.** The pictures, the 3D models, the obstacles (`Footings`), a siege's men (`battle/ringworks.js`) and you use the same flights and doors.
- **You go up** (`world/wallwalk.js` `WallWays`, `WallWalk`; numbers `WALL_WALK`). Tap the walk, a stair or an open tower's top. Your band goes to the foot of the soonest way up and waits there with your mount. You climb on foot and walk where the sentries do, through the towers by their doors and over the gatehouses. Tap the ground, or give any order, and you come down by the way nearest to it, then the order goes on. A sentry up there with you is met where he stands. On a tower's top its archer stands in behind the battlement (`WALL_WATCH.inset`) and you beside him. Not on the walls of a holding that is hostile, shut, under siege or whose gate refuses you. A fight, a camp or a stay takes you off them at once. None of it is saved.
- **Tests:** `tests/wallways.js` (every walk of every walled holding reached from the ground; the stairs on clear ground; you up, along, down and on, with no jump; on a tower's top all behind its battlement; your model as high as the stone at any tilt).

### 3.5 The wards: a court, and what stands in it (L2, L3)

**The court cleared.** Inside a planned curtain no tree, bush or rock of the land is drawn, as none is drawn under a wall today (`TownWall`'s keep-off, `gfx/worldterrain.js`). The plan's court (`CastlePlan`'s `court`) is packed earth in its climate's tone, fading to grass at its edges. A Sylvan holding keeps its trees: they are its look. The tiles themselves do not change.

**The slots filled.** These are small buildings with no estate behind them: a look, like the well. Each is a 2 by 2 lot the plan places (`CastlePlan#slot`).

| Building | Model | Its place | Who gets it |
|---|---|---|---|
| Chapel | `chapel` (exists) | In the inner ward; with one ward, beside the hall | Castles; a city has its own on the market square |
| Stable | `stable` (exists, `PX.planKit.stable`) | Against the curtain, on the gate's side | Castles and forts |
| Guard house | new: a small stone lodge, a brazier at its door | Just inside the gatehouse | Castles and forts |
| Stores | `granary` (exists) | Against the back wall | Castles |
| Barracks | `longhouse` (exists) | The first two houses a castle or fort has are drawn as barracks | Castles and forts |
| A second well | the nook | In the inner ward | Castles with two wards |

- A holding with fewer free slots than buildings leaves the last of this list out. Nothing is put outside the walls for them.
- **The walked town's services use them.** Today the walked town draws a barracks, stable, temple and stores of its own (`SETTLEMENT.model`). With the slots it puts each service in its slot's building, so the captain stands at the barracks you saw on the map.

### 3.6 The earthworks: the motte, and a fort's ditch and bank

**The motte** (`parts-plan.png`, 17 and 19).
- Where: the keep's ward of a Motte and bailey fort (B) and of a Shell on a mound castle (D).
- Data: `CASTLE_PLANS.mound:{rise:6,skirt:1}`.
- Drawn: the ward's ground stands `rise` px higher, with a sloping bank `skirt` tile wide round it, earth on its face and the ward's ground on top. Its wall and its keep are lifted with it, by the lift a mountain's edge already gives a wall (`TownWall.lifts`). A plank stair climbs the bank at the ward's gate.
- Rule: none (the layout's design says the same: "drawn; no height rule").
- Seed 1 has neither arrangement (L5); the suites' other worlds do.

**Ditch and bank** (`parts-plan.png`, 18).
- Where: a palisade's ring, by a hash under a share: `TOWN_WALL.ditch:{wall:1,share:.6,width:1}`.
- Drawn: a dry ditch a tile wide round the palisade, dark earth with a lit far lip; the palisade stands on a bank (`wall.palisade.bank:[4,3]` px high and out); a plank bridge before each gate.
- Laid by the moat's own code (`MapPlan#ditch`) with `dry:true`.
- Rule: on the map the gate is reached by its bridge, as with a moat. In the assault it is crossed on foot at .6 of a man's speed, and raising a ladder beyond it takes 8 s (5 today).
- **Built for the hillfort** (2026-12-12; `doc/CASTLE_LINES_LEVELS_DESIGN.md` §2.10): `TOWN_WALL.ditch:{width:1}`, dug where a line's kit asks for one (`DEFENCES.kits.bank` `ditch`), laid by `MapPlan#ditch` with `dry:true`, drawn by `MoatArt.ditch`; in the assault crossed as a marsh is (foot .7), the ladder's time unchanged. Every palisade's, by a hash, is still P4's.

### 3.7 Left as they are

- **Hoarding along a stretch**, stakes, the brazier, bell, ballista, mangonel and cauldron: mounted defences, designed in `FORTIFICATIONS_DESIGN.md` §3, waiting for the Fortification page.
- **The keep's rooms** (reference 5: great hall, solar, chapel): the keep stays one building; its rooms are its window's choices.
- **Arrow loops in merlons**: too small to draw at this size.
- **The cowshed**: it is the pasture's barn, outside.

## 4. Rules in a siege, in one table

| Part | Rule | Number |
|---|---|---|
| Batter, turrets, the higher inner wall, the motte, the court's buildings | None: a look | |
| Pitch holes (machicolations until 2026-12-28) | Pitch at a gate with them reaches farther and hurts more | `SIEGE_FIGHT.pitch.holes:{r:36,hurt:1.5}` |
| Drawbridge | Raised while besieged; the ram takes a day more | `TOWN_WALL.moat.draw.fill` 1 |
| Barbican | Two gates to break; the neck is shot from three pieces | outer gate `SIEGE_WALL.hp` × .6 |
| Watergate | A besieged holding on open water still makes half its yield, and its stores last twice as long | `SIEGE_SHUT.water` .5 |
| Ditch | Crossed slowly; ladders take longer | speed × .6; `ladder.raise` 8 s |

## 5. By culture

The same parts; each culture's style says how its own look (`PX.registerDefenceStyle`).

| Culture | Batter | Machicolations | Turrets | Stairs | Gate works | Earthworks |
|---|---|---|---|---|---|---|
| Vale Crown | Stone, as designed | Gatehouse; all towers at great walls | Crenellated | Stone | Barbican, drawbridge | Motte for its forts |
| Salt League | White stone, a lower one `[4,2]` | Gatehouse only (its towers are roofed) | Under teal cones | Stone | Watergate first; drawbridge | None |
| Karn Clans | A tall one `[8,3]`, as if cut from the rock | Gatehouse and drums | None | Granite | Barbican as a rock-walled neck | None |
| Sylvan Court | None: roots flare at the foot | None: a leaf-roofed gallery instead | Slim spires | Timber (its own woods) | A living arch; no barbican | Ringwork's bank |
| Ashgor Horde | None (timber) | None: its hoarded galleries | Horn posts | Timber with rails | Stakes before the gate | Ditch and bank at every fort |

## 6. Build order

Five waves. Each is drawn and tested on its own; an earlier one does not need a later one.

| Wave | What | Files it touches most | Fingerprints |
|---|---|---|---|
| P1 | **Built.** **The walked town matches the map**: ward walls, the citadel's wall, the moat and its bridge (§3.1) | `scene/maplayout.js`, `scene/battlements.js`, `gfx/scenedraw.js` | None expected: scenes are in no fingerprint |
| P2 | **Built.** **The wall's section**: batter, machicolations with the pitch rule, turrets, the inner wall's rise (§3.2) | `data/defences.js`, `engine/defmodels.js`, `gfx/scenedraw.js` `DefenceArt`, `battle/siegeworks.js` | World: none (the tests keep walls off). The pitch rule: the siege suites checked |
| P3 | **Stairs**: the `up` flight with its landing and rail, the tower stair, stairs drawn on the map (§3.4) | `scene/battlements.js`, `data/scenes.js`, `world/townwalls.js` | None expected |
| P4 | **The wards**: the court cleared, the slots filled, the motte, the ditch and bank; first, why five holdings have no plan (§3.5, §3.6, L4) | `world/castleplan.js`, `world/lots.js`, `data/castleplans.js`, `world/mapplan.js`, `gfx/worldterrain.js` | `worldprint` values that read lots move: re-recorded, each with its reason |
| P5 | **The gate's outer works**: drawbridge, barbican, watergate, each with its rule (§3.3) | `world/mapplan.js`, `data/defences.js`, `engine/defmodels.js`, `battle/ringworks.js`, `world/siege.js`, `world/economy.js` | `worldprint` if a road or lot moves at a barbican; the siege suites |

Recommended first: **P1**, because it mends something that is wrong today (you see an inner wall on the map and it is gone when you walk in), then **P2**, which changes how every castle looks for the least code.

## 7. Tests

A suite `castleparts`, growing a wave at a time, in the kit's style:
- P1: in every holding with a ward wall, the walked town has that wall's tiles shut and its gate open, and the keep is reached from the gatehouse; a moated holding's walked town has water outside its curtain and a deck before each gate.
- P2: a stone wall's picture is wider at its foot than at its walk by its batter; a gatehouse's parapet stands out by its `mach`; pitch over a machicolated gate reaches `r`; no part on a palisade.
- P3: every stretch of walk about `every` px long has a way up; an `up` flight's landing is at the walk's height; the tower stair puts you at the walk door and back.
- P4: no tree inside a planned curtain except a Sylvan one; each castle has its chapel, stable and guard house where it has slots; the mound lifts its ward's wall and keep by `rise`.
- P5: a raised drawbridge shuts the gate's tile on the map; a barbican's neck is free of lots and its road runs straight through; a watergate has water before it; each rule's number is read from its table.

## 8. Questions for the owner

1. **Which wave first.** Recommended: P1, then P2 (§6).
2. **Rules or looks.** This design gives a rule to four parts only (machicolations, drawbridge, barbican, watergate) and leaves the rest as looks. The other choice is looks only for all, which is less work in P5.
3. **How many barbicans.** Recommended: half the great-walled main gates (`share` .5), so a barbican marks a strong place. The other choice is every one.
4. **Trees in the wards.** Recommended: cleared, except in Sylvan holdings. The other choice is to keep a few as an orchard by the chapel.
