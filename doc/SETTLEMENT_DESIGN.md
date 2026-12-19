# Settlement maps: design

Status: **built, first version** (2026-12-05; the owner, on the three scales of a world (the map, the country round you, the place you stand in): "can you show me with example like picture or draft drawings?", then "Can you do it"). Tests: `tests/scenes.js`, `tests/maplayout.js`; what an assault leaves, `tests/ringfight.js`. 2026-12-10: the assault on the plan (§4) is gone; every siege is the fight on the map at the holding's ring (one siege battle, the owner: "make sure that the seige is only have one battle version so we dont have to make changes to all"). A walled holding's plan is now read off the world map (§5a). The look (§3a) is the same day's second pass, after the owner sent a painted castle town: "Why cant you make something like this".

2026-12-19: **the walked town is removed** (the owner: "Walk the street system should be removed"). There is no walking in a holding any more: §2, §3 and §5a's layouts and walking (`SettlementLayout`, `MapLayout`, `WardLayout`, `scene/`, `data/scenes.js`, `tests/scenes.js`, `tests/maplayout.js`) are gone and are kept here as history. What lives on: the wall's pictures (`DefenceArt`, `MoatArt`, now `gfx/defenceart.js`), the scars an assault leaves (§5, `Scars`, now `world/scars.js`), the ring's shapes (`TRACES`, `world/trace.js`) and the numbers (`SETTLEMENT`, `SETTLE_ART`, `WALL_DRESS`, now `data/settlement.js`), all drawn on the map (`world/mapplan.js`, `world/townwalls.js`). The priest moved into the town window's Temple (`ui/town.js`).

**Readers:** the owner, and the agents who build on it.

**Words used here:**
- A **plan** is a holding's own map: its wall, gates, streets, square, keep and houses, in tiles of 16 px (`SettlementLayout`).
- A **side** is one of N, E, S, W: the side of the plan a gate is on, and the side of the holding you stand on in the world.
- A **scar** is what an assault left on a holding: its gate broken, stretches of its wall brought down (`Scars`).

## 1. The idea

Every holding has one plan, made once from its seed. You walk that plan in peace and storm that same plan in a siege, so the gate you rode in by is the gate you break, and the square you bought bread in is where its standard flies.

| Scale | What it is | Where |
|---|---|---|
| The world | Holdings, roads, armies, days | The map, as before |
| The plan | One holding's streets, 26 to 52 tiles a side, and 6 tiles of country round it | `scene/settlement.js` |
| The fight | On the map itself, at the holding's ring (since 2026-12-10; was the plan turned so the stormed gate faces west) | `battle/ringworks.js` |

## 2. The plan (`SettlementLayout`)

| Part | As built |
|---|---|
| Size | By kind (`SETTLEMENT.size`): hamlet 26, village 30, fort 28, castle 38, town 42, city 52 tiles a side |
| Gates | On the sides the world's roads leave by, great roads first, 3 at most (`SettlementLayout.sides`). One of N, E, W is kept free for the keep. A port has no east gate (the sea is there). No road: one gate, south |
| The wall | A ring on every side with cut corners (fort 3, castle 5, city 7 tiles), a tower at each corner and beside each gate. A holding with no wall has the same streets and open edges |
| Streets | From each gate to the square in the middle |
| The keep | The hall of its kind (longhouse, village hall, keep, citadel) against a side with no gate |
| Buildings | The holding's own: barracks, stable, tavern, smithy, temple, stores, each only where the holding has that service; then houses by its people. Each is the engine's model in the holding's culture, its door on a street |
| Round it | Market stalls and a well in the square, a rural holding's fields, a pier and sea at a port |
| The country | `SETTLEMENT.land` (6) tiles on every side of the core: open ground you can walk, a road on from each gate to the edge, trees in groves (`wood`), kept off the ring and the roads |
| Behind a south wall | Nothing is built within `deep` (3) rows north of a south wall: the wall's picture stands over them |
| Kept | One plan a holding (`SettlementLayout.of`), made again only if its kind, wall, houses or roads change |

## 3. Walking it

