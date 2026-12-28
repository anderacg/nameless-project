# Holdings: variants, gates, entry and the siege on the map

Status: **steps 1 to 4 built, step 5 built in part** (2026-12-06: the ring's faults, gates in parts, §3 "As built"; the five who come in with you, §5 "As built"; the assault as a fight on the map, §6 "As built"; towers by their place and a piece's three states, §4 "As built"; a holding's heart and three forms, §2 "As built": its sites, its other variants and each culture's own hall are left; the battlement and the men on it, §6 "The battlement"; a wall a whole tile of the map deep and its cut corners aslant, §6 "A wide deck and slanted corners"; every ring whole, nothing grown against a wall, and the battlement's posts, §6 "Whole rings, clear walls and posts"; buildings and walls drawn at the map's grain and gates seen through, §6 "Art at the map's grain"). The owner: "Now to improve the layout and variants. Can you check the design from codex and plan, design on your end about what you will do? Also you can suggest what to do with world building engines etc. i want the siege battle have the same world map detail not a bland look and squared. But the design is just a design, dont follow every steps if there's any looks weird or not realistic". Then: "the gate sprite into several layers so the gate beam etc can be above player", "check the blocking whether walls are block correctly", "when player have big army, they wont let you go in, you need to select only up to 5 companions". The owner answered §9's four questions the same day (all yes) and asked why the siege was to have a map of its own at all: §6 is rewritten for it, the assault a fight on the world map.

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
- **Cost:** lots are in the world's fingerprints. One re-record of `worldprint` W1 and W3 to W8 and B2, for all of §2 at once.

### As built (step 5, 2026-12-06)

Built smaller than the table: a heart and three forms, by kind, culture and roads. The table's other rows read the land (`t.site`), which is not built.

- **A heart** (`world/lots.js` `LOT_HEART`, `heartBox`): open ground kept before the centre's gate, where the roads meet. Nothing is built on it and no field tilled.

  | Kind | Heart | Tiles | On it |
  |---|---|---|---|
  | Hamlet | yard (packed earth) | 3 x 2 | a well |
  | Village | green (grass) | 3 x 3 | a well |
  | Town | market | 5 x 3 | two stalls, a well |
  | City | market | 5 x 4 | three stalls, a well |
  | Fort | yard | 3 x 2 | nothing |
  | Castle | yard | 5 x 2 | nothing |

  - It is not a lot and nothing of it is saved: it is reckoned from the holding's kind and its gate's tile.
  - Its well is the holding's one (the owner, 2026-12-13: "Can you fix the well to not spawn too much?"; a fort's or a castle's is
    its plan's nook): the streets' nooks and the buildings' clusters and centres stand no well of their own.
  - Its small things are nooks, of the streets' own share (`LOT_STREET.nook`). They are stood after the tracks are laid, off the roads as painted, off the gate's own column, on ground the people walk to. On the game's world 58 stand; where the roads leave no room there is none.
  - On the map a yard and a market are worn earth, a green stays grass (`gfx/worldart.js` `GENART.heart`). In the streets (the visit and the siege) a market is cobbled (`scene/maplayout.js`).
- **Three forms** (`LOT_FORMS`, `LOT_FORM`, `lotForm`), how the houses stand:
  - **market:** round the heart, the nearest first.
  - **street:** only beside a road. Taken by 6 in 10 of the holdings one road runs through (two ways in).
  - **ring:** round the heart at a distance, not drawn to the road. Every Ashgor holding.
  - A form with no room left for all its people falls back to the old rule (round the centre).
  - On the game's world: 24 market, 14 street, 11 ring. All of a street's 40 houses stand beside its road; a third of a ring's do, four in five of a market's.
- **The inner works** (workshop, smithy, brewery, granary, market) stand round the heart, else round the centre as before.
- **Three rules the new layouts needed:**
  - No building's front is all water (`lotWet`). Wardenhall's smithy stood on a river's spit, its smith in the stream. A port is left out.
  - A wall's side may move three tiles out off a road that runs along it (`TOWN_WALL.shift`, was two). Karn Hold's north wall lay on a track for ten tiles, a row of gates.
  - A wall's side moves only if its true line stands on no more buildings (`MapPlan#over`). A round wall leaves its box's line: moved three out, Redspire's stood on its mine and quarry.
