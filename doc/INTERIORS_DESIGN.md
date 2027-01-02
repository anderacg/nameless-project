# Fights inside: design

**Status:** 2026-11-06: caves, ruins' cellars and hideouts built (`prototype/js/battle/interior.js`, `tests/interiors.js`); siege walls built (§4: `prototype/js/battle/siegeworks.js`, `tests/siegewalls.js`); walls round holdings on the map built (§5: `prototype/js/world/townwalls.js`, `tests/townwalls.js`). 2026-12-03: a siege on the battle test bench (`battle/lab.js` `LabSiegeSetup`, the field `SiegeField`; `tests/labsiege.js`). 2026-12-04: the mouth is always the way out, however narrow (`InteriorSetup#mouth`; a mouth under `EXITS.min` was none). A fight that catches you at its mouth (your scouts seen, guardians woken as you search) is no longer fought inside: on the map, they come out of it (`Interior.on`: no `e.door`; doc/OPEN_FIGHTS_DESIGN.md). The way out is barred (no Leave, no Retreat) only in a hollow's fight or a boss's (`battle/engage.js` `WAY_BARRED`).

**2026-12-10:** one siege battle (the owner: "make sure that the seige is only have one battle version so we dont have to make changes to all"). §4's straight wall on a field of its own is gone, the test bench's siege with it: every siege is the fight on the map at the holding's ring (`doc/HOLDING_VARIANTS_DESIGN.md` §6), the bench's at a real holding (`battle/lab.js` `LabSiegeSetup`). The wall's rules stay (`battle/siegeworks.js` `WallRules`); a siege with no ring is fought on the open field.

**The owner's asks and decisions (2026-11-06):**
1. "Please do the small in caves fighting."
2. Up to 8 of your band go in with you, "yes for now".
3. Hideouts are fought inside too, "with more camp detail".
4. Real siege walls, now.

## 1. What was there

Every battle but caves, ruin guardians, sieges, raids, tournaments and the Battle Lab is fought on the world map. A cave's fight used the ordinary outdoor field made from the land round the cave (no river), with your whole band and nothing of a cave about it.

## 2. Caves and cellars (built)

| Part | As built |
|---|---|
| Ground | `InteriorLayout`: chambers joined by passages, one loop at times, a mouth from the west edge, seeded by the place. Cave ragged, cellars square-cut |
| Size | (2026-11-13; the owner: "Does a cave have variations? Like small cave with 1 room"; "Ok") `INTERIOR.sizes`, `Interior.sizeOf`, by what lairs in it: a hollow (1 chamber, a 512×416 field, 4 go in) for one or two of a lone beast's kind (tiger, bear, griffin); a small cave (2–3, 768×544, 6) for boars; a cave (4–6, 1280×720, 8) for a pack (wolves, spiders, scorpions, slimes); a great cave (7–9 and 1–2 side chambers, 1792×1008, 12) for a troll, a wyrm or a dragon. One in four (by its place) one size larger; the same every visit. A hideout or a den: a cave, always. Tests: cavesizes |
| Rules | Its rock is the battle terrain's rock, so routes, sight, missiles and the ways off the field obey it. The mouth is the only way out |
| Who goes in | The page: up to the size's `men` (4, 6, 8 or 12; companions count), Back and Enter. The rest wait outside and cannot fall |
| Riders | On foot inside |
| Dark | Fog always on, sight × 0.5, the unseen darker |
| Foes | Wait in their chambers until roused (a foe seen within 180 px, or hurt); the strongest deepest, with the chest |
| Look | `InteriorArt`: its own floor, wall faces, stalagmites and bones; a cellar's flags and crates; daylight at the mouth |

## 2a. Explored, not scouted (built 2027-01-01)

The owner: "For dungeons, caves, crypt etc. you dont need to scout anymore, you have to move into a separated map and explore there." (`prototype/js/battle/delve.js`, `tests/delve.js`)

| Part | As built |
|---|---|
| Which | Caves, crypts, ruins' cellars, lairs dug in and dens in ruins. Camps of tents, above ground, keep Scout and Attack |
| The page | Go in, Who goes in. No Scout, no odds; what lairs there only as its tracks tell |
| Calm | You walk where you tap, yours in file behind; arms sheathed; the view follows your hero; nobody of yours starts a fight |
| Noticed | `DELVE.notice`: how near before one asleep or awake notices, less for a quiet band. Then a fight as before; `DELVE.calm` s with none near, calm again |
| To find | The chest (deepest), 1 to 3 things lying about, a ruin's carvings (its plan, and XP) |
| Seen | What you have walked stays drawn, dimmer, and is kept with the place |
| Out | By the mouth. No fight: back on the map, nothing lost. Broken off: no defeat, those left are there still. All beaten: the victory, when you walk out |
| Kept | `site.dv`, in the save, till others move in: nothing is had twice by going in and out |
| Time | The world goes on outside |

