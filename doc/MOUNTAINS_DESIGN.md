# Mountains: design

Status: **steps 1 to 4 built** (2026-12-08; the owner: "Can we have a mountain in the map (unwalkable) but this should be seamlessly transition with hills and highlands"; "Go with your recommendations": the line at lv 9, the highland slower than the hills, flyers cross, no sight blocking yet, §4). What was built is in §5. Left: castles' backs to the rock (doc/CASTLE_LAYOUT_DESIGN.md step 5c), sight behind a mountain (not asked for yet), the art's small leftovers (§5).

**Readers:** the owner, and the agents who build on it. It builds on the generator (`world/worldgen.js`, the lab's land: `LAB_GEN`) and the map's painter (`gfx/worldterrain.js`).

**Pictures:** `doc/concepts/mountains/`:
- today's land (`today-overview.png`: red is today's rock, tan the hills; `today-range.jpg`, `today-peak.jpg`);
- the sketch of the mountain core and its bands (`sketch-core-lv9.png`, `sketch-core-lv10.png`, `sketch-core-lv10-seed1.png`).

In the sketches:
- white and grey: the mountain (lighter is higher);
- brown: the highland;
- tan: the hills;
- magenta: roads;
- yellow: holdings.

## 1. Today

Measured on seed 1 and seed 7 (448×320), with the probes `tests/zzmount.js` and `zzmount2.js` (not committed).

| | Seed 1 | Seed 7 |
|---|---|---|
| Rock (`T_MOUNT`, the only ground no one can walk) | 997 tiles, 1% of land | 813 tiles |
| In how many pieces | 114 (29 under 5 tiles) | 81 |
| Highest ground | lv 17.4, a hill | lv 16.5, a hill |
| Top 2% of land | 1759 hill tiles, 273 rock | 1776 hill, 359 rock |

The generator already lifts long ranges (3–5 at Normal, 90–200 tiles long, up to 11 levels) with a pass every 44–56 tiles. But rock is made only where the slope is a cliff, so:
- a range is a ridge of walkable hills with broken cliff lines across it (`today-overview.png`);
- the tops are flat, snowy and wooded, drawn as terraces (`today-peak.jpg`);
- nothing reads as a mountain, and nothing stops a party crossing a range anywhere.

## 2. The proposal

One height field, cut into four bands by height. Because the bands are lines on the same smooth land, each fades into the next with no seam:

| Band | Where | Walk | Look |
|---|---|---|---|
| **Mountain** (new) | A range's own ground (the lab's range field M > 2) at lv 9 or more | No (parties, armies, caravans, beasts) | Bare rock rising up the screen, lit from one side, ridgelines, snow above a line by climate; no trees, no grass |
| **Highland** (new look) | The 3 levels under the mountain's line | Yes, slow | Scree and bare rock in patches, thin grass, a few pines; snow in the cold |
| **Hills** (today) | As today | Yes, as today | As today |
| **Open** | As today | Yes | As today |

The sketch at lv 9 (`sketch-core-lv9.png`) makes each range a solid massif about 4% of the land, ringed by highland, then hills:
- **Holdings:** none falls inside on seed 1. On seed 7 the core touches one castle's edge (Bramstead); the plan moves the line off holdings.
- **Roads:** 17 road tiles on seed 1 and 6 on seed 7 cross it today; the generator lays the roads after the land, so they go round or through a pass.
- **Cut-off land:** no holding is cut off on either seed. The few small pockets it makes (under 60 tiles) are filled back in as mountain.

At lv 10 it is about 2.5%: thinner ridges, broken more often.

### 2.1 How it is made (generator)

1. After the height (`genElev`), mark the mountain:
   - **Where:** range ground at or over the line, smoothed so no speck under `min` tiles stands alone and no walkable hole under `hole` tiles is left inside.
   - **Passes:** each range's passes (today's `passDip`) stay under the line, so a pass is a walkable notch through the massif. Today's check, a pass at least every 60 tiles, now counts the massif.
   - **Away from holdings:** no mountain within `clear` tiles of a holding's place.
   - **Tunables:** one table, `GEN_MOUNT {on, line, min, hole, clear}`. The mountains setting (flat/normal/rugged) moves the line.
2. Today's cliffs outside the ranges stay as they are: small outcrops of rock.
3. The highland is a mark on hill tiles in the band (no new kind), so everything that reads `T_HILL` keeps working.
4. Everything that refuses `T_MOUNT` already keeps off the massif: the router, roads, holdings, sites, camps and walkers. It is checked, not rewritten.

### 2.2 How it is drawn (map painter)

The mountain is drawn from the same height field, not as stuck-on sprites, so its foot is the highland's ground with no outline. On the massif:
- **Height and light:** the land lifts with its height, and its faces are shaded by slope and light.
- **Rock and snow:** rock strata on the faces, and a snow line set by height and climate.
- **Ridgelines:** dark creases where two faces meet.
- **Bare:** no trees or grass tufts.

The highland gets today's scree and rock patches more often, thinner grass and fewer, smaller pines.

### 2.3 What else it touches

