'use strict';
window.ARENA=true;// (the battle screen's own rules, on its own field: tests/harness.js)
// Snapshot baseline reviewed for schema v2: persistent IDs, homogeneous formations, new deployment lanes and source-army links.
// Behavioral assertions below are retained; old category-bucket fingerprints no longer describe this architecture.
// Setup snapshots were captured before extraction. Geometry is fixed only for parity; real HUD measurement is checked too.
// (moved 2026-11-30, on purpose, every case, on Linux Chromium: the owner, "Now rebalance all equipments and make set bonus": the
//  characters on these fields (companions, lords and their men in the game's ordinary gear by tier: world/characters.js) fight with
//  the re-tuned weapons (greatsword 2.5 a tier, warhammer 4 and 2.5, axe 1.8 and 1.6) and armour sets (three pieces of one material
//  worn: data/gear.js GEAR_SETS, core/items.js setMods); your hero's starting kit (a wooden sword) is unchanged. Not re-recorded
//  here: the recorded values are the owner's machine's; to be measured there)
// (moved 2026-11-30 again, on purpose, every case, on Linux Chromium (siege, beasts, tournament and tournament_off had matched): the
//  owner, "Make hero speed in battle less": your hero's speed stat, which each snapshot holds (data/speed.js HERO_SPEED: on foot 39.6,
//  was 50). Checked: with HERO_SPEED {foot:50, ride:50, clock:true} every case gives its value as before. Not re-recorded: to be
//  measured on the owner's machine)
// (moved 2026-12-01, on purpose, field, reinforced, chief_reuse, siege, beasts, deployment_off, narrow and wide, on Linux Chromium
//  (tournament and tournament_off as before): the skill trees redesigned (the owner, "Redesign the skill tree to make more progression and more upgrade choices for all paths ...", doc/PROFICIENCY_DESIGN.md §11c): these hash the world's lords, chieftains and
//  companions whole, their trees spent on the new trees (world/characters.js CLASS_PICK, the cheapest way: core/talents.js pathTo).
//  Checked on battleresolution's field_win, lord_win and lord_loss (each part of their snapshot hashed apart, before and after): only
//  a lord's tree and a captive chieftain's moved, every unit on the field and every lord's other fields as before. Not re-recorded)
// (moved 2026-12-06, on purpose, none for a battle rule, on Linux Chromium: the owner, "Now to improve the layout and variants".
//  Every holding's lots moved (a heart before each gate, three forms for its houses: world/lots.js LOT_HEART, LOT_FORMS;
//  doc/HOLDING_VARIANTS_DESIGN.md §2 "As built"), and these fights begin on that world: what begin draws before the game's number.
//  No battle file changed. Checked: with the layout rules off (the note over EXPECT in tests/worldprint.js) every case gives its
//  recorded value. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's. As measured
//  here, twice the same: field f57459f8, chief_reuse 644af9d9, deployment_off 7b705815, narrow 1ca4e5c1; the rest held)
// (moved again 2026-12-07, on purpose, none for a battle rule, on Linux Chromium: the owner, "Yes, go with your recommendations and
//  build step 1". A walled holding keeps few gates, its other roads are led round the walls and its works' tracks keep clear of
//  them or come in by a postern (step 1 of doc/CASTLE_LAYOUT_DESIGN.md; world/ringroads.js, world/mapplan.js MapPlan#rule, foots),
//  and these fights begin on that world: what begin draws before the game's number. No battle rule changed: battle/worldbattle.js
//  nearestOf only readies a grid no search had readied, where it threw before (tests/nofreeze.js met it); these values are the same
//  with and without it. Checked: with the roads not led (the note over EXPECT in tests/worldprint.js) every case gives the value
//  measured on 2026-12-06, above. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's.
//  As measured here, twice the same: field 28891cfc, chief_reuse a064ef51, deployment_off f8501501, narrow 2cc79c81, wide 88ff4513;
//  every other case gives its recorded value)
// (re-recorded 2026-12-07, on purpose, on Linux Chromium, none for a battle rule. Leave: the owner's "Yes go with 2 but also fix
//  the building slot to attach to the grid", their answer when step 2 was offered together with re-recording these six suites'
//  values; read as leave for both, and told to them so. Re-recorded: its 4 cases that no longer gave the recorded value, each to
//  the value it gives on this world. Two reasons. The moves noted above and not recorded then (the notes since its last record): no
//  case stands where those left it. And this batch's, which moved field, chief_reuse, narrow, wide: every holding's own buildings
//  stand in slots and its roads come in as streets along the grid (world/lots.js LOT_GRID, world/streets.js TownStreets), and these
//  fights begin on that world: what begin draws before the game's number. Step 2 of the castle plans is in the same batch
//  (world/mapplan.js MapPlan#bank, step) and moves none of the world's own fingerprints. No battle rule changed:
//  battle/ringworks.js only keeps men off a gate's tower that is not drawn, at a siege on the map (the check below keeps it, and
//  gives the old values). Checked: with this batch's rules off (the note over EXPECT in tests/worldprint.js) every case gives the
//  value measured on 2026-12-07, above. Measured twice, the same. Each, old to new: field a65e7604 to c2311260; chief_reuse
//  0cabf8f9 to b7626b81; narrow be225691 to a40fe499; wide 0551a8b7 to ad3dec3f. deployment_off gives the recorded value again
//  (moved in the notes above, and back with this world's).)
// (re-recorded 2026-12-07 again, on purpose, on Linux Chromium, none for a battle rule: step 3 of doc/CASTLE_LAYOUT_DESIGN.md.
//  Leave: the owner's "Please complete 3 as well", after the last batch's report told them these six suites' values move with the
//  world (and §9's question 2, answered "Yes, go with your recommendations": the steps that move lots re-record the world's
//  fingerprints); read as leave for these too, and told to them so. Re-recorded: its 5 cases that no longer gave the recorded
//  value, each to the value it gives on this world. The reason: a fort or a castle is laid out by a plan now (world/castleplan.js
//  CastlePlan, data/castleplans.js CASTLE_PLANS): its curtain's box round its keep, its buildings in slots along its walls, its
//  works before its gate, its roads brought round to its one gatehouse; and these fights begin on that world: what begin draws
//  before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.on false every case gives the value recorded
//  before. Measured twice, the same. Each, old to new: field c2311260 to e4f60cc4; chief_reuse b7626b81 to a064ef51; deployment_off
//  f160bded to f750288d; narrow a40fe499 to f70f9e35; wide ad3dec3f to 7827df83.)
// (re-recorded 2026-12-08, on purpose, on Linux Chromium, none for a battle rule: steps 4 and 5 (its first half) of
//  doc/CASTLE_LAYOUT_DESIGN.md. Leave: the owner's "Ok go step 4, 5 and 6" (and section 9's question 2, answered "Yes, go with your
//  recommendations": the steps that move lots re-record the world's fingerprints), read as leave for these too, as for steps 2 and
//  3, and told to them so. Re-recorded: its 4 cases that no longer gave the recorded value, each to the value it gives on this
//  world. The reason: a castle's keep stands in its own walled ward, its way in bent through that ward's gate (world/mapplan.js
//  WardWall), and a fort or a castle takes an arrangement chosen by its land, culture, neighbour and seed (world/castleplan.js
//  CastlePlan.choose: Frosthelm a road fort, Dustfang a horde ring, Tidewatch a water castle); and these fights begin on that
//  world: what begin draws before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.use A alone and inner.on
//  false every case gives the value recorded before. Measured twice, the same. Each, old to new: field e4f60cc4 to 28891cfc;
//  chief_reuse a064ef51 to 644af9d9; narrow f70f9e35 to e9b28759; wide 7827df83 to a6099a07.)
// (re-recorded 2026-12-08 again, on purpose, on Linux Chromium, none for a battle rule: the mountains (doc/MOUNTAINS_DESIGN.md
//  steps 1 to 4) and steps 5 (its second half) and 6 of doc/CASTLE_LAYOUT_DESIGN.md, with their rounds for any world. Leave: the
//  owner's "Go with your recommendations" (the mountains) and "Ok go step 4, 5 and 6", as before, and "Go to the next steps skip
//  full testing for each and test only relevant": one re-record for the batch. Re-recorded: its 4 cases that no longer gave the
//  recorded value, each to the value it gives on this world. The reason: the generator lays a mountain massif with highland about
//  it (world/worldgen.js genMassif, GEN_MOUNT), so the land, its roads and holdings move; a castle's wards may join and a city
//  takes a plan (world/castleplan.js, world/cityplan.js); and these fights begin on that world: what begin draws before the game's
//  number. No battle rule changed. Checked: with battle/terrain.js and battle/worldbattle.js as at the last re-record (2801460: the
//  flyers' skip, openNear and the step off rock taken out) every case gives these same values. Measured twice, the same. rts on
//  seeds 1, 2 and 44 held. Each, old to new: field 28891cfc to a65e7604; deployment_off f750288d to f8501501; narrow e9b28759 to
//  1ca4e5c1; wide a6099a07 to c73f4ff7.)
// (re-recorded 2026-12-09, on purpose, on Linux Chromium, none for a battle rule: step 5c of doc/CASTLE_LAYOUT_DESIGN.md, castles
//  and forts on strong ground with their backs to the cover. Leave: the owner's "Go with your recommendations, and for the layout
//  that has a castle at the edge, normally they have mountains cover their back" and "Go to the next steps skip full testing for
//  each and test only relevant": one re-record for the batch. Re-recorded: its 4 cases that no longer gave the recorded value, each
//  to the value it gives on this world. The reason: the generator moves a castle or fort up to 6 tiles to ground with one side
//  covered by water, rock or a drop (world/worldplace.js placeStrongAll, PLACE_FORT.cover), after the hamlets stand; its plan turns
//  its back to the cover (world/castleplan.js; data/castleplans.js CASTLE_PLANS.cover); roads through a ring are led round it
//  (world/streets.js detour). So holdings, their roads and the land claimed move, and these fights begin on that world. No battle
//  rule changed. Checked: with PLACE_FORT.cover 0 and CASTLE_PLANS.cover off every case gives its value as recorded before.
//  Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: field a65e7604 to 0e8513f4; deployment_off f8501501
//  to f750288d; narrow 1ca4e5c1 to 7fb4e9cd; wide c73f4ff7 to 0551a8b7.)
// (re-recorded 2026-12-10, on purpose, on Linux Chromium, none for a battle rule: the moat as water, wider and all the way round.
//  Leave: the owner's brief of 2026-12-10, "Please check moat, consider them as water and make sure they blend well with water
//  and other tiles. Moat should be wider as well and should completely place around walls (if any)", with these re-records
//  allowed where the moat moves them. Re-recorded: its 5 cases that no longer gave the recorded value, each to the value it gives
//  on this world. The reason: a moated ring's band is 2 tiles now (TOWN_WALL.moat.width) and closed round it (world/mapplan.js
//  MapPlan#ditch, moatWays), so the roads led round it, its posterns (foots) and its works outside (world/lots.js wallBox,
//  estateSpot: a work the band leaves no room for is looked for farther out) move; the tiles, the holdings' lots and the land
//  claimed move (worldprint W1, W3, W4), and these fights begin on that world (you start at Ashford, a moated city). No battle
//  rule changed. Checked: with TOWN_WALL.moat.width 0 every case gives its value as recorded before. Measured twice, the same.
//  rts on seeds 1, 2 and 44 held.
//  Each, old to new: field 0e8513f4 to bd771278; chief_reuse 644af9d9 to 0cabf8f9; deployment_off f750288d to a90bee75;
//  narrow 7fb4e9cd to 2cc79c81; wide 0551a8b7 to ad3dec3f.)
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),t=T,G=t.G,P=t.P,W=t.W;
  // (chief_reuse re-recorded 2026-10-21 S4: story and content systems on named streams, seeded per world and per game (owner accepted once); the estates' sort keys drawn before sorting: begin draws the game's number and places the wild game and the beasts from
  // their own streams, so the shared Math.random this case's world runs on after it goes differently; with the streams switched back
  // to Math.random it is 2aa140f4 as before; the battle's own rules unchanged)
  // (chief_reuse re-recorded 2026-10-19: wild game placed by its woods (be9cb52, 56f7e97) and the wilds' spawns (e5bca02) draw the shared randomness differently, so the reused chief's world differs; the battle's own rules unchanged)
  // (field, reinforced, chief_reuse, siege, beasts, deployment_off, narrow and wide re-recorded 2026-10-21 for supplies (doc/SUPPLY_DESIGN.md
  // §2, world/supply.js): your hero's stamina is your band's, so this fixture's hero at 31 of her stamina is a band at 31/72, and
  // its troops and companion start the battle at that share of their stamina (battle/fatigue.js fatigueInit), not fresh. With the
  // old fatigueInit put back, every case is as recorded: was field 65c78ccc, reinforced 1137fce4, chief_reuse a69d5122, siege 5bbc07b7,
  // beasts 981e3c34, deployment_off 04e59939, narrow 09cd58d9, wide e206f675; the tournament (your hero alone) unchanged)
  // (all 9 re-recorded 2026-11-01, on purpose, at the sweep fix after the night of 2026-10-31. The baseline had stood through every
  //  move since, found commit by commit on the first-parent history (a worktree at each commit): 696de87 the owner's notes of
  //  2026-10-25, f8cfe32 battles open ready for Start Battle (8), 628b397 livelier bodies and fa23bde battles longer (all 9 at
  //  each); then the night's troop tree (data/units.js, races.js, matchups.js, world/holding.js: the kinds, their names and stats)
  //  and the AI march styles (setup.js arrangeMarch, from world/marchstyles.js). Checked: with those four files as at 803bd3a and
  //  march.js marchLayout's style null, every one is 803bd3a's again. Were field 15b927a4, reinforced 32935430, chief_reuse
  //  7ee88816, siege 2638f197, beasts a25047fc, tournament 11b1a925, deployment_off 2b8838b9, narrow 4c20d689, wide 148ae225)
  // (field, reinforced, chief_reuse, siege, beasts, deployment_off, narrow and wide re-recorded 2026-11-01, on purpose, for battle
  //  lanes (the owner: "keep battle lanes"; world/marchstyles.js lanes, march.js marchLayout): your army opens in its march's lanes
  //  (setup.js arrangeMarch, from marchRows(P)), not round the old ring, so your groups start elsewhere; the setup unchanged. Checked:
  //  with march.js and marchstyles.js as before, every one is as before; the tournament (no march) held. Were field 603b995a, reinforced 92c139da, chief_reuse a5a181b4, siege 4638df18, beasts d01f9214, deployment_off 69190168, narrow 3cbb2b2f, wide 6d5328c4)
  // (chief_reuse, deployment_off, field, narrow, siege, wide re-recorded 2026-11-01: unit kits step 2 (the owner, 2026-11-01), the part that moved them RANKS.statsOnly: a rank's stats (+3% damage, health and aim a rank, +2 morale, +2% vigor; the lab's groups rank 2, RANKS.ai) and no skill from a rank (no Brace flanks, no Fire arrows at rank 2). Checked: with RANKS.statsOnly off
  //  (and every other part of step 2 on its own), every one as before. Were field 842a2849, chief_reuse 199f9451, siege 93e5cbc1, deployment_off 1add94b7, narrow 6656bf08, wide eb236445)
  // (chief_reuse, siege, deployment_off, narrow, wide re-recorded 2026-11-05, on purpose: the hamlets (doc/WORLD_DESIGN.md §6.3): the classic world these battles are fought on (world battles, on the map where you
  // stand by Ashford) has its free hamlets, their roads and the lots' mended rules (lots.js: the centres and the ground before each gate
  // kept clear, a new world's estate tracks laid once every holding stands), so the field and the draws before the fight differ;
  // no battle rule changed (the battles of the lab, aishare's, as before). Were chief_reuse 04afd2a9, siege f1fe5f0d, deployment_off ffdac60b, narrow 01a78aa0, wide 7506e649)
  // (all 10 re-recorded 2026-11-07, on purpose, none for a battle rule but the siege's last. Found commit by commit on the first-parent
  //  history (each snapshot's JSON dumped at each commit and compared): 72b3d9a (a fort kind) and 2c86d20 (streets) change what begin draws from the shared Math.random before it draws the game's number
  //  (Rng.game: 2132428552 at 4a3a12b, 2219510241 at 72b3d9a, 2646795988 at 2c86d20), so every named stream starts elsewhere and 'army
  //  ranks' (world/armyranks.js aiRankInit) gives the foe's groups other first ranks (and with them a rank's +2 morale)
  //  (field, siege, deployment_off, narrow at 72b3d9a, and chief_reuse, wide with them at 2c86d20: the foe's mor and mor0); be3a145 (holds near a
  //  foe: more poses) puts more figures in the queue drawn ahead (warm: WARM.q.length 619 to 658, all 10); the siege again at d84458e: a
  //  holding's defenders are built as its garrison (setup.js: a GarrisonParty, the holding's realm and flag, not a BandParty), so they
  //  form up and stand otherwise (their groups' form, files and places, their men's places and morale). Checked: ccaf147 gives every
  //  recorded value and its snapshots differ from d84458e's only in those fields; d84458e^ gives the siege 07a587a3, d84458e 1119b412.
  //  Were field 585d0d85, reinforced 318dd977, chief_reuse b5fd8b39, siege b9e76df9, beasts c7105449, tournament 190c8a8a, deployment_off 6222f11f, narrow 6656bf08, wide f3c1ca9d, tournament_off 6b3997ae)
  // (re-recorded 2026-11-08, on purpose, for Proficiency (doc/PROFICIENCY_DESIGN.md): the owner's new rules change the hero and
  // companions these hold: your hero starts at level 0, a past's head start is a free proficiency (a Veteran's One-Handed 20,
  // power 2), companions start at level 0 with every proficiency 0, and the combo's third blow is a Tree node. And what the
  // records hold: proficiency levels are stored ×9.9 (Leadership 2 is 19.8, the same power), P.xp is the level's progress
  // (practice fills it) and P.burst counts repeats. Checked: with those four rules put back (no free start, level 1, companions
  // at level 1 with their old starts, the third blow at One-Handed 3) battlesetup and aishare are as before, and every other case
  // differs only in those three record fields (a dump of guard, companion_down and lord_losses against f357e21's). f357e21 gives
  // every old value. Were field 7163cefe, reinforced dfcb3006, chief_reuse 5f9f1e72, siege 1119b412, beasts 1f2c3863, tournament
  // 3820a60c, deployment_off c47643c5, narrow 0433a349, wide ad3ea833, tournament_off 99350490.
  // (8 re-recorded 2026-11-08, on purpose (the owner, 2026-11-08: "make each skill tree separated by proficiency", and a level's choice of health, stamina or mana instead of a tree point: your record's tp gone, lvUp and lvPick in its place (these snapshots hold P whole); a companion's, a lord's or a chieftain's trees opened by its proficiencies now, not bought with points (their health, damage and mana by them); a level's health, stamina and mana by your choices; its log line. Checked: with the others choosing no node (and the old Crossroads giving nothing), the old tp, its level's numbers and its line, every one is as before (the old code, the same way, gives the same). Were field 455a202e, reinforced 7120c610, chief_reuse 7c1837f0, siege 7abe9124, beasts 6f847ea1, deployment_off 810c9717, narrow 4ff37a71, wide 1ac8be95)
  // (10 re-recorded 2026-11-08, on purpose (the owner, 2026-11-08: Skyrim's loop, doc/PROFICIENCY_DESIGN.md §11: your level from experience, a skill point a level spent on any tree, no milestone; a node's strength by its proficiency's level; proficiencies' power smaller (profPow) and no top; attributes gone into their bonuses (HERO_BASE your hero's start); pasts at 15 at most; lords and chieftains a point a level): these hash every unit and P whole (its attr, lvUp and lvPick gone), the heroes', companions', lords' and chieftains' numbers and trees; no battle rule changed. No one switch puts the old rules back. Were field 5d9481e9, reinforced 1b5a766c, chief_reuse 5909b490, siege 844a09cf, beasts 84b515d0, tournament e50af6c8, deployment_off 5e4c5d94, narrow 893866e4, wide 494ac770, tournament_off db35d8ec)
  // (8 re-recorded 2026-11-08, on purpose (the owner: "one big circle node tree spans across each proficiency", the round tree, doc/PROFICIENCY_DESIGN.md §11: a bonus node between each two tiers, a node opened by one linked to it learned; lords and chieftains walk the paths to their class's nodes, an active skill first): these hash every unit and P whole, the lords', chieftains' and companions' trees and numbers; no battle rule changed. Were field e109309e, reinforced 0d1dcc0f, chief_reuse 14814963, siege 75dffb38, beasts 0b86da79, deployment_off 9b504b47, narrow 685dfbb7, wide 8a427229)
  // (8 re-recorded 2026-11-09, on purpose (the owner: "add more attribute nodes to each proficiency": two bonus nodes between each two tiers and two past the last, doc/PROFICIENCY_DESIGN.md §11; riders aim at Blade Dash first): the lords' and chieftains' trees and numbers move; no battle rule changed. Were field 036a5f84, reinforced 52b5d69e, chief_reuse ee32e08e, siege 83f8098a, beasts ac6e2f23, deployment_off cbce68f1, narrow d4c606a1, wide d00529eb)
  // (narrow and wide re-recorded 2026-11-13, on purpose, for no battle rule: the owner, "make the area bigger" (a pasture's): the pens
  //  4, 6, 8 tiles a level, grown after the tracks (world/lots.js pensGrow), so more of each herd grazes by Ashford before the fight and
  //  the foe's groups draw other first ranks (world/armyranks.js aiRankInit): the snapshots differ only in four groups' mor and mor0, by
  //  a rank's 2. Checked: with PLOTS_GROW.pasture 4 and PLOTS_AT.pasture lv+1 they are 16b2340a and 8aec0d70 again; the field, the
  //  ground and every other snapshot as before. Were narrow 16b2340a, wide 8aec0d70)
  // (10 re-recorded 2026-11-13, on purpose: the owner, "starting hero power seems too strong", "reduce stats or attributes bonus", "make skill harder to unlock": your hero's numbers lower (data/progression.js HERO_BASE, LEVEL.dmg, a past's bonus), the pasts' origins halved (data/tree.js ORIGINS), a node 60% at its proficiency's 100 (TREE_SCALE.most), and nodes cost by kind and open at a proficiency's level (TREE_COST, TREE_GATE), so the lords' and chieftains' own picks move too. Checked: with those numbers put back (the new tiers and icons kept) every one is as recorded. Was field d648fd7d, reinforced 8d3f7dab, chief_reuse 98eb8343, siege 2590c417, beasts 40504cc8, tournament ed2fa6a3, deployment_off b57f3bb8, narrow 1179a68a, wide 64a89ea0, tournament_off 3c427351)
  // (field, deployment_off, narrow, wide re-recorded 2026-11-14, on purpose, none for a battle rule: the camps where people live (doc/ENCAMPMENTS_DESIGN.md, world/encampments.js) are placed kind by kind from the world's start stream (core/session.js startDraws: Rng 'start'), each its people and its kind's days, so the draws after them (the other sites, the herds, the bands and the beasts) start elsewhere and the world round these fights differs. Checked: with the old travellers' placement put back over everything else of this change (their class, DENSITY's 21 by the road, SITE_GAP 30) every one gives its old value, and W6-W8 and B2 too. Were field ecedd367, deployment_off 85cac74c, narrow 84889402, wide 0152ce04)
  // (field, chief_reuse, narrow, wide re-recorded 2026-11-14, on purpose, none for a battle rule: the owner, “make sure that holdings are not too close to each other (spread out more) and camps are not too close to the holding. Caves, monster lair should be more far away as well”: the holdings about 1.3 times as far apart (world/worldplace.js PLACE_GAP, a hamlet's margin 6, was 3), a camp where people live 14 tiles from every holding (refugees 10), a cave 20 (data/world.js SITE_AWAY, were 6), a hideout 18 from a hamlet (sites.js HIDEOUT_PLACE, was 12) and a monster's lair 352 px from one (WORLD_SCALE.ai.spawn.monsterHold, was 256), so the world round these fights and the start stream's later draws differ. Checked: with those numbers put back every one gives its old value, and W1-W8, B2 and the sums too. Were field 8e111d03, chief_reuse ebc09fbd, narrow a4d7cf8e, wide 34a99264)
  // (field, chief_reuse, deployment_off, narrow, wide re-recorded 2026-11-15, on purpose, none for a battle rule: the owner's "the city not build a bridge" and "the farm tile or pasture tile should not overlap with water": once the roads are laid, a ford by a town, city, castle or fort with a road at both ends is built a bridge (worldplace.js PLACE.fordTown, placeTownBridges) and fields keep a tile from water (lots.js FIELD_SHORE), so the generated world these battles are fought on (its tiles, its fields, the draws its making takes) differs. Proof: PLACE.fordTown 0 and FIELD_SHORE 0 give every case again. Was field a81b1f2b, chief_reuse 4e5a0d85, deployment_off 0c9a8b4c, narrow 16e7cfe2, wide 1206fea8)
  // (re-recorded 2026-11-17, on purpose, none for a battle rule: these fights begin on the generated world, and the lab's generator in
  //  the game moved it: every case here holds at 756bbbc and moves at 6bceba2 ("World generation from height", which touches no battle
  //  file: data/world.js, worldterrain.js, map.js, router.js, worldgen.js, worldmap.js, worldplace.js); the Classic world's land hints
  //  back (c630feb: genLandHints, the League's bay) moved them again. Were: field 13f2ec8b, chief_reuse ebc09fbd, deployment_off ae1bd940, narrow a4d7cf8e, wide e390b084)
  // (re-recorded 2026-11-17 again, on purpose, none for a battle rule: the world these fights begin on moved with the owner's "Go
  //  ahead": the Classic world's northern and Karn peaks and its great river back (7570e2c: worldgen.js genElevHints, genValleyHint,
  //  genValleyCut), outposts off every lot and climbable on each side (3993b56: outposts.js built, climbable), goblin camps seeking
  //  hillsides (3993b56: GOBLINS.warren.share) and the outposts held before the sites are drawn (4651eae: Outposts.hold). Were: field ecedd367, chief_reuse 2e384e05, deployment_off 0c9a8b4c, narrow 049eea2a, wide 34a99264)
  // (re-recorded 2026-11-18, on purpose, none for a battle rule: the world these fights begin on moved with the owner's "sites such as stone
  //  pillar, abandon places, are too close to each other and even too close to the holding": sites kept 14 tiles apart, 8 from any lot and 12
  //  from a holding's centre (data/world.js SITE_SPACE, SITE_AWAY.any), goblin warrens placed first and hideouts trying the wilds first
  //  (world/sites.js), which moves the parties and the save. Were: field 6dba177f, chief_reuse ebc09fbd, deployment_off dd626690, narrow 7b2d1dee, wide 9b2ccb88)
  // (re-recorded 2026-11-19, on purpose, none for a battle rule: two at once: battles at real speed, the owner's "not look like
  //  slow motion ... battle not so fast pace": BATTLE_TEMPO and BATTLE_PACE 1, the battle's own rhythm in data/units.js
  //  BATTLE_RHYTHM (move .54, strike 2.2, shot 3.3, dmg .65, morale .33, tire .33); and the world these fights begin on moved with
  //  the owner's "Buildings should not be spawn at the edge of hills": lots, sites placed in play and outposts off a hill's edge by
  //  a cost, a bandits' camp by one nudged to a clear spot near (data/world.js EDGE_PLACE, holding.js campOffEdge), a moving camp
  //  never back onto its own spot (encampments.js), which moves the parties and the save. Were: field 7817113f, chief_reuse
  //  8d2b334d, deployment_off 2573f600, narrow 44bf9fce, wide 010b65e8)
  // (re-recorded 2026-12-05, on purpose, with the owner's leave ("Ok"), on Linux Chromium, none for a battle rule: the 10 of 10 cases
  //  that stood off their records, each move traced to its commit by measuring every case at the commits between (nothing moved between
  //  them; measured twice at the head, the same). They were off already by the moves written down at the head of this file and left
  //  unrecorded then (2026-11-30 the gear rebalance and your hero's speed, 2026-12-01 the skill trees; measured at 99e306e). Two since.
  //  The backgrounds' smaller starting bonuses (48a2daa "Reduce Ashmark background starting bonuses", in the codex merge cba7e7a,
  //  2026-12-04; data/progression.js, core/session.js): a veteran soldier's damage bonus 0 for 1, free levels One-Handed 6 for 15 and
  //  Leadership 3 for 8, 30 gold for 60, no standing at home; your hero's numbers, in each snapshot that holds them (every case begins a
  //  soldier's game): every case. Crossings kept apart (babc4ed, 2026-12-05; world/worldplace.js placeApart): the world these fights
  //  begin on moved, 74 crossings for 94 and the roads with them: field, chief_reuse, deployment_off, narrow, wide. Were field 6dba177f,
  //  reinforced 462a895a, chief_reuse 4e5a0d85, siege b8b757d7, beasts 47f98170, tournament c37fa4ec, deployment_off b52b1ad0, narrow
  //  a4d7cf8e, wide e390b084, tournament_off fca613b8)
  // (re-recorded 2026-12-10 again, on purpose, on Linux Chromium,
  //  none for a battle rule: walls never on water. Leave: the owner's brief of 2026-12-10, "First, dont spawn holding like this,
  //  wall should never cross the rivers", with these re-records allowed where the rule moves them. Re-recorded: its 4 cases that no
  //  longer gave the recorded value, each to the value it gives on this world. The reason: a walled holding stands where its ring's
  //  room is dry (world/worldplace.js PLACE_DRY: on the classic world Ashford, Saltmere, Brinewatch, Karn Hold, Highmoor and others
  //  move a few tiles), its buildings on its centre's bank (world/lots.js lotBank) and its ring's sides where the line holds no
  //  water (world/mapplan.js dryOff, TOWN_WALL.dryOnly), a band's camp further off a walled one; so the holdings, their roads,
  //  works and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with TOWN_WALL.dryOnly
  //  and PLACE_DRY.on false every case gives its value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held.
  //  Each, old to new: chief_reuse 0cabf8f9 to 644af9d9; deployment_off a90bee75 to 74eb5189; narrow 2cc79c81 to 4b61c4cd; wide
  //  ad3dec3f to c73f4ff7.)
  // (re-recorded 2026-12-11, on purpose, on Linux Chromium, none for a battle rule: the dry rings' follow-ups. Leave: the owner's
  //  "Push and fix" of 2026-12-11, of the note above's brief. Re-recorded: its 5 cases that no longer gave the recorded value, each
  //  to the value it gives on this world. The reason: on the classic world a dry-walled port's harbour stands clear of the wall box
  //  its dry box would have (world/lots.js estateSpot: Brinewatch's and Saltmere's, stranded under their walls before); a work no
  //  track reaches from its gate's roads goes where one reaches a way within its walk (trackReach all: Saltmere's lumber camp,
  //  Oakhurst's lumber camp and quarry, and its fishing port, which found no room before); and a new world's tracks are laid again
  //  once its small things and pens stand, as a load lays them (world/ringroads.js RingRoads.relay: Highmoor's). So the works, the
  //  tracks and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with world/lots.js
  //  and world/ringroads.js as at 5796f35 every case gives its value as recorded there. Measured twice, the same. rts on seeds 1, 2
  //  and 44 held. Each, old to new: field bd771278 to c35a81b0; chief_reuse 644af9d9 to a064ef51; deployment_off 74eb5189 to
  //  c127a905; narrow 4b61c4cd to e9b28759; wide c73f4ff7 to 2607fe2b.)
  // (re-recorded 2026-12-12, on purpose, on Linux Chromium, none for a battle rule: levels in the land (T3 of
  //  doc/CASTLE_LINES_LEVELS_DESIGN.md). Leave: the owner's answer of 2026-12-12 to that design's questions, "the holding or
  //  castles should find the best spots. Or world generation should have that kind of layer", and "Go with recommendations" for its
  //  waves, T3 the one that moves the world; read as leave for these too, and told to them so. Re-recorded: its 5 cases that no
  //  longer gave the recorded value, each to the value it gives on this world. The reason: the generator lays tiered hills in the
  //  land (world/worldgen.js labTiers, GEN_TIERS) and eases roads and fords to ramps (reliefOf, GEN_RELIEF.ramp), so the land, its
  //  rivers, roads and holdings move; castles and forts are sited and planned by the land's steps (world/worldplace.js placeTiers,
  //  world/castleplan.js CastlePlan#levels), and these fights begin on that world. No battle rule changed: battle/ringworks.js
  //  RingWorks#lowAt only keeps a garrison's block off a ring's walk, at a siege on the map. Checked: with GEN_TIERS.on false,
  //  GEN_RELIEF.rampN 0, PLACE_FORT.tier 0, PLACE_TIERS.most 0 and CASTLE_PLANS.fit high, step and spread 0 every case gives its
  //  value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: field c35a81b0 to
  //  52babd34; chief_reuse a064ef51 to b7626b81; deployment_off c127a905 to f750288d; narrow e9b28759 to 4b61c4cd; wide 2607fe2b to
  //  d5339da7.)
  // (re-recorded 2026-12-24, on purpose, on Linux Chromium, none for a battle rule: the streams as one net (the owner, 2026-12-24: "Recheck
  //  small streams/river generation. Make it realistic streams that link to another water sources"; world/worldgen.js genStreams). The world
  //  moves with what was asked, and these fights begin on that world: what begin draws before the game's number. Checked: with
  //  GEN_STREAM.passes 0 and all else of the batch in (the roads' look, heavy men kept from deep water) every case gives its value as
  //  recorded before. Measured twice, the same. Each, old to new: field 52babd34 to bd771278; chief_reuse b7626b81 to a064ef51; deployment_off f750288d to 6b73fa89; narrow 4b61c4cd to 77a91cb5; wide
  //  d5339da7 to c73f4ff7.)
  // (re-recorded 2026-12-25, on purpose, on Linux Chromium, none for a battle rule: bigger stables, pastures and farms, and nothing
  //  built or pitched on a small stream (the owner, 2026-12-25: "Make stable size more bigger and have realistic portions and props used in
  //  stables. Same goes for farm or pasture", "avoid placing camp fire above small streams (overlap), please audit these kind of
  //  misplacement"; world/lots.js STABLE_YARD, data/world.js STREAM_KEEP; the note over EXPECT in tests/worldprint.js). Every holding
  //  with a stable has its yard, a pasture its steading, and the camps, lairs, caves and outposts that stood on a stream stand beside
  //  it: the world moves with what was asked, and these fights begin on that world: what begin draws before the game's number. No
  //  battle file changed. Checked: on the tree before those two (65f2f7f0) with the rest of the batch in (the band camped at the gate)
  //  every case gives its value as recorded before. Measured twice, the same. Each, old to new: field bd771278 to b30aeb9c;
  //  chief_reuse a064ef51 to 644af9d9; deployment_off 6b73fa89 to a90bee75; narrow 77a91cb5 to 04b9d0dd; wide c73f4ff7 to
  //  a6099a07.)
  const expected={field:'b30aeb9c',reinforced:'c11ed4c8'/* (re-recorded 2026-11-01, on purpose: the women lords' titles (data/factions.js LORD_RETITLE: the owner, "change whatever you see fits for now"), your ally's name in the snapshot. Checked: LORD_RETITLE {} gives c403a05b again; the step-2 switches move nothing here. Was c403a05b) */,chief_reuse:'644af9d9'/* (re-recorded 2026-11-08, on purpose: the owner, "player can freely spend based on their preferences": a chieftain spends his trees' points as he likes (world/characters.js autoTree, 32412aa), so the reused chief's tree and numbers differ. Proof: with autoTree off, abaceed and today both give f5524bb4. Was f5524bb4) */,siege:'dba12dda',beasts:'43866eaf'/* (re-recorded: spider stats changed in the balance pass) */,tournament:'028895c9'/* (re-recorded 2026-11-01, on purpose: every bout in the lists is fought in the arena (gfx/tourney.js TourneyArena; the owner: "can you have some small arena battle screen instead of open green field?"), so its field is FIELD_SIZES.tourney (448x256, not today's 960x600), its rows the ring's (92-216, not the measured 40-560), its two fighters 140 px apart in the middle of the ring, the camera closer and B.arena the arena. Proof: tournament_off below (TOURNEY_ARENA.on false, the same seeds) gives 6b3997ae again. Was 6b3997ae) */,tournament_off:'d96a8107',deployment_off:'a90bee75',narrow:'04b9d0dd',wide:'a6099a07'};
  const original={random:Math.random,measure:t.measureField,width:t.BVW,height:t.BVH,deploy:t.BDEPLOY.on,auto:t.BAUTO.on,speed:t.BSPEED.v,guide:t.GUIDE.on,arena:t.TOURNEY_ARENA.on};
  // (fields added since with no part in a fight are held out, 2027-01-02: your wins at the joust, and the two proficiencies of the mini games,
  //  Smithing and Thievery, in every character's table; ui/knackgrow.js. Without them every recorded value stands)
  const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>k!=='joustWins'&&!((k==='smith'||k==='thief')&&x[k]&&x[k].xp!==undefined)).map(k=>[k,stable(x[k])])):x;
  const fingerprint=x=>{let h=2166136261;for(const c of JSON.stringify(stable(x)))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(16).padStart(8,'0')};
  const snapshot=(B,calls,next)=>({width:t.BW,env:B.env,top:B.ftop,bot:B.fbot,obs:B.obs,
    // Legacy setup parity omits the new facing-state field (covered by formationfacing) and group morale (covered by groupmorale).
    groups:Object.fromEntries(Object.entries(B.groups).map(([id,g])=>{const {currentFacing,targetGroupId,targetUnitId,resolve,...prior}=g;return[id,prior]})),
    units:B.units.map(u=>({id:u.id,v:u.v,type:u.type,team:u.team,x:u.x,y:u.y,hp:u.hp,max:u.max,cd:u.cd,hero:u.hero,comp:!!u.comp,face:u.face,grp:u.grp,sx:u.sx,sy:u.sy,s:u.s,
      mor:u.mor,mor0:u.mor0,sta:u.sta,vig:u.vig,role:u.unit.role||'troop',key:u.unit.key,lord:u.lord&&u.lord.id,leader:u.leader&&{type:u.leader.type,team:u.leader.team,name:u.leader.name}})),
    hero:B.hero.id,opts:B.opts,deploy:B.deploy,auto:B.auto,speed:B.speed,paused:B.paused,noMorale:!!B.noMorale,exit:B.exit,cam:B.cam,hx:B.hx,warm:t.WARM.q.length,
    fresh:[B.rings,B.arrows,B.parts,B.floats,B.slashes,B.corpses,B.lost],clock:B.t,kills:B.kills,slain:B.slain,sel:B.sel,mode:G.mode,calls,next});
  try{
    window.__setupMeasure=original.measure;(0,eval)('measureField=()=>({top:40,bot:560})');
    // (tournament_off: the tournament with the arena off, on the tournament's own seeds: today's open field, as recorded before it)
    const cases=['field','reinforced','chief_reuse','siege','beasts','tournament','deployment_off','narrow','wide','tournament_off'];
    // (each case's new game's number, as its world drew it when these values were recorded: tests/kit.js Kit.game)
    const GAMES=[388321074,2038439881,715624285,1101097162,1989637495,183975917,683993336,3681182325,2172618514];
    for(const [at,name] of cases.entries()){Kit.progress('battle setup case',{name});const index=name==='tournament_off'?cases.indexOf('tournament'):at;t.TOURNEY_ARENA.on=name!=='tournament_off';
      Math.random=t.seeded(100+index);Kit.game(GAMES[index]);t.act('begin','soldier');G.quietEvents=true;t.GUIDE.on=false;
      // (the snapshots hold your army's point on the map and the ground under it, fixed here: where a new game left you on the old hand-made map,
      // on the ground there, the road by Ashford's gate)
      P.x=584;P.y=680;t.WM.battleSite=()=>t.battleSiteOf({tx:36,ty:42,t:t.T_ROAD,c:'grass',name:'Road',kinds:[4,4,4,0,4,4,0,0,4],road:{ns:true}});
      P.troops={hum_spear:3,hum_bow:2,hum_mage:1,hum_knight:1};P.comps={brann:{ap:5,role:''},elske:{ap:0,role:''},tavi:{ap:0,role:''}};
      t.compInit('brann').lv=3;t.compInit('elske').hurt=G.day+2;t.compInit('tavi').party=t.asParty({cid:'tavi',troops:['hum_bow'],x:P.x+200,y:P.y,order:'stay'});
      P.hp=23;P.sp=31;P.mp=7;P.morale=64;t.BDEPLOY.on=true;t.BAUTO.on=false;t.BSPEED.v=2;
      (0,eval)('BVW='+ (name==='narrow'?500:name==='wide'?1700:1000)+';BVH=BH');
      let enemies=['militia','militia','archer','orc_shaman','horse'],opts={enemies,tournament:false,deploy:true};
      G.enc={kind:'party',ref:{x:P.x,y:P.y,cool:0},list:enemies,allies:[],foes:[]};
      if(name==='reinforced'){
        const ally=W.lords.find(l=>l.fac==='vale'),enemy=W.lords.find(l=>l.fac==='karn'),helper=W.lords.find(l=>l.fac==='sylvan');
        for(const l of [ally,enemy,helper]){l.inside=null;l.dead=false;l.lv=3;l.xp=0;l.renown=24;l.sk=Object.fromEntries(t.LORD_SK.map(k=>[k,{lv:1,xp:0}]))}
        ally.troops=['hum_spear','hum_bow'];enemy.troops=['dw_clan','dw_xbow'];helper.troops=['elf_glade'];
        enemies=enemy.troops.slice();opts={enemies,tournament:false,lv:2,deploy:true};G.enc={kind:'lord',ref:enemy,list:enemies,allies:[ally],foes:[helper]};
      }else if(name==='chief_reuse'){
        enemies=['militia','chief','archer'];opts={enemies,tournament:false,lv:2};// (his name the one he drew on the old hand-made map, kept so the snapshot holds)
        G.enc={kind:'camp',ref:{ld:{...t.newChief('bandits',4),name:'Rook One-Eye'}},list:enemies,allies:[],foes:[]};
      }else if(name==='siege'){
        const town=t.TOWNS.find(h=>h.owner==='karn'&&h.kind==='town');town.wall=3;enemies=t.garList(town);opts={enemies,tournament:false,lv:4,deploy:true};G.enc={kind:'siege',ref:town,list:enemies,allies:[],foes:[]};
      }else if(name==='beasts'){
        enemies=['troll','dragon','wolf','spider'];opts={enemies,tournament:false,lv:3};G.enc={kind:'monster',ref:{id:'dragon'},list:enemies,allies:[],foes:[]};
      }else if(name.startsWith('tournament')){
        enemies=['chief'];opts={enemies,tournament:true,deploy:true};t.BAUTO.on=true;
      }else if(name==='deployment_off'){t.BDEPLOY.on=false;t.BAUTO.on=true}
      let calls=0;const random=t.seeded(900+index);Math.random=()=>{calls++;return random()};const returned=t.startBattle(opts),B=t.B,used=calls,next=[Math.random(),Math.random(),Math.random()];
      const hash=fingerprint(snapshot(B,used,next));if(expected[name])ok(hash===expected[name],name+' matches independent-group setup snapshot ('+hash+')');else o.push('SNAP '+name+' '+hash);
      ok(returned===undefined&&B.opts===opts&&B.hero===B.units[0]&&B.hero.hp===23*t.FIELD_HP,name+': entry point, options identity and hero health are preserved (at the field\'s scale, FIELD_HP)');
      ok(new Set(B.units.map(u=>u.id)).size===B.units.length&&B.units.every((u,i)=>u.id===i),name+': unit IDs are consecutive and restart per battle');
      ok(B.units.every(u=>u.unit instanceof t.Unit&&u.unit.key===u.type)&&Object.values(B.groups).every(g=>g instanceof t.BattleControl),name+': units and group controls keep their existing models');
      ok(B.units.every(u=>u.y>=B.ftop&&u.y<=B.fbot)&&B.rings.length===0&&B.arrows.length===0&&B.t===0&&!B.over,name+': units start in bounds with fresh transient state');
      if(name.startsWith('tournament'))ok(B.units.length===2&&B.noMorale&&!B.deploy&&!B.auto&&!B.obs.length,'tournaments still exclude the warband, reinforcements, deployment and obstacles');
      else ok(B.units.filter(u=>u.comp).length===1&&B.units.some(u=>u.type==='brann')&&!B.units.some(u=>u.type==='elske'||u.type==='tavi'),name+': only healthy companions in the band spawn');
      if(name==='reinforced')ok(B.units.filter(u=>u.leader).length===3&&B.units.some(u=>u.grp&&B.groups[u.grp].ally),'reinforcements retain their leaders, source links and allied groups');
      if(name==='chief_reuse')ok(B.units.filter(u=>u.type==='chief').length===1&&B.units.find(u=>u.type==='chief').leader,'the camp chief already in the ranks becomes its leader, not a duplicate');
      if(name==='siege')ok(!B.units.find(u=>u.type==='hum_knight').s.charge&&B.units.find(u=>u.team===1).s.hp>t.ST[B.units.find(u=>u.team===1).type].hp,'sieges retain cavalry penalties and enemy-level scaling');
      if(name==='beasts')ok(B.units.filter(u=>u.team===1).every(u=>u.grp&&B.groups[u.grp]),'beasts have homogeneous command groups too');
      if(name==='deployment_off')ok(!B.deploy&&B.auto,'deployment-off and auto-command settings are honored');
      if(name==='narrow'||name==='wide')ok(t.BW===(name==='narrow'?t.FIELD_W.min:t.FIELD_W.max),'field width still clamps at the '+name+' limit');
    }
    (0,eval)('measureField=window.__setupMeasure;BVW='+original.width+';BVH='+original.height);delete window.__setupMeasure;
    G.mode='world';G.modal=false;G.enc={kind:'party',ref:{cool:0},allies:[],foes:[],list:['militia']};t.startBattle({enemies:['militia'],tournament:false});
    ok(t.fieldTop()>=t.FIELD_EDGE.top&&t.fieldBot()<=t.BH-t.FIELD_EDGE.bot&&t.fieldBot()>t.fieldTop(),'real HUD measurement still leaves a valid fighting area');
  }catch(e){o.push('EXC '+e.message+' '+e.stack)}finally{delete t.WM.battleSite;
    Math.random=original.random;if(window.__setupMeasure){(0,eval)('measureField=window.__setupMeasure');delete window.__setupMeasure}
    (0,eval)('BVW='+original.width+';BVH='+original.height);t.BDEPLOY.on=original.deploy;t.BAUTO.on=original.auto;t.BSPEED.v=original.speed;t.GUIDE.on=original.guide;t.TOURNEY_ARENA.on=original.arena;
  }
  const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d);
};
