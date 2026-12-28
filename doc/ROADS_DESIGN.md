# Roads and bridges built as real ones: design

Status: **stage 1 built** (2026-12-15: the bed, R1, and the bridges' ramp ends, B1; the owner: "Ok go"). Stages 2 to 4 are design only. The hump on a stone bridge and the route (§7, 3 and 4) still wait on the owner. First written 2026-12-15 (the owner: "Can you plan on how the road should be built more realistic? The same goes for bridges").

**The surface, looked at again 2026-12-24** (the owner: "Recheck road textures"): soft tones along the road, loose stones by material, no knobs where a line stepped back on itself; still no wheel ruts. `wayRoad`, `dropRoadSpurs`; suite `roadlook`.

**Readers:** the owner, and the agents who will build it in the stages of §6.

**Words used here:**
- A **great road** joins two big holdings of a realm; a **track** is every other road; an **estate track** runs to a holding's own farm or mine (`worldplace.js` `genRoads`, `lots.js` `estTrack`).
- The **bed** is the ground a road lies on, shaped for it: level from side to side, an even climb along it.
- A **cutting** is a bed dug into higher ground; an **embankment** is one raised over lower ground.
- A **px of height** is a px the map lifts the land by (`liftAt`). In the 3D view it is as tall as a ground px is long, so 1 px up in a tile (16 px) is a 1 in 16 climb.

## 1. What is there today

Measured in the small show world (the one `?view=3d` opens: 320 × 224 tiles, rugged mountains, many rivers; 2,404 road tiles), on the land as the atlas paints it (`atlasHeight`: the plains flat, the hills in terraces a 7 px step each). Pictures of each case were taken in the 3D view.

**Corrected 2026-12-15, when stage 1 was built.** The first table's two rows on the lean and the climb were measured partly on land not yet painted, which reads as a smooth slope. The rows below are the painted land.

| What | Today | A real road or bridge |
|---|---|---|
| The land under a road | Not shaped. The road is paint on the land as it lies (`wayRoad`, `tileatlas.js`). | A bed is dug and banked for it. |
| Side to side | Level almost everywhere: the roads keep to flat land. A terrace's edge runs inside the road's width along 0.5% of it (104 of 19,754 places, 2 px apart). | Level. On a hillside: cut on the high side, fill on the low side. |
| The climb along it | Flat, but for about ten places where the road's line goes straight up a terrace's 7 px face, the face painted across the road. No road runs on the massif. | A cart road keeps to about 1 in 10 (1.6 px a tile). It goes round, cuts through or fills to hold that. |
| Width | 13 px for a great road and a track alike (`WORLD_WAYS.road.hw`). | Two carts abreast on a great road; one on a track; a path for a farm. |
| Surface | Four materials: worn, dirt, gravel, stone setts near big holdings (`ROAD_MATS`). No ruts, ditches, kerbs away from towns, milestones or signposts. | By rank: a crowned, ditched great road; a rutted track with grass down its middle. |
| Junctions | No shape of their own: the roads' paint meets. | A fork with a green in it, a signpost. |
| Bridges: how many, what kind | 14 bridges (10 stone, 4 timber), 25 fords, no ferry. Two looks: stone when on a great road or over more than one tile of water, else timber. One width. | The kind follows the water, the road's rank and who built it. |
| A bridge's deck | Level, at its higher bank's height, so low over the water. | Over the flood; a stone one rises to its middle. |
| A bridge's ends | Steps with a cart ramp down to a lower bank (`bridgeFall`), where the banks differ. In this world they never do: all 14 bridges stand between level banks (the 10 read after painting: deck and both banks at 0, no step). The road turns sharply at the end in places. | An earth ramp held by the abutment's walls; the road meets it straight. |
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

No route changes.

**Built 2026-12-15** (`ROAD_BED` in `data/world.js`; `roadBed` in `gfx/worldways.js`; applied in `gfx/tileatlas.js` `atlasChunk`; suite `roadbed`). As built it differs from the plan below in these ways:

- **The height along the road** comes from the land as painted (the atlas's steps), not from `RZ` (the generator's smooth heights, which the painted land does not follow). Through a 7 px step it is a ramp at `grade` (0.15: 47 px long), half cut into the high ground and half banked over the low, its middle on the step's edge. Where steps crowd it may climb up to twice that.
- **Where it applies:** only where a road climbs a step, or a step's edge runs within its width and banks. In the show world that is 16 stretches, 1,035 px of road in all. Flat roads are untouched, and so is every chunk without such a stretch.
- **Roads sharing a way share one bed:** the pieces' ends at one place are one joint, so a junction has one height.
- **Across the road:** level over its width and `side[0]` px more (1), then eased back to the land over `side[1]` px (6). The banks are that wide so they are painted as sloping ground, not as a comb of small faces.
- **Limits:** `most` is 8 px (a whole step and a little). None on water or on the massif. It is **not** kept out of holdings.
- **How it is painted:** the px the bed moves are drawn again from the ground's own picture at their new height. A slope of up to 2 fine px a px is the ground drawn out, as the massif's slopes are; anything taller is an earth or rock face, as a terrace's. No ditch line.
- **One land for all:** the chunk's lift (`rec.lift`, so `liftAt`) is the bedded land, so the 2D map, the 3D ground and where a figure stands agree. In 3D the 4 px grid shows the ramp well; no finer grid was needed.
- **The rules are untouched:** the walkers' ledges (`ledgeBits`) and `atlasHeight` read the land as before; a road's tiles always passed a step. W1–W4, W7, W8 and B2 held.
- **Not built:** the ford's dip (§5, stage 3), the ditch line, walls on tall cuts (R3).
- **Cost:** `roadBed` takes 30 to 60 ms once for a world's roads (71,664 pieces in the show world), about a tenth of `waysOf`.

The plan as first written:

- **Along the road:** the even climb `RZ` already gives. Where the land rises over it the road runs in a cutting; where the land falls under it, on an embankment.
- **Across the road:** level over its width. Then a side slope back to the land: about 1 px out for 1 px of height on fill, steeper on a cut.
- **Limits:** a cut or fill of `ROAD_BED.most` px at most (6 to start). Where more would be needed the bed keeps the land's own slope there (R4 is the cure for those places). Never under the water beside it. None inside a holding's walls or on a lot.
- **At a bridge:** the bed meets the deck's height at each end. This is the bridge's ramp (B1).
- **At a ford:** the bed falls to the water's edge on both banks.
- **Where it lives:** one layer over the land's height (`WorldGround.height`), so the 2D map's lift, the 3D ground and where a figure stands all read the same land. Made a chunk at a time and kept with it.
- **How it is painted:** a cut bank as a short earth face on the high side (as a terrace's face is painted), a fill slope as grass, a dark line for the ditch at the foot of a cut.
- **In 3D:** the ground's grid is 4 px (`WORLD3D.step`), a road about three cells wide. To be seen in a picture before it is kept: whether a bed that narrow reads, or the grid needs to be finer along roads.

**Road ends, built 2026-12-15** (the owner: "Can we make road end more blend and not look like circle?"; `roadEnds` in `gfx/worldways.js`, `WORLD_WAYS.road.fade`; suite `roadends`). Every road ended at its holding in a round knob. A dead end now narrows and thins out into the land over its last 18 px; a short spur fades within its own length. Not done: where a short link road loops back onto the road beside a holding, a small bump stays on that road's edge (it is the road's route, from the generator, not an end).

### R2. The road by its rank

| Rank | Width | Surface | Edges |
|---|---|---|---|
| Great road | 16 px | Gravel, crowned (lighter down its middle); stone setts with a kerb near a city, town or castle, as today | A firm edge, a ditch line and a mown verge each side |
| Track | 10 px | Dirt: two ruts, grass between them | Ragged, as today |
| Estate track | 7 px | Worn grass, one trodden line | Fades into the land |

- **A fork:** the roads part round a small green; a signpost stands in it (R3).

#### A holding's own ways (built 2026-12-25)

The owner: "recheck all the roads and path in towns, holdings ... make it connect to structures", "match with biomes and theme", "City or high prospect holdings should have a very well foundations and city roads or ground tiles like in stone or city pavement". The painter's work, and a lane's ground kept clear of trees and boulders (`gfx/worldways.js` `townWays`; numbers in `WORLD_WAYS.town` and `road.looks`): the roads' painter draws them after the world's roads, so the 2D and the 3D views show the same ground.

| Grade | Holdings | Lanes to doors | Square | Round a building |
|---|---|---|---|---|
| 0 | Hamlet | Trodden footpath | Trodden earth | Its yard |
| 1 | Village, fort | Dirt | Trodden earth (a village's green stays grass) | Its yard |
| 2 | Town, castle | Gravel | Cobbled | Its yard |
| 3 | City | Stone setts | Stone setts | A paved walk |

- **Standing:** a holding rich (prosperity 70 or over, until under 62) is a grade up; poor (under 30, until over 38) a grade down. Its ground is painted again the day its grade changes.
- **A way to every door:** from the door to the road, the square or a lane already laid, 22 tiles at most; a street's or a square's kept ground is free to it.
- **Paving by people:** Vale grey setts, League pale limestone, Karn dark granite slabs, Sylvan mossy flags, Horde red sandstone. **By land:** sandier in the desert, frosted in the snow, boards across a way over a marsh. A stone road near a holding takes that holding's look.
- **Townspeople keep to them** (2026-12-28; `world/townfolk.js` `TownWalk` `follow`, `toll`; `TOWNFOLK.cost` `off`, `slack`): a tile a street, a lane or the square runs through costs as a road, any other 2.5 times its ground; they walk on the line drawn, and cut a corner only where that is no dearer than the way round. Of their ways from home to work at 49 holdings 14% is off the ways (27% before), 7% longer in all; what is left is the last steps to a door and yards no lane runs between. The town watch's rounds are as before.
- **Not done:** bands on the map do not seek the lanes; a lane has no speed of its own.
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

- **Built 2026-12-15, the ramp only:** a bridge's deck ends and both its banks' road joints stand at the higher bank's height, and the bed falls away from them at `ROAD_BED.grade` (`roadBed`). The bridge's own picture then finds its bank at its deck and draws no steps (`bridgePic` is unchanged; its steps remain for a bank the bed cannot reach, such as one on the massif). **In the show world this changes nothing:** every bridge already stands between level banks. It is tested on made-up banks only (`roadbed`). The abutment's side walls and the straight lead are not built.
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
| **1** (built 2026-12-15) | R1 the bed, with B1's ramps (they are one shape) | The painted world (W5, W6) moved. W1–W4, W7, W8, B2 and the generator's sums held, as measured. |
| **2** | R2 widths and surfaces by rank; B2 the kinds | W5, W6 |
| **3** | R3 what stands by a road; §5 fords | W5, W6 |
| **4** | R4 the route, bridges at any angle | All of them (W1–W8, the layer sums), and the bridge suites' fixtures. A world kept on a device keeps its old roads. |

Suites to run with each: `roadbed`, `roadends`, `bridgelevel`, `bridgeplace`, `bridgeroads`, `bridges`, `crossingwalk`, `roadband`, `straightways`, `atlasledges`, `tileatlas`, `world3d`, `structure`.

## 7. Choices for the owner

1. **Start with stage 1?** Answered 2026-12-15: yes ("Ok go"). Built.
2. **Bridge ends:** ramps in place of the steps. Taken with stage 1 (the owner's "Ok go" was to "the road bed and the bridges' ramp ends").
3. **The hump on a stone bridge:** 2 to 3 px at its middle, or keep every deck level.
4. **The route (stage 4):** wanted, later, or never. It gives new roads to every new world and every fingerprint is re-recorded.
5. **2D as well as 3D?** Built as both (the recommended choice; the owner did not answer it by itself): one land is read by both.

## 8. Not in this plan

- Streets inside a walked town: done 2026-12-15 (`Steps3D`).
- The stairs an assault's men climb on the map.
- Tolls, traffic and repairs as rules of the game: only their looks are here.
