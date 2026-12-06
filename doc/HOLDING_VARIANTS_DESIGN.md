# Holdings: variants, gates, entry and the siege on the real plan

Status: **design, not built** (2026-12-06). The owner: "Now to improve the layout and variants. Can you check the design from codex and plan, design on your end about what you will do? Also you can suggest what to do with world building engines etc. i want the siege battle have the same world map detail not a bland look and squared. But the design is just a design, dont follow every steps if there's any looks weird or not realistic". Then: "the gate sprite into several layers so the gate beam etc can be above player", "check the blocking whether walls are block correctly", "when player have big army, they wont let you go in, you need to select only up to 5 companions". Four questions for the owner are in §9; nothing here is built until they are answered.

**Readers:** the owner, and the agents who build on it.

**Built before this** (`doc/FORTIFICATIONS_DESIGN.md` §7, `doc/SETTLEMENT_DESIGN.md` §5a): a walled holding's ring stands on the world map (`MapPlan`), and its own map and its assault are read off it (`MapLayout`).

**Words used here:**
- A **plan** is a holding's own map, a tile of it half a tile of the world map.
- A **piece** is one stretch of wall, one tower or one gate of a ring (`Defences`).
- A **way in** is a gate, or an open way: a gap in the ring with no gatehouse.
- A **variant** is one row of a table: a layout, a ring shape, or a type of wall, tower or gate.

## 1. Codex's boards, and what to take from them

Read on `origin/codex` at 358843d (`doc/concepts/holding-layouts/`, `doc/concepts/structure-atlas/`; read only, nothing merged). They are painted pictures, not plans; some of what they show cannot be drawn by this game as it is.

