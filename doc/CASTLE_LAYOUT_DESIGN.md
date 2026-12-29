# Castle layouts: design

Status: **designed, not built** (2026-12-07; the owner: "Now recheck and redesign all and make it like a real castle layout. Design and plan first."; then, of the first plans: "Can you have more layout variations? Not just fix to a perfect shapes", §4). **Step 1 is built** (2026-12-07; the owner: "Yes, go with your recommendations and build step 1"): few gates, the other roads led round, towers at even spacing (§7). **Step 2 is built** (2026-12-07; the owner: "Yes go with 2"): sides into runs, a corner cut along a bank, a wall stepped round water or rock (§7). **Step 3 is built** (2026-12-07; the owner: "Please complete 3 as well"): a fort's and a castle's plan, arrangement A, with the seed's hand (§7). **Step 4 is built**, and **step 5's first half** (2026-12-08; the owner: "Ok go step 4, 5 and 6"): a castle's keep in its own walled ward; how an arrangement is chosen, and four of them (§7). **Step 6 is built** (2026-12-08): a city's plan, rows A, C and E, on any world since round 3 (§7). **Step 5's second half is built** (2026-12-08): joined wards and open sides; castle B, C and D and fort B in use, castle E and fort D built but not in use (§7). **The mountains** (doc/MOUNTAINS_DESIGN.md) are built too, and castles and cities are planned on any world. Steps 7 and 8 are not built. **Added: a keep at the edge only with its back covered** (2026-12-08; the owner: "for the layout that has a castle at the edge, normally they have mountains cover their back, other wise it is useless the place the strategic building at the edge right?"; §4.4 rule 0, step 5c in §7). **Step 5c is built** (2026-12-08; the owner: "Go with your recommendations"), but for a city's citadel in the middle (§7).

**Readers:** the owner, and the agents who build on it. It builds on `doc/FORTIFICATIONS_DESIGN.md`: the pieces, the types table, the cultures' styles, the moat and the siege on the map's own ring all stay. This design changes where things stand.

**Pictures:** `doc/concepts/castle-layout/`: today (`today-castle.jpg`, `today-city.jpg`), each kind's first plan in full (`plan-fort.png`, `plan-castle.png`, `plan-city.png`), the variations (`variants-castle.png`, `variants-fort.png`, `variants-city.png`, `variants-seeds.png`) and how it is built (`architecture.png`).

**Words used here:**
- The **curtain** is a holding's outer wall.
- A **ward** is a walled yard. A castle has an outer ward and an inner ward.
- The **keep** is the lord's great tower, the last place to fall. A city's is its citadel, a fort's its hall.
- A **gatehouse** is the main gate between two towers. A **postern** is a small back door, high enough for a rider (2026-12-27, `DEFENCES.rider`).
- The **court** is a ward's open middle.
- A **slot** is a place in the plan where one building stands.
- The **front** is the side the main gate is on.
- An **arrangement** is which wards a holding has and how they are joined.

## 1. The recheck

Measured on seed 1, all 19 walled holdings (5 cities, 9 castles, 5 forts), with the probe `tests/zzwhole.js` (not committed).

| Fault | Measured | A real castle |
|---|---|---|
| Too many gates | 62 gates on 19 rings. Highmoor and Dunrak 6 each, Skullrock and Ashford 5; 10 of the 14 castles and forts have 3 or more | One gatehouse and a postern |
| The keep is loose in the yard | It stands a little north of the middle, with open ground all round, in no ward of its own. A castle's keep is 4 tiles wide in a yard of 16 to 24 | At the back, farthest from the gate, in its own ward |
| The keep does not stand out | On the map the wall's towers stand as tall as the keep (`today-castle.jpg`) | The tallest thing in the castle |
| Buildings scattered | Each smithy, granary and house took the nearest free tile round the centre | Against the inside of the curtain, round an open court |
| A village's buildings | A castle's houses are cottages and town houses | Barracks, stable, chapel, guard house |
| Works inside the walls | At 10 of 19 holdings a farm, pasture, lumber camp, quarry or mine is inside the ring | Outside, along the road |
| Water inside | A river runs through Ashford round its citadel; Dunrak has a stream and a pond in its yard | Outside, as the moat |
| Paths every way | Each work outside has its own track, and each track its own gate | One way in, bent |
| Uneven towers | Towers stand where gates and wall ends fell: 8 to 17 on a castle, 9 to 12 on a fort | Every corner, a pair at the gate, the rest at even spacing |
| A city is a meadow | Ashford's 16 houses are dotted over 33 by 26 tiles with no street between them; its market is a few stalls to one side | Streets from the gates to a square, houses in rows |

**The cause** is the order things are made in. Today the buildings are scattered first, then the wall is fitted round whatever stands (`MapPlan`), and a gate is cut wherever a road happens to cross it. A real castle is planned the other way round.

## 2. The rules

Every plan below follows these.

