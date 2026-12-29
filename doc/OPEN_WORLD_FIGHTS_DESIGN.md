# Fights in the open world

The owner, 2026-11-14: "Why cant we make it like open world game no battle boundary just based on units range etc", then "I want option 2 but just that the fights or unit sprites are only draw when player is near". Option 2 means the fight runs on the world map itself, not in a patch of ground copied out of it.

Status: **phases 1 to 3 built 2026-12-28; phase 4 is next.** Designed 2026-11-14 and put on hold the same day ("I'll stop that new battle for now"); taken up again by the owner on 2026-12-28: "Ok but can we just remove the battle rings concept then, make it like rts game?" §4 says how it was built. It follows doc/OPEN_FIGHTS_DESIGN.md, the first step: the world running on, the fallen holding their loot.

## 1. What changes for the player

- **No edge.** A fight has no area. A man stays in it while a foe is within his reach: his sight, his weapon's range, the morale of those round him. A chase goes as far as the chasers and the chased can run.
- **It ends when no one has a foe near.** When every man of a side is dead, fled or out of reach of every foe for a while, that side is done. Its losses are settled, its men are back on the map as their party, and the fallen lie where they fell (as now).
- **Near you, it is drawn.** Fights are drawn, and fought man by man, only within `OPEN_WORLD.near` of you (your sight and a margin). Farther off, two parties fight as they do today (`world/fights.js`, by numbers), and nothing of them is drawn.
- **More than one fight.** Every fight near you is fought for real, side by side in one live field, as the battle engine's sides already allow (up to eight armies). Walking up to a fight between two others shows it, man by man; you may join a side, or pass by.

## 2. How it is built: one coordinate space, grids that move