In a ruin, guardians lie by the treasure in `DELVE.guard` (62%) of them, settled once (`Ruins#settleGuards`).

## 3. Hideouts and bandit lairs (built)

The owner (2026-11-06): two kinds. A **bandit hideout** is a camp of tents in a ring of stakes (its camp sprite), fought on the map as a camp with your whole band, as before. A **bandit lair** (`HIDEOUT_LAIR.share`, 45% of them, by a hash of the tile: no new draw, never saved) is drawn as a cave's mouth where hills or peaks stand within 3 tiles, else as their dugout, a grassed hump of earth with a log-propped hole, stakes, a fire and the loot before it (`lairhole`, 2026-12-19: it was the mine's head, which the owner took for "a mine or production building"), with the band's banner; it has its own name (Bandit lair, Raider tunnels, Bog raider warren) and is fought inside. Bandits in ruins (a den) are fought in its cellars.

Inside a lair: a cave's shape (in ruins, cellars), with the camp in it: bandits in squads of 3 through the chambers, a palisade across the way in with a gap, tents, bedrolls, a fire in each chamber whose light shows whoever stands in it to both sides, and the chieftain's tent with the plunder in the deepest.

## 4. Siege walls (built; gone 2026-12-10)

**2026-12-10:** this field is gone (one siege battle, the owner: "make sure that the seige is only have one battle version so we dont have to make changes to all"). Its rules (the ram, pitch, ladders, engines, the standard, the cover of merlons and mantlets) are `WallRules`, asked of the ring in the fight on the map (`battle/ringworks.js` `RingWorks`; tests in `tests/ringfight.js`). What follows is how it was.

**2026-12-05:** the holding behind the wall is now its own plan, the one you walk in peace, turned so the gate you camped at faces the field (`doc/SETTLEMENT_DESIGN.md` §4). The table below is the wall's rules, which that keeps.

The assault on a walled holding (palisade, stone or great walls) is fought against its wall, not across an open field. Villages and raids keep the open field (they have no walls).

| Part | As built |
|---|---|
| The wall | Down the field at 0.6 of its width, the holding behind it. A wall-walk raised 1 level (palisade) or 2 (stone, great), its outer face sheer, its inner face sheer but at the stairs |
| Towers | Flanking the gate and along the wall (great walls twice as many), rock |
| The gate | In the middle, shut (rock: no way through, nothing seen through) |
| Ladders | Built in camp (the assault needs them): 3 places where the outer face can be climbed, a man at a time |
| The ram | Built in camp by RAM_DAYS: each of your foot at the gate takes 12 a second from it (palisade 260, stone 480, great 720). Broken, the gate is a way in, and every defender is roused |
| Defenders | Shooters along the wall-walk facing out, foot behind the gate, lords and characters in the yard; they hold their posts till roused (a foe near, one of theirs hurt, the gate broken) |
| Everyone | On foot |
| Rules | The wall is the battle terrain's levels, cliffs and rock: routes, sight (the yard hidden behind the wall), high ground (archers reach farther, blows land harder from above) and the ways off the field obey it |
| Look | `SiegeArt` (improved 2026-11-06, the owner: "improve the sprites in siege"), in the holding's culture (its arena's stone or timber): the wall's sloped foot, a walk of flagstones (a palisade's logs with lit points and a plank walk), merlons each with its face, the inner lip, a soft shadow; towers standing (props sorted with the soldiers: raised tops, crenellated, faces of courses with arrow slits, the holder's banner); a cobbled passage (a palisade's earth); studded doors and a portcullis that crack under the ram, splinters once broken; ladders with rails and rungs; a covered ram on wheels whose head swings as your men work it |

## 5. Walls round holdings on the map (built; off for now)

