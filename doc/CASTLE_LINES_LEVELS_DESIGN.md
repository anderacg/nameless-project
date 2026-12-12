# Castle lines and levels: walls in layers, castles on heights

Status: **designed, not built** (2026-12-12; the owner, after the parts' design: "Can we also have a design for multi-layered walls? And multi-layer height castle?"). Nothing in the game changed with this document.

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
| City G | Outer town | The town wall of today, and a second, lower wall round the houses that stand outside its gates | A city with more houses than its walls hold |
| Fort G | Hillfort | Two or three rings of ditch and bank, a palisade on the innermost, the gates out of line | A rise; the Horde and the elves |
| Castle C | A ring within a ring | As built, with its inner ring a step higher. No change of shape | as today |

**Built by you** (later): the estate's Fortify page gains "Raise an outer wall" for a castle of yours with stone walls or better and room round it. A new field `t.lines` (default: the plan's own count), no migration. First cost: 0.6 of its main wall's.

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

## 3. Levels: a castle on heights (`levels-section.png`)

### 3.1 The idea

Use the land's own levels, not a drawn trick. A ward is a **terrace**: all its ground at one level. Wards step up toward the keep. Between two wards the step is a **revetment** with the inner ward's wall on top. The way up is a **ramp** inside the ward's gate.

Because the levels are the land's, the map's painter, the router's slopes and the fight's ground all know them already.

### 3.2 The rules

1. **The keep's ward on the high ground.** A plan's fit gains a term: `CASTLE_PLANS.fit.high` 6 for each level its keep's ward stands over its ring's mean. Where no cover decides the back (step 5c), the high side is the back.
2. **A ward is made level.** Each ward's tiles are set to one level: its own land's mean, rounded.
3. **Each ward inward is 1 or 2 levels higher** than the one before (`levels.step:[1,2]`), 4 levels at most from the gate to the keep (`most` 4).
4. **Cut and fill are small.** No tile is moved more than `cut` 2 levels. A place that would need more scores worse, and past a third of its tiles the plan is refused there.
5. **Flat places stay flat.** Where a ring's wards differ by less than a level, it has one level, as today.
6. **Outside the curtain the land is eased** to the terrace over `ease` 3 tiles, as a road is smoothed into the land today (`GEN_RELIEF.smooth`).
7. **A ramp at each ward's gate**: `ramp` 2 tiles long for each level, inside the higher ward, so a road never meets a step. A postern has a stair instead.

It applies to every arrangement with two wards or more: the corner keep (A), the wards in a row (B), the ring within a ring (C), the shell on a mound (D), a city's citadel, a fort's motte (B). No new arrangement is needed: **B, the wards in a row, is the hill castle** of the picture once it has levels. The motte of the parts' design (§3.6, a drawn mound) becomes a real level when this is built.

### 3.3 Where it is made

- **In the generator**, at the end of stage 7b, after `placeStrong` has moved the castles (the plan is already fitted there): `placeTerrace` writes the wards' levels into `WM.elev`, eases the land outside, and the slopes and kinds are made again from the land as it lies. Seeded streams only.
- **On the map.** The terraces' faces are drawn by the tile painter as any step of the land. Where a step lies under a line's wall its face is a revetment: courses of the wall's own stone (the painter asks `TownWall`). The wall on top rides its lift, as today. Seen from the south, a wall on a two-level revetment is 16 px of revetment under 22 px of wall.
- **In the walked town.** Each tile gets its ward's height (`S.up`, 8 px a level over the gate's). A ward's ground is drawn that much higher, its south edge showing the revetment. Whoever stands there is drawn that much higher (the hero's `z`, as on the walls). Height changes only on a ramp's tiles.
- **In the assault.** The ground is the map's own, so the terraces are there. Two rules are added (§3.4).

### 3.4 In a siege

| Rule | Number |
|---|---|
| **A ladder against a wall on a revetment** takes 2 s more to raise for a level; at 2 levels or more none can be raised, and the line is taken only by its gate or a breach | `SIEGE_FIGHT.ladder.level` 2, `sheer` 2 |
| **Shooting down.** Each level a shooter stands over his target adds 8% to his reach, three levels at most | `RING_FIGHT.high:{reach:.08,most:3}` |
| **Climbing.** Men on a ramp move as on any slope of the land | `SLOPE`, as today |

### 3.5 Lines and levels together

A line that is also a level higher is the strongest thing this design makes: the outer wall low on the slope, the main curtain on a revetment above the lists, the keep's ward above that. Castle G on a rise gets it by rules 2.1 and 3.2 with nothing added. Each line then shoots over the one before by its height, not only by its wall's `rise`.

## 4. A wall in two storeys

The third reading of "multi-layered": one wall with two rows of defenders.
- A great wall gains a **gallery**: a passage inside its thickness, a row of arrow loops at half its height. `wall.great.gallery:[z, every]`, `[12,2]`: loops 12 px up, one every 2 tiles.
- Rule: a great wall's stretch holds half again as many shooters (`WALL_GARRISON.gallery` 1.5). Those in the gallery cannot be reached by a ladder and do not fall with a thrown ladder; they are lost when the stretch is breached.
- A look and one number. It can be built with the parts' wave P2 or left out.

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
| T1 | **Lines on the map.** The refactor (`WardWall` to `WallLine`, pieces the same on today's 19 rings), then the outer line's pieces, the lists, gates out of line, castle G | `worldprint` where castle G is chosen and lots move: re-recorded with reasons. None from the refactor |
| T2 | **Lines in the fight.** The garrison line by line, shooting over, no shelter on a taken line, the ram in the lists; the walked town draws every line | The siege suites; battle fingerprints checked |
| T3 | **Levels in the land.** The fit's `high` term, `placeTerrace`, ramps, the revetments drawn | `worldprint`: every value that reads the land's levels, roads or lots near a castle moves. Re-recorded, each with its reason |
| T4 | **Levels walked and fought.** The walked town's heights and ramps; the ladder and reach rules | The siege suites; battle fingerprints checked |
| T5 | **The rest.** City G and fort G, "Raise an outer wall", the wall's gallery | `worldprint` where they are chosen |

Recommended first: **T3**, since every castle in the world already stands on two levels or more and would gain from it. Then T1.

## 7. Tests

Two suites in the kit's style.
- `castlelines`: the refactor gives today's pieces on every ring; an outer line is a closed circuit with its gates; the lists hold no lot and no tree; no two gates of neighbouring lines are in line; the way from the road to the keep passes every line's gate; the garrison's share by line; a line's gate shuts after the fall back; a man on a taken outer walk has no cover from behind.
- `castlelevels`: every ward's tiles are one level; a ward inward is 1 or 2 levels higher; no tile moved more than `cut`; a road reaches the keep without a step; a flat place is unchanged; the keep's ward is at or above its ring's mean in every terraced castle; a wall on two levels takes no ladder; the reach rule's number; in the walked town the hero's height on a ramp runs from one ward's to the next's.

## 8. Questions for the owner

1. **The reading.** Lines are walls one inside another, levels are wards at different heights, and §4 is a wall in two storeys. Is one of these not what you meant?
2. **How common.** Recommended: levels wherever the land gives them (nearly every castle with two wards), the concentric castle rare (one a realm at most). The other choice is concentric castles as a common arrangement.
3. **The land is changed.** Levels are written into the land by the generator, so the world of a seed changes near its castles and `worldprint` is re-recorded. The other choice is a drawn lift only, which is cheaper but gives no rule in a fight.
4. **A wall in two storeys.** Wanted, or left out?
