# Roads and bridges built as real ones: design

Status: **design only, nothing built** (2026-12-15; the owner: "Can you plan on how the road should be built more realistic? The same goes for bridges"). It waits on the owner's answers in §7.

**Readers:** the owner, and the agents who will build it in the stages of §6.

**Words used here:**
- A **great road** joins two big holdings of a realm; a **track** is every other road; an **estate track** runs to a holding's own farm or mine (`worldplace.js` `genRoads`, `lots.js` `estTrack`).
- The **bed** is the ground a road lies on, shaped for it: level from side to side, an even climb along it.
- A **cutting** is a bed dug into higher ground; an **embankment** is one raised over lower ground.
- A **px of height** is a px the map lifts the land by (`liftAt`). In the 3D view it is as tall as a ground px is long, so 1 px up in a tile (16 px) is a 1 in 16 climb.

## 1. What is there today

Measured in the default world (320 × 224 tiles, 2,404 road tiles), on the land as it is drawn (`liftAt`), away from chunk edges. Pictures of each case were taken in the 3D view.

| What | Today | A real road or bridge |
|---|---|---|
| The land under a road | Not shaped. The road is paint on the land as it lies (`wayRoad`, `tileatlas.js`). | A bed is dug and banked for it. |
| Side to side | 12% of road tiles lean 2 px or more across their 16 px (163 of 1,347 measured); the worst 11 px. | Level. On a hillside: cut on the high side, fill on the low side. |
| The climb along it | 92% of steps climb under 2 px a tile. 3.4% climb 3 px or more (73 of 2,138); the worst 8.5 px (about 1 in 2). | A cart road keeps to about 1 in 10 (1.6 px a tile). It goes round, cuts through or fills to hold that. |
| Width | 13 px for a great road and a track alike (`WORLD_WAYS.road.hw`). | Two carts abreast on a great road; one on a track; a path for a farm. |
| Surface | Four materials: worn, dirt, gravel, stone setts near big holdings (`ROAD_MATS`). No ruts, ditches, kerbs away from towns, milestones or signposts. | By rank: a crowned, ditched great road; a rutted track with grass down its middle. |
| Junctions | No shape of their own: the roads' paint meets. | A fork with a green in it, a signpost. |
| Bridges: how many, what kind | 14 bridges (10 stone, 4 timber), 25 fords, no ferry. Two looks: stone when on a great road or over more than one tile of water, else timber. One width. | The kind follows the water, the road's rank and who built it. |
| A bridge's deck | Level, at its higher bank's height, so low over the water. | Over the flood; a stone one rises to its middle. |
| A bridge's ends | Steps with a cart ramp down to a lower bank (`bridgeFall`); the road turns sharply at the end in places. | An earth ramp held by the abutment's walls; the road meets it straight. |
| Which way a bridge runs | North–south or east–west; on the slant only where its river runs on the slant. | Square across the river at any angle, at a narrow place with firm banks. |
| A ford | A gravel bar and stones painted on the water (`fordAt`); the banks are not cut down to it. | The track dips down both banks to a hard, shallow bed. |

