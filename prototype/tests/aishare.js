'use strict';
window.ARENA=true;// (the battle screen's own rules, on its own field: tests/harness.js; missed at f8c7c00, so a world battle's muster)
// Groups handed to the AI one by one (deploy.js aiHas, setGroupsAuto, autoKey): the captain orders only the groups it has, your
// others keep your orders; an order of yours takes a group back; A with nothing selected, the whole army as ever (and the whole
// army flagged group by group plays exactly as the whole-army AI, whose fingerprint is the one recorded before the change); the
// AI badge on the card, the icon and the AI button. Allies in green (battle.js SIDE): their soldiers' cloth, health bars and
// minimap dots by pixels, yours blue, theirs red.
// (moved 2026-11-30, on purpose, every case, on Linux Chromium: the owner, "Now rebalance all equipments and make set bonus": the
//  characters on these fields (companions, lords and their men in the game's ordinary gear by tier: world/characters.js) fight with
//  the re-tuned weapons (greatsword 2.5 a tier, warhammer 4 and 2.5, axe 1.8 and 1.6) and armour sets (three pieces of one material
//  worn: data/gear.js GEAR_SETS, core/items.js setMods); your hero's starting kit (a wooden sword) is unchanged. Not re-recorded
//  here: the recorded values are the owner's machine's; to be measured there)
// (moved 2026-11-30 again, on purpose, the whole army's (seed 4242), on Linux Chromium: the owner, "Make hero speed in battle less":
//  your hero's pace in it (data/speed.js HERO_SPEED: on foot 39.6, was 50; his quicker clock no longer on his steps, battle.js
//  HERO_STRIDE). Checked: with HERO_SPEED {foot:50, ride:50, clock:true} it gives its value as before (722d5dd2 here, now 18eabb64).
//  Not re-recorded: to be measured on the owner's machine)
// (moved 2026-12-01, on purpose, the whole army's (seed 4242) alone, on Linux Chromium: the owner, "Also let companions and lords use
//  weapon skills": the champions in it (a lord, a companion) know the art of the weapon they hold (battle/weaponarts.js artKnown,
//  data/abilities.js WEAPON_ARTS.ai) and cast it. Checked: with WEAPON_ARTS.ai.on false it gives its value as before (18eabb64 here,
//  now be9435f0); every other case here, and every case of attackrules, actorrules, battlesetup, battleresolution and battlecommands,
//  as before either way. Not re-recorded: to be measured on the owner's machine)
// (moved again 2026-12-01, the same case alone: the owner, "Also make enemy lords use the charged skills": its lord knows his
//  people's charged skill (data/abilities.js LORD_CHANT, battle/weaponarts.js lordChant) and casts it, its charge first. Checked: with
//  LORD_CHANT.on false it gives be9435f0 as before, now 0b702774; every other case here and in the five battle suites as before
//  either way. Not re-recorded)
// (moved 2026-12-06, on purpose, none for a battle rule, on Linux Chromium: the owner, "Now to improve the layout and variants".
//  Every holding's lots moved (a heart before each gate, three forms for its houses: world/lots.js LOT_HEART, LOT_FORMS;
//  doc/HOLDING_VARIANTS_DESIGN.md §2 "As built"), and these fights begin on that world: what begin draws before the game's number.
//  No battle file changed. Checked: with the layout rules off (the note over EXPECT in tests/worldprint.js) every case gives its
//  recorded value. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's. As measured
//  here, twice the same: the whole-army AI's battle (seed 4242) 96b335b7, recorded d621fd13; the rest held)
// (moved again 2026-12-07, on purpose, none for a battle rule, on Linux Chromium: the owner, "Yes, go with your recommendations and
//  build step 1". A walled holding keeps few gates, its other roads are led round the walls and its works' tracks keep clear of
//  them or come in by a postern (step 1 of doc/CASTLE_LAYOUT_DESIGN.md; world/ringroads.js, world/mapplan.js MapPlan#rule, foots),
//  and these fights begin on that world: what begin draws before the game's number. No battle rule changed: battle/worldbattle.js
//  nearestOf only readies a grid no search had readied, where it threw before (tests/nofreeze.js met it); these values are the same
//  with and without it. Checked: with the roads not led (the note over EXPECT in tests/worldprint.js) every case gives the value
//  measured on 2026-12-06, above. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's.
//  As measured here, twice the same: the whole-army AI's battle (seed 4242) 8529dc1e, recorded d621fd13; every other case gives its
//  recorded value)
// (re-recorded 2026-12-07, on purpose, on Linux Chromium, none for a battle rule. Leave: the owner's "Yes go with 2 but also fix
//  the building slot to attach to the grid", their answer when step 2 was offered together with re-recording these six suites'
//  values; read as leave for both, and told to them so. Re-recorded: its one case that no longer gave the recorded value, to the
//  value it gives on this world. Two reasons. The moves noted above and not recorded then (the notes since its last record): no
//  case stands where those left it. And this batch's, which moved the whole-army AI's battle (seed 4242): every holding's own
//  buildings stand in slots and its roads come in as streets along the grid (world/lots.js LOT_GRID, world/streets.js TownStreets),
//  and these fights begin on that world: what begin draws before the game's number. Step 2 of the castle plans is in the same batch
//  (world/mapplan.js MapPlan#bank, step) and moves none of the world's own fingerprints. No battle rule changed:
//  battle/ringworks.js only keeps men off a gate's tower that is not drawn, at a siege on the map (the check below keeps it, and
//  gives the old values). Checked: with this batch's rules off (the note over EXPECT in tests/worldprint.js) every case gives the
//  value measured on 2026-12-07, above. Measured twice, the same. Each, old to new: the whole-army AI's battle (seed 4242) d621fd13
//  to 9c75085a.)
// (re-recorded 2026-12-07 again, on purpose, on Linux Chromium, none for a battle rule: step 3 of doc/CASTLE_LAYOUT_DESIGN.md.
//  Leave: the owner's "Please complete 3 as well", after the last batch's report told them these six suites' values move with the
//  world (and §9's question 2, answered "Yes, go with your recommendations": the steps that move lots re-record the world's
//  fingerprints); read as leave for these too, and told to them so. Re-recorded: its one case that no longer gave the recorded
//  value, to the value it gives on this world. The reason: a fort or a castle is laid out by a plan now (world/castleplan.js
//  CastlePlan, data/castleplans.js CASTLE_PLANS): its curtain's box round its keep, its buildings in slots along its walls, its
//  works before its gate, its roads brought round to its one gatehouse; and these fights begin on that world: what begin draws
//  before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.on false every case gives the value recorded
//  before. Measured twice, the same. Each, old to new: the whole-army AI's battle (seed 4242) 9c75085a to 78a793f8.)
// (re-recorded 2026-12-08, on purpose, on Linux Chromium, none for a battle rule: steps 4 and 5 (its first half) of
//  doc/CASTLE_LAYOUT_DESIGN.md. Leave: the owner's "Ok go step 4, 5 and 6" (and section 9's question 2, answered "Yes, go with your
//  recommendations": the steps that move lots re-record the world's fingerprints), read as leave for these too, as for steps 2 and
//  3, and told to them so. Re-recorded: its one case that no longer gave the recorded value, to the value it gives on this world.
//  The reason: a castle's keep stands in its own walled ward, its way in bent through that ward's gate (world/mapplan.js WardWall),
//  and a fort or a castle takes an arrangement chosen by its land, culture, neighbour and seed (world/castleplan.js
//  CastlePlan.choose: Frosthelm a road fort, Dustfang a horde ring, Tidewatch a water castle); and these fights begin on that
//  world: what begin draws before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.use A alone and inner.on
//  false every case gives the value recorded before. Measured twice, the same. Each, old to new: the whole-army AI's battle (seed
//  4242) 78a793f8 to 10b2541e.)
// (re-recorded 2026-12-08 again, on purpose, on Linux Chromium, none for a battle rule: the mountains (doc/MOUNTAINS_DESIGN.md
//  steps 1 to 4) and steps 5 (its second half) and 6 of doc/CASTLE_LAYOUT_DESIGN.md, with their rounds for any world. Leave: the
//  owner's "Go with your recommendations" (the mountains) and "Ok go step 4, 5 and 6", as before, and "Go to the next steps skip
//  full testing for each and test only relevant": one re-record for the batch. Re-recorded: its one case that no longer gave the
//  recorded value, to the value it gives on this world. The reason: the generator lays a mountain massif with highland about it
//  (world/worldgen.js genMassif, GEN_MOUNT), so the land, its roads and holdings move; a castle's wards may join and a city takes a
//  plan (world/castleplan.js, world/cityplan.js); and these fights begin on that world: what begin draws before the game's number.
//  No battle rule changed. Checked: with battle/terrain.js and battle/worldbattle.js as at the last re-record (2801460: the flyers'
//  skip, openNear and the step off rock taken out) every case gives these same values. Measured twice, the same. rts on seeds 1, 2
//  and 44 held. Each, old to new: the whole-army AI's battle (seed 4242) 10b2541e to 1ce77537.)
// (re-recorded 2026-12-09, on purpose, on Linux Chromium, none for a battle rule: step 5c of doc/CASTLE_LAYOUT_DESIGN.md, castles
//  and forts on strong ground with their backs to the cover. Leave: the owner's "Go with your recommendations, and for the layout
//  that has a castle at the edge, normally they have mountains cover their back" and "Go to the next steps skip full testing for
//  each and test only relevant": one re-record for the batch. Re-recorded: its one case that no longer gave the recorded value, to
//  the value it gives on this world. The reason: the generator moves a castle or fort up to 6 tiles to ground with one side covered
//  by water, rock or a drop (world/worldplace.js placeStrongAll, PLACE_FORT.cover), after the hamlets stand; its plan turns its
//  back to the cover (world/castleplan.js; data/castleplans.js CASTLE_PLANS.cover); roads through a ring are led round it
//  (world/streets.js detour). So holdings, their roads and the land claimed move, and these fights begin on that world. No battle
//  rule changed. Checked: with PLACE_FORT.cover 0 and CASTLE_PLANS.cover off every case gives its value as recorded before.
//  Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: the whole-army AI's battle (seed 4242) 1ce77537 to
//  1f107d70.)
// (re-recorded 2026-12-10, on purpose, on Linux Chromium, none for a battle rule: the moat as water, wider and all the way round.
//  Leave: the owner's brief of 2026-12-10, "Please check moat, consider them as water and make sure they blend well with water
//  and other tiles. Moat should be wider as well and should completely place around walls (if any)", with these re-records
//  allowed where the moat moves them. Re-recorded: its one case that no longer gave the recorded value, to the value it gives on
//  this world. The reason: a moated ring's band is 2 tiles now (TOWN_WALL.moat.width) and closed round it (world/mapplan.js
//  MapPlan#ditch, moatWays), so the roads led round it, its posterns (foots) and its works outside (world/lots.js wallBox,
//  estateSpot: a work the band leaves no room for is looked for farther out) move; the tiles, the holdings' lots and the land
//  claimed move (worldprint W1, W3, W4), and these fights begin on that world (you start at Ashford, a moated city). No battle
//  rule changed. Checked: with TOWN_WALL.moat.width 0 every case gives its value as recorded before. Measured twice, the same.
//  rts on seeds 1, 2 and 44 held.
//  Each, old to new: the whole-army AI's battle (seed 4242) 1f107d70 to 966d9016.)
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m),t=T,G=t.G,P=t.P,W=t.W,cmd0=t.command,hp0=t.HPBARS.on;
 const hash=x=>{let h=2166136261;for(const c of JSON.stringify(x))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(16).padStart(8,'0')};
 // (a fixed battle: your spearmen, archers, knights and hero; an allied lord's spearmen and archers; the enemy's militia, archers, riders)
 // (each seed's new game's number, as its world drew it when these values were recorded: tests/kit.js Kit.game)
 const GAMES={4242:3274385148,77:3608185037,1:323779780};
 const battle=seed=>{Math.random=t.seeded(seed);Kit.game(GAMES[seed]);t.act('begin','soldier');G.quietEvents=true;t.GUIDE.on=false;t.BDEPLOY.on=false;t.BAUTO.on=false;
  P.troops={hum_spear:8,hum_bow:6,hum_knight:4};P.comps={};const ally=W.lords.find(l=>l.fac==='vale');
  ally.inside=null;ally.dead=false;ally.lv=3;ally.xp=0;ally.renown=24;ally.sk=Object.fromEntries(t.LORD_SK.map(k=>[k,{lv:1,xp:0}]));ally.troops=['hum_spear','hum_spear','hum_bow','hum_bow'];
  const enemies=['militia','militia','militia','militia','militia','militia','archer','archer','archer','archer','horse','horse'];G.mode='world';G.modal=false;t.hidePanel();
  G.enc={kind:'party',ref:{x:P.x,y:P.y,cool:0},list:enemies,allies:[ally],foes:[]};t.startBattle({enemies,tournament:false});t.beginFight();return t.B};// (Start Battle: a battle opens ready since f8cfe32)
 const run=(B,s)=>{Kit.progress('AI simulation',{until:s,units:B.units.length});let next=B.t+10;while(B.t<s&&!B.over){t.updateBattle(1/30);if(B.t>=next){Kit.progress('AI simulation step',{time:B.t});next=B.t+10}}};
 const print=B=>hash({u:B.units.map(u=>[u.id,u.x,u.y,u.hp,!!u.rout,u.tgt&&u.tgt.id]),g:Object.entries(B.groups).map(([id,g])=>[id,g.order,g.ax,g.ay,g.form,g.run,g.targetGroupId]),c:Object.entries(B.captains||{}).map(([k,c])=>[k,c.post,c.commit])});
 const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:'Key'+k.toUpperCase(),bubbles:true}));
 const role=(B,r)=>t.playerGroups().find(id=>B.groups[id].role===r);
 try{
  // (all three re-recorded 2026-11-01, on purpose, at the sweep fix after the night of 2026-10-31; this suite now on the battle
  // screen (ARENA, missed at f8c7c00) and its battle started (Start Battle, f8cfe32): since 696de87 opened every battle paused it hung
  // to the runner's timeout. Found commit by commit on the first-parent history (a worktree at each commit, this suite as now):
  // the whole army's f8ef51d3 held till 9405d0a; from 696de87 to 177605b the battle never started (no value); f8cfe32 (battles open
  // ready, formed up) 802ca814, f78dd88 (battle start centred) 4b4be247, 322d202 (a codex merge) 71bc6583, 8a9eab7 (armour has a
  // value) c443cd3a, 9167b37 (blocks, parries, dodges) 488d5375, 7abcc4c (the glades) 6d88429b, 8ba1919 (the Spear and Bow
  // ladders) 58857a97, bbefddd (proficiency) 407533f6, 72cbebc (AI armies rank) 87ad5f30, fa23bde (battles longer) 5c1677ce;
  // the lab's, morale off 596d6d9c and on 17c1387b, held till 8a9eab7 (5e2548f3, 66510895), then 761b3ec (Skip to the end) off
  // d53ced7f, 58ed321 (no stuck armies) on 81f763e1, 8ba1919 on 74613a99, bbefddd off 39a09206 and on 756da8bc, fa23bde off
  // d3bf0fc7 and on bca3376e (803bd3a's). Then the night's troop tree and AI march styles: whole 8038c047, lab off 35c3a4b8,
  // on 8d8f4210; checked: with data/units.js, races.js, matchups.js and world/holding.js as at 803bd3a and march.js marchLayout's
  // style null, all three are 803bd3a's again. Were f8ef51d3, 596d6d9c and 17c1387b. The lab with morale off: every group flagged
  // one by one no longer plays the very battle the whole army does (9e6168ac against 35c3a4b8; at 803bd3a too): to look into)
  // ======== the whole army: the A key with nothing selected (its old path) against every group flagged one by one. Fingerprints
  // recorded on the code before groups could be handed over (commit 13af1f5). A battle's start leans on what earlier battles left
  // in the page (its caches): the world battle is this page's first, as it was recorded; the lab's are compared after one to warm up
  // (re-recorded 2026-10-21, 8146f06e to 29dca01d: the wild game placed by its woods (a1c79a2..56f7e97) draws the shared
  // randomness differently before the battle; missed then, as the five battle fingerprint suites were re-recorded in 4d8ca8c)
  // (re-recorded 2026-10-21 S4: story and content systems on named streams, seeded per world and per game (owner accepted once); the estates' sort keys drawn before sorting, 29dca01d to b739f365: begin draws the game's number and places the wild game and the
  // beasts from their own streams, so the shared Math.random the battle starts from is elsewhere; with the streams switched back to
  // Math.random it is 29dca01d as before; the AI's play unchanged)
  // (its start reads the world and begin's draws: on the generated classic world its own fingerprint, recorded with G1-G8
  // (doc/WORLD_DESIGN.md §15.2, wave 3's last merge, 2026-10-22); the old hand-made map's b739f365 went with the map, D49)
  // (the generated world's e07350a9 re-recorded 2026-10-22, was d43b9569: agent S's clearings, estate tracks and farther estates
  //  moved the ground round the test's band; with those rules off d43b9569 again, the old map's b739f365 held)
  // (the generated world's d43b9569 re-recorded 2026-10-22, was a9b664e0: the battle's ground is where the test's band stands on the
  //  generated world, which K's roads and lots (1f40a5a), M's crossings and O's climates moved; the old map's b739f365 held)
  // (and 1bda01e3 re-recorded 2026-10-22 (agent U), was d43b9569: the generated classic seed starts with its land's bands and beasts
  //  (data/world.js DENSITY.grow), more draws before the battle; with it at today's counts d43b9569 holds; the old map's held)
  // (the generated world's 71be41f4 re-recorded 2026-10-22, was d43b9569: the owner's fifth play-test (agent R: the desert's
  //  water, springs, ponds and oases, worldgen.js) moves the generated world, and with it begin's draws and the battle's ground;
  //  with those rules off d43b9569 as before; the old map's b739f365 held)
  // (the generated world's 1f049224 measured together 2026-10-22 at the merge of agents S and R (each proved its own rules off
  //  above); the old map's b739f365 held)
  // (the generated world's 05ee3f4a measured together 2026-10-22 at the merge of agents R (the generator's water: no desert rain, terminal lakes, springs, ponds and oases), S (estate tracks, forest clearings, estates farther out, oases drawing holdings, stage 7 regrown, roads round ponds) and U (the camps grown with the land, port piers preferring the sea) on main 880b6e7; each agent proved its own rules off give the values before)
  // (the generated world's 18d74563 re-recorded 2026-10-23, on purpose, the owner's play-test of 2026-10-22 (agent GP: tests/
  //  worldprint.js W1-W8): the ground of the battle moves with the world; with those rules off 05ee3f4a as before)
  // (the generated world's 1e654a07 re-recorded 2026-10-23, on purpose, the building redesign's stage 3 (agent S3: tests/
  //  worldprint.js W1-W8): the towns laid out again with the models, the sites round them, so begin's draws and the battle's
  //  ground move; was 18d74563)
  // (the generated world's 28831f27 re-recorded 2026-10-23, on purpose, the owner's hideouts deep in the wilds (agent HO: tests/
  //  worldprint.js W6-W8, B2): 30 hideouts on the wild land (was 61), so begin's draws move; with every hideout rule off, and with
  //  only their placement and count off, 1e654a07 as before)
  // (the generated world's f8ef51d3 re-recorded 2026-10-23, on purpose, workplaces where they make sense (agent EW: tests/
  //  worldprint.js W1, W3-W8, B2): estates where their land suits them, so begin's draws and the battle's ground move; with the new
  //  rules off 28831f27 as before)
  // (the whole army's re-recorded 2026-11-01, on purpose, for battle lanes (the owner: "keep battle lanes"; world/marchstyles.js
  //  lanes): your army opens in its march's lanes (setup.js arrangeMarch), not round the old ring; with march.js and marchstyles.js as
  //  before, 8038c047 again. The lab's (no march) held. Was 8038c047)
  // (the lab's re-recorded 2026-11-01, on purpose, on top of the battle lanes: an AI group's stand that ends its charge is a move, its
  //  men breaking off to go (the owner's cavalry fix, battlecontrol.js standAt): off 1511059e, on d96fe005; with that one rule off,
  //  35c3a4b8 and 8d8f4210 again (the Footman's morale 45 and riders' rides ended with no foe in sight move neither). The whole
  //  army's a1fc7122 held. Were 35c3a4b8 and 8d8f4210. With morale off the lab still differs group by group (44d81b58), as before)
  // (all three re-recorded 2026-11-01, on purpose: men fill the nearest free place (the owner, 2026-11-01); core/assign.js SLOTFILL): a group's slots go to its men by the
  //  least walking in all (formations.js layForm), its formation laid again for those left as a man falls and its free men trading
  //  places every second (battlecontrol.js refill), so the battles move: the whole army 3fed1564, the lab off 4ff105ae, on e060c954
  //  (on: every group flagged one by one plays the very same battle; off still differs group by group, e8999927, as before). With
  //  SLOTFILL.on false all three are a1fc7122, 1511059e and d96fe005 again. Were a1fc7122, 1511059e and d96fe005)
  // (all three re-recorded 2026-11-01: unit kits step 2 (the owner, 2026-11-01). The whole army moved by RANKS.statsOnly alone (a rank's
  //  stats, no skill from a rank); the lab's two by RANKS.statsOnly, KITS.brace (Brace a stance, the AI bracing it; the spears' front
  //  no longer braced always) and KITS.cap (no Fire arrows for a lab's archers: no lord), each on its own. Checked: every part of
  //  step 2 off, all three as before (the lab off still differs group by group, e8999927, as at base; now 9097d2ed). Were 3fed1564, 4ff105ae, e060c954)
  // (all three re-recorded 2026-11-07, on purpose: their battles' field pinned (measureField 40..560, BVW 1000, as battlesetup's), here
  //  for these three only. Unpinned, the field was laid out from the runner's window and its HUD: at 4c3601d, where they were
  //  recorded, this runner gives 8a61f3fc, 7c7e4f6a, 2de2307c in a 1280 x 720 window and fd58d6a7, 7291f478, 8d1d5199 in an 800 x 600
  //  one, never 8b85de03, 26a692d4, 7a5669e3. Pinned, 800 x 600, 1024 x 768 and 1280 x 720 give the same. Found commit by commit,
  //  pinned: the lab's two (834fb179, 3dd396f0) the same from 4c3601d to d84458e, the battle's rules unchanged; the whole army's,
  //  fought on the world by your start, moved only by the world's ground and begin's draws: 4c3601d e8493d7e, 58e6c1a (hamlets)
  //  74c0e623, 141476c 81a35d0e, 54c76b5 c8508662, d81af0c baab014f, 41a155d d13244d9, 79eb05b 9444f8ef, dfe8caa f1c3a98d,
  //  72b3d9a (a fort kind) 64dbd481, 2c86d20 (streets) 87cb1481. Were 8b85de03, 26a692d4 (off), 7a5669e3 (on))
  window.__aiMeasure=t.measureField;window.__aiView=[t.BVW,t.BVH];(0,eval)('measureField=()=>({top:40,bot:560});BVW=1000;BVH=BH');
  // (re-recorded 2026-12-10 again, on purpose, on Linux Chromium,
  //  none for a battle rule: walls never on water. Leave: the owner's brief of 2026-12-10, "First, dont spawn holding like this,
  //  wall should never cross the rivers", with these re-records allowed where the rule moves them. Re-recorded: its 1 case that no
  //  longer gave the recorded value, each to the value it gives on this world. The reason: a walled holding stands where its ring's
  //  room is dry (world/worldplace.js PLACE_DRY: on the classic world Ashford, Saltmere, Brinewatch, Karn Hold, Highmoor and others
  //  move a few tiles), its buildings on its centre's bank (world/lots.js lotBank) and its ring's sides where the line holds no
  //  water (world/mapplan.js dryOff, TOWN_WALL.dryOnly), a band's camp further off a walled one; so the holdings, their roads,
  //  works and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with TOWN_WALL.dryOnly
  //  and PLACE_DRY.on false every case gives its value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held.
  //  Each, old to new: the whole-army AI's battle (seed 4242) 966d9016 to a89d641d.)
  // (re-recorded 2026-12-11, on purpose, on Linux Chromium, none for a battle rule: the dry rings' follow-ups. Leave: the owner's
  //  "Push and fix" of 2026-12-11, of the note above's brief. The reason: on the classic world a dry-walled port's harbour stands
  //  clear of the wall box its dry box would have (world/lots.js estateSpot: Brinewatch's and Saltmere's, stranded under their
  //  walls before); a work no track reaches from its gate's roads goes where one reaches a way within its walk (trackReach all:
  //  Saltmere's lumber camp, Oakhurst's lumber camp and quarry, and its fishing port, which found no room before); and a new
  //  world's tracks are laid again once its small things and pens stand, as a load lays them (world/ringroads.js RingRoads.relay:
  //  Highmoor's, which a save and load laid a tile on). So the works, the tracks and the land claimed move, and this fight begins
  //  on that world. No battle rule changed. Checked: with world/lots.js and world/ringroads.js as at 5796f35 it gives its value as
  //  recorded there. Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: the whole-army AI's battle (seed
  //  4242) a89d641d to 503d24a9.)
  // (re-recorded 2026-12-12, on purpose, on Linux Chromium, none for a battle rule: levels in the land (T3 of
  //  doc/CASTLE_LINES_LEVELS_DESIGN.md). Leave: the owner's answer of 2026-12-12 to that design's questions, "the holding or
  //  castles should find the best spots. Or world generation should have that kind of layer", and "Go with recommendations" for its
  //  waves, T3 the one that moves the world; read as leave for these too, and told to them so. The reason: the generator lays
  //  tiered hills in the land (world/worldgen.js labTiers, GEN_TIERS) and eases roads and fords to ramps (reliefOf,
  //  GEN_RELIEF.ramp), so the land, its rivers, roads and holdings move; castles and forts are sited and planned by the land's
  //  steps (world/worldplace.js placeTiers, world/castleplan.js CastlePlan#levels), and this fight begins on that world. No battle
  //  rule changed: battle/ringworks.js RingWorks#lowAt only keeps a garrison's block off a ring's walk, at a siege on the map.
  //  Checked: with GEN_TIERS.on false, GEN_RELIEF.rampN 0, PLACE_FORT.tier 0, PLACE_TIERS.most 0 and CASTLE_PLANS.fit high, step
  //  and spread 0 it gives its value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new:
  //  the whole-army AI's battle (seed 4242) 503d24a9 to 3450e9cc.)
  // (re-recorded 2026-12-21, on purpose, on Linux Chromium: two moves, each traced. (1) None for a battle rule: the holdings' men
  //  ride out and bands keep off holdings (cad41a22, which re-recorded worldprint W4-W8 and B2 but missed this one; found by bisecting
  //  b121af8d..d25e02bb), so the world this fight begins on moves: 3450e9cc to d7a75bd6. (2) The skill fixes (the owner, 2026-12-21,
  //  "now build batch C, the skill fixes"; doc/PROFICIENCY_DESIGN.md 11e): the lords in it cast their charged skill (LORD_CHANT: the
  //  human lord's War Banner, the others' Earthquake), and those changed: the banner a live zone, one a side, 10 s, cooldown 20
  //  (battle/abilities.js Banners); the quake 1.6x damage, a 1 s stun, cooldown 10. Checked: with LORD_CHANT.on false this tree and
  //  d25e02bb both give d6025a95. Measured twice, the same. rts on seeds 1, 2 and 44 held; attackrules, actorrules, battlesetup,
  //  battleresolution and battlecommands held. Old to new: the whole-army AI's battle (seed 4242) d7a75bd6 to 73cbce05.)
  {const B=battle(4242);B.noMorale=true;B.sel=null;key('a');const a=B.auto&&t.aiAll();run(B,60);const fp=print(B),REC='bb72ecdf';/* (re-recorded 2027-01-02, on purpose, none for a battle rule: c74ee66a before; the tilt yards (world/lots.js TILT_YARD) move the ways of the world this fight is fought on; checked: with them off it is as before) (re-recorded 2027-01-02, on purpose, none for a battle rule: 19a6edab before; the drill grounds and arenas (world/lots.js DRILL_YARD, ARENA_YARD) move the lots and ways of the world this fight is fought on; checked: with both off it is as before) (re-recorded 2026-12-31, on purpose, none for a battle rule: f14f7eec before; holdings' fronts turn to the roads led round their walls (world/lots.js Layout#face), and this fight is fought on the world at Ashford, whose house by it turned) (re-recorded 2026-12-29, on purpose, none for a battle rule: the stable's yard a tile wider (the owner, "Stables field or tracks is too small right?", world/lots.js STABLE_YARD, gfx/stableyard3d.js), and this fight is fought on the world at Ashford: its yard stood 201 px from the fight's middle, off its ground (196 px), and stands 149 px from it now, on it, and the farm cottage beside it turned to face the other way; every other lot there is as it was. The commit holds no battle file (lots.js, stableyard3d.js, stable3d.js's drawing, the engine's models); the tree before it (b4638fdb) gives 7224ecd1 still; every other case here, the five battle suites and rts on seeds 1, 2 and 44 held. Measured twice, the same. Was 7224ecd1) (re-recorded 2026-12-28, on purpose, none for a battle rule: the main gates on good ground and their roads led there (the owner, "Make sure the main gate is big enough and not blocked by environment or landscape", world/mapplan.js MapPlan#rule, before, reseat), and this fight begins on the world; with those world files as before it is c6a1a241 still) (re-recorded again 2026-12-26, on purpose, none for a battle rule: the curved town walls (the owner, "Re design wall styles a variations. Are threre a circle?", world/mapplan.js MapPlan#curve) lead some of the world's roads elsewhere, and this fight begins on the world; with the curves off it is 820f5ff8 as before) (re-recorded 2026-12-26, on purpose, none for a battle rule: this fight begins where your hero stands on the world, with a lord of the world beside you, and the world moved: the fenced outposts, the harbours and the ruins (2e7f26be with the mills off) and the mills in the world (the owner's "Ok"; 820f5ff8). Each new game here is given the number it drew when these values were recorded (tests/kit.js Kit.game), and with it every case of the five battle suites and every other case here gives its recorded value on this world; measured twice, the same. Was ee09c7d9) (re-recorded 2026-12-25, on purpose, none for a battle rule: bigger stables, pastures and farms, nothing built or pitched on a small stream, the note in tests/actorrules.js; 63d53136 again on the tree before them (65f2f7f0) with the gate camp in; measured twice, the same) (re-recorded 2026-12-24, on purpose, none for a battle rule: the streams as one net, the note in tests/actorrules.js; 73cbce05 again with GEN_STREAM.passes 0; measured twice, the same) (re-recorded 2026-12-05, on purpose, with the owner's leave ("Ok"), on Linux Chromium, none for a battle rule: two moves, each traced to its commit: the backgrounds' smaller starting bonuses (48a2daa in the codex merge cba7e7a: a veteran soldier's damage bonus 0 for 1, free levels One-Handed 6 for 15, Leadership 3 for 8), your hero's numbers in this fight, 86d1365d to a7940de8; crossings kept apart (babc4ed), the world this fight begins on, a7940de8 to d621fd13. Was 86d1365d) *//* (re-recorded 2026-12-03, on purpose, with the owner's leave ("Ok"), on Linux Chromium: the lone groups (87dd39a; the owner, "Make enemy or monster can be a group of one unit as well") roll whether a new outlaw band is one man alone, which moves the world this fight begins on; with the weapon arts and the lords' charged skills above it was 0b702774 here, never re-recorded (5a730df7 the owner's PC's, to be measured again there); every other case here and in the five battle suites as before) /* (re-recorded 2026-11-19 again, on purpose, none for a battle rule: battles at real speed, the owner's "not look like slow motion ... battle not so fast pace": BATTLE_TEMPO and BATTLE_PACE 1, the battle's own rhythm in data/units.js BATTLE_RHYTHM (move .54, strike 2.2, shot 3.3, dmg .65, morale .33, tire .33); and the world these fights begin on moved with the owner's "Buildings should not be spawn at the edge of hills": lots, sites placed in play and outposts off a hill's edge by a cost, a bandits' camp by one nudged to a clear spot near (data/world.js EDGE_PLACE, holding.js campOffEdge), a moving camp never back onto its own spot (encampments.js), which moves the parties and the save; was 8871ac58) (re-recorded 2026-11-19, on purpose, none for a battle rule: your hero on HERO_PACE out of his ranks in a fight on the map as on a field, his men's clock in formation (battle.js, actors.js u.ranks); was 3f0adfb7) (re-recorded 2026-11-18 again, on purpose, none for a battle rule: the sites spaced apart and from the holdings (SITE_SPACE) move the world it is fought on; was 2caf71c2) (re-recorded 2026-11-17 again, on purpose, none for a battle rule: the world it is fought on moved with the owner's "Go ahead": the Classic world's peaks and great river back (7570e2c), outposts off every lot and climbable (3993b56), goblin camps seeking hillsides (3993b56) and the outposts held before the sites are drawn (4651eae). Was 857ad841) *//* (re-recorded 2026-11-17, on purpose, none for a battle rule: the generated world it is fought on moved, first at 6bceba2 ("World generation from height", no battle file touched: at 756bbbc it holds), then with the Classic world's land hints back (c630feb: genLandHints, the League's bay). Was 9b167495) *//* (re-recorded 2026-11-15, on purpose, none for a battle rule: the owner's "the city not build a bridge" and "the farm tile or pasture tile should not overlap with water": once the roads are laid, a ford by a town, city, castle or fort with a road at both ends is built a bridge (worldplace.js PLACE.fordTown, placeTownBridges) and fields keep a tile from water (lots.js FIELD_SHORE), so the generated world these battles are fought on (its tiles, its fields, the draws its making takes) differs. Proof: PLACE.fordTown 0 and FIELD_SHORE 0 give every case again. Was 8cb7dc7d) *//* (re-recorded 2026-11-14, on purpose, none for a battle rule: an outpost keeps its whole picture off the roads (world/outposts.js onRoad, OUTPOST_PLACE.foot), so some outposts stand elsewhere and the world round the fight differs. Checked: with foot [0,0,0,0] it gives 3fe92453 again. Was 3fe92453) *//* (re-recorded 2026-11-14, on purpose, none for a battle rule: the owner, “make sure that holdings are not too close to each other (spread out more) and camps are not too close to the holding. Caves, monster lair should be more far away as well”: the holdings about 1.3 times as far apart (world/worldplace.js PLACE_GAP, a hamlet's margin 6, was 3), a camp where people live 14 tiles from every holding (refugees 10), a cave 20 (data/world.js SITE_AWAY, were 6), a hideout 18 from a hamlet (sites.js HIDEOUT_PLACE, was 12) and a monster's lair 352 px from one (WORLD_SCALE.ai.spawn.monsterHold, was 256), so the world round these fights and the start stream's later draws differ. Checked: with those numbers put back every one gives its old value, and W1-W8, B2 and the sums too. Was 5cc212db) *//* (re-recorded 2026-11-14, on purpose, none for a battle rule: the camps where people live are placed kind by kind from the start stream, so the world's later first draws (herds, bands, beasts) start elsewhere. Checked: with the old travellers' placement put back over the rest of the change, 2971b63a again. Was 2971b63a) *//* (re-recorded 2026-11-13, on purpose: the owner, "starting hero power seems too strong", "reduce stats or attributes bonus", "make skill harder to unlock": your hero's numbers lower (data/progression.js HERO_BASE, LEVEL.dmg, a past's bonus), the pasts' origins halved (data/tree.js ORIGINS), a node 60% at its proficiency's 100 (TREE_SCALE.most), and nodes cost by kind and open at a proficiency's level (TREE_COST, TREE_GATE), the ally lord's tree and numbers move; the AI's rules unchanged. Checked: with those numbers put back (the new tiers and icons kept) every one is as recorded. Was 34089c10) *//* (re-recorded 2026-11-10, on purpose: standards phase 3 (doc/OUTPOSTS_DESIGN.md): no band is raised within OUTPOST.safe tiles of a held standard (world.js spawnBandit), so the first bands stand elsewhere and the world this battle is drawn from moves. Proof: OUTPOST.safe 0 gives 801f2ddc. Was 801f2ddc) /* (re-recorded 2026-11-09, on purpose: more bonus nodes on each path (the owner, "add more attribute nodes to each proficiency"): the ally lord's tree and numbers move; the AI's rules unchanged. Was 1b2c54c4) *//* (re-recorded 2026-11-08, on purpose: the round tree (bonus nodes on the paths; lords walk them to their class's nodes, an active skill first): the ally lord's tree and numbers move; the AI's rules unchanged. Was 748a4ea3) *//* (re-recorded 2026-11-08, on purpose: the owner, Skyrim's loop (doc/PROFICIENCY_DESIGN.md §11): your level and points, the nodes' strength by proficiency, proficiencies' power smaller, attributes gone into bonuses, lords' trees a point a level; the ally lord's numbers and yours move, the AI's rules unchanged. Was 02f8ccde) *//* (re-recorded 2026-11-08, on purpose: the trees by proficiency and the level's choice (your record's fields, your ally's lord's trees); checked as the battle suites were: with the others choosing no node and the old tp and level numbers, as before. Was fffe2908) *//* (re-recorded 2026-11-08, on purpose, for Proficiency: your hero starts at level 0 with the past's free One-Handed 20 (power 2), so he hits harder and the battle runs another way; with the new rules put back (no free start, level 1, companions as before, the third blow at One-Handed 3) it is 87cb1481 as before) *//* (re-recorded 2026-11-02, on purpose: a man who cannot reach his slot gives it up after MARCH_MOVE.formTry s and stands, in his group (actors.js slotGiveUp; the owner: "the unit can try to get into a formation but after 5 secs or xxx cooldown timer then it just stop trying and stand there", "this will apply to all formations in marching or in battle"). Proof: MARCH_MOVE.formGiveUp false gives 9831ec17 again. Was 9831ec17) *//* (re-recorded 2026-11-01, on purpose: the melee hold (actors.js MELEE_HOLD: a man-sized fighter at his foe holds till the foe is 1 px past his reach (no further than he strikes), as a shooter keeps his range; a big beast wades on; the owner, 2026-11-01: "the fighter that I fight in battle map seems to move weird, jiggering left right"). Proof: MELEE_HOLD.on false gives e11df4f3 again. Was e11df4f3) */
   ok(a&&fp===REC,'A with nothing selected, your army and an ally’s against the enemy (seed 4242, no morale): the whole-army AI plays the very battle it did before ('+fp+', recorded '+REC+', '+B.t.toFixed(1)+' s)')}
  {const L=t.BattleLab,Gp=(type,count)=>({type,count}),lab=mor=>{if(L.active)L.exit();G.mode='world';G.modal=false;L.start({leftGroups:[Gp('hum_spear',16),Gp('hum_bow',12),Gp('hum_knight',6)],rightGroups:[Gp('hum_levy',20),Gp('hum_bow',12),Gp('hum_spear',10)],deploy:false,ai:false,paused:false,morale:mor,seed:42});return t.B};
   Math.random=t.seeded(1);Kit.game(GAMES[1]);t.act('begin','soldier');G.quietEvents=true;t.GUIDE.on=false;const REC={false:'deab9bb6',true:'e782d8e8'};/* (re-recorded 2026-11-19, on purpose, none for a battle rule: battles at real speed, the owner's "not look like slow motion ... battle not so fast pace": BATTLE_TEMPO and BATTLE_PACE 1, the battle's own rhythm in data/units.js BATTLE_RHYTHM (move .54, strike 2.2, shot 3.3, dmg .65, morale .33, tire .33) (the lab's field is not the world's, so the placement leaves it); were 834fb179, 3dd396f0) (re-recorded 2026-11-02, on purpose: a man who cannot reach his slot gives it up after MARCH_MOVE.formTry s and stands (actors.js slotGiveUp; the owner: "this will apply to all formations in marching or in battle"): morale on moves. Proof: MARCH_MOVE.formGiveUp false gives 78b049cc again; morale off held (26a692d4), its group-by-group run still the old b74a2857. Was 78b049cc) *//* (re-recorded 2026-11-01, on purpose: the melee hold (actors.js MELEE_HOLD: a man-sized fighter at his foe holds till the foe is 1 px past his reach (no further than he strikes), as a shooter keeps his range; a big beast wades on; the owner, 2026-11-01: "the fighter that I fight in battle map seems to move weird, jiggering left right"). Proof: MELEE_HOLD.on false gives dcc12042 and 72de7bc6 again; off still differs group by group (b74a2857), as before. Were dcc12042, 72de7bc6) *//* (re-recorded 2026-11-01: the AI's brace timing, commander.js chargeIn, moves both; labs start with the rank's morale, lab.js, moves morale on with it. Proof by reverting one at a time: base fc11fd1a/a6411007, the lab fix alone the same, the brace alone dcc12042/6013d269. Were fc11fd1a, a6411007) */run(lab(false),60);// (to warm up)
   for(const mor of [false,true]){let B=lab(mor);B.sel=null;key('a');const a=B.auto;run(B,60);const whole=print(B);
    B=lab(mor);t.setGroupsAuto(t.playerGroups(),true,true);const b=!B.auto&&t.aiAll();run(B,60);const each=print(B);
    ok(a&&b&&whole===REC[mor]&&each===whole,'lab, morale '+(mor?'on':'off')+': the whole-army AI as recorded before ('+whole+', recorded '+REC[mor]+'), and every group flagged one by one plays the very same battle ('+each+')')}
   if(L.active)L.exit()}
  if(window.__aiMeasure){(0,eval)('measureField=window.__aiMeasure;BVW=window.__aiView[0];BVH=window.__aiView[1]');delete window.__aiMeasure;delete window.__aiView}
  // ======== two groups to the AI, the rest yours
  {const B=battle(4242);B.noMorale=true;B.units.forEach(u=>{u.hp=u.max=u.max*5});// (a foe tough enough to last the minute, and your
   // army too, so a group is still there for the orders after it: on the generated world your archers fell within it)
   const inf=role(B,'inf'),arc=role(B,'arc'),cav=role(B,'cav'),hand=t.playerGroups().filter(g=>g!==inf&&g!==arc);
   // (your knights sent back to a corner and holding there; your hero holding)
   B.groups[cav].moveTo(60,t.fieldTop()+30);B.sel=[inf,arc];key('a');
   ok(t.aiHas(B.groups[inf])&&t.aiHas(B.groups[arc])&&hand.every(g=>!t.aiHas(B.groups[g]))&&!B.auto&&t.aiAny()&&!t.aiAll(),'A with two groups selected: only those two are the AI’s ('+[inf,arc].join(', ')+'), the rest yours ('+hand.join(', ')+')');
   const bt=document.getElementById('bAuto');ok(bt.getAttribute('aria-pressed')==='mixed'&&bt.classList.contains('some'),'the AI button shows some of your army the AI’s');
   t.setOrderUI();const card=g=>document.querySelector('.ucard[data-grp="'+g+'"]');
   ok(card(inf).querySelector('[data-st="ai"]')&&card(arc).querySelector('[data-st="ai"]')&&!card(cav).querySelector('[data-st="ai"]')&&/the AI in command/.test(card(inf).title),'their unit cards carry the AI badge, yours none'+' ('+[inf,arc,cav].map(g=>g+': '+(card(g)?card(g).title:'no card')).join(' | ')+')');
   // (the field icon: the badge first beside it, its violet rim drawn; a pixel within 30 of the rim's colour: since cd4ec51 the badge
   // is round (ui/icons.js uiCanvasBadge; the AI's, its "AI" lettering, since 564e5ce always so), its rim a stroke drawn smooth, so
   // its pixels are blended at its edges, none of them the exact colour; the pixel badge, as ever, too)
   t.frame();const it=t.iconLayout(0).find(x=>x.g===inf);t.frame();const ic=B.icons.find(r=>r.g===inf),cx=document.querySelector('canvas').getContext('2d', { willReadFrequently: true });
   let violet=0;if(ic){const K=t.unitIconScale(),S=t.UICON.s,d=cx.getImageData(ic.x+(S+2)*K,ic.y,9*K,9*K).data;for(let i=0;i<d.length;i+=4)if(Math.hypot(d[i]-0xb4,d[i+1]-0x8c,d[i+2]-0xf0)<30)violet++}
   ok(it&&it.st[0]==='ai'&&violet>=10,'and their icons on the field: the AI badge beside it ('+violet+' violet rim pixels)');
   // (who gives the AI's orders to whom: every order to a group of yours while the captains think, command())
   const M=['hold','moveTo','toHold','queueTo','placeAt','standAt','attack','charge','advance','withdraw','setWalk','setRun','setFlag','setForm','useAbility','faceTo'],P0={},got={};let inCmd=false;
   for(const m of M){P0[m]=t.BattleControl.prototype[m];t.BattleControl.prototype[m]=function(...a){if(inCmd&&this.team===0&&this.player)(got[this.id]=got[this.id]||new Set()).add(m);return P0[m].apply(this,a)}}
   window.__cmd0=cmd0;window.__inCmd=v=>{inCmd=v};(0,eval)('command=function(dt){window.__inCmd(true);try{return __cmd0(dt)}finally{window.__inCmd(false)}}');
   const keep=g=>{const q=B.groups[g];return JSON.stringify([q.order,q.ax,q.ay,q.form,q.files,q.run,q.walk,q.firm,q.cease,q.skirmish,q.melee,q.shieldWall,q.targetGroupId,q.targetUnitId,q.queue])};
   run(B,4);const before=Object.fromEntries(hand.map(g=>[g,keep(g)])),t0=B.t;
   try{run(B,64)}finally{for(const m of M)t.BattleControl.prototype[m]=P0[m];(0,eval)('command=__cmd0')}
   const ordered=Object.keys(got);
   ok(ordered.includes(inf)&&ordered.includes(arc)&&ordered.every(g=>g===inf||g===arc),'over '+Math.round(B.t-t0)+' s the AI ordered only the groups it has ('+ordered.map(g=>g+': '+[...got[g]].join('/')).join('; ')+')');
   ok(hand.every(g=>keep(g)===before[g])&&(B.t-t0>=59||B.over),'your other groups keep your orders untouched all the while, 60 s or the battle’s end ('+hand.join(', ')+'; '+(B.t-t0).toFixed(1)+' s'+(B.over?', won':'')+')'+hand.filter(g=>keep(g)!==before[g]).map(g=>' '+g+': '+before[g]+' → '+keep(g)).join(''));
   ok(Object.values(B.groups).some(g=>g.ally)&&B.captains&&B.captains.ally&&B.captains[0],'your allies keep their own captain beside yours');
   // ======== an order of yours takes that group back, the other stays the AI's
   B.sel=arc;t.rtsOrder(200,300);ok(!t.aiHas(B.groups[arc])&&t.aiHas(B.groups[inf])&&t.aiAny(),'a move to an AI group of yours takes that group back, the other stays the AI’s');
   B.sel=inf;t.setOrder('hold');ok(!t.aiAny()&&!B.auto&&!t.BAUTO.on,'Hold to the other: nobody left the AI’s, the whole-army choice off');
   B.sel=[inf,arc];key('a');B.sel=inf;t.setForm('loose');ok(!t.aiHas(B.groups[inf])&&t.aiHas(B.groups[arc]),'a formation button takes its group back too');
   B.sel=arc;key('a');ok(!t.aiAny(),'A again on a group the AI has: back to you')}
  // ======== A with nothing selected: the whole army, on and off (as ever); with some of it the AI's, All hands it all
  {const B=battle(77);B.sel=null;key('a');ok(B.auto&&t.aiAll()&&t.BAUTO.on&&document.getElementById('bAuto').getAttribute('aria-pressed')==='true','A with nothing selected: the AI has your whole army (remembered: BAUTO)');
   key('a');ok(!B.auto&&!t.aiAny()&&!t.BAUTO.on,'A again: all yours');
   const inf=role(B,'inf');B.sel=inf;key('a');B.sel='all';key('a');ok(B.auto&&t.aiAll(),'some of it the AI’s, A with All selected hands it the whole army');
   B.sel=inf;t.rtsOrder(300,300);ok(!B.auto&&!t.aiHas(B.groups[inf])&&t.playerGroups().filter(g=>g!==inf).every(g=>t.aiHas(B.groups[g]))&&!t.BAUTO.on,'then an order to one group takes back that group alone');
   t.setAuto(false,true)}
  // ======== allies in green: their soldiers' cloth, health bars and minimap dots (yours blue, theirs red)
  {const B=battle(4242);t.HPBARS.on=true;const cx=document.querySelector('canvas').getContext('2d', { willReadFrequently: true });
   const pick=s=>B.units.find(u=>u.hp>0&&!u.hero&&!u.leader&&!u.s.big&&t.sideKey(u)===s),U={own:pick('own'),ally:pick('ally'),foe:pick('foe')};
   const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),PP=t.PPAL,cloth={own:PP.blue,ally:PP.forest,foe:PP.red};
   const count=(d,cols,tol=0)=>{let n=0;for(let i=0;i<d.length;i+=4)if(cols.some(c=>Math.abs(d[i]-c[0])<=tol&&Math.abs(d[i+1]-c[1])<=tol&&Math.abs(d[i+2]-c[2])<=tol))n++;return n};
   const res={};
   // (each drawn where your own soldier stands, and seen: this fight is fought on the map, and a soldier behind one of its buildings
   // or out of sight shows none of his pixels: the first militiaman, once Wardenhall was laid out by its plan, 2026-12-07)
   const all0=B.units,at={x:U.own.x,y:U.own.y};for(const s of ['own','ally','foe']){const u=U[s],was=[u.x,u.y,u.hid];u.x=at.x;u.y=at.y;u.hid=0;B.cam.z=3;B.cam.fit=false;t.camCentre(u.x,u.y-8);B.units=[u];try{t.frame()}finally{B.units=all0}const p=t.fromField({x:u.x,y:u.y}),z=B.cam.z,h=t.unitSprite(u.type,t.spriteTeam(u),false,u.v).ch;
    const body=cx.getImageData(Math.round(p.x-6*z),Math.round(p.y-(h-2)*z),12*z,(h-2)*z).data,bar=cx.getImageData(Math.round(p.x-12*z),Math.round(p.y-(h+10)*z),24*z,12*z).data;
    res[s]={cloth:Object.fromEntries(['own','ally','foe'].map(k=>[k,count(body,cloth[k].map(hex))])),bar:Object.fromEntries(['own','ally','foe'].map(k=>[k,count(bar,[hex(t.SIDE[k].ui)])])),squares:count(bar,[hex(t.UNIT_HEALTH.healthy)])};[u.x,u.y,u.hid]=was}
   info('pixels by side (cloth: each side palette\'s pixels on the soldier; bar: each side colour over his head; squares: the px of his health squares): '+JSON.stringify(res));
   ok(res.ally.cloth.ally>=6&&res.ally.cloth.own===0&&res.own.cloth.own>=6&&res.own.cloth.ally===0&&res.foe.cloth.foe>=6,'an allied soldier wears green, yours blue, theirs red (his sprite’s pixels)');
   /* (health is squares over each man now, coloured by how hurt he is, not by his side: ui/individualhealth.js UNIT_HEALTH, 2026-11-22; his side is told by his cloth) */ok(['own','ally','foe'].every(s=>res[s].squares>=6&&res[s].bar[s]===0),'each man\'s health squares over his head, in health\'s colour whatever his side ('+['own','ally','foe'].map(s=>res[s].squares).join(', ')+' px)');
   // (the small map: those three alone on it, each dot its side's colour; one of them running, the paler shade)
   // (its own canvas, laid in the round button: battle/camera.js drawFieldMini; the owner, 2026-12-13)
   const all=B.units,r=t.miniRect(),b=t.fieldMiniBox(),kx=r.w/t.BW,ky=r.h/t.BH;
   const dot=(u,k)=>{const f=t.FIELD_FACE,q=f.width/b.w,X=(r.x+u.x*kx+.5-b.x)*q,Y=(r.y+u.y*ky+.5-b.y)*q,d=f.getContext('2d').getImageData(Math.round(X-2),Math.round(Y-2),5,5).data;return Object.fromEntries(['own','ally','foe'].map(s=>[s,count(d,[hex(t.SIDE[s][k])],24)]))};
   t.camReset();B.units=[U.own,U.ally,U.foe];try{t.frame()}finally{B.units=all}
   const D={own:dot(U.own,'ui'),ally:dot(U.ally,'ui'),foe:dot(U.foe,'ui')};info('minimap dots: '+JSON.stringify(D));
   ok(D.ally.ally>0&&D.ally.own===0&&D.own.own>0&&D.own.ally===0&&D.foe.foe>0,'on the small map an allied soldier is a green dot, yours blue, theirs red');
   U.ally.rout=true;B.units=[U.ally];try{t.frame()}finally{B.units=all;U.ally.rout=false}
   const R=dot(U.ally,'rout');ok(R.ally>0,'one of them running: the paler green ('+JSON.stringify(R)+')');
   const ag=Object.values(B.groups).find(g=>g.ally);ok(t.sideKey(ag)==='ally'&&t.OPATH.ally.move===t.SIDE.ally.rgb&&t.SIDE.ally.plate.every(c=>!t.SIDE.own.plate.includes(c)),'their icons and order paths take the same green (one table: battle.js SIDE)');
   B.over=true;B.endT=0}
 }catch(e){o.push('EXC '+e.message+' '+e.stack)}
 finally{if(window.__aiMeasure){(0,eval)('measureField=window.__aiMeasure;BVW=window.__aiView[0];BVH=window.__aiView[1]');delete window.__aiMeasure;delete window.__aiView}if(window.__cmd0)(0,eval)('command=__cmd0');t.HPBARS.on=hp0;t.BAUTO.on=false;if(t.B){t.B.over=true;t.B.endT=0}}
 const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d);
};
