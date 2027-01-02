'use strict';
// Keep the historical campaign-accounting fingerprints independent of live world presentation.
// worldcombat exercises current live rewards, pointer input and completion without a report.
// Snapshot baseline reviewed for schema v2: persistent IDs, homogeneous formations, new deployment lanes and source-army links.
// Behavioral assertions below are retained; old category-bucket fingerprints no longer describe this architecture.
// Outcome fingerprints captured before extraction. No battle frames are simulated: each fixture supplies an explicit field result.
// (moved 2026-11-30, on purpose, every case, on Linux Chromium: the owner, "Now rebalance all equipments and make set bonus": the
//  characters on these fields (companions, lords and their men in the game's ordinary gear by tier: world/characters.js) fight with
//  the re-tuned weapons (greatsword 2.5 a tier, warhammer 4 and 2.5, axe 1.8 and 1.6) and armour sets (three pieces of one material
//  worn: data/gear.js GEAR_SETS, core/items.js setMods); your hero's starting kit (a wooden sword) is unchanged. Not re-recorded
//  here: the recorded values are the owner's machine's; to be measured there)
// (moved 2026-12-06, on purpose, none for a battle rule, on Linux Chromium: the owner, "Now to improve the layout and variants".
//  Every holding's lots moved (a heart before each gate, three forms for its houses: world/lots.js LOT_HEART, LOT_FORMS;
//  doc/HOLDING_VARIANTS_DESIGN.md §2 "As built"), and these fights begin on that world: what begin draws before the game's number.
//  No battle file changed. Checked: with the layout rules off (the note over EXPECT in tests/worldprint.js) every case gives its
//  recorded value. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's. As measured
//  here, twice the same: field_win 8303824e, retreat_caught e3f63805, lord_win f7b87748, auto_win baf80eae, auto_loss 6e0bdecd; the rest held)
// (moved again 2026-12-07, on purpose, none for a battle rule, on Linux Chromium: the owner, "Yes, go with your recommendations and
//  build step 1". A walled holding keeps few gates, its other roads are led round the walls and its works' tracks keep clear of
//  them or come in by a postern (step 1 of doc/CASTLE_LAYOUT_DESIGN.md; world/ringroads.js, world/mapplan.js MapPlan#rule, foots),
//  and these fights begin on that world: what begin draws before the game's number. No battle rule changed: battle/worldbattle.js
//  nearestOf only readies a grid no search had readied, where it threw before (tests/nofreeze.js met it); these values are the same
//  with and without it. Checked: with the roads not led (the note over EXPECT in tests/worldprint.js) every case gives the value
//  measured on 2026-12-06, above. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's.
//  As measured here, twice the same: field_loss cfebfb87, retreat_caught e3f63805, lord_win ddc5a384, monster_win c8e4cb0d,
//  auto_win 19416223, auto_loss 6e0bdecd, auto_resolve b815c99d; every other case gives its recorded value)
// (re-recorded 2026-12-07, on purpose, on Linux Chromium, none for a battle rule. Leave: the owner's "Yes go with 2 but also fix
//  the building slot to attach to the grid", their answer when step 2 was offered together with re-recording these six suites'
//  values; read as leave for both, and told to them so. Re-recorded: its 6 cases that no longer gave the recorded value, each to
//  the value it gives on this world. Two reasons. The moves noted above and not recorded then (the notes since its last record):
//  auto_loss stands where those left it. And this batch's, which moved field_win, retreat_caught, lord_win, auto_win, auto_resolve:
//  every holding's own buildings stand in slots and its roads come in as streets along the grid (world/lots.js LOT_GRID,
//  world/streets.js TownStreets), and these fights begin on that world: what begin draws before the game's number. Step 2 of the
//  castle plans is in the same batch (world/mapplan.js MapPlan#bank, step) and moves none of the world's own fingerprints. No
//  battle rule changed: battle/ringworks.js only keeps men off a gate's tower that is not drawn, at a siege on the map (the check
//  below keeps it, and gives the old values). Checked: with this batch's rules off (the note over EXPECT in tests/worldprint.js)
//  every case gives the value measured on 2026-12-07, above. Measured twice, the same. Each, old to new: field_win 98c9efc2 to
//  9c47c874; retreat_caught 24cdfedb to c1315589; lord_win a3fb8d89 to 0ae62c6e; auto_win b8ae0ea8 to a16dde07; auto_loss 79c3b1d6
//  to 6e0bdecd; auto_resolve 0a6c08bd to acb3e1a3. field_loss, monster_win give the recorded value again (moved in the notes above,
//  and back with this world's).)
// (re-recorded 2026-12-07 again, on purpose, on Linux Chromium, none for a battle rule: step 3 of doc/CASTLE_LAYOUT_DESIGN.md.
//  Leave: the owner's "Please complete 3 as well", after the last batch's report told them these six suites' values move with the
//  world (and §9's question 2, answered "Yes, go with your recommendations": the steps that move lots re-record the world's
//  fingerprints); read as leave for these too, and told to them so. Re-recorded: its 5 cases that no longer gave the recorded
//  value, each to the value it gives on this world. The reason: a fort or a castle is laid out by a plan now (world/castleplan.js
//  CastlePlan, data/castleplans.js CASTLE_PLANS): its curtain's box round its keep, its buildings in slots along its walls, its
//  works before its gate, its roads brought round to its one gatehouse; and these fights begin on that world: what begin draws
//  before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.on false every case gives the value recorded
//  before. Measured twice, the same. Each, old to new: field_win 9c47c874 to 6717ba4c; retreat_caught c1315589 to 98228cb3;
//  lord_win 0ae62c6e to e6c76928; auto_win a16dde07 to eb9953f4; auto_resolve acb3e1a3 to adce5644.)
// (re-recorded 2026-12-08, on purpose, on Linux Chromium, none for a battle rule: steps 4 and 5 (its first half) of
//  doc/CASTLE_LAYOUT_DESIGN.md. Leave: the owner's "Ok go step 4, 5 and 6" (and section 9's question 2, answered "Yes, go with your
//  recommendations": the steps that move lots re-record the world's fingerprints), read as leave for these too, as for steps 2 and
//  3, and told to them so. Re-recorded: its 7 cases that no longer gave the recorded value, each to the value it gives on this
//  world. The reason: a castle's keep stands in its own walled ward, its way in bent through that ward's gate (world/mapplan.js
//  WardWall), and a fort or a castle takes an arrangement chosen by its land, culture, neighbour and seed (world/castleplan.js
//  CastlePlan.choose: Frosthelm a road fort, Dustfang a horde ring, Tidewatch a water castle); and these fights begin on that
//  world: what begin draws before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.use A alone and inner.on
//  false every case gives the value recorded before. Measured twice, the same. Each, old to new: field_win 6717ba4c to df97fabc;
//  field_loss 3c087e14 to cfebfb87; retreat_caught 98228cb3 to e3f63805; lord_win e6c76928 to 9a3d1128; auto_win eb9953f4 to
//  19416223; auto_loss 6e0bdecd to 79c3b1d6; auto_resolve adce5644 to 0a6c08bd.)
// (re-recorded 2026-12-08 again, on purpose, on Linux Chromium, none for a battle rule: the mountains (doc/MOUNTAINS_DESIGN.md
//  steps 1 to 4) and steps 5 (its second half) and 6 of doc/CASTLE_LAYOUT_DESIGN.md, with their rounds for any world. Leave: the
//  owner's "Go with your recommendations" (the mountains) and "Ok go step 4, 5 and 6", as before, and "Go to the next steps skip
//  full testing for each and test only relevant": one re-record for the batch. Re-recorded: its 15 cases that no longer gave the
//  recorded value, each to the value it gives on this world. The reason: the generator lays a mountain massif with highland about
//  it (world/worldgen.js genMassif, GEN_MOUNT), so the land, its roads and holdings move; a castle's wards may join and a city
//  takes a plan (world/castleplan.js, world/cityplan.js); and these fights begin on that world: what begin draws before the game's
//  number. No battle rule changed. Checked: with battle/terrain.js and battle/worldbattle.js as at the last re-record (2801460: the
//  flyers' skip, openNear and the step off rock taken out) every case gives these same values. Measured twice, the same. rts on
//  seeds 1, 2 and 44 held. Each, old to new: field_win df97fabc to efea827c; field_loss cfebfb87 to 0ba470a7; retreat_away 1acdd199
//  to 3a5220b8; retreat_caught e3f63805 to 250cd989; carried_retreat 5cc87e10 to 046dae5f; tournament_win 3549e6a5 to f9640ec5;
//  tournament_loss a23ae9a3 to 8defa227; siege_win f2ace5ba to 04fe1d96; siege_loss d6934e07 to 5bb2c36f; lord_win 9a3d1128 to
//  f369161a; lord_loss d92a33dd to 7cc72e5a; monster_win 477444a1 to a9ce52f9; auto_win 19416223 to 05112b4f; auto_loss 79c3b1d6 to
//  e19c9641; auto_resolve 0a6c08bd to 3655ab31.)
// (re-recorded 2026-12-09, on purpose, on Linux Chromium, none for a battle rule: step 5c of doc/CASTLE_LAYOUT_DESIGN.md, castles
//  and forts on strong ground with their backs to the cover. Leave: the owner's "Go with your recommendations, and for the layout
//  that has a castle at the edge, normally they have mountains cover their back" and "Go to the next steps skip full testing for
//  each and test only relevant": one re-record for the batch. Re-recorded: its 6 cases that no longer gave the recorded value, each
//  to the value it gives on this world. The reason: the generator moves a castle or fort up to 6 tiles to ground with one side
//  covered by water, rock or a drop (world/worldplace.js placeStrongAll, PLACE_FORT.cover), after the hamlets stand; its plan turns
//  its back to the cover (world/castleplan.js; data/castleplans.js CASTLE_PLANS.cover); roads through a ring are led round it
//  (world/streets.js detour). So holdings, their roads and the land claimed move, and these fights begin on that world. No battle
//  rule changed. Checked: with PLACE_FORT.cover 0 and CASTLE_PLANS.cover off every case gives its value as recorded before.
//  Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: field_win efea827c to d98932a6; field_loss 0ba470a7
//  to 33c9d3a0; retreat_caught 250cd989 to 8bb10a19; lord_win f369161a to 474610d6; auto_win 05112b4f to d518ff4b; auto_loss
//  e19c9641 to 5f13f406.)
// (re-recorded 2026-12-10, on purpose, on Linux Chromium, none for a battle rule: the moat as water, wider and all the way round.
//  Leave: the owner's brief of 2026-12-10, "Please check moat, consider them as water and make sure they blend well with water
//  and other tiles. Moat should be wider as well and should completely place around walls (if any)", with these re-records
//  allowed where the moat moves them. Re-recorded: its 4 cases that no longer gave the recorded value, each to the value it gives
//  on this world. The reason: a moated ring's band is 2 tiles now (TOWN_WALL.moat.width) and closed round it (world/mapplan.js
//  MapPlan#ditch, moatWays), so the roads led round it, its posterns (foots) and its works outside (world/lots.js wallBox,
//  estateSpot: a work the band leaves no room for is looked for farther out) move; the tiles, the holdings' lots and the land
//  claimed move (worldprint W1, W3, W4), and these fights begin on that world (you start at Ashford, a moated city). No battle
//  rule changed. Checked: with TOWN_WALL.moat.width 0 every case gives its value as recorded before. Measured twice, the same.
//  rts on seeds 1, 2 and 44 held.
//  Each, old to new: field_win d98932a6 to 9d585dfe; field_loss 33c9d3a0 to 0ba470a7; retreat_caught 8bb10a19 to
//  207c2059; lord_win 474610d6 to ff2aed4f.)
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),t=T,G=t.G,P=t.P,W=t.W,originalRandom=Math.random,live0=t.WorldCombat.live,measure0=t.measureField,view0=[t.BVW,t.BVH];
  // (monster_win re-recorded 2026-10-21 S4: story and content systems on named streams, seeded per world and per game (owner accepted once); the estates' sort keys drawn before sorting: a beast's loot is rolled on the 'monsters' stream (world/monsters.js
  // monsterLoot), not Math.random; with the streams switched back to Math.random it is c95d35c7 as before, and every other case is
  // unchanged)
  // (re-recorded 2026-10-19: a new skill, Woodcraft (6b911d6), in every character's skill table, which these snapshots hold; with it taken out every one matches as before: the battle's behaviour unchanged)
  // (the ten field cases re-recorded 2026-10-21 for supplies (doc/SUPPLY_DESIGN.md §2, world/supply.js): your hero's stamina is your
  // band's (P.sp, which the snapshot holds), so this fixture's hero at 30 of hers is a band at 30/72: its troops start the battle at
  // that share (battle/fatigue.js fatigueInit), and after it the band's stamina is the average its side still standing ended with
  // (fieldStaminaBack), not your hero's 12. With those two put back as they were, every case is as recorded: was field_win 095840fd, field_loss
  // dfbba318, retreat_away c2c81503, retreat_caught 9102b338, carried_retreat fbddc708, siege_win 5496f267, siege_loss 8677d140,
  // lord_win 1883f361, lord_loss 0c5560f7, monster_win 1744f530; the tournaments and the auto-resolved fights unchanged)
  // (the four defeat cases re-recorded 2026-10-22, on purpose: beaten, you wake at the nearest friendly holding's gate spot (world.js gateSpot:
  // never water or a lot) instead of 24 px below its point. With that line put back they are as before: was field_loss f3feadff, siege_loss a05dc589, lord_loss e8d3f300, auto_loss c67be098.
  // On the generated world (REC) every case re-recorded the same day: a new game starts at the gate spot too (the play-test's
  // spawn fix), so every world battle here begins from another point; was field_win 71fef104, field_loss 33c63e52, retreat_away 249b5402, retreat_caught 2ccb4f6b, carried_retreat 1843af89, tournament_win 7d9254c0, tournament_loss 008c9530, siege_win 2ecb0423, siege_loss 35e26cb8, lord_win fdd09868, lord_loss b686fa28, monster_win f103fcac, auto_win 32ebc6c8, auto_loss 15c791d8, auto_resolve 6ca68a22.)
  // (re-recorded 2026-10-22, on purpose, for item categories (doc/ITEMS_DESIGN.md): every snapshot holds P whole (as your army's source),
  // and your gear now has its quiver slot (P.gear.quiver: data/monsters.js EQUIP); the fixtures' 30 arrows are a hunter's quiver now (30
  // shots); the loot window by category (its heads, the bag's used / size, a good's line its category); a beaten lord's and chieftain's
  // purse of valuables (world/captives.js spoilsWon). Checked: with the quiver slot left out of EQUIP, arrows and bolts items again, the
  // hero's ammunition as before (combat.js ammoOf, haveAmmo, the arrows taken from the bag, gathered after a win; no quiver's shots in the
  // stats) and the starting arrows put back, the loot window and the goods' loot line as before and no valuables, every case is as it was,
  // the generated world's too (REC: was field_win f2cfb06a, field_loss 0a370c86, retreat_away 7db51a1b, retreat_caught 3fc9c439,
  // carried_retreat ec2e41fc, tournament_win 3e71de67, tournament_loss b33918e3, siege_win e1464782, siege_loss 56b03238, lord_win
  // 5b5044be, lord_loss 477adf53, monster_win 29a47cc3, auto_win 181f4419, auto_loss 743570d1, auto_resolve 07999931). Was field_win
  // 523fac16, field_loss e4336b5e, retreat_away a840d970, retreat_caught 09ec5ce9, carried_retreat 08e292c1, tournament_win 92b90207,
  // tournament_loss 5ec88907, siege_win 80306dc2, siege_loss f4d44ad0, lord_win 17a8e3f0, lord_loss dac2841d, monster_win 45e897e7,
  // auto_win ce5dbf85, auto_loss 7cb76bed, auto_resolve e4ba3c51)
  // (the outcomes hold the world round you: the holdings near you, the way a retreat or a defeat takes you. The generated classic
  // world's own, recorded with G1-G8 (doc/WORLD_DESIGN.md §15.2: wave 3's last merge, 2026-10-22), now W1-W8; the old hand-made
  // map's own set went with the map, D49)
  // (REC re-recorded 2026-10-22: each case's battle is fought where the test's band stands on the generated world, and the
  //  ground there moved with K's roads and lots (1f40a5a: the first to fail; cbc36ad and 82a3aa7 pass), M's crossings and O's
  //  climates; the old map's set held through all of them, so the battle code is unchanged)
  // (REC's field_win, lord_win, auto_win and auto_resolve re-recorded 2026-10-22 (agent U): the generated classic seed now
  //  starts with its land's bands and beasts (data/world.js DENSITY.grow), so begin draws more before these battles; with it held
  //  at today's counts all four are as before; the old map's set held. Were field_win 0fefb0ff, lord_win 2e03cb6d, auto_win
  //  24e7d393, auto_resolve 95b686b5)
  // (field_win, lord_win, monster_win, auto_win and auto_resolve re-recorded 2026-10-22: agent S's clearings, estate tracks and
  //  farther estates move the generated world round the test's band (worldprint's G1-G8); with those rules off all fifteen as
  //  before, and the old map's set held. Were field_win 0fefb0ff, lord_win 2e03cb6d, monster_win 9d5eedba, auto_win 24e7d393,
  //  auto_resolve 95b686b5)
  // (field_win, lord_win, auto_win and auto_resolve re-recorded 2026-10-22, the owner's fifth play-test (agent R: the desert's
  //  water, springs, ponds and oases, worldgen.js): the generated world moves, and with it begin's draws and the ground of those
  //  battles; with those rules off all four as before (were 0fefb0ff, 2e03cb6d, 24e7d393, 95b686b5); the old map's set held)
  // (REC measured together 2026-10-22 at the merge of agents S and R (each proved its own rules off above): field_win,
  //  lord_win, monster_win and auto_resolve moved; the old map's set held)
  // (field_win, lord_win, auto_resolve measured together 2026-10-22 at the merge of agents R (the generator's water: no desert rain, terminal lakes, springs, ponds and oases), S (estate tracks, forest clearings, estates farther out, oases drawing holdings, stage 7 regrown, roads round ponds) and U (the camps grown with the land, port piers preferring the sea) on main 880b6e7; each agent proved its own rules off give the values before)
  // (field_win, lord_win and auto_resolve re-recorded 2026-10-23, on purpose, the owner's play-test of 2026-10-22 (agent GP:
  //  tests/worldprint.js W1-W8): the generated world moves round the test's band, and begin's draws with its sites; with those
  //  rules off all fifteen as before. Were field_win cc925db3, lord_win 4e076fb6, auto_resolve 3c3fb1e1)
  // (field_win, lord_win, auto_win and auto_resolve re-recorded 2026-10-23, on purpose, the building redesign's stage 3 (agent S3:
  //  tests/worldprint.js W1-W8): the towns laid out again with the models at the owner's scale, the sites placed round them, so
  //  begin's draws and the ground round the test's band move. Were field_win 0fefb0ff, lord_win a1085682, auto_win c7c4f547,
  //  auto_resolve d71be2ba)
  // (field_win, auto_win and auto_resolve re-recorded 2026-10-23, on purpose, the owner's hideouts deep in the wilds (agent HO:
  //  tests/worldprint.js W6-W8, B2): 30 hideouts on the wild land (was 61 by the land), so begin's draws for its sites move, and
  //  with them what follows before these battles; with every hideout rule off, and with only their placement and count off, all
  //  fifteen as before. Were field_win 05ff26eb, auto_win 4664c7e8, auto_resolve f0b30b40)
  // (field_win, lord_win and auto_win re-recorded 2026-10-23, on purpose, workplaces where they make sense (agent EW: tests/
  //  worldprint.js W1, W3-W8, B2): the holdings' mines, quarries, lumber camps and farms where their land suits them, and the
  //  pastures' herds by their land, so begin's draws and the ground round the test's band move; with the new rules off all fifteen
  //  as before. Were field_win 0fefb0ff, lord_win 4e076fb6, auto_win 24e7d393)
  // (all 15 re-recorded 2026-11-01, on purpose, at the sweep fix after the night of 2026-10-31. The baseline (its last values at
  //  53735b6) had stood through every move since, found commit by commit on the first-parent history (a worktree at each commit):
  //  696de87 the owner's notes of 2026-10-25 (12), f8cfe32 Start Battle (10), 322d202 a codex merge (1), bebc14a, 25edbde, 25d1406
  //  captivity (4, 2, 4), 46be83f the Nobody (15), 7abcc4c the glades (3), 58ed321 spoils by performance (4), f8c7c00 world battles
  //  on in the tests (10), 454af04, 72cbebc ranks (15, 4), 684c861 the journal's lines (3), fa23bde battles longer (7), 803bd3a
  //  whole units (1); then the night's troop tree (data/units.js, races.js, matchups.js, world/holding.js: the kinds, their names
  //  and stats) and the AI march styles (setup.js arrangeMarch, from world/marchstyles.js). Checked: with those four files as at
  //  803bd3a and march.js marchLayout's style null, every one is 803bd3a's again. Were field_win 05ff26eb, field_loss 56b1108c,
  //  retreat_away f8f6004f, retreat_caught 630f1c46, carried_retreat accd790c, tournament_win 8932be2e, tournament_loss cde78eef,
  //  siege_win edd807d9, siege_loss 36304164, lord_win 7cac52e8, lord_loss 58646d0e, monster_win 9d5eedba, auto_win 72a77fe4,
  //  auto_loss b0ae7cc2, auto_resolve 8f1a81fe)
  // (re-recorded 2026-11-01, gender (the owner: "the people in the world should have gender"): lord_win's lord is Thane Borka, a
  // woman, so its result says her and hers (ransom her, her part in the fight, her purse); auto_win's chief has a woman's name, her
  // purse. Text only: with every person a man (genderOf forced to 'm') both are as before. Were lord_win 984fae65, auto_win c90c8ea8)
  // (field_win, field_loss, retreat_away, retreat_caught, carried_retreat, tournament_win, tournament_loss, lord_win, lord_loss, monster_win, auto_win, auto_loss, auto_resolve re-recorded 2026-11-05, on purpose: the hamlets (doc/WORLD_DESIGN.md §6.3): the classic world these battles are fought on (world battles, on the map where you
  // stand by Ashford) has its free hamlets, their roads and the lots' mended rules (lots.js: the centres and the ground before each gate
  // kept clear, a new world's estate tracks laid once every holding stands), so the field and the draws before the fight differ;
  // no battle rule changed (the battles of the lab, aishare's, as before). siege_win and siege_loss, off before this, left as they were. Were field_win a6002882, field_loss ffa53337, retreat_away b00e42d4, retreat_caught 205b5b25, carried_retreat befae6bb, tournament_win 36830c27, tournament_loss 2ec988b5, lord_win cd015b2d, lord_loss 1e1cfb2c, monster_win 4eb2a5e4, auto_win 898c54ea, auto_loss fa314871, auto_resolve 2b289a89)
  // (field_win, field_loss, retreat_away, retreat_caught, carried_retreat, tournament_win, tournament_loss, lord_win, lord_loss, monster_win, auto_win, auto_loss, auto_resolve re-recorded 2026-11-05, on purpose: the humble start and the gates (doc/START_AND_GATES_DESIGN.md): the player
  // record in each outcome keeps where you began and your passes (P.home, P.passes, P.gateBan). Proof: without those three fields
  // every case as before. siege_win and siege_loss, off before this, left as they were. Were field_win 0d37e688, field_loss aa260156, retreat_away 4867ec61, retreat_caught 5c51db9e, carried_retreat 707eba56, tournament_win 1bbf7cc2, tournament_loss 5a36a1f2, lord_win 721eb73a, lord_loss 4394b737, monster_win 8955f5bd, auto_win 5fc239d6, auto_loss b242ccf5, auto_resolve c403e375)
  // (all 15 re-recorded 2026-11-07, on purpose, none for a battle rule. Found commit by commit on the first-parent history (each
  //  snapshot's JSON dumped at each commit and compared): 72b3d9a (a fort kind) puts the forts among the holdings (towns: the list,
  //  names and garrisons) and, with 2c86d20 (streets; field_win, lord_win, auto_win, auto_loss, auto_resolve), changes what begin
  //  draws from the shared Math.random before the game's number (Rng.game), so the named streams start elsewhere: the bands' ranks
  //  ('army ranks'), a beaten chief's purse and the spoils. 4a3a12b gives the 13 others as recorded, its snapshots differing from
  //  d84458e's only in those fields. siege_win and siege_loss had been the runner's window's own: the siege field was laid out from
  //  the screen (BVW and the HUD's measured field, never pinned here), so dbcb1a6 gives 9b288156 and b5858ba5 in an 800 x 600 or
  //  1024 x 768 window and 1bac9edc, 2b9f1fc8 in a 1280 x 720 one; now pinned as battlesetup pins them (measureField 40..560, BVW
  //  1000), and 800 x 600 and 1280 x 720 give the same, the 13 others as without the pin. Were field_win d1dd9289, field_loss e14c52c9, retreat_away 55ca8d9a, retreat_caught c321881b, carried_retreat b213c483, tournament_win 702de509, tournament_loss 30f4e713, siege_win 9b288156, siege_loss b5858ba5, lord_win 10888265, lord_loss e7da89b6, monster_win 2c6467d6, auto_win a86259d3, auto_loss 0a818530, auto_resolve 602d1af8)
  // (re-recorded 2026-11-08, on purpose, for Proficiency (doc/PROFICIENCY_DESIGN.md): every snapshot holds P whole, and the
  // owner's new rules change it: your hero starts at level 0, a past's head start is a free proficiency (P.sk0; a Veteran's
  // One-Handed 20), a won or lost battle's reward is practice (your weapon, Leadership, Tactics) that fills your level,
  // proficiency levels are stored ×9.9 (the same power), P.xp is the level's progress and P.burst counts repeats. f357e21 gives
  // every old value. Were field_win c5acbb5e, field_loss cb3eda21, retreat_away ccea1e61, retreat_caught d35b072c,
  // carried_retreat e4a205b6, tournament_win fd77ee8e, tournament_loss eb9d8e3c, siege_win 47b27e75, siege_loss 5a66d4cf,
  // lord_win 0ce9187e, lord_loss 03144917, monster_win aa3470a7, auto_win 26124fc9, auto_loss 391d6f2b, auto_resolve 08b98dd6.)
  // (field_win, field_loss, retreat_away, retreat_caught, carried_retreat, tournament_win, siege_win, siege_loss, lord_win, lord_loss, monster_win, auto_win, auto_loss, auto_resolve re-recorded 2026-11-08, on purpose (the owner, 2026-11-08, "proficiency increase too fast": a level of a proficiency takes 2.5 times the practice (data/progression.js PROF xp0, xpUp), and these hash every unit, your hero's and companions' proficiencies among them; the rules unchanged. Checked: with PROF xp0 4, xpUp .145 every one is as before. Were field_win dd48314b, field_loss 8b4d9b71, retreat_away e0876034, retreat_caught 9663e62f, carried_retreat e6378a9b, tournament_win d42c9534, siege_win 911695ee, siege_loss 6a3f2fca, lord_win cc8a1082, lord_loss e23c1aef, monster_win 1903c0d0, auto_win 0795711b, auto_loss 8b140833, auto_resolve 399e4bae)
  // (15 re-recorded 2026-11-08, on purpose (the owner, 2026-11-08: "make each skill tree separated by proficiency", and a level's choice of health, stamina or mana instead of a tree point: your record's tp gone, lvUp and lvPick in its place (these snapshots hold P whole); a companion's, a lord's or a chieftain's trees opened by its proficiencies now, not bought with points (their health, damage and mana by them); a level's health, stamina and mana by your choices; its log line. Checked: with the others choosing no node (and the old Crossroads giving nothing), the old tp, its level's numbers and its line, every one is as before (the old code, the same way, gives the same). Were field_win 0335f7c2, field_loss 338fba2c, retreat_away b7ced292, retreat_caught fef7b25d, carried_retreat 744d73ef, tournament_win 2c48d0ba, tournament_loss f3054e47, siege_win 1045c81b, siege_loss ba9230aa, lord_win ff6c9481, lord_loss 6deb75a3, monster_win e3835149, auto_win 62278456, auto_loss 56125363, auto_resolve 1b516539)
  // (15 re-recorded 2026-11-08, on purpose (the owner, 2026-11-08: Skyrim's loop, doc/PROFICIENCY_DESIGN.md §11: your level from experience, a skill point a level spent on any tree, no milestone; a node's strength by its proficiency's level; proficiencies' power smaller (profPow) and no top; attributes gone into their bonuses (HERO_BASE your hero's start); pasts at 15 at most; lords and chieftains a point a level): these hash every unit and P whole (its attr, lvUp and lvPick gone), the heroes', companions', lords' and chieftains' numbers and trees; no battle rule changed. No one switch puts the old rules back. Were field_win 496fab02, field_loss 6e4337fc, retreat_away d12e32ec, retreat_caught 84b5e189, carried_retreat 495a6c23, tournament_win 5a914b22, tournament_loss 18f41c91, siege_win 1c25ed99, siege_loss 25a7d53c, lord_win 89445ce1, lord_loss 456b70ad, monster_win c3459225, auto_win 941f3478, auto_loss 9e9ee5a7, auto_resolve 420115b3)
  // (8 re-recorded 2026-11-08, on purpose (the owner: "one big circle node tree spans across each proficiency", the round tree, doc/PROFICIENCY_DESIGN.md §11: a bonus node between each two tiers, a node opened by one linked to it learned; lords and chieftains walk the paths to their class's nodes, an active skill first): these hash every unit and P whole, the lords', chieftains' and companions' trees and numbers; no battle rule changed. Were field_win 0b3b4a5d, field_loss e564e326, retreat_away 0985c42d, retreat_caught 25e74ac7, carried_retreat 2a745f09, lord_win d4899139, lord_loss f4d51957, auto_loss 9431702e)
  // (2 re-recorded 2026-11-09, on purpose (the owner: "add more attribute nodes to each proficiency": two bonus nodes between each two tiers and two past the last, doc/PROFICIENCY_DESIGN.md §11; riders aim at Blade Dash first): the lords' and chieftains' trees and numbers move; no battle rule changed. Were lord_win 5a9ce3c0, lord_loss 800260dc)
  // (field_win, lord_win, monster_win, auto_win and auto_resolve re-recorded 2026-11-10, on purpose: the owner, "Can we avoid using
  // • on all message?": the loot window's and the log's separators commas now (fcc1256), and these five snapshots hold
  // that text (the window's html, the messages); no number, no random draw changed. Proof: 442584c (the commit before) gives the old
  // values. Were field_win e650ed34, lord_win f1146460, monster_win 5203b3a1, auto_win 6c4974c0, auto_resolve 8ddda8c5)