- **The roads' paint is read again once the tracks are laid** (`ROAD_PAINT`): the pens grown after, and every later lot, keep off a track as painted, as a loaded game's already did.
- **Tests:** `tests/streets.js` (16 checks: the heart, its nooks, the forms, no door on water).
- **Fingerprints:** `worldprint` W1 and W3 to W8 and B2 re-recorded (the owner's "Ok"; the reasons over `EXPECT` in `tests/worldprint.js`); W2 and the sums held; `rts` 1, 2 and 44 held. The battle suites' values moved too, for one reason: their fights begin on this world. Checked: with the layout rules off every value, the world's and the battles', is as before. They are noted in each suite and not re-recorded: that needs the owner's leave.

**Not built:**
- A holding's site (`t.site`: riverside, harbour, spur, crossing) and the variants that read it (quay, harbour and river cities, spur fort, ridge castle).
- A crossroads village, a castle's inner ward, a city's districts.
- The traces `long`, `wards` and `spur`.
- Each culture's own hall as its centre on the map (`centres:{}` is still empty in `engine/build-*.js`).
- A harbour gate; one real gatehouse for every walled holding.

### The slot grid (2026-12-07)

The owner: "fix the building slot to attach to the grid and all components or objects should be in grid and make sure it looks compact  in grid". Status: built.
- Every house and work within a holding stands in a slot: cells 2 tiles wide from the centre, rows 3 apart, a lane between rows (`world/lots.js` `LOT_GRID`).
- Slots fill from the heart out and side by side; small things stand beside a building on its front row; works outside stand on the cells where their land gives one.
- Each road comes in as a street along the grid (`world/streets.js`).
- By hand a building snaps into the nearest slot, and the free slots are shown.
- The forms of §2 still choose the heart and how far a holding stretches along its road (`far`), but they tell less apart than before: the grid decides most of where a building stands. The castle plans (doc/CASTLE_LAYOUT_DESIGN.md step 3) put their slots on this grid.
- Details and numbers: `prototype/README.md` "Slots on a grid".

## 3. Gates drawn in layers, and what blocks

**Measured, 2026-12-06** (the 19 walled holdings of seed 1, 76 ways in: 25 gates north or south, 29 east or west, 22 open ways; probe `tests/zzgate.js`, not committed):

- **A gate is one picture today**, sorted with the people by one ground line (`DefenceArt`). Its arch is dark paint, not a hole. A walker in the passage is hidden whole, then drawn over the whole gatehouse the moment his feet pass the line: he never stands under the lintel.
- **An east or west gate has no picture.** It is a gap two tiles high in a wall whose own height is drawn over the gap, so it reads as solid wall and the walker crosses the wall's picture (Karn Hold's east gate). A wall seen from its side is a plain grey strip.
- **The ring blocks tile for tile:** no wall tile can be walked, in any of the 19.
- **Two rings had a hole that is not a way in:** Karn Hold (the wall stopped at rock, and ground between the rocks was open) and Silverbough (ten tiles of no wall between two lone towers). Both came from one rule, short runs of wall not built. **Fixed 2026-12-06:** every run is built.
- **Six ways in are blocked or too narrow** for a walker (16 px wanted): Gullhaven's north gate (it opens straight onto its port building's door: passable, cramped; step 5's "a lot is not placed in a gate's way"), Dustfang's north way (0), Silverbough's north way (8), and one each at Brinewatch, Skullrock and Tidewatch (12).
- **Ashford's ring had tiles that touch only by their corners,** where a road tile clipped the line's corner. **Fixed 2026-12-06:** a road tile that leads nowhere through the line is no gap (`MapPlan#through`). `maplayout` now floods every ring from the country with its ways in barred, steps aslant too: nothing inside is reached, in all 19.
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
- **An east or west gate:** Codex's board (`doc/concepts/structure-atlas/side-gates.png` on `origin/codex`, 4ca3b6e; the owner: "also pushed the side gate design as well"): a gate tower north and south of the road, a narrow walkway over it between them (the `over` part), door leaves open on the outer side, banners on the outer faces, stairs up inside. The walker stays in sight and passes under the walkway. This design's first answer, one tower over the passage, hid him and is dropped. Our walls are drawn taller than the board's, so the south tower's top hides part of a passage two tiles wide: shown to the owner as built.
- **The same parts at half size on the world map** (`TownWall.art` already draws the plan's pictures), and in the assault (§6): the ram strikes the `leaf` part, and a broken gate is that part swapped.
- **A side wall** gets merlons on both edges and its face shaded, so it reads as a wall.
**As built (2026-12-06, `DefenceArt` in `gfx/scenedraw.js`; numbers in `data/defences.js` and `SETTLE_ART.fade`):**

| Gate | Parts | What you see |
|---|---|---|
| Gatehouse, north or south | `floor`, `veil`, `over` | The arch is a hole through the gatehouse's picture. The passage's dark lies on the ground under you; a second veil of it is over you while you are deep in. The portcullis' teeth hang in the arch over your head; shut, its bars are down and you see through them |
| Timber gate, north or south | one picture | Two posts and a beam. It is thin, so its one ground line already puts the beam over whoever is under it |
| Side gate, east or west | `floor`, two `leaf`, `over`, `flag` | A door open outward at each jamb (shut: one across the way). A narrow walk across from the tower to the wall's end, over you. The holder's banner out from the tower's outer side |

- **One tower, not Codex's two.** Our walls stand 22 to 26 px and the way is 32 px high, so a tower south of the way would hide all of it. The tower north of the way stands; south of it the wall ends plain.
- **The wall's end south of a side gate is drawn thin while you stand in the way** (`fade`, 35%), or you would cross unseen. Only you thin it; other walkers pass behind it.
- **A side wall has a low kerb on its inner edge** (`kerb`, stone walls), not merlons on both edges: the merlons still tell you which side is the country.
- **No `back` part was needed:** nothing of a gate stands behind the walker that is not already a tower or a wall tile.
- **On the world map** the same pieces are drawn at half size. Nothing thins there.
- **Tests:** `scenes` (a gatehouse in parts, its arch a hole; a side gate's doors, walk and thinned wall end). Pictures of walled plans changed, as meant: of 49 holdings' synthetic plans, no unwalled one moved, and in walled ones only the pieces' hash.

**Left from this section:**
- An open way's bar gate, and two open ways side by side made one: with step 4.
- One real gatehouse for every walled holding (Silverbough has none), free ground before a gate, a harbour gate: with step 5, in the generator.
- **The world map stops a party by whole tiles**, so up to half a tile short of the stone on one side. Routes, marches and captivity all read the same shut tiles; left as it is.
- **A suggestion, not built:** draw your own figure faintly over anything you stand behind (a wall north of you, a tall house). One line in the scene's drawing; it would also let a side gate keep both towers.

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

### As built (step 4, 2026-12-06)

- **The recipes are the engine's** (`engine/defmodels.js`): `PX.DEFENCE.towers` and `.gates` by their look, and a culture's own rows by `PX.registerDefenceStyle`. One file for all five cultures, loaded after their style files, so no other page of the engine needs it. The types' table stays the game's (`data/defences.js` `DEFENCES`). Pixel-identical: the pictures of all 19 rings of seed 1 hash the same before and after.
- **A tower's type by its place on the ring** (`data/defences.js` `DEFENCES.base.at`; `Defences.cut` gives each tower its `place`):

| Place | Palisade | Stone and great walls | How the cultures build it |
|---|---|---|---|
| `corner`: the wall turns there | Hoarded tower (timber, a jettied gallery under its roof) | Corner tower (round, 5 px out, 3 px taller) | League: roofed, teal. Karn: a wider drum. Elves: a taller spire. Horde: a legged deck |
| `mid`: along a stretch | Stake tower (small) | Wall tower (square, 2 px out, 3 px lower) | League: a small teal roof. Karn: a small drum. Elves: a small spire. Horde: a log tower |
| `road`: beside the gate of a great road | Log tower | Gate tower (5 px out, 5 px taller, the banner) | League: roofed. Karn: a drum. Elves: a spire. Horde: a log tower |
| `gate`, `end`: a lesser gate's, a wall's end at an open way | Log tower | Square tower | as before |
| the one great tower | Lookout | Great tower, now in two tiers | as before (the tiers are the Vale's) |

- **A great road's gate** (`base.road`): the map's plan carries a crossing's rank onto its gate and the towers beside it (`MapPlan#gateways`, `road`); on stone it is the Great gate (taller, a wider arch; the Horde's a taller horned gate).
- **A piece's own type** (`t.def = {name: type}`; `Defences#type` reads it first; saved with the holding as `df`, no old save needs it; the drawing's key has it). Nothing gives one yet: it is where an upgrade a piece at a time will write.
- **The three states of a stretch of wall** (whole, battered, breached):
  - **Battered** (`RING_FIGHT.dent` .5: a stone leaves it standing at half its strength or less): its merlons gone and half its parapet with them, a crack from its walk down its face. It still shuts the way. Noted on the holding by the map's tiles (`scar.hurt`, on whatever side; saved; mended with the rest of the scar), told on its page ("its wall is battered"), and a battered stretch starts the next assault at half its strength.
  - **Breached:** a heap of the wall's own stones or stakes on its tiles (`PX.DEFENCE.debris`, a model in the wall's material, the tallest lump a third of the wall's height), drawn under whoever stands there. The grey rubble painted on the ground before, twice (the map's and the streets'), is gone: the heap is the drawing's own piece. In the 3D view it is a mound between the wall's torn ends (`gfx/walldamage3d.js`; WORLD_3D_DESIGN.md "Siege damage and repair").
  - Both are on the map's picture at once, in the fight and after it, and in the holding's streets, since all three read the one drawing.
  - **Not built:** a tower's and a gate's battered state (a tower does not fall; a gate is whole or broken), and a building's damaged state between whole and ruined.
- **Not built of the table above:** wall materials by culture beyond what stood (rampart, rubble, brick, birch), D-shaped and octagonal towers, the bar gate drawn at open ways, bridge, harbour and postern gates. The types' table and a recipe each are all they need.

## 5. Entry: an army waits outside, you go in with five

**Today:** `Gates.admits` (`world/gates.js`) lets you in by standing; no rule counts your men. `roomFor` (`world/gatefile.js`) already makes an army too big for a holding's quarters pitch camp by the gate when you stay the night (`world/stay.js`). The streets show the hero alone. `Interior.pick` (`battle/interior.js`) already asks "up to N go in with you; the rest wait outside" for caves and hideouts.

**Design** (numbers in one table, `GATES.escort`):
- **More than 5 with you:** the guard stops you at the gate. Your army pitches camp outside it (the stay's camp, as built). You choose up to 5 to come in, companions or soldiers, five in all (the owner: "Yes or with your unit up to five (mount not allowed)"), with the chooser caves use.
- **On foot:** nobody rides inside. A mounted soldier cannot be chosen; you and your companions leave your horses at the gate.
- **5 or fewer:** you ride in as now.
- **Your escort walks behind you in the streets**, and is who fights beside you in anything that happens inside (a brawl, an ambush in an alley, a duel's seconds): hooks for later, the fight itself not part of this.
- **The holding's page says so:** "Your army camps at the south gate (62). With you: Brann, Elske, 3 spearmen. Change".
- **Services are unchanged:** recruits and bought horses are sent out to the camp; trade, the smith and the garrison work as now.
- **Your own holding:** no guard stops you; your men quarter inside up to its room, as today.
- **A holding with no walls** has no gate: the same five walk its streets with you, and nobody is asked.
- **On the world map** an army does not ride inside a ring: it camps at the gate and you walk in with your five (built 2026-12-25, below). With the gates shut to you, nothing changes.
- **A postern** (§4) is a way in for you and your escort only: by night, with a pass, or as a quest's way.

### As built (step 2, 2026-12-06)

`world/retinue.js` `Retinue`; numbers in `RETINUE` (`data/world.js`: `max` 5, `gap` 12 px between two in the file, `step` 3 px between two marks of your trail), not in `GATES.escort`: the rule has a file of its own. Test: `tests/retinue.js`.

| What | How |
|---|---|
| Who may come | Your companions and your soldiers on foot, five in all. A mounted unit's row says "riders wait outside" and has no +. |
| The page | The cave chooser's rows (`Interior.row`, `Interior.adjust`, `Interior.pick` with a limit and a test, `battle/interior.js`). At the gate: Leave on the left, Enter on the right. |
| When it is asked | Once: at the first gate where more than five could come. Your choice is kept in `P.retinue` from gate to gate, cut to who is still with you. |
| Changing it | "Who comes in" on the holding's page. |
| What the page says | "Your band waits at the south gate (21). With you: Brann the Wolf, Sister Elske, Footman ×3.", and a line in the log as you enter. |
| On the map | See "The camp at the gate" below (2026-12-25). A band of five or fewer rides in as before. |
| Exempt | Your own holdings; a holding at war with you or shut to you (its own pages); `GATES.on` off (the harness). |

### The camp at the gate (built 2026-12-25)

The owner, asked "The fuller version is you and five chosen men walking in while the rest camp at the gate ... Do you want that built?": "Yes". Numbers: `RETINUE.camp` (`data/world.js`). Tests: `tests/retinue.js`, `tests/giverplace.js`, `tests/gates.js`.

| What | How |
|---|---|
| Stepping into a ring with men who must wait | `Retinue.halt` (first in `arriveStep`). You are not put back and no window opens. Your band makes camp outside the gate you came by (`Retinue.pitch`), and you walk on in with those who come. |
| The choice | None made yet: you are put back a step outside the gate and asked once (`Retinue.show`). Its Enter sends you on to what you were walking to (a place tapped, a giver, the holding). Made already: no page, one line in the log. |
| Where the camp stands | The nearest ground for its tents to a point `camp.off` px straight out from that gate, outside the ring (`CampSite.spotNear`, as the stay's camp). |
| What is kept | `P.gateCamp` = `{town, x, y}`, saved with you. No migration: absent means no camp. |
| Who marches | While it stands your march is you and those who come (`marchLayout`, `Retinue.few`), all on foot (`gfx/marchdraw.js`). |
| The camp drawn | Your camp's own tents, fire and banner (`CampSite.draw`), in both views. The men who wait are an army of their own, never on the map and never saved (`GateBand`), so the people about the fire and the mounts on their line are theirs (`CampSite.folkOf`, `Picket`). |
| Going to it | The men who leave your march walk to the camp round the walls and fade at their tents; riders ride there (`GateFile.toCamp`). |
| Leaving the ring | The camp is struck (`Retinue.strike`): its tents come down, and each man is seen coming from his tent to his place in your march (`GateFile.fromCamp`). |
| Leaving by another gate | The camp more than `camp.walk` px from you, or no way round to you: the men fade at the camp as they come up in their places behind you. Nobody walks through a wall. |
| A fight on the map while you are inside | The camp is struck where the fight begins (`Retinue.toArms`, from `CampWake.begin`): the men who waited are in your march again by their tents, and the fight takes each from there. Its tents stand while the fight lasts. Afterwards your whole band is with you inside until you walk out. |
| Staying the night | The stay's camp is the gate's camp: one camp (`startStay`, `stayOut`, `stayCampEnts`). Those with you go to their beds. |
| Set down inside a ring | Out of your lodgings, freed, an heir's start (`Retinue.setDown`): your band is camped at the nearest gate at once, nobody seen walking. |
| Changed in the holding's window | "Who comes in" changes your march and the camp at once. Men recruited inside go out to the camp. With none left to wait, the camp is gone. |
| Seen from inside | The camp, its people and its mounts are drawn whether you see that ground or not, as your own camp is (`yours` on the camp; `Retinue.mounts`). |
| On the sill | You are in a ring until you are `camp.edge` px past its gate (`Retinue.by`), so a step back and forth on a gate's sill neither strikes nor pitches the camp. |

**Choices made while building:**
- **The camp's men are stand-ins.** The band that waits wears plain armour of its kind, not your band's finest kit. Your companions who wait and your own horse are not shown at the camp.
- **Your speed inside is your whole band's**, as before (`world.js` is not changed).
- **A change of who comes, made in the window while inside, is not walked:** the men change places unseen.
- **After a fight inside the ring your whole band stays with you** until you walk out and in again.

**Choices made while building:**
- **Asked once, not at every gate.** A page at every gate would be a tap for nothing; the line on the holding's page tells you who is with you.
- **A holding with no walls asks too**, the first time: its folk will not have an army in their streets. The design said nobody is asked there; without the page, who comes would be chosen for you.
- **Fewer than five on foot:** no page. All who can come do, and the riders wait.

**Left from this section:**
- **A holding with no walls** has no ring: your whole band walks its streets on the map, and the window alone says who waits.
- **The five fight beside you inside** (a brawl, an alley, a duel's seconds): nothing inside fights yet.
- **Recruits and bought horses** join the band at once, as before; the page does not say they are sent out.
- **The postern** comes with §4.

## 6. The assault: a fight on the map

**Before** (`battle/siegeworks.js`, gone 2026-12-10): a field of its own, one straight wall along a column, the attackers always from the west, the plan turned a quarter turn at a time to face it. Its ground is the plain arena, the other three sides are flat rectangles, and there are no trees, wells or roads. Every rule (the ram, ladders, sections, engines, the AI's "inside") and every painter is written in columns from that one wall.

**The owner, 2026-12-06:** "why separate world map and siege map? Why not create a separated siegemap like the world battle concept?" This design's first answer was the holding's own plan as the field. The owner's is better and replaces it: **an assault is a fight on the map** (`battle/worldbattle.js`), at the holding.

- **Why it was apart:** when every other fight moved onto the map (`SEAMLESS`), sieges were left out (`!SiegeWorks.on(e)`) because the wall's rules were written for the straight wall's field. Nothing else kept them apart.
- **What a fight on the map gives for nothing:** its grid is the map's own window (`worldGrid`: tiles, water by its depth, roads, height edges as sheer faces whichever way they look, buildings' footprints), with no picture of its own; armies form up where they stand, on any side; the world runs on, so a relief army or a sally rides in while it is fought.
- **It exists in small:** an outpost's tower is fought on the map as a raised top, sheer all round but its ladder, its men posted on it and drawn lifted (`OutpostTower.lay`, `world/outposts.js`). A walled holding is that with a ring and gates.

**Design:**
- **The ring in the fight's grid** (`MapPlan`'s pieces, a half tile of the map 3 cells): a stretch is a walk raised by its wall's height, sheer on both faces but at ladders outside and stairs inside; a tower is solid; a gate is shut until its doors are broken, every gate of the ring its own.
- **The rules by piece:** each stretch has its strength and may be scaled or brought down; each gate has its doors and may be rammed; engines stand off from whichever stretch they batter. The straight wall's rules are kept and asked of a face (where it starts, which way it runs, which way is out) instead of a column.
- **The land is in the fight** as the map has it: a river is a river, a bridge gate a narrow way, woods and rock as in any fight on the map.
- **The outcome is by piece:** which gate, which stretch, in which state (§4), kept on the holding; the map shows it at once, because the fight was on the map.
- **The streets you walk in peace keep their own finer map** (`MapLayout`): the map's buildings are too small to walk up to a door and talk at. It shows the same damage.

**What to expect, to be said plainly:**
- **Men are map-sized.** A fighter on the map is drawn half a tile tall and a wall is half a tile thick, so a walk is one man wide and a one-tile gate two men wide. The ladder, ram and engine numbers are set again for that.
- **A city's fight is large:** its ring and the approach are some 50 tiles across, 300 cells a side, against 100 by 80 for today's city field. Measured on a phone-speed CPU with 400 men before it is switched on; if too slow, the grid is coarser away from the walls or the scale of a siege's field is less.
- **The assault read off the plan** (`SiegePlan` on `MapLayout`, built 2026-12-05) is then used by no walled holding and is removed with its tests; `Scars` by the map's tiles, the pieces and the streets' map stay.

**Order of building, each step leaving the game working:**
1. **Refactor first.** The wall's geometry behind one class (a face). Today's one wall is one face. Nothing changes: `siegewalls`, `labsiege`, `settlementsiege`, `interiorai` and the battle fingerprints hold.
2. **The ring laid in a fight on the map** (as `OutpostTower.lay` lays a tower): walks, sheer faces, gates shut, ladders and stairs; men posted on the walk and drawn lifted.
3. **The rules on it:** the ram at any gate, ladders on any stretch, sections brought down, engines, the standard in the hall's court; the captains' AI asking the plan what is inside.
4. **A siege's assault begins as a fight on the map** (`SEAMLESS` takes it); damage states drawn on the map's pieces.
5. **Measure** a city with 400 men before it is switched on.

The tests' harness keeps the map's walls off, so no battle fingerprint moves. (The battle lab's siege kept its open yard and one straight wall until 2026-12-10: see "One siege battle" below.)

### As built (step 3, 2026-12-06)

`battle/ringworks.js`: `RingWorks` (the ring's rules in the fight) and `RingFightArt` (what is drawn on the field); numbers in `RING_FIGHT`. The wall's rules are `WallRules` (`battle/siegeworks.js`), which the ring extends (the straight wall did too, till 2026-12-10). Test: `tests/ringfight.js`.

| What | How |
|---|---|
| When | `RingWorks.of(enc)`: a siege or a raid at a holding whose ring stands on the map. It is then a fight on the map (`worldBattleEligible`). |
| The field | The map's own window round the ring and your army (`RingWorks.fit`: 36 px of country round the ring, 30 px round your army). Your army forms up where it camps, on any side. |
| The ring on the grid | `lay`: a half tile of the map is 3 cells. A stretch and a tower are a walk raised by the wall's level; a gate and an open way are shut till broken; the ring's line where no wall stands (water, rock, a building) is shut. `faces`: sheer on every face but at the stairs inside (one every 5 half tiles) and your 3 ladders outside. |
| The rules | `WallRules`, asked of a face: the ram at the shut gate nearest your army, ladders thrown down and raised again, pitch, your trebuchets' stones, a stretch brought down (2 tiles of the map together), the banner in the hall's court. Lengths are times 3, the map's figure scale. |
| The captains | `Commander#siege` asks the works: `within`, `gapsOut`, `ramPoint`, `ladFoot`. |
| The picture | The map's own. While the fight lasts `TownWall.art` draws the ring by `RingWorks#pic`: a fallen stretch is rubble at once, a broken gate stands open. Each standing piece is a picture of the map's depth, so a man behind a wall is covered by it. Men on the walk are drawn up on it. Over the map: barricades, mantlets, ladders, the ram's shed, trebuchets, stones, the banner. |
| What it leaves | `Scars.note`, as before: one side, one gate, up to 3 holes. |
| The outcome | As any siege: Victory, "Decide its fate", the holding changes hands (checked at Karn Hold). |

**Measured** at Karn Hold, the largest ring (a field 381 cells a side), with a full army (10 units, 131 men) and its garrison: the ground built once in 230 ms; a stretch brought down 25 ms and its picture 35 to 55 ms; a battle step 13 ms on the build machine. It was 80 ms: nine in ten of the men's own route searches gave up at the field's limit, hunting defenders on the wall. On a field larger than a standard one a man's own search now goes no farther than on a standard one, and all the men share an allowance of cells a second (`ROUTE_UNIT.cells`, `TerrainRoutes#steerTo`). This holds for every large field, not only a ring's. Not measured: 400 men (an army is 10 units at most; a relief army joining would add to it).

**Choices made in building:**
- **A breach or a broken gate not yet mended is open when the next assault begins.** The map shows it open; before, it only weakened the wall.
- **Towers do not fall.** The ring's picture has no fallen tower yet (step 4).
- **An assault fought by the dice leaves the same marks** (`Scars.storm`, 2026-12-27; tests/wallscars.js): a lord's siege, your auto-resolved assault, and a defence left to the garrison.
  - **Fallen:** the gate nearest the stormers broken, one stretch by it down (`SETTLEMENT.scar.least`; one a trebuchet if there are more), as many battered. The wall still loses a level, but never its last (2026-12-28: a small timber fort lost its palisade for good once taken): a palisade stays, broken, till it is mended.
  - **Held:** one stretch battered for each trebuchet, nothing without one. A lord storms after 3 to 5 days as a rule and a trebuchet takes 6, so most failed sieges leave no mark.
  - The stretches are the fight's own (`RingWorks.curtain`), so the gap is where the next fight opens it. Chosen by a hash, no dice drawn. The siege page tells of it.
- **The fight's picture shows every fall; the scar kept after it has the old cap** (one side, one gate, 3 holes).
- **The straight wall and `SiegePlan` stayed** as the fallback (`RING_FIGHT.on` false, the tests' harness, the battle lab), where this section said they would be removed. Removed 2026-12-10 (below).
- **Ground on the ring's line where no wall stands is shut in the fight**, so the ways in are the gates, the ladders and what falls.

### One siege battle (2026-12-10)

The owner: "make sure that the seige is only have one battle version so we dont have to make changes to all". Status: **built**.

- **One siege battle:** the ring fight on the map. `SiegeWorks`, `SiegeArt`, `SiegeField`, `SiegeSetup`, `SiegePlan` and `HoldingPlan#rot` are gone, with `WALL_GARRISON.field`, `SETTLEMENT.siege`/`approach`/`slack`/`court` and the straight wall's tunables. `WallRules` stays in `battle/siegeworks.js`; the trebuchet's picture moved to `RingFightArt.trebuchet`.
- **No ring, no wall:** a siege at a holding with no ring on the map (`RING_FIGHT.on` false, `TOWN_WALL.on` false: the tests' harness) is fought on the open field, as before 2026-11-06. The harness had the straight wall off already, so no fingerprint moves.
- **The battle lab's siege** (`battle/lab.js` `LabSiegeSetup`, on `WorldBattleSetup`): a real holding of the world, the first by name of the kind chosen with the walls chosen, else the first of that kind with its walls set for the test; you stand 56 px of the map out from its south gate (else its first). The ram and the trebuchets are the config's (`area.arms`, read by `RingWorks`). The fight is sealed (`area.sealed`): no world time, no one riding in, no one stepping aside. Its field is known, as to a camp before the walls (a copy of what you have seen). Exit puts back the holding's walls and scars, your march army, what you have seen and the view. The lab's rows, groups, morale, telemetry, seed and pause are shared with the open-field lab (`labSetup`). Deploy has no meaning there.
- **Tests:** `tests/siegewalls.js` and `tests/settlementsiege.js` removed; their rules that still hold checked on the ring in `tests/ringfight.js`; `tests/labsiege.js` rewritten; the straight wall's part of `tests/walldefence.js` and the old assault in `tests/maplayout.js` removed.

**Found on the way and mended:** a ring's pieces on raised ground were lifted twice on the map (`TownWall.art` and `liftDraw` both), so a wall stood twice as high as its land: 44 px too high at Karn Hold's north, with gaps at its corner tower. They are lifted once now.

### The battlement (2026-12-06)

The owner: "make sure that the walls is allowed the units to be stacked or place on top like archer shooting from above. Or is it a battlement and there should be a battlement instead of just a wall?"

**What was there:** a wall was a walk with a parapet and merlons already, and the holding's shooters stood on it in an assault. But the parapet was 5 px of a 22 to 26 px wall, and a man on the walk was drawn whole in front of his wall's picture, his feet level with the merlons' tops: he read as standing on the wall, not behind a battlement.

| What | How |
|---|---|
| The battlement | `data/defences.js` `para`: the parapet's height over the walk (4 px; it was 2), merlons 4 more (`crown`; 3). On the map, half that. Every type and culture that has a walk: stone, great, a palisade's stakes. |
| Behind it | A wall tile's south parapet is a piece of its own (`DefenceArt`, `part:'crest'`: its wall's own pixels, the face's top with them), standing `SETTLE_ART.crest` (6 px) before its wall. In the streets it is drawn after the watch on the walk. On the map it is a picture of the depth's only (`TownWall.art` `crest`): the men on the walk are covered by it, yours showing through as behind any building. |
| Where they stand | `RING_FIGHT.edge`: a shooter's post is 1.5 px of the map inside the walk's outer face (it was the walk's middle). The streets' watch: `SETTLE_ART.back`, 3 px. |
| Shooting from above | The rules that were there, now tested: a walk is `SIEGE_WALL.lv` levels up (a stone wall 2), each level `HILL.range` (7.5%) more range; a shot loosed from the ground at a man on the walk does `SIEGE_WALL.cover` (half) of its harm. Yours on the walk have the same. |
| A tower's top | `RingWorks#towerAt`: an open top is stood on at its own height (its type's `up` with it: 34 to 51 px at Highmoor; all were 37) and before its picture (a tower stands out of its wall, so a man on it was behind it). A roofed tower is passed through at the walk's height, unseen. |
| The ring under a selected man | At his feet on the walk (`drawSelection`); it lay at the wall's foot. |

**Not built:**
- **No one stands over a gate.** A gate's tiles are one level, shut or open: the walk is cut at each gate, and a man cannot be on the gatehouse while another passes under it. Two levels on one tile is a change to the fight's grid itself.
- **Your men cannot be ordered onto a wall before the fight.** They go up by the ladders; once the fight is on they take its posts by an order (below, "Whole rings, clear walls and posts"). A defence of your own holding from its walls is not a fight yet: besieged in one, you sally out against the besieger in the open (`world/stay.js`).
- **An east or west wall's parapet** is beside the man, not before him: he is drawn over it.

**Left:**
- A man charging on his own makes for the wall's foot under the defender he wants unless a way in is near; a unit under orders goes by the ways in.
- Stones in flight are drawn under the men; the defenders' mangonel and a battered stretch's cracks are not drawn; the passage's dark does not darken men in it.
- An assault begun with your band inside the ring is not handled (it cannot happen in play).

### A wide deck and slanted corners (2026-12-06)

The owner, with two pictures (a board of a wall's walk, a walled town on the map): "Recheck the design and can you makenit look similar to them the wall with battlement should be bigger the wall should also have diagonal variant".

**What the pictures show, against what was built:** a deck two or three men deep between an outer parapet and a lower inner rail; lit arrow slits in a tall face; towers wider than the wall; on the map, a town's wall running aslant at its corners. Ours was half a tile of the map deep (one man), with a parapet on the outside only, and a cut corner was a stair of square steps.

| What | How |
|---|---|
| A deck two half tiles deep | `MapPlan#widen` (`TOWN_WALL.deck`): the line stays where it was, on the inner half of its tile of the map; the wall is now that whole tile. `fore`: the outer half tiles; `host`: each one's half tile of the line. Only on tiles the line shuts already: the router, the roads and the gates are as before (tested with `deck` off against on). In the streets a `fore` tile is solid. |
| Slanted corners | `TOWN_WALL.diag`: each cut corner (`TRACES.cut`: the cities) is one band from `c-2` to `c` half tiles in from the corner (`MapPlan#diags`, `zone`), as deep north to south as a straight stretch, so it meets one square on. It lies over the line's own half tiles: nothing else moves. |
| Its picture | One model for the corner whole (`DefenceArt.aslant`; the engine's new part, `prism`: a box on any convex plan), cut into strips `SETTLE_ART.strip` (4 px) wide, each with its own ground line (`DefenceArt.strips`), so a man before or behind it is drawn right all along it. A south corner's parapet and a north corner's rail are strips of their own, before whoever is on the walk. |
| Outer parapet, inner rail | `DEFENCES` `rail` (stone and great: merlons `[3,2,5]` on the `kerb`): the deck's inner edge has a lower crenellated rail, its outer edge the battlement. A palisade has none. |
| Arrow slits | `DEFENCES` `slit` (4 px, lit): one on each south face of a stone wall. |
| Towers | A tower stands on its whole tile of the map (`MapPlan#block`), twice as wide as it was; a north or south gatehouse is as deep as the wall, an east or west one across both its columns. |
| The fight | `RingWorks`: the deck is walked two deep (`fore` tiles are walk), a tower's four half tiles its top. A shooter is posted on the half tile at the parapet only (`post`). Ladders go to straight stretches first, stairs too. A man's depth on a slanted stretch is the band's own ground line there (`MapPlan.southAt`). |

**Not built:**
- **A slanted stretch is 71% as thick as a straight one**, by the same count of half tiles. Thicker, it would shut tiles the line does not, and the router's shut tiles are a fingerprint.
- **A slanted stretch shows no damage**: battered or fallen, it is drawn whole or not at all, by its line's tiles.
- **No stairs drawn** on the inside; no walk over a gate (above); no banners on a wall's face (gatehouses and towers carry them).
- **Wall heights are as they were** (stone 22 px, great 26): taller, a wall hides the street behind it on a phone.

### Whole rings, clear walls and posts (2026-12-06)

The owner: "Can you make sure there is no gap on walls and no overlap trees and walls. Fix the world map gen engine. Make sure the walls are aligned. The battlement should have a snap position to let player choose and place unit".

**Measured first** (the seed-1 world's 19 walled holdings): 30 breaks in their rings that were not gates (23 where the line met water, 7 open ways at a turn) and 3 runs across rock; trees stood on walls because the map's painter never read the walls (`TownWall.clearOf` marked a band the atlas's props did not ask). After: every half tile of every line is a wall's or a gate's (59 gates, no other break), and of 21,745 trees, bushes and rocks round three holdings none has its picture over a wall's.

| What | How |
|---|---|
| A wall stands in water and on rock | `TOWN_WALL.stand` (`MapPlan#lay`): a river, a bay or a cliff no longer ends the ring. A road's bridge through the line gets a gate like any road. Only tiles a walker could cross are shut on the router, as before. |
| An arch where it stands in water | `DefenceArt.culvert`: a dark arch with a grille at the foot of each south face on a water tile (`MapPlan#wet`). |
| A round wall is eight sides | `TOWN_WALL.oct` (.29 of its shorter side): the elves' and the Horde's castles and forts are laid in the cut form (`MapPlan#laid`), their corners drawn aslant by the slanted corners' own pictures. `trace` stays round for their streets and hall. A corner a road crosses is square for its gate, as a city's. |
| No building in a line | `TOWN_WALL.hold`: a building of the holding found standing in the line (`MapPlan#inLine`) is taken inside and the ring laid again. |
| A road that clips a corner | `TOWN_WALL.clip` (7 half tiles): a square corner a road runs round on the line is cut, the road passing outside. `TRACES.yard` takes the corners to cut (`cs`). |
| A river along a side | `TOWN_WALL.wet` (3 tiles): the side moves off it, as off a road (`MapPlan#off`). |
| A timber gate's walk | `PX.DEFENCE.gates.posts` (`deck`): planks across from tower to tower at the walk's height. Its beam alone read as a gap in a wall a whole tile deep. |
| Nothing grown against a wall | `TownWall.picOf` marks where the walls' pictures stand (`TOWN_WALL.rise`: 20 px over a wall's half tile, 52 over a tower's or a gate's, 3 at its sides, 4 at its foot) on the plan's new mask, `P.wall`. `terrainProps` puts no tree, bush, rock or log whose picture's box touches it (`PX.TileMask#any`). `ArtKeep.sig` reads the mask, so a kept chunk is painted again when a wall is built. The mask covers 99.2% of the walls' pictures (the rest: the tops of great towers and roofs). |
| The battlement's posts | `RingWorks#posts`: two places on each half tile of the walk at its parapet, the ones the defenders' shooters stand on. With groups picked, each is a pale pip on the walk; where you point, the ones your order would take are lit; the ones your groups hold are gold (`RingFightArt.posts`). A right-click or a tap on the walk (as drawn, or on its ground) sends each picked group to the free posts nearest it, a post a man, each group's together, turned out over the parapet (`man`, `pick`). A post is free when no man stands on it and no other group is ordered to it. They keep their posts when a man falls (`layForm` → `layPosts`); any move elsewhere takes them off (`BattleControl#moveTo`). |

**Not built:**
- **A defence fought from your own walls.** The posts are there for it, but besieged you still sally out (`world/stay.js`): the besiegers have no ladders, ram or orders to storm a ring. So today you place men on a battlement you have climbed, not one you start on.
- **No posts on a tower's top or over a gate**: a tap on a tower gives the walk's posts beside it.
- **Posts are chosen by distance**, not along the wall: a large group pointed at a thin fort can be given posts on two walls.
- **The mask is by rule, not by each picture**: a great tower's top stands up to 39 px over it at one holding, so a tree behind such a tower can show beside its roof.
- **A slanted stretch in water shows no arch**, and a wall on rock no footing of its own.
- **Other worlds are not looked at**: the counts above are the seed-1 world's. The rules are the same on any, but no other seed's rings were drawn and checked.

### Art at the map's grain (2026-12-06)

The owner: "Redesign the buildings and structures to be more detailed and like the reference" (their pictures of Ashford and of the walk's boards: Curtain Walk, Corner Tower, Gate Walk, Deck Layout). Before it: "Make gate more realistic like transparent not dark".

**Found first:** the map draws buildings at detail 2 and a holding's defences in the same fine pixels, but every texture had one size in pixels, made for the coarse scale: tile rows 2 px, stone courses 3, frame posts every 5, decals doubled. So at the map's scale a roof was streaks, a wall was grit, and a battlement 2 px thick with merlons 5 long was an edging.

| What | How |
|---|---|
| Textures in pieces of their own size | `engine/model.js` `PX.MODEL_GRAIN` (one table): tiles 4 by 4, slates 6 by 4, blocks 8 by 4 with quoins, flags 10 by 6, posts about every 10. Used at a model's grain 2 (`spec.grain`, else its detail). |
| Fine doors and windows | `fineRows`: a plank door with straps and a latch, a window with panes and a sill, shutters with slats, a portcullis, a rose window. Found by a decal's shape, so the Vale's and the League's own doors get them. |
| A battlement that reads | `DEFENCES.wall` `thick` 4 and `crown` [9, 5, 7] on stone and great walls; merlons centred on their stretch; `SETTLE_ART.gap`: the parapet's top between merlons two tones deeper. Tower tops and gatehouses take the wall's thickness (`engine/defmodels.js` `para`). |
| The walk | Flagstones on any stone deck 6 px or more across (`flag`). |
| A round tower's crown | The owner: "But the circle tower is still not correct right?" It was eight loose blocks on a lid wider than its drum, half of each block outside it. Now `engine/model.js` `crownRing` (a tower's roof form `crown`, from `engine/defmodels.js` `round`): a paved floor a tone deeper, a ring parapet as thick as the wall's, its outer face a pale plain band 1 px proud of the drum (`o`), its inner face plain and two tones deeper, merlons of two facets each on the ring, one at its front, their gaps `SETTLE_ART.gap` deeper. Its faces take no cast shade (`ncs`): the shadow map of so many slivers speckled them. Then the owner: "The circle must reach the ground as foundation as well": its ring was half as deep as a box's footprint (a plan's boxes are drawn with their depth doubled, `DefenceArt.raw`), so its foot stopped short of the square towers' and the wall showed under it. A tower part's `dv` (2 for a plan's round towers and spires) makes it a circle on the plan, its foot on the same line as a square tower's. |
| A gate seen through | `SETTLE_ART.pass`: the passage's floor .24 to .08, its veil .12, a side gate's floor .14 (they were near black). `DefenceArt.culvert` clears its arch: a rim and two bars over the water. |

**Unchanged:** a wall's height, a tower's rise over it (`over`, which the fight reads) and every plan; a model at detail 1.

**Not built:**
- **Stairs to the walk and banners along a face** (the boards show both).
- **Bigger houses.** The boards' houses are larger against the wall than ours; a house's size is the map's scale (32 px), not changed here.
- **The other cultures' own doors and windows** (Karn's rune door, the elves' and the Horde's shapes) stay doubled.
- **A slanted stretch's walk** is flagged as a straight one's, its flags not turned to its line.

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
| 3 | The assault as a fight on the map (§6) | None; siege suites rewritten |
| 4 | Piece variants and damage states (§4), with `FORTIFICATIONS_DESIGN.md` step 4 | A new saved field, default empty |
| 5 | Layout variants and sites in the generator; cultures' centres (§2) | `worldprint` re-recorded once, with the owner's yes |

A picture goes to the owner before each of 1, 3 and 5 is built.

## 9. The owner's answers (2026-12-06)

1. **The assault on the real ring, not a repaint of the straight wall:** "Go with your suggestion". Then, the same message: fought as a fight on the map, not on a map of its own (§6).
2. **The five:** "Yes or with your unit up to five (mount not allowed)": companions or soldiers, five in all, on foot (§5).
3. **Layout variants and one re-record of the world's fingerprints:** "Ok".
4. **Side gates:** "Ok, also pushed the side gate design as well": Codex's twin towers and walkway (§3).