- **Flying:** flyers (a dragon, griffin mounts) cross it. Everyone else goes round or through a pass.
- **Lairs:** at the mountain's foot and on the highland: trolls, griffins, goblin warrens, the dragon's lair. They already look for `hills` and `mountains`; their places are rechecked.
- **Castles' backs** (the owner, 2026-12-08: "for the layout that has a castle at the edge, normally they have mountains cover their back"): castles and forts are sited at a mountain's foot first, their backs to the rock (`doc/CASTLE_LAYOUT_DESIGN.md` §4.4 rule 0, step 5c).
- **Fights beside a mountain:** the battle field's edge on that side is a rock wall, as a cliff is today.
- **Fingerprints:** worldprint moves (W1–W8 and B2: the land, roads, sites and climates all change), with a written reason per value. The battle and rts suites move only where their fields stand beside a mountain.

## 3. Steps

1. **The massif in the generator:** `GEN_MOUNT`, the passes, kept off holdings; tests and worldprint re-recorded.
2. **The highland:** its mark, its travel speed and its ground.
3. **The mountain drawn:** height, faces, snow, ridges, bare rock; pictures.
4. **What lives there:** flyers, lairs at the foot, fights beside a mountain.

Steps 1 and 3 touch the generator and the painter. Wave 2 of the castle work (castles and cities) touches neither, but both re-record worldprint, so this starts after wave 2 is merged.

## 4. Questions for the owner

All four are answered (the owner, 2026-12-08: "Go with your recommendations"): the recommended choice in each.

1. **How much mountain:** the line at lv 9 (broad massifs, about 4% of land) or lv 10 (thinner ridges, about 2.5%)? Recommended: lv 9.
2. **Highland speed:** slower than the hills (for example hills ×0.8, highland ×0.65 of open ground)? Recommended: yes.
3. **Flyers over mountains:** do flyers cross? Recommended: yes.
4. **Sight:** should a mountain hide what is behind it? Recommended: not now; maybe later.

## 5. As built

**Step 1, the massif** (`world/worldgen.js` `GEN_MOUNT`, `genMassif`, `genMassifTidy`, `genPassCheck`; `tests/mountains.js`):
- A range's own ground (the lab's range field `RM` over `rm` 2) at or over `line` 9 is rock (`T_MOUNT`). The mountains setting moves the line (`shift`: flat +1, rugged -0.7).
- Pieces under `min` 12 tiles are not rock. Each range's passes are cut through as a notch (`pass` 2 tiles along the spine, `reach` 1.3 times its half width across).
- Land the massif cuts off: a pocket under `hole` 60 tiles is filled; a bigger one gets a way cut to the land round it (`way` 1).
- No massif within `clear` 3 tiles of a holding's or hamlet's place. `on: false` gives the world as before.

**Step 2, the highland** (`genMountMark`, the last step of the graph; `world/map.js` `massifAt`, `highlandAt`, `SLOPE`):
- Bit 128 of the map's `high` marks the massif on rock and the highland on other land: range ground within `band` 3 levels of the line, a pass's notch with it. A lone cliff is not the massif.
- Speeds (§4 Q2): the hills ×0.8 of open ground (`SLOPE.mul` was `[1,.8,.55,.4]`, now `[1,.88,.7,.58]`), the highland ×0.65 (`SLOPE.high` .76 on top). The lab's walk up and down (`LAB_WALK`) set so their mean is the slope's. Since 2026-12-22 (the owner: "slow only when going up hills in incline") these two price the router's steps and the ways only: a walker is slowed where the drawn land rises under him (map.js `GRADE`), so the hills' and the highland's level ground is walked at open ground's pace (measured x1.00 and x0.99 at tile centres), the snow's x0.6 kept.

**Step 3, the mountain drawn** (`data/world.js` `TILE_ATLAS.highland`, `TILE_ATLAS.mount`; `gfx/tileatlas.js` `taMount`, `taTh`; `gfx/tileground.js`; `gfx/worldterrain.js`):
- The massif is lifted from the land's height on top of the terraces, eased into the lift's room. Its bare rock is lit by the one light, with strata faces on the steep, crags along its ridges and snow above the climate's line.
- The highland's ground has scree and rock in patches, more of them up to the line, and thinner trees, bushes and grass. The massif has no props.

**Step 4, what lives there:**
- **Flyers** (§4 Q3): riding a winged mount (`map.js` `heroFlies`, `WAY_FLY`, `rockOk`) your band crosses any rock at the open's pace, its way found over it (`router.js`); a winged beast on the wing too (`monsters.js` `beastFlies`). Climbers cross a lone cliff, never the massif.
- **Lairs:** a mountain lair (`LAIR_TILES.mountains`, `mountFootAt`) is on the highland or within `LAIR_FOOT.r` 2 tiles of the massif. The first tries draw from a list of those tiles (`lairSpots`). Seed 1: 12 of 12 dragon lairs at the foot.
- **Caves** stand on walkable ground at the foot (`world/sites.js` `Cave.ground`).
- **Fights:** a fight on the map beside the massif has it as rock (`battle/terrain.js`). A flyer on the wing passes over it; one coming down on rock steps to the nearest open cell (`openNear`). `battle/worldbattle.js` `place()` steps men off rock.
- **Stamina:** climbing costs `LAB_WALK.staCliff` (`world/supply.js`).

**Tests:** `tests/mountains.js`: the massif's share, its passes, no holding or road on it, no land cut off, the mark, the speeds, the flyers, the lairs.

**Left:**
- The art: smudges at the massif's edge in places, no cast shadow, figures drawn over the massif's lift.
- Sight is not blocked by a mountain (§4 Q4: not now).
- Castles' backs to the rock: step 5c of doc/CASTLE_LAYOUT_DESIGN.md.
