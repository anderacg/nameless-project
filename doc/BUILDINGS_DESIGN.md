# The holdings' buildings: styles and details

Status: **B1 built** (2026-12-09, round 2 the same day): the detail kit in the core, the Vale and the Salt League dressed with
it, the lots' look numbers, the lots' dressing on the map. **B2 built** (2026-12-09): the Clans (Karn), the Horde (Ashgor) and
the elves (Sylvan), each in its own style file and its own way (§2.5), and the map's dressing by culture (§3).

The owner's ask (2026-12-09): "Can you improve the holding building styles and details?", to the reference picture in
`doc/references/world_design_ref/` (half-timbered houses, steep and varied roofs, framed windows with shutters, doors on a step,
jettied upper floors, dressed lots).

Round 2 (the coordinator, at the map's real zoom, the phone's): each culture's shutter and door colours the main read again (a
flower box only an accent); hedges of round bushes, not flat bars; what reads at that zoom: the silhouette (cross-gables and wings
on the bigger buildings, a jetty step on two storeys, roofs of different rise, chimneys on most), the roof's colour, a dressed lot
round each building, dark timber on pale plaster.

**Where it lives:**
- `engine/buildmodels.js`: the kit (`PX.detailKit`, also `PX.planKit.detail`), its numbers (`PX.BUILD_DETAIL`), its decals.
- `engine/model.js`: what the renderer draws for it, each only when a part asks: framing patterns (`FRAME_PAT`, `part.fpat`,
  its timber a tone darker), the eaves' shade (`roof.es`), a roof's or a wall's other colours (`part.alt`, the alts ramps), a
  decal's own fine picture (`PX.MODEL_EXTRA.fine`), flower beds (`bed` with `topMat:'flower'`), free parts (`part.free`: drawn,
  never in the fit) and stand-ins (`part.stand`: in the fit, never drawn), the chimneys' tops (`m.chimneys`), the scale a model was
  fitted at (`m.fit`).
- `engine/build-vale.js`: the Vale's and the League's say (`look.detail`), and the plans that use the kit's pieces.
- `engine/build-karn.js`, `build-ashgor.js`, `build-sylvan.js`: each culture's say and its own pieces (B2, §2.5).
- `prototype/js/world/lots.js`: each lot's rank and look number (`LOT_RANK`, `lotVary`, `LOT_VARY`), passed in `lotSpec`.
- `prototype/js/gfx/structures.js`: the lots' dressing on the map (`lotDress`, `dressPic`, `LOT_DRESS`; by culture `DRESS_ART`,
  `dressArt`), the chimneys' tops kept
  on a lot's picture (`cv.ch`); `gfx/worldart.js`: hearth smoke from them.
- Tests: `prototype/tests/buildings.js`.

## 1. The survey (before)

Picture: the scratchpad's `bld-before.png` (16 cells: Vale hamlet, village, town, city, castle; League village, town, city;
Karn village, town, city; Ashgor village, city; Sylvan hamlet, town, city; by day, 1:1).

| Culture | Has | Lacks |
|---|---|---|
| Vale | white plaster on posts, rails and end braces; one gable each; orange tile, thatch in the country; blue doors and shutters; brick chimneys; a fenced front garden on cottages | every roof the same orange; no cross-gables; few dormers; no shade under the eaves; one framing pattern; windows without sills or open shutters at the fine scale; plain doors; no signs but the tavern's; lots bare (crop beds only, no flowers, no hedges) |
| Salt League | whitewash boxes, red hips, teal shutters, balconies with planters, arcades, awnings | one roof colour everywhere; plain windows and doors; no flowers by the houses |
| Karn | blue slate stone halls, jettied townhouses | (B2) every slate roof one blue; box houses with no second roof; no woodpile or yard; lots bare snow or grass |
| Ashgor | yurts and hide halls, felt and bone | (B2) every felt and hide one colour; one yurt like the next; no racks, hides or store yurts; lots bare |
| Sylvan | teal leaf roofs, pale living wood | (B2) every leaf roof one teal; round pods alone; no hedges, beds or planters; lots bare |

By building kind (Vale and League):

| Kind | Lacked | Now |
|---|---|---|
| cottage | one gable, the same roof as its neighbour | its roof's colour and rise, its plaster's tint, a cross-gable to the street (or a dormer), a hood over the door, a chimney, its upper floor jettied (Vale), a garden plot or hedge of bushes beside it, the kit's windows and door, a framing pattern |
| townhouse | a jetty with nothing under it | joists' ends under the jetty, a gabled wing on the jetty (or a dormer) when its roof runs along the street, a hood over the door, a garden plot or a shop's goods beside it |
| tavern, inn | one long roof | a cross-gable wing (the tavern's in place of a dormer; the inn's to its yard), its sign |
| tavern, smithy, warehouse, granary, stall | no sign (the tavern's a plain board) | a hanging sign by its kind (a mug, an anvil, a crate, a sheaf, a barrel, bread) where its front has room |
| longhouse, barn, rows, quarters, clusters | one look per holding | each building its own roof colour and rise, walls and framing, its windows and door the kit's |
| keep, citadel, gatehouse, towers | (walls and towers are not this work: `DefenceArt`, `defmodels.js`) | the eaves' shade and roof colours on their pitched roofs only |

The lots' dressing lacked: gardens, flower beds, hedges, goods by the shops, variety from one lot to the next; most houses stood on
bare grass.

## 2. The kit

`PX.detailKit` is what a culture's style file dresses its buildings with, without touching the core. It does nothing for a look
without `detail` (`LOOK0.detail` is null), so Karn, Ashgor and Sylvan draw exactly as before until B2 gives them one.

### 2.1 The numbers: `PX.BUILD_DETAIL`

| Key | Value | What |
|---|---|---|
| `on` | true | false: every model as before (the control for the fingerprints) |
| `vary` | 8 | the looks a culture's houses go through (a lot's look number, 0 to 7) |
| `jetty` | 1 | px a framed upper floor juts over its ground floor, front and back (`look.detail.jetty`) |
| `eave` | 2 | px of shade under a pitched roof's eaves |
| `gable`, `dormer`, `porch` | by rank [country, town, city] | the chance of a cross-gable, a dormer, a door hood |
| `box` | .3 | a ground-floor window's chance of a flower box under its shutters (the shutters keep the culture's colour) |
| `rises` | 1, 1.15, .85 | a house's roofs' rise by its look: neighbours of different heights |
| `chimney` | .85 | a house's chance of a chimney where its plan gave none (`look.detail.chimneys`) |
| `top` | span 8, rise 4 | the least span and rise of a roof that takes another shape (`look.detail.tops`) |
| `dress` | bed .5, goods .5, hedge .5 | a plot's rows flowers (else crops); a town shop's goods beside it (else a plot); a hedge round a plot (else a fence) |
| `pats` | post, cross, chevron, close, square | timber framing patterns (post: as before) |
| `alts` | tile: red, slate, clay; thatch: brown; whitewash: cream, ochre, rose; daub: ochre, white | a roof's or a wall's other colour ramps, the material (its texture) kept |