// (field_win, lord_win, monster_win, auto_win and auto_resolve re-recorded 2026-11-12: the illustrated item and HUD icons (ui/icons.js,
//  merged from origin/codex, cd4ec51) draw the victory windows' spoils with their pictures, so the panel's HTML in the snapshot moved; the
//  outcome without it is the same in all fifteen cases at the merge base and now (checked: snapshot less html, hashed both ways). Were field_win 92cf7e73, lord_win 432d4a2a, monster_win f126c02c, auto_win bf32a4fd, auto_resolve 0a5a015f)
  // (15 re-recorded 2026-11-13, on purpose: the owner, "starting hero power seems too strong", "reduce stats or attributes bonus", "make skill harder to unlock": your hero's numbers lower (data/progression.js HERO_BASE, LEVEL.dmg, a past's bonus), the pasts' origins halved (data/tree.js ORIGINS), a node 60% at its proficiency's 100 (TREE_SCALE.most), and nodes cost by kind and open at a proficiency's level (TREE_COST, TREE_GATE), so the lords' and chieftains' own picks move too. Checked: with those numbers put back (the new tiers and icons kept) every one is as recorded. Was field_win 496bc3c5, field_loss 84ebd2f4, retreat_away 9d7965d0, retreat_caught e53ea2bb, carried_retreat 0cd0e21e, tournament_win 6c5c1f26, tournament_loss 5eb5a9d3, siege_win 1b65dd44, siege_loss 70161d4d, lord_win 46d01383, lord_loss a813a78c, monster_win 94a4c86d, auto_win bb0d07c4, auto_loss 82c66c62, auto_resolve 63575abb)
  // (field_win, field_loss, retreat_caught, lord_win, monster_win, auto_win, auto_resolve re-recorded 2026-11-14, on purpose, none for a battle rule: the camps where people live (doc/ENCAMPMENTS_DESIGN.md, world/encampments.js) are placed kind by kind from the world's start stream (core/session.js startDraws: Rng 'start'), each its people and its kind's days, so the draws after them (the other sites, the herds, the bands and the beasts) start elsewhere and the world round these fights differs. Checked: with the old travellers' placement put back over everything else of this change (their class, DENSITY's 21 by the road, SITE_GAP 30) every one gives its old value, and W6-W8 and B2 too. Were field_win 055f7e4b, field_loss 6c2c29d5, retreat_caught 4f56fd92, lord_win 44e92473, monster_win 521cb538, auto_win 81adf097, auto_resolve 2abad3ca)
  // (field_win, field_loss, retreat_away, retreat_caught, carried_retreat, tournament_win, tournament_loss, siege_win, siege_loss, lord_win, lord_loss, monster_win, auto_win, auto_loss, auto_resolve re-recorded 2026-11-14, on purpose, none for a battle rule: the owner, “make sure that holdings are not too close to each other (spread out more) and camps are not too close to the holding. Caves, monster lair should be more far away as well”: the holdings about 1.3 times as far apart (world/worldplace.js PLACE_GAP, a hamlet's margin 6, was 3), a camp where people live 14 tiles from every holding (refugees 10), a cave 20 (data/world.js SITE_AWAY, were 6), a hideout 18 from a hamlet (sites.js HIDEOUT_PLACE, was 12) and a monster's lair 352 px from one (WORLD_SCALE.ai.spawn.monsterHold, was 256), so the world round these fights and the start stream's later draws differ. Checked: with those numbers put back every one gives its old value, and W1-W8, B2 and the sums too. Were field_win db3030a8, field_loss c974889c, retreat_away 2540e840, retreat_caught 919e1788, carried_retreat 00cb0b09, tournament_win 2fe9450d, tournament_loss 584a18f7, siege_win 66912c1d, siege_loss 2cb5d44f, lord_win 722578cb, lord_loss f800e1bd, monster_win ed90c517, auto_win c5d18154, auto_loss 9a67a85e, auto_resolve d93cf178)
  // (field_win, retreat_caught, lord_win, auto_resolve re-recorded 2026-11-15, on purpose, none for a battle rule: the owner's "the city not build a bridge" and "the farm tile or pasture tile should not overlap with water": once the roads are laid, a ford by a town, city, castle or fort with a road at both ends is built a bridge (worldplace.js PLACE.fordTown, placeTownBridges) and fields keep a tile from water (lots.js FIELD_SHORE), so the generated world these battles are fought on (its tiles, its fields, the draws its making takes) differs. Proof: PLACE.fordTown 0 and FIELD_SHORE 0 give every case again. Was field_win e29e75fa, retreat_caught a47b3dcd, lord_win f6160967, auto_resolve 97d12e80)
  // (re-recorded 2026-11-17, on purpose, none for a battle rule: these fights begin on the generated world, and the lab's generator in
  //  the game moved it: every case here holds at 756bbbc and moves at 6bceba2 ("World generation from height", which touches no battle
  //  file: data/world.js, worldterrain.js, map.js, router.js, worldgen.js, worldmap.js, worldplace.js); the Classic world's land hints
  //  back (c630feb: genLandHints, the League's bay) moved them again. Were: field_win 17191312, field_loss 4899be40, retreat_away 51571fc3, retreat_caught c98f3aeb, carried_retreat 331f9b52, tournament_win e728deda, tournament_loss 3c4f253e, siege_win cab4a0d2, siege_loss 6a6e98d0, lord_win 8a17e936, lord_loss a6f77010, monster_win eee3802f, auto_win 97ea8743, auto_loss d0408756, auto_resolve 6f07a394)
  // (re-recorded 2026-11-17 again, on purpose, none for a battle rule: the world these fights begin on moved with the owner's "Go
  //  ahead": the Classic world's northern and Karn peaks and its great river back (7570e2c: worldgen.js genElevHints, genValleyHint,
  //  genValleyCut), outposts off every lot and climbable on each side (3993b56: outposts.js built, climbable), goblin camps seeking
  //  hillsides (3993b56: GOBLINS.warren.share) and the outposts held before the sites are drawn (4651eae: Outposts.hold). Were: field_win f1690669, field_loss 73ef48ee, retreat_away 9407cc39, retreat_caught 6df25a7f, carried_retreat 53968cb8, tournament_win 95d1081e, tournament_loss 6fc6c9e8, siege_win 9c53d6dc, siege_loss 9818d536, lord_win 6c4401d8, lord_loss d4082198, monster_win 0d15cfd7, auto_win e873bef7, auto_loss acac2d64, auto_resolve 37bf4239)
  // (re-recorded 2026-11-18, on purpose, none for a battle rule: the world these fights begin on moved with the owner's "sites such as stone
  //  pillar, abandon places, are too close to each other and even too close to the holding": sites kept 14 tiles apart, 8 from any lot and 12
  //  from a holding's centre (data/world.js SITE_SPACE, SITE_AWAY.any), goblin warrens placed first and hideouts trying the wilds first
  //  (world/sites.js), which moves the parties and the save. Were: retreat_caught 8db0136b, lord_win f23a6430, auto_loss e82296d4, auto_resolve 210b3141)
  // (lord_loss re-recorded 2026-11-18, on purpose, none for a battle rule: high edges block movement and the river by a bridge is shut
  //  (world/map.js LEDGE, router.js bridgeSide), which moves the world this fight is fought from. Was 5abf0f90)
  // (re-recorded 2026-11-19, on purpose, none for a battle rule: two at once: battles at real speed, the owner's "not look like
  //  slow motion ... battle not so fast pace": BATTLE_TEMPO and BATTLE_PACE 1, the battle's own rhythm in data/units.js
  //  BATTLE_RHYTHM (move .54, strike 2.2, shot 3.3, dmg .65, morale .33, tire .33); and the world these fights begin on moved with
  //  the owner's "Buildings should not be spawn at the edge of hills": lots, sites placed in play and outposts off a hill's edge by
  //  a cost, a bandits' camp by one nudged to a clear spot near (data/world.js EDGE_PLACE, holding.js campOffEdge), a moving camp
  //  never back onto its own spot (encampments.js), which moves the parties and the save. Were: field_loss bfba6f5c, retreat_caught
  //  ae506e55, lord_win 574c3f91, auto_resolve 59e7ac6f)
  // 2026-11-23: world withdrawal grace is .5 instead of 4; surviving armies resume after .75.
  // Only retreat_away, retreat_caught and carried_retreat changed (were 62e4fa27, 0eafa6eb, d8e8ccb8).
  // Replaying the first five fixtures with 734a521 resolution.js/sides.js restored all old fingerprints; the other 12 still match.
  // 2026-11-28: a marching man keeps out of water over knee deep unless his army's own way goes through it (march.js MARCH_MOVE.wet),
  //  so where a river is near, the men stand elsewhere when a fight on the map begins. Measured on Linux Chromium, whose values the
  //  ones recorded below (the owner's browser's) never matched: field_loss 70e36c66 > 27d1a33a, retreat_away 3270b45c > 0bb031eb,
  //  retreat_caught 919a5231 > 0cf22b11, carried_retreat a85f8245 > 63a7fef4, lord_loss 5f15d1dc > 7e4ea8c8; the other 12 as before.
  //  Proof: with MARCH_MOVE.wet.own at 4 (the rule off) all five are as before. No battle rule changed. These five to be measured
  //  again on the owner's PC; the recorded values below left as they were.
  // 2026-11-29: lord_win and auto_resolve moved with the other agent's item illustrations (411e521 "Match item illustrations to
  //  equipment, valuables and mount species": every item carries an art name now, and these two cases' snapshots hold items).
  //  Measured on Linux Chromium: lord_win d794f67a > c88a4841, auto_resolve 7a66e1cf > 8b650274; the same on their merge alone
  //  (983d66c) as with all of this session's work on top of it, so nothing of the session's moved a case; the other 15 as before.
  //  These two to be measured again on the owner's PC; the recorded values below left as they were.
  // 2026-11-29, later: lord_win moved again, c88a4841 > b978eb37, with the other agent's next item commits (6a11b7f "Correct
  //  material and monster reward artwork after visual item audit", 5901a66, merged at c15ccd7: data/monsters.js, a beast's rewards):
  //  measured c88a4841 on this session's work before the merge (50da0c5) and b978eb37 after it; nothing else of the suites moved
  // 2026-12-01: field_win, field_loss, retreat_away, retreat_caught, carried_retreat, lord_win, lord_loss and auto_loss moved, on purpose,
  //  on Linux Chromium: the skill trees redesigned (the owner, "Redesign the skill tree to make more progression and more upgrade choices for all paths ...", doc/PROFICIENCY_DESIGN.md §11c): checked, each part of field_win's, lord_win's and lord_loss's
  //  snapshot hashed apart before and after: only the lords' trees (world.lords: the lord's three points on Strength and two bonus nodes,
  //  was Third Blow and one) and a captive chieftain's (P.captives) moved; the battle (B), your band and every other part as before.
  //  Not re-recorded: to be measured on the owner's machine
  // (re-recorded 2026-12-05, on purpose, with the owner's leave ("Ok"), on Linux Chromium, none for a battle rule: the 15 of 15 cases
  //  that stood off their records, each move traced to its commit by measuring every case at the commits between (nothing moved between
  //  them; measured twice at the head, the same). They were off already by the moves written down at the head of this file and left
  //  unrecorded then (2026-11-30 the gear rebalance and your hero's speed, 2026-12-01 the skill trees; measured at 99e306e). Two since.
  //  The backgrounds' smaller starting bonuses (48a2daa "Reduce Ashmark background starting bonuses", in the codex merge cba7e7a,
  //  2026-12-04; data/progression.js, core/session.js): a veteran soldier's damage bonus 0 for 1, free levels One-Handed 6 for 15 and
  //  Leadership 3 for 8, 30 gold for 60, no standing at home; your hero's numbers, in each snapshot that holds them (every case begins a
  //  soldier's game): every case. Crossings kept apart (babc4ed, 2026-12-05; world/worldplace.js placeApart): the world these fights
  //  begin on moved, 74 crossings for 94 and the roads with them: retreat_caught, lord_win, auto_win, auto_loss, auto_resolve. Were
  //  field_win 29808af7, field_loss 55be19f1, retreat_away b153f3e5, retreat_caught 124c7884, carried_retreat 59f4f9b6, tournament_win
  //  aed93b18, tournament_loss a8c55aa8, siege_win 67a22594, siege_loss 02195ec0, lord_win 83efe0ae, lord_loss 82859d4b, monster_win
  //  8b112ce7, auto_win 703c81f7, auto_loss 5f44103d, auto_resolve d7b0ced7)
  // (re-recorded 2026-12-10 again, on purpose, on Linux Chromium,
  //  none for a battle rule: walls never on water. Leave: the owner's brief of 2026-12-10, "First, dont spawn holding like this,
  //  wall should never cross the rivers", with these re-records allowed where the rule moves them. Re-recorded: its 15 cases that
  //  no longer gave the recorded value, each to the value it gives on this world. The reason: a walled holding stands where its
  //  ring's room is dry (world/worldplace.js PLACE_DRY: on the classic world Ashford, Saltmere, Brinewatch, Karn Hold, Highmoor and
  //  others move a few tiles), its buildings on its centre's bank (world/lots.js lotBank) and its ring's sides where the line holds
  //  no water (world/mapplan.js dryOff, TOWN_WALL.dryOnly), a band's camp further off a walled one; so the holdings, their roads,
  //  works and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with TOWN_WALL.dryOnly
  //  and PLACE_DRY.on false every case gives its value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held.
  //  Each, old to new: field_win 9d585dfe to c7cc91a5; field_loss 0ba470a7 to b51dd865; retreat_away 3a5220b8 to c30d7ce1;
  //  retreat_caught 207c2059 to bb68d04a; carried_retreat 046dae5f to 7bd55cb0; tournament_win f9640ec5 to 3bb86ae8;
  //  tournament_loss 8defa227 to 35f50cbc; siege_win 04fe1d96 to 62be73bb; siege_loss 5bb2c36f to f87f9ab6; lord_win ff2aed4f to
  //  3589f603; lord_loss 7cc72e5a to b2e447b5; monster_win a9ce52f9 to 3ab41420; auto_win d518ff4b to 9cc1ab05; auto_loss 5f13f406
  //  to 1eff687e; auto_resolve 3655ab31 to 1e3cc82a.)
  // (re-recorded 2026-12-11, on purpose, on Linux Chromium, none for a battle rule: the dry rings' follow-ups. Leave: the owner's
  //  "Push and fix" of 2026-12-11, of the note above's brief. Re-recorded: its 4 cases that no longer gave the recorded value, each
  //  to the value it gives on this world. The reason: on the classic world a dry-walled port's harbour stands clear of the wall box
  //  its dry box would have (world/lots.js estateSpot: Brinewatch's and Saltmere's, stranded under their walls before); a work no
  //  track reaches from its gate's roads goes where one reaches a way within its walk (trackReach all: Saltmere's lumber camp,
  //  Oakhurst's lumber camp and quarry, and its fishing port, which found no room before); and a new world's tracks are laid again
  //  once its small things and pens stand, as a load lays them (world/ringroads.js RingRoads.relay: Highmoor's). So the works, the
  //  tracks and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with world/lots.js
  //  and world/ringroads.js as at 5796f35 every case gives its value as recorded there. Measured twice, the same. rts on seeds 1, 2
  //  and 44 held. Each, old to new: retreat_caught bb68d04a to 3f4d2dac; lord_win 3589f603 to 4a872fe4; monster_win 3ab41420 to
  //  8e958746; auto_win 9cc1ab05 to 411308f8.)
  // (re-recorded 2026-12-12, on purpose, on Linux Chromium, none for a battle rule: levels in the land (T3 of
  //  doc/CASTLE_LINES_LEVELS_DESIGN.md). Leave: the owner's answer of 2026-12-12 to that design's questions, "the holding or
  //  castles should find the best spots. Or world generation should have that kind of layer", and "Go with recommendations" for its
  //  waves, T3 the one that moves the world; read as leave for these too, and told to them so. Re-recorded: its 15 cases that no
  //  longer gave the recorded value, each to the value it gives on this world. The reason: the generator lays tiered hills in the
  //  land (world/worldgen.js labTiers, GEN_TIERS) and eases roads and fords to ramps (reliefOf, GEN_RELIEF.ramp), so the land, its
  //  rivers, roads and holdings move; castles and forts are sited and planned by the land's steps (world/worldplace.js placeTiers,
  //  world/castleplan.js CastlePlan#levels), and these fights begin on that world. No battle rule changed: battle/ringworks.js
  //  RingWorks#lowAt only keeps a garrison's block off a ring's walk, at a siege on the map. Checked: with GEN_TIERS.on false,
  //  GEN_RELIEF.rampN 0, PLACE_FORT.tier 0, PLACE_TIERS.most 0 and CASTLE_PLANS.fit high, step and spread 0 every case gives its
  //  value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: field_win c7cc91a5 to
  //  cfb0c7ec; field_loss b51dd865 to 4b85b5c3; retreat_away c30d7ce1 to ad7dcaee; retreat_caught 3f4d2dac to 46a4a693;
  //  carried_retreat 7bd55cb0 to bf380b41; tournament_win 3bb86ae8 to 5d64d885; tournament_loss 35f50cbc to f4b9a9f9; siege_win
  //  62be73bb to bfeb8413; siege_loss f87f9ab6 to 03c55cc6; lord_win 4a872fe4 to 09ab6c2c; lord_loss b2e447b5 to 4b718356;
  //  monster_win 8e958746 to 428f1f8c; auto_win 411308f8 to 2b33bbeb; auto_loss 1eff687e to 188855fa; auto_resolve 1e3cc82a to
  //  0342a370.)
  // (re-recorded 2026-12-24, on purpose, on Linux Chromium, none for a battle rule: the streams as one net (the owner, 2026-12-24: "Recheck
  //  small streams/river generation. Make it realistic streams that link to another water sources"; world/worldgen.js genStreams). The world
  //  moves with what was asked, and these fights begin on that world: what begin draws before the game's number. Checked: with
  //  GEN_STREAM.passes 0 and all else of the batch in (the roads' look, heavy men kept from deep water) every case gives its value as
  //  recorded before. Measured twice, the same. Each, old to new: field_win cfb0c7ec to ed1c586f; retreat_caught 46a4a693 to 7506186f; lord_win 09ab6c2c to c3b747a8; auto_win 2b33bbeb to ff2f2f39;
  //  auto_loss 188855fa to 90b1bef9; auto_resolve 0342a370 to a0b105d9.)
  // (re-recorded 2026-12-25, on purpose, on Linux Chromium, none for a battle rule: bigger stables, pastures and farms, and nothing
  //  built or pitched on a small stream (the owner, 2026-12-25: "Make stable size more bigger and have realistic portions and props used in
  //  stables. Same goes for farm or pasture", "avoid placing camp fire above small streams (overlap), please audit these kind of
  //  misplacement"; world/lots.js STABLE_YARD, data/world.js STREAM_KEEP; the note over EXPECT in tests/worldprint.js). Every holding
  //  with a stable has its yard, a pasture its steading, and the camps, lairs, caves and outposts that stood on a stream stand beside
  //  it: the world moves with what was asked, and these fights begin on that world: what begin draws before the game's number. No
  //  battle file changed. Checked: on the tree before those two (65f2f7f0) with the rest of the batch in (the band camped at the gate)
  //  every case gives its value as recorded before. Measured twice, the same. Each, old to new: field_win ed1c586f to 3567e4ae;
  //  field_loss 4b85b5c3 to 10619a4c; retreat_caught 7506186f to b2200817; auto_win ff2f2f39 to 2f619a03; auto_loss 90b1bef9 to
  //  188855fa.)
  const REC={field_win:'c1418af4',field_loss:'185017e6',retreat_away:'d0f3349c',retreat_caught:'06da3371',carried_retreat:'c9ac0003',tournament_win:'5d64d885',tournament_loss:'f4b9a9f9',siege_win:'bfeb8413',siege_loss:'03c55cc6',lord_win:'90bba782'/* (re-recorded 2026-11-01, on purpose: a lord you do not know changes his mind quietly (relations.js Relations.change; the owner: "I randomly get to know lords that I'm not even met yet"), so the beaten lord's “thinks less of you” is no longer in the log. Proof: that guard taken out gives fd9d15a9 again. Was fd9d15a9) */,lord_loss:'2cdfdf44',monster_win:'8836a12e',auto_win:'2f619a03',auto_loss:'188855fa',auto_resolve:'a0b105d9'};
  // (the eight fought cases re-recorded 2026-12-29, on purpose: a man's health is kept between the map and a fight on it (world/wounds.js;
  //  the owner: "The casualties also include the health etc."), so your party in the snapshot now holds its wounded (P.hurt, P.hurtAt: here the
  //  man the test sends off the field at no health, [["hum_spear",0]]). Proof: the snapshot hashed without hurt and hurtAt, and without the health
  //  on enc.ran's and enc.fates' rows, gives every old value again, all 15 cases. Were field_win 3567e4ae, field_loss 10619a4c, retreat_away
  //  ad7dcaee, retreat_caught b2200817, carried_retreat bf380b41, lord_win c3b747a8, lord_loss 4b718356, monster_win 428f1f8c)
  // (field_loss and auto_loss re-recorded 2026-11-11, on purpose: a band strips you as it takes you (world/captivity.js CAPTIVITY.band.strip,
  //  ca9d60c; the owner: "when you captured by bandits normally you'll lose all your golds or inventories"): your gold in these two is the
  //  quarter you hid, 50 of 200, the rest and your spare gear taken (took). Were field_loss e6c2d381, auto_loss 918cfb3d; checked: with
  //  band.strip false both are those again, and every other case holds either way. The two went unrecorded at ca9d60c: this suite was not run then)
  // (fields added since with no part in a fight are held out, 2027-01-02: your wins at the joust, and the two proficiencies of the mini games,
  //  Smithing and Thievery, in every character's table; ui/knackgrow.js. Without them every recorded value stands)
  const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>k!=='joustWins'&&!((k==='smith'||k==='thief')&&x[k]&&x[k].xp!==undefined)).map(k=>[k,stable(x[k])])):x;
  const hash=x=>{let h=2166136261;for(const c of JSON.stringify(stable(x)))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(16).padStart(8,'0')};
  t.WorldCombat.live=()=>false;
  const cases=['field_win','field_loss','retreat_away','retreat_caught','carried_retreat','tournament_win','tournament_loss','siege_win','siege_loss','lord_win','lord_loss','monster_win','auto_win','auto_loss','auto_resolve'];
  // (each case's new game's number, as its world drew it when these values were recorded: tests/kit.js Kit.game)
  const GAMES=[2181026191,3745013186,1159284903,1932202061,4029352698,2573366961,3554867991,3489579897,3568101514,1265316898,207419621,829227045,1228413821,984577948,695429154];
  try{
    for(const [index,name] of cases.entries()){
      Math.random=t.seeded(1100+index);Kit.game(GAMES[index]);t.act('begin','soldier');G.quietEvents=true;t.GUIDE.on=false;t.BDEPLOY.on=false;t.BAUTO.on=false;
      // World generation depends on boot-time road/layout state. Supply explicit campaign inputs instead of snapshotting random bystanders.
      W.lords=[];W.sites=[];W.monsters=[];W.exiles=[];W.rel={};W.lrel={};W.treas={};t.bandits.length=0;t.TOWNS.forEach(h=>h.crime=null);Math.random=t.seeded(2100+index);
      P.troops={hum_spear:6,hum_bow:3,hum_knight:2};P.comps={};P.gold=200;P.renown=30;P.morale=60;P.hp=25;P.sp=30;P.mp=8;P.sk.med={lv:3*PROF.per,xp:0};
      P.prisoners={militia:2};P.captives=[{k:'chief',ld:t.newChief('bandits',2)}];P.gear.weapon=t.gearId('bow',1);P.gear.quiver='q_hunter';
      const band=t.asParty({kind:'bandits',troops:Array(name==='retreat_caught'?40:4).fill('militia'),x:P.x+8,y:P.y,cool:0,ld:t.newChief('bandits',2)});t.bandits.push(band);
      let e={kind:'party',ref:band,list:band.troops.slice(),allies:[],foes:[],mine:false},town=null,lord=null;
      const tournament=name.startsWith('tournament'),auto=name.startsWith('auto'),retreat=name.includes('retreat'),win=name.endsWith('_win')||name==='auto_resolve';
      if(name.startsWith('siege')){
        town=t.TOWNS.find(h=>h.owner==='karn'&&h.kind==='town');town.gar=8;P.siege={town:town.name,t:1};G.capWith='vale';e={kind:'siege',ref:town,list:t.garList(town),allies:[],foes:[],lords:[],mine:true};
      }else if(name.startsWith('lord')){
        lord=t.asParty({id:'karn0',name:t.FACS.karn.lords[0],fac:'karn',x:P.x+8,y:P.y,inside:null,dead:false,troops:Array(4).fill('dw_clan'),cool:0,state:'march',lv:3,xp:0,renown:24,sk:Object.fromEntries(t.LORD_SK.map(k=>[k,{lv:1,xp:0}]))});W.lords.push(lord);
        e={kind:'lord',ref:lord,list:lord.troops.slice(),allies:[],foes:[],mine:false};
      }else if(name==='monster_win'){
        const m={id:'wolf',x:P.x+8,y:P.y,n:4,lv:1,cool:0};W.monsters.push(m);e={kind:'monster',ref:m,list:Array(4).fill('wolf'),allies:[],foes:[],mine:false};
      }
      if(name==='retreat_away'||name==='carried_retreat')e.mine=true;
      if(name==='retreat_caught')e.noFlee=true;// enough surviving foes that they do not simply let you leave
      G.enc=e;G.loot=null;G.encAgain=null;G.msgs=[];
      const chief=band.ld,stream=Math.random;let calls=0;Math.random=()=>{calls++;return stream()};let field=null,spMax=0;
      if(auto){if(name==='auto_resolve')t.autoResolve();else t.concludeEncounter(win,{hum_spear:2},4,true,e.list.slice(0,4))}
      else{
        if(tournament)G.town={ref:t.townBy('Ashford'),tab:'arena'};
        // (the field's size and its measured top and bottom pinned, as battlesetup's: a siege's field was laid out from the window)
        window.__brMeasure=measure0;(0,eval)('measureField=()=>({top:40,bot:560});BVW=1000;BVH=BH');
        t.startBattle({enemies:tournament?['chief']:e.list,tournament,lv:2});field=t.B;
        field.win=win;field.over=true;field.retreat=retreat;field.caught=retreat?1:0;field.withdrawn=retreat?8:0;
        field.kills=tournament?1:4;field.slain=tournament?['chief']:e.list.slice(0,4);field.lost={hum_spear:1};field.txp={hum_bow:7};field.fired=20;field.bestCombo=4;
        field.hero.hp=name==='carried_retreat'||name.endsWith('_loss')?0:17;field.hx.sp=12;field.hx.mp=3;spMax=t.maxSP();
        const own=field.units.filter(u=>u.team===0&&!u.hero&&!u.comp);
        if(own.length){own[0].hp=0;own[1].hp=0;own[1].left=true;own[1].xp=9;own.slice(2).forEach(u=>{u.mor=u.mor0*.6;u.xp=2})}
        field.units.filter(u=>u.team===1).forEach((u,i)=>{if(win||i<2)u.hp=0});if(win)field.routed=1;
        t.finishBattle();
      }
      // Keep the existing settlement/random-stream baseline independent of the new presentation-only report.
      // tests/battlereport.js verifies report ownership, outcomes, persistence and rendering separately.
      const callsBefore=G.msgs.length,reportHtml=document.querySelector('.battle-report')?.outerHTML,
        html=document.getElementById('panel').innerHTML.replace(reportHtml||'<!-- no group report -->',''),view={...G.lootView};delete view.report;
      // (the messages without the chronicle's kind and ref, 2026-10-23: as they were recorded before them)
      const snapshot={P,mode:G.mode,enc:G.enc,again:G.encAgain,encCool:G.encCool,lastTown:G.lastTown&&G.lastTown.name,capture:G.capture&&G.capture.name,capWith:G.capWith,
        loot:G.loot,view,messages:G.msgs.map(({kind,ref,...r})=>r),html,B:t.B,mood:t.BATTLE_MOOD,
        towns:t.TOWNS.map(h=>({name:h.name,owner:h.owner,gar:h.gar,rep:P.rep[h.name],crime:h.crime})),
        world:{lords:W.lords,exiles:W.exiles,monsters:W.monsters,treas:W.treas,rel:W.rel,lrel:W.lrel},bands:t.bandits,
        randomCalls:calls,random:[Math.random(),Math.random(),Math.random()]};
      const fingerprint=hash(snapshot);if(REC[name])ok(fingerprint===REC[name],name+' matches independent-group outcome ('+fingerprint+')');else o.push('SNAP '+name+' '+fingerprint);
      ok(!t.B&&G.mode==='dialog'&&G.loot&&G.loot.capture===false,name+': field released and loot summary ready');
      ok(t.BATTLE_MOOD===null&&G.msgs.length===callsBefore,name+': morale carry-over consumed without snapshot side effects');
      if(tournament)ok(P.gold===(win?245:200)&&P.renown===(win?36:30)&&G.lootView.next==='back-town'&&P.troops.hum_spear===6,name+': tournament rewards and roster isolation preserved');
      else ok(G.enc===null&&G.encCool===(retreat?t.ESCAPE_GRACE.world:3)&&G.lootView.next==='cont',name+': encounter cleanup and continuation preserved');
      if(name==='field_win')ok(chief&&band.ld===null&&P.captives.some(c=>c.k==='chief'&&c.ld===chief),'victory captures the same band chief');
      if(!tournament&&name.endsWith('_loss'))ok(!P.captives.length&&!Object.keys(P.prisoners).length&&(t.Captivity.held?P.gold===(t.Captivity.held.took?50:200):P.gold===150),'defeat releases captives and prisoners; away in the rout it costs a quarter of your gold, taken captive the ransom waits, by a band it strips you to the quarter you hid (world/captivity.js: '+(t.Captivity.held?t.Captivity.held.took?'stripped':'taken':'away')+')');t.Captivity.held=null;t.Captivity.scattered=[];
      if(name==='retreat_caught')ok(G.encAgain===e&&e.noFlee&&P.renown===28&&G.lootView.head.includes('Run down'),'caught retreat keeps the same encounter for another fight');
      if(name==='carried_retreat')ok(P.hp>=1&&G.lootView.head.includes('carry you'),'fallen hero survives a carried retreat');
      if(name==='siege_win')ok(G.capture===town&&town.gar===0,'siege victory opens the holding for a capture decision');
      if(name==='siege_loss')ok(P.siege===null&&G.capWith===null&&town.gar===6,'siege defeat clears the siege and reduces the garrison');
      if(name==='lord_win')ok(lord.held&&lord.dead&&P.captives.some(c=>c.id===lord.id),'victory over a lord records his capture');
      // (your hero's stamina is the band's: after a field battle the average its side still standing ended with, your hero's 12 of her
      // stamina among them, on her scale as it was in the battle (a win may raise her a level after it); world/supply.js, battle/fatigue.js
      // fieldStaminaBack)
      if(field&&!tournament){const side=field.units.filter(u=>u.team===0&&!u.lord&&!u.leader&&(u.hp>0||u.left)),sta=u=>u.hero?12/spMax*100:u.sta,want=side.reduce((a,u)=>a+sta(u),0)/side.length;
        ok(Math.abs(P.sp-want*spMax/100)<1e-9&&P.mp===3&&P.hp>=1,name+': hero condition carried back to campaign, the band’s stamina its side’s ('+(P.sp/spMax*100).toFixed(2)+' of '+side.length+' standing)')}
      if(tournament)ok(P.sp===12&&P.mp===3,name+': your hero comes out of the lists as she fought them');
    }
  }catch(e){o.push('EXC '+e.message+' '+e.stack)}finally{t.WorldCombat.live=live0;Math.random=originalRandom;if(window.__brMeasure){(0,eval)('measureField=window.__brMeasure');delete window.__brMeasure}(0,eval)('BVW='+view0[0]+';BVH='+view0[1])}
  const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d);
};