| Board | Take | Leave, and why |
|---|---|---|
| Holding layouts (hamlet to city) | A layout by purpose: a hamlet round its well, a village round a green, a town on a market cross, a fort round a drill yard, a castle with a bailey and keep, a city in districts with an inner citadel (§2) | Nothing |
| Road and water walls | A bridge gate (the gate at the bridge's end), a harbour gate onto a quay and pier, a wall that ends at the river in a tower (the last is built) | Nothing |
| Tower shapes, tower materials | Shapes by place: round or L on a corner, D-shaped on a stretch, twin towers at a gate, a tiered beacon as the great tower, a timber lookout that overhangs. Materials by culture (§4) | Walkers on every tower top with stairs: the streets have no upper level to walk; sentries stay as figures |
| Highland holdings | A wall that joins the rock, a ridge castle on a spur | Terraced towns on three levels: a plan has no heights. Later, where the map already has a height edge, as a cliff line with a ramp |
| Damage states | Intact, damaged, breached for walls and towers; damaged and ruined for buildings; debris by material (squared blocks, split logs, a clay mound) (§4) | Nothing |
| "The settlement uses the same layout during visits and sieges" | The aim of §6 | Nothing |

Every gate on the boards faces the camera (a south gate). 29 of this world's 54 gates are on an east or west side (seed 1), which the boards do not show; §3 is this design's own answer.

## 2. Layout variants (where a holding's buildings stand)

**Today:** one rule for every holding (`world/lots.js` `Layout.init`, `lotSpot`): each lot takes the free spot nearest the centre, pulled to a road. There is no square, green or yard, and nothing differs by culture but the house models. A walled holding's own map is these lots, so a layout variant belongs here, not in the plan.

**Design:** a table `LAYOUTS` (plain data), each row a pattern `lotSpot` scores by: an open space kept free (a new lot kind: `square`, `green` or `yard`, drawn as cobbles, grass or packed earth, its nooks on it), and where the kinds go round it.

| Kind | Variants | What decides |
|---|---|---|
| Hamlet | Well yard; Roadside row; Ring of yurts (Ashgor) | Culture, then seed |
| Village | Green with the hall on it; High street; Crossroads | Roads through it (1, 2, 3+), then seed |
| Town | Market cross; High street and market; Riverside quay | Water beside it, then roads, then seed |
| Fort | Drill yard, hall across the back; Round camp (Ashgor); Spur fort | Rock beside it, culture |
| Castle | Bailey and keep at the back; Inner ward (the keep in a ring of its own); Ridge castle | Rock or water beside it, then seed |
| City | Districts round a market, a temple close and an inner citadel; Harbour city; River city (two halves and a bridge) | Water, then seed |

- **The land first, then kind and culture, then the seed** (the order `FORTIFICATIONS_DESIGN.md` §5 set for traces). A holding gets a site at placement, kept on it (`t.site`: plain, riverside, harbour, spur, crossing), read by its layout, its ring and its gates.
- **The ring's shapes** (`TRACES`): cut, yard and round are built. Add `long` (a town along one road), `wards` (an inner ring round the keep) and `spur`. `MapPlan` already fits any of them to the land.
- **Each culture's own hall as its centre on the map.** Every culture registers `centres:{}` empty today (`engine/build-*.js`), so the map's centres are the generic ones; the longhouse, stone hall, elf hall and chief's yurt exist only on the old plans.
- **Cost:** lots are in the world's fingerprints. One re-record of `worldprint` W1 and W3 to W8 and B2, for all of §2 at once (§9 question 3).

## 3. Gates drawn in layers, and what blocks

**Measured, 2026-12-06** (the 19 walled holdings of seed 1, 76 ways in: 25 gates north or south, 29 east or west, 22 open ways; probe `tests/zzgate.js`, not committed):

- **A gate is one picture today**, sorted with the people by one ground line (`DefenceArt`). Its arch is dark paint, not a hole. A walker in the passage is hidden whole, then drawn over the whole gatehouse the moment his feet pass the line: he never stands under the lintel.
- **An east or west gate has no picture.** It is a gap two tiles high in a wall whose own height is drawn over the gap, so it reads as solid wall and the walker crosses the wall's picture (Karn Hold's east gate). A wall seen from its side is a plain grey strip.
- **The ring blocks tile for tile:** no wall tile can be walked, in any of the 19.
- **Two rings have a hole that is not a way in:** Karn Hold (the wall stops at rock, and ground between the rocks is open) and Silverbough (three open ways side by side: ten tiles of no wall between two lone towers).
- **Six ways in are blocked or too narrow** for a walker (16 px wanted): Gullhaven's north gate (a building stands in it, 0 px), Dustfang's north way (0), Silverbough's north way (8), and one each at Brinewatch, Skullrock and Tidewatch (12).
- **Ashford's ring has tiles that touch only by their corners.** A walker's box cannot pass; the picture may show a slit.
- **On the world map** a wall is half a tile thick and the whole tile under it is shut, so a party stops up to half a tile short of the stone on one side.
- **In the assault** the plan's trees, wells and stalls do not block, and every gate but the stormed one is rock.

**Design: a piece's picture is parts, each with its own ground line** (the owner's layers). A gate's recipe gives parts instead of one picture:

| Part | What | Drawn |
|---|---|---|
| `floor` | The threshold, the passage's dark | With the ground, under everyone |
| `back` | The far jamb or tower | By its own ground line |
| `leaf` | The doors or portcullis: open, shut, broken | By the passage's far line |
| `over` | The lintel or arch, the beam, the raised portcullis' teeth, the walk across, the near jamb | By the passage's near line: over anyone in the passage, under anyone in front of it |

