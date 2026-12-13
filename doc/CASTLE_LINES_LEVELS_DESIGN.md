# Castle lines and levels: walls in layers, castles on heights

Status: **T3 built** (levels in the land, 2026-12-12; §3.6); **T1 built** (lines on the map, 2026-12-12; §2.6); **T2 built** (lines in the fight: §2.7); **T4 built** (levels walked and fought, 2026-12-12; §3.7); **T5 in part**: "Raise an outer wall" built (2026-12-12; §2.8), city G built (2026-12-12; §2.9), fort G built (2026-12-12; §2.10). T5 is done (the owner, after the parts' design: "Can we also have a design for multi-layered walls? And multi-layer height castle?").

**The owner's answers** (2026-12-12): the reading is right (1: "Yes"); how common, as recommended (2); the land is not reshaped round a castle: "No, instead the holding or castles should find the best spots. Or world generation should have that kind of layer" (3, so §3 sites castles on land that already steps, and the generator makes such land); the wall in two storeys is wanted (4: "Yes", built with the parts' P2); the order as recommended (5: the parts' P1 and P2, then T3, then T1).

How the two requests are read here:
- **Multi-layered walls**: more than one wall round a place, one inside another, so an attacker must take each in turn. §2, **lines**.
- **Multi-layer height castle**: a castle whose wards stand at different heights, stepping up to the keep. §3, **levels**.
- A third reading, a single wall with two storeys of defenders, is small and is §4.

It builds on:
- `doc/CASTLE_LAYOUT_DESIGN.md`: the plans, their wards and arrangements.
- `doc/CASTLE_PARTS_DESIGN.md`: the parts (its waves P1 and P2 come before this design's).
- `doc/FORTIFICATIONS_DESIGN.md` §11: the garrison's defence, which already falls back from the curtain to the inner ward.
- `doc/MOUNTAINS_DESIGN.md` and the land's levels (`WM.elev`, `GEN_RELIEF`).

Pictures (`doc/concepts/castle-lines-levels/`): `lines-plan.png` (a castle with three walls, and a cut through them), `levels-section.png` (a castle on three levels, cut and plan). Slate numbers are built today, red ones are designed here.

Words used:
- **Line**: one whole circuit of wall. Lines are counted from outside: line 1 is the outermost.
- **The main line**: the line that carries the holding's wall level (`t.wall`) and its great towers. Today's curtain.
- **The lists**: the strip of bare ground between two lines.
- **Level**: one step of the land's height, about 0.85 m, drawn as 8 px of face on the map (`WORLD_TERRAIN.lh`). `WM.elev` holds 11 for each level (`GEN_RELIEF.per`).
- **Terrace**: a ward's ground made flat at one level.
- **Revetment**: the stone face that holds a terrace up.

## 1. Today

**Lines.** Two at most.
- The curtain, and inside it a ward's own wall where the plan has one (`WardWall`, `p.inners`): a castle's corner ward (A), its inner ring (C), a city's citadel.
- The inner wall is the curtain's own type and height.
- In an assault the garrison falls back once: from the curtain into the ward, whose gate shuts behind it (`WALL_GARRISON.ward`).
- No holding has two whole circuits close together, and none has three lines. Castle C, "a ring within a ring", was designed with "a lower wall all round"; as built its inner ring is a small ward (8 by 10 tiles) in a court of 22 by 25.

**Levels.** The land has them; the castles do not use them. Measured on seed 1's 19 walled holdings:

| What | Measured |
|---|---|
| Levels the ground spans inside one ring | From 2.0 (Redspire) to 12.3 (Karn Hold); 4.6 at Ashford, 7.2 at Wardenhall, 8.3 at Sunreach |
| Rings whose ground spans 2 levels or more | All 19 |
| The keep's ward against its ring's mean level (the 9 holdings with such a ward) | Higher by half a level or more at 2 (Granitegate +1.0, Dunrak +0.6); within a third of a level at 5; lower at 2 (Ashford's citadel −0.7, Tidewatch −1.2) |

- A wall already rides the land (`TownWall.lifts`: each half tile of its line takes the land's lift), and a building is drawn at its ground's lift. So a castle on a slope looks tilted rather than built in steps.
- A plan is fitted by water, rock, roads and cover (`CASTLE_PLANS.fit`). Height inside the ring plays no part, so the keep's ward is on the high ground only by chance.
- The walked town is flat. The assault is fought on the map's own ground.

## 2. Lines: walls in layers (`lines-plan.png`)

### 2.1 The rules

1. **Up to three lines.** Most holdings keep one or two, as today. Three is the most (`CASTLE_PLANS.lines.most` 3).
2. **Each line inward is stronger and higher.** The main line carries the holding's wall level. A line outside it is lower and thinner. A line inside it is drawn a step higher (`rise` 4 px, the parts' design §3.2), so its men see over the line before it.
3. **The lists are narrow and bare**: 2 or 3 tiles (`lists:[2,3]`). No lot, no tree, no nook. A man there is under the next line's walk.
4. **Gates out of line.** A line's gate stands at least `turn` 4 tiles along its wall from the gate of the line before, or on the next side round. The way in turns in the lists; a ram must turn with it.
5. **The outer line gives no shelter to whoever takes it.** Its towers are open at the back, and its walk has only today's low rail on the inner side.
6. **The moat lies outside line 1**, as it lies outside the curtain today.

### 2.2 The outer line's pieces (`DEFENCES`)

| Piece | Row | What it is |
|---|---|---|
| Outer wall | `wall.mantle:{n:'Outer wall',lv:1,z:16,over:18,para:4,thick:3,crown:[7,4,6],kerb:2,rail:[3,2,4],slit:6,watch:true}` | A low stone wall with a walk. A stone or great castle's line 1 |
| Half tower | `tower.half:{n:'Half tower',look:'round',out:3,up:0,open:true}` | A half-round tower flush with the walk, open to the court. One every 6 tiles and at each corner |
| Outer gate | today's `gate.posts` or `gate.gatehouse`, one type under the main gate's | Its own gate towers are half towers |

A fort's outer lines are earth: a ditch and a bank each (the parts' design §3.6), no wall.

### 2.3 Where lines appear

One new arrangement for each kind (`CASTLE_PLANS`, `CITY_PLANS`), and one change to an old one.

| | Arrangement | Shape | Chosen where |
|---|---|---|---|
| Castle G | Concentric | Two whole circuits 2 or 3 tiles apart, the keep's ward inside the second: three lines. About 24 by 26 tiles outside (today's largest rings are 24 by 25) | Flat open ground, great walls, the seat of a realm's ruler; one a realm at most |
| City G | Outer town | The town wall of today, and a second, lower wall round the houses that stand before its main gate (the owner, 2026-12-12: "Before its gates"). **Built** (§2.9) | A Vale or League city with room before its main gate |
| Fort G | Hillfort | Two or three rings of ditch and bank, a palisade on the innermost, the gates out of line. **Built** (§2.10) with one ring: the palisade, the lists, a bank and its ditch | A rise; the Horde and the elves |
| Castle C | A ring within a ring | As built, with its inner ring a step higher. No change of shape | as today |

**Built by you**: the estate's Fortify page gains "Raise an outer wall" for a castle of yours with stone walls or better and room round it. First cost: 0.6 of its main wall's. **Built** (T5, §2.8); its count is kept in its plan's record, not a new field `t.lines`.

### 2.4 In a siege

| Rule | Number |
|---|---|
| **Line by line.** The garrison holds the outermost line that stands. When a way in is made it falls back to the next and that line's gate shuts, as the inner ward's does today | `WALL_GARRISON.ward` becomes each line's |
| **Where the garrison stands.** A watch on line 1, the strength on the main line | `WALL_GARRISON.lines.share:[.35,.65]` |
| **Shooting over.** A man on a line a step higher than the line before it shoots at anyone in the lists and on that line's walk | `lines.over` 1 step |
| **No shelter on a taken line.** Your men on line 1's walk or in a half tower have no cover from the next line's shots | the parapet's cover × 0 from behind |
| **The ram turns.** In the lists a ram moves at half speed | `lines.ram` .5 |
| **Engines.** A trebuchet's stones fall on the line it faces until that line is breached | no number |
| **A lord's siege and the fight resolved for you.** Each line beyond the first: the siege lasts a quarter longer and the defenders count 15% stronger | `lines.days` 1.25, `lines.power` 1.15 |

### 2.5 How it is built

- **Refactor first.** `WardWall` is already a line of wall round a box inside the curtain. It becomes `WallLine`: a line inside or outside the main line, with its own wall row. `p.inners` becomes `p.lines`; the old names stay as aliases. Every ring of today gives the same pieces before and after.
- Pieces keep their names: the main line's as today (`N1`, `gS`, `tNE`); an inner line's begin with `i` as today; an outer line's with `o`.
- `MapPlan` lays the outer line outside its ring, the lists between; the router lets men pass only by its gates; lots and trees keep off the lists.
- The walked town and the assault read `p.lines` (the parts' design P1 makes the walked town read ward walls; this is the same road).

### 2.6 Built (T1, 2026-12-12)

The owner, 2026-12-12: "Go" (T1 after T3).

- **The refactor** (`world/mapplan.js` `WallLine`, was `WardWall`; `p.lines`, was `p.inners`). The old names stay as aliases. Every ring gives the same pieces: `worldprint` seed 1 unchanged.
- **The seat** (`CastlePlan.seat`, `CASTLE_PLANS.lines.folk`). A castle of great walls, of a culture in `folk` (Vale only, §5), its realm's castle nearest its realm's capital: one a realm at most. Its row G comes first only on ground under `land.rise` (`LAND.seat`). The other holdings' order is unchanged (`choose` splits the seat's rows off, `chooseOf`).
- **Castle G** (`CASTLE_PLANS.castle.G`). Built as a **corner keep**, not a ring: castle A's box (`front` 16 to 18, `deep` 17 to 21) is the main line, the lists (`lists` 2 or 3 tiles) and the curtain go round it, and the keep's ward (`ward` 8) stands in a back corner of the main line, its wall ending on it. A ring keep (C's shape) was tried first: at 26 to 28 by 28 to 30 tiles it had no room for a 4-wide building and found no place on any world tried. On the test world G is 24 by 23 tiles outside.
- **Where it is laid** (`CastlePlan.make`). A seat tries G before any other row: first one that keeps every work, then one whose houses stand outside its walls, as a town below a great castle; `lines.tries` 96 of its places are tried for its works (24 for any other row). It is still rare: on 20 worlds of the test world's size (seeds `LINES 11` to `LINES 30`) 3 Vale seats are a G. Water on its line, and a mine's vein under its lists, rule most places out. On world 1, Wardenhall (the Vale seat) has no room for one (Highmoor's walls within 5 tiles, water to the north), so world 1 is unchanged.
- **The curtain is the outer line** (`DEFENCES.kits.outer`, `world/defences.js` `Defences` kit): its walls `wall.mantle` (lv 2, a low stone wall: walk at 16 px, the great wall's at 26), its towers `tower.half` (flush with the walk), its gate `posts`.
- **The lists** (`CastlePlan#inLists`, `listTiles`): bare. No lot stands on them (`stands`, and every slot is within the main line, `inBox`), and nothing grows there (`TownWall.picOf`).
- **The main line** (`WallLine` `main`, its pieces `i2…`): a whole circuit a tile outside the main box, open only at its gate. Its towers are every `lines.towers` 6 tiles, off its gate, and a drum where the keep's ward's wall meets it. It is a step over the curtain, the keep's ward a step over it (`inner.rise` 4 px a line: walks at 16, 30 and 34 px on the test world).
- **Gates out of line** (`CastlePlan#listsWay`): the main gate stands at least `lines.turn` 4 tiles along the front from the curtain's gate, or on a side. The way turns in the lists, crosses the court and goes on to the keep's ward's gate. That gate faces the court as before; it is not held `turn` tiles from the main gate.
- **Not yet**: "Raise an outer wall" (T5). (A half tower's open back and the garrison line by line: T2, §2.7.)
- `tests/castlelines.js` (world 1 and the world `LINES 11`, Aldbrook's castle G).

### 2.7 Built (T2, 2026-12-12)

The owner, 2026-12-12: "Go" (T2 after T1), and "Go" again (the rest of T2).

- **Line by line** (`battle/ringworks.js` `RingWorks#rows`, `linesDown`; `battle/wallgarrison.js`). A concentric castle's lines within its curtain, outermost first: its main line, then its keep's ward. Any other castle's wards are one line, as before, so its fight is unchanged.
- **Where the garrison stands** (`WALL_GARRISON.lines.share` .35 and .65). Of its shooters a third or so on the curtain (by its gates, a watch on each side, its tower tops), the rest on the main line's walk and drums from the start, nearest you first (squads of kind `ward`). On the test world: 11 of 17 shooters on the main line.
- **Each line in turn** (`WallGarrison#gap`). The curtain broken (its gate rammed or a stretch down): your ladders go up against the main line only, and the curtain's men leave it, its towers too, and fall back onto the main line, by the court inside its gate (`RingWorks#courtIn`, `WallGarrison#courtOf`). Its gate shuts `ward.shut` 4 s on, once no man stands in it and none of those men is still outside, or `lines.wait` 20 s on at most, or as soon as yours come within `lines.near` 5 tiles of it. Its own men idling in its gateway are sent `lines.deep` 3 tiles in; once the wait is over, any still in it step just inside, and it shuts. Any left outside are shut out. On the test world the main line's gate waits the full 20 s. The main line broken: the same at the keep's ward. The ram works each line's gate in turn (`ramGate`).
- The main line's gate stands open while the curtain holds, as an inner ward's does, so the curtain's men can fall back through it.
- **A lord's siege** (`CastlePlan.extra`, `siegeDays`; `CASTLE_PLANS.lines.days` 1.25, `power` 1.15; `world/realms.js`). A line beyond the main one: the siege takes 1.25 times the days (Aldbrook: 7 days, not 5), and the defenders count 1.15 times as strong when it is resolved. The siege and estate windows give the days.
- **Shooting over.** Nothing in the fight stops a shot or a man's sight at a wall (only woods and higher ground do, `battle/terrain.js` `blocksView`), so a man on a higher line already shoots over the line before it at anyone in the lists or on its walk. No `lines.over` number was needed (a higher man's longer reach is T4's, §3.4).
- **No shelter on a taken outer line** (`RingWorks#bare`, through `WallRules#cover`). A man on the curtain's walk has its parapet's cover (`SIEGE_WALL.cover`) only from a shot loosed on the country side; from the lists behind him, none. Towers gave no cover in the fight before, so a half tower needed nothing.
- **The ram in the lists** (`RingWorks#ramMul`, `WALL_GARRISON.lines.ram` .5). The ram is your men before a shut gate; at the main line's gate it does half the harm a second. The curtain's gate and the keep's ward's, whole.
- **Engines** (`RingWorks#mark`; `WallRules#weakest`). Your trebuchets' stones fall on the curtain's weakest stretch while the curtain stands; once it is broken, on the main line's; then on the keep's ward's. The stretch you click still comes first.
- **The half tower's open back** (`engine/model.js` crownRing `rf.open`; `engine/defmodels.js` round; `gfx/scenedraw.js` `DefenceArt.fit`'s `back`). Its top has its parapet and merlons on the country's half only; on the castle's half its floor runs out to the rim. The way into the castle is found from the tiles round it (away from the country's), to 45 degrees, and is in the picture's key, so no other tower's picture changes.
- **The walked town** (`scene/maplayout.js`; `Defences#kitKey`; `tests/castlelines.js`). Its curtain was drawn there as a plain stone wall with the usual towers; it now takes the map's kit, its outer wall and half towers. Castle G walked in peace has its main line and its keep's ward where the map has them, each gate a way through, the keep reached from its gate; each line drawn; its half towers open toward the castle.
- `tests/linesfight.js` (the world `LINES 11`, Aldbrook stormed).

### 2.8 Built (T5: "Raise an outer wall", 2026-12-12)

The owner, 2026-12-12: "Go repair and start 5". Asked whether to bend the room rule (no castle on the test worlds has room), the owner chose "Keep the design".

- **Who may** (`world/castleplan.js` `CastlePlan.raised`; `CASTLE_PLANS.lines.raise`). A castle with a plan, stone walls or better (`wall` 2), one line. Its new curtain stands `lists`+1 = 3 tiles out all round. That ring, and `room` 2 tiles past it (its moat's width more), must hold no lot or field, no water, rock, ore or bridge, and no other holding's walls (`CastlePlan.raiseRoom` lists what stands there).
- **Rare, as designed.** On world 1 and the worlds `LINES 11` to `13` no castle has the room: castles turn their backs to rock or water (§4.4 rule 0 of the layout design) and their farms, mines and quarries stand 2 to 5 tiles from their walls. The estate says so: "No room: houses, fields, water or other walls stand where it would go."
- **The plan raised** (`CastlePlan.raiseOf`). `CastlePlan.outerRecord` prepares the saved layout. `Buildings.raiseOuterWall` applies it when construction finishes and refreshes occupancy, roads and the map. The castle's record gains its lists (as castle G's) and a box 3 tiles wider each side: its old curtain is now its main line, its court and buildings as they were. Its old gate is its main gate (the record's 18th field, its tile; `listsWay` takes it). The new curtain's gate is the nearest along its front `lines.turn` 4 tiles or more from it, with dry land before it, so the way in turns in the lists. A postern is placed anew in the new curtain.
- **Its roads** (`RingRoads.leadOf`, `world/ringroads.js` `RingRoads.raised`). Each road that came straight to the old gate is led anew from where it reaches the new curtain: round outside it to its gate, through the lists to the old gate, and on in as it ran. Its old stretch in the lists is taken up. It is laid each time the roads are led round the rings, from the road's own path (kept as `orig`), so a loaded game lays it the same. A road that finds no way round keeps a gate where it crosses.
- **The estate** (`ui/estate.js` `linesRow`, under the walls' row; `world/buildings.js` `linesCost`, the project `lines`). "Raise an outer wall": 0.6 of the main wall's gold and materials (390 gold for great walls), its days as the walls'. Done: "Outer wall: Raised". If the room is gone when the masons finish, the gold comes back. War's damage and a breach stop the work as they stop the walls'.
- **Then** it is a concentric castle in all else: two lines in its fight (T2), a lord's siege 1.25 times as long (`CastlePlan.extra` now reads the plan in use, not the generator's), its lists bare. Saved with its centre's lot's record; `MapPlan.key` includes it, so the map lays it at once.
- `tests/raisewall.js`: world 1's castles each say why not; the room made for one (Skullrock: its lots in the way pulled down, its rock and water made open land) and the wall raised from the estate; the plan, the gates out of line, the court unchanged, the cost, the siege days (5 to 7), the lists bare, the road led to the new gate, kept through a save and load.

### 2.9 Built (T5: city G, the outer town, 2026-12-12)

The owner, 2026-12-12: "Go repair and start 5". A whole second ring round a city, as first designed, fitted no city on 30 worlds the test world's size (water and other holdings' land round them). Asked, the owner chose "Before its gates": the outer town and its lower wall stand only before the city's main gate, and join the town wall at both ends, a walled suburb.

- **The row** (`data/cityplans.js` `CITY_PLANS.G`; `use.city` A, C, E, G). Laid out as row A, then its curtain pushed out `town.deep` 7 tiles on its main gate's side (`CityPlan.suburbOf`). The old town must hold `town.core` 0.6 of the houses the city needs, and the whole all of them. Its depth is the record's 23rd field.
- **Who** (`CastlePlan.LAND.town`, `CastlePlan.FIRST`). A city of the Vale or the League (`folk`). Tried first, as a seat's row is; where it does not fit, the city takes its other rows as before.
- **Its walls** (`world/cityplan.js` `main`, `onLine`; `world/mapplan.js`, `world/defences.js` `only`, `kitOf`). Its old wall on that side stands as its main line, a line with two ends on the curtain (`WallLine`), its gate where its main street crosses it, in line with the outer gate. Only the curtain before the outer town takes the outer kit (mantle walls, half towers); the rest is the city's own wall (a piece takes the kit where most of its tiles lie past the main line). The walked town the same (`scene/maplayout.js`).
- **Its gate and road** (`CityPlan#tryRow`, `lay`). No other gate on that side. A road of the city's own must still come in by the outer gate once it is moved out (`gateOf`); the street from the outer gate to the main gate, and the tiles before the outer gate, must be dry (no deposit or bridge: Ashmarch's ore, `LINES 14`, sent its road round to the north gate).
- **Inside** (`ringAt`, `takes`, `grows`). A street along the old wall; no lot on the main line or that street. The outer town's houses grow out from its gate, not from the square (`grows`), so it fills with the rest of the town. It is one row of houses deep: 7 tiles hold the lane inside the curtain, a row of houses, the street and the old wall. Ashmarch: 4 dwellings in it, 2 slots left at the town's edge.
- **In a siege**: its main line counts as a line (`CastlePlan.extra` 1: a lord's siege 1.25 times as long). In the fight the main line is treated as a ward's wall (`RingWorks#rows`: a main line with ends is no circuit), so the garrison holds the curtain and the city as before.
- **How often**: 7 cities on 30 worlds the test world's size (`LINES 11` to `40`), all Vale: Ashmarch (14), Bramley (21), Wardhollow (23), Oakstead (26), Brammoor (32), Wardstead (36), Highbrook (39). None on world 1, so seed 1 is unchanged.
- Fixed on the way: `RingRoads.raised` now looks at castles only (a city's record has a 17th field too, and a city plan is a `CastlePlan`).
- `tests/outertown.js`: world 1 has none; row G for the Vale and League only; on `LINES 14` Ashmarch's outer town 7 tiles deep on one side, its main gate in line with the outer gate, its main line's two ends, a road in by both gates, houses in it and none on its main line or street, the curtain low only before it, the walked town the same, kept through a save and load.

### 2.10 Built (T5: fort G, the hillfort, 2026-12-12)

The owner, 2026-12-12: "Go" (fort G, the last of T5).

- **The row** (`data/castleplans.js` `CASTLE_PLANS.fort.G`; `use.fort` A, B, C, E, F, G). Castle G's machinery: lists 2 or 3 tiles across (`lists`), the main line a whole circuit past them, its gate 4 tiles out of line with the curtain's. Its keep stands in the middle in no ward of its own (`keep:'mid'`): its main line is the plan's one line within (`CastlePlan#wardWall` gives the main line alone).
- **Who** (`CastlePlan.LAND.hillfort`, `CastlePlan.FIRST`). A fort of the Horde or the elves (`folk`) whose land rises (`CASTLE_PLANS.land.rise`, 11 at least). Tried first, with the seat's many tries; where it does not fit, the fort takes its other rows.
- **One ring, not two or three.** A second bank would make the fort 6 to 8 tiles wider; it fitted no fort's ground on the worlds tried. One bank round the lists, its ditch outside, and the palisade within: two lines, as castle G's curtain and main line.
- **The bank** (`data/defences.js` wall `bank`, kit `bank`; `world/defences.js` `any`). The curtain's pieces: an earth bank (soil, a turf walk, its foot spread by its batter) 9 px high, crowned with stakes; stake platforms for towers, timber gates. A kit with `any` is laid at any wall level (a fort's palisade is 1). The elves' bank is a hedge (`engine/defmodels.js`, the sylvan style's `bank`: a leaf crown).
- **The ditch** (`world/townwalls.js` `TOWN_WALL.ditch` width 1; `world/mapplan.js` `MapPlan#ditch` `dry`, `dugOf`, `dug`, `moatW`). A kit with `ditch` digs one, laid as a moat is (its band, its roads led round it, a bridge before each gate) but a tile wide, no fill to the world's water, no water: `moat.dry`. On the map it is shut but at its bridges, as a moat's water is; not water to the painter (`TownWall.moats` skips it); drawn as dug earth a tile a piece, its far bank's face lit, its sides shaded, its near rim light (`MoatArt.ditch`, `SETTLE_ART.moat.ditch`), its plank bridges as a moat's (`MoatArt.bridges`); on the full map its earth's colour. In the walked town it is no way, its bridges one (`scene/maplayout.js`). In the fight it is crossed as a marsh is (`TKIND.marsh`: foot .7, horse .5) and is dry ground for a ladder's foot (`RingWorks#lay`, `wet`).
- **Corners.** The Horde's trace is round (eight sides) and its cut corners reached into the palisade's corners (`LINES 15`'s Dustmaw: three ends in its main line). A plan with lists now cuts its corners no deeper than leaves a tile of lists round its main line (`CastlePlan.rec` `room`, `4*ls-5` half tiles).
- **In a siege**: its palisade counts as a line (`CastlePlan.extra` 1: a lord's siege 1.25 times as long); in the fight its rows are castle G's with no keep's ward (`RingWorks#rows` `[[main], []]`): the garrison holds the bank and the palisade line by line.
- **Its ditch at a cut corner** (`gfx/scenedraw.js` `MoatArt.ditch`). It was drawn a whole tile at a time, so at the eight-sided trace's corners it went down in steps beside the bank's diagonal (the owner, 2026-12-12: "check some of the diagonal walls missing or incomplete"). A tile on a straight run is still drawn whole; at a turn only the band its runs lie in, measured out of the wall's outer face (`MapPlan#faceOut`, aslant at a cut corner), with the pockets between its steps, and its banks' faces drawn along that edge: the ditch runs aslant as the bank does. Checked on the five hillforts of `LINES 11` to `34` (Linmere, Elderdell, Dustmaw, Scorchwell, Greyreach): palisades whole, bank diagonals whole, ditches aslant.
- **Its turf by climate** (`data/scenes.js` `WALL_DRESS.desert.turf`, `DefenceArt.dress`). The bank's walk is turf (`moss`); in the desert it stood bright green on the sand (the owner, 2026-12-12: "Why there's a green color on the wall"). The desert's dressing now dries all of it to sun-bleached grass and sand, and the outline the model shades from it too (`engine/model.js` shades each outline px from what it borders). The frost's snow already covers it; the grassland and the swamp keep it green; the elves' hedge on its crest is their living leaf, kept.
- **Its court's light** (`gfx/tileatlas.js`, `TILE_ATLAS.light.court` .25, `TownWall.courts`). A hillfort stands on a rise, so its court spans three or four levels; the land's light (each slope lit or shaded, the high ground's shade) drew dark bands across it (the owner, 2026-12-12: "Why i see a weird two dark circles"). Within any ring's walls that light is now a quarter as strong: the court reads as level, trodden ground, the hill outside as before. The levels are not changed (no castle moves a tile's level, §3.6).
- **How often**: on `LINES 11` to `18`, Linmere (12, elves), Elderdell (13, elves), Dustmaw (15, Horde). World 1 has none.
- `tests/hillfort.js`: on `LINES 12` Linmere and `LINES 15` Dustmaw, the row, its rise and folk, its lists and main line whole, gates out of line, siege days, the bank's pieces and look, the ditch a tile out and its bridges, shut on the map and no water, drawn, the walked town, and (Linmere) the fight's marsh and rows.

## 3. Levels: a castle on heights (`levels-section.png`)

### 3.1 The idea

Use the land's own levels, and never reshape the land round a castle (the owner, 2026-12-12: "the holding or castles should find the best spots. Or world generation should have that kind of layer"). Two halves:
- **The castle finds stepped ground.** Siting and the plan's fit look for land that already rises in steps toward one side, and put the keep's ward on the top step and each ward on a step of its own.
- **The world makes stepped ground.** The relief gains **tiered hills**: knolls whose sides rise in two or three benches, laid with the land, before any holding stands. A castle's siting finds them like any other strong ground.

A ward's ground is the land's as it lies: its tiles may differ by a level. Where a ward's wall stands on a step of the land, its face below the wall is a **revetment**. The way up is a **ramp**: the road's own smoothing (`GEN_RELIEF.smooth`) already gives one, since a way never meets a step.

Because the levels are the land's, the map's painter, the router's slopes and the fight's ground all know them already.

### 3.2 The rules

1. **Stepped ground counts as strong ground.** `placeStrong` (step 5c) scores a site by its cover; it gains a term for its **tiers**: how many levels the land rises from the site's front to its back, inside a castle's box, a level counted for `PLACE_FORT.tier` .15, three at most. Cover still comes first: a covered site with tiers beats both.
2. **The keep's ward on the high ground.** A plan's fit gains `CASTLE_PLANS.fit.high` 6 for each level its keep's ward stands over its ring's mean (a level under it costs the same). Where no cover decides the back, the high side is the back.
3. **Walls on the steps.** The fit gains `fit.step` 2 for each tile of a ward's wall that stands on a step of the land, the higher side inside. So a ward's edge follows the land's edge.
4. **A ward on one step.** The fit pays `fit.spread` 1 for each level its ward's ground spans beyond one.
5. **Nothing is moved.** No tile's level changes for a castle. Where no site has steps, the castle stands as today.

It applies to every arrangement with two wards or more: the corner keep (A), the wards in a row (B), the ring within a ring (C), the shell on a mound (D), a city's citadel, a fort's motte (B). No new arrangement is needed: **B, the wards in a row, is the hill castle** of the picture when it finds a tiered hill. A motte (the parts' design §3.6) is a tiered hill's top where one is found, and drawn there otherwise.

### 3.3 Where it is made

- **Tiered hills, in the generator's relief** (`GEN_TIERS`, first numbers `{every:900,r:[5,8],steps:[2,3],rise:[1,2],flat:.6}`): about one a 900 open tiles, 5 to 8 tiles across, 2 or 3 benches each 1 or 2 levels high, their tops flat. Made with the land, before the water and the places (seeded streams only), so rivers, roads and holdings all find them as they are.
- **Siting** (rules 1 to 4): `placeCover` gains its tiers (`placeTiers`); `CastlePlan`'s fit its `high`, `step` and `spread` terms.
- **On the map.** The land's faces are drawn by the tile painter as any step. Where a step lies under a ward's wall its face is a revetment: courses of the wall's own stone (the painter asks `TownWall`). The wall on top rides its lift, as today.
- **In the walked town.** Each point takes its land's level (`SCENE_LIFT`, 8 px a level over the gate's; as built, §3.7). Ground, folk and buildings are drawn that much higher; a step's south face shows earth, or the revetment under a wall. Height changes only where the land's road eases it.
- **In the assault.** The ground is the map's own, so the steps are there. Two rules are added (§3.4).

### 3.4 In a siege

| Rule | Number |
|---|---|
| **A ladder against a wall on a revetment** takes 2 s more to raise for a level; at 2 levels or more none can be raised, and the line is taken only by its gate or a breach | `SIEGE_FIGHT.ladder.level` 2, `sheer` 2 |
| **Shooting down.** Each level a shooter stands over his target adds 8% to his reach, three levels at most | `RING_FIGHT.high:{reach:.08,most:3}` |
| **Climbing.** Men on a ramp move as on any slope of the land | `SLOPE`, as today |

### 3.5 Lines and levels together

A line that is also a level higher is the strongest thing this design makes: the outer wall low on the slope, the main curtain on a revetment above the lists, the keep's ward above that. Castle G on a tiered hill gets it by rules 2.1 and 3.2 with nothing added. Each line then shoots over the one before by its height, not only by its wall's `rise`.

### 3.6 Built (T3, 2026-12-12)

- **Tiered hills** (`world/worldgen.js` `labTiers`, `labTurn`, `GEN_TIERS`, its own stream `tiers`). Laid in the lab's land before the water, one a 900 land tiles, `shore` 6 tiles and more from water, `apart` 6 from each other, on ground under `clear` .5 of mountain. Each is `r` 5 to 8 tiles in radius (not across), `steps` 2 or 3 benches of `rise` 1 or 2 levels, its top `top` .35 of the radius flat, stretched `lean` .25 one way (its way drawn with no trig: `labTurn`, the generator's rule). A bench's face takes `face` .3 of it, at least `flat` .4 of it level; a narrow bench takes one rise less, so its face stays steep ground, never a cliff. On seed 1: 90 hills on 448 x 320 tiles, 60 cliff tiles of 21012 on them.
- **A ramp for the ways** (`reliefOf`, `GEN_RELIEF.ramp` .6, `rampN` 12). §3.1 said the road's smoothing was enough; it was not, so a road or ford tile and its neighbour now differ by `ramp` .6 levels at most, eased over 12 passes. Water tiles are left as they lie.
- **Siting** (`world/worldplace.js` `placeTiers`, `PLACE_TIERS`; `placeStrong`). A site's tiers: for each side as its back, three lines `front` 6 tiles toward it, `wide` 2 apart; each counts its tile-to-tile rises of `at` .6 levels or more toward the site; the middle line's count, three at most. A castle moves to a site for its cover or its tiers, scored `PLACE_FORT.cover` 1 a cover and `tier` .15 a tier, less `step` .02 a tile moved.
- **The plan's fit** (`world/castleplan.js` `CastlePlan#levels`; `CASTLE_PLANS.fit.high` 6, `step` 2, `spread` 1, `stepAt` .6), as rules 2 to 4. The keep's ward is the first ward, or the keep's box where there is none; its levels over the ring's mean are counted whole (truncated).
- **Revetments** (`world/townwalls.js` `TownWall.revets`; `gfx/tileground.js` face kind 4; `gfx/tileatlas.js`; `WORLD_TERRAIN.face.revet`). Under a stone ring's curtain and its wards' walls, and the tiles beside them, a face of the land is drawn as dressed stone: courses 4 px tall of blocks 9 wide, offset every other course. Its colour is the land's rock mixed toward grey (`stone`, `mix` .45), not the wall's own: the atlas paints a face by its ground. Palisades (stakes, logs) get none.
- **On seed 1**, of 11 castles and forts with a plan, three stand on a tiered hill (Dunrak, Frosthelm, Coldmarch), each keep's ward over its ring's mean. Against the build before: Brinewatch gains a plan (castle D, on 2 tiers); Gullhaven and Silverbough lose theirs (a hill beside each turns its roads so no plan's works keep clear) and stand as a ring with no plan, as Highmoor did already. Plans elsewhere differ as the land does.
- **The garrison** (`battle/ringworks.js` `RingWorks#lowAt`, `battle/wallgarrison.js` `block`): a block laid by a stair's foot (the reserve, a gate's line) stands on the ground, never on the walk. It stood partly on a cut corner's walk at Saltmere on this world (`openAt` takes a raised cell for open ground).
- The walked town's heights and ramps, and the ladder and reach rules: T4, §3.7.
- `tests/castlelevels.js`.

### 3.7 Built (T4, 2026-12-12)

- **The ladder rule** (`battle/siegeworks.js` `SIEGE_FIGHT.ladder.level` 2, `sheer` 2; `battle/ringworks.js` `RingWorks#rise`, `ladAt`). A ladder's rise is the levels of land from the wall's foot outside up to the ground its wall stands on (`g0`, the ground before the wall was raised). It takes `raise` and 2 s more a level to raise. A place with a rise of 2 or more takes none. Where no place on a line takes one, the ram is brought instead (once smashed, not again). Seed 1's rings: every ladder place has rise 0.
- **The reach rule** (`RING_FIGHT.high:{reach:.08,most:3}`; `RingWorks#down`; `battle/actors.js`). In a ring fight a shooter's reach is 1 + .08 times the levels he stands over his target (the fight's levels, its walls included), 3 at most; none shooting up. It adds to `HILL.range` (.075 a level of a shooter's own ground, as before). Measured: 2 levels down, 1.16.
- **The walked town's heights** (`data/scenes.js` `SCENE_LIFT`; `scene/maplayout.js` `MapLayout#liftAt`, `liftOf`, `liftGrid`; `HoldingPlan` stays flat). The map's own land (`landHeight`), 8 px a level over the gate's, sampled every 4 px and read between, so it is a slope, not tile steps. Seed 1: Karn Hold runs from .6 levels under its gate to 3.6 over it.
- **Drawn** (`gfx/scenedraw.js` `sceneLand`). The flat painting is moved up a column at a time, nearer over further, onto a canvas taller by its highest lift (`S.cvTop`). Ground facing you is darker by its slope (`face.slope` .22). Where the land drops toward you more than 2 px, its face shows: earth a shade darker, or, under a stone wall and the tiles by it, a revetment in courses like the map's. Buildings, props, folk, sentries, names and lights stand at the height of the land under their feet. Baking Karn Hold costs about 115 ms more (248 against 132, warm, in the test browser).
- **Walked** (`scene/scene.js` `sceneEdge`, `sceneLift`; `scenePath`, `sceneStep`, `sceneClick`, `sceneCam`). A rise of more than 5 px (`climb`) between two tiles' middles is no way on foot, except street to street or onto a pier: the street is the ramp. A tap finds the ground under the point drawn. Seed 1, Karn Hold: 339 of its 348 walk tiles reached from the gate (the rest on a shelf no street climbs); walking to its highest yard you go up 1.7 levels, 1.7 px a frame at most.
- **The walls** (`scene/battlements.js` `WallWalk#lift`). The walk is raised by its wall's ground; each stair by its head's walk, so the two meet (its foot at most 5.1 px off the land, 42 stairs at 19 holdings). A stair stands on one level (its tiles, its foot and the row below within `climb`), and shutting its ground cuts no tile off (`flat`, `cuts`). `WallWalk.reach` follows the land's steps.
- **Karn Hold's stairs.** Since T3 moved it, rock fills the ground under every level run of its north walls. A curtain whose north stretches take no stair now has them by its east and west stretches, climbing north (`WallWalk#sideStair`; Karn Hold: 5). The heights' drawing was made cheaper too (`sceneLand` copies whole pixels and allocates nothing a pixel): Saltmere's from about 74 ms to 47.
- Fingerprints held: `worldprint` seed 1; `actorrules`, `attackrules`, `battlecommands`, `battleresolution`, `battlesetup`, `aishare`; `rts` seeds 1, 2, 44.
- `tests/castlelevels.js` (the walked town), `tests/linesfight.js` (the two rules), `tests/battlements.js`.

## 4. A wall in two storeys

The third reading of "multi-layered": one wall with two rows of defenders.
- A great wall gains a **gallery**: a passage inside its thickness, a row of arrow loops at half its height. `wall.great.gallery:[z, every]`, `[12,2]`: loops 12 px up, one every 2 tiles.
- Rule: a great wall's stretch holds half again as many shooters (`WALL_GARRISON.gallery` 1.5). Those in the gallery cannot be reached by a ladder and do not fall with a thrown ladder; they are lost when the stretch is breached.
- A look and one number. Wanted (the owner, 2026-12-12): built with the parts' wave P2.
- **Built** (P2, 2026-12-12): the loops drawn in a great wall's face (`gfx/scenedraw.js`), `battle/ringworks.js` `RingWorks#galleries`, `battle/wallgarrison.js` (a third of the shooters on your side in it, unseen). Lost with the stretch: they fall back when it falls, as the walk's men do.

## 5. By culture

| Culture | Lines | Levels |
|---|---|---|
| Vale Crown | The concentric castle at its ruler's seat | Corner keep and wards in a row on any slope |
| Salt League | An outer town round its ports' landward side | Low: its places are by the water |
| Karn Clans | A rock-walled outer line across a pass | Its favourite: wards in a row up a ridge, revetments of granite, steps of 2 levels |
| Sylvan Court | Hillfort rings as hedged banks | Low terraces with living edges, no stone faces |
| Ashgor Horde | Hillfort: ditch and bank, stakes on each bank | A motte for its chief's hall |

## 6. Build order

After the parts' waves P1 (the walked town reads ward walls) and P2 (the inner wall's rise).

| Wave | What | Fingerprints |
|---|---|---|
| T1 | **Lines on the map.** The refactor (`WardWall` to `WallLine`, pieces the same on today's 19 rings), then the outer line's pieces, the lists, gates out of line, castle G. **Built** (§2.6) | `worldprint` where castle G is chosen and lots move: re-recorded with reasons. None from the refactor. **None on seed 1**: world 1 has no G |
| T2 | **Lines in the fight.** The garrison line by line, shooting over, no shelter on a taken line, the ram in the lists; the walked town draws every line. **Built** (§2.7) | The siege suites; battle fingerprints checked |
| T3 | **Levels in the land.** Tiered hills in the relief, the siting's tiers, the fit's `high`, `step` and `spread`, the revetments drawn. **Built** (§3.6) | `worldprint`: the land, the places and roads move with the tiered hills. Re-recorded, each with its reason |
| T4 | **Levels walked and fought.** The walked town's heights and ramps; the ladder and reach rules. **Built** (§3.7) | The siege suites; battle fingerprints checked: all held |
| T5 | **The rest.** City G and fort G, "Raise an outer wall". **"Raise an outer wall" built** (§2.8), **city G built** (§2.9), **fort G built** (§2.10) | `worldprint` where they are chosen. None for "Raise an outer wall" or city G: seed 1 unchanged (world 1 has no G) |

The order (the owner, 2026-12-12: "Go with recommendations"): the parts' P1 and P2 (with the gallery), then **T3**, then T1.

## 7. Tests

Two suites in the kit's style.
- `castlelines`: the refactor gives today's pieces on every ring; an outer line is a closed circuit with its gates; the lists hold no lot and no tree; no two gates of neighbouring lines are in line; the way from the road to the keep passes every line's gate; the garrison's share by line; a line's gate shuts after the fall back; a man on a taken outer walk has no cover from behind.
- `castlelevels`: a tiered hill's benches are flat and step by its `rise`; the generator makes them with seeded streams only; a site with tiers scores over a flat one of the same cover; no castle moves a tile's level; a road reaches the keep without a step; the keep's ward is at or above its ring's mean in every terraced castle; a wall on two levels takes no ladder; the reach rule's number; in the walked town the hero's height on a ramp runs from one ward's to the next's.

## 8. Questions for the owner (answered 2026-12-12)

1. **The reading**: right.
2. **How common**: levels wherever the land gives them, the concentric castle rare.
3. **The land**: not reshaped round a castle; castles find stepped ground, and the generator makes tiered hills (§3).
4. **A wall in two storeys**: wanted, with P2.
5. **The order**: P1, P2, T3, T1.