Today a fight copies a window of the map into its own space (field px = world px × 6, its corner at the fight's start) and builds its grids for that window: ground, ways, fog, the blood layer. Every man's position, way and goal is in that space, so the window can never move.

Option 2 keeps the battle engine and changes its space:

- **Field px are the world's, × 6, everywhere.** The field's corner is the map's corner, the same for every fight. A man's position, way and goal never need moving, because nothing is copied.
- **Only the grids are windows.** The ground grid (`BattleTerrain`), the ways (`route.js` grids), the fog and the blood layer cover a window round the action, with an origin (`ox`, `oy`, field px). They are caches. When the action nears a window's edge, the window is built again centred on it; no man moves.
- **The field's bounds are the window's.** Every bound check (`BW`, `BH`, `fieldTop`, `fieldBot`) becomes the window's, offset by its origin.

## 3. Phases

1. **Grids with an origin** (refactor; every fingerprint holds). Route grids and `BattleTerrain` carry `ox`/`oy` (0 for every fight as it is), and every cell-to-point conversion goes through one helper (`routeAt`, `tAt`). About 90 conversions in the battle, drawing and UI code.
2. **Fights on the map in the world's own space.** `WorldBattleArea`'s field corner is the map's; its grids cover a window round the fight. The bounds checks become the window's (about 140 uses of `BW` and `BH`). Fields of their own (sieges, raids, camps, caves, tournaments, the Battle Lab) stay as they are, with origin 0.
3. **No edge.** The window follows the action. A man with no foe in reach for `OPEN_WORLD.loose` s leaves the fight; a party whose men come within reach of a fight's joins it. The fight ends when no side has a foe in reach.
4. **The live field and far fights.** One live field round you holds every fight near you. A fight between others that comes within `near` joins it (from `world/fights.js`); one left behind goes back to being fought by numbers. Only the live field's men are drawn.

Each phase has its tests, keeps the old way behind a switch till the last, and the battle and world fingerprints either hold or are re-recorded with the proof that the switch off gives them back.

## 4. As built (2026-12-28, phases 1 to 3)

Code: `battle/fightground.js` (`FightGround`, `FightReach`), `battle/worldbattle.js` (`WorldBattleArea`; every number in `EDGELESS`), `battle/ringworks.js` (a siege's walls). Test: `tests/edgeless.js`.

**One space.** Every fight on the map has the map's own field space: a point is its world px × 6, and the field's corner is the map's. No man, missile, way, mark or order is ever moved to suit the grids. (§2's first idea; keeping each fight's corner at its start would have needed negative coordinates in every grid.)

**The ground is a window** (`FightGround`), whole blocks of 16 cells round everyone in the fight and wherever they are sent.
- When a man or an order comes within `ground.near` (45 px) of its edge, a new window is made, `ground.ahead` (95 px) past them all.
- Cells both windows share are copied; only the rest is read from the map. The work is spread over frames, `ground.ms` (3) a frame. A man about to step off the window has it finished at once.
- It takes the old one's place in one go: the ground, the ways, the blood, the sight. A way already found is still walked.
- A new window's cells are the same as the map read afresh: its walls, houses, trees and water are solid as before.
- It is never wider than `ground.most` (448 cells, about 1195 px of the map). An order farther than that from the rest of the fight stops there.
- A siege's window always holds its whole ring.

**Who is in it** (`FightReach`), looked at every `look` (.5) s.
- A foe is within reach at `foe` (70) px of the map, or as far as his shot or yours carries, or at twice that while one goes for the other.
- One who runs has got away once no foe has been within reach of him for `loose` (5) s, or none at his heels (`press`, 25 px) for `tire` (20) s since he turned to run. Until then he can be chased and cut down, wherever he is.
- A foe broken for good, or withdrawing, runs on; he is gone once he has got away and none of yours sees him (or `gone`, 200 px off). One who may still rally stands there to get his breath, and may come back.
- Those who flee run from the foes nearest them (`flee`), round what is in the way; there is no exit to make for.
- A party joins from the same distance as before (`knows`, `ring`), measured round the men now fighting.

**A chase ends** (2026-12-29, the owner: "the fight would never end if the game keep chasing"; `FightReach#chase`, `held`, `scan`; `EDGELESS.chase`). A runner with a pursuer near him never got away: a beaten foe falling back with your men after him at his own pace, or your withdrawal with the foe on you, stayed open for as long as the chase was kept up.
- One the game leads (a foe, an ally, your own groups on Attack or in an auto fight) goes after a runner, routed or withdrawing, for `chase.t` (8) s, or `chase.far` (90) px of the map from where he took it up. A rider keeps on `chase.cav` (1.5) times as long and as far.
- Then he lets him go, and takes up no runner for `chase.rest` (30) s (`ArmyTactics.local`, asked by every pick of a foe).
- One who has let go holds a runner in the fight only while at his heels (`press`, 25 px), not from `foe` px off. The runner has got away `loose` s later, and the fight closes.
- A shooter still shoots a runner within his shot. One who stands is fought as ever. Game is hunted as before. Men you have ordered yourself go after whom you say, and so does your hero unless the game has the whole fight.
- Test: `tests/chaseend.js`.

**How it ends.**
- One side has nobody left in it, as before.
- The sides part: no foe who stands within `part` (120) px of any of yours for `loose` s. "You have left them behind", and it is a withdrawal, at a withdrawal's cost.
- Where the foe holds a place (a siege's walls, a camp, an outpost, an estate) or your allies fight on, it is `away` (220) px; for a siege from its ring, not from a man deep in it.
- A withdrawal: your men leave together, once every one of them has got away.
- Two sides that no ground joins still disengage (`WORLD_BATTLE.blocked`).
- Coming straight back gains nothing: the foe keeps his losses and yours are kept, as after any withdrawal.
- The wounded stay wounded (2026-12-29; `world/wounds.js`): each man's health goes out with him and comes into the next fight, healing 25% a day. See "Wounds stay too" in `prototype/README.md`.

**What went with the ring:** its line, its circle on the minimap, the dark outside it (doc/RING_CUT_DESIGN.md) and the `separate` choice, the men coming back in from the edge, and the withdrawal ordered by a click past the edge. A click there now sends the men there. An army riding in is marked over its own banner, or at the edge of the view while it is out of it. The view goes anywhere on the map.

Fields of their own (the arena, caves and cellars, tournaments, the Battle Lab) keep their edges.

**Left:** a man late to his place, where the way there is a narrow gap by a house, can stand behind comrades already in theirs and not get through. It was so before: on the road by Millbrook, 5 of 6 stretches tried on the old code, 4 of 6 on this. Not looked into here.

## 5. What phase 4 needs

- `B` is one fight: one hero, one `G.enc`, one settlement. Several fights near each other need their sides, encounters and settlements apart, in one field.
- `FightReach` already finds who is within reach of whom. Splitting its contacts into groups gives the separate fights.
- The window is one box round everyone. Two fights far apart need a window each, or a box over both within `ground.most`.
- A fight between others is still fought by numbers (`world/fights.js`) until you join it; handing one over needs its losses so far given to its men, and back.