**Two parts of this are half built already.**
- The generator eases a road's tiles so that "a way never meets a step" (`reliefOf`, `GEN_RELIEF.ramp`). That changes the levels the router and the water read (`WM.lv`), not the land as it is drawn.
- Each road already has an even climb worked out along its line (`waysOf`'s `RZ`, `WORLD_WAYS.road.grade`; its comment: "its shoulders cut or banked to it"). Today only a brook's small bridge reads it, and raising the road to a bridge's deck is turned off (`WORLD_WAYS.bridge.fill` 0).

**The owner's earlier words on bridges hold here:**
- 2026-11-21: "Why dont you make a stairs based on the height that player have to go up?" (the steps of today).
- 2026-12-01: "the bridge require same level land to be no stair" (the deck at its higher bank's height, since 2026-12-02).
- Bridges were shortened twice ("no overkill", "still over-engineered").

So nothing here makes a bridge longer over the water, and §4 asks before taking the steps away.

## 2. The rules a real road follows

1. **It is built for a cart.** A gentle, even climb matters more than the shortest line.
2. **It has a bed.** Level across, drained, cut into a slope and banked over a hollow.
3. **Its size shows its rank.** A king's road is wide and kept; a farm's path is two ruts.
4. **It crosses water where that is cheap:** a narrow place, firm banks, square across.
5. **A bridge is as small as it can be**, and built of what its builders have: timber on a track, stone where a realm paid for it.
6. **It is marked:** stones, posts, a cross at a fork.

## 3. Roads

### R1. The bed (the land shaped for the road)

The largest change to how a road looks, most of all in 3D. No route changes.

- **Along the road:** the even climb `RZ` already gives. Where the land rises over it the road runs in a cutting; where the land falls under it, on an embankment.
- **Across the road:** level over its width. Then a side slope back to the land: about 1 px out for 1 px of height on fill, steeper on a cut.
- **Limits:** a cut or fill of `ROAD_BED.most` px at most (6 to start). Where more would be needed the bed keeps the land's own slope there (R4 is the cure for those places). Never under the water beside it. None inside a holding's walls or on a lot.
- **At a bridge:** the bed meets the deck's height at each end. This is the bridge's ramp (B1).
- **At a ford:** the bed falls to the water's edge on both banks.
- **Where it lives:** one layer over the land's height (`WorldGround.height`), so the 2D map's lift, the 3D ground and where a figure stands all read the same land. Made a chunk at a time and kept with it.
- **How it is painted:** a cut bank as a short earth face on the high side (as a terrace's face is painted), a fill slope as grass, a dark line for the ditch at the foot of a cut.
- **In 3D:** the ground's grid is 4 px (`WORLD3D.step`), a road about three cells wide. To be seen in a picture before it is kept: whether a bed that narrow reads, or the grid needs to be finer along roads.

### R2. The road by its rank

| Rank | Width | Surface | Edges |
|---|---|---|---|
| Great road | 16 px | Gravel, crowned (lighter down its middle); stone setts with a kerb near a city, town or castle, as today | A firm edge, a ditch line and a mown verge each side |
| Track | 10 px | Dirt: two ruts, grass between them | Ragged, as today |
| Estate track | 7 px | Worn grass, one trodden line | Fades into the land |

- **A fork:** the roads part round a small green; a signpost stands in it (R3).
- **Speed is untouched:** the band a road's speed is read from (`ROAD_BAND`) stays as it is, so travel times and the parties' ways do not move.

### R3. What stands by a road

Each a small model, as the map's sites are (`Stood3D`), and a picture in 2D.

- A **milestone** on a great road every 24 tiles.
- A **signpost** at a fork, an arm for each way.
- A **dry-stone wall** holding a cut of 4 px or more, and the low side of a fill that tall.
- **Edge stones** along an embankment over marsh (a causeway).
- Later: a toll house at a toll bridge (`doc/WORLD_DESIGN.md` §6.6.2, D21: designed, not built).

### R4. The route (the generator)

Only if the owner wants it: it moves the roads of every new world.

- **A cap on the climb by rank** in the search (`genRoads`' `price`): a great road 1 in 10, a track 1 in 6, broken only where no other way exists. Today a steep step only costs more.
- **A turn up a steep hill** as its own shape: a hairpin of a set radius, where today the line's corners are only rounded.
- **Bridges at any angle:** square across the river where it is narrowest within a few tiles, the road straight for two tiles before each end. Today a crossing runs north–south or east–west.
- **Marsh:** a road keeps off it, or crosses it by the shortest line on a causeway.

## 4. Bridges

### B1. Ends and deck

- **Ends:** the road's bed (R1) rises to the deck on an earth ramp, held by the abutment's side walls. The road meets the bridge straight for `lead` px.
- **Steps:** with a ramp, the steps of today are not needed. **A choice for the owner** (§7): ramps everywhere, or keep the steps on timber footbridges only.
- **Deck height:** the higher bank's, as the owner set it. One change is offered: a stone bridge of two arches or more may rise 2 to 3 px to its middle (a hump), its ends where they are today. It is not longer for it.
- **Length:** as today. No part of this plan lengthens a bridge.

### B2. Kinds, from what a crossing already has

Chosen at draw time from the water's width, the road's rank and whose land it is. The generator's crossings are not changed.

| Kind | Where | How it is built | Width |
|---|---|---|---|
| **Clapper** | A brook under a track | Stone slabs on stacked stones, no rail | 8 px |
| **Footbridge** | A brook under an estate track | Two logs and planks, one handrail | 6 px |
| **Trestle** | A track over a river | Timber: braced pairs of piles, a plank deck, rails | 10 px |
| **Arch** | A great road over a river | Stone: one to three arches, parapets, pointed cutwaters on both faces | 16 px |
| **Great bridge** | A great road within a city's or town's paving | The arch, wider, a refuge over each pier; a gate tower at the town's end later | 20 px |

- **By culture, later:** the same kinds in each culture's own stone and timber (the building styles' colours: `PX.registerBuildStyle`).
- **A brook under a great road** keeps its small stone bridge of today.

### B3. In 3D

Built from the same parts as today (`bridgePic`, `Bridges3D.build`): the deck's strips follow the hump, the ramps' side walls stand, a trestle's braces are in its side picture. A north–south bridge's cutwaters are there already.

### B4. Later

- A broken or burnt bridge (the design's seasons and events close a crossing: `doc/WORLD_DESIGN.md` §3.6).
- A fight at a bridge fought on the map's own bridge. Today a fight's field makes a plain one of its own (`BattleRiver`).

## 5. Fords and ferries

- **A ford:** the track's bed cut down both banks (R1), a pale shallow band across with riffles on its downstream edge, stepping stones along its upstream edge, a post on each bank.
- **A ferry:** as it is painted today (`ferryArt`). This world has none, so it was not looked at in 3D; to be checked in a world that has one.

## 6. Stages

Each stage is its own batch: built, tested, pictured, pushed.

| Stage | What | Fingerprints it moves |
|---|---|---|
| **1** | R1 the bed, with B1's ramps (they are one shape) | The painted world (W5, W6). Routes, levels and speeds are untouched, so W1–W4, W7 and W8 are expected to hold; to be measured. |
| **2** | R2 widths and surfaces by rank; B2 the kinds | W5, W6 |
| **3** | R3 what stands by a road; §5 fords | W5, W6 |
| **4** | R4 the route, bridges at any angle | All of them (W1–W8, the layer sums), and the bridge suites' fixtures. A world kept on a device keeps its old roads. |

Suites to run with each: `bridgelevel`, `bridgeplace`, `bridgeroads`, `bridges`, `crossingwalk`, `roadband`, `straightways`, `world3d`, `structure`.

## 7. Choices for the owner

1. **Start with stage 1?** Recommended: it is what makes a road look built, and the bridge's ends come with it.
2. **Bridge ends:** ramps in place of the steps (recommended, now that a ramp can be seen in 3D), or keep the steps.
3. **The hump on a stone bridge:** 2 to 3 px at its middle, or keep every deck level.
4. **The route (stage 4):** wanted, later, or never. It gives new roads to every new world and every fingerprint is re-recorded.
5. **2D as well as 3D?** Recommended: both, since one land is read by both. The 2D map then shows small banks beside its roads.

## 8. Not in this plan

- Streets inside a walked town: done 2026-12-15 (`Steps3D`).
- The stairs an assault's men climb on the map.
- Tolls, traffic and repairs as rules of the game: only their looks are here.
