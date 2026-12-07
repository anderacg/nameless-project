# Castle layouts: design

Status: **designed, not built** (2026-12-07; the owner: "Now recheck and redesign all and make it like a real castle layout. Design and plan first."). Nothing in the game has changed for this yet.

**Readers:** the owner, and the agents who build on it. It builds on `doc/FORTIFICATIONS_DESIGN.md`: the pieces, the types table, the cultures' styles, the moat and the siege on the map's own ring all stay. This design changes where things stand.

**Pictures:** `doc/concepts/castle-layout/` (`today-castle.jpg`, `today-city.jpg`, `plan-fort.png`, `plan-castle.png`, `plan-city.png`, `architecture.png`).

**Words used here:**
- The **curtain** is a holding's outer wall.
- A **ward** is a walled yard. A castle has an outer ward and an inner ward.
- The **keep** is the lord's great tower, the last place to fall. A city's is its citadel, a fort's its hall.
- A **gatehouse** is the main gate between two towers. A **postern** is a small back door for men on foot.
- The **court** is a ward's open middle.
- A **slot** is a place in the plan where one building stands.
- The **front** is the side the main gate is on.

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

Sizes are tiles inside the curtain. Each plan is shown with its front to the south; in the world it is turned and mirrored to suit the land and the road (§5).

### A fort: one ward of timber (`plan-fort.png`)

- **Size:** 12 by 12 (today's rings: 13 by 13 to 20 by 19).
- **Gate:** one timber gatehouse toward the road.
- **Hall:** at the back, across from the gate, on a low mound (drawn; no height rule).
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
- **Later, with great walls:** a barbican before the gatehouse.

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
| Stable, chapel, guard house, stores | New small buildings with no estate behind them: a look only, like today's nooks. Empty until step 5 |
| Well, cart, crates | Today's nooks, in the court |

A holding with more houses than slots puts the rest outside the gate, along the road. A holding with fewer leaves slots empty.

## 4. By culture

The same rules; the shape and the pieces differ. The pieces are today's (`DEFENCE_STYLE`).

| Culture | Shape | What differs |
|---|---|---|
| Vale Crown | Square | The plans as drawn |
| Salt League | Square, open to its sea | The port's side has no wall; the docks are the front's other end |
| Karn Clans | Square, its back to rock where there is rock | The inner ward against the mountain; drum towers throughout |
| Sylvan Court | Rounded | The same wards inside a round curtain; slots follow the curve |
| Ashgor Horde | Round stockade | One ward. The chief's yurt at the back, the others in a ring round the fire (today's `ring` form), one gate |

## 5. How it is built (`architecture.png`)

**Today's order:** the holding's tile, then lots scattered round the centre (`Layout.init`), then roads led to the keep's door (`roadsToGates`), then a wall fitted round the lots (`MapPlan`), then a gate at every crossing.

**The new order:** the holding's tile, then the plan, then lots into the plan's slots, then roads led to the plan's gates, then the wall from the plan.

| Class or table | Where | What it owns |
|---|---|---|
| `CASTLE_PLANS` (new) | `data/castleplans.js` | One row a kind, with a culture's changes over it: its size, its wards, its slots (place, size, what each takes), its gates, its court. Plain data, in tiles from the keep |
| `CastlePlan` (new) | `world/castleplan.js` | A holding's plan on the map. `CastlePlan.of(t)`; `fit()` turns, mirrors and shifts the row to suit the land and the main road; then `box`, `wards`, `gates`, `keep`, `slots`, `court`, `towers` in map tiles |
| `Layout` | `world/lots.js` | `init` asks the plan first: `byPlan(plan)` puts the centre, then each inner estate and house into a slot, then the works outside the front. A holding with no plan is laid out as today |
| `roadsToGates` | `world/lots.js` | Today it leads every road round the centre's box to the keep's door. It takes the plan's box and gates in their place: the same search, a larger box |
| `MapPlan` | `world/mapplan.js` | `fromPlan(plan)`: the ring from the plan's box, gates only where the plan has them, an inner ward as a second ring of the same pieces (named `i…`). Its land rules stay: no wall on water, rock or a bridge. Today's fitting stays as `fitted`, the fallback |
| `TownWall`, `DefenceArt`, `MapLayout`, `Defences` | as today | Unchanged readers. They read pieces, and the pieces are the same objects |
| `worldart.js` | `gfx/` | The court's ground and a city's streets, painted as the heart's paving is today |