The owner, 2026-11-06: "remove the walls for now". `TOWN_WALL.on` was false from then until 2026-12-05, when the walls came back in a new look (`doc/FORTIFICATIONS_DESIGN.md` §7 "On the world map as built"; fences are still off). While it was off: no rings, fences, gates or cleared woods on the map, and no "Build a fence" on the estate's page. A holding's wall level still counts (sieges, its defenders, the siege field's wall). The code and `tests/townwalls.js` (which turns it on) stay, so one flag brings them back. Forts, the towns' hall and market and one citadel a realm stay.


The owner (2026-11-06): "make a wall for holding or estates": drawn **and blocking**, the estates **inside the town wall**.

| Part | As built |
|---|---|
| Forts | (the owner, 2026-11-06: "a new fort kind") a small walled post between village and castle (`HOLDING_TYPES.fort`, tier 3, class `Fort` of `Castle`): a palisade at the start (stone at best), its tower and barracks at its heart (cluster `fort`), 40 people, a garrison of 12, stores and no market, its land 12 tiles, the lord's leave to enter (`GATES.fort`: honour 10). On its realm's frontier: on a generated world each realm's village nearest a rival realm's holding is made one (`placeForts`, `PLACE_FORT`: one a realm, two past 8 holdings, 30 tiles apart; no draw, so the rest of the world is as it was); the classic world's five are in its own data (Coldmarch, Frosthelm, Gullhaven, Thistledown, Dustfang). Cities stay far apart (one a realm, its capital, the capitals' spacing); tests: `tests/forts.js` |
| Who | Every holding with walls (palisade, stone or great: `wallOf` > 0): since 2026-11-06 (the owner: "only castle, fort, city should have wall"; one citadel a realm) only castles, cities and forts; towns stand open, their heart a hall and market (`townhall`, was a citadel), and like villages and hamlets may have a fence |
| The ring | An octagon a tile out round its centre, houses, estates and their fields (those within 14 tiles of its own tile). (The owner, 2026-11-06: "make diagonal walls") its corners cut by diagonal stretches, as deep as what it holds allows (each held tile clear of the cut), at most a third of its shorter side; under 2 tiles, square. On the tiles a staircase, two a step, every tile beside the last, so nothing slips through corner to corner; drawn as one sloping wall a step |
| Gates | (matched with the roads, the owner, 2026-11-06) Where a road's own path passes through the ring (from outside, on along it a while if it must, then in), its gate the tile the road steps through by; a ford crossing it too; a tile wider either side; gates within 5 tiles one; a road only running along the wall makes none; none at all: one below the centre. Each gateway drawn over the road: on a stretch across, an arch cut through the wall's face the run's width (the road through it, the doors in it when shut); on a stretch down, the walk bridged over it. Towers either side, at the corners, and on stone every 7 tiles but never within 3 of another or a gate |
| No wall | On water and peaks (already impassable), or a tile another holding's building stands on |
| Blocking | The router's layer (`SHUT` bit 4): every way (`findPath`, the chunk tables, straight lines, road legs over a wall are no way), every walker (`walk`), every march (`wayLand`), your own straight step; whoever stands on a wall as it rises steps off it |
| Look | Standing pieces sorted with the buildings: a stretch across (its walk and merlons over its face), one down (its walk between parapets), towers at the corners, either side of each gate and every 7 tiles of stone; a palisade's stakes and timber towers; in the holding's culture; drawn where you have seen their ground |
| Shut to its foes | (the owner, 2026-11-06, "Yes") While it is besieged (a lord's siege, yours), while an army at war with it marches on it within 16 tiles, or while you, its foe, stand outside its walls that near, its gates shut too: no one passes. Its besiegers camp 3 tiles outside the gate nearest them; riding at it, you are met at that gate. Lifted, the gates open again |
| Fences | (the owner, 2026-11-06: "the wall may be based on the holdings as well, if very poor they may start from none; think it like an upgrade") A wattle fence round a hamlet or village with no walls: drawn and blocking as a wall, but no wall in a fight (no siege, no defender's level). At the start by what it has (its estates' levels and up to 2 by a hash of its place, against 6 for a village and 3.5 for a hamlet: on the classic seed 17 of 25 villages and 5 of 17 hamlets; the poorest none). Later an upgrade: a realm's or the free folk's grows one once it prospers (prosperity 65, a 5% chance a day, 12 timber from its stock); yours you build in its Fortification (30 gold, 12 timber, 2 days), the palisade the step after. Saved (`fe`) once set |
| Woods | (the owner, 2026-11-06: "make them override the forest") Nothing grows along a wall or fence: its line and a tile either side are kept clear on the painter's plan (`TownWall.clearOf`, worldart.js), repainted as a ring is raised or changes (`repaint`) |
| Maps | Walls and fences on the full map (a pixel a piece, by kind) and the minimap (each ring's outline), where you have seen them |
| Saves | The rings never saved: made from the lots |
| Switch | `TOWN_WALL.on` (off in the harness, so the older suites keep the map as it was) |
