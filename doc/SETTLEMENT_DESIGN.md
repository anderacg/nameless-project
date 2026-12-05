# Settlement maps: design

Status: **built, first version** (2026-12-05; the owner, on the three scales of a world (the map, the country round you, the place you stand in): "can you show me with example like picture or draft drawings?", then "Can you do it"). Tests: `tests/scenes.js` (41), `tests/settlementsiege.js` (22).

**Readers:** the owner, and the agents who build on it.

**Words used here:**
- A **plan** is a holding's own map: its wall, gates, streets, square, keep and houses, in tiles of 16 px (`SettlementLayout`).
- A **side** is one of N, E, S, W: the side of the plan a gate is on, and the side of the holding you stand on in the world.
- A **scar** is what an assault left on a holding: its gate broken, stretches of its wall brought down (`Scars`).

## 1. The idea

Every holding has one plan, made once from its seed. You walk that plan in peace and storm that same plan in a siege, so the gate you rode in by is the gate you break, and the square you bought bread in is where its standard flies.

| Scale | What it is | Where |
|---|---|---|
| The world | Holdings, roads, armies, days | The map, as before |
| The plan | One holding's streets, 26 to 52 tiles a side | `scene/settlement.js` |
| The fight | The plan turned so the stormed gate faces west, the field in front of it | `battle/siegeworks.js` |

## 2. The plan (`SettlementLayout`)

| Part | As built |
|---|---|
| Size | By kind (`SETTLEMENT.size`): hamlet 26, village 30, fort 28, castle 38, town 42, city 52 tiles a side |
| Gates | On the sides the world's roads leave by, great roads first, 3 at most (`SettlementLayout.sides`). One of N, E, W is kept free for the keep. A port has no east gate (the sea is there). No road: one gate, south |
| The wall | A ring on every side with cut corners (fort 3, castle 5, city 7 tiles), a tower at each corner and beside each gate. A holding with no wall has the same streets and open edges |
| Streets | From each gate to the square in the middle |
| The keep | The hall of its kind (longhouse, village hall, keep, citadel) against a side with no gate |
| Buildings | The holding's own: barracks, stable, tavern, smithy, temple, stores, each only where the holding has that service; then houses by its people. Each is the engine's model in the holding's culture, its door on a street |
| Round it | Market stalls and a well in the square, fields outside the wall, a pier and sea at a port |
| Kept | One plan a holding (`SettlementLayout.of`), made again only if its kind, wall, houses or roads change |

## 3. Walking it

- The town panel's **Walk the streets** takes you in at the gate on the side of the holding you stand on (`sceneSide`); standing on its tile, at its main gate.
- Walk out through any gate: you are back on the world map on that gate's side, 3 to 8 tiles off (`sceneOutAt`). The bottom bar's Back returns to the panel as before.
- Keepers stand at their doors, a merchant at the first stall, lords by the hall, two guards inside every gate, folk on the streets. Talk, trade and saving are the scene's own, unchanged.

## 4. The assault on it (`SiegePlan`)

The straight wall's rules stay (ladders, the ram, engines, sections, towers, stairs, the standard, the defenders' posts, the AI): the plan is turned so the gate you storm faces west, and the wall you fight at is that side of the ring.

| Part | As built |
|---|---|
| Which gate | The side you camped on (`sceneSide`); told in the text ("at its south gate") |
| The field | `approach` (32) cells of open ground, the wall, then the whole plan behind it: a fort about 976 px wide, a castle 1136, a town 1200, a city 1360; as tall as the plan plus the battle bars |
| Inside | Every building of the plan blocks its own cells; streets and the square are open; the standard flies in the square, its court `SETTLEMENT.court` px |
| The other sides | Rock: the ring's other three sides and all outside them. No way round |
| Switch | `SETTLEMENT.siege`. Off in the test harness, so older suites keep the open yard; `tests/settlementsiege.js` turns it on |

**Measured before building** (this container, a battle step): the cost follows the number of men, not the field's size. 120 men 1.5 to 1.9 ms, 240 about 3.0, 400 about 5.6; at a quarter of the speed 6.5 to 8.8, about 13, and 25 to 28 ms. So a city's field is its plan's size and no smaller.

## 5. Damage that stays (`Scars`)

| Part | As built |
|---|---|
| Written | When the gate breaks (`SiegeWorks#breach`) and when a stretch of wall comes down (`collapse`): `t.scar={side,gate,holes,day}`. One side is remembered, the newest stormed; `holes` 3 at most |
| Mended | After `SETTLEMENT.scar.days` (14) days |
| Told | On the holding's page: "Its west gate lies broken and its west wall is breached in 2 places: mended by day 15." |
| Drawn | In its streets: splinters in the broken gate, rubble on the breached wall |
| Felt | Stormed again on that side: the gate starts at .35 of its strength, each breached stretch at .4 (`SiegeWorks#scarred`) |
| Saved | With the holding (`Holding.saveRec` `sc`); no migration, an old save has none |

## 6. Left

- **One side at a time.** The other gates are shut rock in the fight; storming two gates at once, or a sally from another gate, is not built.
- **The stormed wall is straight.** The ring's cut corners show on the other sides only.
- **Lords' sieges write no scars**; only a fight you are in does.
- **No burnt houses**, and the defenders do not fall back street by street: they hold their posts and the square as before.
- **The battle lab's siege** keeps the open yard.
- **The panel is still the way in.** Riding onto a holding opens its panel; the streets are one press further. Entering straight onto the streets is the owner's to choose.
