# Encampments: camps as places where people live

**2026-11-22: resident defence built.** Camp routine figures now reference saved residents. Guards, hunters and rangers defend their camp in real world combat; casualties persist when the camp leaves view. Civilians hide. Current implementation and bandit daily life: [SITE_RESIDENTS_DESIGN.md](SITE_RESIDENTS_DESIGN.md).

Status: **design, revision 1** (2026-11-14). **Phase 1 built** (2026-11-14, §12); the rest waits. This doc folds in `CAMPS_DESIGN.md` revision 2 (mobile camps, dens, your camp as a place): the owner, 2026-11-14, "same mechanic just different purpose". Where the two disagree, this one wins; `CAMPS_DESIGN.md`'s decisions D1–D13 still hold.

## The owner's brief (2026-11-14)

"Can you make a camp or location like actual places? I mean pilgrim camps, orc hunters etc. make them have some people standing there have their life etc. Camp can be more larger area or have more tents etc based on people live there. And some camps are not permanents, they may travel around (like caravan) etc. ... Also the same goes for monster lair, it should follow the same pattern with bandits lair where they live in and out."

His answers to revision 0's questions:
1. **Goblins too:** goblin camps join the model (people living there, the home rule).
2. **Counts by area:** "scale based in area, I don't want it to be too crowded, at least one for each and scale based on the world".
3. **A camp can grow into a hamlet.**
4. **Wandering camps travel visibly** on the map and can be attacked by bandits and lords.
5. **All the daily-life detail listed, for now.**
6. **The earlier camps design folds in:** "same mechanic just different purpose".

## 1. The idea in one paragraph

An **encampment** is a small community: a number of people (its **population**), each with a **role**, living in tents round a fire. Its tents and its ground grow with its people (one tent for every few). They live by the clock: they sleep in the tents at night with a watch by the fire, cook and eat at dawn, go about their work by day (hunting, cutting wood, praying, trading, playing music), and gather at the fire at dusk. You see this only when it is within your sight; out of sight the camp is its record and its tents. Some camps stay where they are, some move with the seasons, and some travel the roads as a party. A lair is the same thing for outlaws, goblins and beasts: a home they live in, go out from and come back to.

## 2. Kinds

One table, `ENCAMP` in `data/encampments.js`. Each kind:

| Kind | People | Lives | Ground | Roles (by share) | What you do there |
|---|---|---|---|---|---|
| Merchant caravan | human, 8–14 | wandering | by a road | traders, guards, drovers, a cook | trade, hire, the fire |
| Dwarf prospectors | dwarf, 5–10 | seasonal | hills by mountains | miners, a smith, guards | trade (iron), hire, the fire |
| Elf wanderers | elf, 5–9 | wandering | a wood's edge | rangers, singers | trade (timber, fruit), hire, the fire |
| Orc hunters | orc, 6–12 | seasonal | grass or hills by a wood | hunters, skinners, a cook | trade (furs, meat), hire, the fire |
| Pilgrims | any, 6–16 | wandering | by a road | pilgrims, a priest | blessing, the fire |
| Minstrels | any, 4–8 | wandering | by a road | players, dancers | a song, the fire |
| Charcoal burners (new) | human, 4–8 | settled | a wood's edge | burners, woodcutters, children | trade (timber, tools), the fire |
| Desert nomads (new) | human, 8–16 | seasonal | desert | herders, traders, guards, children | trade (spice, cloth), hire, the fire |
| Hermit (new) | one | settled | wild land | the hermit | his counsel (insight, a place on your map), the fire |
| Refugees (new) | the region's people, 6–14 | settled | by a road, near water | folk, children, a few guards | food and work for them; they may grow into a hamlet (§7) |