### 2.2 A culture's say: `look.detail`

```
detail:{roofs:[{tile:['','red'],thatch:['','brown']}, {…town…}, {…city…}],   // by rank: each material's alts ('' its own)
  walls:{whitewash:['','cream'],daub:['','ochre']},   // its walls' tints by material ('' its own)
  win:{from:['WinVale'],prefix:'WinVale'},   // the windows it swaps for the kit's (WinValeS shutters, WinValeB with a box)
  door:['DoorVale','DoorValeK'],             // the door it swaps
  signs:{tavern:'KitSignMug', …},            // a sign by type
  kinds:{WinValeS:['','WinValeA','WinValeL'], DoorValeK:['','DoorValeA','DoorValeZ']},   // a kind's others ('' its own): §2.8
  tops:[{gable:[{},{clip:.45}],hip:[{},{gablet:.4}]}, {…town…}, {…city…}],   // by rank and roof form: other shapes ({} its own): §2.8
  hedges:true, jetty:true, chimneys:true}    // hedges of bushes; jettied upper floors; chimneys added
```

A culture's own windows and door come from the kit's patterns in its colours: `DK.decals(name, A, B)` returns `{decals, fine}`
for `registerBuildStyle` (A its lit letter, B its shade: the Vale's blue, the League's teal).

### 2.3 Rules