- The town panel's **Walk the streets** takes you in at the gate on the side of the holding you stand on (`sceneSide`); standing on its tile, at its main gate.
- Walk out through a gate and down its road to the edge: you are back on the world map on that side, 3 to 8 tiles off (`sceneOutAt`). You may also walk round the walls outside. The bottom bar's Back returns to the panel as before.
- In by a south gate you stand `deep` rows in, clear of its gatehouse; the gate's guards too.
- Keepers stand at their doors, a merchant at the first stall, lords by the hall, two guards inside every gate, folk on the streets. Talk, trade and saving are the scene's own, unchanged.

## 3a. How it is drawn (`gfx/scenedraw.js`, `SETTLE_ART`; the walls' numbers in `data/defences.js` `DEFENCES`)

| Part | As built |
|---|---|
| Walls | The engine's models (`PX.model`, the buildings' own renderer): a wall-walk 22 px up (great walls 26, a palisade 13), merlons on its outer edge, its face seen from the south. A palisade: stakes with their points and a plank walk |
| Towers | One on each of the plan's, standing 4 px out of the wall and 9 to 11 px over it; a palisade's are log towers under roofs |
| Gates | Drawn in parts, each by its own ground line (2026-12-06; `doc/HOLDING_VARIANTS_DESIGN.md` §3). North and south: a gatehouse, its arch a hole you walk through under the raised portcullis, the holder's banners on the two towers beside it. East and west: seen from the side, a door open outward at each jamb, a walk across over you, the holder's banner out from its one tower (the tower south of it is left out: it would hide the way; the wall's end there is drawn thin while you stand in the way) |
| Depth | Every wall tile, tower and gatehouse is a piece drawn with the people by the ground line it stands on (`DefenceArt`, once `RingArt`; `S.props`): a wall south of you hides you, one north of you stands behind you. Trees and the well stand the same way |
| Cost | A model's cost is its picture's area: the whole ring as one model took a second for a city. So a wall tile's model is built with its eight neighbours and only its own pixels kept, one for each kind of tile, shared by every holding of that stone (`DefenceArt.kept`: about 36 kinds). Measured here: a city paints in 0.35 to 0.45 s once the kinds exist, the first walled holding of a session in about 0.9 s, coming back in 0.1 s; a frame 0.2 ms |
| Ground | Painted a pixel at a time (`sceneGround`): grass in soft patches; inside the ring packed earth by the streets and buildings; streets cobbled in a walled place or a town, dirt in a village and on the roads outside |
| Buildings | The same models, now drawn finer (`detail`) instead of pixel-doubled, so their pixels match the walls' and the trees'; their shadows shaded, not solid |
| Trees | The battlefield's 32 px trees of the climate, standing |
| Watch | Sentries on the wall-walk (`SETTLE_ART.sentry`) |
| No walls | A fence of posts and rails |

## 4. The assault on it (`SiegePlan`; gone 2026-12-10)

**2026-12-10:** gone, with `SETTLEMENT.siege`, `approach`, `slack`, `court` and `tests/settlementsiege.js` (one siege battle, the owner: "make sure that the seige is only have one battle version so we dont have to make changes to all"). A siege is the fight on the map at the ring (`doc/HOLDING_VARIANTS_DESIGN.md` §6). As it was:

The straight wall's rules stay (ladders, the ram, engines, sections, towers, stairs, the standard, the defenders' posts, the AI): the plan is turned so the gate you storm faces west, and the wall you fight at is that side of the ring.

| Part | As built |
|---|---|
| Which gate | The side you camped on (`sceneSide`); told in the text ("at its south gate") |
| The field | `approach` (32) cells of open ground, the wall, then the whole plan behind it: a fort about 976 px wide, a castle 1136, a town 1200, a city 1360; as tall as the plan plus the battle bars |
| Inside | Every building of the plan blocks its own cells; streets and the square are open; the standard flies in the square, its court `SETTLEMENT.court` px |
| The other sides | Rock: the ring's other three sides and all outside them. No way round |
| Switch | `SETTLEMENT.siege`. Off in the test harness, so older suites keep the open yard; `tests/settlementsiege.js` turns it on |

**Measured before building** (this container, a battle step): the cost follows the number of men, not the field's size. 120 men 1.5 to 1.9 ms, 240 about 3.0, 400 about 5.6; at a quarter of the speed 6.5 to 8.8, about 13, and 25 to 28 ms. So a city's field is its plan's size and no smaller.

