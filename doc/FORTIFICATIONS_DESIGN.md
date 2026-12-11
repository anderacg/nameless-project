# Fortifications: design

Status: **steps 1 to 3 of 5 built, steps 2 and 3 in part** (2026-12-05, §7 and §8: the pieces under today's game; each culture's own walls, towers and gates, a great tower in every walled holding; then the layouts: tight yards, round plans, a port open to its water, the hall across the back, dressed yards; then the walls on the world map, fitted round each holding's real buildings. Not built of step 2: the traces Long, Two wards and Spur, the streets other than Cross and Path, each culture's own ground. Step 3's second piece, the same day: a walled holding is walked and stormed on the map's own ring, ground and buildings (`MapLayout`; "One place" in §7). Not built of step 3: a holding with no walls is still walked on a plan of its own; §7 lists the rest. The design was revised the same day after the owner's reference sheet, §6). The owner, before the walled plans go onto the world map: "can you design it to have more style, layout, and each wall or door may have upgrades in the future? I plan to add more wall type, upgrades, also towers, defensive weapons, structures, etc."

**Readers:** the owner, and the agents who build on it. It builds on `doc/SETTLEMENT_DESIGN.md` (the plan, its look, its siege).

**Where things stand inside the walls** (one gatehouse, the keep at the back in its own ward, buildings against the curtain) is redesigned in `doc/CASTLE_LAYOUT_DESIGN.md` (2026-12-07: designed, not built).

**Words used here:**
- A **trace** is the line a holding's wall follows on its plan.
- A **piece** is one part of its defences that stands on the trace: a stretch, a tower or a gate.
- A **stretch** is the wall between two towers (or a tower and a gate).
- A **slot** is a place on a piece where a defence can be mounted (a ballista on a tower, a cauldron over a gate).
- A **work** is a defence outside the wall, along a stretch: a ditch, a moat, stakes.
- A **type** is a row of the one table: what a piece is, what it costs, what it does, how it is drawn.

## 1. The idea

A holding's defences are a list of pieces on a trace. Each piece has a type from one table. The layout, the picture, the siege's rules and the upgrades all read the pieces.

Today the whole holding has one number, `t.wall` (0 none, 1 palisade, 2 stone, 3 great). Its ring is a grid of wall tiles with a list of towers and gates, the picture was written into `RingArt`, and the siege reads the one number. Nothing can differ from side to side, and a new kind of wall meant changes in five files. (Step 1 changed the picture's half of this: the ring is cut into pieces and the drawing reads each piece's type from the one table, §7.)

With pieces, a new wall type, tower, gate or defence is one row of the table and one drawing recipe.

## 2. The pieces

| Piece | What it is | Its own state |
|---|---|---|
| Stretch | The wall between two towers, 4 to 12 tiles long. A castle has about 10, a city about 14 | type, strength left, 0 to 1 slot, 0 to 1 work |
| Tower | At a corner, or beside a gate | type, strength left, 0 to 2 slots |
| Gate | Where a road of the world enters | type (its door and its gatehouse), strength left, 0 to 1 slot |

Each piece has a name that stays the same while the trace does: its side and its place along it (`N1`, `gS`, `tNE`). Saves and the Fortification page use it.

## 3. The types (one table, `data/defences.js` `DEFENCES`)

A type is plain data: its name, what it upgrades to, its cost (gold, materials, days), what the holding must be to build it, its height and whether men stand on it, its strength against the ram and the trebuchet, whether ladders can go up it, and the name of its drawing recipe.

The numbers below are first numbers. Today's four wall levels keep today's numbers (`WALL_COST`, `WALL_MAT`, `SIEGE_WALL.hp`).

**Walls** (a stretch's type)

| Type | Status | In a siege |
|---|---|---|
| Fence | exists (`FENCE`) | No wall: keeps strays out, makes all who come use the gates |
| Palisade | exists (level 1) | A walk 1 level up; ladders; can burn (later) |
| Rampart | new | Earth and timber, between palisade and stone: cheap where stone is scarce, cannot burn, slow for ladders |
| Stone wall | exists (level 2) | A walk 2 levels up |
| Great wall | exists (level 3) | Thicker: trebuchets take twice as long |
| Later | sea wall, living wall (Sylvan), rock-cut wall (Karn) | A row each |

**Gates**

| Type | Status | In a siege |
|---|---|---|
| Gap | exists (east and west gates today) | Open: only men hold it |
| Bar gate | new | Timber leaves: the ram's first target |
| Oak gate | exists (the door of today's gatehouse) | Today's gate strength |
| Gatehouse | exists (north and south gates today) | A portcullis behind the door: the ram must break both |
| Barbican | new | An outer gate and a court before the inner one: attackers in the court are shot from three sides |

**Towers**

| Type | Status | In a siege |
|---|---|---|
| Watch platform | new (a palisade's log tower today) | Sees farther; no slot |
| Square tower | exists | 1 slot; its shooters reach farther |
| Round tower | new | 1 slot; the ram and trebuchets do less to it |
| Great tower | new | 2 slots; holds out after the wall beside it falls |

**Defences** (mounted in a slot)

| Defence | Where | What it does |
|---|---|---|
| Brazier | tower, gate | Lights the ground before it at night: no surprise |
| Alarm bell | tower | The garrison is roused sooner |
| Hoarding | stretch | A timber gallery: its defenders are in cover |
| Ballista | tower | A battle unit that shoots bolts at siege engines and captains |
| Mangonel | great tower | Throws stones at a mass of men |
| Cauldron | gate | Burns the men working the ram |

**Works** (outside, along a stretch)

| Work | What it does |
|---|---|
| Stakes | Mounted men cannot charge that stretch |
| Ditch | Ladders take longer there; a ram cannot reach until it is filled |
| Moat | Built (2026-12-07; water, 2 tiles wide and all the way round since 2026-12-10; below, "A moat"): no water near needed; on the map the gate is reached by its bridge only; in an assault it is waded, a ladder in it only where there is no dry ground |
| Drawbridge | With a moat: raised, the gate cannot be rammed at all |

**Structures inside** (barracks, armoury, a granary for sieges) are the estates' buildings of today (`ESTATES`, `world/buildings.js`). They stay there; this design only gives them their places on the plan.

## 4. The wall level stays, as the base

- `t.wall` stays. It is the type every piece has until that piece gets its own. `wallOf(t)` is unchanged, so every rule, text and test that reads it keeps working.
- A piece that differs is kept in `t.def`, by its name: `{N1:{type:'great'}, gS:{type:'barbican', hp:310}, tNE:{slots:['ballista']}}`. Only pieces that differ are kept. A new field with a default (`{}`), no migration.
- "Fortify" on the estate's page stays as today: it raises the base, and every piece below it with it.
- **Strength where one number is needed** (a lord's siege days, the defenders' level): the weakest stretch or gate, since that is where an attacker goes. `Defences#level()` replaces `wallOf` in those few places when upgrades are built.
- **Damage** is a piece's strength left. At 0 a stretch is a breach and a gate is broken, and it stays so until repaired. This replaces `Scars` (a side, a gate, a count of holes) with the same idea a piece at a time.

## 5. Layouts

Today every plan is a square with cut corners, a cross of streets and the keep against the far wall. Two tables give the variety: the trace, and the streets.

**Traces** (`TRACES`: one function each, giving the ring's tiles and where its towers go)

| Trace | Shape | For |
|---|---|---|
| Yard | A tight square: the hall across the back, one great tower at a corner, a tower at the middle of each long side, a bent path from the gate to the hall (the owner's reference sheet). Today's cut corners are its variant for a great castle or a city | Forts, castles, walled villages |
| Round | An oval | Palisades, hill forts, Ashgor |
| Long | Twice as long as wide, a gate at each end | A town along one road |
| Riverside | Wall on three sides, the water its fourth, the ends in towers at the shore | Ports, holdings on a river or lake |
| Two wards | An inner ward round the keep, with its own gate, inside the outer wall | Castles, cities (their citadel) |
| Spur | Its back against rock, wall on the open sides | Holdings by mountains, Karn |

Chosen by the land first (water beside it: riverside; rock: spur), then its kind and culture, then its seed. This is also what lets a plan fit the world map: 37 of the 49 holdings of seed 1 have water where a square plan would stand.

**Streets** (`STREETS`)

| Pattern | Shape |
|---|---|
| Cross | A street from each gate to the square (today's) |
| High street | One wide street gate to gate, the square a widening of it |
| Ring lane | A lane inside the wall all the way round, short streets inward |
| Grid | Blocks, for a city |
| Lanes | Bent ways from the gates to the square |
| Path | One bent dirt path from the gate to the hall, for a yard (the reference sheet) |

**The keep's place:** against the far wall (today), in its inner ward, or in the middle on a mound.

## 6. Style by culture

Today only the stone's colour changes with the culture: one tower shape, one gatehouse, one crown (measured 2026-12-05 on a sheet of every culture's gate; Sylvan's great walls are Vale's picture).

**The owner's reference sheet** (2026-12-05, "Also see this reference"; a painted sheet, kept by the owner, not in the repo): a small walled holding for each of Vale Crown, Karn Clans, Sylvan Court, Ashgor Horde and Salt League, and three site variants (a pier, a bridge, a village on stilts). It is the target for a small holding. What the design takes from it:

| In the sheet | In the design |
|---|---|
| One tall tower at a corner, different for each culture | Every holding has one **great tower**: a piece like any other (§2), so it upgrades and takes slots. Its recipe is the culture's |
| The hall across the back wall | The culture's own hall against the far wall, filling most of it (the cultures' building styles exist: `engine/build-*.js`) |
| The emblem on the gate's banners | The realm's emblem on the gate's two towers, not only its colour |
| A dressed yard | `SETTLE_YARD` (`data/scenes.js`): what stands in each culture's yard (below) |
| A bent dirt path | The `Path` street pattern for a yard; cobbled straight streets stay for towns and cities |
| Towers along the walls | A tower at the middle of each long side: also where the wall is cut into stretches |
| Its own ground and trees | The ground's mix by culture (gravel, dry grass, a shore) beside the climate's |
| Site variants | The pier and the bridge are sites outside holdings: not this design. A village on stilts is a later trace for a holding in a swamp |

A recipe is looked up by type and culture, falling back to the type's plain one, so a culture's style is the recipes it overrides.

| Culture | Wall | Great tower | Gate | Hall | Its yard | Layouts it likes |
|---|---|---|---|---|---|---|
| Vale Crown | Grey stone, square merlons | Square, crenellated, the crown's flag | Two small towers, blue banners, an oak door | Timber-framed, red roof | Hay, a cart, a shed, fenced plots | Yard, two wards; cross |
| Karn Clans | Dark stone | Round, crenellated | The same in dark stone, orange banners | Stone, slate roof | A forge and anvil, bare rock, pines, gravel | Spur, yard; grid |
| Sylvan Court | Pale stone under old trees | Slender, a teal pointed roof, a lantern | Pale, green banners with a crescent | Teal roof with gold trim | A tree house, flower plots | Yard, round; lanes |
| Ashgor Horde | A palisade of pointed stakes | A timber watchtower on legs | Two great posts, red banners, horns | A great hide tent | Round hide tents, a fire, drying racks | Round, yard; ring lane |
| Salt League | White stone | Square, a teal pyramid roof | White, teal banners with an anchor | White walls, red tiles | Market stalls, nets, crates; a dock outside the wall | Riverside; high street |

## 7. How it is built in code

| Class or table | Where | What it owns |
|---|---|---|
| `DEFENCES` | `data/defences.js` | Every type: walls, gates, towers, defences, works. Plain data. **Built** with today's types: each row its name, heights, materials and its look's recipe; `DEFENCES.base` says which type each wall level gives |
| `Defences` | `world/defences.js` | A holding's pieces: `Defences.of(t)`, `piece(name)`, `at(x,y)`, `type(piece)`, `row(piece)`, `wallRow(piece)` (**built**); `level()`, `upgrade(name, type)`, `hit(name, dmg)`, `repair(name)` with step 4, saved through the saves registry (`t.def`) |
| `Trace`, `TRACES`, `STREETS` | `scene/trace.js` | The ring from a shape; the streets from a pattern. **Built** with the traces `cut`, `yard`, `round` and the streets `cross`, `path` |
| `SettlementLayout` | `scene/settlement.js` | Uses a trace and a street pattern; gives pieces. Its `ring`, `towers` and `gates` stay as views of them. **Built:** `cutPieces` cuts today's ring into `pieces` (`{name, k, side, tiles}`) and `pieceAt` (a tile's piece) |
| `DefenceArt` (was `RingArt`) | `gfx/scenedraw.js` | A module for each (type, culture, neighbours). **Built:** it reads each tile's type from its piece, so two stretches of one ring may differ; a tower's and a gate's look is a recipe by name (`DefenceArt.towers`, `DefenceArt.gates`). Defences are props on their slots |
| `MapPlan` | `world/mapplan.js` | A holding's walls as they stand on the world map: the same pieces, fitted to the land. **Built** (step 3); read by `TownWall` (`world/townwalls.js`: what is shut, the gates, the drawing) |
| `HoldingPlan`, `MapLayout` | `scene/settlement.js`, `scene/maplayout.js` | `HoldingPlan`: what a holding's map and its siege read off a plan, whichever made it (its pieces, the gate on a side or nearest a point; the plan turned for an assault went with `SiegePlan`, 2026-12-10). `MapLayout`: a walled holding's plan read off the world map, `MapPlan`'s ring with the map's ground and the holding's own buildings. **Built** (step 3, "One place" below) |
| `SETTLE_YARD` (designed as `DEFENCE_YARD`) | `data/scenes.js` | What stands in each culture's yard: plain data, placed by the layout. **Built**; a culture's own ground is not |
| `RingWorks` (was `SiegePlan`, `SiegeField`: gone 2026-12-10, one siege battle) | `battle/ringworks.js` | Read each piece: its height, strength, ladders, and its defences as battle units |
| Fortification page | `ui/estate.js` | The pieces by side, each with its next types and their costs. One project at a time, as today (`t.work`) |
| Realms' holdings | `world/buildings.js` | Upgrade the weakest piece on the side that faces their enemy |

The names are `Defences`, not `Fort`: `Fort` is already the fort holding's class (`world/holding.js`).

**Step 1 as built** (2026-12-05). A walled holding's ring is cut at its towers and gates into stretches, named by side and place clockwise (`N`, or `N1`, `N2`; a cut corner is `NE`); towers are `t1`… clockwise from the north, gates `gN`, `gE`, `gS`, `gW`. The 49 holdings give 566 pieces; Ashford's great walls are 10 stretches, 12 towers and its gates. A holding with no wall has one or two fence stretches and open ways. Every piece's type is still its holding's wall level's (`DEFENCES.base`); nothing is saved. The wall's numbers moved out of `SETTLE_ART.wall` into the types' rows. Checked: every holding's picture at every wall level the same pixel for pixel as before; the battle, `rts` and world fingerprints unchanged.

**The cultures' styles as built** (2026-12-05, the first half of step 2). `DEFENCE_STYLE` (`data/defences.js`) is a culture's say over a type's row; `Defences.styled(culture, kind, type)` lays it over the type, so a culture's style is the rows it changes. A holding's culture is `holdingCulture(t)`.

| Culture | Walls | Towers | Great tower | Gate |
|---|---|---|---|---|
| Vale Crown | Grey stone, square merlons | Square, crenellated | Square, taller, the holder's standard | Gatehouse |
| Salt League | White stone (`leagueStone`) | Square under a teal pyramid roof | The same, taller | Gatehouse in white |
| Karn Clans | Dark granite, broad merlons | Round drums, merlons round the rim | A round drum, taller | Gatehouse between two drums |
| Sylvan Court | Pale stone (`sylvanStone`), fine merlons | Slender, under a leaf cone | A spire with a light in it by night | Gatehouse between two spires |
| Ashgor Horde | Pointed stakes at every wall level | Log towers under hide roofs | A deck on four posts under a hide roof | Two posts and a beam with horns and a skull |

- **The great tower** is the corner tower by the keep, always in the plan's northern half so it hides no street (`SettlementLayout`: `tower.great`, the piece's `great`). Its type is `DEFENCES.base.great` by wall level: a Lookout with a palisade, a Great tower with stone. The holder's standard stands on its top.
- **Gate banners** carry the holder's realm's device (`BANNER_DEV`), in the banners' own cloth colours.
- **New recipes:** `DefenceArt.towers.roofed`, `round`, `spire`, `legs`; horns on `DefenceArt.gates.posts`.
- **A fault found and fixed:** a roofed tower's picture was kept by its type and climate only, so the first culture painted in a session gave its roof to the others (a Vale palisade showed the elves' teal roofs). The kept picture now names its roof.
- **Cost:** the first holding of a culture paints in 0.7 to 1.1 s (measured on the five cities at great walls), another of that culture in 0.1 to 0.2 s: as before.
- Not built then of §6: the hall across the back, the dressed yards, each culture's ground. The first two came with the layouts, below.

**The layouts as built** (2026-12-05, the second half of step 2). A trace is a row of `TRACES` (`scene/trace.js`): `make(box)` gives the ring's test (`inside(x,y)`) and where its towers stand; `corners` says it cuts its corners, `back` that its hall stands across from the main gate. A street pattern is a row of `STREETS`: `run(...)` lays one street, `dirt` says it is a path on grass, not cobbles in earth. Which holding gets which is a table, `SETTLEMENT.trace` (by culture, then kind) and `SETTLEMENT.streets` (by trace); `Trace.of(t, culture)`, `Trace.streets(trace)`, `Trace.core(t, trace)`.

| Trace | Shape | Who has it today | Streets |
|---|---|---|---|
| `cut` | Today's square with cut corners | Cities, towns, and villages and hamlets of the Vale, Karn and the League (22 holdings, 5 of them walled) | `cross` |
| `yard` | A tight square to its corners: a tower at each corner and at the middle of each side | Forts and castles of the Vale, Karn, the League and the elves' forts (10) | `path` |
| `round` | A rounded square (a superellipse, `TRACE.round` 3) | Every Ashgor holding but its towns and city; the elves' castles, villages and hamlets (17, 4 of them walled) | `path` |

- **A tight yard:** a walled yard or round plan is smaller than its kind's old square (`TRACE.size`: a yard .86, round .92 of it: a fort 24 or 26 tiles, a castle 32 or 34), so its hall fills the back. Places with no wall keep their size.
- **The hall across the back:** in a yard or round plan the keep is its culture's own hall (`PX.MODEL_LOOK[culture].hall`: a longhouse, a stone hall, an elf hall, a chief's yurt), about a third of the yard wide (`SETTLEMENT.yard.hall`), against the side across from the main gate where that side has no gate and is not the sea.
- **The bent path:** `path` goes from each gate to the square with one bend, at .35 to .65 of the way by the holding's seed (`SETTLEMENT.bend`), drawn as a dirt path on grass.
- **A dressed yard** (`SETTLE_YARD`, by culture): the Vale hay, a cart, a woodpile and two fenced plots; the League crates, barrels and a stall; Karn a forge, woodpiles, crates and barrels; the elves a tree house and two flower plots; Ashgor two yurts, woodpiles and hay. Buildings where there is room (a fort's yard may have none); things only on free ground, none in a way.
- **A port is open to its water** (the design's Riverside, built as a rule of every trace and not a trace of its own): no wall on the water's side, the sea on to the plan's edge, the wall ending in a tower at each shore; a gate on a side that meets the shore keeps clear of it; the keep never on the water's side.
- **The great tower** is the tower nearest the keep's northern corner that is not a gate's. It is larger than in the first half (a Great tower stands 8 out and 14 up; a Lookout 6 and 10).
- **Fields** that found no place in 120 tries are now placed on the outermost free ground, down to 3 by 2 tiles: every holding with fields has them.
- **Counts:** the 49 holdings give 511 pieces (566 before: the yards and round plans are smaller, and a port has no wall on its water).
- **Checked:** the refactor into `TRACES` and `STREETS` gave every holding's picture the same pixel for pixel before any new shape was switched on. With them on (all 49 holdings measured again): the five towns are unchanged at every wall level; four cities are unchanged without their walls and differ with them by the larger great tower; Saltmere, the League's port city, is now open to its sea; every fort and castle and all but two of the villages and hamlets changed (a new shape, or fields placed where none were). The battle, `rts` and world fingerprints are unchanged.
- **Not built of §5 and §6:** the traces Long, Two wards and Spur; the streets High street, Ring lane, Grid and Lanes; the keep in an inner ward or on a mound; each culture's own ground; a trace chosen by the land (the map's ring now knows the water and rock beside it, but still takes its shape from the culture's table).

**On the world map as built** (2026-12-05, step 3; the owner: "can we then make this concept and plug into the real world map?", then "Go"). The walls are back on the map (`TOWN_WALL.on`; they were off since 2026-11-06, "remove the walls for now"), made of the new pieces.

- **Fitted to the map, not pasted from the holding's own plan.** Measured first, on seed 1: water lies inside the plan's square at 35 of the 49 holdings, and the world's roads leave a holding by other places than its plan's gates. So a holding's walls on the map are a ring of their own (`MapPlan`, `world/mapplan.js`), drawn round the buildings the map already shows: its centre, houses, nooks and inner works, with a yard's width of ground between them and the wall (`TOWN_WALL.pad`). A building of its own that stands in the wall's line is held too. The ring is never smaller than its kind's own plan, and it has its culture's shape (`TRACES`: 5 cut, 10 yard, 4 round).
- **Half tiles.** A plan's tile is half a tile of the map, so the ring is laid on a grid of half tiles and its pieces are the plan's own pictures at half size (`DefenceArt`, drawn among the buildings by their feet). A wall is half a map tile thick; a whole map tile is shut under it.
- **The land decides where a wall stands.** No wall on water, rock, a building or a road: the wall ends there in a tower. Every run of wall is built, however short (2026-12-06: runs under eight half tiles used to be dropped, which left bare ground between rocks at Karn Hold and ten open tiles at Silverbough, neither a listed way in). A road tile that only clips the line's corner, and leads nowhere through it, is no way in: the wall's half tile stands and the road's tile stays walkable (`MapPlan#through`, `pass`). A tower where a wall ends keeps `TOWN_WALL.apart` half tiles from any other. A side whose line a road runs along is moved off the road, a tile or two out or one in (`TOWN_WALL.shift`), and only where that puts no more of it on a building.
- **Off the water** (2026-12-06; the owner: "most castles should not have water tiles flow into their manor area or through walls and mostly is a moat around the outside of the wall"; `MapPlan#dryOff`, `TOWN_WALL.dry`). Once a ring's box holds its buildings, each side may move up to 16 tiles in or 3 out to where its line crosses the least water, so a river or a lake shore runs along outside the wall. A tile of water on the line costs 100, a bridge 600 more (no gate stands on a bridge, so its road would be a hole), a tile of water inside 1, a road run along 90; a building or road the move puts on the line costs 1000 or 90, a house left out 6. The ring keeps its centre and every building on the land its centre stands on; only one across a river or a lake may be left out. It may shrink to 0.7 of its plan's size for it. Moved, its cut corners are laid again by its new size and it grows up to 2 tiles to hold its buildings; if it still cannot, it stays where it was. Seed 1, against before: water under a wall at Tidewatch 9 tiles → 2, Karn Hold 7 → 3, Dunrak 4 → 0, Highmoor 4 → 0; water inside Tidewatch 41 → 0, Karn Hold 158 → 132, Gullhaven 34 → 24, Highmoor 12 → 0. No new gap in any wall. **Not done:** Saltmere, Ashford and Brinewatch keep a river or a lake inside, since their own buildings stand on both banks or round it; Elderglen and Gullhaven still have 10 tiles of water under a wall. A real moat (the river led round the wall) is the generator's work and would move the world's fingerprints: the owner's call.
- **No wall across a bridge** (2026-12-06; the owner: "Check whether if there any wall collapse with bridge"). A bridge's span is road on the map, its water under it, so the move above never saw it, and a bridge that carries no road now got no gate either: Dunrak's west wall stood across the middle of one. Each span of the map's bridges (`MapPlan.bridges`, from `WM.crossings`) costs as water and a bridge on the line; Dunrak's wall now stands west of it, the bridge and its stream inside. Seed 1: no wall tile on any bridge.
- **Walls never on water** (2026-12-10; the owner, of Brinewatch's curtain straight across its inlet: "First, dont spawn holding like this, wall should never cross the rivers"; `TOWN_WALL.dryOnly`, `tests/dryrings.js`). No wall piece stands on water of any kind (a river, a ford, a lake, the sea): the curtain, its towers, gates and posterns, and the inner wards' walls. Water may run along outside a wall, as a moat would, never under it nor through the ring. Three parts:
  - **The place** (`world/worldplace.js` `PLACE_DRY`): a city, a castle or a fort stands where the box its ring needs (20, 16 or 12 tiles a side, a tile more all round, set north of its tile as its centre is) holds no water. On the classic world one that has none within 4 tiles of its anchor moves to the nearest tile that has one (24 at most), else to one whose core is dry; it keeps its hint, and comes no nearer another holding than its anchor stood (48 tiles from another walled one where they stood that far: Granitegate's ring by Karn Hold's). On a generated world a wet site is liked less, a capital's worth less, and a fort or a castle goes to strong ground only where its ring stays as dry. A port's harbour stays outside its wall. A band's camp keeps 6 tiles further from a walled holding (its square further out).
  - **The buildings** (`world/lots.js` `lotBank`, `lotDryBox`): a walled holding's houses and inner works stand on its centre's bank, within its dry box; a pond of 4 tiles or fewer is no bank. A planned one keeps its plan's slots.
  - **The ring** (`world/mapplan.js`, `castleplan.js`, `cityplan.js`): its sides set where its line holds no water at all (`dry.never`), shrinking to 0.4 of its plan's size if need be; if no such box holds the core, the ring shrinks to the centre's bank (its own box and a tile round it) and buildings across the water are left out. A water tile still on the line gets no wall (an open side, the last resort). A castle's or a city's plan that would wall water is not taken; a river town's quay side is walled on its bank.
  - **Its works** (2026-12-11, built): a dry-walled port city's harbour is laid before its houses, when its box is its centre's alone; it stands clear of the wall box its dry box would have, so the ring, kept on dry land, is never drawn past it (Saltmere's stood on a scrap of shore under its wall, the water round the rest). A work no track reaches from the roads to its gate goes where one reaches any way within its walk, as its track may end there (Saltmere's lumber camp, by a road from the north the wall cut off from the gate). A new world's tracks are laid once more after its hearts' small things and pens stand, as a load lays them, so a save and load lays the same tracks.
  - **Measured** (seed 1's classic world): before, 10 of the 19 walled holdings had walls on water, 105 tiles (Saltmere 36, Wardenhall 16, Gullhaven 13, Ashford 12, Brinewatch 10, Tidewatch 7, Karn Hold 6, Dunrak 4, Highmoor 1, Granitegate 1); now none. Generated worlds: 30 to 60 tiles in 3 to 9 rings a world before, none now. Raised palisades (a village's) the same; a stilt village's or a port's line is left open to its water.
  - **Off:** `TOWN_WALL.dryOnly=false` and `PLACE_DRY.on=false` give back the world as it was.
- **A side gate's doorway toward you** (2026-12-06; the owner: "The tower at side should have door way facing forward the camera and it should cover unit sprite portion. If the sprite too short then extend it"). An east or west gate had only a walk across it at the wall's height, so whoever stood in its way stood on it in plain sight before its tower. Over its way now stands a gatehouse of its row's recipe (`gatehouse`, `greatgate`; a palisade's posts and beam) across the wall's width, as high as a north or south one, its arch in its face toward you: whoever stands in the way is seen through the doorway, its top over his head, the gatehouse's face and roof over the rest of him. The wall's end south of it stood over the doorway's foot, so the same arch is cut through that end's pictures (`DefenceArt.holed`). `data/defences.js` `span` (the walk across) is gone.
- **Merlons on a cut corner in steps** (2026-12-07; the owner, of the walled town's reference: "Check the reference for diagonal tower and battlements"). A wall aslant had its merlons as slivers laid along the slant, which read from the camera as thin white posts. In the reference each is a block square to the map, set in steps along the slant. Now so: blocks 5 px across and 2 deep every 9 px along it, from the walk up to the merlon's top (`SETTLE_ART.cren`, `DefenceArt.aslant`); the inner rail's merlons the same, low.
- **Towers of eight sides on the walk** (2026-12-07; the owner's boards: "Diagonal curtain" and "Wall-walk level", an eight-sided tower on a wall aslant, its walk through it by an arched doorway, and the same at the walk's height with its roof off; then "Corner tower" and "End tower", Codex's sheet `doc/concepts/structure-atlas/wall-edge-towers.png`: "A diagonal wall turns east through a two-door tower. At a bluff, a single-door tower closes the walk"). Where they stand (`MapPlan#widen`, drawn by `DefenceArt.octas`): on a wall of stone or better, at each end of a cut corner 7 half tiles deep or more (`SETTLE_ART.octa.min`; `d.oct`), where it turns into a straight wall, with a door onto each walk (`d.ends`); at the corner's middle too where it is 11 deep or more (`octa.mid`), the walk straight through; and at a wall's end at water, rock or an open way, one door onto its walk (`caps`). Each stands in place of the shape's square tower there, left out of the plan (the owner, of the walk ending against their sides: "still incorrect and look weird not connected"), so the walks run on through it unbroken. A gate's tower stays, and so does the holding's great tower where no other but a gate's is left to be it (seed 1: Karn Hold's and Saltmere's, at one end of a corner each, so no corner tower there); where there is another, that one is crowned instead (`MapPlan#crown`). Seed 1: 31 corner towers at Ashford, Karn Hold, Saltmere, Elderglen and Silverbough, in place of 31 square ones; no stone corner there is 11 deep, so none at a middle; no wall ends (every ring closes), so no end tower yet. Dustfang's palisade and Ashgor's walls of stakes have none. Its look (`DefenceArt.octa`): its sides 24 plan px from its middle (`octa.r`), as high as the wall's towers (its `z` and `over`), a parapet round its top, a merlon over each corner, the holder's flag on it and his banner on its south side (beside it where a door is there). Each door in a side toward you (south-east, south, south-west) is a doorway 10 by 18 px (`octa.door`) in a stone frame, its two leaves open within, a hole through the picture with the dark of the way behind it, so whoever stands in it is seen there. The wall's strips and tiles are cut where it stands (each tile's picture by its own pixels, a tile wholly within it not drawn). In a fight on the map its whole floor is the walk, at the height of the walk through it (`RingWorks#lay`, `oct`), with no posts and no ladders in it; a man in it is drawn behind its south side and before its far one (`RingWorks#footOf`, `#octIn`); while one of yours stands in it, it is drawn cut away at the walk's height (`TownWall.cutAway`): its floor, its walls 9 px high (`octa.cut`) open at its doors, crates, a barrel, a table and its lamp in the pocket farthest from the walks, a rack of spears and the stair down in another (`DefenceArt.pockets`). The walls' mask on the map takes it in (`TownWall.picOf`). Not in a holding's streets: there it is always whole. **Not done:** a door in a side away from you (east, west, the back) is seen only cut away; each culture's own roof on it (the League's teal, the elves' cones).
- **A tower's door at the walk** (2026-12-07; the owner, with a picture of a tall stone tower in a wall, its doors at the walk: "Fix tower door as provided picture, it should high enough to have door frame or entract that connected with battlement"). A stone or great tower stands higher over its wall (`data/defences.js` `over`: 24 and 26 px, were 9 and 11), so a door fits under its top; on a tower of a wall of stone or better whose face looks into the ring or along it (`DefenceArt.door`: square, tiers, roofed, round, spire), a door stands in its face toward you, its sill on the walk's height: an arched stone frame, a plank door with iron bands and a latch, a sill (`DefenceArt.walkDoor`, `SETTLE_ART.door`). Its arrow slits stand over the door (`engine/defmodels.js` `slit`). In a fight its top is higher by as much (`RingWorks` `zt`).
- **Tower doors: the rules** (2026-12-08; the owner: "Can you improve the door frame of wooden or other types of tower to have a door at east and south like the octa one? I mean all tower should have door in many variants. And the door should have the same size as well"; asked how an east or west door should show, he chose "Cut front corners". 2026-12-09, of the first doors: "The door still incorrect, the door should connected to the path or battlements. Design and make rules so that the generation always follow this rule": a door on a cut sat below the walk, outside its floor, and a front door opened at the walk's height onto a drop). Every door is placed in one place, `DefenceArt.fit` (`gfx/scenedraw.js`), and recorded with what reaches it (`to`: `walk` or `ground`); nothing else draws one.
  - **D1, something reaches every door.** Its wall's walk at the walk's height (`to: 'walk'`), or the holding's walkable ground at its foot (`to: 'ground'`). No other door.
  - **D2, a walk door's sill on walk floor.** At the walk's height (`wall.z`), the floor before its whole opening the walk's own or a landing's (D4), joined to the walk, no parapet between.
  - **D3, only faces you see:** its front, its south-east and south-west cuts, a landing's bay's back (D9). A walk that meets it on a side you do not see (its north, its east or west face) has no door there; it is never moved to another face.
  - **D4, a landing for a walk from the east or west.** That corner is cut over the walk's height only, square, a bay (D9; it was cut at 45° until D9); under it the corner is whole, its top a landing of the walk's own floor (paving or boards) the walk runs on into across the tower's face (at least 4 px wide). The wall's south parapet or rail runs on round the landing's outer edges, west or east and then south, to the bay's side, in the wall's own parapet and crown (`lands`, `edge`): no merlon before the door. The door stands on the bay's back over the landing, the floor before its whole opening clear of the parapet's foot (`ph + 2` px at least). Where the front has not room for two (2 px of it at least, a banner's width under a banner, a front walk door's opening), one landing is kept (the west's), else none. None on a corner cut toward a cut corner's wall (J1).
  - **D5, its front.** Where its wall runs on south, a walk door on its front, centred on that walk's floor between its parapets (or the nearest place over it, on the front); the walk before it drawn in its picture (`band`). Where its front looks into the holding, no walk door; a door at its foot instead (sill at 0, the same frame and size), only where the tile before it is open ground (walkable, not shut, not built on) joined to a gate's way in over open ground inside the ring (read off the map or the scene, never changed), and its front whole and high enough there. Toward the country, none.
  - **D6, drums** (round, spire): the same landing where a whole door fits over its floor. None does at today's sizes (the floor between a drum and its corner is at most 0.41 of its radius deep), so a drum has its front's doors only.
  - **D7, octa towers:** a door only on a side a walk goes through (`DefenceArt.octas`), as before.
  - **D8:** every door the octa's size, 10 by 18 in a frame of 2 (`SETTLE_ART.door`); its look by a hash of its tile (`doorLook`: the frame by culture, shut or open, its touches), never `Math.random`; none under a banner.
  - **D9, a door square to its way** (2026-12-09; the owner: "Make sure the angle of door and path is correct"; Coldmarch's and Sunreach's landing doors stood on a 45° cut, the walk they opened onto running straight east or west). A door's face is square to the way at its sill: either the way runs out from it along the face's normal (its front's walk or the ground before a front door, a cut corner's walk into a cut's door (J1), an octa's walk through its side), or the way runs along the sill and the floor before it reaches out to a parapet that lies along the sill as well (a landing, a lookout's hut). Never a door at 45° onto a straight walk, nor a straight door onto a walk aslant. So a landing (D4) is a **bay**: the corner cut square over the walk's height, 16 px along the front (the door's frame and 2 px each side) and back to the walk's north edge (its parapet's or rail's inner face; half the tower at most), so the walk runs straight on into it and its north edge is the bay's back. The door stands in the middle of the bay's back, facing south; the landing's floor and boards run east-west along its sill, and the wall's south parapet runs round the bay's outer edge along the sill too. The bay keeps its size at every outline (`PX.DEFENCE.pieces`: the body, the floor, a gallery's deck, rails and posts, an upper tier, the parapet round the top all go round it); a gallery's deck that juts out goes round it the same, flush with the body. Each door is drawn on its face's slant: each column's sill is the row under its face's foot as the model draws it (`DefenceArt.sill`; a cut's foot half a px across rounds up, a drum's facets on their own foot; an octa's side on the side's own foot, `octaDoor`), so on a cut its frame steps with the cut's edge pixel for pixel, and on a straight face it is square. Nothing of the tower stands before its frame: under a roof the tower is drawn higher by as far as the frame's face stands back from the front, under a jutting deck by the jut (twice on a cut), a lookout by its hut's depth; a front door's frame keeps off the cuts. **Measured** over every walled holding of seed 1 and worlds 1-20, before and after (on acfa574): doors 2766 to 3030 (landings 774 to 1038: a bay needs less of the front than the 45° cut did, so more towers keep both); a landing door aslant to its walk, 774 to 0 (478 timber, 194 League stone, 102 stone); its frame off its face's foot, 1123 to 0 (598 timber, 217 League stone, 119 stone, 72 drums, 117 octa sides, all their south-west); the row under its sill not floor, 774 to 0; something of the tower before its frame, 1233 to 0 (704 timber, 254 League stone, 119 stone, 72 drums, 84 lookouts). Front, ground, cut-corner and octa doors were already square to their ways. Side effects: a roofed tower with a landing door (the League's, the Horde's) is drawn higher by about the bay's depth, a lookout by its hut's; a bay's door has no lamp (no room beside its frame). Tests: `tests/townwalls.js` (D9). **Status: built.**
  - **A lookout** (the Horde's, `legs`): its hut on its walk under its deck, its front back from the wall's south parapet so the walk passes before it (`hut`), its door there.
  - **As built:** `engine/defmodels.js` (`cutPts` with a cut each side, `body2`, `lands`, `sBand`, `slitOn`), `gfx/scenedraw.js` (`DefenceArt.fit`; the ground's reach; `crenel`'s `skip`). Art only: footprints, walls, walks, shadows and the fight are as they were. Seed 1: 129 doors on 120 of 191 towers, 120 to the walk (70 on the front, 50 on a landing; 9 of them lookouts') and 9 to the ground; walks with none: 87 from the north (D3), 47 at a drum (D6), 39 with no room for a second landing, 22 whose wall has no south edge there. Tests: `tests/townwalls.js`. **Status: built.**
  - **Its sill at the walk's height** (2026-12-07; the owner: "it should connect to the battlements the ground still passable"). The doorway stood on the ground, below the walk south of it; now its sill is at the wall's walk height (`wall.z`), so it opens onto the battlements, and the way under it stays open. The gatehouse stands at least `SETTLE_ART.lintel` (6 px) over the doorway.
- **Joins: the rules** (2026-12-09; the owner: "Now recheck the wall and battlement placement whether they are correctly place and align with tower especially the diagonal ones"). Where a cut corner's wall (`MapPlan#widen` `diags`) ends in a straight wall with no octa there (a palisade's or the Horde's stakes at any depth, a stone wall's under `SETTLE_ART.octa.min`, 7 half tiles), a square tower stood on the joint and `DefenceArt.fit` read the corner's tile beside it as a walk from the east or west: a walk band (`wallBand`) or a landing under the tower on the corner's side, stepped; the corner's strips were drawn whole, so its walk, parapet and merlons crossed the tower's body; the corner met the tower's square corner, which stood out past its outer face. The rules (`gfx/scenedraw.js` `DefenceArt.fit`, the strips' `own`):
  - **J1, a cut corner meets a tower on a face cut along its own line.** A square tower centred on the joint has its corner toward the corner (south-west, south-east, or a back one, north-west or north-east) cut at 45° a tile (16 px) along each side, from its foot to its top: the cut's two ends lie on the corner's outer and inner faces, so its wall runs flush into the cut, as into an octa's side. A walk is east or west only if its tile is a straight wall's, not a corner's (`zone`): no landing, no walk band for the corner's walk. On a cut you see (south-west, south-east), a door over the corner's walk if its whole opening stands on its floor between its parapet and its rail (D1-D3; `diag` on the door); on a back one none (`miss` N).
  - **J2, every parapet ends where its walk ends.** The corner's pixels whose ground point is within a tower's body (`solid`) are left out of its strips, as an octa's are (`tws`, `bands`); its parapet, merlons and rail stop at the tower's face. A drum, a spire or a lookout on a joint is met the same way, its body round as it is. Where the corner meets a straight wall with no tower on the joint (9 joints on seed 1 and worlds 1-20, 4 of them with a Horde lookout a half tile on), the corner's model ends on the joint's line and the straight tile's parapet begins there, outer face meeting outer face, neither drawn over the other; it is not mitred further (the corner's parapet, `DefenceArt.across` thick along the line, can be 1 px deeper than the straight one's at the joint).
  - **J3, no stepped bases.** With J1 there is no landing or band on the corner's side, and the corner toward it is cut the same under its walk as over it: one flat face from foot to top. A landing on the straight side keeps its square corner under it (D4).
  - **J3 under every landing** (2026-12-09; the owner: "Below a cut or landing, a tower's lower body is one flat face in each direction, its logs or courses running unbroken. Nothing reads as stairs"). Under a landing the base still read as a stair, its log rows or courses set back one over another (seed 1: Coldmarch's, Frosthelm's, Gullhaven's, Thistledown's and Dustfang's towers at their corners' a ends, and every other landing): the body over the walk began at the walk's height, so its courses ran out of step with the base's (13 px: 1 px off a 4 px log; 26 px: half a stone course), and the wall's picture kept its last column inside the tower's face, drawn over the base's top courses at that end. Now the base is one face at the tower's front, and the body is cut from its foot too (`body2`: the base first, so it wins where the two meet), so over the walk its courses run on in step with the base's, timber and stone alike; and on a landing's side the tower's `solid` reaches its outer column, so the wall's picture ends at the tower's face. **Measured** over every walled holding of seed 1 and worlds 1-20 (752 towers with a landing: 477 timber, 177 League stone, 98 stone), before and after (on 9259a57): the body not from the foot with its courses out of step, 752 to 0; the wall drawn over the base's end, 752 to 0. A side effect: a slit over the walk on a landing's tower now stands at its own height (it was raised by the walk's height, as the body's foot was). Tests: `tests/townwalls.js` (J3 under every landing).
  - **J4, a corner's ends.** Each end has a tower centred on the joint, or none touching it. The plan already does so: on seed 1 and worlds 1-20 every tower within a tile of a joint is centred on it or a half tile clear of it (4 Horde lookouts), so none was moved and `world/mapplan.js` is unchanged. Frosthelm's north-west tower stood centred on its joint; it looked off it for the landing and the corner's parapets drawn over it.
  - **J5:** the corner's walk, the straight wall's at its joint and the tower's wall are as high at every join (they were).
  - **As built:** `engine/defmodels.js` (`cutPts`, `chamfer`, `cpara`, `gallery`, `front`: a cut at any of the four corners, `[west, east, north-west, north-east]`), `gfx/scenedraw.js` (`DefenceArt.fit` `joins`; the strips' `own` leaves out the towers' bodies; `bands`). Art only: plan, footprints, shadows and the fight as they were. **Measured** over every walled holding of seed 1 and worlds 1-20 (1196 corner ends, 363 at an octa), before and after (on 9141faa, castles on strong ground): J1, a walk or landing of the tower's for the corner's walk, 409 ends to 0 (1 a landing); J1, the tower's corner toward it not cut on its line, 710 to 0; J2, the corner's pixels within a tower's body, 815 to 0; J3, a stepped base on the corner's side, 409 to 0; J4 and J5, 0 and 0. Seed 1: 50 towers on a corner's joint, 44 square ones cut along its line, 21 doors on those cuts, 6 drums and lookouts. Tests: `tests/townwalls.js` (J1, J2, J3 under a landing, J4, J5). **Status: built.**
- **A moat** (2026-12-07; the owner: "build a moat ... Dont fix to these holdings just randomly select"; `MapPlan#ditch`, `TOWN_WALL.moat`). A ring of stone walls or better (`moat.wall` 2) has a moat by a hash of its place under `moat.share` (.4), not by name; seed 1 then: 9 of the 14 stone rings (Ashford, Karn Hold, Saltmere, Highmoor, Brinewatch, Sunreach, Silverbough, Wardenhall, Redspire; 6 since, below). It was a tile wide: every tile beside the wall's line (eight ways) outside it that is dry land, not built on and no road. Before each gate and open way its tile is a bridge (planks across, toward the gate); any other road's tile is left a causeway, a stream or a lake as it is. It is not the generator's: the world's tiles stay as they are (the world's fingerprints hold), and it is part of the ring's plan, made again with it. On the map its water is shut with the wall (`TownWall.of` `shut`: SHUT bit 4), so every walker, march and way keeps to its bridges; it is drawn among the ring's pieces (`DefenceArt.moat`, part `moat`, laid before all that stands by its tile's north edge), its water shaped by how far each point is out of the wall's outer face, so it follows a cut corner aslant, a bank toward the country, in still water's colours by climate (`SETTLE_ART.moat`). It is painted as the map's rivers are (2026-12-07; the owner: "The moat should have a better water tiles"): its tones by smooth noise in the plan's own pixels, so its tiles meet without a seam; pale shallows by its bank, deeper out in it, darker in the wall's shade; a foam line at its edge, its bank's wet earth fading into the grass, its edge wandering a pixel or two; light streaks on its open water. No bush, tree or reed of the land's stands in it (`TownWall.picOf`). The full map shows it in water's colour. In an assault (`RingWorks#lay`) its cells are a ford's: waded slowly (the field's deep water is no way at all, and a breach behind it would be none); a ladder's foot goes in it only where there is no dry ground before the wall (`setLadders`, `wet`).
  - **Where it meets a river or lake** (2026-12-07; the owner: "fix all holding that has moat and check if the world has river near by so it not look weird"). Seed 1: at Ashford, Karn Hold and Highmoor a strip of grass a tile or two wide was left between the moat and the river beside it; at Ashford's south gates the river's own bank showed where a stream met the moat; at Saltmere and Brinewatch the moat ran in strips along a lake or the sea; Brinewatch's swamp moat was bluer than its swamp water. Now a moat's **fill** is each dry tile beside both its water and a river, ford or lake (`MapPlan#ditch` `fill`): shut on the map with its water, no plant in it, water on the full map, a ford's cells in an assault. It is drawn by the pixel, not the tile (`MoatArt`, `gfx/scenedraw.js`): a river's tile is mostly grass in the map's art, since rivers are drawn as curves, so the drawn water is read again (`waysBand` for rivers, `wpx` for lakes and ponds) and the moat runs to it. Moat water is a tile wide by the wall (`lip`); a point of the fill is water where its way to the moat and to the drawn water together is at most `join` (40 plan px); no bank is drawn between the two, the moat's tones fade over the river's own within `fade`, and a moat beside a lake or the sea runs into it. Swamp water is greener (`water.swamp`). **Not done:** a drawbridge; the river led round the wall (the world's own water).
  - **As water, wider, all the way round** (2026-12-10; the owner: "Please check moat, consider them as water and make sure they blend well with water and other tiles. Moat should be wider as well and should completely place around walls (if any)"). Replaces the drawing above (`MoatArt` painted its own water, `DefenceArt.moat`): the moat is the map's own still water now. It stays the ring's plan, not the world's tiles (written into them it would move the plan's own reading of dry and water, ports, battles and saves); the map's painter reads it from `TownWall.moats()` as a pond: the one painter (`gfx/tileatlas.js` `atlasChunk`, fed by `gfx/tileground.js` `tgCorners`), the same palette and depth colours, ice in frost, the curved shore; an earthen bank (`TERK.bank`, as a wide river's), no beach; one level for a whole moat (`lv`, the lowest of its tiles' and the water beside it), so no fall within it; no plant in it (`P.wk`), shut on the router's layer, the lake's colour on the full map. At the wall's foot each line tile has a `lip` mask: water to the wall's outer face and `under` (10) px in under it, read off `MapPlan#faceOut`, so it follows a straight side, a corner and a cut corner alike with no sawtooth and no strip of grass; in a gate's passage dry. Where it meets a river, lake, the sea or a swamp the two are one water: its fill (dry tiles within `join` 2 of the world's water) is water too, painted by the same rules, so no seam or tone jump. **Wider** (`TOWN_WALL.moat.width`, 2; 0 none): its water every dry tile out to 2 from the line (eight ways), a bank of land past it. Tried 2 and 3: at 3 Highmoor's road runs a long bridge over the lake at its corner and more country is eaten, and the north walls' pictures hide about a tile of it, so 1 barely shows and 2 reads as a moat. **All the way round** (`MapPlan#ditch`, `moatWays`): a closed loop but where the wall stands on water or rock (wet or rock sides need none). Each gate and open way has a bridge across its whole width (`ways`: planks toward the gate, from the wall's face out past the bank; `SETTLE_ART.moat`, `MoatArt.bridges`); a road led round that hugs the band is led again outside it (`around` with `clear` at the moat's width), and one that cannot be led dry crosses it on a bridge (`span`, `bank` costs: Highmoor's SW corner, a lake there, its road on the band's outer tiles, the moat a tile wide there). Buildings, lots and trees keep clear of the band (`inLine` holds a moated ring's own works in it; `world/lots.js` `wallBox` widened by the width, a work with no room nearer looked for twice as far out and two tiles more clear of the ring, so the ring is not drawn round it, `estateSpot`: Ashford's pasture, Karnvein's farm and quarry; estates' tracks kept off it); a work's postern is found with its way out past the band (`foots`). In an assault a ladder's foot goes in a river or ford by a moated ring only where its moat would do (`RingWorks#wet`: Ashford's had gone to its river first). **Which rings** (seed 1, the classic world, 6 of 14 stone rings): Ashford, Saltmere, Highmoor, Sunreach, Silverbough, Redspire. Karn Hold, Brinewatch and Wardenhall had one on 2026-12-07; the hash is of the ring's place, and their rings moved since (the land bends the wall, the castle plans), so theirs went over .4. 6 of 14 is the share. World 44: Karnvein, Aeldell, Bonefang, Fernwell, Dunheim, Bonereach. **Left:** at Ashford a lumber yard of Coldmarch's (another holding's estate) stands in its band, so the loop is broken there by its tiles; a few works walk longer round the moat to a gate (`townwalls` router check 14 of 55, was 11 of 52, failing before too); at Silverbough a sentry's beat crosses the postern its farm now gets (`wallwatch`); a drawbridge.
- **Towers on the ground** (2026-12-06; the owner: "fix any tower that not reach the ground"). A square tower's model (`k:'tower'`, `engine/model.js`) was as deep in plan units as it was wide, and the plan's depth is drawn at half its px (`DefenceArt.raw`), so a roofed, log, hoarded or lookout tower was half as deep as wide: its front face ended 3 to 12 px above its wall's foot, the wall's face showing under it (every League and palisade ring). Its `dv` (as a round one's) is now 2 in each recipe (`engine/defmodels.js`), and a lookout's legs stand at its corners. Seed 1: every tower of the 19 rings reaches its tile's foot.
- **Wall pictures made ahead** (2026-12-10; the owner: "So what's cause lagging? When there are walls in the map"). A ring's models were made in the frame it first came near (0.3 to 2.3 s on seed 1); now `TownWall.warm` makes them in the frame's spare time, one model a step (`DefenceArt.ahead`, `steps`), nearest ring first, the same pictures. **Status: built**; prototype/README.md "Wall pictures made ahead".
- **Timber walls as whole as stone** (2026-12-07; the owner: "Can you fix other tower and walls, battlement to have the same quality as stone one?"). A palisade and the Horde's walls of stakes: a parapet of logs cut at two heights (`crown` `jag`), a railed walk of boards (`top` `boards`), rope bindings on the face (`bind`), sentries; the palisade's towers square and open on top with a door at the walk in a frame of logs (corners and the great one on a jutting deck, no roofs), the Horde's galleried under steeper hide roofs (`engine/defmodels.js` `gallery`); a gatehouse of stakes with a square opening under a lintel (`arch` 'sq') in place of the posts and beam. **Status: built**; prototype/README.md "Timber walls as whole as stone".
- **Roads straight through the gates** (2026-12-07; the owner: "Make sure all snap to grid and the gates are connected to road correctly"). The painted road is led on each gate's axis through its middle, 1.5 tiles in and 2.5 out (`gfx/worldart.js` `wallLead`, `GENART.wall`); before, at 57 of 62 gates it crossed up to 10 px off the middle. Each gate keeps both its towers: a side's tower gives way to a gate's (`MapPlan#stand`; 24 of 62 gates had stood with one, now 7, each a tile from its corner's). Status: built.
- **No walls inside the walls** (2026-12-07; the owner: "remove the wall that embeded in the holding buildings sprites"). Where the map draws a holding's ring, its centre model (keep, citadel, each culture's) is drawn without its own curtain and towers (`ring` in its spec, `world/lots.js` `lotSpec`). Status: built.
- **Few gates** (2026-12-07; `doc/CASTLE_LAYOUT_DESIGN.md` step 1). Of the ways below a ring keeps its kind's count (`TOWN_WALL.gates`: a fort or a castle one gatehouse and a postern, a city four gates); the rest are shut and their roads led round outside to a gate kept (`MapPlan#rule`, `world/ringroads.js`). A postern goes first to a work outside whose workers would walk far round (`MapPlan#foots`). Estates' tracks keep clear of the walls, or come in by a postern, and make no gate of their own. Towers stand at even spacing (`TOWN_WALL.span`). Status: built.
- **Gates where the roads really cross.** A way is found where each road's own path crosses the line (great roads first, then roads; tracks to estates no longer, see above); roads beside each other share one wider gate (`TOWN_WALL.merge`, `wide`), and so does a road that runs along the line before it turns in. A cut corner that a road crosses is left square, so the road gets a gatehouse. Where the line is still not straight (a round wall's turn), the road passes by an open way between two towers.
- **Every gap is a way in, and every way in can shut.** A stretch with no wall on it (too short to build, or shallow water a walker can wade) is a way in like a gate. **Shut to its foes** as before (a siege, a hostile army near, you as its foe outside): the gates and those gaps shut too, so a besieged ring has no way in at all, and a north or south gatehouse shows its portcullis down. "Near" is measured from the walls, not the centre (`TOWN_WALL.alarm`), since a city's ring is up to 33 tiles wide.
- **Counts, seed 1:** 19 rings, 516 pieces (272 towers, 190 stretches of wall, 54 gates); 81 tiles where a road's path crosses a line, 54 gates over them (a wide gate takes several) and open ways for the rest; 14 of the cities' 18 crossings go through a gatehouse. No tile of any road's path lies under a wall.
- **The pieces are the same objects** as a plan's (`Defences.cut` cuts any ring that has `ring`, `towers`, `gates` and `rim`), so step 4's upgrades and damage a piece at a time can be drawn on the map with no new code for it.
- **What differs from the mock-up** the owner said "Go" to: the mock-up pasted the holding's whole plan on the map, its own houses and streets with it. As built, the map keeps its own buildings and only the walls are new; the holding's own map and its siege are then read off the map ("One place" below), not the other way round.
- **Not built:** a gatehouse seen from its side (an east or west gate is an open way between two towers); the walls' shadows on the map; sentries on the map's walls; fences round holdings with no walls (`TOWN_WALL.fences` false: their picture in the new look is not made, and "Build a fence" is off the estate's page); a trace chosen by the land.
- **Fingerprints:** none re-recorded. The tests' harness keeps the map's walls off, as it did before this step, so the world, battle and `rts` fingerprints are of the map without them. The refactor under this step (a trace takes a box, not a square; `Defences.cut`) left every holding's own picture the same pixel for pixel.

**One place** (2026-12-05, the second piece of step 3; the owner: "the siege should work using the same location (separated map is fine but all detail should be the same, as well as outcome) make sure that the gates are working correctly, recheck unit pathfinding"). A walled holding's own map and its assault are now read off the world map (`MapLayout`, `scene/maplayout.js`, numbers in `MAP_PLAN`). They are still separate maps, at twice the map's size (a tile of the plan is half a tile of the map).

- **The same ring.** The plan's ring is `MapPlan`'s: the same tiles, towers, gates and open ways, so the same pieces by the same names. An open way (a road through a turn of the wall) is a way in with no gatehouse.
- **The same ground.** Water where the map has water, planks where a road crosses it, rock where it has mountain, woods where it has forest, a cobbled street two tiles wide along every road's path.
- **The same buildings.** Each of the holding's lots stands on its own tiles and is drawn as the map draws it (`lotModel`, twice as fine): its centre is the hall, its smithy the smith's, its granary the stores, its brewery the tavern, its market the merchant's. Whoever has no building of their own is lodged in the house nearest where they like to be (`MAP_PLAN.lodge`), or waits in the hall's court when no house is left. An estate's fields lie where the map has them.
- **In and out where you stand.** You come in by the way in nearest your place on the map, or where you stand if you are already within the walls. Walking off the plan's edge puts you on the map's own tile under it.
- **The assault.** The side stormed is that of the way in nearest the besieger that leads to the hall. The field is the ring's own box (no longer a square of its kind's size); the gate has its real width and place; the wall's towers stand where the ring's do; the buildings behind it are the holding's lots, with their pictures.
- **The same outcome.** A breach is noted by the map's tiles (`Scars.note(t, side, what, where)`): the broken gate by its own tile, a fallen stretch by the tiles under it. The same tiles are then rubble on the world map (`TownWall.art`), in the holding's streets, and weak if that place is stormed again within the scar's days. Another gate of the same side stays whole.
- **Gates and paths, measured on seed 1.** From every gate and open way of all 19 holdings a walker reaches the hall's door (`tests/maplayout.js`). Inside the walls, only Saltmere's north-west quarter is cut off from its hall by water; its two gates are ways in for a visitor (the road goes round) and are never stormed (`g.keep`). The AI's assault on a fort: the gate comes down at 45 to 70 s (the foot walk at the one speed ladder), its men go in by it and take the flag at about 87 s; `tests/interiorai.js` waited 55 s and failed before this work too, and now waits 90.
- **What the assault does not copy from the map:** the stormed side is one straight wall (a round wall's turns and a cut corner are straightened); its other gates, open ways and water gaps are wall; the plan's trees, rocks and brooks are not on the field; the besiegers' camp on the map may stand at another gate than the one stormed.
- **Holdings with no walls** (30 of 49) are walked on a plan of their own as before (`SettlementLayout`).
- **Refactor first:** what a map and a siege read off a plan moved to a base class (`HoldingPlan`), with `SettlementLayout` and `MapLayout` under it. The old plans are the same pixel for pixel (50 pictures hashed before and after), and no fingerprint moved: the tests' harness keeps the map's walls off, so its suites run on `SettlementLayout`. Tests: `tests/maplayout.js` (31).

## 8. Build order

| Step | What | What moves |
|---|---|---|
| 1 | **Built.** Refactor: pieces, `Defences` and `DEFENCES` with today's types only. The same pictures and rules | Nothing: every fingerprint and picture the same |
| 2 | Traces, streets, the cultures' recipes and their yards, in the holding's own map: the step that should look like the reference sheet. **Built in part:** the cultures' recipes, the great tower, the traces `cut`, `yard`, `round` and the open port, the streets `cross` and `path`, the hall across the back, dressed yards. Not built: Long, Two wards, Spur; High street, Ring lane, Grid, Lanes; each culture's ground | The look, and `scenes`, `settlementsiege` |
| 3 | The plan onto the world map (the owner's go-ahead of 2026-12-05). **Built in part:** each walled holding's walls on the map, of the same pieces, fitted round its real buildings, gates where the roads cross (`MapPlan`). Then a walled holding's own map and its siege read off that ring, the map's ground and its buildings (`MapLayout`). Not built: holdings with no walls on the map's plan; side gatehouses, shadows, sentries, fences | Nothing re-recorded: the tests' harness keeps the map's walls off. `townwalls` rewritten, `maplayout` new |
| 4 | Upgrades a piece at a time, damage a piece at a time, the Fortification page | A new saved field (`t.def`, default empty) |
| 5 | Defences and works in sieges; new wall, gate and tower types as content | The siege's rules; no fingerprint of today's battles |

Step 2 before step 3, so the world map gets the varied plans once, not the square ones and then a second re-record.

## 9. Open questions for the owner

1. **What is the unit of an upgrade:** a stretch between two towers (this design), or a whole side? A stretch gives a castle about 10 wall pieces; a side gives 4.
2. **Which new types first** after today's: the rampart, the barbican and the round tower are this design's first three.
3. **May realms' holdings differ at the start** (a rich city with a barbican, a poor fort with one stone side), or do all start even at their base level?

## 10. The garrison on the walls

The owner, 2026-12-09: "Now can you make garrisons defense in the fortified walls and structures?", its first part: "Visible on the map: the holding's garrison is seen on its walls in peace. Sentries walk the wall walk through the tower doors, archers in the towers, guards at the gates. Their number follows the real garrison; fewer at night, with torches." The assault's defenders are another part (`battle/ringworks.js`, `siegeworks.js`, `interior.js`, `commander.js`).

**Status: built** (`world/wallwatch.js` `WallWatch`, `data/wallwatch.js` `WALL_WATCH`; `tests/wallwatch.js`). Art only: no rule, save or fingerprint reads it. W12-W15 (2026-12-09, round 2; the owner: "Do remaining"): built.

**Words used here:** a **post** is one place a man of the watch keeps: a tower's top, a gate's inside, a gatehouse's top, or a beat. A **beat** is a sentry's walk: one or more stretches of the walk joined through the towers between them.

The rules:

- **W1, how many.** Of the holding's garrison (`t.gar`), a share stands the walls: `share.day` by day, `share.night` at night (the clock's night, `Clock.isNight`), rounded, one at least while it has a garrison. Never more than one man for every `perTile` tiles of the map its walls stand on, nor `most[kind]` (a fort's, a castle's, a city's; `other` for any other kind). Seed 1: a fort of 7 shows 4 by day and 2 at night (Coldmarch), a castle of 10 shows 5 and 3 (Highmoor), a city of 16 shows 8 and 4 (Ashford, Saltmere).
- **W2, who first.** The posts are filled in turn by `mix` (by day: a gate, a beat, a tower, a beat, a door ward (W12), again), each kind's own list in its order: the gates by their road (the main gate first), the beats longest first, the towers by their gates first, then the great tower, then the rest. A second guard at each gate, a man on each gatehouse and a second sentry on a long beat (`beat` tiles of it) come after every post has one. What is left over stays inside, unseen.
- **W3, archers on the towers.** One on each open tower top (a tower with no roof, drawn; a roofed one's men are inside, unseen: W12), the garrison's shooters first (`garList`'s ranged), behind its front parapet at the tower's height, facing out from the holding. A tower of eight sides has none: its walks go through it.
- **W4, sentries on the beats.** A beat runs along the walk between two towers, at the lane: on a wall running east or west, `edge` px inside the deck's south edge (so the south parapet, or a north wall's inner rail, covers his legs: `TownWall.art`'s crest); on one running north or south, the deck's middle; on a cut corner, the band, `edge` px in from its south edge. Where a tower has a walk door (`DefenceArt.fit` `doors`, `to: 'walk'`) on each of two stretches, the beat runs on through it: the sentry walks to the door, goes in (unseen), and comes out of the other door. A tower of eight sides is walked through the same way, by its walks (`DefenceArt.octas` `ways`). At a beat's end, by a walk door, he goes in and rests (`rest` s), then comes out by it again; at an end with no door (a walk from the north, D3; a drum, D6; a gate's tower with none), he stands (`stand` s) and turns. A man walks at the foot's stroll (`gait`).
- **W5, guards at the gates.** Two inside each gate with doors (no open way), either side of its way, a half tile in (a south gate's `back` px in, out from behind its gatehouse's picture), facing across it, on open dry ground (walkable, not water, not built on, not a wall). By day one more on a north or south gatehouse's top, behind its south crown.
- **W6, their look.** The garrison's own kinds (`garList`), in the holder's colours (`facCol`), drawn as the map's soldiers are (`marchSprite`, the weapon in hand), up by the height they stand at: the walk's (`wall.z`), the tower's top (its drawn height), the gatehouse's.
- **W7, torches at night.** By night every sentry and gate guard holds a torch (the march's, `torchSprite`): in his free hand, else in place of his weapon. Its light (`torch.light`) fades in with the dark as a marcher's does, and a holding's torches share one glow between them (`torch.band`, as an army's); at most `torch.most` a frame, and never past the room the frame's lights leave (`FLAMES.lights`, less the night lights' `keep`).
- **W8, no beat on a breach.** A stretch with a tile brought down or battered (`Scars`: the art's `skip`, `Scars.hurt`) has no beat, nor a beat through it; a tower brought down has no archer. No one stands on a gate's or an open way's tiles.
- **W9, under siege on the map.** While the holding is besieged (a lord's siege, yours), everyone is at his post: the share is `share.siege`, its caps `siegeMost` times more; no one rests inside; the sentries stand spread along their beats, facing out, the beats and towers nearest the besiegers' camp (`TownWall.camp`) filled first. In a fight on the map at its ring the watch is not drawn: the fight has its own defenders.
- **W10, depth.** A man on the walk is drawn up by its height, sorted by the line `battle/ringworks.js` `footOf` gives (his half tile's south edge and a px; on a cut corner its band's south edge and a strip; on a tower's top its front and a px): the wall under him is behind him, its south parapet's picture in front (the depth pass puts it back over his legs). On a tower's or a gatehouse's top he is drawn behind its front merlons (cut there). Inside a tower he is not drawn.
- **W11, near you only.** Made only for the walled holdings within `near` px of you and on the screen, forgotten past `forget`; never saved. Their stream is their own (a seeded stream by the holding's seed, `seeded`): the world's `Math.random` and the generator's streams untouched. None while `TOWN_WALL.on` is false (the tests' harness), and none in a fight.
- **W12, roofed towers manned inside.** A roofed tower is a post as an open top is (W2, W3), its man inside it, never drawn. It reads as manned by a slit in its front face (`slit`: as high up it as a share of its height, beside any door on that face): at night lit, its light a small one into the frame's (as W7's, in the torches' count); by day dark, a face at it now and then (`face`: seconds shown, seconds between). An unmanned roofed tower shows neither. One man more at the walk door of each roofed tower a beat goes through (a **door ward**: on the walk `doorWard` px out from the door, still, facing out), filled in W2's turn (`mix`'s `door`, after a gate, the beats and a tower).
- **W13, the inner ward's walls.** A ward's own wall (`world/mapplan.js` `WardWall`, `p.inners`: a castle's or a fort's inner ward, `doc/CASTLE_LAYOUT_DESIGN.md` step 4) has its own watch, read off its own plan and picture as the curtain's (W3-W5, W8, W10, W12): sentries on its beats, a guard inside its gate first (`mix`), archers on its open drums. Of the men shown (W1), a share `ward.share` stand there, at most `most.ward` and one for every `perTile` of its tiles; the curtain's the rest, to its own caps. A ward's watch has no scars (no assault reaches it on the map). Its walk read by this file's own plan reading (`WatchGround`); no shared helper for the inner ward's walk yet (the assault's, `battle/`, may become one: then both read it).
- **W14, nothing made each frame.** A watch is laid out again only when what it shows changes: its picture (`DefenceArt`, the curtain's and its wards'), day or night, its garrison, its holder, or its siege. The siege is read without a list (the first lord besieging it, or your siege), its camp found only when that changes. A man's map entry and his light are his, kept.
- **W15, one number for busier walls.** `busy` multiplies the share and every cap (W1, W9, W13); 1 as built. The owner may find the walls thin on a phone: that is the one number to raise.

## 11. The garrison's defence in an assault

Status: **built** (2026-12-09; `battle/wallgarrison.js` `WallGarrison`, `WALL_GARRISON`; `battle/ringworks.js` `RingWorks#tops`, `allPosts`, `setDoors`, `RING_FIGHT.stairW`). The owner: "Now can you make garrisons defense in the fortified walls and structures?": towers manned in an assault, defenders who reinforce and fall back, a gatehouse that fights. Round 2, the same day (the owner: "Do remaining"): the towers' rooms and roofed towers (§11.10), stones at a side gate (§11.11), the inner ward a second ring (§11.12), and the straight wall's field (`SiegeWorks`) under the same garrison (§11.13).

**Words:** a **squad** is a group of the garrison's own (a `BattleControl` split from a company, as a camp's inside is in `battle/interior.js`): its captain gives it no orders (`g.post`), it holds where it is put, and its morale is its company's (a squad of two is shaken by a loss as its company of twelve would be: `initialCount` and `initialHP` are the company's). A **post** is a place a man stands on the wall: the walk's battlement places (`RingWorks#posts`, two a half tile) and now four on each open tower top (`RingWorks#tops`, a quarter of a half tile in from its middle each way). A **length of walk** is the walk and tower tops joined side by side; a gate's leaves or a fallen stretch cut it (`WallGarrison#parts`).

### 11.1 At the start: who goes where

The holding's shooters (archers and mages), in this order, each place taking what is left:

1. **Over each gate you storm** (the shut gates on your side, the nearest two): `gate` shooters on its towers' tops or the walk beside it, facing out over it.
2. **A watch on every other side:** one post a side in turn, a tower top first, nearest the side's middle; `side` a side at most, and `away` of all its shooters at most.
3. **The tower tops on your side,** nearest you first: `tower` each, on the places farthest from the ring's middle, facing the ladder nearest them, so they shoot along the wall at your ladders. A roofed tower is not stood on (a man under its roof is unseen: `towerAt`).
3b. **The rooms behind the slits** of the towers on your side, open or roofed (§11.10): `slit.men` bowmen each, nearest you first.
4. **The walk on your side,** nearest you first, a squad a stretch.
5. Any left: the other tower tops, then the walk anywhere.

"Your side" is each side whose way out is within `front` (a cosine) of the way from the ring's middle to your army; at least the side you stand at.

Its foot: `line` of them in each stormed gate's passage, behind its leaves (`RingWorks#hold`), facing out; a side the shooters left bare gets one man of the foot; the rest, with any shooters left over, are the **reserve**, a block by the stair nearest the first gate. Its lords and the rest stand by the hall as before and are their captain's when roused. A place whose posts lie on two lengths of walk is two squads, so no squad's men stand either side of a gate.

### 11.2 Refilling

Every `every` s the garrison looks.

- **A post emptied:** a squad on the wall with fewer men than its standing posts takes the reserve's man nearest it who is not fighting. Gate squads are refilled first, then tower tops, the walk, the ladders' heads, the watch. He walks there: up a stair (now `RING_FIGHT.stairW` cells wide, so a body's room fits) or a tower's door from the court, then along the walk.
- **A ladder climbed:** one of yours at a raised ladder's foot or on it draws `ladder` of the reserve to its head, a squad of their own across its half tile of walk. When they are gone, more are sent while the reserve lasts.
- **Shooters turn:** each squad of shooters on the wall faces the foe nearest them in their reach, so its arc covers him.
- A squad on the wall forms on the top of the way up nearest its posts (a tower's squad on its top's middle), so its group's way comes up the stair from the court, not along the wall from under it.

### 11.3 Falling back

- **From the walk:** a squad whose posts have fallen (its stretch brought down) or whose walk is taken (`over` of yours to one of its men within `taken` px of the map, on the wall) goes to the nearest tower top on its own length of walk that is not taken and has room. None: to the court.
- **From a tower top:** taken or fallen, to the court.
- **The gate's line:** its gate broken, and its men under `gateBreak` of their start or outnumbered so: to the court. So does a squad holding a breach.
- **The court** is inside the inner ward's gate where the castle has one (a half tile and a half in from its leaves, facing out), else by the banner in the hall's court. Squads that fall back there stand side by side across it, 36 px apart.
- **A way in made** (a gate broken, a stretch fallen: `WallRules` `holdGap`): the lords and the rest are roused as before, every squad left without posts falls back at once, and, unless a line or a breach squad already stands within two half tiles of it, `gap` of the reserve go to hold it.

**The inner ward's wall** is a second ring to man now (§11.12): a squad with no tower top to go to on its length of walk goes onto it before the court. Off (`ward.on` false), it is sealed into the ring's solid ground as before (`MapPlan` `full`, K 4 in `RingWorks#lay`).

### 11.4 The gatehouse

- **Stones:** while your men are at a shut gate (within `stones.r` px of the map of its face) or your ram works it, and one of the garrison stands on the wall over it, a stone is dropped every `stones.every` s (the first after `stones.first`). Each of yours at the gate's face is hurt by `stones.hurt`; the ram's shed is struck by `stones.ram` of its `stones.hp`. At none the ram is smashed: the gate is to be won by the ladders. Dust, a sound and "Stones on the ram!" show it.
- **Shooting down:** the gate's shooters (§11.1, 1) face out over it and shoot at whoever is nearest.
- **Pitch** stays as it was (`SIEGE_FIGHT.pitch`).
- **The second line:** the foot in the gate's passage, inside the leaves. When the gate breaks they meet whoever comes through; §11.3 says when they give way.

### 11.5 Your own orders

- `man` still works: pointing at a tower's open top gives your group places there, as the walk's; its posts show as pips too.
- A post the garrison holds but on which none of its men stands is yours to take (a post's other-team order no longer keeps it, `RingWorks#free`).
- A group's men each keep the post they stand on when it re-forms (`RingWorks#layPosts`), so a refill fills the empty post, not a shuffle.
- Your groups may take towers; the garrison's squads are never yours to order.

### 11.6 The numbers (`WALL_GARRISON`, `battle/wallgarrison.js`)

| Key | Value | What it is |
|---|---|---|
| `on` | true | The garrison's own order. Off: the ring's posting as before (shooters on the walk on your side, foot at the gate, the rest by the hall) |
| `tower` | 2 | Shooters on each open tower top on your side |
| `gate` | 2 | Shooters over each gate you storm |
| `gates` | 2 | The gates you storm: those shut on your side, so many nearest you |
| `side` | 2 | A watch on each other side, so many at most |
| `away` | .3 | Of all its shooters, at most this share on the watch |
| `front` | .35 | A side is yours when its way out is this near the way to you (a cosine) |
| `line` | .5 | Of its foot, in the gates' passages |
| `gap` | .6 | Of the reserve, sent to hold a way in made |
| `every` | .4 s | Between its looks (refill, fall back, ladders, aim) |
| `ladder` | 3 | Reserve men sent to a ladder's head |
| `taken` | 16 | Px of the map round a squad its walk is reckoned in |
| `over` | 2 | So many of yours to one of its there take it |
| `gateBreak` | .5 | A gate's line falls back under this share of its men |
| `stones.every` | 3–5 s | Between stones over a gate |
| `stones.first` | 2–4 s | Before the first |
| `stones.hurt` | 8–14 | To each of yours at the gate's face |
| `stones.r` | 28 | Px of the map out from the gate's face |
| `stones.ram` | 18–30 | To the ram's shed |
| `stones.hp` | 240 | The ram's shed (about ten stones) |
| `slit.men` | 1 | Bowmen in the room behind each slit of a tower on your side |
| `slit.hit` | .25 | The odds a shot that strikes one of them unseen harms him |
| `slit.glint` | .35 s | A slit glints so long after a shot leaves it |
| `ward.on` | true | An inner ward's wall a second ring to man (§11.12) |
| `ward.shut` | 4 s | Its gate shuts so long after the curtain is broken, once no man stands in it |
| `ward.ladders` | 2 | Your ladders against each ward's wall then |

With it: `RING_FIGHT.stairW` 3 (a stair's width in cells of its half tile's side; it was one cell, narrower than a soldier's body room, so no group's way went up it).

### 11.7 Cost

The look is about 0.1 to 0.2 ms each .4 s, the stones a few µs a frame (43 men, `tests/walldefence.js`). Nothing is made each frame; squads are made only at the start, at a ladder's head and at a breach. Round 2: the rooms' look is a pass over the room squads; a slit's state, drawn each frame, a pass over the squads. The inner ward: its half tiles are laid once with the curtain's; its gate shutting makes the field's ways again once, 7 to 12 ms (Highmoor; the phone's frame is about 16 ms, so one dropped frame); the curtain's first breach makes them again once more for the ward's ladders. The wall's rules and the garrison together, about 0.1 ms a frame. Nothing to cut.

### 11.8 Measured

On seed 1 (`tests/walldefence.js`, Ashford with a garrison of 30): 12 squads; every side manned (your side 9 on the wall, a watch of 1 or 2 on each other); 2 on the open tower top on your side; the gate's line of 9 at least 62 px inside the leaves; a reserve of 8 by the stairs. A tower top's shooter slain: the reserve's nearest man on his post in 7.5 s. A ladder's head manned in 1.2 s. The walk taken round a squad: it is on the nearest tower top in 2.2 s. A stretch brought down under a squad: it falls back to the next tower top (5.8 s) and 3 of the reserve hold the breach.

Round 2 (seed 1): Ashford's south front, one room manned behind the gatehouse tower's south slit; its man shot within 1 s of your men coming before it, and a struck shot harmed him 0.25 of the time; one of yours on the tower, he is seen. Saltmere: 9 roofed towers, a slit of one manned, none of its men on a roofed top. Ashford's east gate: 3 over it, all on its flanking tower's top; the stones fall on the ram and the men at it. Highmoor's inner ward: 60 half tiles of walk, 1 drum, 6 stairs; a curtain tower's squad taken goes by the ward's court and is on the ward's wall in 25 s; the curtain broken, 2 ladders against the ward and its gate shut 4 s on; your ram breaks at it. The straight wall of Ashford (a garrison of 60): 16 on its towers' tops, 8 of its 10 stretches manned by the walk's men (the other two by the gate's), 17 in the gate's line and 17 in reserve; no bowman left for the rooms. A tower top's man slain there: his place filled in 43 s (the reserve's stair is on the gate's other side, so its man goes round by the next one).

### 11.10 Tower rooms and roofed towers

Status: **built** (2026-12-09, round 2; the owner: "Do remaining"; `RingWorks#slits`, `WallGarrison#rooms`, `slitState`, `WallRules#cover`, `RingFightArt.slits`; the straight wall's `SiegeWorks#slits` and `SiegeArt.slitPic` gone with it, 2026-12-10).

- **Slits.** A tower's slits are where its model draws them (`engine/defmodels.js` `slitOn`: on its front, halfway up its body), and one on each other face of it that looks out of the ring. The map is seen from the south, so only a south face's slit is drawn; an east or west one shows at that edge of the tower, a north one at its top's far edge. A slit that looks into the ring is not manned. (A straight wall's tower, `SiegeWorks`, had the two slits its picture drew on its face; gone 2026-12-10.)
- **Room men.** `slit.men` shooters each (archers and crossbowmen only: a mage's spell needs no slit) stand in the tower's room behind each slit on your side, after the tower tops and before the walk. Each slit is a squad of its own, facing straight out of its face: its men shoot only within its arc (`SHOOT.arc`, a quarter turn in all: an eighth each way of square), and never turn.
- **A roofed tower is manned** the same: its top is not stood on (a man under the roof is unseen, §11.1), its rooms are.
- **Unseen but counted.** Room men are hidden from you (`residentHidden`): not drawn, not picked as a mark by your men. Their shots leave from the slit. A dark figure stands in a manned slit, and a glint shows in it for `slit.glint` s each time a shot leaves.
- **Killing them.** One of yours on the tower (its top, or its room, come in from the walk by its door) and every room man of it is seen again and fights as any. Else only a shot through the slit: an arrow that strikes a room man while he is unseen harms him only by `slit.hit` odds.
- They fall back as a tower's squad (§11.3). They are refilled after the gate and tower tops.

### 11.11 Stones at an east or west gate

Status: **built** (nothing new was needed: §11.1 (1) and §11.4 already read an east or west gate as any; `tests/walldefence.js` checks it at Ashford's east gate).

An east or west gate is drawn as an open way between two towers with a narrow walk across (§7), and the fight has no walk over its passage. Its stones fall from its flanking tower's top and the walk beside it, the men stood there by §11.1 (1). The tower top reads right: it is the one place over that gate where a man is seen to stand, and the narrow walk across in the picture stays empty. The south tower of an east or west gate is not drawn (`Defences.gateEnd`), so its walk stands in for it.

### 11.12 The inner ward, a second ring

Status: **built** (`WardWalk.of`; `RingWorks#wardOf`, `wardLadders`, `shut`, `ramGate`, `broken`, `wayIn`; `WallGarrison#ward`, `wardStep`; `commander.js` `siege`).

- **Laid like the curtain** (`WALL_GARRISON.ward.on`): the ward's own wall (`world/mapplan.js` `WardWall`: `ring` and `fore`) a walk raised as the curtain's (K 1), its drums' tops (K 2, their slots and slits as any tower's), its stretches (`ward`: never your engines' mark), its posts, its stairs up from inside the ward. Where its wall meets the curtain the two walks join.
- **Its gate** (`ward` on the gate): open while the curtain holds, so the garrison can go in and out. When a way in is made through the curtain the garrison falls back into the ward, and its gate shuts `ward.shut` s later, once no man stands in it. Shut, it is a gate as any: its hp a curtain gate's, rammed, stones from over it, pitch, broken.
- **Men falling back man it.** From the curtain's walk or a tower: to the ward's walk and drums, the nearest free posts, up its stairs inside it. They go by the ward's court first (kind `toWard`), then up onto the posts nearest it. A squad leaving the wall for the ground goes down the way nearest it on its own length of walk first (`down`), then across: one group's way from the curtain's far side to the court is more than the routes' budget finds. The gate's line and the breach squads: into the ward's court inside its gate, its second line. A squad whose ward gate has shut while it is still outside stands before that gate.
- **Your army** gets `ward.ladders` ladders against the ward's wall when a way in is made through the curtain, from the outer court, the nearest your army first. The ram works the ward's gate once the curtain is open (`RingWorks#ramPoint`). Under the AI (`commander.js` `siege`) a group inside the curtain with no foe to fight goes to the ward's gate or one of its ladders while the gate is shut and the banner is inside the ward.
- **Cost:** the ward adds its half tiles to the fight's cells once, at the start; its gate shutting lays its cells again once.
- **Shared helper:** `WardWalk.of(plan)` (`battle/ringworks.js`): each ward's walk half tiles, its drums' half tiles, its stairs' half tiles and sides, its gate; pure plan geometry, for the fight and the map's watch alike.

### 11.13 The straight wall's field

Status: **removed** (2026-12-10, with the straight wall itself; the owner: "make sure that the seige is only have one battle version so we dont have to make changes to all"). Every siege is the ring fight on the map; the garrison holds rings only. `WALL_GARRISON.field`, `spread` and `WallGarrison.spread` are gone; `WallRules#layPosts` stays. As it was:

The assault fought on a field of its own (`SiegeWorks`: a holding with no ring on the map) gets the same garrison, through the same small set of questions a wall answers (`WallGarrison`'s interface, below). Its towers' tops are stood on: their cells a walk at the walk's height, the men on them drawn at the tower's top (`SIEGE_ART.rise`), the tower's picture sorted from its top's north edge so they stand on it. Every section of the walk has a shooter before any has two. The reserve stands at the foot of the stair nearest the gate; refill, falling back, ladders' heads and the gate's stones are the ring's. Off with `WALL_GARRISON.field`.

**The interface** a wall gives `WallGarrison`: `posts()`, `tops()`, `slits()`, `allPosts()`, `stand(p)`, `lengths()` (a length of walk for each post's key), `keyAt(x, y)`, `midOf(key)`, `climbs()` (its ways up: `{i, x, y, nx, ny, top}`), `headPts(l)`, `courtAt()`, `hallAt()`, `sideAt(x, y)`, `centre()`, `openAt(p)`, `gateBy(p, shut)`, `unit` (a half tile; the straight wall's two rows), `scale` (a px of the map; the straight wall's a quarter of its unit, as the ring's), `grid` (its foot routes), `k`, `spread` (the straight wall: a man on each stretch first), and the rules' own: `gates`, `lad`, `hold(g)`, `high`, `hurt`, `ram`, `you`. `WallRules` now runs the garrison's step and its `holdGap`, and holds `layPosts` for either wall.

### 11.9 Not built

- A tower's room is not a place of its own on the field: its men stand on the tower's cells, at its top's height, hidden. One of yours comes into it by walking onto the tower.
- An arrow leaves from the man's place, not from the slit as drawn (the glint shows the slit).
- Your mantlets stand only before the curtain (set out at the start); none are set out again before an inner ward.
- A tower on an inner ward's wall is never your engines' mark, nor any stretch of it (`ward`).
- A narrow walk drawn across an east or west gate is still not stood on (§11.11).

**Tests:** `tests/walldefence.js` (archers on tower tops at the start, every side manned, the gate's shooters and line, the reserve, morale, a post refilled from the reserve, a ladder's head, falling back to a tower when the walk is taken and when a stretch falls, the breach held, stones on the ram and the men at the gate, your `man` order onto a tower top and the walk, the switch off).