- **Every choice from a building's own dice** (`Detail`: its seed, its look number `spec.vary` and its rank `spec.rank`), never
  `o.d` (the plans' dice: drawing from it would move every later die, so sizes, dwellings and households) and never `Math.random`.
- **A building's look:** its roof colour is `roofs[rank][material][v % n]`; with `s = floor(v / n)` its walls' tint
  `walls[material][s]`, its framing `pats[floor(s / walls' count)]`; its roofs' rise `rises[v % 3]`. Two look numbers give different
  roofs, or different walls or framing (`sig`).
- **Neighbours never alike:** `lotVary` gives a lot the next look number free of every lot before it in its holding's list within
  `LOT_VARY.near` (1) tiles. Only earlier lots count, so the answer is the same however late it is asked; kept as `l._vary`
  (transient, never saved, outside W3).
- **In a cluster** each building (its part names' prefix, `q3.`, `m5.`) is its own `Detail`, the look number one on from the
  last; `piece()` passes `vary + n + 1` to its pieces. A cluster's plan is a plain object: `finish` pushes its parts and decals
  itself.
- **`Detail.finish(Q, o)`**, the style's last word (Vale's `dress`), once per part and decal (`p.kd`), in order: the jetty (a framed
  wall of two storeys split at the first floor, the upper box a px out front and back, its decals moved with it, the joists' ends
  under it); a chimney on a house or inn without one; pitched roofs (gable, hip, not on thin or `keep` boxes) their alt, rise and
  the eaves' shade; walls their tint, framed walls their pattern; the culture's windows (shutters, a box on some of the ground
  floor's) and door the kit's; a shop its sign (its own `Sign…` swapped, else one beside its front door where the wall is 9 px or
  more and nothing else is there).
- **The scale holds:** what the kit adds never changes a model's fit (`m.fit`), but the roofs' rise by look (a steeper roof is
  drawn in a lower fit: its walls a little shorter, the building the same height): the dressing beside a house is free (fitted and
  placed without it, then drawn; a free group with a pixel out of the cell is dropped whole); a yard's hedge stands in for the fence
  it replaced (`stand`); the dressing's faces reach the game (`px.F`) without their points, so they are never a building's footing
  (march.js `modelFooting`: walkers' and routes' ground, so W7 and W8 hold); beds lie on the ground layer; cross-gables jut 1 px; porches are hoods on the wall; dormers stand on the
  roof.
- **Households hold:** the kit never adds a `Q.home` nor changes a dwelling.
- **Snow:** beds and sills are under the snow overlay as before; the map's dressing is not laid in the frost.
- **Night:** the kit's windows have glass letters (g, G), so the night lights find and light them (`nightGlass`); by day the glass
  is dark.
- **Contrast:** framing in a pattern is drawn a tone darker than the generic posts (dark timber on pale plaster).

### 2.4 The pieces (`PX.detailKit`)

| Piece | What |
|---|---|
| `Detail` | a building's choices (above); `may(k)` a chance by rank |
| `crossGable(Q, n, h, c, w, x)` | a wing w wide at c, its gable to the street, the front's windows behind it moved onto it, a window in its gable (`x.z0`: an upper floor's wing on a jetty) |
| `dormer(Q, n, h, c)` | the generic dormer on a front slope |
| `porch(Q, n, u, v, z)` | a hood on the wall over a door |
| `joists(Q, wall, z)` | joists' ends under a jetty |
| `garden(Q, D, n, u0, u1, v0, v1)` | a plot's rows of crops or flowers in a fence or a hedge (free) |
| `hedge(Q, n, pts, rs)` | a hedge of round clipped bushes, its top lit, its foot in shade, ragged |

No hedge grows in the desert (the owner, 2026-12-13: "Dont let them spawn in desert"): `Detail#green` is false there, and a plot gets its fence, an elf house its palm or lantern, an elf village's fortified ring a low adobe wall. The hedge's chance is still rolled, so the rest of each building is as it was.
| `goods(Q, D, at, k)` | a shop's barrels, crates and sacks (free) |
| `free(Q, k0, n)` | the parts from k0 on a free group |
| `decals(name, A, B)` | a culture's kit windows and door |

### 2.5 B2: the Clans, the Horde and the elves

Each keeps its own windows, doors, shutters and bands (no kit windows or door: `win` and `door` left out); the kit gives it the
roofs' and walls' colours by look, the eaves' shade, the rise by look, and its own pieces from its own file. Free parts keep
`P:[]` (out of the fit and the households).

- **Karn** (`build-karn.js`): slate by look (`grey`, `deep`, `verd` beside the blue) and tarred logs; a cross-gable over the door
  on the bigger houses and halls (`kdress`), its own granite chimneys and vents (the kit's off: `chimney:'karnGranite'`), a
  woodpile under a slate lean-to and a stack of blocks by the side (`kside`). The granary's roof a px lower with the kit, so its
  walls stay a third of it.
- **Ashgor** (`build-ashgor.js`): the felt white, grey or sun-bleached, the hide smoked, red or pale, the earth walls pale or red
  (`ash_<mat>_<alt>` materials, since a yurt's drum is a tower and takes no alt); yurts of different rise; an awning porch over the
  door, a store yurt beside the bigger ones, a drying rack or a trophy pole behind (`adress`). No signs, jetty or chimneys.
- **Sylvan** (`build-sylvan.js`): leaf roofs jade, teal or amber by look, thatch brown, elfwood moonlit or honey; pods of
  different rise (`grow`), a smaller pod as a wing on cottages and the hall, a living hedge with a lantern or a young tree in a moss
  ring at the side, planters with flowers by the door (`sdress`). Hedges on; no signs, jetty or chimneys. A townhouse has the
  planters only (its cell has no room for more). (Its roofs, walls and shapes were redesigned 2026-12-24: §2.6.)

### 2.6 The elves' buildings, redesigned (2026-12-24)

The owner: "Can you redesign the elves buildings?", with a picture for the mood (tall, slender, pale stone, green roofs, crystal). The
designs are our own, on the Sylvan Court High board's words. All in `build-sylvan.js`; every other culture's pictures held.

- **Walls** of pale dressed stone (`sylvanStone`, texture `ashlar`); living wood for the stores and the tree houses.
- **Roofs** of copper gone green, in standing seams (`verdigris`, texture `copper`), steep at the ridge and easing out to the eaves
  (`prof:'sweep'`); teal, sage or blue-green by look. Round parts have a tall spire (`spire`) or a dome drawn to a point (`dome`).
- **A gilded needle** on each peak, gold along the verges, pinnacles at the corners of the greater halls (`pinnacle`).
- **Doors** carved and arched, the greater ones in a portal of two shafts and a pointed arch (`portal`); tall lancets of blue
  crystal, a rose in a front gable; crystal lanterns on stems of stone (`lantern`), lit at night.
- **Living trees** stand with the houses and carry the tree house and the tree hall (`tree`, `roots`; blossom on the great ones).
- **By land:** canvas shades in the desert and no green hedges; living wood on stilts in the swamp; ice lanterns in the frost.
- **Taller in 3D** (`tall`): a roof can stand up to half as high again in the 3D view. The 2D picture must fit its cell; the 3D sky has
  no edge. The plan, the footing and the room that blocks are the 2D picture's.
- **The barracks and stables** (`shops3d.js` `Shop3D.elf`) take the same stone, copper and needles.

### 2.7 Stables, pastures and farms (2026-12-25)

The owner: "Make stable size more bigger and have realistic portions and props used in stables. Same goes for farm or pasture. Do we
need barn or warehouse etc?" No new kind of building: a pasture's building is its barn, a farm's its farmstead, a granary and a
workshop's store can be built. They were too small, and bare. Sizes by a man 8.5 px tall and a horse 11 px long and 9 high.

- **A stable has a plot of its own, 5 tiles a side** (80 px; `world/lots.js` `STABLE_YARD`, `Layout#stableYard`; 4 tiles until
  2026-12-29, the owner: "Stables field or tracks is too small right?"): a slot of the holding's plan, else before its gate or by its
  centre, laid once its works stand, so none of them moves. It looks first for level ground a tile off the water (`lotStep`,
  `lotAshore`), then level ground, then what the land gives. On seed 1 all 39 holdings with a stable have room (14 of 14 in the show
  world); one with none keeps it in a house, as before (`HoldSpots.assign`).
- **In 3D** `gfx/stableyard3d.js` `StableYard3D`: seven stalls 6.7 px wide and 14 deep, each with its half door, rack, manger and
  straw, a muck bay and a hay barn with its great doors open along the back; a forecourt 20 px deep before the stalls; a railed riding
  field 61 x 42 px with a worn track 55 x 36 px (5 horses long, 3.3 wide), two low poles to ride over, a trough and a hay rack; the
  lane up the east side from the street to the barn, with saddles on a rail, a farrier's anvil, hay and a rain butt along its outer
  edge. Its own horse stands in the first stall; guests' mounts have the other six, led round by the ground before them (`Billets`
  `via`). Men go in by the barn. The field's gate on the lane stands open; when men stand on the track the stable's horse waits at
  the rail (`Stable3D.crowded`).
- **In 2D** the same yard from `engine/buildmodels.js` (`stableYard`, `YARD`'s props), each people's own stalls and barn.
- **A pasture** is a steading on 4 tiles: a great barn (`big` px wider), a byre with its stalls, a railed yard, churns, a muck heap and a
  haystack (`herdYard`). **A farmstead**'s barn is bigger, its yard has the plough, pails and trough. Five peoples, both views.
- Tests: `barracks3d` (the yard: its size, stalls, door, lane, horse), `quarters`, `billets`, `lots`, `estates`, `lotdoors`.

### 2.8 Parts that combine (2026-12-26)

The owner: "Can you add more variations of roof windows, doors etc to the structures for each theme, races, cultures? So it can be
used for combinations". Before: each people had one window shape and one or two doors, varied by colour alone, and gable, hip and
shed roofs. Now each has three windows, three doors and other roof shapes, as separate parts; a building takes one of each from
its own dice, so they multiply (a people's houses of the same type: 24 to 79 different sets in 60 seeds).

- **`look.detail.kinds`** `{kind: [its others, '' its own]}`: `Detail#kind` swaps a decal's kind for one of the list. A building's
  windows are all of one style and its doors of one (one die each: salts 73 and 71), a wing or a cluster's house its own. Lists of
  one family share their order (`WinValeS` and `WinValeB`), so the style holds across them. A flower box stays with the first.
- **`look.detail.tops`** `[by rank: {form: [fields laid over the roof, {} its own]}]`: `Detail#top`, on a roof wide and high enough
  (`BUILD_DETAIL.top`). The shapes are the roof part's own fields (`engine/model.js` `roof`): `clip` a half hip (the gable's top a
  share of the slope hipped back; never over a gable with a window in it), `gablet` a hip with a small gable at each end of its
  ridge, `step` a stepped gable (`crowSteps`: the gable wall carried up past the slopes in steps; `walls`: over those walls alone).
  All three lie inside the plain roof's bounds, and a building is fitted to its cell as with its plain roof (`plainRoofs`): its scale, its
  walls, its door and its ground are the same whichever roof it has.
- **The new pictures** are the size of the one they stand for, so nothing else moves (footprints, obstacles and doors as before).
  Each is a fine picture; its coarse rows are halved from it (`DK.half`). In 3D they are openings as the old ones (`Build3D.hole`).
- **Lit at night** (the owner, 2026-12-26: "Check the new windows lit at night"). The 3D view lights a window by its material
  (glass, crystal), so every new window glowed there from the start. The 2D view lights the pixels of the glass letters
  (`NIGHT_LIGHTS.glass`: `g`, `G`, `a`; `gfx/nightlights.js` `nightGlass`), and the elves' two new windows were crystal alone:
  dark. Now each has panes of `a` (the lancet at its vein's heart, the twin lights one each), the elves' new doors a little lit
  glass as their own has (the vine's buds, a star by the moon), and the orcs' plank door a lit hatch. `tests/buildparts.js`
  checks that every window of a people's, old and new, has glass the night lights.
- **An orc's hide door no longer glows** (the owner, 2026-12-26: "Fix the orc hide door glow bug"). The model kept each pixel's
  letter in a byte, and the orcs' own letter for the hide's dark seam fell on glass's `a`: the 2D view's night lit the seams of
  every hide door as windows (the 3D view never did). The letter is kept whole now (`engine/model.js`, 16 bits), so only glass is
  lit, in both views alike; the snow's rule for a door's letters reads them whole too (`snowOf`).

| People | Windows | Doors | Roofs |
|---|---|---|---|
| Vale, League | shutters; arched in a stone surround (`Win…A`); a casement of six lights (`Win…L`) | plank; arched and strapped (`Door…A`); ledged and braced (`Door…Z`) | a half hip; a gablet on a hip |
| Karn | square; round-arched and barred (`WinKarnA`); twin lights under a rune (`WinKarnT`) | lintel; round-arched and studded (`DoorKarnA`); under a rune lintel (`DoorKarnR`); each in sandstone too (`…D`) | a stepped gable over stone; a half hip; a gablet |
| Ashgor | plain; under a rolled hide (`WinAshH`); barred with bone (`WinAshB`) | hide; under a horned skull (`DoorAshS`); planks banded in black (`DoorAshP`); a yurt's (`…Lo`) | a half hip on its halls (its houses are round) |
| Sylvan | lancet; one tall light with a gold vein (`WinElfL`); twin lights (`WinElfT`) | two leaves; a gold vine (`DoorElfV`); a moon of glass (`DoorElfM`) | its leaf roofs as before (they vary by plan); a half hip and a gablet on the shared types |

Tests: `tests/buildparts.js`. The models' hashes re-recorded for it (`tests/buildmodels.js`).

### 2.9 Five redesigns (2026-12-26)

The owner: "You are the architect and designer, you can redesign the buildings and its components, please review and tell me which
buildings or structure 3d models need redesign", then "Go" to the first five of the review's list.

- **The orcs' seats of power** (`engine/build-ashgor.js` `warTower`, `skullGate`, `warhall`): the Horde's keep, its capital's
  citadel and its fort's centre were tents and a low hall. Now a war hall of logs on a red stone foot under a hide roof, a horned
  skull over its door, with war towers of logs and a skull gate; the capital's the largest.
- **Towers, twice as tall** (`engine/buildmodels.js` `tower`, each people's own in its `build-*.js`): a foot, a shaft and a fighting
  top, in a 64 cell (was 32). A fort's cluster keeps a lower one (`o.low`) so the cluster fits its cell. The low stout tower of
  before stays as `posttower` (32 cell): a level 3 outpost's, whose footing and fight deck are measured from that cell, and the
  title picture's bridge towers.
- **The elves' timber fort** (`engine/defmodels.js` Sylvan `wall.palisade` `face`, `PX.DEFENCE.skins`; `gfx/defenceart.js` `face`):
  a palisade of pale silver timber under green copper caps, its timber towers roofed in green. The row's material stays `stakes`,
  so every rule that reads it holds; only the picture's skin changes. Their `watchtower` is a warden's flet: slim posts, a railed
  deck, columns and a leaf cap, a wicket in the rail at the ladder's head (`engine/build-sylvan.js`).
- **Ways in, checked** (the owner, 2026-12-26: "Check tower and watch tower size make sure structure can bee climbed or access"):
  every people's tower has its own door at its foot, seen from the front; a watchtower its ladder and a hatch or wicket; the
  outposts' platform and stone tower were too low for a man and stand higher in the 3D view (`doc/OUTPOSTS_DESIGN.md`).
- **Outposts**: `doc/OUTPOSTS_DESIGN.md` "World map models".
- **Harbours** (`world/lots.js` `HARBOUR`, `isHarbour`; `gfx/harbor3d.js` `HarborModel3D#quay`, `crane`, `cargo`): a city's, a
  town's or a castle's port is a harbour (a castle's since 2026-12-28). Its building is a warehouse (new worlds'; a fisher's hut
  where a warehouse finds no room: such a city went without a port), its pier a stone quay in its builders' stone with mooring
  posts, cargo and a crane at its head, and a cog lies moored at it from level 2 (any other port: 3). Villages and forts
  keep the wooden jetty. The quay's length, the dock and the boats' places are a pier's; the 2D view still draws the jetty.

Tests: `tests/harbours.js`, `tests/outposts3d.js`; the models' hashes re-recorded (`tests/buildmodels.js`).

### 2.10 Five more redesigns (2026-12-26)

The owner: "Go for ruins, League citadel, dwarf houses, landmarks and shared shapes" (the review's items 6 to 10).

The owner, the same day: "for 2d concept, please use 3d model and convert to 2d sprite later. Only focus and design on 3d".
So designs are made and judged in the 3D view; the 2D pictures come from the 3D models later.

- **Ruins** (`engine/buildmodels.js` `ruins`, `PX.RUIN_FORMS`; `world/sites.js` `RUIN_FORM`, `RUIN_FOOT`, `RUIN_YARD`,
  `Ruins.clear`, `Ruins#form`): a named Old Watchfort was one broken arch two men tall. A ruin is now 64 px (was 32), a place a
  band can stand in, in the form its name asks (`spec.form`):
  - a fort: a round tower's stump three men tall in the corner of its broken curtain wall, the gate's arch in the front wall;
  - a gate: its arch between two broken towers, the wall running off both ways and a return of it running back;
  - a hall: roofless, its tall gable end, the stumps of its arcade, its door's arch;
  - a temple: a stepped platform, a row of columns under what is left of their lintel, an altar;
  - a barrow: a grassed mound (a cairn of rock in the desert), its portal of great stones, standing stones round it.
  Moss and ivy grow on them everywhere but in the desert; a wall's low stumps show their rough core. A ruin is placed where the tiles under its picture (`RUIN_FOOT`) are
  open ground with nothing built on them, a road at most along its front; its court's earth is a little worn and no tree
  stands in its walls (`gfx/worldart.js`, `RUIN_YARD`). Its guardians come out and go back in at its entrance (`world/sites.js` `doorOutOf`), not
  its centre, which now lies behind its walls; a band the walls keep from the entrance slips in after `RUIN.late` seconds. A stream keeps off it (`data/world.js` `STREAM_KEEP.box.ruins`). A tomb
  keeps the old 32 px rule (`Tomb.clear`).
- **The League citadel's tower** (`engine/build-vale.js` `lighthouse`, `swapTower`): it was a blank cylinder with one band. Now
  a lighthouse: a foot of sea stone with a teal door, a whitewashed shaft with slits and two teal bands, a railed gallery and a
  glass lantern under a teal cap. The citadel's other towers have teal caps. The 3D view no longer widens the lantern
  (`gfx/buildings3d.js` `turrets`): the model is built at its own size.
- **The Clans' everyday houses** (`engine/build-karn.js`): the forge, townhouse, smithy, cottage and granary shared nearly one
  outline. Now four: the cottage a longhouse on one floor with a central stack and an outshot at one end; the townhouse tall
  (as it was); the forge and smithy a square shop under a low roof beside a furnace stack with a copper flue and an open work
  bay; the granary two round bins under slate cones on a podium, with a loading bridge. The walls stay at least a third of
  each house's height at its door (`tests/buildmodels.js`), so the cottage and the shop are not squat.
- **Landmarks at a size to stand beside** (`SIZE.types`): a windmill is 64 px for every people (was 32, its body a man and a
  half tall): a tower, post or smock mill for the Vale and the League, a banded stone tower for the Clans, a log tower for the
  Horde, a domed tower for the Court. The Court's spire is 64 px too. The League's granary is a grain loft on six stone piers
  with a stair, a cargo door and a hoist. The spire stands in no world yet (the wiki and the gallery only; windmills since §2.12), and
  only a capital's citadel (128 px) is placed, so the 64 px citadel is as it was.
- **Shapes no longer shared**: every people has its own `watchtower` (the Vale a jettied timber watch room on a stone foot;
  the League a banded watch light with an open lookout; the Clans a squat stone tower with copper-capped merlons; the Horde
  the log platform; the Court its flet). The League has its own crane (a round treadwheel house), lumber shed and mine head
  (the Clans, the Horde and the Court already had theirs). In the 3D view an outpost is still its own yard model in each
  people's colours (`doc/OUTPOSTS_DESIGN.md`); the watchtower model is the 2D view's and the wiki's.

Tests: `tests/buildmodels.js` (the five ruin forms, the lighthouse's parts, the Clans' outlines, 64 px windmills, each people's
watchtower; hashes re-recorded), `tests/sites.js` (each ruin the form its name says, nothing under it), `tests/world3d.js`
(a ruined gate's arch open).

### 2.11 Mills turning in 3D (2026-12-26)

The owner: "Does windmill have animation?", then "Yes, mill and windmill". In the 2D view a mill's sails and wheel turn over its
picture; in the 3D view they were not drawn at all. Now (`prototype/js/gfx/rotors3d.js` `Rotor3D`, numbers in `ROTORS3D`):

- The model's ghost of a rotor says what it is (`engine/model.js`: `sm: {k: 'rotor', kind, mats}`); its box gives the hub, the
  radius and the axle, which points away from the building's walls.
- **Sails:** four stocks through a boss; each sail a lattice of laths, its cloth behind them, leaning back off the wind.
- **Wheel:** two rims on spokes, eight floats between them, an iron axle into the mill; it stands a little in the race.
- Each is its own mesh on the building's, turned about its axle at `PX.ROTORS.spin` turns a second from the clock and the
  building's seed, the 2D rotor's speed and start. It lays no shadow of its own.
- Each people's materials are its plan's; the elves' sails are of their own wood.

Both done in §2.12: holdings place their mills, and the wheel hangs on the mill's wall.

Tests: `tests/rotors3d.js`.

### 2.12 Mills in the world (2026-12-26)

The owner: "Ok" to "place windmills and watermills in the world (windmills at farm villages, watermills at river villages), and
fix the watermill's wheel so it hangs on the mill's wall".

- **Who has one:** every village and hamlet that farms, one mill each: a lot of the kind `mill` (`prototype/js/world/lots.js`
  `MILL_LOT`, `Layout#mill`). Towns, cities and castles have none.
- **Watermill:** where the centre's bank has a free 2-tile lot within 8 tiles of the centre with water all along one side (a
  river, a lake or the sea; never a brook: no lot stands by one) and a door on ground a man can walk. The lot's yaw turns the
  wheel's wall to the water (`MILL_LOT.wheel`: yaw 0 east, 2 south, 4 west, 6 north). Woods are cleared for it as for any lot,
  but an open bank scores better than a wooded one, so the mill is seen.
- **Windmill:** otherwise, on open ground 6 to 10 tiles from the farm; with no room there, past the houses' ring.
- **Order:** once every holding's houses and works stand, before the tracks, each by its own seeded stream: no other building
  moves for a mill, and a track runs round one as a loaded game lays it. It keeps off the holding's heart (the well and the
  board stay). A lane is drawn to it. It blocks by its model's footing and is entered at its door, as any building.
- **What it is not:** nobody's house, no trade's building, no estate; it changes no yield. A tap on it opens its holding.
- **The wheel on its wall** (`engine/buildmodels.js` `millWheel`, `rotor`, `wheel` with `side`): the wheel stands side on at
  the mill's east wall, at its cell's east edge, the race under it; its axle goes into the wall. Every people's watermill
  (`build-karn.js`, `build-ashgor.js`, `build-sylvan.js`): the Clans' granite mill, the Horde's log hut, the Court's hall with a flume
  along the wall onto the wheel.
- The tests' world (seed 1): 24 mills, 14 watermills and 10 windmills; one track (Greywell's) bends round its windmill.
- The elves' flume stands no further back than the hall (one out at the cell's edge cost the mill a tenth of its height).

Left: a mill has no miller and no part in the farm's output; its rotor lays no moving shadow.

Tests: `tests/mills.js` (who has one, where it stands, the wheel's side and wall for every people and yaw, footing and door in
both views); `tests/buildmodels.js` hashes and `tests/worldprint.js` re-recorded.

### 2.13 Castles that do not look flat (2026-12-26)

The owner: "Redesign the castles buildings and structure since current castle looks so flat". Four causes, four changes. Judged in
the 3D view; the 2D pictures keep their plain faces and take the new heights and the new keeps.

- **Taller.** A wall stood 13 to 26 px, two to three men high. Now a palisade's walk is at 20 px, an outer wall's 26, a stone one's
  36, a great one's 44 (`DEFENCES.wall[*].z`), and its towers rise further over it (`over`). Towers, doors, stairs, ladders, siege
  towers, sentries and torches all read that one table. The gates' arches grew with them: 36 and 40 px.
- **Shaped faces** (`SETTLE_ART.relief`, `DefenceArt.relief`). A stone wall has a course of stone on corbels under its parapet, a
  buttress in two steps every fourth tile toward the country, a course and a pier toward its court; a cut corner has the course too. A stone tower has a
  ledge at its wall's walk and one under its top (`engine/defmodels.js` `ledges`; an eight-sided one in `DefenceArt.octa`). A
  timber wall has two rails along its stakes and a post every second tile (`SETTLE_ART.palings`, `DefenceArt.palings`); the
  elves' own stakes count as timber (`DefenceArt.wooden`). No ledge crosses a door, a bay or a landing.
- **Steeper roofs.** `WORLD3D.fort`: a hipped tower roof rises .8 of its span (was .44), a spire 1.05 (was .64), with a deeper eave.
- **A castle at the centre.** The plain `keep` and `citadel` (`engine/buildmodels.js`, the Vale's and the League's) and the Clans'
  `keep` (`engine/build-karn.js`) fill their plots. A keep is a great tower with four turrets and a forebuilding, a buttressed
  hall, a chapel and a stair turret. A citadel is a palace between two great towers, a porch, and two wings round a court. The
  Clans' is a battlemented terrace with bastions, a donjon with four turrets and two halls; their city hold got ledges and slits
  on its bare sides. The Horde's and the elves' were redone earlier the same day (§2.9) and in §2.6.
- **Gatehouse** (`gfx/portals3d.js`): a side gate's deck is paved and ends in a parapet to the south; one pattern of stone runs
  across a gate's pieces (each piece's own corner stones had filled the narrow ones with stripes).

Tests: `tests/castlelook.js`; `tests/buildmodels.js` hashes re-recorded.

Left: no elven castle stands in today's world, so theirs is seen in the wiki only.

### 2.14 Round walls, wall styles and wall textures (2026-12-26)

The owner: "Re design wall styles a variations. Are threre a circle?", then "Also wall textures". There was no circle: a round
ring was laid as eight sides. Judged in the 3D view.

**True curves** (`TOWN_WALL.turn`, `MapPlan#curve`, `trace.js` `inCorners`). A ring's corner may turn in a quarter circle, 5 to 27
half tiles deep.
- Each corner is as deep as its buildings, gates and the land allow (`curveFits`). The elves and the Horde always curve theirs,
  the League mostly, the Vale half the time, the Clans never: their corners stay cut.
- The wall, its walk, parapets, course, rails and buttresses run round in one piece (`DefenceArt.arc`, the engine's `band` part). A
  long curve has a tower of eight sides at its middle, the longest two (`MapPlan.mids`).
- The lines a man may walk, the watch's rounds, the breaches and the water before it follow the curve (`MapPlan.turnOut`,
  `turnOn`, `southAt`; `wallwatch.js`, `walldamage3d.js`).
- A curve brought down in part is cut straight across, step by step round it, with no sliver left in the gap (`DefenceArt.arcStands`).

**Styles** (`engine/defmodels.js` `PX.registerDefenceLooks`; `world/defences.js` `Defences.look`, `dress`). Each people has a list for
each of these, and a holding takes one of each by a hash of its place, so they combine:

| | Masonry | Timber | Merlons | Course | Buttresses | Towers |
|---|---|---|---|---|---|---|
| Vale | coursed, rubble, fieldstone | stakes, laid logs, hewn planks | capped, plain, saddle | corbels, arcade, two strings | stepped, sloped, round | square with round corners, drums, all square |
| League | white courses, brick-laced, brick | stakes, hewn planks | swallowtail, capped | arcade, brackets | none, round, stepped | hipped roofs, cones at the corners, cones |
| Karn | drafted blocks, iron-strapped | stakes, laid logs | saddle, stepped, capped | brackets, two strings | sloped, stepped | drums, square |
| Sylvan | smooth ashlar, tall slabs, copper inlay | pale stakes, planks, wattle | pointed, saddle | arcade, brackets | round, none | spires, square with copper roofs |
| Ashgor | | logs, wattle, hewn planks | pointed | | | on legs at the corners, of logs |

It is only a look: height, parapet, thickness and strength stay the row's, so no fight changes; for the same reason no style gives a tower a roof or takes
it (archers stand on an open top, and shoot through slits in a roofed tower). A tower takes its wall's stone.

**Textures** (`engine/model.js` `MASONRY`). Each repeats every 16 px, a tile of wall, so its courses run on from tile to tile. A
stone is never as dark as the joints round it: the old patterns broke that, and whole patches of a wall lost their courses beside a
crisp tower. In the 3D view walls now have the buildings' joint relief and light (rain, snow, sky), and wear laid over the whole
ring by its place in the world, not tile by tile: lighter and darker patches, the rain's runs, damp from the ground up
(`BUILD3D.lit.wear`).

New parts in the engine: `taper` (a block whose top is another shape than its foot) and `band` (a wall round a curve).

Tests: `tests/castlelook.js`.

### 2.15 Places for a garrison (2026-12-27)

The owner: "make sure the building portions is realistic and can be garrisoned ... multi layer floor or structure like balcony or
tower top". Every lord's seat was measured for a level floor in the open a man (8.2 px tall) has room on. The cities, the Clans'
castle and fort had them; the halls, the town halls, the orcs' seats and most forts had none, or a ring of 2 px. Each now has one:

- **A balcony over a hall's door** (`hallDeck`, the core's kit): a deck 13 px up on two posts, railed on three sides, a door on to it
  in a dormer of the hall's own wall and roof. Every people's village hall; the Clans' in stone.
- **A watch turret** (`watchTurret`): of the people's own stone, square behind battlements (the Sylvan's round), with its door and
  slits, 22 px; beside a town hall. The Horde's of logs: an open deck on four braced posts behind stakes, a ladder up its front;
  by a chief's hall, a keep, a fort's war hall, and two before a citadel's.
- **Fort towers**: the Vale's open behind battlements (it had a pyramid roof), the League's and the Sylvan's galleries wide enough to
  walk (9 and 10.6, from 7.5 and 6.6). The League's lighthouses the same (4 px past the shaft, from 2.5).

### 2.16 Depth, foundations, wood and stone (2026-12-27)

**Depth.** The owner: "some castles or lord house buildings are only wide but depth is too short". Every lord's seat was measured in
3D (width by depth, map px); each one's main body is now at least 55% as deep as it is wide (`tests/buildmodels.js`):

| Seat | Was | Now |
| --- | --- | --- |
| A capital's palace (Vale, League) | 64 x 28 | 64 x 38, its wings longer |
| The Clans' citadel hall | 44 x 16 | 44 x 25, on a terrace 40 deep |
| Keep (Vale, League) | tower 20, hall 24 x 14 | tower 22, hall 24 x 22, a longer chapel and forebuilding |
| Keep (the Clans) | terrace 52 x 26, tower 20 | terrace 52 x 33, tower 24, its halls 23 deep |
| Village hall (every people but the Horde) | 32 x 16 | 32 x 22, a steeper roof |
| Fort | a cottage by its tower | a stone hall 20 x 26, its gable to the yard, the tower behind it |
| Town hall | a townhouse | a hall 26 x 24 on two floors |

The Court's and the Horde's citadels and the Horde's fort were deep enough. A chief's yurt is round.

**Foundations.** The owner: "Make sure strucutres or buildings are not collapse". No two buildings run into each other. The land
rises in steps of 7 px and a model stood at the height of its front's middle: 16 of 446 hung in the air at a corner. Its walls' feet
now go down to the lowest ground under them (`gfx/buildings3d.js` `footDown`, `WORLD3D.foot`; `tests/build3d.js`), its floors stay.

**Wood.** The owner: "I feel like the wooden textures has only vertical line". Every plank face had one dark upright line in 4 px. A
face now has the boards its shape asks for (`engine/model.js` `PX.MODEL_WOOD`, `woodOf`): beams and posts their grain along them,
casks staves, crates a frame and a brace, decks boards across; a wall its people's own (`look.boards`): weatherboards, wide flush
boards, uneven upright boards, boards on rails, boards aslant. Logs lie with knots and butts; the elves' wood bends round its knots. A
boarded wall between posts has no framing pattern over it (a barn was near black with it). Thatch is short strands with ragged butts.

**Stone.** The owner circled a League keep: "Recheck texture". A darker block or slate was painted whole in its joints' own tone and
vanished among them: it shows as flecks now (`worn`). The League's keeps, citadels and towers are of its walls' own white stone.

### 2.17 Drill grounds and arenas (2027-01-02)

(The owner: "Make sure barracks or military buildings have more area. For example drill area with dummy target etc."; "Make sure the
arena has its own building or atleast make the castle that has arena big enough. Otherwise the arena can be a drill open ground etc.")

- **Where:** each a plot of its own, placed last so that no house, road or work moves for it (`world/lots.js` `DRILL_YARD`,
  `ARENA_YARD`, `Layout#yardSpot`, which finds the stable's yard too): level dry ground clear of walls and moat, before the gate of a
  walled holding, by the centre of an open one. The widest type that fits. The arena is placed before the drill ground.
- **The drill ground** (`gfx/drillground3d.js`): `drillfield` 5 tiles, `drillyard` 4, `drillpen` 3 (a hamlet's). Rails with a gate
  16 px wide, bare ground where feet go, straw men, butts, a sparring ring, a quintain, racks, an armoury, a fire with seats.
- **The arena** (`gfx/lists3d.js`, a `DrillGround3D`): `arena` 8 tiles (sand 76 px across, four rows), `arenaring` 6 tiles (54 px, three
  rows). Closed all round but for the gate, 20 px between its towers. Stone with arches in the Vale and the League, battlements in
  Karn, pale pointed timber in Sylvan, stakes in Ashgor, plain timber in a town.
- **Bouts are fought on them**, on the map (doc/TOURNAMENTS_DESIGN.md): the arena's sand, or a ring on the drill ground. The way in
  from the gate, the ring and the watchers' places are kept clear of their props (`bout`, `places`, `watchers`; `tests/arenabout.js`).
- **The tilt yard** (`gfx/tiltyard3d.js`, a `DrillGround3D`; 2027-01-02, the owner: "Add jousting arena and add its mini game as well"):
  `tiltyard` 8 tiles, `tiltring` 6, at a holding with lists that has the room, placed after every other plot. Along the back a stand with
  the lord's box; before it the railed lists with the barrier, 82 or 58 px long; then the pavilions, lances, a tree of shields, horse
  lines and a quintain. The barrier is painted boards, Karn's stone, Ashgor's stakes and hides, Sylvan's pale rails. Ridden in
  `ui/joust.js` (`tests/joust.js`).
- **Nobody lives on one**, no soldier is lodged there and no wall is drawn round it (`yardLot`). It is never pulled down as a house.
- **Saved games** keep their plots: only new worlds have these.

## 3. The lots' dressing

Two layers: the model's own (inside its cell) and the map's (beside its lot).

- **In the model:** a cottage's or townhouse's side away from its door a garden plot (`garden`) or, in a town, a shop's goods; a
  yard's fence now and then a hedge of bushes. Free, so dropped where the cell has no room (most 32 px houses fill theirs).
- **On the map** (`structures.js` `lotDress`, drawn with the land under the buildings by `drawLotGround`): beside each built house
  in free tiles (no lot, no road nor its band, open land, not the frost): a garden plot in a rail fence (the pastures' colours; about a third in a clipped hedge, open to the front, none in the desert, 2026-12-24) or a
  clipped hedge, by its side (two tiles), behind it (its width) or before it clear of its door (`m.door`); else a bench and a tub of
  flowers by its front. Beside each shop (`INNER`) its barrels, crates and sacks, by its side or before it. A tile once given is
  never given again. Only for a culture whose look has `detail`. Its pictures are kept for the holding until its built lots change;
  nothing is stored on the lots (W3 holds).
- **By culture** (B2, `DRESS_ART`, its colours in `LOT_DRESS[culture]`): the Clans' kale in a dry-stone wall, else a log stack
  under a slate lean-to with cut blocks; crates and barrels by the shops; a stone bench and a brazier. In the frost too (the Clans
  only, `frost:true`), snow on them (`LOT_DRESS.karn.snow`). The Horde's tanning yard (hides stretched on frames, a rack of red
  strips, bones) on a patch of bare earth, else a stake pen with hay and a skull post; rolled hides, sacks and a skull by the
  shops; a fire ring, a log and a skull pole. The elves' flower bed in a living hedge with a pale path, else a young tree, herbs and
  a lantern; baskets and jars by the shops; a moon lantern and a planter.
- **By trade** (2026-12-25, the owner: "Make sure building's props are maych with the building theme, like military barrack
  should have different theme"; `LOT_DRESS.theme`, `lotTrade`, `dressTrade`, `DRESS_GOOD`; in 3D `gfx/trade3d.js`): a barracks
  and a stable are houses' lots (`HoldSpots.assign`) but get no garden nor bench: by a barracks' side piled pikes, shields and an
  arms chest, by a stable's hay, a trough and a sack. A smithy's pile is coal, iron bars and a barrel, a brewery's casks, a
  granary's sacks. All peoples share these; a market and a workshop keep their people's own goods.
- **Hearth smoke** rises from a house's real chimney top (`m.chimneys`, kept as the lot picture's `ch`), else over its roof as before.

## 4. Status

- Built (B1): the kit, `BUILD_DETAIL`, the renderer's opt-ins, the Vale and the League, the lots' rank and look number, the map's
  lot dressing, hearth smoke from chimneys, the suite `buildings`.
- Built (B2, 2026-12-09): Karn, Ashgor and Sylvan (§2.5), their map dressing (§3), tested in `tests/buildings.js` beside the
  Vale and the League (the "untouched" check now a switch-off check: with `BUILD_DETAIL.on` false no culture's plans carry any of
  it). First paint of each culture's biggest holding within 1.1x of without the kit. Picture: the scratchpad's `b2-cmp.png`.
- Built (2026-12-24): the elves' redesign (§2.6); tests in `buildmodels`, `buildings`, `rounds3d`, `world3d`.
- Built (2026-12-26): parts that combine (§2.8): three windows, three doors and other roof shapes a people; `tests/buildparts.js`.
- Built (2026-12-26): five redesigns (§2.9): the orcs' seats of power, taller towers, the elves' timber fort, outposts as fenced
  posts, harbours.
- Built (2026-12-26): five more redesigns (§2.10): ruins in five forms at 64 px, the League's lighthouse, the Clans' houses in
  four outlines, 64 px windmills and spire, each people's own watchtower and the League's own work places.
- Built (2026-12-26): mills turning in the 3D view (§2.11): sails and wheel as meshes of their own; `tests/rotors3d.js`.
- Built (2026-12-26): mills in the world (§2.12): a mill lot at every farming village and hamlet, the watermill's wheel on its
  wall; `tests/mills.js`.
- Built (2026-12-26): castles that do not look flat (§2.13): taller walls, shaped faces, steeper roofs, new keeps and citadels;
  `tests/castlelook.js`.
- Built (2026-12-27): places for a garrison (§2.15); `tests/townwatch.js`, `tests/guardtalk.js`.
- Built (2026-12-27): seats as deep as they should be, foundations over a step in the ground, wood and stone patterns (§2.16);
  `tests/buildmodels.js`, `tests/build3d.js`.
- Left: a free roof is named by hand in Karn and Ashgor (`DK.free` leaves a roof without a name, and `freeKey` would not drop it
  with its box); better in the core.