## 5. Damage that stays (`Scars`)

| Part | As built |
|---|---|
| Written | When the gate breaks and when a stretch of wall comes down or is battered (`battle/ringworks.js` `unbar`, `fall`, `dent`): `t.scar={side,gate,holes,day}`. One side is remembered, the newest stormed; `holes` 3 at most |
| Mended | After `SETTLEMENT.scar.days` (14) days |
| Told | On the holding's page: "Its west gate lies broken and its west wall is breached in 2 places: mended by day 15." |
| Drawn | In its streets: splinters in the broken gate, rubble on the breached wall |
| Felt | Stormed again before it is mended: the broken gate open and the breach down as the fight begins, a battered stretch battered still (`RingWorks#scarred`; the straight wall's .35 and .4 went with it, 2026-12-10) |
| Saved | With the holding (`Holding.saveRec` `sc`); no migration, an old save has none |

## 5a. A walled holding: the map's own plan (`MapLayout`)

The owner, 2026-12-05: "the siege should work using the same location (separated map is fine but all detail should be the same, as well as outcome)". A holding with walls on the world map (19 of 49 on seed 1) is walked and stormed on a plan read off the map (`scene/maplayout.js` `MapLayout`, `MAP_PLAN`), not on a plan laid out afresh. `SettlementLayout.of(t)` returns it; both are a `HoldingPlan`, which holds what the scene and `SiegePlan` read.

- **The plan** is the holding's place on the map at twice the size: the map's ring (`MapPlan`), its water, rock, woods and roads, and the holding's own lots as buildings, drawn as the map draws them.
- **Walking it:** in by the way nearest where you stand on the map, out onto the map's own tile.
- **The assault:** was the side of the nearest way in that leads to the hall, on this plan; since 2026-12-06 a fight on the map at the ring, and only that since 2026-12-10.
- **Scars** are noted by the map's tiles, so one breach shows on the map, in the streets and in the next assault.

`doc/FORTIFICATIONS_DESIGN.md` §7 "One place" has the detail, what was measured of gates and paths, and what the assault does not copy. The tests' harness keeps the map's walls off, so §2 to §5 and their suites are of `SettlementLayout`, which every holding with no walls still uses.

## 6. Left

- **More style, layouts and upgrades a piece at a time:** `doc/FORTIFICATIONS_DESIGN.md` (the owner, 2026-12-05: "each wall or door may have upgrades in the future"). Built: the ring is cut into pieces (stretches, towers, gates), each with a type of one table (`SettlementLayout#pieces`, `Defences`, `DEFENCES`); each culture builds its walls, towers and gates its own way (`DEFENCE_STYLE`), and every walled holding has one great tower with the holder's standard. Layouts (`scene/trace.js` `TRACES`, `STREETS`; `SETTLEMENT.trace`): forts and castles are tight square yards with a tower at each corner and mid-side, their culture's hall across from the main gate, a bent dirt path and a dressed yard (`SETTLE_YARD`); Ashgor's and most of the elves' places are round; a port has no wall on its water. The walls stand on the world map too, fitted round each holding's real buildings, with gates where the roads cross (`world/mapplan.js` `MapPlan`), and a walled holding's own map and siege are read off that ring (§5a); a holding with no walls keeps a plan of its own. Upgrades are not built.
- **The look, against the owner's picture:** no river or moat beside it; the keep is the engine's keep at 3 times its size, not a great hall across the back; no garden plots, crates or ladders against the walls; (the siege's own field, which painted the other sides' walls flat, is gone: 2026-12-10).
- **First entry of a session** paints the wall kinds (0.9 s here, more on a phone): not yet warmed while the panel is open.
- **The stormed wall is straight.** The ring's cut corners show on the other sides only.
- **Lords' sieges write no scars**; only a fight you are in does.
- **No burnt houses**, and the defenders do not fall back street by street: they hold their posts and the square as before.
- **The battle lab's siege** keeps the open yard.
- **The panel is still the way in.** Riding onto a holding opens its panel; the streets are one press further. Entering straight onto the streets is the owner's to choose.
