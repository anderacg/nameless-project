'use strict';
window.ARENA=true;// (the battle screen's own rules, on its own field: tests/harness.js)
// Snapshot baseline reviewed for schema v2: persistent IDs, homogeneous formations, new deployment lanes and source-army links.
// Re-recorded 2026-10-17 after formation facing, group targeting and group morale (morale state itself is excluded below);
// pounce and melee_mode again after the effect audit (side multipliers apply with morale off; Melee-Mode shooters get the crowd fallback).
// Behavioral assertions below are retained; old category-bucket fingerprints no longer describe this architecture.
// Actor behavior snapshots captured before extraction. Fixed geometry/units isolate execution from generated world actors.
// (moved 2026-11-30, on purpose, every case, on Linux Chromium: the owner, "Now rebalance all equipments and make set bonus": the
//  characters on these fields (companions, lords and their men in the game's ordinary gear by tier: world/characters.js) fight with
//  the re-tuned weapons (greatsword 2.5 a tier, warhammer 4 and 2.5, axe 1.8 and 1.6) and armour sets (three pieces of one material
//  worn: data/gear.js GEAR_SETS, core/items.js setMods); your hero's starting kit (a wooden sword) is unchanged. Not re-recorded
//  here: the recorded values are the owner's machine's; to be measured there)
// (moved 2026-11-30 again, on purpose, every case, on Linux Chromium: the owner, "Make hero speed in battle less": your hero's speed
//  stat, which each snapshot holds, and his pace (data/speed.js HERO_SPEED: on foot 39.6, was 50; his quicker clock no longer on his
//  steps, battle.js HERO_STRIDE). Checked: with HERO_SPEED {foot:50, ride:50, clock:true} every case gives its value as before. Not
//  re-recorded: to be measured on the owner's machine)
// (moved 2026-12-06, on purpose, none for a battle rule, on Linux Chromium: the owner, "Now to improve the layout and variants".
//  Every holding's lots moved (a heart before each gate, three forms for its houses: world/lots.js LOT_HEART, LOT_FORMS;
//  doc/HOLDING_VARIANTS_DESIGN.md §2 "As built"), and these fights begin on that world: what begin draws before the game's number.
//  No battle file changed. Checked: with the layout rules off (the note over EXPECT in tests/worldprint.js) every case gives its
//  recorded value. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's. As measured
//  here, twice the same: nearest 72caedb6, shooter_target 12003bfa, range_fallback 0af2ffc9, firing_arcs b6c26813, held_draw 1d1fd140, rout 66e5fd2e,
//  withdraw bfc4405c, firm_hold 3a10d978, relocation b1cda155, crowding c82228fd, cease_fire 985ff4d8, pounce 31037b15, pounce_range
//  f5f8e5f4, manual_movement 2226a3f9, frame_gates d262ebfc; the other eight held)
// (moved again 2026-12-07, on purpose, none for a battle rule, on Linux Chromium: the owner, "Yes, go with your recommendations and
//  build step 1". A walled holding keeps few gates, its other roads are led round the walls and its works' tracks keep clear of
//  them or come in by a postern (step 1 of doc/CASTLE_LAYOUT_DESIGN.md; world/ringroads.js, world/mapplan.js MapPlan#rule, foots),
//  and these fights begin on that world: what begin draws before the game's number. No battle rule changed: battle/worldbattle.js
//  nearestOf only readies a grid no search had readied, where it threw before (tests/nofreeze.js met it); these values are the same
//  with and without it. Checked: with the roads not led (the note over EXPECT in tests/worldprint.js) every case gives the value
//  measured on 2026-12-06, above. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's.
//  As measured here, twice the same: nearest 72caedb6, shooter_target 12003bfa, firing_arcs b6c26813, shot_cycle 2164409e,
//  held_draw 9134a480, moving_draw 2f7ba598, stunned 5b843c1b, rout 7bafb204, withdraw bfc4405c, firm_hold 5c865280, relocation
//  b1cda155, crowding 2fb7986b, melee_mode 5ad6fdb9, cease_fire 985ff4d8, pounce_range f5f8e5f4, frame_dispatch 3f00a518; every
//  other case gives its recorded value)
// (re-recorded 2026-12-07, on purpose, on Linux Chromium, none for a battle rule. Leave: the owner's "Yes go with 2 but also fix
//  the building slot to attach to the grid", their answer when step 2 was offered together with re-recording these six suites'
//  values; read as leave for both, and told to them so. Re-recorded: its 20 cases that no longer gave the recorded value, each to
//  the value it gives on this world. Two reasons. The moves noted above and not recorded then (the notes since its last record):
//  moving_draw, relocation, frame_dispatch stand where those left them. And this batch's, which moved nearest, shooter_target,
//  range_fallback, firing_arcs, shot_cycle, held_draw, stunned, withdraw, firm_hold, tired_movement, crowding, melee_mode,
//  cease_fire, regeneration, pounce, pounce_range, manual_movement: every holding's own buildings stand in slots and its roads come
//  in as streets along the grid (world/lots.js LOT_GRID, world/streets.js TownStreets), and these fights begin on that world: what
//  begin draws before the game's number. Step 2 of the castle plans is in the same batch (world/mapplan.js MapPlan#bank, step) and
//  moves none of the world's own fingerprints. No battle rule changed: battle/ringworks.js only keeps men off a gate's tower that
//  is not drawn, at a siege on the map (the check below keeps it, and gives the old values). Checked: with this batch's rules off
//  (the note over EXPECT in tests/worldprint.js) every case gives the value measured on 2026-12-07, above. Measured twice, the
//  same. Each, old to new: nearest 6da42162 to 9728ef06; shooter_target ad528bd0 to ae6e1552; range_fallback cd49830b to 04d14e09;
//  firing_arcs 85c88ca3 to 30233c61; shot_cycle 36571afe to 84df2e06; held_draw ed17dd1a to aaeabf42; moving_draw f63abee2 to
//  2f7ba598; stunned 92589f81 to ac01a9fb; withdraw bdf246fc to 16da25aa; firm_hold 569f5d66 to cb8afce6; relocation a30c2def to
//  b1cda155; tired_movement df31bb23 to 5ab1d363; crowding 2ed22e13 to c82228fd; melee_mode e96c05c9 to dd527113; cease_fire
//  86d7dec2 to 35a22008; regeneration 520810df to abf0935f; pounce b630592d to 46f92003; pounce_range ccab137c to dea1ae06;
//  manual_movement 96a8ce83 to a07a73e9; frame_dispatch 355a50f4 to 3f00a518. rout gives the recorded value again (moved in the
//  notes above, and back with this world's).)
// (re-recorded 2026-12-07 again, on purpose, on Linux Chromium, none for a battle rule: step 3 of doc/CASTLE_LAYOUT_DESIGN.md.
//  Leave: the owner's "Please complete 3 as well", after the last batch's report told them these six suites' values move with the
//  world (and §9's question 2, answered "Yes, go with your recommendations": the steps that move lots re-record the world's
//  fingerprints); read as leave for these too, and told to them so. Re-recorded: its 16 cases that no longer gave the recorded
//  value, each to the value it gives on this world. The reason: a fort or a castle is laid out by a plan now (world/castleplan.js
//  CastlePlan, data/castleplans.js CASTLE_PLANS): its curtain's box round its keep, its buildings in slots along its walls, its
//  works before its gate, its roads brought round to its one gatehouse; and these fights begin on that world: what begin draws
//  before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.on false every case gives the value recorded
//  before. Measured twice, the same. Each, old to new: firing_arcs 30233c61 to b6c26813; shot_cycle 84df2e06 to ca3c093e; held_draw
//  aaeabf42 to 1d1fd140; moving_draw 2f7ba598 to f63abee2; stunned ac01a9fb to 92589f81; rout 952de036 to 94ffa414; withdraw
//  16da25aa to bdf246fc; firm_hold cb8afce6 to 3a10d978; tired_movement 5ab1d363 to bf13ff49; crowding c82228fd to 5e2d00bd;
//  melee_mode dd527113 to e96c05c9; cease_fire 35a22008 to 6eacd0ca; pounce 46f92003 to 9ab13c33; manual_movement a07a73e9 to
//  2226a3f9; frame_dispatch 3f00a518 to 8733bb24; frame_gates b54a32a4 to 50e71774.)
// (re-recorded 2026-12-08, on purpose, on Linux Chromium, none for a battle rule: steps 4 and 5 (its first half) of
//  doc/CASTLE_LAYOUT_DESIGN.md. Leave: the owner's "Ok go step 4, 5 and 6" (and section 9's question 2, answered "Yes, go with your
//  recommendations": the steps that move lots re-record the world's fingerprints), read as leave for these too, as for steps 2 and
//  3, and told to them so. Re-recorded: its 20 cases that no longer gave the recorded value, each to the value it gives on this
//  world. The reason: a castle's keep stands in its own walled ward, its way in bent through that ward's gate (world/mapplan.js
//  WardWall), and a fort or a castle takes an arrangement chosen by its land, culture, neighbour and seed (world/castleplan.js
//  CastlePlan.choose: Frosthelm a road fort, Dustfang a horde ring, Tidewatch a water castle); and these fights begin on that
//  world: what begin draws before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.use A alone and inner.on
//  false every case gives the value recorded before. Measured twice, the same. Each, old to new: nearest 9728ef06 to ee6c127a;
//  shooter_target ae6e1552 to 12bb1210; range_fallback 04d14e09 to 0af2ffc9; firing_arcs b6c26813 to 85c88ca3; shot_cycle ca3c093e
//  to 36571afe; held_draw 1d1fd140 to ed17dd1a; moving_draw f63abee2 to cfe77712; stunned 92589f81 to ac01a9fb; rout 94ffa414 to
//  952de036; ordered_target 6df27f48 to e91418b2; firm_hold 3a10d978 to 569f5d66; relocation b1cda155 to 8f8e3b87; tired_movement
//  bf13ff49 to 0825b171; crowding 5e2d00bd to 2fb7986b; melee_mode e96c05c9 to e34bffbb; cease_fire 6eacd0ca to 35a22008;
//  regeneration abf0935f to c45a368f; pounce 9ab13c33 to b630592d; manual_movement 2226a3f9 to 96a8ce83; frame_gates 50e71774 to
//  d262ebfc.)
// (re-recorded 2026-12-08 again, on purpose, on Linux Chromium, none for a battle rule: the mountains (doc/MOUNTAINS_DESIGN.md
//  steps 1 to 4) and steps 5 (its second half) and 6 of doc/CASTLE_LAYOUT_DESIGN.md, with their rounds for any world. Leave: the
//  owner's "Go with your recommendations" (the mountains) and "Ok go step 4, 5 and 6", as before, and "Go to the next steps skip
//  full testing for each and test only relevant": one re-record for the batch. Re-recorded: its 19 cases that no longer gave the
//  recorded value, each to the value it gives on this world. The reason: the generator lays a mountain massif with highland about
//  it (world/worldgen.js genMassif, GEN_MOUNT), so the land, its roads and holdings move; a castle's wards may join and a city
//  takes a plan (world/castleplan.js, world/cityplan.js); and these fights begin on that world: what begin draws before the game's
//  number. No battle rule changed. Checked: with battle/terrain.js and battle/worldbattle.js as at the last re-record (2801460: the
//  flyers' skip, openNear and the step off rock taken out) every case gives these same values. Measured twice, the same. rts on
//  seeds 1, 2 and 44 held. Each, old to new: nearest ee6c127a to 9728ef06; shooter_target 12bb1210 to ad528bd0; range_fallback
//  0af2ffc9 to 3dc09a43; firing_arcs 85c88ca3 to 30233c61; held_draw ed17dd1a to 1d1fd140; stunned ac01a9fb to 92589f81; withdraw
//  bdf246fc to 61befe22; ordered_target e91418b2 to bd886522; relocation 8f8e3b87 to a30c2def; tired_movement 0825b171 to 5ab1d363;
//  crowding 2fb7986b to c82228fd; melee_mode e34bffbb to 5ad6fdb9; cease_fire 35a22008 to 86d7dec2; regeneration c45a368f to
//  520810df; pounce b630592d to 9ab13c33; pounce_range dea1ae06 to d1f66c16; manual_movement 96a8ce83 to c954a62b; frame_dispatch
//  8733bb24 to 82059a60; frame_gates d262ebfc to b54a32a4.)
// (re-recorded 2026-12-09, on purpose, on Linux Chromium, none for a battle rule: step 5c of doc/CASTLE_LAYOUT_DESIGN.md, castles
//  and forts on strong ground with their backs to the cover. Leave: the owner's "Go with your recommendations, and for the layout
//  that has a castle at the edge, normally they have mountains cover their back" and "Go to the next steps skip full testing for
//  each and test only relevant": one re-record for the batch. Re-recorded: its 19 cases that no longer gave the recorded value,
//  each to the value it gives on this world. The reason: the generator moves a castle or fort up to 6 tiles to ground with one side
//  covered by water, rock or a drop (world/worldplace.js placeStrongAll, PLACE_FORT.cover), after the hamlets stand; its plan turns
//  its back to the cover (world/castleplan.js; data/castleplans.js CASTLE_PLANS.cover); roads through a ring are led round it
//  (world/streets.js detour). So holdings, their roads and the land claimed move, and these fights begin on that world. No battle
//  rule changed. Checked: with PLACE_FORT.cover 0 and CASTLE_PLANS.cover off every case gives its value as recorded before.
//  Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: nearest 9728ef06 to ee6c127a; shooter_target ad528bd0
//  to 12003bfa; range_fallback 3dc09a43 to 0af2ffc9; firing_arcs 30233c61 to 85c88ca3; shot_cycle 36571afe to 84df2e06; held_draw
//  1d1fd140 to 9134a480; moving_draw cfe77712 to f63abee2; stunned 92589f81 to ac01a9fb; rout 952de036 to 7bafb204; withdraw
//  61befe22 to bfc4405c; ordered_target bd886522 to 6df27f48; firm_hold 569f5d66 to cb8afce6; relocation a30c2def to 8f8e3b87;
//  crowding c82228fd to 2ed22e13; cease_fire 86d7dec2 to 985ff4d8; regeneration 520810df to d4904057; pounce 9ab13c33 to b630592d;
//  pounce_range d1f66c16 to f5f8e5f4; manual_movement c954a62b to 96a8ce83.)
// (re-recorded 2026-12-10, on purpose, on Linux Chromium, none for a battle rule: the moat as water, wider and all the way round.
//  Leave: the owner's brief of 2026-12-10, "Please check moat, consider them as water and make sure they blend well with water
//  and other tiles. Moat should be wider as well and should completely place around walls (if any)", with these re-records
//  allowed where the moat moves them. Re-recorded: its 20 cases that no longer gave the recorded value, each to the value it
//  gives on this world. The reason: a moated ring's band is 2 tiles now (TOWN_WALL.moat.width) and closed round it
//  (world/mapplan.js MapPlan#ditch, moatWays), so the roads led round it, its posterns (foots) and its works outside
//  (world/lots.js wallBox, estateSpot: a work the band leaves no room for is looked for farther out) move; the tiles, the
//  holdings' lots and the land claimed move (worldprint W1, W3, W4), and these fights begin on that world (you start at Ashford,
//  a moated city). No battle rule changed. Checked: with TOWN_WALL.moat.width 0 every case gives its value as recorded before.
//  Measured twice, the same. rts on seeds 1, 2 and 44 held.
//  Each, old to new: nearest ee6c127a to 72caedb6; shooter_target 12003bfa to 12bb1210;
//  range_fallback 0af2ffc9 to cd49830b; shot_cycle 84df2e06 to 36571afe; held_draw 9134a480 to ed17dd1a; moving_draw f63abee2 to
//  71b0f990; stunned ac01a9fb to e1075ce9; rout 7bafb204 to 66e5fd2e; withdraw bfc4405c to 61befe22; ordered_target 6df27f48 to
//  e91418b2; firm_hold cb8afce6 to 569f5d66; tired_movement 5ab1d363 to df31bb23; crowding 2ed22e13 to 2fb7986b; cease_fire
//  985ff4d8 to 86d7dec2; regeneration d4904057 to 520810df; pounce b630592d to 31037b15; pounce_range f5f8e5f4 to d1f66c16;
//  manual_movement 96a8ce83 to 2226a3f9; frame_dispatch 82059a60 to 3f00a518; frame_gates b54a32a4 to 834111e4.)
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),t=T,G=t.G,P=t.P,random0=Math.random,measure0=t.measureField,manual0=t.MANUAL_HERO,skills0=t.AUTOSK.on,blood0=t.BLOOD.on;
 // Group targeting owns near-opponent refresh; immediate defence bypasses crowd diversion. Assertions retain hit/target behavior.
 // (re-recorded 2026-10-19: a new skill, Woodcraft (6b911d6), in every character's skill table, which these snapshots hold; with it taken out every one matches as before: the battle's behaviour unchanged)
 // (re-recorded 2026-10-22, on purpose, for item categories (doc/ITEMS_DESIGN.md): every snapshot holds P whole (as your army's source),
 // and your gear now has its quiver slot (P.gear.quiver: data/monsters.js EQUIP). Checked: with the quiver slot left out of EQUIP, arrows
 // and bolts items again, the hero's ammunition as before (combat.js ammoOf, haveAmmo, the arrows taken from the bag, gathered after a
 // win; no quiver's shots in the stats) and the starting arrows put back, every case is as it was. Was nearest 78047ff7, shooter_target
 // 9439d95b, range_fallback bb12847a, firing_arcs f8cb12a2, shot_cycle e53fe44a, held_draw c5694ac1, moving_draw 7d32f531, stunned
 // 06c5c85a, rout c6baa295, withdraw 64ba7ae1, ordered_target 04dd9352, firm_hold 1484470c, relocation 380e7e73, tired_movement d111f1e9,
 // crowding 4671d8b2, melee_mode 6e2d76a9, cease_fire 70b540a8, regeneration 2f0bcc1a, pounce fccfbe20, pounce_range 678bbcb5,
 // manual_movement a9799369, frame_dispatch 3bd98359, frame_gates a48500bf)
 // (all 23 re-recorded 2026-11-01, on purpose, at the sweep fix after the night of 2026-10-31. The baseline had stood through every
 //  move since, found commit by commit on the first-parent history (a worktree at each commit): 696de87 the owner's notes of
 //  2026-10-25 (frame_dispatch), f8cfe32 battles open ready for Start Battle, 46be83f the Nobody's bare hands, 577cae4 a hero sprite merged
 //  and reverted (7065f88, 762e128), 454af04 ranks and fa23bde battles longer (health doubled, morale by grit) (all 23 at each);
 //  then the night's troop tree (data/units.js, races.js, matchups.js, world/holding.js: the kinds, their names and stats) and the
 //  AI march styles (setup.js arrangeMarch, from world/marchstyles.js). Checked: with those four files as at 803bd3a and march.js
 //  marchLayout's style null, every one is 803bd3a's again (the Buffs placeholder's empty P.unitBuffs.hero, left by a look in each
 //  battle, moved five more: fixed, world/buffs.js Buffs.rec, so no move). The fixture now runs its battle (B.ready and B.paused
 //  false: since 696de87 and f8cfe32 a battle opens frozen till Start Battle, so frame_dispatch, the case that steps it, saw it
 //  frozen and its own check failed); so measured, frame_dispatch held bc8f618b till f8cfe32 (>5db7e2a5), then 46be83f (>82695941),
 //  454af04 (>28d2fbe5), fa23bde (>cf9ae442, 803bd3a's) and the night (>dbd85ab6). Were nearest fa2d24f7, shooter_target cce41bab,
 //  range_fallback 8b8e23fe, firing_arcs b38af394, shot_cycle c657a076, held_draw 88e1b815, moving_draw d3fab869, stunned d6f6aaa4,
 //  rout 9c8c02ab, withdraw 25292351, ordered_target bbc5ed26, firm_hold cb5292fe, relocation e2e64c39, tired_movement 6dc67b7d,
 //  crowding 028ebecc, melee_mode fe866a37, cease_fire 2142132e, regeneration 2fea5440, pounce cff418c2, pounce_range 476718ad,
 //  manual_movement 5f147247, frame_dispatch bc8f618b, frame_gates 9f637cbd)
 // (all 23 re-recorded 2026-11-01, on purpose, for battle lanes (the owner: "keep battle lanes"; world/marchstyles.js lanes, march.js
 //  marchLayout): your army opens in its march's lanes (setup.js arrangeMarch, from marchRows(P)), not round the old ring, so your
 //  men start elsewhere; the rules unchanged. Checked: with march.js and marchstyles.js as before, every one is as before; the AI
 //  armies' styles unchanged (worldprint held). Were nearest 19142d7e, shooter_target 96c58818, range_fallback 8b03ec8d, firing_arcs a94ca1f9, shot_cycle 563d475f, held_draw 68ea05d6, moving_draw 6d99b4b8, stunned 640c380b, rout f67779ce, withdraw 50eeada4, ordered_target 28c9965e, firm_hold 1997fe2b, relocation 261aee1b, tired_movement 57169e3a, crowding 28af9137, melee_mode e538b851, cease_fire d14c086a, regeneration cbe42bc7, pounce d01c9fcf, pounce_range 6c571d8c, manual_movement 6bcfa70c, frame_dispatch dbd85ab6, frame_gates f741d4e3)
 // (cease_fire, crowding, firing_arcs, firm_hold, frame_dispatch, frame_gates, held_draw, manual_movement, melee_mode, moving_draw, nearest, ordered_target, pounce, pounce_range, range_fallback, regeneration, relocation, rout, shooter_target, shot_cycle, stunned, tired_movement, withdraw re-recorded 2026-11-01: unit kits step 2 (the owner, 2026-11-01), the part that moved them RANKS.statsOnly: a rank's stats (+3% damage, health and aim a rank, +2 morale, +2% vigor; the lab's groups rank 2, RANKS.ai) and no skill from a rank (no Brace flanks, no Fire arrows at rank 2). Checked: with RANKS.statsOnly off
 //  (and every other part of step 2 on its own), every one as before. Were nearest 924a900a, shooter_target d3ee1084, range_fallback f7b586d1, firing_arcs 61a5f71d, shot_cycle bc93c499, held_draw faca2bf2, moving_draw 9458170c, stunned 196cd6e7, rout 685507d2, withdraw 78b0e860, ordered_target 2945aa5c, firm_hold cdca19e9, relocation 73467925, tired_movement a08e2d0e, crowding 98f86cdb, melee_mode 93a0564b, cease_fire 3b9d1408, regeneration 7a54f253, pounce 7b8cca43, pounce_range d9e38568, manual_movement 1d702758, frame_dispatch 1a554f9c, frame_gates 07f755c7)
 // (cease_fire, crowding, firing_arcs, firm_hold, frame_dispatch, frame_gates, held_draw, manual_movement, melee_mode, moving_draw, nearest, ordered_target, pounce, pounce_range, range_fallback, regeneration, relocation, rout, shooter_target, shot_cycle, stunned, tired_movement, withdraw re-recorded 2026-11-04, on purpose: a unit's look carries what he wears on his legs (gfx/people.js
 //  lookOf armor, legsC, feetC: a rider's seated leg drawn in it; the owner: "can the legs differ, like chain mail or different boots"),
 //  and these hash every field of every unit, its look among them; the rules unchanged. Checked: lookOf without those three
 //  gives every one as before. Were cease_fire b51f87e6, crowding de4b439b, firing_arcs 6f303899, firm_hold b2872475, frame_dispatch ad4e14fc, frame_gates b4131957, held_draw ef5d809e, manual_movement 64405adc, melee_mode d2944983, moving_draw b2b2b7c6, nearest dda31692, ordered_target 62292ae8, pounce 60a6227b, pounce_range 2162a842, range_fallback f004b551, regeneration 6a3be693, relocation 6f6014cf, rout c27450e0, shooter_target 2d84b1f2, shot_cycle f6d22309, stunned 326ad81d, tired_movement 497c3790, withdraw 5fbddbca)
 // (nearest, shooter_target, range_fallback, firing_arcs, held_draw, moving_draw, stunned, rout, withdraw, firm_hold, relocation, melee_mode, cease_fire, regeneration, pounce_range, manual_movement, frame_dispatch, frame_gates re-recorded 2026-11-05, on purpose: the hamlets (doc/WORLD_DESIGN.md §6.3): the classic world these battles are fought on (world battles, on the map where you
 // stand by Ashford) has its free hamlets, their roads and the lots' mended rules (lots.js: the centres and the ground before each gate
 // kept clear, a new world's estate tracks laid once every holding stands), so the field and the draws before the fight differ;
 // no battle rule changed (the battles of the lab, aishare's, as before). Were nearest a71c38df, shooter_target a57d0f6f, range_fallback 8ec1378c, firing_arcs 3cd5b120, held_draw 0960b45d, moving_draw 78abf06b, stunned 328ceefa, rout 89e4489f, withdraw 0b40fd67, firm_hold fd7bcc64, relocation 49fb9d64, melee_mode 90a44ccc, cease_fire 3ca85c5b, regeneration c71418b6, pounce_range 9b92da19, manual_movement 0f0a8339, frame_dispatch c0079741, frame_gates 1cf86ef8)
 // (all 23 re-recorded 2026-11-07, on purpose, none for a battle rule. Found commit by commit on the first-parent history (each
 //  snapshot's JSON dumped at each commit and compared): 7e28583 (the humble start: P.home) and 3956c88 (ways past a gate: P.passes, P.gateBan) add your record's new fields, held here as
 //  your men's sourceArmy; 72b3d9a (a fort kind) and 2c86d20 (streets) change what begin draws from the shared Math.random before it draws the game's number
 //  (Rng.game: 2132428552 at 4a3a12b, 2219510241 at 72b3d9a, 2646795988 at 2c86d20), so every named stream starts elsewhere and 'army
 //  ranks' (world/armyranks.js aiRankInit) gives the foe's groups other first ranks (and with them a rank's +2 morale);
 //  80b4972 (your hero as he is dressed), a2c7152 (no cape, his hair a crop) and a77595a (the portrait engine's faces: beard, hair
 //  colour) change your hero's look (lookOf: armor, helm, inner, outer, sleeves, tabard, cape, hairStyle, dollEye, hair, beard,
 //  beardStyle), which these snapshots hold with every field of every unit.
 //  Checked: 0419bc1 gives every recorded value, and its snapshots differ from d84458e's only in those fields (no position, target,
 //  shot, strike, clock or random call moved). Were nearest b67676b3, shooter_target 47db4609, range_fallback 406f9cae, firing_arcs 40611cc6, shot_cycle 4f494c6c, held_draw d480b4df, moving_draw e102a1a1, stunned 959c98f2, rout 896b452f, withdraw ea47b925, ordered_target 1b199c93, firm_hold 1cb23e6a, relocation 7148997e, tired_movement d93c0bab, crowding 0b55ed66, melee_mode d80810fc, cease_fire 4faa9c41, regeneration 038e2916, pounce 88e19bec, pounce_range 0d0df5f7, manual_movement 60106db7, frame_dispatch 57754401, frame_gates 81327976)
 // (re-recorded 2026-11-07, on purpose, none for a battle rule: the owner, "I don't want eyes": your hero's look without the eye
 //  (people.js lookOf: dollEye gone), its look's fields in each case's snapshot. Proof: 5373e26 gives every one as before. Were nearest c1085ab3, shooter_target 8a0a01b7, range_fallback a7a7276e, firing_arcs 51f76972, shot_cycle f552568a, held_draw 87e9f8a9, moving_draw 02d0cee5, stunned bd0e0812, rout d4014809, withdraw 30effd1b, ordered_target be0e46c3, firm_hold 59bde662, relocation 32f4bdee, tired_movement c1cc1a43, crowding 78ecd2ea, melee_mode 3fac69b6, cease_fire 03fef523, regeneration 7ff302a6, pounce 439bd7b4, pounce_range 78ff2241, manual_movement 9b781f9b, frame_dispatch 279812e6, frame_gates aebdc9d8)
 // (re-recorded 2026-11-08, on purpose, for Proficiency (doc/PROFICIENCY_DESIGN.md): the owner's new rules change the hero and
 // companions these hold: your hero starts at level 0, a past's head start is a free proficiency (a Veteran's One-Handed 20,
 // power 2), companions start at level 0 with every proficiency 0, and the combo's third blow is a Tree node. And what the
 // records hold: proficiency levels are stored ×9.9 (Leadership 2 is 19.8, the same power), P.xp is the level's progress
 // (practice fills it) and P.burst counts repeats. Checked: with those four rules put back (no free start, level 1, companions at
 // level 1 with their old starts, the third blow at One-Handed 3) battlesetup and aishare are as before, and every other case
 // differs only in those three record fields (a dump of guard, companion_down and lord_losses against f357e21's). f357e21 gives
 // every old value. Were nearest b4dab807, shooter_target 6b05b56d, range_fallback 99a99fb2, firing_arcs 068eda66, shot_cycle
 // 9116aa8c, held_draw 50c180cf, moving_draw d91d1017, stunned 0e56ef7e, rout 322b8b27, withdraw fe7d48e1, ordered_target
 // 789317df, firm_hold b9005e48, relocation ebe4360c, tired_movement aea9ef5d, crowding c61e19fe, melee_mode bd461b00, cease_fire
 // e173f1ff, regeneration c0285580, pounce a43e84fe, pounce_range bb0af34f, manual_movement 814a30ed, frame_dispatch ddfb9604,
 // frame_gates e623b834.
 // (manual_movement, frame_dispatch, frame_gates re-recorded 2026-11-08, on purpose (the owner, 2026-11-08, "proficiency increase too fast": a level of a proficiency takes 2.5 times the practice (data/progression.js PROF xp0, xpUp), and these hash every unit, your hero's and companions' proficiencies among them; the rules unchanged. Checked: with PROF xp0 4, xpUp .145 every one is as before. Were manual_movement 3b14274a, frame_dispatch edef17be, frame_gates 13ea39c8)
 // (23 re-recorded 2026-11-08, on purpose (the owner, 2026-11-08: "make each skill tree separated by proficiency", and a level's choice of health, stamina or mana instead of a tree point: your record's tp gone, lvUp and lvPick in its place (these snapshots hold P whole); a companion's, a lord's or a chieftain's trees opened by its proficiencies now, not bought with points (their health, damage and mana by them); a level's health, stamina and mana by your choices; its log line. Checked: with the others choosing no node (and the old Crossroads giving nothing), the old tp, its level's numbers and its line, every one is as before (the old code, the same way, gives the same). Were nearest f6c6ce03, shooter_target 64c88a97, range_fallback 75133176, firing_arcs 058c6034, shot_cycle ad60e50e, held_draw 3099d785, moving_draw 2d895699, stunned 98c0d21c, rout e8a90727, withdraw 5a9f19fb, ordered_target 4fdf6dbf, firm_hold 612f9ed8, relocation 9199c5f0, tired_movement f22d692b, crowding cf0fc6e0, melee_mode 7ca6038c, cease_fire 7eaf5191, regeneration 52531d2c, pounce e0696b26, pounce_range c339dc29, manual_movement 6a625176, frame_dispatch 08429cfa, frame_gates 08209530)
 // (23 re-recorded 2026-11-08, on purpose (the owner, 2026-11-08: Skyrim's loop, doc/PROFICIENCY_DESIGN.md §11: your level from experience, a skill point a level spent on any tree, no milestone; a node's strength by its proficiency's level; proficiencies' power smaller (profPow) and no top; attributes gone into their bonuses (HERO_BASE your hero's start); pasts at 15 at most; lords and chieftains a point a level): these hash every unit and P whole (its attr, lvUp and lvPick gone), the heroes', companions', lords' and chieftains' numbers and trees; no battle rule changed. No one switch puts the old rules back. Were nearest ce0c4373, shooter_target 99643d2f, range_fallback 49a6788e, firing_arcs 4ad2bdfc, shot_cycle 3da7750e, held_draw 4773167d, moving_draw 4dca92b1, stunned e7c5d894, rout 231e2957, withdraw 4d731acb, ordered_target 5a386f37, firm_hold dbfb3788, relocation 71542540, tired_movement d6b60223, crowding 224613d8, melee_mode 767e3214, cease_fire 4ffe00f9, regeneration 72a82d0c, pounce 9320c856, pounce_range 447c2441, manual_movement 994c8f46, frame_dispatch 91334668, frame_gates b7778c3c)
 // (frame_dispatch re-recorded 2026-11-10, on purpose: the owner's 216886a (six shared full helmets and military preferences, the portrait engine) changes a companion's face, which this snapshot's battle units carry (their looks). Checked: 536ea5d gives ee07d80d, 216886a 5fe579fc. Was ee07d80d)
 // (23 re-recorded 2026-11-13, on purpose: the owner, "starting hero power seems too strong", "reduce stats or attributes bonus", "make skill harder to unlock": your hero's numbers lower (data/progression.js HERO_BASE, LEVEL.dmg, a past's bonus), the pasts' origins halved (data/tree.js ORIGINS), a node 60% at its proficiency's 100 (TREE_SCALE.most), and nodes cost by kind and open at a proficiency's level (TREE_COST, TREE_GATE), so the lords' and chieftains' own picks move too. Checked: with those numbers put back (the new tiers and icons kept) every one is as recorded. Was nearest 91a305de, shooter_target 9ad0a16e, range_fallback 30945f91, firing_arcs 2154e5b5, shot_cycle 5b1eaa67, held_draw 5d95c026, moving_draw 3715732a, stunned fd7dc087, rout 391d1ffe, withdraw 2cd29c0e, ordered_target f4fd9408, firm_hold 3b3d3cf9, relocation dc5122eb, tired_movement e1e40e88, crowding ed1d7a8f, melee_mode c1fda0e5, cease_fire f0ff5a04, regeneration 910b427f, pounce e4f7ae71, pounce_range 9945c120, manual_movement d77533bf, frame_dispatch 5fe579fc, frame_gates 12db022d)
 // (nearest, range_fallback, firing_arcs, shot_cycle, moving_draw, rout, withdraw, firm_hold, relocation, tired_movement, cease_fire, regeneration, pounce_range, manual_movement, frame_dispatch, frame_gates re-recorded 2026-11-14, on purpose, none for a battle rule: the camps where people live (doc/ENCAMPMENTS_DESIGN.md, world/encampments.js) are placed kind by kind from the world's start stream (core/session.js startDraws: Rng 'start'), each its people and its kind's days, so the draws after them (the other sites, the herds, the bands and the beasts) start elsewhere and the world round these fights differs. Checked: with the old travellers' placement put back over everything else of this change (their class, DENSITY's 21 by the road, SITE_GAP 30) every one gives its old value, and W6-W8 and B2 too. Were nearest 67f724fa, range_fallback 0096eb2d, firing_arcs c673272d, shot_cycle 0e17098b, moving_draw a543cf66, rout 621c682e, withdraw 7362c7fa, firm_hold 71bd49e9, relocation a956ac83, tired_movement 5a31c8bc, cease_fire 7ae428a0, regeneration 9aa75503, pounce_range 7df03c84, manual_movement 1ebd3b66, frame_dispatch f4bbb8e1, frame_gates 67207f76)
 // (nearest, shooter_target, range_fallback, firing_arcs, shot_cycle, moving_draw, stunned, rout, relocation, tired_movement, crowding, melee_mode, regeneration, pounce, manual_movement, frame_dispatch re-recorded 2026-11-14, on purpose, none for a battle rule: the owner, “make sure that holdings are not too close to each other (spread out more) and camps are not too close to the holding. Caves, monster lair should be more far away as well”: the holdings about 1.3 times as far apart (world/worldplace.js PLACE_GAP, a hamlet's margin 6, was 3), a camp where people live 14 tiles from every holding (refugees 10), a cave 20 (data/world.js SITE_AWAY, were 6), a hideout 18 from a hamlet (sites.js HIDEOUT_PLACE, was 12) and a monster's lair 352 px from one (WORLD_SCALE.ai.spawn.monsterHold, was 256), so the world round these fights and the start stream's later draws differ. Checked: with those numbers put back every one gives its old value, and W1-W8, B2 and the sums too. Were nearest 2c6d920a, shooter_target 0657adba, range_fallback b39a9a63, firing_arcs 6505e2ab, shot_cycle 8bb24303, moving_draw dc42a756, stunned cfb53387, rout 76e61d04, relocation 79e4e999, tired_movement 0239ba94, crowding 1d56ec57, melee_mode 98e10fb5, regeneration 6c7109c3, pounce ca3565b5, manual_movement 52421df8, frame_dispatch 0bf45e41)
 // (nearest, shot_cycle, held_draw, stunned, withdraw, ordered_target, relocation, crowding, melee_mode, cease_fire, regeneration, pounce, frame_dispatch, frame_gates re-recorded 2026-11-15, on purpose, none for a battle rule: the owner's "the city not build a bridge" and "the farm tile or pasture tile should not overlap with water": once the roads are laid, a ford by a town, city, castle or fort with a road at both ends is built a bridge (worldplace.js PLACE.fordTown, placeTownBridges) and fields keep a tile from water (lots.js FIELD_SHORE), so the generated world these battles are fought on (its tiles, its fields, the draws its making takes) differs. Proof: PLACE.fordTown 0 and FIELD_SHORE 0 give every case again. Was nearest a72dd4f6, shot_cycle 9f36771b, held_draw d39ea946, stunned 35a7571d, withdraw dcf99554, ordered_target a28b742c, relocation eefdbef9, crowding e63d5667, melee_mode 14d5f4d3, cease_fire ce8f1b6a, regeneration 9aa75503, pounce d49be6e7, frame_dispatch 14a24f39, frame_gates 86375bf0)
 // (re-recorded 2026-11-17, on purpose, none for a battle rule: these fights begin on the generated world, and the lab's generator in
 //  the game moved it: every case here holds at 756bbbc and moves at 6bceba2 ("World generation from height", which touches no battle
 //  file: data/world.js, worldterrain.js, map.js, router.js, worldgen.js, worldmap.js, worldplace.js); the Classic world's land hints
 //  back (c630feb: genLandHints, the League's bay) moved them again. Were: shooter_target 4ecf3190, range_fallback 47e47d13, firing_arcs 3e2514c3, shot_cycle 0e17098b, held_draw be58345e, moving_draw e194975c, stunned 7dfaf3a7, withdraw 51273fc2, ordered_target a38fdaa4, tired_movement f4019d06, crowding 1d56ec57, melee_mode 3af1f3ad, cease_fire 7ae428a0, regeneration 69dc2e13, pounce_range 22c1173c, manual_movement b5f42bc0, frame_gates 562d2956)
 // (re-recorded 2026-11-17 again, on purpose, none for a battle rule: the world these fights begin on moved with the owner's "Go
 //  ahead": the Classic world's northern and Karn peaks and its great river back (7570e2c: worldgen.js genElevHints, genValleyHint,
 //  genValleyCut), outposts off every lot and climbable on each side (3993b56: outposts.js built, climbable), goblin camps seeking
 //  hillsides (3993b56: GOBLINS.warren.share) and the outposts held before the sites are drawn (4651eae: Outposts.hold). Were: nearest 2c6d920a, shooter_target 27bc75d0, range_fallback 9f7d1955, shot_cycle 8bb24303, held_draw a912a5dc, moving_draw 5780b914, stunned f6d64e05, rout 90360f14, withdraw 7362c7fa, ordered_target 465d640e, firm_hold 3ec696db, relocation a956ac83, tired_movement 0239ba94, crowding 36c0f08d, cease_fire ce8f1b6a, pounce_range 7df03c84, manual_movement 52421df8, frame_dispatch f4bbb8e1, frame_gates 86375bf0)
 // (re-recorded 2026-11-18, on purpose, none for a battle rule: the world these fights begin on moved with the owner's "sites such as stone
 //  pillar, abandon places, are too close to each other and even too close to the holding": sites kept 14 tiles apart, 8 from any lot and 12
 //  from a holding's centre (data/world.js SITE_SPACE, SITE_AWAY.any), goblin warrens placed first and hideouts trying the wilds first
 //  (world/sites.js), which moves the parties and the save. Were: nearest a72dd4f6, shooter_target 4ecf3190, firing_arcs 6505e2ab, held_draw d31377ac, stunned 7dfaf3a7, rout 621c682e, withdraw dcf99554, firm_hold 9693ce09, tired_movement f4019d06, crowding 8e9b8ff5, melee_mode 98e10fb5, pounce_range 958d986e, manual_movement 1ebd3b66, frame_dispatch 14a24f39, frame_gates 67207f76)
 // (re-recorded 2026-11-19, on purpose, none for a battle rule: your hero's own clock in a fight on the map, HERO_PACE out of his ranks
 //  as on a field, his men's in his group's formation (the owner, 2026-11-18: "Give the hero the same speed boost on the map", "for the
 //  marching in army he need to be at the position": battle.js, actors.js u.ranks); these fights are on the map. Were: ordered_target a38fdaa4, firm_hold 1b182743, relocation 79e4e999, tired_movement 5a31c8bc, melee_mode 14d5f4d3, cease_fire ec7b98b2, frame_dispatch 0bf45e41, frame_gates 562d2956)
 // (re-recorded 2026-11-19, on purpose, none for a battle rule: two at once: battles at real speed, the owner's "not look like slow
 //  motion ... battle not so fast pace": BATTLE_TEMPO and BATTLE_PACE 1, the battle's own rhythm in data/units.js BATTLE_RHYTHM
 //  (move .54, strike 2.2, shot 3.3, dmg .65, morale .33, tire .33); and the world these fights begin on moved with the owner's
 //  "Buildings should not be spawn at the edge of hills": lots, sites placed in play and outposts off a hill's edge by a cost, a
 //  bandits' camp by one nudged to a clear spot near (data/world.js EDGE_PLACE, holding.js campOffEdge), a moving camp never back
 //  onto its own spot (encampments.js), which moves the parties and the save. Were: nearest 67f724fa, shooter_target 0657adba,
 //  range_fallback 47e47d13, shot_cycle 0e17098b, held_draw be58345e, moving_draw e194975c, rout 90644b36, firm_hold 3fb5cc8e,
 //  relocation 33864c16, tired_movement d4ae3854, crowding 36c0f08d, melee_mode 6f61b02f, cease_fire ee7bc5da, regeneration
 //  6c7109c3, pounce ca3565b5, pounce_range 7df03c84, manual_movement b5f42bc0, frame_dispatch ead45111, frame_gates 49c6924a)
 // (re-recorded 2026-12-05, on purpose, with the owner's leave ("Ok"), on Linux Chromium, none for a battle rule: the 23 of 23 cases
 //  that stood off their records, each move traced to its commit by measuring every case at the commits between (nothing moved between
 //  them; measured twice at the head, the same). They were off already by the moves written down at the head of this file and left
 //  unrecorded then (2026-11-30 the gear rebalance and your hero's speed, 2026-12-01 the skill trees; measured at 99e306e). Two since.
 //  The backgrounds' smaller starting bonuses (48a2daa "Reduce Ashmark background starting bonuses", in the codex merge cba7e7a,
 //  2026-12-04; data/progression.js, core/session.js): a veteran soldier's damage bonus 0 for 1, free levels One-Handed 6 for 15 and
 //  Leadership 3 for 8, 30 gold for 60, no standing at home; your hero's numbers, in each snapshot that holds them (every case begins a
 //  soldier's game): every case. Crossings kept apart (babc4ed, 2026-12-05; world/worldplace.js placeApart): the world these fights
 //  begin on moved, 74 crossings for 94 and the roads with them: nearest, shooter_target, range_fallback, firing_arcs, shot_cycle,
 //  held_draw, moving_draw, stunned, rout, ordered_target, firm_hold, relocation, tired_movement, crowding, melee_mode, cease_fire,
 //  regeneration, pounce, pounce_range, frame_gates. Were nearest d6cdc50e, shooter_target 4ecf3190, range_fallback 0096eb2d,
 //  firing_arcs 993d394d, shot_cycle 3120b0ca, held_draw d31377ac, moving_draw 5780b914, stunned 35a7571d, rout bf64e164, withdraw
 //  51273fc2, ordered_target 759241b4, firm_hold e924f014, relocation d17571a5, tired_movement 07bd9781, crowding 1d56ec57, melee_mode
 //  c92dc7f9, cease_fire c134e858, regeneration 69dc2e13, pounce b001f4d3, pounce_range e33a247e, manual_movement 4984728f,
 //  frame_dispatch 97dddc89, frame_gates 53086eaf)
 // (re-recorded 2026-12-10 again, on purpose, on Linux Chromium,
 //  none for a battle rule: walls never on water. Leave: the owner's brief of 2026-12-10, "First, dont spawn holding like this,
 //  wall should never cross the rivers", with these re-records allowed where the rule moves them. Re-recorded: its 17 cases that no
 //  longer gave the recorded value, each to the value it gives on this world. The reason: a walled holding stands where its ring's
 //  room is dry (world/worldplace.js PLACE_DRY: on the classic world Ashford, Saltmere, Brinewatch, Karn Hold, Highmoor and others
 //  move a few tiles), its buildings on its centre's bank (world/lots.js lotBank) and its ring's sides where the line holds no
 //  water (world/mapplan.js dryOff, TOWN_WALL.dryOnly), a band's camp further off a walled one; so the holdings, their roads, works
 //  and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with TOWN_WALL.dryOnly and
 //  PLACE_DRY.on false every case gives its value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held.
 //  Each, old to new: shooter_target 12bb1210 to ae6e1552; firing_arcs 85c88ca3 to 30233c61; moving_draw 71b0f990 to f63abee2;
 //  stunned e1075ce9 to ac01a9fb; rout 66e5fd2e to 7bafb204; withdraw 61befe22 to bdf246fc; ordered_target e91418b2 to 6df27f48;
 //  relocation 8f8e3b87 to a30c2def; tired_movement df31bb23 to bf13ff49; crowding 2fb7986b to c82228fd; melee_mode 5ad6fdb9 to
 //  dd527113; regeneration 520810df to c45a368f; pounce 31037b15 to b630592d; pounce_range d1f66c16 to ccab137c; manual_movement
 //  2226a3f9 to c954a62b; frame_dispatch 3f00a518 to 8733bb24; frame_gates 834111e4 to b54a32a4.)
 // (re-recorded 2026-12-11, on purpose, on Linux Chromium, none for a battle rule: the dry rings' follow-ups. Leave: the owner's
 //  "Push and fix" of 2026-12-11, of the note above's brief. Re-recorded: its 19 cases that no longer gave the recorded value,
 //  each to the value it gives on this world. The reason: on the classic world a dry-walled port's harbour stands clear of the
 //  wall box its dry box would have (world/lots.js estateSpot: Brinewatch's and Saltmere's, stranded under their walls before); a
 //  work no track reaches from its gate's roads goes where one reaches a way within its walk (trackReach all: Saltmere's lumber
 //  camp, Oakhurst's lumber camp and quarry, and its fishing port, which found no room before); and a new world's tracks are laid
 //  again once its small things and pens stand, as a load lays them (world/ringroads.js RingRoads.relay: Highmoor's). So the
 //  works, the tracks and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with
 //  world/lots.js and world/ringroads.js as at 5796f35 every case gives its value as recorded there. Measured twice, the same. rts
 //  on seeds 1, 2 and 44 held. Each, old to new: nearest 72caedb6 to 9728ef06; shooter_target ae6e1552 to 12003bfa; shot_cycle
 //  36571afe to 84df2e06; held_draw ed17dd1a to 9134a480; moving_draw f63abee2 to 71b0f990; stunned ac01a9fb to e1075ce9; rout
 //  7bafb204 to 94ffa414; withdraw bdf246fc to 16da25aa; ordered_target 6df27f48 to e91418b2; firm_hold 569f5d66 to 5c865280;
 //  relocation a30c2def to b1cda155; tired_movement bf13ff49 to 0825b171; crowding c82228fd to 5e2d00bd; melee_mode dd527113 to
 //  e34bffbb; cease_fire 86d7dec2 to 6eacd0ca; regeneration c45a368f to d4904057; pounce_range ccab137c to d1f66c16;
 //  manual_movement c954a62b to a07a73e9; frame_dispatch 8733bb24 to 355a50f4.)
 // (re-recorded 2026-12-12, on purpose, on Linux Chromium, none for a battle rule: levels in the land (T3 of
 //  doc/CASTLE_LINES_LEVELS_DESIGN.md). Leave: the owner's answer of 2026-12-12 to that design's questions, "the holding or castles
 //  should find the best spots. Or world generation should have that kind of layer", and "Go with recommendations" for its waves,
 //  T3 the one that moves the world; read as leave for these too, and told to them so. Re-recorded: its 19 cases that no longer
 //  gave the recorded value, each to the value it gives on this world. The reason: the generator lays tiered hills in the land
 //  (world/worldgen.js labTiers, GEN_TIERS) and eases roads and fords to ramps (reliefOf, GEN_RELIEF.ramp), so the land, its
 //  rivers, roads and holdings move; castles and forts are sited and planned by the land's steps (world/worldplace.js placeTiers,
 //  world/castleplan.js CastlePlan#levels), and these fights begin on that world. No battle rule changed: battle/ringworks.js
 //  RingWorks#lowAt only keeps a garrison's block off a ring's walk, at a siege on the map. Checked: with GEN_TIERS.on false,
 //  GEN_RELIEF.rampN 0, PLACE_FORT.tier 0, PLACE_TIERS.most 0 and CASTLE_PLANS.fit high, step and spread 0 every case gives its
 //  value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: nearest 9728ef06 to
 //  72caedb6; shooter_target 12003bfa to 12bb1210; range_fallback cd49830b to 3dc09a43; firing_arcs 30233c61 to 05a2c8f9;
 //  shot_cycle 84df2e06 to ca3c093e; stunned e1075ce9 to 92589f81; rout 94ffa414 to 7bafb204; withdraw 16da25aa to bfc4405c;
 //  ordered_target e91418b2 to 6df27f48; firm_hold 5c865280 to cb8afce6; relocation b1cda155 to 8f8e3b87; tired_movement 0825b171
 //  to bf13ff49; melee_mode e34bffbb to dd527113; regeneration d4904057 to 520810df; pounce b630592d to 9ab13c33; pounce_range
 //  d1f66c16 to ccab137c; manual_movement a07a73e9 to 2226a3f9; frame_dispatch 355a50f4 to 8733bb24; frame_gates b54a32a4 to
 //  d262ebfc.)
 // (re-recorded 2026-12-13, on purpose, none for a battle rule: your hero's own clothes (the owner, 2026-12-13: "Can you make hero
 //  default sprite more cooler?"): a charcoal coat over a pale shirt, dark breeches, gloves and boots, a gold belt and a long
 //  crimson cape with a gold hem (gfx/people.js HERO_LOOK.bare, SIGNATURE.hero; gfx/dollfigs.js the leather belt's o.beltC), and
 //  these hash every field of every unit, its look among them. Re-recorded: its 23 cases that no longer gave the recorded value.
 //  Checked: with HERO_LOOK.bare as before (outer leather, inner linen, legs dark, no feet, hands or belt) and SIGNATURE.hero's cape
 //  the flag's colour again, every case gives its value as recorded before. Measured twice, the same. Each, old to new: nearest
 //  72caedb6 to e9953206; shooter_target 12bb1210 to 50c502ce; range_fallback 3dc09a43 to 3c1c3f13; firing_arcs 05a2c8f9 to
 //  3e8a30d9; shot_cycle ca3c093e to 30df4dd4; held_draw 9134a480 to 9cc1d112; moving_draw 71b0f990 to f09a9972; stunned 92589f81 to
 //  151d1961; rout 7bafb204 to a680c47a; withdraw bfc4405c to 6a3bc96e; ordered_target 6df27f48 to 69e34dc4; firm_hold cb8afce6 to
 //  7d2c5ff4; relocation 8f8e3b87 to 3c47ad75; tired_movement bf13ff49 to 8f32990f; crowding 5e2d00bd to 44191da5; melee_mode
 //  dd527113 to b72803d7; cease_fire 6eacd0ca to 17cd2026; regeneration 520810df to b17e4ec1; pounce 9ab13c33 to 58be6fc9;
 //  pounce_range ccab137c to 05ef95ba; manual_movement 2226a3f9 to 418ed799; frame_dispatch 8733bb24 to ed716cbc; frame_gates
 //  d262ebfc to 45a3a816.)
 // (re-recorded 2026-12-24, on purpose, on Linux Chromium, none for a battle rule: the streams as one net (the owner, 2026-12-24: "Recheck
 //  small streams/river generation. Make it realistic streams that link to another water sources"; world/worldgen.js genStreams). The world
 //  moves with what was asked, and these fights begin on that world: what begin draws before the game's number. Checked: with
 //  GEN_STREAM.passes 0 and all else of the batch in (the roads' look, heavy men kept from deep water) every case gives its value as
 //  recorded before. Measured twice, the same. Each, old to new: nearest e9953206 to bcdb604a; shooter_target 50c502ce to 29787430; range_fallback 3c1c3f13 to 9793c959; firing_arcs 3e8a30d9 to
 //  56992141; shot_cycle 30df4dd4 to cef1da04; held_draw 9cc1d112 to e576a2ec; moving_draw f09a9972 to ac241f54; ordered_target 69e34dc4 to
 //  9826202e; firm_hold 7d2c5ff4 to baeb0474; relocation 3c47ad75 to 5d236f1d; tired_movement 8f32990f to 81a79409; crowding 44191da5 to
 //  2cbe5105; regeneration b17e4ec1 to 3a30e1d1; pounce 58be6fc9 to edc004d9; manual_movement 418ed799 to f6575309; frame_dispatch ed716cbc
 //  to 3c7ce778; frame_gates 45a3a816 to 20fb049e.)
 // (re-recorded 2026-12-25, on purpose, on Linux Chromium, none for a battle rule: bigger stables, pastures and farms, and nothing
 //  built or pitched on a small stream (the owner, 2026-12-25: "Make stable size more bigger and have realistic portions and props used in
 //  stables. Same goes for farm or pasture", "avoid placing camp fire above small streams (overlap), please audit these kind of
 //  misplacement"; world/lots.js STABLE_YARD, data/world.js STREAM_KEEP; the note over EXPECT in tests/worldprint.js). Every holding
 //  with a stable has its yard, a pasture its steading, and the camps, lairs, caves and outposts that stood on a stream stand beside
 //  it: the world moves with what was asked, and these fights begin on that world: what begin draws before the game's number. No
 //  battle file changed. Checked: on the tree before those two (65f2f7f0) with the rest of the batch in (the band camped at the gate)
 //  every case gives its value as recorded before. Measured twice, the same. Each, old to new: nearest bcdb604a to e9953206;
 //  shooter_target 29787430 to b919ff78; shot_cycle cef1da04 to 7bd1eeb4; moving_draw ac241f54 to 6e5e2dca; stunned 151d1961 to
 //  dbd23ec9; rout a680c47a to 123d2154; ordered_target 9826202e to 69e34dc4; relocation 5d236f1d to 40c188e3; tired_movement
 //  81a79409 to 036ea7f7; crowding 2cbe5105 to 9a81b6db; melee_mode b72803d7 to 31f8633d; cease_fire 17cd2026 to d2cafde4;
 //  regeneration 3a30e1d1 to df099e91; pounce edc004d9 to 58be6fc9; pounce_range 05ef95ba to f8c429f4; frame_dispatch 3c7ce778 to
 //  fa58c730; frame_gates 20fb049e to dfac98de.)
 const expected={"nearest":"e9953206","shooter_target":"b919ff78","range_fallback":"9793c959","firing_arcs":"56992141","shot_cycle":"7bd1eeb4","held_draw":"e576a2ec","moving_draw":"6e5e2dca","stunned":"dbd23ec9","rout":"123d2154","withdraw":"6a3bc96e","ordered_target":"69e34dc4","firm_hold":"baeb0474","relocation":"40c188e3","tired_movement":"036ea7f7","crowding":"9a81b6db","melee_mode":"31f8633d","cease_fire":"d2cafde4","regeneration":"df099e91","pounce":"58be6fc9","pounce_range":"f8c429f4","manual_movement":"f6575309","frame_dispatch":"fa58c730","frame_gates":"dfac98de"};
 // (fields added since with no part in a fight are held out, 2027-01-02: your wins at the joust, and the two proficiencies of the mini games,
 //  Smithing and Thievery, in every character's table; ui/knackgrow.js. Without them every recorded value stands)
 const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>k!=='joustWins'&&!((k==='smith'||k==='thief')&&x[k]&&x[k].xp!==undefined)).map(k=>[k,stable(x[k])])):x;
 const hash=x=>{let h=2166136261;for(const c of JSON.stringify(stable(x)))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(16).padStart(8,'0')};
 const cases=['nearest','shooter_target','range_fallback','firing_arcs','shot_cycle','held_draw','moving_draw','stunned','rout','withdraw','ordered_target','firm_hold','relocation','tired_movement','crowding','melee_mode','cease_fire','regeneration','pounce','pounce_range','manual_movement','frame_dispatch','frame_gates'];
 try{
  Math.random=t.seeded(610);Kit.game(2922619581);/* (the number its world drew when these values were recorded: tests/kit.js Kit.game) */t.act('begin','soldier');G.quietEvents=true;t.W.lords=[];
 // (the snapshots hold your army's point on the map and the ground under it, fixed here: where a new game left you on the old hand-made map,
 // on the ground there, the road by Ashford's gate)
  P.x=584;P.y=680;t.WM.battleSite=()=>t.battleSiteOf({tx:36,ty:42,t:t.T_ROAD,c:'grass',name:'Road',kinds:[4,4,4,0,4,4,0,0,4],road:{ns:true}});t.GUIDE.on=false;t.BDEPLOY.on=false;t.BAUTO.on=false;t.AUTOSK.on=false;t.BLOOD.on=false;
  window.__actorMeasure=measure0;(0,eval)('measureField=()=>({top:40,bot:560})');
  for(const [index,name] of cases.entries()){
   Math.random=t.seeded(700+index);(0,eval)('MANUAL_HERO=false');P.troops={hum_levy:2,hum_bow:1,hum_mage:1};P.comps={};P.hp=40;P.sp=80;P.mp=20;P.morale=70;P.slots=Array(10).fill(null);P.gear.weapon=t.gearId('sword',0);P.gear.offhand=null;
   if(name==='frame_dispatch'){P.comps={brann:{ap:0,role:''}};t.compInit('brann')}
   G.mode='world';G.modal=false;G.keys={};G.mouse.in=false;G.enc={kind:'party',ref:{cool:0,x:P.x+8,y:P.y},list:['militia','militia','archer','tiger','troll','dragon'],allies:[],foes:[]};
   t.startBattle({enemies:G.enc.list,tournament:false});const B=t.B,inf=B.units.filter(q=>q.team===0&&q.type==='hum_levy'),u=inf[0],bow=B.units.find(q=>q.team===0&&q.type==='hum_bow'),mage=B.units.find(q=>q.team===0&&q.type==='hum_mage'),es=B.units.filter(q=>q.team===1),e=es[0],g=B.groups[testGroup('inf')];
   // (running: a battle opens ready, frozen till Start Battle, since f8cfe32; the cases that step it saw it frozen)
   B.ready=false;B.paused=false;B.noMorale=true;B.obs=[];B.t=2;B.speed=1;B.slow=0;B.hx.stop=0;B.hx.inv=0;B.hx.sp=1000;B.hx.mp=1000;B.cam=null;
   B.units.forEach((q,i)=>{q.hp=q.max=10000;q.cd=999;q.grp=null;q.x=600+i*20;q.y=500;q.s={...q.s};q.rt=0});B.hero.x=70;B.hero.y=70;u.x=200;u.y=250;u.sx=u.sy=0;bow.x=150;bow.y=300;bow.face=1;bow.aimA=0;bow.sx=bow.sy=0;mage.x=140;mage.y=400;e.x=260;e.y=250;es[1].x=360;es[1].y=250;es[2].x=520;es[2].y=300;g.placeAt(u.x,u.y);B.groups[testGroup('arc')].placeAt(bow.x,bow.y);
   B.arrows=[];B.parts=[];B.floats=[];B.slashes=[];B.corpses=[];B.vfx=[];G.shake=0;G.msgs=[];
   let calls=0;const stream=t.seeded(900+index);Math.random=()=>{calls++;return stream()};const result={},strikes=[],strike=(a,b)=>strikes.push([a.id,b.id]);
   if(name==='nearest'){e.hp=0;es[1].x=210;es[1].rout=true;es[2].x=225;es[2].y=250;result.nearest=t.nearest(u).id;ok(result.nearest===es[2].id,'nearest ignores dead/friendly units and discounts routing enemies')}
   else if(name==='shooter_target'){e.x=100;e.y=300;es[1].x=300;es[1].y=300;es[2].x=200;es[2].y=300;result.first=t.shooterTarget(bow).id;es[2].rout=true;result.second=t.shooterTarget(bow).id;ok(result.first===es[2].id&&result.second===es[1].id,'shooters prefer nearest in-arc live foes over closer rear targets and routers')}
   else if(name==='range_fallback'){es.slice(2).forEach(q=>q.hp=0);e.x=900;e.y=300;es[1].x=800;es[1].y=300;result.target=t.shooterTarget(bow).id;ok(result.target===es[1].id,'out of range, shooters fall back to the nearest enemy')}
   else if(name==='firing_arcs'){bow.grp=testGroup('arc');B.groups[testGroup('arc')].face=Math.PI;B.groups[testGroup('arc')].currentFacing=Math.PI;e.x=250;e.y=300;es[1].x=100;es[1].y=300;result.group=[t.inArc(bow,e),t.inArc(bow,es[1])];bow.walkA=0;result.walk=t.inArc(bow,e);result.magic=t.inArc(mage,e);ok(!result.group[0]&&result.group[1]&&!result.walk&&result.magic,'current group heading stays authoritative through slot movement; all-round casters preserve their arcs')}
   else if(name==='shot_cycle'){bow.cd=0;bow.s.aim=.1;bow.s.reload=.2;t.shotStep(bow,null,e,true,false,110,-50,0,0,.01,strike);result.drawing=!!bow.shot;t.shotStep(bow,null,e,true,false,110,-50,0,0,.11,strike);ok(result.drawing&&!bow.shot&&strikes.length===1&&bow.cd>0,'completed draws invoke the supplied strike and enter reload')}
   else if(name==='held_draw'){bow.shot={t:.11,aim:.1};t.shotStep(bow,null,e,false,false,110,-50,0,0,t.SHOOT.hold+.1,strike);ok(!bow.shot&&!strikes.length,'a held draw with no shot to loose is let down after the existing timeout')}
   else if(name==='moving_draw'){bow.shot={t:.01,aim:.2};t.shotStep(bow,null,e,true,true,110,-50,1,0,.03,strike);result.human=!bow.shot;bow.s.race='elf';bow.shot={t:.01,aim:.2};t.shotStep(bow,null,e,true,true,110,-50,1,0,.03,strike);ok(result.human&&bow.shot&&bow.shot.t>.01,'ordinary foot archers cancel while moving; mobile elf archers keep drawing')}
   else if(name==='stunned'){u.stun=.2;u.shot={t:0,aim:.2};t.aiUnit(u,.1,strike);ok(u.stun===.1&&u.x===200&&!u.shot&&!strikes.length,'stun interrupts actor movement, drawing and strikes')}
   else if(name==='rout'){u.rout=true;u.shot={t:0,aim:.2};t.aiUnit(u,.1,strike);ok(u.x<200&&!u.shot&&!strikes.length,'routed units delegate to escape movement instead of fighting')}
   else if(name==='withdraw'){u.grp=testGroup('inf');g.order='withdraw';u.x=B.exit.x;t.aiUnit(u,.1,strike);ok(u.left&&B.withdrawn===1&&!strikes.length&&!B.lost.hum_levy,'withdrawn units leave alive without striking or recording a casualty')}
   else if(name==='ordered_target'){u.grp=testGroup('inf');g.tgt=es[1];e.x=210;t.aiUnit(u,.1,strike);ok(u.tgt===e&&u.near===e&&g.tgt===es[1],'a unit can fend off an immediate threat without changing its commander target')}
   else if(name==='firm_hold'){u.grp=testGroup('inf');g.firm=true;t.aiUnit(u,.1,strike);ok(u.x===200&&u.y===250&&!u.spdNow&&!strikes.length,'firm hold does not chase an enemy outside melee reach')}
   else if(name==='relocation'){u.grp=testGroup('inf');g.moveTo(400,250);e.x=212;u.cd=0;t.aiUnit(u,.1,strike);ok(u.x>200&&t.relocating(u,g)&&!strikes.length,'relocating units break off and move instead of striking nearby foes')}
   else if(name==='tired_movement'){u.grp=testGroup('inf');g.order='charge';g.walk=false;g.run=true;e.x=500;es.slice(1).forEach(q=>q.hp=0);u.sta=100;t.aiUnit(u,.1,strike);result.fresh=u.spdNow;u.x=200;u.sta=0;t.aiUnit(u,.1,strike);result.spent=u.spdNow;ok(result.spent>0&&result.spent<result.fresh*.7,'spent units walk more slowly even when commanded to run')}
   else if(name==='crowding'){e.x=222;es[1].x=245;es[1].y=270;[B.hero,bow,mage].forEach((q,i)=>{q.x=221+i;q.y=250});u.tgt=e;u.blockT=t.CROWD.wait;t.crowdTarget(u,.1);ok(u.alt===es[1]&&u.tgt===es[1]&&u.altT===t.CROWD.keep,'blocked melee units temporarily choose a nearby foe with room')}
   else if(name==='melee_mode'){bow.grp=testGroup('arc');B.groups[testGroup('arc')].melee=true;e.x=160;e.y=300;bow.cd=0;bow.shot={t:0,aim:.2};t.aiUnit(bow,.1,strike);ok(bow.inMelee&&!bow.shot&&!B.arrows.length&&e.hp<10000,'melee mode puts a shooter bow away and executes a sidearm blow')}
   else if(name==='cease_fire'){bow.grp=testGroup('arc');B.groups[testGroup('arc')].cease=true;bow.cd=0;e.x=200;e.y=300;t.aiUnit(bow,.1,strike);result.ceased=!bow.shot;B.groups[testGroup('arc')].tgt=e;t.aiUnit(bow,.1,strike);ok(result.ceased&&bow.shot,'cease-fire suppresses free shooting but allows an explicit target')}
   else if(name==='regeneration'){const q=es.find(q=>q.type==='troll');q.hp=100;t.monsterAbility(q,.25);result.healed=q.hp;q.hp=q.max-.5;t.monsterAbility(q,1);ok(result.healed===101&&q.hp===q.max,'regeneration keeps its rate and maximum-health cap')}
   else if(name==='pounce'){const q=es.find(q=>q.type==='tiger');q.x=300;q.y=250;q.ab=0;u.x=360;t.monsterAbility(q,.1);ok(q.x===350&&q.ab===4.5&&u.hp<10000,'pounce retains its distance, impact and cooldown')}
   else if(name==='pounce_range'){const q=es.find(q=>q.type==='tiger');B.units.filter(q=>q.team===0&&q!==u).forEach(q=>q.hp=0);q.x=300;q.y=250;q.ab=0;u.x=1000;t.monsterAbility(q,.1);result.far=q.x===300;u.x=310;t.monsterAbility(q,.1);ok(result.far&&q.x===300&&u.hp===10000,'pounce does not fire outside its existing minimum/maximum range')}
   else if(name==='manual_movement'){(0,eval)('MANUAL_HERO=true');G.keys={d:true,shift:true};const x=B.hero.x,sp=B.hx.sp;t.updateHero(.1);ok(B.hero.x>x&&B.hx.sp<sp,'the retained manual hero driver still moves and spends sprint stamina')}
   else if(name==='frame_dispatch'){B.units.forEach(q=>{q.s.spd=0;q.cd=999});const dragon=es.find(q=>q.type==='dragon'),troll=es.find(q=>q.type==='troll'),comp=B.units.find(q=>q.comp);dragon.x=400;dragon.y=250;dragon.br=0;u.x=420;troll.hp=100;es.find(q=>q.type==='tiger').ab=999;t.updateBattle(.02);result.clocks={hero:B.hero.cd,troop:u.cd,comp:comp.cd};ok(B.hero.cd===999-.02*t.SPEED.hero&&u.cd===999-.02&&comp.cd===u.cd&&dragon.br===3.5&&troll.hp>100,'frame dispatch preserves separate hero/troop clocks, character delegation and monster activation')}
   else if(name==='frame_gates'){B.units.forEach(q=>q.s.spd=0);B.paused=true;t.updateBattle(.02);result.pause=u.cd===999;B.paused=false;B.deploy=true;t.updateBattle(.02);result.deploy=u.cd===999;B.deploy=false;B.hx.stop=1;t.updateBattle(.02);result.freeze=u.cd===999;B.hx.stop=0;t.updateBattle(.02);ok(result.pause&&result.deploy&&result.freeze&&u.cd<999,'pause, deployment and hit-stop gate actors at the same frame boundary')}
   // Morale is group-owned (BattleResolve) and covered by the morale suites; these fingerprints check actor behaviour.
   const MORALE_STATE_KEYS=['resolve','mor','mor0','confidence','cohesion','outmatched','overwhelmed','lossStrain','breakT','breakLimit','confidenceBlockedUntil','sideShockAt','flankAt','shockAt','outAt','rallied','shattered'];
   // (left out, 2027-01-01: weaponStyle, the metal his weapon is drawn in on the 3D figure (people.js weaponFinish); a look, no rule)
   const clean=x=>{if(x instanceof HTMLCanvasElement)return{canvas:[x.width,x.height]};if(x instanceof t.Unit)return{definition:x.key,role:x.role||'troop'};if(x&&typeof x==='object'){if(B.units.includes(x))return{unit:x.id};if(Array.isArray(x))return x.map(clean);return Object.fromEntries(Object.entries(x).filter(([k,v])=>!['weaponStyle','currentFacing','targetGroupId','targetUnitId'].includes(k)&&!MORALE_STATE_KEYS.includes(k)&&(k!=='shieldWall'||v!==false)).map(([k,v])=>[k,clean(v)]))}return x};
   const fingerprint=hash(clean({units:B.units.map(q=>({...q})),groups:B.groups,arrows:B.arrows,parts:B.parts,floats:B.floats,slashes:B.slashes,vfx:B.vfx,hero:B.hx,
    field:{t:B.t,over:B.over,withdrawn:B.withdrawn,fledMine:B.fledMine,slain:B.slain,lost:B.lost},messages:G.msgs,result,strikes,calls,next:[Math.random(),Math.random(),Math.random()]}));
   if(expected[name])ok(fingerprint===expected[name],name+' matches independent-group actors ('+fingerprint+')');else o.push('SNAP '+name+' '+fingerprint);
   ok(t.B===B&&!B.over,name+': fixture remains in combat without encounter resolution');
  }
 }catch(e){o.push('EXC '+e.message+' '+e.stack)}finally{delete t.WM.battleSite;Math.random=random0;t.AUTOSK.on=skills0;t.BLOOD.on=blood0;(0,eval)('MANUAL_HERO='+manual0);if(window.__actorMeasure){(0,eval)('measureField=window.__actorMeasure');delete window.__actorMeasure}}
 const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d);
};