1. **The plan comes first.** The wall, the gates, the keep's place and each building's place come from one plan. Buildings are put into the plan; the wall is not fitted to them.
2. **One gatehouse** for a fort or a castle, on the side of its greater road. **One postern** at most. A city has a gate for each great road, 4 at most.
3. **A road that would cross the wall elsewhere is led round** outside to the gate. A work's track joins the road before the gate.
4. **The keep at the back**, in the ward farthest from the gate.
5. **A bent way in:** from the gate to the keep's door there is no straight line.
6. **Buildings against the curtain**, round an open court. The court is kept free: it is where parties muster.
7. **Towers:** every corner, a pair at each gate, then no stretch of wall longer than 9 tiles (`TOWN_WALL.span`, new).
8. **Works and water outside.** Farms, pastures, lumber camps, quarries and mines stand outside the walls. No water inside a ward; a river beside it is its moat (today's rule, kept).

Two limits come from the camera, which looks from the south:
- Every building's door faces south. So an inner ward's gate is on the side that faces the court, not always on its south.
- A wall hides the tile north of it. So a slot against a south wall stands a tile off it (today's `TOWN_WALL.pad` does the same).

## 3. The plans

These three are each kind's first arrangement, drawn in full. They are not the only shape a holding takes: §4 gives the others, and how the seed and the land change each one. Sizes are tiles inside the curtain, and are the middle of a range. Each plan is shown with its front to the south; in the world it is turned and mirrored to suit the land and the road (§6).

### A fort: one ward of timber (`plan-fort.png`)

- **Size:** 12 by 12 (today's rings: 13 by 13 to 20 by 19).
- **Gate:** one timber gatehouse toward the road.
- **Hall:** at the back, across from the gate, on a low mound (drawn; no height rule). The mound is not drawn yet: `doc/CASTLE_PARTS_DESIGN.md` §3.6.
- **Towers:** 6: four corners and the gate's pair. The lookout is the back corner by the hall.
- **Slots against the palisade:** forge, granary, brewhouse, two barracks, a stable.
- **Court:** a drill yard with the well.
- **Later:** a ditch and stakes outside (the moat's code).

### A castle: two wards (`plan-castle.png`)

- **Size:** 16 by 18 (today's rings: 16 by 16 to 24 by 25).
- **Outer ward:** the gatehouse on the front, its bridge over the moat. Slots against the curtain: stable, smithy, two barracks, granary, stores, brewhouse and kitchen, guard house. An open court with a well.
- **Inner ward:** 8 by 8 at a back corner. The curtain is two of its sides; its own wall is the other two, with drum towers where the walls meet. Inside: the keep, a chapel, a well.
- **The way in:** gatehouse, across the court, inner gate, keep's door. Two bends.
- **Postern:** a small door in the back wall, away from the gatehouse. No road, no gatehouse, shut in a siege.
- **Towers:** 4 corners, the gate's pair, 3 drums, and one or two on each long side: about 13, evenly spaced.
- **Outside:** the farm, lumber camp and quarry along the road before the gate.
- **Later, with great walls:** a barbican before the gatehouse. Designed, with the drawbridge and the watergate: `doc/CASTLE_PARTS_DESIGN.md` §3.3.

### A city: a walled town with its citadel at a corner (`plan-city.png`)

- **Size:** about 28 by 24, corners cut (today's rings: 26 by 24 to 35 by 28).
- **Gates:** one for each great road, 4 at most. Lesser roads and tracks join a great road outside.
- **Citadel ward:** about 11 by 10 at a back corner, with its own wall and gate toward the town.
- **Market square:** where the streets from the gates meet. The market hall and a chapel stand on it.
- **Houses:** in rows fronting the streets, two deep at most. A lane inside the wall is kept clear.
- **Craft row:** smithy, workshop and brewery together by one wall.
- **A port city** keeps today's rule: open to its water on that side, its docks there.
- **Outside:** farms, pastures and quarries.

### What fills the slots

A slot takes what the holding already has. Nothing is added to the economy.

| Slot | Filled by |
|---|---|
| Smithy, granary, brewhouse, workshop, market hall | The holding's own inner estates (`INNER`), as today |
| Barracks, town houses | Its houses (`k:'house'`), as many as its people need |
| Stable, chapel, guard house, stores | New small buildings with no estate behind them: a look only, like today's nooks. Empty until step 5. Still empty (checked 2026-12-12); their models, places and who gets them: `doc/CASTLE_PARTS_DESIGN.md` §3.5 |
| Well, cart, crates | Today's nooks, in the court |

A holding with more houses than slots puts the rest outside the gate, along the road. A holding with fewer leaves slots empty.

## 4. Variations

The owner, 2026-12-07: "Can you have more layout variations? Not just fix to a perfect shapes". No holding should be a perfect square, and no two should be alike. Three things vary, one on top of the other.

### 4.1 The arrangement: which wards, and how they are joined

Six for each kind, all to be built (the owner, 2026-12-07: "All, I love them all!"). The land chooses first, then the culture, then the seed (§4.4).

**Castles** (`variants-castle.png`)

| | Arrangement | Shape | Chosen where |
|---|---|---|---|
| A | Corner keep | The inner ward in a back corner of the outer | Open ground |
| B | Wards in a row | Three wards one behind the other, each its own width, the keep at the far end | A ridge, or a neck between water or rock |
| C | A ring within a ring | The inner ward in the middle, a lower wall all round | Flat open ground, great walls |
| D | Shell on a mound | A round shell wall on a hill, the bailey joined below it | A hill beside level ground |
| E | Spur | A wedge with its back to a cliff: no wall there, the keep against the rock | Rock on one side |
| F | Water castle | One tight ward, halls on every wall, the keep its greatest corner tower | Water on two sides |

**Forts** (`variants-fort.png`)

| | Arrangement | Shape | Chosen where |
|---|---|---|---|
| A | Stockade | A square of timber, the hall across from the gate | Open ground |
| B | Motte and bailey | A tower on a mound inside its own ring, the yard below | A hill |
| C | Ringwork | An oval, no straight side | A low rise; the elves |
| D | Promontory | A wall across the neck only | A river bend or a cliff edge |
| E | Road fort | Long and narrow along the road, the gate at one end | Beside a great road |
| F | Horde ring | A round stockade, the yurts in a ring round the fire | Ashgor |

**Cities** (`variants-city.png`)

| | Arrangement | Shape | Chosen where |
|---|---|---|---|
| A | Corner citadel | The citadel's ward in a back corner | Open ground |
| B | Citadel thrust out | The citadel's ward stands out of the town wall, with its own way out | A hill at the edge |
| C | River town | Wall on three sides, a quay on the fourth, a gate tower on the bridge | A river or a shore (today's open port) |
| D | Old town and new town | An old round town, a new one built onto it, the old wall and gate between | A large city on open ground |
| E | High street | Two gates, one street, the market its widening, the citadel on one side | One great road through |
| F | Round town | Round, streets like spokes, the citadel in the middle | The elves, the Horde |

### 4.2 The seed's hand

Within one arrangement, the holding's seed sets (`variants-seeds.png`, six castles that are all arrangement A):
- **its size:** each ward up to 2 tiles wider or deeper than the row's middle;
- **its turn and mirror:** the front on any of the four sides, the keep's ward at either back corner;
- **each corner's cut:** none, or 1 to 3 tiles, each corner its own;
- **the gate's place** along the front, and the postern's side;
- **which slots are filled**, and in what order along each wall.

Its culture sets its towers (square, drum, spire) and its pieces, as today.

### 4.3 The land's hand

After the seed, the land bends the wall. This is what makes a shape belong to its place.
- **A bank bites a corner:** that corner is cut along the bank, as deep as the water reaches. The river is the moat there.
- **A rock or a pond in the wall's line:** the wall steps round it, with a tower at each step. Today a whole side is moved (`MapPlan#dryOff`); a step moves only the part that must.
- **A cliff or a shore along a side:** no wall there. The wall ends in a tower at each end (today's rule for a port).

### 4.4 How one is chosen

0. **Its back to cover** (the owner, 2026-12-08, above). A keep, a citadel or a fort's hall stands at the edge only where the land guards that edge. Cover is a mountain, a cliff, deep water or a steep fall within a few tiles of the back.
   - **Today:** measured with `tests/zzcover.js` (not committed). On seed 1, 2 of the 13 planned forts and castles have their back covered, and only 3 have cover on any side. On seed 7 it is 3 of 7. Most stand on open ground with their keep in a back corner, guarding nothing.
   - **The generator** places castles and forts on strong ground first: a mountain's foot (`doc/MOUNTAINS_DESIGN.md`), a cliff, a river bend, a shore or a spur. A tunable weight decides how strongly it prefers this, and a holding still goes on open ground where no strong place is near.
   - **The plan** turns its back to the best-covered side, and puts the keep's ward in the corner with the most cover.
   - **No cover anywhere:** the keep goes to the middle. A castle takes C (a ring within a ring), and a city's citadel moves to the middle in its own walled ward. A fort's hall is not a stronghold, so a fort keeps A.
1. **The land.** Each row has a test of the ground round the holding: rock on one side (Spur), water on two sides (Water castle), a river bend (Promontory), a hill (Shell, Motte), narrow free ground (Wards in a row, Road fort). Where a test passes, that arrangement is taken.
2. **The culture.** Where several pass or none does, the culture's weights decide (§5).
3. **Its neighbour.** A holding does not take the arrangement of the nearest holding of its kind, where the land allows another.
4. **The seed** picks among what is left.

### 4.5 How a shape is made

Shapes are not drawn by hand, one a holding. A plan is a short list of wards.
- **A ward is a simple shape:** a box with each corner cut to its own depth, or an eight-sided ring.
- **A ward is joined to another:** in its corner (A), at its end (B), inside it (C), over its corner (D), or on its side (cities B and E).
- **The curtain is the outline of all the wards together.** A wall between two wards is an inner wall, and has a gate.

Walls run straight or at 45 degrees only. The pieces drawn today already cover both: straight walls, cut corners with merlons in steps, eight-sided towers at a cut's ends.

## 5. By culture

The same rules; each culture leans toward some arrangements (§4.1) and has its own pieces (today's `DEFENCE_STYLE`). The land still chooses first.

| Culture | Castles it favours | Forts | Cities | Its pieces |
|---|---|---|---|---|
| Vale Crown | Corner keep, Ring within a ring, Shell on a mound | Stockade, Motte and bailey | Corner citadel, High street | Square towers |
| Salt League | Water castle, Corner keep | Stockade, Promontory | River town, Old and new town | White stone, roofed towers; a port's side open |
| Karn Clans | Spur, Wards in a row | Road fort, Stockade | Citadel thrust out, Corner citadel | Drum towers throughout |
| Sylvan Court | Ring within a ring (round), Shell on a mound | Ringwork | Round town | Spires; rings in place of boxes |
| Ashgor Horde | Shell on a mound, Ring within a ring (round) | Horde ring, Ringwork | Round town | Stakes; one ward where it can |

## 6. How it is built (`architecture.png`)

**Today's order:** the holding's tile, then lots scattered round the centre (`Layout.init`), then roads led to the keep's door (`roadsToGates`), then a wall fitted round the lots (`MapPlan`), then a gate at every crossing.

**The new order:** the holding's tile, then the plan, then lots into the plan's slots, then roads led to the plan's gates, then the wall from the plan.

| Class or table | Where | What it owns |
|---|---|---|
| `CASTLE_PLANS` (new) | `data/castleplans.js` | One row an arrangement (§4.1): its wards (shape, size as a range, how joined), its slots (which wall, what each takes), its gates, its court, its test of the land and each culture's weight. Plain data |
| `CastlePlan` (new) | `world/castleplan.js` | A holding's plan on the map. `CastlePlan.of(t)`; `choose()` picks the row (§4.4); `fit()` sizes, turns, mirrors and shifts it to suit the seed, the land and the main road, then lets the land cut and step it (§4.3); then `wards`, `gates`, `keep`, `slots`, `court`, `towers` in map tiles |
| `Layout` | `world/lots.js` | `init` asks the plan first: `byPlan(plan)` puts the centre, then each inner estate and house into a slot, then the works outside the front. A holding with no plan is laid out as today |
| `roadsToGates` | `world/lots.js` | Today it leads every road round the centre's box to the keep's door. It takes the plan's box and gates in their place: the same search, a larger box |
| `MapPlan` | `world/mapplan.js` | `fromPlan(plan)`: the ring is the outline of the plan's wards, gates only where the plan has them, a wall between two wards as inner pieces (named `i…`). Its land rules stay: no wall on water, rock or a bridge. Today's fitting stays as `fitted`, the fallback |
| `TownWall`, `DefenceArt`, `MapLayout`, `Defences` | as today | Unchanged readers. They read pieces, and the pieces are the same objects |
| `worldart.js` | `gfx/` | The court's ground and a city's streets, painted as the heart's paving is today |

**A refactor first: sides into runs.** Today `MapPlan` reads a ring as the four sides of one box (`row`, `straight`, `span`; a gate is on N, E, S or W of `rim`). A stepped wall or two joined wards have stretches that are on no side of one box. So before any new shape, a ring becomes a list of **runs**: each a straight stretch with the way it faces. Today's rings must come out the same, piece for piece, from the new code. A corner's own cut exists already (`MapPlan#form` takes a cut a corner), and so does a ring's test (`TRACES` `inside`): a plan's is "inside any of its wards".

**The keep stays on the holding's own tile.** The plan is laid round it, so the generator's sites do not move, and a party still arrives at the keep's door.

**Fitting to the land** (`CastlePlan#fit`). The row is tried with its front on each of the four sides, mirrored or not, and shifted a few tiles. The best is the one with no water or rock in a ward, its front toward the greater road, and the least water under the curtain. It reuses the costs of today's `MapPlan#dryOff`.

**The fallback.** Where no fit is good enough, and for a village that builds a palisade later, the wall is fitted round what stands, as today.

**Saves.** No migration. A saved game keeps its lots where they are; its plan does not match them, so it takes the fallback. New games get the plans.

**Cost.** A plan is made once a holding and kept. An inner ward adds two short walls, a gate and three towers to a castle's picture, painted once.

## 7. Build order

| Step | What | What moves |
|---|---|---|
| 1 | **Gates and towers on today's rings.** One gatehouse and a postern for a fort or castle, 4 gates at most for a city; other crossings closed and their roads led round to the gate; towers at even spacing. No building moves | The roads at most walled holdings (10 of the 14 forts and castles have 3 gates or more today); `townwalls` rewritten in part |
| 2 | **Sides into runs** (refactor, §6). Then the land's hand on today's rings: a corner cut along a bank, a wall stepped round rock | The refactor: nothing. Then the rings by water or rock |
| 3 | **The plan for forts and castles, arrangement A**, with the seed's hand. `CASTLE_PLANS`, `CastlePlan`, `Layout.byPlan`, `MapPlan.fromPlan`: the keep at the back, buildings against the curtain, the court, works outside | The lots of 14 holdings |
| 4 | **The inner ward.** Its wall, gate and drums; a taller keep; the bent way painted | The castles' pictures |
| 5 | **The other castle and fort arrangements** (B to F), each a row and its test of the land | The holdings whose land chooses them |
| 5c | **Backs to cover** (§4.4 rule 0): castles and forts sited on strong ground first; the plan turns its back to the cover; with no cover, the keep in the middle. After the mountains' step 1 | Where castles stand; their arrangements |
| 6 | **The city**, arrangement A first, then B to F | The lots of 5 holdings |
| 7 | **New buildings and ground.** Chapel, stable, barracks, guard house in each culture's style file; cobbled courts, the fort's mound | Looks only |
| 8 | **The siege reads the wards.** The inner ward holds out as a second fight; the barbican; a fort's ditch | The siege's rules |

Step 1 is small and fixes the three faults seen first: the gates, the paths and the towers.

**Step 1 as built** (2026-12-07; `world/mapplan.js` `MapPlan#rule`, `around`, `stand`; `world/ringroads.js` `RingRoads`; `TOWN_WALL.gates`, `round`, `span`).
- Seed 1: 62 gates became 42 on the 19 rings. 20 roads are led round; 12 rings have a postern.
- A gate stays where the land gives no way round (water, rock, the holding's own fields). So a castle can still have more than one gatehouse (Granitegate two, Tidewatch three), and Ashford has five gates because one road leaves the city to ford a stream and comes back in.
- A postern is a gate a tile wide with no towers; a second gatehouse was not built anywhere by choice (question 1).
- A road that only passed through a ring is led round whole. A work's track keeps clear of the walls and joins a road outside, or comes in by a postern.
- **The postern goes to the works first** (`MapPlan#foots`, `TOWN_WALL.foot`). No building moves in step 1, so the works still stand all round the ring. With one gate, 55 of the 106 works outside a ring on five worlds walked over twice the straight way in (1 before), one of them 83 tiles for 13. So a work with a far walk gets the postern, where its walk is shortest. A city may use its spare gates as posterns for its works, four gates in all. After: 12 of 106 walk far, the worst 30 tiles, all at forts and castles with works on three sides. Step 3 ends this by standing the works before the gate; a second postern for a castle would end it sooner, if the owner wants one.
- What a shut road left inside the walls stays as a lane that ends at the wall. Step 3 lays the inside out anew.
- Towers: corners, a pair at each gate, then each run of a side longer than 9 tiles cut evenly.
- The roads are led whether the map draws its walls or not, so the tests' world is the game's.
- Fingerprints: `worldprint` W1, W3-W8 and B2 re-recorded, each with its reason (`tests/worldprint.js`), with W6 and the four generated sums that were waiting. The battle suites' values moved with the world and are noted, not re-recorded. `rts` held.

**Step 2 as built** (2026-12-07; `world/mapplan.js` `MapPlan.runsOf`, `run`, `row`, `bank`, `step`, `stepped`; `TOWN_WALL.bank`, `step`).
- **Sides into runs** (the refactor). A ring keeps a list of runs, each `{side, line, from, to}`; a box has four, in its rim's order. `row`, `straight`, `span` and `gateAt` take a run, a gate (it carries its run's `line`) or a side's letter. The 19 rings of the world came out the same from runs as from sides: grid, line, gates, towers, ways, pieces, moat and what they shut, hashed part by part, one sum before and after (`24e712e1`).
- **A bank bites a corner** (`MapPlan#bank`). Each corner in turn, the cut that costs least is taken: a tile of wall in water costs 3, one on rock 1, a tile of water within the walls 1. A deeper cut must save 3 or more, over 0.2 a half tile of its depth, still hold the holding's buildings, leave a side between two cuts, and lay no wall across a road. The first rule tried cut as deep as the water reached and put more wall in the water at Karn Hold (5 tiles to 17), so the cut is judged by what it costs now. Seed 1: Saltmere's north-east and south-east corners, Elderglen's south-east (its wall now runs along its brook's bank).
- **The wall steps round water or rock** (`MapPlan#step`, `stepped`). Along a side, clear of its corners, a stretch of its line on water or rock (8 tiles at most): the wall leaves its line a tile before it, runs in till the ground is dry (3 tiles at most, and a quarter of the box's shorter side), along the back and out again, with a tower where it leaves and where it comes back. Only on ground a wall may stand on, with no road or building in its way. The step's back is a run of its own; no gate stands on it yet. A moat keeps to the stepped wall's face (`gfx/scenedraw.js`). Seed 1: Karn Hold's north wall steps round a crag (8 tiles of wall on rock became 1).
- **Measured (seed 1, 19 rings):** the walls' tiles in water 90 to 81, on rock 13 to 6; water within the walls 537 to 529 tiles.
- **What it does not do.** Of the 33 stretches of wall on water or rock, 20 lie at a corner (a cut is all they can get), 9 are a stream or a shore that runs on into the ring (the wall stands in it, with its culvert), 2 have a road in the way (Elderglen). A bay within the walls stays (Brinewatch, Saltmere's east side): "a shore along a side: no wall there" (§4.3) is not built.
- **A fault it uncovered:** a gate's tower south of an east or west gate is not drawn as a tower (the wall's end stands over the gate's way), but a fight put its men a tower's height up there. They stand at the walk's height now (`Defences.gateEnd`; Ashford's west gate, new with the slot grid).
- **Tests:** `townwalls`: the runs; a corner cut and a step, a tower at each step, its wall on dry ground; less wall in water and on rock than with both off. `ringfight` 35 of 35.
- **Fingerprints:** the bank and the step move none of the world's fingerprints (with `TOWN_WALL.bank` and `step` `null`, all sixteen of `worldprint` are as with them: the harness keeps the walls off, and no road is led otherwise for them). W1, W3 to W8 and B2 were re-recorded in the same batch for the slot grid, each with its reason (the note over `EXPECT` in `tests/worldprint.js`); W2 and the generator's sums held; `rts` 1, 2 and 44 held (430 of 430 each). The six battle suites (`actorrules`, `attackrules`, `battlecommands`, `battleresolution`, `battlesetup`, `aishare`) were re-recorded in the same batch, each case old to new in its own note: their fights begin on this world.

**Step 3 as built** (2026-12-07; `data/castleplans.js` `CASTLE_PLANS`; `world/castleplan.js` `CastlePlan`; `world/lots.js` `Layout`, `keepWay`; `world/streets.js` `TownStreets`; `world/mapplan.js`, `world/ringroads.js`).
- **The plan comes first** (§2 rule 1). A fort's or a castle's plan is fitted to its land once a world, before any of its lots stands (`CastlePlan.fit`, `make`): its curtain's box, its gatehouse, its court, its ways and its slots. Then its roads are brought to its gate, its buildings put into its slots, and its wall laid on its box. Its keep stays on the holding's own tile; the plan is laid round it.
- **Arrangement A.** A fort: one ward, 12 to 14 tiles along its front and 12 to 16 deep within its curtain, its hall at the middle of its back, across from its gate. A castle: 16 to 18 by 17 to 21, its keep in a ward of its own at a back corner (8 tiles a side, kept clear of every other building; that ward's own wall is step 4's). Its sides fall on the slot grid (`LOT_GRID`), counted from its keep.
- **Court, bands and slots.** Along each wall runs a band 3 tiles deep (4 on the south: a wall hides the tile north of it): a yard's width and a slot's depth. What the bands leave before the keep is the court. Nothing is built on the court but its well, nor on its ways: from the gate straight in to the court, and from the court to the keep's door. Every other place on the grid within is a slot. Each building takes the best free slot by the wall it likes (`walls`: a granary the back, a smithy and a workshop the sides, a market and houses the front), beside another where it can; a brewery's wide slot is kept for it while another slot is free. What finds no slot stands outside, before the gate, with the works.
- **The seed's hand** (§4.2): its size, its mirror, each corner's cut (0 to 3 tiles), its gate's place along its front, its postern's along its back. A round wall's corners are its shape's, and its box is a little wider (`fit.round`), since its eight sides take the corners' slots.
- **The land's hand** (`CastlePlan.make`, `cost`; `CASTLE_PLANS.fit`). Every front, size and mirror is tried, and the keep a step off its place; the one that costs least is taken. A tile of water within costs 6, of rock 3, three times that under the court or the ways; a brook's tile 2; a tile of the curtain in water 1.5, on rock 0.5; a tile of another holding's land 2; a bridge 50; its front turned away from its greater road 10. The seed's own choices cost a little less, so the land decides and the seed breaks the ties. Then the wall's own land rules of step 2 apply (bank, step).
- **Where none fits:** more than 15% of it water and rock, or no gate with two tiles of dry land before it and a dry way in to the court. Then there is no plan, and the holding keeps its fitted ring and its old layout. Brinewatch (the test world) is the one: it stands in a bay.
- **One gatehouse, and a postern.** The gate is on the front, 3 tiles from a corner at least and past a cut's end, and off the line of the keep's door (a bent way in, §2 rule 5). A castle has a postern in its back wall, where step 1's rule (`TOWN_WALL.gates`) leaves it none from a road.
- **The roads** (`TownStreets`). Each road's last stretch is laid again round the curtain to the gatehouse and in by the ways only: first within 5 tiles of the curtain, then within 10, then along the ditch's own tiles; a road from the back goes round. A nameless track that ended within the curtain (a bridge's spur) is led as far as the first street it meets; one wholly within is taken up. The old road's painted line is cut a tile wide, since a slanted line runs beside its tiles as much as on them. Another holding's streets, led roads (`MapPlan#around`) and works' tracks keep out of a planned curtain.
- **Clear of other walls** (`CastlePlan.walls`, `fit.ring`). A plan keeps 5 tiles from every other walled holding's wall: a plan's curtain where that holding is planned before it, else what its houses may fill (its ring's reach and 2 tiles), since no lot stands yet when plans are fitted. A planned street lays no tile there either. The fault that showed it: Wardenhall's north front stood on Ashford's south wall, their gates two tiles apart.
- **The wall** (`MapPlan`). A planned holding's ring is its plan's box and cuts: nothing is grown, moved or held. Step 2's rules still bend it. A cut corner whose slanted wall would lie on a bridge is made square (Silverbough's and Wardenhall's): a planned castle shuts ways a fitted ring would have kept as gates, so a bridge by its corner may carry no road now.
- **The works outside** (`Layout#estateSpot`, `keepWay`). They are counted from before the gate, so they stand along the road there where their land allows; where it gives no place (Tidewatch's harbour, its sea behind it), round the centre as before. Works that till no fields are placed first, and each keeps a way to a road (its tiles reserved till the tracks are laid): Dunrak's farm and fields, between its wall and its river, had shut its port off from the road.
- **Saved** with the centre's lot (`p`, the plan's record: its box, front, gate, cuts, ward, postern), so a loaded game has the plan it was laid out by. A saved game from before the plans has none and keeps its fitted ring. `CASTLE_PLANS.on` false: every holding is laid out as before the plans.
- **Measured (the test world, 14 forts and castles):** 13 are laid out by a plan. Before, each ring was fitted round its buildings, and its keep stood 1 to 6 tiles from the north wall and 4 to 12 from the west and east ones, whichever side its road came from. Now each keep is at the back of its plan, across from its gatehouse or in a back corner; every house and inner work stands in a slot within the curtain (none outside at the 13); no work stands within; each has one gatehouse and one postern at most; no road lies within a curtain but on its ways; water lies on 69 of the 3442 tiles within them, none on a court or a way. Two other worlds the suite makes, 7 forts and castles each: all 14 planned.
- **What it does not do.** Where a brook crosses a yard (Dustreach, another world), rock lies in it (Karnhold) or a small round fort has no wide slot (Gorspire), a building or two stands before the gate instead. A brook or a pond already within the box stays (Wardenhall's): the fit only makes it cost. The keep's ward has no wall of its own yet (step 4), and A is the only arrangement (steps 5 and 6).
- **Tests:** `castleplan` (70 checks), on the test world and on two generated worlds, since `-Seed` seeds a suite's dice and not its world: the plan kept with the centre's lot and the wall laid on it; sides on the grid; the keep at the back; the gatehouse where the plan set it, one each; no road within but on the ways; no other holding's track through; walls and ditches clear of every other holding's; a walker from the gate to the keep's door; nothing on a court or a way; each building in a slot; no work within; saved and made again the same; an old save; off and on. `streets` reads a planned holding's nooks from its plan and leaves it out of the street-form shares. `aishare`'s colour check draws its three soldiers on one open spot (its first foe now stood behind a house).
- **Fingerprints:** W1, W3 to W8 and B2 of `worldprint` were re-recorded, each with its reason (the note over `EXPECT`); W2 and the generator's sums held; `rts` 1, 2 and 44 held (430 of 430 each). The six battle suites were re-recorded, each case old to new in its own note: their fights begin on this world. With `CASTLE_PLANS.on` false every value is as recorded before.

**Step 4 as built** (2026-12-08; `world/mapplan.js` `WardWall`, `MapPlan#byWard`; `world/castleplan.js` `lay`, `wardGates`, `wardWall`, `onWall`, `CastlePlan.keepK`; `CASTLE_PLANS.inner`).
- **The ward's own wall.** A planned castle's keep ward (8 tiles a side at a back corner) has its own wall on the two sides the curtain does not give it, on the curtain's grid, its pieces named `i…` (`WardWall`). Its tiles are shut as the curtain's are, so walkers, the router and a fight on the ring take it as wall (`seal`). A drum tower stands where it meets the curtain, each end (the curtain's towers are spaced round them), and one at its own corner. Nothing is built, laid or grown on it.
- **One inner gate**, on the side that faces the court, off the line of the keep's door and of the gatehouse (`wardGates`, the seed's pick). It is worked out from the plan's record, so the saved record keeps its shape. No postern opens into the ward or where its wall meets the curtain (`byWard`; Bonefang's moved a tile).
- **The bent way** (§2 rule 5): gatehouse, across the court, the inner gate, the keep's door (`lay`, `ways`). Its tiles are kept free and painted worn earth, as the court is (`gfx/worldart.js`, `inner.way`).
- **A taller keep** (§9 Q3): the keep's picture is drawn half as large again as its lot (`inner.keep` 1.5: about 90 px high, over towers of 55 to 62), with whole pixels (`gfx/structures.js` `lotFine`). Its lot stays 4 tiles: a real 6-tile keep would have meant new keep models in four cultures and bigger plans.
- **What it does not do.** The inner gate is never shut, and a siege does not fight for the ward (step 8). The settlement scene (`scene/maplayout.js`) shows the curtain only. Where a curtain gate stands where the ward's wall would meet it, there is no ward wall (one generated world's Deeprak, whose gate the roads put on another side).
- **Tests:** `innerward` (55 checks, on the test world and two generated worlds): the wall whole and on the grid; one gate, open, facing the court; three drums; a walker from the gatehouse to the keep's door, and none past the ward with its gate shut; nothing on the wall; the keep's size; saved and made again the same; off and on. `townwalls` counts the ward's wall as wall where it reads a ring whole.

**Step 5's first half as built** (2026-12-08; `world/castleplan.js` `CastlePlan.choose`, `land`, `LAND`, `nearRow`, `tryRow`, `sound`; `CASTLE_PLANS.use`, `like`, `land`, `pick`).
- **How one is chosen** (§4.4, `choose`). (1) The land: each row names a test of the ground round the holding (`CastlePlan.LAND`: `open`, `wet2` water on two sides, `rock1`, `rise`, `hill`, `road` a great road through it, `narrow`), read once a world over 12 tiles each side (`land`). A row with `need` is taken only where its test passes. (2) The culture: §5's weights (`like`; a people a row is theirs by, `folk`, counts as a test passed). (3) Its neighbour: not the row of the nearest holding of its kind planned before it, where another is allowed (`nearRow`). (4) The seed, on a stream of its own, so arrangement A's choices are as before. The rows are tried in that order and A last (`tryRow`); a row is kept only if its court and ways are dry and its great roads reach its gate (`sound`).
- **Four rows.** Castle F, the **Water castle**: one tight ward, its keep the corner tower against the curtain, no ward of its own (`keep:'tower'`), only with water on two sides. Fort C, the **Ringwork**: eight-sided, every corner cut, on a low rise and the elves'. Fort E, the **Road fort**: 12 tiles wide and 19 to 21 long along its great road, its gate at one end. Fort F, the **Horde ring**: round, its buildings spread round its court (`slot` ring), the Horde's.
- **Chosen (seed 1):** Frosthelm a Road fort, Dustfang a Horde ring, Tidewatch a Water castle; the others A. Coldmarch and Thistledown (Ringworks) and Granitegate (a Water castle) found no sound place and took A. Brinewatch still has no plan. The two other worlds the suites make: 7 of 14 forts and castles took a new row.
- **What it does not do.** The Horde ring's court has a well where its fire should be (no fire-pit model yet, step 7). A Ringwork comes out large, its court wide. Castles B to E and forts B and D are step 5's second half: they need wards joined and a side left open.
- **On any world** (2026-12-08, round 5): the failures moved with each change to the land, so the rules are general now. `sound` wants every road of its own led to its gate (a track's too); the unsure last place wants them led (`led`), else no plan; `clear` keeps other holdings' roads and bridges off its corners (`fit.clear`). Generated worlds 1 to 20: 4 main gates off the plan's, 10 roads through a curtain and 4 squared ringworks before; 0, 1 (Eldermere: a track to no holding along its wall) and 0 after, 4 holdings of 136 with the fitted ring.
- **Round 6** (2026-12-08): `dry` wants its ways on walkable ground too (a crag in its court may stand) and a keep's ward a gate of its own: the last resort had set Deeprak (`innerward`'s second keep) on a mountain's foot, its keep's door walled in. `sound` wants no other holding's road or track running along its line, two tiles in a row in from neither end (`onLine`): MapPlan leads round a road that crosses its line, not one that runs on it (Eldermere, world 14); the last resort may still take one (the test world's Redspire, for its mine). Generated worlds 1 to 20: a road along a curtain 1 to 0, a ward with no gate 0 to 0, ways on rock 0 to 0; the plans as before, Eldermere an A now. `castleplan` checks the ways and the ward's gate on each world it makes.
- **Tests:** `castleplan` (100 checks): each holding takes a row its land, people or culture names; where a test passes, such a row is chosen; a quarter at most fall back; none takes its neighbour's row where it had a choice; no row takes more than half of a kind; no two outlines alike; each new row's own rules.

**Step 5's second half as built** (2026-12-08; `world/castleplan.js` `lay`, `keeps`; `world/mapplan.js` `WardWall`, `MapPlan#lay`; `CASTLE_PLANS` `wards`, `bite`, `shell`, `open`, `cliff`, `wedge`, `fit.keep`).
- **Joined wards** (`keep:'row'`, `wards`). A row of walled wards from the back, each its keep's least box a few tiles wider a side, the last facing the court. Each wall between two an inner wall with its gate (`WardWall`); the curtain the outline of them all, a narrower ward's sides its own where `bite`. Castle B, **Wards in a row** (three, the keep's at the far end, on `narrow` ground); castle D, **a Shell on a mound** (one ward across the back, its back corners cut round, on a `hill`).
- **A ward in the middle** (`keep:'ring'`). Castle C, **a Ring within a ring**: the keep's ward in the middle of the court, the buildings all round it.
- **A fort's ward.** Fort B, **a Motte and bailey**: the hall in a ward of its own against the back wall, the yard before it.
- **Open sides** (`open`, `cliff`). No wall where its line is on rock or water, the wall ending in a tower each side (`MapPlan#lay`). Castle E, **a Spur** (a wedge, its back to a cliff) and fort D, **a Promontory** (water or rock on three sides, a wall across its neck), are built and tested but not in `use`: no holding of worlds 1 to 20 is fitted by them (no castle with a cliff by it; the three forts with a neck each have a road of their own in over its water).
- **No plan costs a holding a work it had** (`keeps`, `fit.keep`): a row's cheapest places are tried for one that leaves every work a place (Skullrock's mine).
- A city's plan keeps its quay side (`qside`) and has the castle plan's ward fields (one ward, no bites, nothing open).

**Fingerprints (the mountains, step 5's second half, step 6 and their rounds):** one re-record for the batch (the owner, 2026-12-08: "Go to the next steps skip full testing for each and test only relevant"). All nine of `worldprint` and its five generator sums, and the six battle suites, each value with its reason (the notes over the recorded values): the massif moves the land itself, so even W2 and the sums moved. With `battle/terrain.js` and `battle/worldbattle.js` as at the last re-record every value is the same, so none comes from a battle rule. Measured twice, the same. `rts` 1, 2 and 44 held.

**Step 5c as built** (2026-12-08; `world/worldplace.js` `placeCover`, `placeStrong`, `PLACE_COVER`, `PLACE_FORT` `cover`, `reach`, `step`; `world/castleplan.js` `CastlePlan.shield`, `cover`, `bare`, `backed`, `covered`, `backs`, `keepSide`; `CASTLE_PLANS.cover`, `fit.cover`; `world/cityplan.js` `tryRow`; round 2, 2026-12-09: `world/worldplace.js` `placeStrongAll`, `world/streets.js` `TownStreets#detour`, `world/mapplan.js` `around`, `gfx/worldart.js` `artGenPlan`).
- **Cover.** A side is covered where at least 30% of the band 1 to 4 tiles past it (3 tiles wider each way) is water (not a ford), rock or ground 2 levels or more below the keep's tile. The plan measures it past its least box (`CastlePlan.cover`) and past its own box (`shield`); the generator past the least box round a tile (`placeCover`).
- **The generator.** At the end of stage 7b, once the hamlets stand, each castle and fort may move up to 6 tiles to a place with a side wholly covered (`placeStrong`): worth `cover` (1), less `step` (.02) a tile moved. Only to a place that is also: not covered on the opposite side; open on one side next to the covered one; with 97% of its plan's ground clear (its front 14 tiles out); no nearer to another holding or hamlet than it was or than their gap; still on its own realm's side; a fort no nearer the enemy than its realm's villages; on a dry site off the bank. A holding with no such place stays where it was. The classic seed's hinted holdings stay too. No draw from any stream. It comes after the hamlets (round 2) because the hamlets' draw runs over the land free of every holding: one castle moved shifted every hamlet after it, and their roads with them, over other holdings' plans (the test world's Elderglen, the CITYPLAN world's well, SECOND TOWN's Wardley, Saltmere's moat, Highmoor's tower, Coldmarch's pasture). Moved after them, every other holding, hamlet and road stands where it would with none moved.
- **The plan.** Where a side is covered, each row in order is tried first for a sound place with no other holding's road by it whose back is covered and whose keep ward's wall meets the curtain on dry land each way (`backs`, `backed`; on a shore the curtain is cut along the bank, and the ward's wall would end in the water); none found, the rows as before. In every place's cost, cover on its back and on its keep ward's side outweighs `fit.side` (`covered`, `fit.cover` 14 and 4). A city's citadel corner the same, by its two sides.
- **Roads by a moved plan** (round 2; `CASTLE_PLANS.cover.roads`). A moved castle meets roads no plan met before, so:
  - a road of another holding's that crosses its curtain's ring is led round it (`TownStreets#detour`: a way round off its bars, no longer than `street.most`), and a nameless spur that ends within it is led round from its first tile (Highmoor, Redspire);
  - the map plan's ring road keeps off its own plan's bars (`MapPlan#around`; Redspire);
  - a track's end is joined to the road across its lot's side, as at a door (`artGenPlan`; the Dustfang port).
- **Its last row** (round 2; `CASTLE_PLANS.cover.last` 300). Where no row finds a place by the rules before, `last` of its last row's places are tried for one that keeps every work before one that may cost a work (Redspire's and Highmoor's cheapest places stood over their mines' veins).
- **No cover anywhere.** A castle takes its middle keep's row (C) first (`bare`); none fits, the rest in order. A fort keeps its row.
- **Not built: a city's citadel in the middle.** A city's ward is a corner of its curtain in its gates, its way, its crafts' wall, its spurs and `WardWall`'s two walls; a middle ward would rework them all. Left as it is.
- **The switch.** `PLACE_FORT.cover` 0 and `CASTLE_PLANS.cover.on` false: every holding and plan as before step 5c (`worldprint -Seed 1` 16 of 16 as recorded).
- **Measured** (round 2, 2026-12-09; the back covered by `tests/zzcover.js`'s measure, not committed: a quarter's water and rock 20% or a fall of 2 levels):
  - the test world: 13 of 14 planned (Brinewatch none); on strong ground 2 with none moved, 6 after; of the 7 with a side covered, 5 with their back to it (Gullhaven and Wardenhall have no such place that keeps their works);
  - generated worlds 1 to 20: back covered 26 of 132 before, 41 of 134 after; shielded 16 before, 43 after; on strong ground about 19 before, 47 after. 132 of 136 planned before, 134 after.
  - over worlds 1 to 20 and the suite's three: 52 of 67 with a side covered have their back to it or their keep in the middle; 58 of 164 on strong ground. Most of the rest have no strong ground within 6 tiles at all. `tests/castleplan.js` checks both shares over its three worlds together (a world alone has too few).
  - Of the 33 castles there with no cover, 17 keep in the middle; C finds no place for the rest, which keep their row.
  - **Walls never on water** (2026-12-10; the owner: "wall should never cross the rivers"; doc/FORTIFICATIONS_DESIGN.md): a castle or a fort goes to strong ground only where its ring's room stays as dry (`PLACE_DRY`), and a plan whose curtain or cut corner would stand on water is not taken (`CastlePlan#cost`, `cutAt`). A river's bend is wet ground for a ring: the test world has 5 of 14 on strong ground with it (6 before).
- **What moved with it.** Each moved holding changes the roads and the hamlets after it, so some other holdings' plans change. On the test world: Elderglen's city plan is lost (a hamlet moved near it, its road over the plan); Highmoor's plan leaves its mine out and has a road within; Redspire has another's road within. On SECOND KEEP: 4 houses and works before a gate; Sunwell's ringwork has one corner not cut as laid. On CITYPLAN: a well off the square. On SECOND TOWN: Wardley a second gate and a road within. Each is the same with the plan's rules off (`CASTLE_PLANS.cover.on` false) and gone with the generator's off (`PLACE_FORT.cover` 0): they come from the moved land, not from a rule of this step.
- **Tests:** `castleplan`: where a side is covered, three quarters at least have their back to it; a bare castle's middle row first; a share on strong ground; the generator moves more to it than with `cover` 0.

**The way out of a main gate, as built** (2026-12-28; the owner: "Make sure the main gate is big enough and not blocked by environment or landscape"; `world/mapplan.js` `MapPlan#rule`, `before`, `reseat`, `fores`; `world/castleplan.js` `CastlePlan.fair`; `TOWN_WALL.approach`).
- **Good ground.** The first 3 tiles out of a main gate, past its moat where it has one, are dry and open, three tiles wide: no water, no rock, no building. A road's own bridge may start at the third.
- **Bare ground.** 6 tiles out, as wide, nothing grows, no camp is pitched and no tree's picture hangs over it (`TownWall.fores`).
- **A fitted ring** takes the best way as its main gate, good ground before a greater road. A road that comes to bad ground is led round to a good gate. Where there is none it can reach, the gate is moved along the wall to the nearest place with good ground before it and a walk in behind it (`reseat`), and its road is laid to it and in (`RingRoads`).
- **A road along the wall.** One that runs on the wall's line over 3 tiles, or through two gates side by side, is one road and gets one gate, where it comes straight in if that ground is good (one world's Elderglen had five gates in a row in its east wall, Silverdown three; each has one). No two main gates stand within 6 tiles of each other (`foot.gap`; Saltmere's west had two, 3 apart).
- **A planned fort, castle or city** keeps its seed's place for the gate if its ground is good, else takes the nearest that is; no building of its own stands on that ground after (`CastlePlan.fair`, `front`, `occReserve`).
- **Moats.** The fill between a moat and a lake leaves a main gate's landing dry.
- **Posterns** for the works stand on good ground where one does as well.
- **Measured** on the test world and seeds `s1`, `s2`: 13 of 67 main gates had water, rock or a building in their first 3 tiles, now 3 of 65.
- **What stays:** a gate whose road can neither be led round nor moved keeps its place (`kept`): Ashford's between two arms of its river, Oakwick's (`s2`) before its own bridge, Willowglen's (`s2`) with houses before it.
- **Tests:** `dryrings` (four worlds), `townwalls` (the bare ground).

**Sited as a mix, as built** (2026-12-28; the owner: "Do we even have a castle above the hills? The one without moat?", "Make them mixed varieties"; `world/worldplace.js` `placeHill`, `PLACE_HILL`, `placeCrest`; `world/mapplan.js` `MapPlan.ringOf`, `sure`; `TOWN_WALL.moat` `high`, `sure`).
- **The rule.** A world's castles are not all sited alike: one at least stands on a hill with no moat, one at least on low ground with a moat, and one on a low rise has its moat's cut left dry where the chance gives it a ring.
- **The generator.** `placeStrong` ends with `placeHill`: where no castle's crest (`placeCrest`: its height less the mean of the tiles 12 out, the measure `CastlePlan.land` `rise` uses) reaches 22, one castle moves onto the best hill within 16 tiles. Castles with no cover at their back are tried first; a hinted one stays; spacing, realm and dry-ground rules are step 5c's.
- **The ring.** `MapPlan.ringOf` gives a ring's kind from its ground: `'moat'`, `'dry'` (the same cut, no water) or none; `'ditch'` is a hillfort's own. A `'dry'` cut that the world's water reaches (in its band or within `moat.join` of it) is a moat all the same (`MapPlan#ditch`), so no stream ends at a dry ditch. `MapPlan.sure` gives a world's one sure moat where the chance gives no castle on low ground one.
- **Measured.** The test world and seed `s2` had the mix already (no castle moved; of the test world's moats on a low rise Sunreach's is dry now, Silverbough's, fed by a stream, still water). `s1`, `s3` and another Normal seed each had no hill castle: one castle moved in each, to 43, 57 and 33 over the land round it. Three more seeds needed no move.
- **Tests:** `castlelevels` (a castle between two hills climbs one; with one on a hill already the other stays; a hinted one stays; the generator's measure equals the plans'), `moat` (none on a hill, a dry cut on a low rise unless water feeds it, water else on low ground only, the sure moat, the dry cut laid on the ground in the 3D view).
- **In the 3D view.** A dry ditch (this one and a hillfort's) is drawn flat on the ground's sheet (`TownWall.ditches`), not as standing cards.

**Step 6 as built** (2026-12-08; `data/cityplans.js` `CITY_PLANS`; `world/cityplan.js` `CityPlan`).
- **The plan.** Fitted as a castle's is, once a world before any lot stands (`CityPlan.make`, `tryRow`): its curtain's box on the slot grid, its citadel in a walled ward at a corner, the market square before it with the hall's slot on its north side, a street from each gate straight in to the square, its crafts together by one wall. Rows A (the citadel at a corner), C (a river town, one side along water, its quay) and E (a high street from wall to wall); F (round) is not in use. Its size the least that holds its houses and works, with room to grow. A port city has no plan.
- **Where none fits:** more than 2% of it water, 3% another holding's land or 2% rock; a road with no way round to a gate (`fit.round`, else its own gate, `spurUp`); another holding's road over its curtain. Then it keeps its fitted ring.
- **On any world** (2026-12-08, round 3). Since the mountains and the moved rivers, few cities had a plan: 1 of the test world's 4 by land, 39 of 81 on generated worlds 1 to 20. The causes, each fixed in general:
  - A nameless track wholly within the plan's ditch's reach asked for a gate, or counted as another holding's road over the curtain, though the streets take it up (`gone`; a bridge's spur to the old road through the town: Aldwick's, Oakmarch's). 9 cities.
  - Corners: the seed's cuts and none were tried. Now also the land's, where water, rock or another's land fills a corner, as `MapPlan#bank` would cut the wall later (`CityPlan.banks`, `fit.bank`); its square must lie inside the cuts. 2 cities (Elderglen in the test world, its stream's bend; Irondelve in SECOND TOWN's).
  - The main gate is always a gate straight in to the square. Where every road comes in by a spur gate of its own, there is no plan (`trim`; world 7's Graniterak had a main gate whose street bent).
  - The crafts' wall needs ground a town may build on (no rock), and not the wall the market hall stands against while another wall off the ward has room, a gate's or not (the hall parted Sunreach's brewery from its smithy).
- **Measured:** generated worlds 1 to 20, 39 of 81 cities by land planned before, 50 after; the test world 1 of 4 before, 2 after (Elderglen, Sunreach).
- **What is left** (the 31 on worlds 1 to 20): a stream through the town or its ward (10), a lake or the sea within (6), a mountain's rock or ore (7), a road with no way round to a gate, over water or a mountain (4), another holding's road over every place (4). Water within stays refused: a river runs along a plan, not through it. The test world's Ashford and Karn Hold are of the first kind.
- **Fixed after round 3** (2026-12-08): `world/lots.js` sent a planned city's inner works outside where a bandit camp's spot lay near, though no camp is set within a planned city's walls (`genSites`). `banditSpots` now skips such a spot.
- **Tests:** `cityplan` (the test world and three generated worlds): its shares over the four worlds, a corner cut along the land. `streets`: a street's houses counted over worlds 1 to 3 too (the test world has one holding along a street, six houses).

**Fingerprints (steps 4 and 5's first half):** W1, W3 to W8 and B2 of `worldprint` and the six battle suites were re-recorded, each value with its reason (the notes over the recorded values). With `CASTLE_PLANS.use` A alone and `inner.on` false every value is as recorded before.

**Fingerprints.** The tests' harness keeps the map's walls off, but lots and roads are laid either way. So from step 1 the `worldprint` values that read roads will move, and from step 3 those that read lots. Each will be measured and re-recorded with its reason, where the owner allows. The battle suites and `rts` are expected to hold; that will be checked at each step.

## 8. Tests

A new suite, `castleplan`, on seeds 1 to 3:
- a fort or castle has one gatehouse and at most one postern; a city has 4 gates at most;
- every road's path ends at a gate, and none lies under a wall;
- the keep's ward is the one farthest from the main gate;
- every building in a slot is within a tile of a wall, and the court's tiles are free;
- no stretch of wall is longer than `TOWN_WALL.span`;
- no water tile inside a ward; no farm, pasture, lumber camp, quarry or mine inside the curtain;
- a walker reaches the keep's door from each gate (`maplayout` has this today);
- **variety:** no two walled holdings of a world have the same outline (the same runs in the same order); where a world has four or more of a kind, no arrangement has more than half of them; every wall runs straight or at 45 degrees;
- **the refactor:** before step 2's new rules, each of today's 19 rings gives the same pieces from runs as from sides.

## 9. Questions for the owner

All five are answered (the owner, 2026-12-07: "Yes, go with your recommendations"): the recommended choice in each.

1. **A road through a castle.** Wardenhall and others have a great road on two sides. This design leads the second road round the walls to the one gatehouse (recommended: it is what real castles did; the detour is about half the ring). The other choice is a second gatehouse.
2. **Re-records.** Steps 1, 2, 3, 5 and 6 move roads and lots, so `worldprint` values must be re-recorded. W6 and the four generator sums already wait for the same answer.
3. **The keep's size.** Recommended: a castle's keep grows from 4 to 6 tiles wide so it stands over the towers. The other choice is to keep 4 and lower the towers.
4. **The citadel's place.** Recommended: at a back corner in its own ward. The other choice is the middle of the city, as today.
5. **Which arrangements first.** **Answered** (the owner, 2026-12-07: "All, I love them all!"): all eighteen are built. Their order within steps 5 and 6: after A, the Spur and the Water castle, the Ringwork and the Horde ring, and the River town, since most holdings stand by water or rock (water lies in the plan's square at 35 of the 49 holdings of seed 1); then the rest, a row at a time.

## 10. The check against the references (2026-12-12)

The owner, with six pictures of real castles and their parts: "Design and check the current all castes layout and components. Kindly incorporate these design in the castle designs and document them well." The check and the design that came of it are in `doc/CASTLE_PARTS_DESIGN.md`. What it found about the layouts (its §2.1), on seed 1's 19 walled holdings:

- **What holds:** one gatehouse and a postern (14 of 19 have a postern), towers at even spacing, the keep's ward with its own wall on the map, a moat round 7 of the 14 stone rings, the works outside.
- **L1. The walked town is behind the map:** it has no inner ward wall, no citadel wall and no moat. Its design: §3.1 there. Mended (P1, 2026-12-12).
- **L2, L3. The wards are not courts, and they are thin:** grass and woods inside the curtain; the slots of §3 above for a stable, chapel, guard house and stores were never filled. Its design: §3.5 there.
- **L4. Five holdings have no plan** (Highmoor, Brinewatch, Karn Hold, Saltmere, Elderglen) and keep their fitted rings. Why each was refused is to be measured first in that design's wave P4.
- **L5. Six of the eighteen arrangements appear** on seed 1: castle A (4) and C (3), fort A (3), C and F, city A (2). No motte and bailey, shell on a mound, spur or water castle.
- **L6. The inner curtain is as high as the outer one.** Its design: §3.2 there.
- **L7. Stairs stand against north walls only.** Its design: §3.4 there.

That document also designs the parts no plan here has: the batter, machicolations and turrets, the drawbridge, barbican and watergate, the motte, and a fort's ditch and bank. Its build order is its own (waves P1 to P5), after the steps of §7.

## 11. Lines and levels (2026-12-12)

The owner: "Can we also have a design for multi-layered walls? And multi-layer height castle?" The design is in `doc/CASTLE_LINES_LEVELS_DESIGN.md`. What it means for the plans here:

- **Today a plan has two lines of wall at most** (the curtain and a ward's own wall), and none has three. Castle C's "lower wall all round" (§4.1) was never built: its inner ring is a small ward in a wide court.
- **Today a plan pays no heed to height inside its ring.** Every ring on seed 1 spans 2 levels of the land or more (Karn Hold 12.3), and the keep's ward is on the high ground at 2 of the 9 holdings that have one.
- **Lines** (its §2): up to three, each inward one higher, bare lists of 2 or 3 tiles between, gates out of line. New arrangements: castle G Concentric, city G Outer town, fort G Hillfort. `WardWall` becomes `WallLine`, refactor first.
- **Levels** (its §3): castles are sited on land that already steps (the owner: "the holding or castles should find the best spots. Or world generation should have that kind of layer"), and the generator makes tiered hills; the fit gains `high` (the keep's ward on the high ground), `step` (ward walls on the land's steps) and `spread`. Nothing reshapes the land round a castle. A ward's wall on a step stands on a revetment. It applies to every arrangement with two wards; castle B, the wards in a row, is the hill castle.
- Its build order is its own (waves T1 to T5), after the parts' P1 and P2.