**Goblin camps** (`GoblinCamp`, today's) and **bandit hideouts** (`Hideout`) are encampments of outlaws: the same people, tents by population, and the home rule (§6). Their fight and pages stay as they are.

**Lords' and caravans' camps, and yours** (`CAMPS_DESIGN.md` §2–§4, §7; the gate camps and your stay camp built 2026-11-14 with `CampSite`) are the same drawing and the same people: their soldiers are the population, their roles are the watch, the cooks and the sleepers. Only the purpose differs.

## 3. Population, tents and ground

- **Population** `pop`: drawn from the kind's range when made, then changed by life: births and newcomers (settled, slowly), losses (raids), people leaving (a wandering camp splits off a second band past its most).
- **Tents:** one for every `ENCAMP.tents.per` people (3 for folk; an army's 8 as today, `CAMP_SITE.men`), at least one, at most `ENCAMP.tents.most` (8); the hermit has one tent. Laid out by `CampSite.layout` round the fire, ring after ring, each tent where the ground lets it stand (`CampSite.tentOk`: no road, water, field or building).
- **Ground:** the camp's footprint is its tents' box; that box is its click area, its reach, and what keeps other camps and sites off it.
- **Pieces by kind:** wagons (merchants, minstrels), a charcoal mound (burners), a drying rack with hides (hunters), a shrine pole (pilgrims), pack animals (prospectors, nomads). Phase 1 draws the tents, the fire and the people; the pieces come with the art phase.

## 4. Daily life (drawn only within your sight)

The people are not saved: they are made from the camp's seed when it comes into sight, as the estates' workers are (`world/folk.js`), and placed where the hour says they should be, so a camp looks the same whether you watched it all day or just arrived.

| Hours (`Clock.frac`) | What they do |
|---|---|
| Night (.5–1) | asleep in the tents (unseen); one watch by the fire, another walking the ring; the fire bright |
| Morning meal (0–.035) | out of the tents, to the fire, seated; the cook on his feet at the pot; one guard still walks the ring |
| Morning (.035–.18) | each at his role's work: **guards** walk the ring; **cooks** cook; **traders** by the goods; **hunters, woodcutters, miners, herders** walk out 3–6 tiles to a spot of their ground (a wood, a rock, the grass), are seen at it (chopping, picking) and walk back with what they got on their backs; **smiths and skinners** work at their tents; **players** practise; **children** run between the tents. Between his own work each takes a chore, by his work's share (`ENCAMP.chores.share`: idle folk all of their time, a smith under half, a guard none) |
| Midday meal (.18–.2) | as the morning's |
| The hour of chores (.2–.31) | every one of them but the guards takes one chore after another; half the traders too. **Priests and pilgrims** kneel in a ring at the fire first (.2–.24), then join in |
| Afternoon (.31–.455) | work again, as the morning |
| Evening (.455–.5) | everyone back at the fire, sitting; the players play |

The parts are a table (`ENCAMP.day.parts`), so an hour is moved by changing a number. They sit at the fire 20% of the daylight (it was 32%).

**Chores** (2026-11-29, the owner: "make them have chore to do not just sitting only at the camp fire, give them some schedule"; `CAMP_CHORES`, `CampChore`). A chore is a few legs in turn: a walk to a place of the camp and a while there, seen at it. A role names the chores it takes (`ENCAMP_ROLES` `chores`); one that names none takes any of the common ones.

| Chore | What you see |
|---|---|
| Fetching water | to the nearest bank (or the barrels), kneeling at it, back with a pail on his back to the pot |
| Gathering firewood | out to the nearest wood, chopping with an axe, back with logs on his back to the woodpile |
| Splitting firewood | at the woodpile, an axe raised and brought down |
| Feeding the fire | logs from the pile to the fire, kneeling at it |
| Cooking | at the pot, a knife in hand |
| Mending a tent | beside a tent, hammering |
| Carrying stores | a sack from the wagons, crates or barrels to his tent |
| Feeding the animals | a sack from the stores to one of the camp's animals (only where it has some) |
| Foraging | kneeling here and there on the grass past the tents, back with a basket to the pot |
| Washing clothes | kneeling at the water |
| Praying at the shrine | kneeling at it (the pilgrims' camp) |
| Tending the drying racks | at a rack, a knife in hand (the hunters' camp) |

A chore one of whose places the camp lacks is not taken there. Water and wood are the nearest within `ENCAMP.chores.reach` (5) tiles that he walks straight to over dry ground: never across a bridge or round a lake. A chore under way goes on from work into the hour of chores; a meal, the evening, the night or danger calls him from it, and what he held is put down. What he is doing is told on him when you point at him. Guards, hunters and rangers are drawn as soldiers: they kneel at a chore but bear no tool or load.

Each person has a home tent, a work spot and a seat at the fire, all from the seed. They walk at a folk's pace, stop, turn and idle; a person's look comes from the kind's race and his role (`personSprite` for folk; soldiers' sprites for guards and hunters).

**Danger:** a band, a beast or an army near the camp sends its folk to the tents and its guards to the fire (as the estates' workers flee, `fieldDanger`).

## 5. Three ways of living

- **Settled** (charcoal burners, a hermit, refugees): they stay. A settled camp grows (§7).
- **Seasonal** (prospectors, orc hunters, nomads): they stay `ENCAMP.stay` days (20–40), then strike camp and **travel** to a new spot of their ground 30–80 tiles away.
- **Wandering** (merchants, elves, pilgrims, minstrels): they stay 3–8 days, then travel. Pilgrims go from shrine to shrine; merchants from holding to holding along the roads; minstrels from town to town.

**Travelling** (phase 4): a camp that strikes becomes a **party** on the map (a `CampParty extends Party`: its people walking with their carts and pack animals, its guards round them), moving by the router as caravans do. It is seen and can be met, followed, and **attacked**: bands fall on weak ones for their goods, and a lord at war with their people may too. Beaten, they lose goods and people, and may scatter (gone) or limp on. At its new spot it pitches again, tent by tent, as your camp does (`CampSite.pitch`). Today's travellers' camps "move on" by vanishing and appearing elsewhere; until phase 4 they keep doing that, but only while you cannot see them.

## 6. The home rule: living in and going out

One rule for every home with people who go out from it: an encampment's workers, a hideout's bands, a goblin camp's warbands, a beast den's pack.

- A home has **residents**; some are **in** (drawn there, counted in its fight), some are **out** (on the map as a party, or at work nearby).
- **Going out** by the kind's hours and needs: bands out to raid by day and home by night or when hurt; goblin warbands the same (they already shelter by night: `world/goblins.js`); hunting parties of orcs out for a day's hunt with their kill brought back; a beast pack out by its roaming hours (`CAMPS_DESIGN.md` §6.1's table) and back to rest.
- **Coming back:** at their hour, or when hurt, laden or chased. Home, they heal and the home's count grows by them.
- **Born there:** new bands only from hideouts (D10), new packs only at dens, new hunters at the camp.
- **Attacking a home:** you fight those **in**; those out may come back while you fight (late arrivals at the ring's edge, as in any world battle). A home caught at night has fewer awake (the caught-in-camp rule, `CampWake`).

**Dens** (`CAMPS_DESIGN.md` §6, unchanged): wolves, bears, boars, tigers, spiders, scorpions, slimes and griffins get a den on their ground; trolls, sand wyrms and dragons keep their caves.

## 7. Growing into a hamlet

A **settled** camp that thrives grows: refugees, charcoal burners, or a seasonal camp that stayed past its time on good ground.

- Each day a settled camp's population grows by a chance (`ENCAMP.grow.daily`), more with water and a road near, less in danger, none past its kind's most.
- At `ENCAMP.grow.hamlet` (16) people, on ground a hamlet may take (the hamlets' rules: room for its lots, off other holdings' land), it **becomes a hamlet**: a new holding of the realm whose land it is on (or free folk off realm land, as the hamlets made by the generator), its tents replaced by a hamlet's buildings over a few days, its people its first villagers. It leaves the sites list and joins `TOWNS`.
- **You can help:** give refugees food or coin (their page), or clear the bands near them, and they grow faster. A hamlet you helped found remembers you (reputation there).
- The world keeps a cap on hamlets founded this way (`ENCAMP.grow.most`, by world size).

## 8. What you do there

Today's travellers' pages stay (`TravellersCamp`: the wagons, the hiring desk, the campfire with blessing, song, news and rest) and become the encampment's, by its kind's roles: a kind without traders has no Wagons, one without sellswords no hiring. New:
- **Talk to someone** in the camp: a click on a person in sight opens the page at that person's place (the trader at the wagons, the priest at the fire).
- **The hermit's counsel:** insight (Wisdom practice) and the nearest unknown place on your map, once a week.
- **Refugees:** give food or coin (renown, their growth), take some into your band as levies.
- **Jobs** (phase 5): escort a wandering camp to its next spot; hunt the beast that troubles hunters; bring medicine to refugees; find a pilgrim lost on the road. They go through the quest board's `Troubles` service as any cause.
- **Attacking a peaceful camp** is a crime: honour and reputation lost with the realm whose land it is on and the camp's people (their race's realms), as robbing a caravan is.

## 9. Counts (the owner: "at least one for each, scale based on the world")

`ENCAMP.count`: each kind's number at the base world's land (`DENSITY.grow.land`, 32,042 tiles), grown by `(land / base)^pow` with `pow` .5, rounded, **at least one**. A kind whose ground the world lacks (no desert: no nomads) gets none. The bases sum to 13, so a base-sized world has 13 camps, the default Normal world (seed 1, land 3.19 × the base) about 24, near today's 21 travellers' camps. `DENSITY.sites.travelers` gives way to it.

## 10. Code: what exists, what is new

| | What | Where |
|---|---|---|
| `Encampment extends Site` | today's `TravellersCamp`, generalised by kind (`TravellersCamp` stays as an alias; the site type stays `travelers`, so saves load) | `world/encampments.js` (new; `TravellersCamp` moves there from `world/sites.js`) |
| `ENCAMP` | the kinds, roles, counts, schedules, tents, growth | `data/encampments.js` (new) |
| `CampSite` | tents by population: `layout(key, x, y, n, per)`; draw takes the camp's tent count | `world/campsite.js` |
| `CampFolk` | the people in sight: made from the seed, placed by the hour, walking their day | `world/encampments.js` |
| `CampParty extends Party` (phase 4) | a travelling camp | `world/encampments.js` |
| `Home` (phase 2) | the home rule's record on any site with residents (`in`, `out`, the hours) | `world/home.js` (new) |
| `Den extends Cave` (phase 3) | `CAMPS_DESIGN.md` §6 | `world/dens.js` |

## 11. Phases

| | What | Fingerprints that move |
|---|---|---|
| **1** | **Settled encampments with people:** `ENCAMP`, `Encampment` (all ten kinds, replacing the travellers' six), tents by population through `CampSite`, people living their day in sight, counts by area with at least one of each, the hermit's and refugees' pages. Wandering and seasonal camps still move on unseen | worldprint (the sites: their kinds, counts and places) |
| 2 | **The home rule** for hideouts and goblin camps (bands live in and go out), orc hunting parties | W7, W8 |
| 3 | **Dens** (`CAMPS_DESIGN.md` §6) | W7, W8 |
| 4 | **Travelling camps** on the map, attacked by bands and lords; seasonal moves; lords' and caravans' camps on the march (`CAMPS_DESIGN.md` §4) | W7, W8 |
| 5 | **Growth into hamlets**, camp jobs, crimes | W7, W8 |

Your camp as a place (`CAMPS_DESIGN.md` §7) follows phase 4, on the same `CampSite` and people.

## 12. Status

- **A day's schedule and chores: built** (2026-11-29, §4). `CAMP_CHORES`, `ENCAMP.day.parts`, `ENCAMP.chores`, `ENCAMP_ROLES` `chores` and `act` (`data/encampments.js`); `CampChore`, `CampFolk.part`, `chore` (`world/encampments.js`); `personAt` (`gfx/scenedraw.js`: a tool in the hand, a load on the back); `tests/campchores.js`. Not done: your own camp's men (`CampSite.folk`) still stand by the fire and their tents.
- **Round the tents: built** (2026-12-03, §4; the owner: "When unit walking over roofs of the buildings or structure, the sprite get cut-off"). A tent stands whole at its foot on the map, so one walking or seated inside its picture is drawn under it. The camp's people walk round the tents' and pieces' pictures (`CampFolk.blocks`, `path`: a 2 px grid over the camp, `ENCAMP.folk.clear`, `cell`), a goal inside one moved to its side, a seat under one moved round the fire (`CampFolk.seats`, `gap`); `tests/encampments.js`.
- **Phase 1: built** (2026-11-14). `data/encampments.js` (`ENCAMP_KINDS`, `ENCAMP_ROLES`, `ENCAMP`), `world/encampments.js` (`Encampment`, `CampFolk`, `ENCAMP_GROUND`, `encampClear`), `CampSite.layout` and `draw` taking people to a tent; `tests/encampments.js`. On seed 1: 26 camps (merchants 4, prospectors 2, wanderers 2, hunters 4, pilgrims 4, minstrels 2, burners 2, nomads 2, hermit 2, refugees 2).
  - **Phase 1's rest, built 2026-11-14** (the owner: "make that happen"): **a click on one of its people** (`CampDweller`, a world object within your sight; named from their people's names, `FOLK_NAMES`) opens the camp's page at that person's place (`ENCAMP_ROLES` `at`: a trader at the Wagons, a guard at the Sellswords, the cook at the Campfire; a place the camp lacks: the fire), the greeting over it (`say`); the tip gives the name and calling. **Each kind's pieces** (`ENCAMP_KINDS` `props`, `ENCAMP_PROPS`): wagons, carts, crates, barrels, woodpiles, a stall and a shrine from the engine's 16 px models; drying racks of hides and charcoal mounds with thin smoke drawn here (`propPic`, `propSmoke`); laid once from the seed round the tents where the ground lets each stand (`Encampment#props`), and on the camp's page banner. The traders stand by the wares, the drovers about the carts, the burners at their mounds. **Walks to work go by the router** (`Router.travel`, `WAY.folk`, past `ENCAMP.folk.route` tiles): round water and rock; a work spot must be reachable (`Router.reach`). **Their animals** (`beasts`, `ENCAMP.folk.graze`; built 2026-11-14): the prospectors' two pack goats, the nomads' camels and goats, tethered past the tents and grazing round the tether by day, standing by night or with danger near, drawn as the herds are (`critterArt`). **The woodpile** is drawn here, logs stacked with their cut ends out.
  - **Camp art, 2026-11-14** (the owner: "make each object such as barrel etc more detailed", "if they are a cluster then just stack them", "make more tent variety", then "it should be top down view"): every tent and piece is an engine model (`engine/build-camp.js`), at the figures' scale (the owner: "so their portion fit with the unit sprites?": 5 px a metre, a man 8 or 9 px; the tents, the wagon and the stall in 32 px cells, a door a man walks through, a yurt's wall a man high, the tepee tallest; barrels, crates and sacks waist to chest high in 16), drawn by `model.js` in the map's own view like every building: roofs seen from above, fronts below, lit from the upper left, outlined, snowed in the frost. **Ten tent styles:** ridge, bell (a pennant on its pole; its round wall a man high since 2026-12-26, the owner: "check these as well whehther they are realistic enough to have doors or height like this"), tepee (stitched hides, a bundle by its door), yurt (banded felt, a crown ring), pavilion (striped walls, a hipped roof, a pennant), lean-to (a sheet on poles, a bedroll), pup tent, and (the owner, "also please add the tent variety") a marquee (long, two poles and pennants; its walls a man high since 2026-12-26, the owner: "This is not realistic portion and entrance right?"), a wall tent with a porch awning on poles, and a hide hut (a vault of hides). **Each tent its own** by its seed (12 of each style): its size, its door tied open or shut, a porch awning, a painted band or two, a little store yurt beside a yurt, patches on a lean-to, gear before it (a barrel, a crate, sacks, a woodpile, a stump). Each kind has its own (`ENCAMP_KINDS` `tents`: styles, cloth, trim; the first tent in its first style): the orc hunters' hide tepees and yurts, the minstrels' striped pavilions, the nomads' dyed yurts, the refugees' patched lean-tos. Any colour is the engine's nearest of `PX.CAMP_COLOURS`. An army's camp (yours, a lord's by a gate): plain canvas ridge, bell and pup tents, the first, the commander's, a pavilion in its side's colour (`CampArt.army`). **Pieces:** barrels hooped in iron, braced crates, sacks with a coil of rope, logs in stepped rows with a block and axe, a covered wagon, a cart and its load, a market stall striped in the camp's trim, a wayside shrine with candles and flowers, a rack of hides with a skull on its post, a charcoal mound of earth and turf with glowing vents. Barrels, crates, sacks and logs (`ENCAMP_PROPS` `stack`) form one heap per camp, standing on one another (the model's own heights). `gfx/campart.js` `CampArt` asks the engine for them. **Tents near their fire:** an encampment's tents stand within `ENCAMP.tents.rings` (2) rings, spaced to walk between (the owner, "space more": `CAMP_SITE` ring 36 px, 34 px apart, the ring squashed .7 down the screen; every camp, armies' too). A camp whose tents cannot stand there (trees the generator does not see) moves its fire, when first drawn, to the nearest spot within `ENCAMP.ground.r` px where they can, never onto a road (`Encampment#ground`, kept); with none, its people sleep round the fire.
  - Fingerprints: W6–W8 and B2, and the battle suites' cases that begin a game (actorrules, attackrules, battleresolution, battlesetup, aishare's battle), re-recorded: the camps' placement moves the start stream's later draws. With the old placement put back over the rest of the change, every old value holds.
  - **Services as icons, the recruit amount, 2026-11-18** (the owner: "reduce a clicing the area of camp sites ... it seems pointing to the camp tent", "an interactable icons instead for each camp sites ... separated each menu around the actual camp site", "only camps for now, this include recruitable unit, icons when close", "Bring back the recruit unit adjustable amount like I want to hire only 1/10"):
    - No tap answers on a camp's ground any more (`Encampment#pick` none): a tap in it walks you there.
    - Each service has its own icon on the map (`CampSpots`, `CampSpot`, world objects; `campBadge`): its wagons (trade, the stall icon) over its wares, its sellswords or volunteers (hire) over a tent, its fire over the fire. Shown within `ENCAMP.icons.near` px of you and in your sight, at the screen's own size (`css` CSS px, as the holdings' plaques), kept apart and off your hero; drawn after the plaques (`render.js`).
    - Illustrated markers (2026-11-19): the same painted stall, banner and fire artwork as the HUD, inside its forged rim, with a green recruitment plus. Bevel corners remain transparent. Cold artwork is not cached as an empty or pixel marker; ready markers cache at screen DPR, independent of world zoom. Visible service badges take click priority over NPCs and props beneath them, with padding overlap resolved by badge-center distance. The camp ground remains walkable without picking the whole camp. Checks: `campiconart`, `campicons` (including a trader underneath the fire badge).
    - Holdings the same way (2026-11-24; `world/holdspots.js` `HoldSpots`, `data/holdings.js` `HOLD_SPOTS`): a badge for each shop over its building (the market hall and the smithy estates where built, else houses nearest the centre: tavern, stable, barracks), the centre's own badge for the rest. A tap walks there through the gate's checks and opens that place alone (`G.town.only`) or, at the centre, the rest (`G.town.except`). The painter is shared (`encampments.js` `MapBadges`). Check: `holdspots`. Since 2026-12-19 (the owner: "shown when near buildings", "in circle like ui buttons") each badge shows only within `MAP_BADGES.near` px of what it stands over, fading in, round in the HUD buttons' gilt ring; in 3D it no longer jiggles as the camera glides (`wuiSeen`).
    - A badge's building is entered at its door (2026-12-23; `world/lotdoors.js` `LotDoors`, `data/holdings.js` `LOT_DOOR`): the tap walks your hero to the door on its front wall and opens it with him there, not at the wall your army first reaches. Houses and estates the same. Check: `lotdoors`.
    - At the door first (2026-12-28; `LotDoors.stand`, `DoorGround`): he stands before the door itself, at the nearest spot the march stands on and walks out of its lot from (a cart, a stall or a lamp post beside the way no longer sends him beyond them); else past the last thing in the way. A Karn hamlet's yard gate is 16 px wide, walked through to its hall.
    - Sites the same (2026-12-23; `LotDoors.site`, `Site#entry`): a cave, a ruin, a crypt, a shrine, a lair and an outpost are walked to and met at their own entrance (their point, or out from it past what stands there). A travellers' camp has none: it is walked among and its services answer on their badges. The door's rule is the tap's and the walk's alone (`world/march.js` `chaseReach`): a place's reach for all else (the site you left, a raid's leash) is as it was.
    - Round the back to the front (2026-12-23, "Fix the hero getting stuck beside the tent"): a way begun in a wall steps out of it (`battle/route.js` `routeSearch`); a log or boulder hard by a wall is gone round by its free end (`world/march.js` `trunkHold`'s `nav`); a way made again looks ahead the way its guide goes, not the way the army faces (`MarchArmy#corridor`); "still" is his place not moved, and "no way" further off only when he walks no further or has stood `LOT_DOOR.stuck` s (`LotDoors.gap`). Checks: `paths`, `solidprops`, `corridor`, `lotdoors`.
    - A tap on an icon walks you to it and opens that service alone (`Encampment#solo`, `G.siteSolo`; `sites.js showSite`): its window only, Leave its way out. Its people met the same way (`CampFolk.meet`): a trader, the wagons; a sellsword, the hiring. Met any other way (a quest, the dev console) the camp opens whole, as before.
    - The hiring desk (`ui/hiredesk.js`, the barracks' and the camps') has a stepper on every New units and Replenish row: −, the count, +, 1, 5, 10 (those under its most: `RECRUIT_UI.steps`) and Max; its most the willing, your gold and the unit's room; none chosen, its most. Recruit and Refill take that many at that price.
    - Tests: `tests/campicons.js`.
  - **Cloth tents, 2026-11-19** (the owner: "make sure that the tents in camps look like a fabrics, or fabric material. Should look like fabric"):
    - Their cloth is drawn as cloth (`engine/model.js` `clothTexel`, its numbers in `CLOTHT`): panels sewn at seams, sagging between them low on a roof, a crease here and there, the roof lit along its ridge pole, a scalloped hem at its eave, folds and drapes down its walls, mud stains at its foot. Hides are sewn in irregular patches. No courses, speckle, moss or slipped tiles. Every canvas, awning and hide material takes it, so a market's awnings and stalls do too.
    - Their colours stay their own in the shade (`build-camp.js` `ramp`): the dark tones are the cloth's colour deeper and warmer, never a cool grey slate.
    - Their parts: a thin pole with a long pennant (no 2 px post with a cap that read as a chimney); guy ropes and pegs off the ridge, pavilion, pup, marquee and porch tents and the bell; cloth door flaps (`Flap`) in place of wooden doors, except the yurt's; the tepee's three poles crossed out of its smoke hole; the hut a low dome of hides (a round wall knee high under a squat cone) in place of a box; the pavilion's peak a little taller.
    - Kept: each tent's cell, its anchor and its foot on the land, the layout and its door spots, the shadows, and the service icons over their tents. The hut's footprint is now round (0.85 of its old width), and the ground mask moves a pixel or two for the pegs.
    - Not done: a warm glow through the doors at night. Camps have no lamps or window lights to show yet.
    - Tests: `tests/camptents.js`.
  - **Away from the holdings, 2026-11-14** (the owner: "camps are not too close to the holding"): a camp stands 14 tiles at least from every holding (`data/world.js` `SITE_AWAY.travelers`; refugees 10, by the people they fled to: `ENCAMP_KINDS` `away`), was 6; on seed 1 nine camps in ten 15 tiles or more from the nearest (were 8).
