# Fortifications: design

Status: **design only, nothing built** (2026-12-05). The owner, before the walled plans go onto the world map: "can you design it to have more style, layout, and each wall or door may have upgrades in the future? I plan to add more wall type, upgrades, also towers, defensive weapons, structures, etc."

**Readers:** the owner, and the agents who build on it. It builds on `doc/SETTLEMENT_DESIGN.md` (the plan, its look, its siege).

**Words used here:**
- A **trace** is the line a holding's wall follows on its plan.
- A **piece** is one part of its defences that stands on the trace: a stretch, a tower or a gate.
- A **stretch** is the wall between two towers (or a tower and a gate).
- A **slot** is a place on a piece where a defence can be mounted (a ballista on a tower, a cauldron over a gate).
- A **work** is a defence outside the wall, along a stretch: a ditch, a moat, stakes.
- A **type** is a row of the one table: what a piece is, what it costs, what it does, how it is drawn.

## 1. The idea

A holding's defences are a list of pieces on a trace. Each piece has a type from one table. The layout, the picture, the siege's rules and the upgrades all read the pieces.

Today the whole holding has one number, `t.wall` (0 none, 1 palisade, 2 stone, 3 great). Its ring is a grid of wall tiles with a list of towers and gates, the picture is written into `RingArt`, and the siege reads the one number. Nothing can differ from side to side, and a new kind of wall means changes in five files.

With pieces, a new wall type, tower, gate or defence is one row of the table and one drawing recipe.

## 2. The pieces

| Piece | What it is | Its own state |
|---|---|---|
| Stretch | The wall between two towers, 4 to 12 tiles long. A castle has about 10, a city about 14 | type, strength left, 0 to 1 slot, 0 to 1 work |
| Tower | At a corner, or beside a gate | type, strength left, 0 to 2 slots |
| Gate | Where a road of the world enters | type (its door and its gatehouse), strength left, 0 to 1 slot |

Each piece has a name that stays the same while the trace does: its side and its place along it (`N1`, `gS`, `tNE`). Saves and the Fortification page use it.

## 3. The types (one table, `data/forts.js` `FORT`)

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
| Moat | Needs water near. No ladders there; the gate is reached by its bridge only |
| Drawbridge | With a moat: raised, the gate cannot be rammed at all |

**Structures inside** (barracks, armoury, a granary for sieges) are the estates' buildings of today (`ESTATES`, `world/buildings.js`). They stay there; this design only gives them their places on the plan.

## 4. The wall level stays, as the base

- `t.wall` stays. It is the type every piece has until that piece gets its own. `wallOf(t)` is unchanged, so every rule, text and test that reads it keeps working.
- A piece that differs is kept in `t.fort`, by its name: `{N1:{type:'great'}, gS:{type:'barbican', hp:310}, tNE:{slots:['ballista']}}`. Only pieces that differ are kept. A new field with a default (`{}`), no migration.
- "Fortify" on the estate's page stays as today: it raises the base, and every piece below it with it.
- **Strength where one number is needed** (a lord's siege days, the defenders' level): the weakest stretch or gate, since that is where an attacker goes. `Fort#level()` replaces `wallOf` in those few places when upgrades are built.
- **Damage** is a piece's strength left. At 0 a stretch is a breach and a gate is broken, and it stays so until repaired. This replaces `Scars` (a side, a gate, a count of holes) with the same idea a piece at a time.

## 5. Layouts

Today every plan is a square with cut corners, a cross of streets and the keep against the far wall. Two tables give the variety: the trace, and the streets.

**Traces** (`TRACES`: one function each, giving the ring's tiles and where its towers go)

| Trace | Shape | For |
|---|---|---|
| Square | Cut corners (today's) | Forts, planned castles |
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

**The keep's place:** against the far wall (today), in its inner ward, or in the middle on a mound.

## 6. Style by culture

Today only the stone's colour changes with the culture: one tower shape, one gatehouse, one crown (measured 2026-12-05 on a sheet of every culture's gate). A recipe is looked up by type and culture, falling back to the type's plain one, so a culture's style is the recipes it overrides.

| Culture | Wall | Tower | Gate | Layouts it likes |
|---|---|---|---|---|
| Vale | Grey stone, square merlons | Square, a pointed red roof | Arched gatehouse, banners | Square, two wards; cross |
| Salt League | Pale stone, a walk with lanterns | Round, flat top | Arch with a water gate at a port | Riverside; high street |
| Karn | Dark, low and thick, a sloped foot | Squat bastion, no roof | A slab door under a band of runes | Spur; grid |
| Ashgor | Mudbrick or stakes, a spiked crown | A platform on legs, horns | Two great posts, a totem over them | Round; ring lane |
| Sylvan | Living timber and hedge | Slender, a leaf roof | An arch of grown branches | Round; lanes |

## 7. How it is built in code

| Class or table | Where | What it owns |
|---|---|---|
| `FORT` | `data/forts.js` | Every type: walls, gates, towers, defences, works. Plain data |
| `Fort` | `world/fort.js` | A holding's pieces: `Fort.of(t)`, `piece(name)`, `at(tile)`, `level()`, `upgrade(name, type)`, `hit(name, dmg)`, `repair(name)`. Saved through the saves registry (`t.fort`) |
| `Trace`, `TRACES`, `STREETS` | `scene/trace.js` | The ring from a shape; the streets from a pattern |
| `SettlementLayout` | `scene/settlement.js` | Uses a trace and a street pattern; gives pieces. Its `ring`, `towers` and `gates` stay as views of them |
| `FortArt` (today's `RingArt`) | `gfx/scenedraw.js` | A module for each (type, culture, neighbours), from a table of recipes `FORT_LOOK`. Defences are props on their slots |
| `SiegePlan`, `SiegeField` | `scene/settlement.js`, `battle/siegeworks.js` | Read each piece: its height, strength, ladders, and its defences as battle units |
| Fortification page | `ui/estate.js` | The pieces by side, each with its next types and their costs. One project at a time, as today (`t.work`) |
| Realms' holdings | `world/buildings.js` | Upgrade the weakest piece on the side that faces their enemy |

## 8. Build order

| Step | What | What moves |
|---|---|---|
| 1 | Refactor: pieces, `Fort` and `FORT` with today's types only. The same pictures and rules | Nothing: every fingerprint and picture the same |
| 2 | Traces, streets and the cultures' recipes, in the holding's own map | The look, and `scenes`, `settlementsiege` |
| 3 | The plan onto the world map (the owner's go-ahead of 2026-12-05) | The world fingerprints, re-recorded with a reason each |
| 4 | Upgrades a piece at a time, damage a piece at a time, the Fortification page | A new saved field (`t.fort`, default empty) |
| 5 | Defences and works in sieges; new wall, gate and tower types as content | The siege's rules; no fingerprint of today's battles |

Step 2 before step 3, so the world map gets the varied plans once, not the square ones and then a second re-record.

## 9. Open questions for the owner

1. **What is the unit of an upgrade:** a stretch between two towers (this design), or a whole side? A stretch gives a castle about 10 wall pieces; a side gives 4.
2. **Which new types first** after today's: the rampart, the barbican and the round tower are this design's first three.
3. **May realms' holdings differ at the start** (a rich city with a barbican, a poor fort with one stone side), or do all start even at their base level?