- **A north or south gate:** the arch is a real hole. You see the walker through it, the lintel and the portcullis' teeth over his head. An Ashgor or palisade gate: two posts, and the beam over him.
- **An east or west gate:** a gate tower stands over the passage (a real medieval form), wider than the wall, its banners on the face you see, door leaves swung open on the outside, the road running in at its foot. The walker goes under it and out the other side. To be shown as a picture before it is built (§9 question 4).
- **The same parts at half size on the world map** (`TownWall.art` already draws the plan's pictures), and in the assault (§6): the ram strikes the `leaf` part, and a broken gate is that part swapped.
- **A side wall** gets merlons on both edges and its face shaded, so it reads as a wall.
- **Any building may have an `over` part later:** an inn's arch, a market's awning, a covered bridge.

**Design: the ring's rules, so no plan is weird** (`MapPlan`):
- A wall that meets rock runs into it; no open strip is left between.
- An open way is never bare ground: it gets the least gate of its wall (posts and a bar), and two beside each other are one.
- A gate needs free ground three tiles in and out, or it is not built there; a lot is not placed in a gate's way.
- Towers keep a least distance apart; a gate's two towers count as one.
- Every walled holding has one real gatehouse on its greatest road.
- Ring tiles join by a side, never only by a corner.
- A gate onto water is a harbour gate: a quay and a pier outside it, or it is not built.
- **On the world map** the party is stopped by the wall's own half tiles, not the whole tile; routes keep to whole tiles.

## 4. Piece variants (walls, towers, gates) and damage

Types are rows of `DEFENCES` with a recipe each (built: fence, palisade, stone, great; log, square, roofed, round, spire, legs towers; gap, posts, gatehouse). A piece's type is its wall level's today; the design in `FORTIFICATIONS_DESIGN.md` §8 step 4 gives each piece its own (`t.def`).

| | Variants to add | Who gets it |
|---|---|---|
| Wall | Rampart (rammed earth and timber), rubble stone, dressed stone, Karn granite, League limewashed brick, Sylvan birch | Wall level, then culture; later an upgrade |
| Tower | Round and L-shaped (a corner), D-shaped (a stretch), octagonal (a great holding), overhanging timber lookout (palisades), tiered beacon (the great tower) | Its place on the ring, then culture |
| Gate | Bar gate (posts and a bar), gatehouse, twin-tower gate (a city's great road), bridge gate, harbour gate, postern (a small door, §5) | The road's rank and the site; barbican later |

- **Damage, three states a piece** (Codex's sheet): intact; damaged (caps and merlons gone, still shut); breached (open to the ground, its own debris). A building: whole, damaged (a new state: roof holes, a scorched wall), ruined. This replaces `Scars`' scattered rubble and is what the assault of §6 leaves.
- **The recipes move to the engine**, as the buildings' did: a core (`engine/defmodels.js`) and a style a culture (`PX.registerDefenceStyle`), each recipe giving parts (§3). `gfx/scenedraw.js` keeps only the drawing. One model a kind, kept, as today.

## 5. Entry: an army waits outside, you go in with five

**Today:** `Gates.admits` (`world/gates.js`) lets you in by standing; no rule counts your men. `roomFor` (`world/gatefile.js`) already makes an army too big for a holding's quarters pitch camp by the gate when you stay the night (`world/stay.js`). The streets show the hero alone. `Interior.pick` (`battle/interior.js`) already asks "up to N go in with you; the rest wait outside" for caves and hideouts.

**Design** (numbers in one table, `GATES.escort`):
- **More than 5 with you:** the guard stops you at the gate. Your army pitches camp outside it (the stay's camp, as built). You choose up to 5 to come in: your companions first, then soldiers, with the chooser caves use.
- **5 or fewer:** you ride in as now.
- **Your escort walks behind you in the streets**, and is who fights beside you in anything that happens inside (a brawl, an ambush in an alley, a duel's seconds): hooks for later, the fight itself not part of this.
- **The holding's page says so:** "Your army camps at the south gate (62). With you: Brann, Elske, 3 spearmen. Change".
- **Services are unchanged:** recruits and bought horses are sent out to the camp; trade, the smith and the garrison work as now.
- **Your own holding:** no guard stops you; your men quarter inside up to its room, as today.
- **A holding with no walls** has no gate: the same five walk its streets with you, and nobody is asked.
- **On the world map** an army does not ride inside a ring: the gate's page opens at the gate. With the gates shut to you, nothing changes.
- **A postern** (§4) is a way in for you and your escort only: by night, with a pass, or as a quest's way.

## 6. The assault on the real plan

**Today** (`battle/siegeworks.js`): one straight wall along a column, the attackers always from the west; the plan is turned a quarter turn at a time to face it. The field's ground is the plain arena, the other three sides are flat rectangles, and there are no trees, wells or roads. Every rule (the ram, ladders, sections, engines, the AI's "inside") and every painter is written in columns from that one wall.

**Design: the field is the plan itself, not turned.**
- **The same picture as the streets:** one painter for both (`sceneGround`, the pieces' models, the buildings, trees, rocks, water, roads), with more country on the besiegers' side read off the map. What you walked is what you storm.
- **The ring as it stands:** round turns, cut corners, every gate and open way real. Each piece is its own part of the works: a stretch has its strength and may be scaled or brought down, a gate has its own doors, a tower is solid.
- **From where you stand:** the besiegers form up outside the way in they camped at, on whatever side it is. The engine places men in any direction already for fights on the map (`battle/worldbattle.js`) and for ambushes; the two sides' zones stop being "left and right".
- **The land is in the fight:** water is water, a bridge gate is a narrow way, trees and rocks block, a harbour side has no approach.
- **The outcome is by piece:** which gate, which stretch, in which state (§4), kept on the holding and shown on the map, in the streets and in the next assault.

**Order of building, each step leaving the game working:**
1. **Refactor first.** The wall's geometry behind one class (a face: where it starts, which way it runs, which way is out). Today's one wall is one face. Nothing changes: `siegewalls`, `labsiege`, `settlementsiege`, `interiorai` and the battle fingerprints hold.
2. **The ring as faces:** every piece of the plan in the field's grid, walls a walk with sheer faces whichever way they look (the map fights' grid does this already), ladders on any stretch, stairs inside.
3. **Not turned:** zones and facing by the side stormed; the AI's "inside" asked of the plan.
4. **One painter** with the streets; damage states drawn.
5. **Measure** a city's field with 400 men on a phone-speed CPU before it is switched on.

The battle lab's siege keeps its open yard and one straight wall (one face). The tests' harness keeps the plan's siege off, so no battle fingerprint moves; `settlementsiege` and `interiorai` are rewritten for the ring.

## 7. The engines

- **Building models** (`engine/buildmodels.js`): a `wear` state between whole and ruined; parts by ground line (§3); each culture's centres registered.
- **Defence models:** out of the game's drawing file into the engine, a style a culture (§4).
- **The generator:** a site for each holding from its land (§2); lots placed by a layout; open spaces as lots. No moat yet: a ditch or moat is a row of map tiles, after §6.
- **One re-record** of the world's fingerprints for all of it together.

## 8. Order proposed

| # | What | Fingerprints |
|---|---|---|
| 1 | The ring's rules and the blocking faults of §3; gates in parts; the side gate tower; the side wall's look | None (the harness keeps the map's walls off); `townwalls`, `maplayout` counts move |
| 2 | Entry with an escort of five (§5) | None |
| 3 | The assault on the real plan (§6) | None; siege suites rewritten |
| 4 | Piece variants and damage states (§4), with `FORTIFICATIONS_DESIGN.md` step 4 | A new saved field, default empty |
| 5 | Layout variants and sites in the generator; cultures' centres (§2) | `worldprint` re-recorded once, with the owner's yes |

A picture goes to the owner before each of 1, 3 and 5 is built.

## 9. Questions for the owner

1. **The assault:** the real ring, not turned (§6: the large piece of work, and the one that ends "bland and squared"), or first only repaint today's straight-wall field with the streets' art? Proposed: the real ring.
2. **The five:** your named companions and soldiers together, five in all? And is every band over five stopped, or only one too big for the holding's quarters? Proposed: five in all, every band over five, your own holdings free.
3. **Layout variants** change where buildings stand in every holding, so the world's fingerprints are re-recorded once. Yes?
4. **Side gates** as a gate tower you walk under (§3): a picture first, then your yes.