**The keep stays on the holding's own tile.** The plan is laid round it, so the generator's sites do not move, and a party still arrives at the keep's door.

**Fitting to the land** (`CastlePlan#fit`). The row is tried with its front on each of the four sides, mirrored or not, and shifted a few tiles. The best is the one with no water or rock in a ward, its front toward the greater road, and the least water under the curtain. It reuses the costs of today's `MapPlan#dryOff`.

**The fallback.** Where no fit is good enough, and for a village that builds a palisade later, the wall is fitted round what stands, as today.

**Saves.** No migration. A saved game keeps its lots where they are; its plan does not match them, so it takes the fallback. New games get the plans.

**Cost.** A plan is made once a holding and kept. An inner ward adds two short walls, a gate and three towers to a castle's picture, painted once.

## 6. Build order

| Step | What | What moves |
|---|---|---|
| 1 | **Gates and towers on today's rings.** One gatehouse and a postern for a fort or castle, 4 gates at most for a city; other crossings closed and their roads led round to the gate; towers at even spacing. No building moves | The roads at most walled holdings (10 of the 14 forts and castles have 3 gates or more today); `townwalls` rewritten in part |
| 2 | **The plan for forts and castles.** `CASTLE_PLANS`, `CastlePlan`, `Layout.byPlan`, `MapPlan.fromPlan`: the keep at the back, buildings against the curtain, the court, works outside | The lots of 14 holdings |
| 3 | **The inner ward.** Its wall, gate and drums; a taller keep; the bent way painted | The castles' pictures |
| 4 | **The city.** Citadel ward, square, streets, rows, craft row | The lots of 5 holdings |
| 5 | **New buildings and ground.** Chapel, stable, barracks, guard house in each culture's style file; cobbled courts, the fort's mound | Looks only |
| 6 | **The siege reads the wards.** The inner ward holds out as a second fight; the barbican; a fort's ditch | The siege's rules |

Step 1 is small and fixes the three faults seen first: the gates, the paths and the towers.

**Fingerprints.** The tests' harness keeps the map's walls off, but lots and roads are laid either way. So from step 1 the `worldprint` values that read roads will move, and from step 2 those that read lots. Each will be measured and re-recorded with its reason, where the owner allows. The battle suites and `rts` are expected to hold; that will be checked at each step.

## 7. Tests

A new suite, `castleplan`, on seeds 1 to 3:
- a fort or castle has one gatehouse and at most one postern; a city has 4 gates at most;
- every road's path ends at a gate, and none lies under a wall;
- the keep's ward is the one farthest from the main gate;
- every building in a slot is within a tile of a wall, and the court's tiles are free;
- no stretch of wall is longer than `TOWN_WALL.span`;
- no water tile inside a ward; no farm, pasture, lumber camp, quarry or mine inside the curtain;
- a walker reaches the keep's door from each gate (`maplayout` has this today).

## 8. Questions for the owner

1. **A road through a castle.** Wardenhall and others have a great road on two sides. This design leads the second road round the walls to the one gatehouse (recommended: it is what real castles did; the detour is about half the ring). The other choice is a second gatehouse.
2. **Re-records.** Steps 1, 2 and 4 move roads and lots, so `worldprint` values must be re-recorded. W6 and the four generator sums already wait for the same answer.
3. **The keep's size.** Recommended: a castle's keep grows from 4 to 6 tiles wide so it stands over the towers. The other choice is to keep 4 and lower the towers.
4. **The citadel's place.** Recommended: at a back corner in its own ward. The other choice is the middle of the city, as today.
