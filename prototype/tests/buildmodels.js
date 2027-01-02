'use strict';
// Every building as a model (engine/buildmodels.js, the world-map building redesign at the owner's scale, stage 3's models; the game
// still draws the old ones): a model for every one of PX.BUILDING_TYPES and the sites (ruins, shrine, cave), each people, its facings
// (4; the castle centres straight on), the climates; each at its size from the one table (PX.MODEL_SIZES: objects 16, every building
// at least 32), nothing cut off, true pixels, the navy outline round the silhouette only; one model a building, simply turned (its
// four facings from the same plan: the same parts, sizes and features, at the same scale); the front view shows a door, its walls at
// least about a third of the building's height; (W4) its side views at least three quarters of its front's width (the long and thin
// aside), never a 1 px stick above a roof (authored fine poles and pennants aside), never a sprite of one material; never a square backdrop (the picture never fills a whole edge of its cell; its ground
// and shadow reach the edge only thinly); the households each building holds; the snow overlay by thirds, cached, inside the body
// and the ground, more with more snow, solid shapes rather than a speckle; the peoples' roofs; the clusters' buildings and roles; the
// same spec the same pixels (a hash a type, to see when the look changes); and the cost of a big holding's first view.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m);
// (recorded for W4's polish of the owner's scale (2026-10-22: plans about square so the sides show as wide as the front, storeys of
// 12 px and 9 px doors, finials and crosses 2 px, a cone's tip never a stick, the crane, the cave, the mine head and the windmill
// redone, rough rock and crowns, the fit judged on every facing's pixels: every picture changed): a type's and a cluster's every
// picture, ground, shadow and snow, hashed; W5 (2026-10-22), the elves' hall made elven without trees, the spire and an elves'
// village hall in the same language (a leaf roof, pale living wood, moon lavender, arched doors and windows): those three re-recorded)
// (2026-10-22, re-recorded at the merge of the four culture kits (agents CV, CK, CA, CS: each culture's own houses, working
//  buildings, clusters and centres) with the shared textures for a culture's materials (model.js PX.MODEL_EXTRA.textures)):
//  every people builds in its own culture's kit now)
// (2026-10-31, re-recorded: the clusters re-laid so their buildings stand apart, none hidden behind another (the owner: "some
//  clustered builds are a bit off"): every cluster moved, here and in each culture's block; no type changed)
// (2026-11-06, recorded: two new clusters, nothing else changed: a town's hall and market (townhall: "towns stand open", no citadel
//  but the capital's) and a fort's tower and barracks (fort: the new fort kind), here and in each culture's block)
// (2026-11-06, re-recorded: a townhouse's upper storey jettied front and back alike (one side only read as a storey shifted a pixel
//  side on, the owner): townhouse and cluster:townhall here; the Vale's townhouse and townhall, the Clans' townhouse, townhall, row and
//  quarter in their blocks (their own houses jettied the same, build-karn.js khouse); nothing else changed)
// (2026-11-06, all re-recorded: no long line of one colour (the owner: "a very large line that happens to be mono colour"): model.js
//  breakRuns shades a pixel every few along any run of more than RUNS.len alike; every picture changed, its plan and shape none.
//  Proof: RUNS.len 999 gives the values before. Here and in every culture's block)
// (2026-11-07, all re-recorded: the outline a deep shade of the body it borders, not navy (the owner: "the outline should blend
//  with the sprite, a darker colour or shade of it"; engine/pixel.js PX.rim, model.js): every picture changed, its plan and shape
//  none. Proof: PX.RIM.on false gives the values before. Here and in every culture's block)
// (re-recorded 2026-11-07, on purpose, every type and cluster and each culture's block: the owner, "some world map sprites still has black
// outer line instead of darker shading colour": an outline by a dark body a lighter shade of it and no navy (engine/pixel.js PX.RIM.dark),
// and each outline pixel shaded again from the body as it finally stands (engine/model.js). Proof: PX.RIM.dark null gives the old values)
// (every type and cluster and each culture's block re-recorded 2026-11-08, on purpose: the owner, "the outer line should be darker
// shading not completely black" and "inside the structure itself it looks like merging together": a building's outline the body's
// mean x .66 (x .8 by a dark body), no navy, never under a floor (PX.BUILD_RIM, PX.buildRim), and a seam inside it where two parts
// meet, the one behind .66 darker (PX.SEAM, model.js). Proof: PX.BUILD_RIM.on and PX.SEAM.on false give every value below as it was)
// (ruins, shrine and cave re-recorded 2026-11-08, on purpose, in EXPECT and every culture's block: the owner, "add more variations for
// caves, hideouts, places with more detail; currently stone pillars look not like stone pillar": each now one of four by its seed (a
// colonnade of real columns: plinth, round shaft, capital; a tower stump; a temple's steps; standing stones of rough rock; a column
// gate; a cairn; a cliff cave, a low mound, twin crags). Proof: 99c96eb (the commit before) gives the old values. Were ruins 885cc7fd,
// shrine f895e57b, cave fdff66d2; in the blocks ruins 7aa41f18 (karn e883e3f3), shrine dd70f9ee (karn 7ef8af13), cave 77e05999)
// (keep re-recorded 2026-11-10, on purpose, in EXPECT, vale's and league's blocks (the cultures that build the shared keep): the owner,
// "the castle building looks a bit odd for the balcony vs tower roof": a keep whose towers wear cones now roofs its donjon too (a hip
// roof over its battlements) and its turrets rise over it, its low windows left off where its walls' towers stand. Were keep 1b27855b,
// vale dc351a52, league 3e85bdbb. Proof: 6e16d3b (the commit before) gives the old values)
// (re-recorded 2026-11-17, on purpose, in EXPECT and every culture's block, every value that moved: the owner's own changes since
// 4afa310 (which, with 696f4ca and 20df4c1 after it, gives every value before): c463fba, "medieval props" (a woodpile's logs lengthwise,
// no log ends to the front, the Logs decal and a log end's top without a chequer: model.js, buildmodels.js; so the cottage,
// townhouse, longhouse, tavern, smithy, lumbershed, cart, woodpile, the camps' log pieces and tents and every cluster holding them);
// e88f78c, the camps' fires in the open before their tents (cluster:travelers, camp, hideout); 4f6204a, the camp's tents and fire
// spaced so none hides another (cluster:camp). Proof: 20df4c1 gives every value before; 6643ae6 (the keep's lancets) moves none)
// Re-recorded 2026-11-21 from untouched codex 5ecd53f. Approved cloth/pennants (508ad8c) and Vale roof (a24474d); see doc/RUNTIME_REFACTOR_BASELINE.md.
// (cave re-recorded 2026-12-03, on purpose, here (48639c12 to f6282e86) and in every culture's block (78ef68d1 to 47f3bf6d): the
//  owner, a snowy cave like a stone block, "make a caves not look like a man-made (exept bandits/goblin hideout in caves etc)":
//  a heap of rough rock in four looks, its mouth low in the rock with lumps either side and a lip over it (engine/buildmodels.js
//  cave); the hideouts' tunnels and every other type and cluster unchanged)
// (every type and cluster and each culture's block re-recorded 2026-12-03, on purpose: the owner, "add more detail and enhance the
//  building, structures ... on the inside detail it should have a correct angle and depth, level of detail how shading work"
//  (engine/model.js PX.MODEL_DEPTH): a window or door set into its wall (its lintel's and left jamb's shade, a lit sill, the glass's
//  glint), and a model's own cast shade (a chimney's or a tower's on the roof beside it). Proof: PX.MODEL_DEPTH.recess.on and
//  .cast.on false give every value as it was (87dd39a). The bandit lair's five clusters (cluster:banditlook ... banditstash),
//  never recorded before, recorded with them)
// (smithy, forge and the clusters that hold one re-recorded 2026-12-04, on purpose, with the owner's leave ("Yes, re-record"): the
//  owner, "The blacksmith building need more detail, especially that anvil looking and fire in the building", "Do we have a blacksmith
//  working there", "Go": the forge a hearth under its hood (engine/model.js FORGE, its flame letters f F), the anvil on a stump with a
//  waist, a bright steel face and a horn (PROP.anvil), the vale smithy's anvils clear of its door (engine/build-vale.js). Here smithy
//  a3049551 to 6a2d8ec2, forge 94090b3c to 879ccf48, cluster:smithy 8893f065 to 23bfe917; in each culture's block its smithy and
//  cluster:smithy, and karn's forge, cluster:camp and cluster:townhall (each holds a forge). Every other type and cluster unchanged)
// (firepit recorded 2026-12-08, a new type, nothing else changed: castle step 5 (doc/CASTLE_LAYOUT_DESIGN.md), a horde ring's
//  court has a fire (engine/buildmodels.js firepit: a ring of stones round its embers, split logs, a stone to sit on; data/castleplans.js
//  nooks). Here 4dfdc935, in each culture's block 0a002a6b (the one model, no culture's own). Measured twice, the same)
// (38 types and clusters re-recorded 2026-12-09, on purpose (agent B1), for the same reason as the vale and league blocks below
//  (the owner, "Can you improve the holding building styles and details?", doc/BUILDINGS_DESIGN.md): built by people:'human', so
//  the Vale's detail kit, every type and cluster with a pitched roof, a framed wall, a window or a door. The objects, camps, the
//  gatehouse, ruins, cave, shrine, firepit and the bandit lair unchanged. Proof: PX.BUILD_DETAIL.on false gives every value as it
//  was. Measured twice, the same)
// (30 types re-recorded 2026-12-09, on purpose (agent B2), for the same reason as karn's, ashgor's and sylvan's blocks below: built
//  by people:'dwarf', 'elf' and 'orc' too, so the Clans', the elves' and the Horde's kit. By what moved each: the roofs' colour and
//  rise by look and the eaves' shade (every one: cottage, townhouse, fisherhut, chapel, longhouse, tavern, smithy, church, barn,
//  granary, watermill, warehouse, gatehouse, stonehall, forge, keep, citadel, tower, watchtower, minehead, lumbershed, crane); with
//  them the Clans' cross-gables, vents and woodpiles (cottage, townhouse, longhouse, tavern, stonehall, forge, smithy), the elves'
//  wing pods, hedges, young trees and planters (cottage, townhouse, elfhall, treehouse), the Horde's felts and hides by look, its
//  porches, store yurts, racks and trophies (yurt, hidehall, chiefyurt, warcamp, horselines, village). The granary's roof a px lower
//  in the Clans' (its walls a third of it). The objects, camps, ruins, cave, shrine, crypt, firepit, windmill, spire, stall and every
//  cluster (built by people:'human' alone) unchanged. Proof: PX.BUILD_DETAIL.on false gives every value as it was, the same as
//  eb4cefb with it off. Measured twice, the same)
// (re-recorded 2026-12-13, on purpose, in EXPECT and every culture's block: one well a holding and water in it (the owner: "Can you
//  fix the well to not spawn too much? And make them more realistic like water"). By what moved each: water in a ring drawn with
//  its stone lip, its shaft's wall and deep water under a glint (engine/model.js WATER_RING; the material deep, the last of them:
//  well, citadel (its fountain), the Horde's water jars (ashgor townhouse, yurt, smithy, cluster:smithy, cluster:farmstead)); the
//  clusters' and centres' own wells a woodpile, barrels, crates or a cart (cluster:yard, inn, fort, townhall, market, quarter, as
//  each culture builds them); the keep's and the village centre's wells gone (keep, village). Every other value held)
// (lairhole recorded 2026-12-19, a new site type, here and in every culture's block (one value: it takes no culture's style): the
//  owner, of a bandit lair on open ground, "Some bandit lair looks like a mine or production building"; it was drawn as the mine's
//  head. Every other value held)
// (23 types re-recorded 2026-12-22, on purpose, for the same reason as karn's block below (the owner: "why dwarf build look like on
//  fire? Please fix it"): built by people:'dwarf' too, so the Clans' windows, slits, runes, gate lamps and copper (cottage, townhouse,
//  fisherhut, chapel, tower, longhouse, tavern, smithy, church, barn, granary, windmill, watermill, warehouse, gatehouse, treehouse,
//  stonehall, forge, keep, citadel, minehead, crane, village). Every other value held)
// (2026-12-26, on purpose, the owner's "Go" on five redesigns (doc/BUILDINGS_DESIGN.md 2.9) and "Check tower and watch tower size
//  make sure structure can bee climbed or access": tower: twice as tall, on a 64 cell, for every people; posttower: new, the old low
//  tower, an outpost's stone tower in the 2D view; watchtower: the elves' own (a flet with a wicket at its ladder's head) among its
//  peoples; keep: the orcs' redrawn; cluster:fort: its towers are the new ones, drawn low. Every other value held)
// (2026-12-26, on purpose, the owner's "Go for ruins, League citadel, dwarf houses, landmarks and shared shapes"
//  (doc/BUILDINGS_DESIGN.md 2.10): ruins: 64 px, one of five forms; cottage, smithy, forge, granary: the Clans' own outlines, among
//  their peoples; windmill, spire: on a 64 cell, well over a man; watchtower: the Vale's and the Clans' own among its peoples. Every other value held)
// (re-recorded 2026-12-27, on purpose, here and in karn's block alone: the owner, "Make sure structure building is in correct
//  proportion": the Clans' arched door a course higher, so a man goes in upright, and their keep's door under a gabled porch. Here
//  tavern, keep, citadel; karn: tavern, keep, citadel, cluster:inn, cluster:market, cluster:stable, cluster:pasture.
//  Every other value held, the other four peoples' blocks whole)
// (2027-01-02, two new clusters, nothing else changed: the tilt yards (the owner: "Add jousting arena"), tiltyard and tiltring)
// (2027-01-02, five new clusters, nothing else changed: the drill grounds and the arenas (the owner: "Make sure barracks or military
//  buildings have more area"; "Make sure the arena has its own building"), here and in every culture's block)
const EXPECT={
 // (re-recorded 2026-12-26, on purpose, here and in the Ashgor and Sylvan blocks alone: the owner, "Check the new windows lit at night". In
 //  the 2D view's night the elves' two new windows were dark (crystal, none of the glass letters the night lights: NIGHT_LIGHTS.glass), and
 //  their new doors and the orcs' plank door had none of the lit glass the old doors have. Now WinElfL and WinElfT have panes of the letter
 //  a, DoorElfV and DoorElfM a little of it (the vine's buds, a star by the moon), DoorAshP a lit hatch; tests/buildparts.js. Every value
 //  named here is a building, or a cluster or centre of buildings, with one of those five pictures, and changed for that alone: here (built
 //  by each people in turn) cottage, townhouse, fisherhut, chapel, longhouse, tavern, smithy, church, barn, watermill, warehouse, gatehouse,
 //  elfhall, spire, keep, citadel, lumbershed, village. ashgor: chapel, tower, church, windmill, watermill, warehouse, citadel, village,
 //  chiefyurt, warcamp, horselines, cluster:row, cluster:inn, cluster:fort, cluster:townhall, cluster:mill, cluster:stable, cluster:pasture,
 //  cluster:brewery, cluster:workshop, cluster:quarter. sylvan: cottage, townhouse, fisherhut, chapel, tower, longhouse, tavern, smithy,
 //  church, barn, windmill, watermill, warehouse, gatehouse, treehouse, elfhall, spire, keep, citadel, lumbershed, village, cluster:row,
 //  cluster:yard, cluster:farmstead, cluster:smithy, cluster:inn, cluster:chapel, cluster:fort, cluster:townhall, cluster:mill,
 //  cluster:lumber, cluster:mine, cluster:quarry, cluster:fishery, cluster:stable, cluster:pasture, cluster:brewery, cluster:workshop,
 //  cluster:quarter. Every other value held, the Vale's, the League's and the Clans' blocks whole)
 // (re-recorded 2026-12-26, on purpose, here and in each culture's block: the owner, "Can you add more variations of roof windows, doors etc
 //  to the structures for each theme, races, cultures? So it can be used for combinations". A building now takes one of its people's three
 //  windows and one of its three doors (look.detail.kinds) and another shape for its ridged roofs (look.detail.tops: a half hip, a gablet, a
 //  stepped gable), each from its own dice; tests/buildparts.js. Every value named here is a building, or a cluster or centre of buildings,
 //  with its people's kit windows or door or a ridged roof, and changed for that alone: here (built by each people in turn) cottage,
 //  townhouse, fisherhut, chapel, tower, yurt, longhouse, tavern, smithy, church, barn, granary, windmill, watermill, warehouse, gatehouse,
 //  hidehall, treehouse, elfhall, spire, stonehall, forge, keep, citadel, lumbershed, crane, village, chiefyurt, warcamp, horselines,
 //  cluster:row, cluster:yard, cluster:farmstead, cluster:smithy, cluster:inn, cluster:chapel, cluster:fort, cluster:townhall, cluster:mill,
 //  cluster:lumber, cluster:mine, cluster:quarry, cluster:fishery, cluster:pasture, cluster:brewery, cluster:granary, cluster:workshop,
 //  cluster:quarter. vale: cottage, townhouse, fisherhut, tower, longhouse, tavern, smithy, granary, windmill, watermill, warehouse, keep,
 //  citadel, lumbershed, crane, village, cluster:row, cluster:yard, cluster:farmstead, cluster:smithy, cluster:inn, cluster:chapel,
 //  cluster:fort, cluster:townhall, cluster:mill, cluster:lumber, cluster:mine, cluster:quarry, cluster:fishery, cluster:pasture,
 //  cluster:brewery, cluster:granary, cluster:workshop, cluster:quarter. league: cottage, townhouse, fisherhut, tower, longhouse, tavern,
 //  windmill, watermill, warehouse, keep, citadel, lumbershed, crane, village, cluster:row, cluster:yard, cluster:farmstead, cluster:smithy,
 //  cluster:inn, cluster:chapel, cluster:fort, cluster:townhall, cluster:mill, cluster:lumber, cluster:mine, cluster:quarry,
 //  cluster:fishery, cluster:pasture, cluster:brewery, cluster:workshop, cluster:quarter. karn: cottage, townhouse, fisherhut, chapel,
 //  tower, longhouse, tavern, smithy, church, barn, granary, windmill, watermill, warehouse, gatehouse, stonehall, forge, keep, citadel,
 //  lumbershed, crane, village, cluster:row, cluster:yard, cluster:farmstead, cluster:smithy, cluster:inn, cluster:chapel, cluster:fort,
 //  cluster:townhall, cluster:mill, cluster:lumber, cluster:mine, cluster:quarry, cluster:fishery, cluster:pasture, cluster:brewery,
 //  cluster:granary, cluster:workshop, cluster:quarter. ashgor: cottage, townhouse, fisherhut, chapel, tower, yurt, longhouse, tavern,
 //  smithy, church, windmill, watermill, warehouse, hidehall, keep, citadel, lumbershed, crane, village, chiefyurt, warcamp, horselines,
 //  cluster:row, cluster:yard, cluster:farmstead, cluster:smithy, cluster:inn, cluster:chapel, cluster:fort, cluster:townhall, cluster:mill,
 //  cluster:lumber, cluster:mine, cluster:quarry, cluster:fishery, cluster:pasture, cluster:brewery, cluster:workshop, cluster:quarter.
 //  sylvan: cottage, townhouse, fisherhut, chapel, tower, longhouse, tavern, smithy, church, barn, windmill, watermill, warehouse,
 //  gatehouse, treehouse, elfhall, spire, keep, citadel, lumbershed, village, cluster:row, cluster:yard, cluster:farmstead, cluster:smithy,
 //  cluster:inn, cluster:chapel, cluster:fort, cluster:townhall, cluster:mill, cluster:lumber, cluster:mine, cluster:quarry,
 //  cluster:fishery, cluster:pasture, cluster:brewery, cluster:workshop, cluster:quarter. Every other value held: the camp's tents and
 //  pieces, the objects, the sites, the stall, the well, the bandits' places)
 // (cluster:stable recorded the same day, here and in each culture's block: it had none since the stables' rework of 2026-12-25 (the
 //  owner: "Make stable size more bigger and have realistic portions and props used in stables. Same goes for farm or pasture"), whose
 //  cluster:farmstead and cluster:pasture, not re-recorded then, are in the list above)
 // (cluster:stable re-recorded 2026-12-29, on purpose, here and in each culture's block: the owner, "Stables field or tracks is too
 //  small right?": its plot is 80 px a side, was 64 (PX.MODEL_SIZES.clusters.stable), a riding field of 61 x 42 px in its rails where
 //  the paddock was, the stalls' row seven long, the muck's bay by the barn, the yard's things along the lane (stableYard, YARD's
 //  saddles and farrier laid up the lane). Were af124fbe; vale de7919c4, league 5c338af5, karn afb9e863, ashgor ebf88dce, sylvan
 //  cd7bf8fd. Every other value held)
 // (the camp's tents and pieces recorded 2026-11-14, new types (engine/build-camp.js: the owner, "make more tent variety", "it should
 //  be top down view"); every other type and cluster unchanged)
 // (camp_ridge, camp_bell, camp_tepee, camp_yurt, camp_pavilion, camp_leanto, camp_wagon, camp_stall re-recorded the same day, on purpose,
 //  here and in every culture's block: the owner, "so their portion fit with the unit sprites?": 32 px cells at the figures' 5 px a
 //  metre, a man walking through a tent's door, a yurt's wall a man high; the camp set keeps the objects' rules)
 // (camp_ridge, camp_bell, camp_tepee, camp_yurt, camp_pavilion, camp_leanto, camp_pup re-recorded and camp_marquee, camp_porch, camp_hut
 //  recorded the same day, on purpose, here and in every culture's block: the owner, "also please add the tent variety": each tent
 //  varies by its seed (its size, its door, a porch, bands, a store yurt, gear before it), and three styles more)
 // (camp_marquee re-recorded 2026-12-26, on purpose, here and in every culture's block: the owner, of its doors slit up through its
 //  roof over walls knee high, "This is not realistic portion and entrance right?": its walls a man high (9 px, were 4), its valance,
 //  pennants and ropes raised with them; every other type and cluster unchanged)
 // (camp_bell re-recorded the same day, on purpose, here and in every culture's block: the owner, of a bell tent's door under half a
 //  man high, "check these as well whehther they are realistic enough to have doors or height like this": its round wall a man high
 //  (9 or 10 px, was 5 or 6); every other type and cluster unchanged)
 // (watermill and cluster:mill re-recorded 2026-12-26, on purpose, here and in every culture's block: the owner, "Ok" to "fix the
 //  watermill's wheel so it hangs on the mill's wall" (doc/BUILDINGS_DESIGN.md 2.12): the wheel stands side on at the mill's east
 //  wall, at its cell's east edge, the race under it; it stood before the house's corner. windmill, cluster:farmstead and every
 //  other type and cluster unchanged)
 // (keep, citadel, village, cluster:fort and cluster:townhall re-recorded 2026-12-27, on purpose, here and in the blocks of the
 //  cultures they changed in: the owner, "make sure the building portions is realistic and can be garrisoned or guarded ... multi
 //  layer floor or structure like balcony or tower top" (doc/BUILDINGS_DESIGN.md 2.15): a balcony over a hall's door, a watch turret
 //  by a town hall and the orcs' seats, fort towers open behind battlements or with a gallery wide enough to walk; every other type
 //  and cluster unchanged)
 // (the same five re-recorded again 2026-12-27, on purpose, here and in the cultures' blocks: the owner, "some castles or lord house
 //  buildings are only wide but depth is too short": deeper halls, palaces, keeps, a stone hall for a fort's cottage
 //  (doc/BUILDINGS_DESIGN.md 2.16); in league's block every type of its fort's stone too, its white walls' (the owner: "Recheck texture"))
 camp_ridge:'9e2dad29', camp_bell:'b8e9860c', camp_tepee:'0fc54ad5', camp_yurt:'5b6d09af', camp_pavilion:'28c02d94', camp_leanto:'42179eac', camp_pup:'b5f5a085',camp_marquee:'79167e0c',camp_porch:'b39d8f48',camp_hut:'d4c46cfd', camp_barrels:'cec81734', camp_crates:'84e17250', camp_sacks:'5febf2a9', camp_logs:'b16ade54', camp_wagon:'9391e40d', camp_cart:'8ac8a896', camp_stall:'0c1ad435', camp_shrine:'07407116', camp_rack:'a3051e89', camp_mound:'0d7d2e27',
 cottage:'dcc12e12',townhouse:'ea04f888',fisherhut:'0ee4d25a',chapel:'88620340',stall:'d1c02366',tower:'68c939ee',posttower:'61510d73',yurt:'fe7d99ee',
 longhouse:'14f79048',tavern:'43bf5fe7',smithy:'56205e86',church:'b6fc42d0',barn:'47ee966d',granary:'79255b65',windmill:'d15d85cc',
 watermill:'b707c16e',warehouse:'5a32e972',gatehouse:'561e0d29',hidehall:'a0422335',watchtower:'7f36a764',treehouse:'b528840e',
 elfhall:'915e7411',spire:'e9a6bc51',stonehall:'0b1ffa78',forge:'61a339b4',keep:'26d043f3',citadel:'8e89d47b',well:'29170608',firepit:'4dfdc935',
 tent:'0d331115',wagon:'35128b10',minehead:'b0540fc9',lumbershed:'4949920c',crane:'ee03e4bd',village:'7b213616',signpost:'fd1436d2',
 cart:'8bad0a8a',haystack:'562c7dd6',woodpile:'d9385d53',fence:'4ccfec38',crates:'753d393b',barrels:'e2b5f4f3',chiefyurt:'d2fb1a1c',
 warcamp:'265c20a9',horselines:'9ac47468',ruins:'26d2fbcd',shrine:'035a1194',cave:'707d29c6',crypt:'f6dd49b0',lairhole:'04553797','cluster:row':'caec67ab',
 'cluster:yard':'05639172','cluster:farmstead':'425f29da','cluster:smithy':'e4e75ab6','cluster:inn':'64fb4b2b',
 'cluster:chapel':'39964af7','cluster:market':'679022e7','cluster:mill':'0ae31cdc','cluster:lumber':'ab3eaae1',
 'cluster:mine':'602e7a36','cluster:quarry':'cff1a8e0','cluster:fishery':'349c6e55','cluster:pasture':'baacd3b5','cluster:stable':'df448ba4',
 'cluster:brewery':'ac80e86c','cluster:granary':'5b0eadbe','cluster:workshop':'9b7da07d','cluster:quarter':'49fc8a4f',
 'cluster:camp':'3398be0b','cluster:hideout':'8d038f9c','cluster:travelers':'945987f2','cluster:townhall':'08349288','cluster:fort':'c44a82ce',
  'cluster:banditlook':'646b71af','cluster:banditpen':'32e8653f','cluster:banditcage':'10b1162b','cluster:banditgate':'eaeac932','cluster:banditstash':'383d7f36',
  'cluster:drillfield':'d37b2f82','cluster:drillyard':'0357ed79','cluster:drillpen':'2a77762d','cluster:arena':'52e5d3af','cluster:arenaring':'99f528ad',
  'cluster:tiltyard':'a0dc5519','cluster:tiltring':'0a2d0a22'};
// (K0, 2026-10-22: recorded at the split into the cultures' files, every culture on the generic plans with its own style table)
// each culture's own block, which only its own file changes: re-record only that block (its INFO line 'culture <name>: ...')
// (the vale and league blocks re-recorded 2026-12-09, on purpose (agent B1): the owner, "Can you improve the holding building styles
//  and details?" (doc/BUILDINGS_DESIGN.md; engine/buildmodels.js PX.detailKit, engine/build-vale.js look.detail): each Vale and League
//  building's roof in its colour with the eaves' shade under it, its framing in a pattern, the kit's windows, door and signs,
//  cottages' cross-gables, dormers, door hoods, flowers and hedges, the townhouse's joists; round 2: the culture's own shutters
//  and doors kept (flower boxes on some windows only), a jetty step on two-storey houses, chimneys on most, cross-gables on the
//  inn, hall, townhouse and smithy, each roof's rise and each wall's tint by look, dark framing on pale plaster, a garden plot or
//  goods beside the building (free parts: out of the fit) and hedges with a top and a ragged edge. Every type and cluster with a
//  pitched roof, a framed wall, a window or a door moved (38 in vale's block, 39 in league's); the objects, camps, the gatehouse,
//  the ruins, cave and shrine unchanged. Proof: PX.BUILD_DETAIL.on false gives every value as it was, and karn's, ashgor's and
//  sylvan's blocks did not move. Measured twice, the same)
// (the karn, ashgor and sylvan blocks re-recorded 2026-12-09, on purpose (agent B2): the owner, "Can you improve the holding building
//  styles and details?" (doc/BUILDINGS_DESIGN.md §2.5; engine/build-karn.js, build-ashgor.js, build-sylvan.js look.detail), each in
//  its own way, its own windows, doors and bands kept. Every value that moved, by why:
//  karn (37): slate grey, deep or verdigris and tarred logs by look, the eaves' shade and the rise by look on every pitched roof
//  (chapel, church, barn, watermill, warehouse, gatehouse, keep, citadel, village); where they have room a cross-gable over the door,
//  granite vents and a woodpile under a lean-to too (cottage, townhouse, fisherhut, longhouse, tavern, smithy, stonehall, forge; the granary's roof
//  a px lower so its walls stay a third of it); every cluster that holds them (row, yard, farmstead, smithy, inn, chapel, fort,
//  townhall, market, mill, lumber, mine, quarry, fishery, pasture, brewery, granary, workshop, quarter).
//  ashgor (37): felt white, grey or sun-bleached, hide smoked, red or pale, earth walls pale or red by look (its own ash_ materials),
//  the vaults' eaves' shade (cottage, townhouse, fisherhut, chapel, longhouse, tavern, smithy, church, barn, watermill, warehouse,
//  watchtower, keep, citadel, crane, village); yurts of different rise with a porch, a store yurt, a rack or a trophy (yurt,
//  hidehall, chiefyurt, warcamp, horselines); every cluster that holds them (row, yard, farmstead, smithy, inn, chapel, fort,
//  townhall, mill, lumber, mine, quarry, fishery, brewery, workshop, quarter).
//  sylvan (38): leaf roofs jade, teal or amber, thatch brown, elfwood moonlit or honey by look, the eaves' shade (chapel, tower,
//  church, barn, granary, watermill, warehouse, gatehouse, keep, citadel, minehead, lumbershed, crane, village, fisherhut,
//  longhouse, tavern, smithy); pods of different rise, a wing pod, a hedge or a young tree, planters (cottage, townhouse, treehouse,
//  elfhall); every cluster that holds them (row, yard, farmstead, smithy, inn, chapel, fort, townhall, lumber, mine, quarry,
//  fishery, brewery, granary, workshop, quarter).
//  The objects, camps, ruins, cave, shrine, crypt, firepit and the bandit lair unchanged. Proof: PX.BUILD_DETAIL.on false gives
//  every value as it was (each block as recorded before; every value the same as eb4cefb with it off), and the vale and league
//  blocks did not move. Measured twice, the same)
// (the karn block re-recorded 2026-12-22, on purpose (the owner: "why dwarf build look like on fire? Please fix it"; engine/build-karn.js):
//  the Clans' windows and slits glass with a warm glint (were the flame's letters o O, which gfx/hearths.js burns: tongues, sparks and a
//  glow on every building of theirs), runes and the gate's keystone gold, gate and mine lamps glass, the forge's mouth dark with a
//  small fire at its foot, karnCopper an aged brown (its bright orange caps read as embers). 41 values moved, each holding one of them:
//  cottage, townhouse, fisherhut, chapel, tower, longhouse, tavern, smithy, church, barn, granary, windmill, watermill, warehouse,
//  gatehouse, stonehall, forge, keep, citadel, minehead, crane, village and every cluster built of them (row, yard, farmstead, smithy,
//  inn, chapel, market, mill, lumber, mine, quarry, fishery, pasture, brewery, granary, workshop, quarter, townhall, fort). The
//  objects, camps, stall, ruins, cave, shrine, firepit, the bandit lair and every other culture's block unchanged)
// (2026-12-24, on purpose: the owner, "Please fix this", at the board before a village hall's door: the Vale's and the League's village
//  marker stands on the green, clear of the door (build-vale.js village): vale and league village and the general block's village
//  re-recorded; every other value held)
// (2026-12-24, on purpose: the owner, "Can you redesign the elves buildings?" (doc/BUILDINGS_DESIGN.md 2.6): the sylvan block, every
//  building and cluster the elves build, and the general block's types, each of which has an elf's among its peoples; the general
//  block's clusters (humans') and every other culture's block held)
// (2026-12-26, on purpose, the same five redesigns as the general block's note: in every culture's block tower (twice as tall),
//  posttower (new) and cluster:fort (the new towers, low); in ashgor's also keep (the orcs' seat redrawn). Every other value held)
// (2026-12-26, on purpose, the same second redesigns as the general block's note: in every culture's block windmill (64 px) and
//  ruins (64 px, five forms); in sylvan's also spire (64 px); in league's granary (a loft on piers), keep and citadel (teal caps,
//  the citadel's lighthouse), minehead, lumbershed and crane (its own) and the six clusters that hold them; in karn's cottage,
//  smithy, forge and granary (their own outlines) and the twelve clusters that hold them. The Vale's, the League's and the Clans'
//  watchtower is new, in the general block. Every other value held)
// (2026-12-26, on purpose, the same wheel on its wall as the general block's note: in every culture's block watermill and
//  cluster:mill. Every other value held)
// (2026-12-26, on purpose, the owner: "Redesign the castles buildings and structure since current castle looks so flat"
//  (doc/BUILDINGS_DESIGN.md 2.13): keep and citadel in the general block and in vale's, league's and karn's (whole castles that
//  fill their plots); in league's also tower, crane, cluster:fort and cluster:quarry, whose teal roofs are now laid in tiles
//  (build-vale.js leagueTeal). Every other value held)
const EXPECT_CULTURE={
 // vale (build-vale.js)
 vale:{camp_ridge:'33ecb29d', camp_bell:'d6964659', camp_tepee:'887a33e5', camp_yurt:'1b7c86ec', camp_pavilion:'cd5cba74', camp_leanto:'595cb8fe', camp_pup:'3e3a9f44',camp_marquee:'2ec5b02e',camp_porch:'ce3e6cf3',camp_hut:'d2c5c6b6', camp_barrels:'a804359b', camp_crates:'85141062', camp_sacks:'217f04be', camp_logs:'0e29ad8d', camp_wagon:'a42cfea4', camp_cart:'90949d03', camp_stall:'ac07a929', camp_shrine:'f5581232', camp_rack:'e320f251', camp_mound:'642316fc',cottage:'66613af3',townhouse:'02bf0b64',fisherhut:'913b782e',chapel:'df24800d',stall:'79ec8928',tower:'27ff5a31',posttower:'8241531f',
  longhouse:'1f7bd96e',tavern:'b7cfeacb',smithy:'87907ef8',church:'aa7a7204',barn:'e4c04f34',granary:'8e6ad11a',windmill:'8c3c97f4',
  watermill:'0ae494f1',warehouse:'6c3b5a03',gatehouse:'470f5108',keep:'a2527d71',citadel:'4d40a361',well:'fd4fb366',firepit:'0a002a6b',tent:'6121c96e',
  wagon:'ebbcc1ea',minehead:'828511ad',lumbershed:'1a5944a4',crane:'76b79d44',village:'a7dfba93',signpost:'dc762292',
  cart:'e504930e',haystack:'bbb4b782',woodpile:'3906219e',fence:'f1fa5cce',crates:'b74cafea',barrels:'24824d32',ruins:'28104c71',
  shrine:'b231e913',cave:'14ac40a6',crypt:'19686e80',lairhole:'82342164','cluster:row':'c9a2fba5','cluster:yard':'7d3c69f5','cluster:farmstead':'fbddd818',
  'cluster:smithy':'c60adae9','cluster:inn':'ba140a07','cluster:chapel':'9c8df9c3','cluster:market':'baa47a91',
  'cluster:mill':'24d1149f','cluster:lumber':'88c36e83','cluster:mine':'7a1d1487','cluster:quarry':'ce51ed9d',
  'cluster:fishery':'9f4e853e','cluster:pasture':'f4243025','cluster:stable':'84138c68','cluster:brewery':'4888e2f8','cluster:granary':'ec94cba1',
  'cluster:workshop':'5cffbb68','cluster:quarter':'7e9c6497','cluster:camp':'04ac5758','cluster:hideout':'c072e1a1',
  'cluster:travelers':'d8de590b','cluster:townhall':'404781f1','cluster:fort':'3ed95f9f',
  'cluster:banditlook':'49d5820f','cluster:banditpen':'0dadba8d','cluster:banditcage':'268480bb','cluster:banditgate':'dff2f67f','cluster:banditstash':'f8bbbc69',
  'cluster:drillfield':'533bc870','cluster:drillyard':'c3125912','cluster:drillpen':'5d1208f3','cluster:arena':'e6ce1a27','cluster:arenaring':'b725899a',
  'cluster:tiltyard':'bb527e3f','cluster:tiltring':'b7f7edb3'},
 // league (build-vale.js, on the Vale’s)
 league:{camp_ridge:'33ecb29d', camp_bell:'d6964659', camp_tepee:'887a33e5', camp_yurt:'1b7c86ec', camp_pavilion:'cd5cba74', camp_leanto:'595cb8fe', camp_pup:'3e3a9f44',camp_marquee:'2ec5b02e',camp_porch:'ce3e6cf3',camp_hut:'d2c5c6b6', camp_barrels:'a804359b', camp_crates:'85141062', camp_sacks:'217f04be', camp_logs:'0e29ad8d', camp_wagon:'a42cfea4', camp_cart:'90949d03', camp_stall:'ac07a929', camp_shrine:'f5581232', camp_rack:'e320f251', camp_mound:'642316fc',cottage:'6b84bb67',townhouse:'9f3efe5b',fisherhut:'a2db5336',chapel:'f369e094',stall:'672ba9ac',tower:'242d1d7b',posttower:'c7fba24c',
  longhouse:'9e6fd19f',tavern:'fa38fc99',smithy:'6346d521',church:'70e0b009',barn:'5bca580b',granary:'7383f896',windmill:'687c7fc1',
  watermill:'efab78e6',warehouse:'c8b37491',gatehouse:'bab65e56',keep:'2a336c63',citadel:'04d932b0',well:'c9a9bae4',firepit:'0a002a6b',tent:'40c82319',
  wagon:'ebbcc1ea',minehead:'1ce89251',lumbershed:'d34006eb',crane:'1e301b6d',village:'670e85ba',signpost:'dc762292',
  cart:'e504930e',haystack:'bbb4b782',woodpile:'3906219e',fence:'f1fa5cce',crates:'b74cafea',barrels:'24824d32',ruins:'28104c71',
  shrine:'b231e913',cave:'14ac40a6',crypt:'14db643c',lairhole:'82342164','cluster:row':'98d49642','cluster:yard':'acb89f2b','cluster:farmstead':'bf72141f',
  'cluster:smithy':'53c8706e','cluster:inn':'441ff97d','cluster:chapel':'05fdc60a','cluster:market':'48bb87c8',
  'cluster:mill':'a04deaad','cluster:lumber':'f3185db5','cluster:mine':'19a8842d','cluster:quarry':'fc8d649a',
  'cluster:fishery':'76a7d847','cluster:pasture':'695396aa','cluster:stable':'07c977b3','cluster:brewery':'b5295261','cluster:granary':'469313a3',
  'cluster:workshop':'59558a6d','cluster:quarter':'394539af','cluster:camp':'a53f33a0','cluster:hideout':'528ce773',
  'cluster:travelers':'3ec35f84','cluster:townhall':'9afbc74d','cluster:fort':'de751af7',
  'cluster:banditlook':'49d5820f','cluster:banditpen':'0dadba8d','cluster:banditcage':'268480bb','cluster:banditgate':'dff2f67f','cluster:banditstash':'f8bbbc69',
  'cluster:drillfield':'1fecd6f8','cluster:drillyard':'e078463e','cluster:drillpen':'5d1208f3','cluster:arena':'e6ce1a27','cluster:arenaring':'b725899a',
  'cluster:tiltyard':'bb527e3f','cluster:tiltring':'b7f7edb3'},
 // (karn's cluster:yard re-recorded 2026-12-28 (55403780 to 3836f0a3), on purpose: the owner, "Ok check and fix": its dry-stone
 //  wall's gate is 16 px wide, not 8 (engine/build-karn.js yard: the march shut it as a slit). Nothing else changed)
 // karn (build-karn.js)
 karn:{camp_ridge:'33ecb29d', camp_bell:'d6964659', camp_tepee:'887a33e5', camp_yurt:'1b7c86ec', camp_pavilion:'cd5cba74', camp_leanto:'595cb8fe', camp_pup:'3e3a9f44',camp_marquee:'2ec5b02e',camp_porch:'ce3e6cf3',camp_hut:'d2c5c6b6', camp_barrels:'a804359b', camp_crates:'85141062', camp_sacks:'217f04be', camp_logs:'0e29ad8d', camp_wagon:'a42cfea4', camp_cart:'90949d03', camp_stall:'ac07a929', camp_shrine:'f5581232', camp_rack:'e320f251', camp_mound:'642316fc',cottage:'7b453619',townhouse:'67f08293',fisherhut:'28331c85',chapel:'bbd7e2ba',stall:'c07411cd',tower:'6b10dac7',posttower:'cb11b80e',
  longhouse:'b089df06',tavern:'eecb749c',smithy:'bef62894',church:'286c0fba',barn:'ff4d311b',granary:'a6bc9b57',windmill:'c7cbf257',
  watermill:'8ca89ee8',warehouse:'3e7806b5',gatehouse:'3ff04c02',stonehall:'a313f3a4',forge:'bef62894',keep:'3dc474e5',
  citadel:'2c4ba876',well:'b893380f',firepit:'0a002a6b',tent:'70697566',wagon:'ebbcc1ea',minehead:'74fe89ba',lumbershed:'405cdcaf',crane:'995b786c',
  village:'17fe19a3',signpost:'dc762292',cart:'e504930e',haystack:'bbb4b782',woodpile:'3906219e',fence:'f1fa5cce',crates:'b74cafea',
  barrels:'24824d32',ruins:'ad13a6b0',shrine:'975ff5b1',cave:'14ac40a6',crypt:'2573f80f',lairhole:'82342164','cluster:row':'ba8f4d5b','cluster:yard':'3836f0a3',
  'cluster:farmstead':'14a2c220','cluster:smithy':'296abe11','cluster:inn':'253bb813','cluster:chapel':'ca667a14',
  'cluster:market':'581aa81d','cluster:mill':'1bbd945a','cluster:lumber':'165fd97b','cluster:mine':'6837bfb3',
  'cluster:quarry':'bfd0993a','cluster:fishery':'7a14d472','cluster:pasture':'c28ff05d','cluster:stable':'66770ee6','cluster:brewery':'29c31ea2',
  'cluster:granary':'e9bc7d99','cluster:workshop':'44b4d88e','cluster:quarter':'e7433959','cluster:camp':'9052e487',
  'cluster:hideout':'d2351da2','cluster:travelers':'0f1608e3','cluster:townhall':'4de1529a','cluster:fort':'e22b81a7',
  'cluster:banditlook':'49d5820f','cluster:banditpen':'0dadba8d','cluster:banditcage':'268480bb','cluster:banditgate':'dff2f67f','cluster:banditstash':'f8bbbc69',
  'cluster:drillfield':'f2192904','cluster:drillyard':'5e965d8b','cluster:drillpen':'5d1208f3','cluster:arena':'e6ce1a27','cluster:arenaring':'b725899a',
  'cluster:tiltyard':'bb527e3f','cluster:tiltring':'b7f7edb3'},
 // ashgor (build-ashgor.js)
 ashgor:{camp_ridge:'33ecb29d', camp_bell:'d6964659', camp_tepee:'887a33e5', camp_yurt:'1b7c86ec', camp_pavilion:'cd5cba74', camp_leanto:'595cb8fe', camp_pup:'3e3a9f44',camp_marquee:'2ec5b02e',camp_porch:'ce3e6cf3',camp_hut:'d2c5c6b6', camp_barrels:'a804359b', camp_crates:'85141062', camp_sacks:'217f04be', camp_logs:'0e29ad8d', camp_wagon:'a42cfea4', camp_cart:'90949d03', camp_stall:'ac07a929', camp_shrine:'f5581232', camp_rack:'e320f251', camp_mound:'642316fc',cottage:'ae320cf1',townhouse:'70ab658c',fisherhut:'9278b6cc',chapel:'cc96a349',stall:'d56f186f',tower:'91ce3f0b',posttower:'01fbca09',yurt:'97d7c3cb',
  longhouse:'cb1d0543',tavern:'3853f95e',smithy:'9dc477e3',church:'0230187e',barn:'ada1a16e',granary:'72942726',windmill:'ad7871fb',
  watermill:'d85154a7',warehouse:'a59b36bf',gatehouse:'f2dd5207',hidehall:'e2a8d3dc',watchtower:'5dd233d3',keep:'e4538adc',
  citadel:'10445108',well:'ddf15988',firepit:'0a002a6b',tent:'349a29bf',wagon:'ebbcc1ea',minehead:'59cd8c71',lumbershed:'10626fb8',crane:'cde2bfe0',
  village:'11da674e',signpost:'dc762292',cart:'e504930e',haystack:'bbb4b782',woodpile:'3906219e',fence:'f1fa5cce',crates:'b74cafea',
  barrels:'24824d32',chiefyurt:'2499d8fd',warcamp:'c454d427',horselines:'35d51440',ruins:'28104c71',shrine:'b231e913',
  cave:'14ac40a6',crypt:'3e2b8840',lairhole:'82342164','cluster:row':'71de1f0b','cluster:yard':'c893b8ee','cluster:farmstead':'2b14e80b','cluster:smithy':'01c66f91',
  'cluster:inn':'f44cf0cb','cluster:chapel':'a4ca1a67','cluster:market':'d891d31b','cluster:mill':'e6fdde12',
  'cluster:lumber':'be2f15c6','cluster:mine':'379f5009','cluster:quarry':'6b87669a','cluster:fishery':'60f10a69',
  'cluster:pasture':'975ca3ec','cluster:stable':'1bf06a3d','cluster:brewery':'81ecd320','cluster:granary':'372b8e42','cluster:workshop':'3ac2d677',
  'cluster:quarter':'27b61cab','cluster:camp':'0a795700','cluster:hideout':'813569bb','cluster:travelers':'f2b69da6','cluster:townhall':'0773d4f8','cluster:fort':'f00be196',
  'cluster:banditlook':'49d5820f','cluster:banditpen':'0dadba8d','cluster:banditcage':'268480bb','cluster:banditgate':'dff2f67f','cluster:banditstash':'f8bbbc69',
  'cluster:drillfield':'44055b6a','cluster:drillyard':'6b94ed6a','cluster:drillpen':'5d1208f3','cluster:arena':'e6ce1a27','cluster:arenaring':'b725899a',
  'cluster:tiltyard':'bb527e3f','cluster:tiltring':'b7f7edb3'},
 // sylvan (build-sylvan.js). 2026-12-13, elfhall and village re-recorded: no hedge in the desert (the owner: "Dont let them spawn
 // in desert"), the elfhall's desert houses a palm or a lantern beside them, the fortified village's desert ring a low adobe wall
 sylvan:{camp_ridge:'33ecb29d', camp_bell:'d6964659', camp_tepee:'887a33e5', camp_yurt:'1b7c86ec', camp_pavilion:'cd5cba74', camp_leanto:'595cb8fe', camp_pup:'3e3a9f44',camp_marquee:'2ec5b02e',camp_porch:'ce3e6cf3',camp_hut:'d2c5c6b6', camp_barrels:'a804359b', camp_crates:'85141062', camp_sacks:'217f04be', camp_logs:'0e29ad8d', camp_wagon:'a42cfea4', camp_cart:'90949d03', camp_stall:'ac07a929', camp_shrine:'f5581232', camp_rack:'e320f251', camp_mound:'642316fc',cottage:'a4f1d41a',townhouse:'bf595364',fisherhut:'f6ebe2f1',chapel:'c861737f',stall:'0d5b3867',tower:'f24fe489',posttower:'3c9f1c22',
  longhouse:'7d5f00c6',tavern:'e0d67930',smithy:'7edeeec3',church:'99623ac0',barn:'aebef2e8',granary:'4d104f38',windmill:'0d60d8e2',
  watermill:'a5665ea3',warehouse:'c74b9869',gatehouse:'a9be4a6e',treehouse:'bf3fe8ed',elfhall:'dec5fa25',spire:'a01472c7',
  keep:'7f3b729e',citadel:'d7a7e787',well:'b5e97cc5',firepit:'0a002a6b',tent:'96b793b9',wagon:'cfc60c62',minehead:'d29680e6',lumbershed:'ef8e994f',
  crane:'c463d5b3',village:'b8d7fc00',signpost:'b8e4f1cb',cart:'f691810a',haystack:'bbb4b782',woodpile:'3906219e',fence:'f1fa5cce',
  crates:'b74cafea',barrels:'24824d32',ruins:'610611b7',shrine:'6fe2b930',cave:'14ac40a6',crypt:'2a513c44',lairhole:'82342164','cluster:row':'6d79a7ee',
  'cluster:yard':'7ce3099c','cluster:farmstead':'6c471295','cluster:smithy':'593e105e','cluster:inn':'baf4b752',
  'cluster:chapel':'78f04d4b','cluster:market':'d6c3267c','cluster:mill':'dc1e4ad6','cluster:lumber':'942a703c',
  'cluster:mine':'ece9fdab','cluster:quarry':'e3d416f0','cluster:fishery':'e0a9e39d','cluster:pasture':'b55bd3bb','cluster:stable':'16b80aab',
  'cluster:brewery':'c4c23c87','cluster:granary':'058191a0','cluster:workshop':'94d5b5ba','cluster:quarter':'b1f726f3',
  'cluster:camp':'e6d66298','cluster:hideout':'30fb4490','cluster:travelers':'9bdc6605','cluster:townhall':'76d97aa7','cluster:fort':'1fe3077c',
  'cluster:banditlook':'49d5820f','cluster:banditpen':'0dadba8d','cluster:banditcage':'268480bb','cluster:banditgate':'dff2f67f','cluster:banditstash':'acda7164',
  'cluster:drillfield':'d98e0d31','cluster:drillyard':'d681eded','cluster:drillpen':'5d1208f3','cluster:arena':'e6ce1a27','cluster:arenaring':'b725899a',
  'cluster:tiltyard':'bb527e3f','cluster:tiltring':'b7f7edb3'}
};
try{
 const px=c=>c.getContext('2d', { willReadFrequently: true }).getImageData(0,0,c.width,c.height).data,P=['human','dwarf','elf','orc'],FRONT=PX.MODEL_FRONT,SZ=PX.MODEL_SIZES.types,OBJ=PX.MODEL_OBJECTS;
 const fnv=()=>{let h=2166136261;const H={b(a){for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619)>>>0;return H},s(x){x=String(x);for(let i=0;i<x.length;i++)h=Math.imul(h^x.charCodeAt(i),16777619)>>>0;return H},get x(){return h.toString(16).padStart(8,'0')}};return H};
 const all=PX.MODEL_TYPES.concat(PX.MODEL_SITES),miss=PX.BUILDING_TYPES.filter(t=>!PX.MODEL_TYPES.includes(t)),sites=PX.MODEL_SITES;
 ok(!miss.length,'a model for every building type ('+PX.BUILDING_TYPES.length+') and the sites ('+sites.join(', ')+'), and the objects ('+OBJ.join(', ')+')'+(miss.length?': none for '+miss.join(', '):''));
 // the size table: objects 16 px, every building at least 32 (2 x 2 tiles), each type its cell and its households
 {const b=all.filter(t=>!SZ[t]||![16,32,64,128].includes(SZ[t].cell)||(OBJ.includes(t)?SZ[t].cell!==16:SZ[t].cell<32&&t!=='shrine'));
  ok(!b.length&&OBJ.length>=11,'the size table: the '+OBJ.length+' objects and the shrine\'s marker 16 px, every building at least 32 ('+all.filter(t=>SZ[t].cell===32).length+' at 32, '+all.filter(t=>SZ[t].cell===64).length+' at 64; the capital 128)'+(b.length?': '+b.join(', '):''))}
 // the checks on one result: its cell, true pixels, the outline round the silhouette only, no square backdrop
 const bad={cell:[],soft:[],rim:[],edge:[],turn:[]},yaws=t=>FRONT.includes(t)?[0]:PX.MODEL_YAWS;
 const look=(b,id,N)=>{const a=px(b.img);if(b.img.width!==N||b.img.height!==N||b.ax!==0||b.ay!==N||b.clipped)bad.cell.push(id);
   let soft=false,rim=false;const K=(x,y)=>x<0||y<0||x>=N||y>=N?0:b.mask[y*N+x],nb=(x,y)=>[K(x-1,y),K(x+1,y),K(x,y-1),K(x,y+1)],L=(x,y)=>{const i=(y*N+x)*4;return a[i]*.3+a[i+1]*.59+a[i+2]*.11},dark=(x,y)=>{const B=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([u,v])=>K(u,v)===1);return !B.length||L(x,y)<B.reduce((m,[u,v])=>m+L(u,v),0)/B.length};
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,al=a[i+3],k=K(x,y);if(al&&al!==255)soft=true;
     if(k===3&&(!dark(x,y)||!nb(x,y).some(q=>q===0||q===2)))rim=true;if(k===4&&!dark(x,y))rim=true;if(k===1&&nb(x,y).includes(0))rim=true}
   if(soft)bad.soft.push(id);if(rim)bad.rim.push(id);
   // (along each edge of the cell: the picture never the whole edge; its ground and shadow never a straight run longer than a
   // quarter of it, never half of it opaque)
   for(const [c,full] of [[b.img,true],[b.ground,false],[b.shadow,false]]){const d=px(c);for(const e of [0,1,2,3]){let n=0,run=0,best=0;
     for(let k=0;k<N;k++){const [x,y]=[[k,0],[k,N-1],[0,k],[N-1,k]][e],on=d[(y*N+x)*4+3]>0;n+=on;run=on?run+1:0;best=Math.max(best,run)}
     if(full?n>=N:(best>N/4||n>N/2)){bad.edge.push(id+(full?' img':c===b.ground?' ground':' shadow')+' edge '+e);break}}}
   return a.join()};
 const LOOKS=['shrine','ruins','cave','smithy','barn','granary','warehouse','chapel','windmill','watermill','townhouse','elfhall','treehouse','lumbershed','yurt','hidehall','stonehall'];
 const t0=performance.now();let n=0;const plan=[],scl=[],front=[],share=[];
 // (a camp's tents, wagon and stall (engine/build-camp.js) are 32 px to stand at a man's scale (the owner, 2026-11-14: "so their
 // portion fit with the unit sprites?"), but are no buildings: a tent's walls are its roof, a pavilion wider than it is deep;
 // they keep the objects' rules)
 const CAMP=PX.CAMP_TYPES||[];
 for(const type of all){const N=SZ[type].cell,isB=N>=32&&!sites.includes(type)&&!CAMP.includes(type);
   // (the types in several looks by their dice (the sites, and since 2026-11-08 the smithy, barn, granary, warehouse, chapel,
   // windmill, watermill, and the cultures' townhouse, elf hall, treehouse, lumber shed, yurt, hide hall, stone hall): more seeds, so
   // every look meets the rules)
   for(const people of P)for(const seed of LOOKS.includes(type)?[1,2,3,4,5,6,7,8,9,10]:[1,2]){const seen=new Set(),sc=new Set();for(const yaw of yaws(type)){const id=type+'/'+people+'/'+seed+'/'+yaw,b=PX.buildingModel({type,people,seed,yaw,fort:2});n++;
     const h=look(b,id,N);if(seen.has(h))bad.turn.push(id);seen.add(h);sc.add([b.scale.u,b.scale.v,b.scale.z,b.scale.o].join());
     // the front view: a door seen, the walls in the door's column at least about a third of the building's height (but a windmill's, its
     // sails before its tower, and a watchtower's, its hut up on posts)
     // (the building whose door it is: its own pixels, the rows they span, the wall pixels in the door's column)
     if(isB&&yaw===0){const F=b.px.F,I=b.px,k=b.buildings.findIndex(d=>d.door===b.door),fo=i=>I.fi[i]>=0&&b.mask[i]===1&&F[I.fi[i]].dw===k?F[I.fi[i]]:null;let y0=N,y1=-1;
       for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(fo(y*N+x)){y0=Math.min(y0,y);y1=Math.max(y1,y)}
       if(!b.door||!b.door.seen)front.push(id+' no door');else{let w=0;for(let y=0;y<N;y++){const f=fo(y*N+b.door.x);if(f&&f.cls==='wall'&&!f.cap)w++}
         const s=w/(y1-y0+1);if(FRONT.includes(type)||type==='windmill'||type==='watchtower')continue;share.push(s);if(s<.3)front.push(id+' walls '+(100*s).toFixed(0)+'%')}}}
     // one model, simply turned: every facing from the same plan (the same parts, sizes, materials and features), at the same scale
     if(!FRONT.includes(type)){const S=PX.MODEL_YAWS.map(yaw=>{const s=PX.buildingModelSpec({type,people,seed,yaw,fort:2});return JSON.stringify(Object.assign({},s,{yaw:0}))});if(S.some(s=>s!==S[0]))plan.push(type+'/'+people+'/'+seed)}
     if(sc.size>1)scl.push(type+'/'+people+'/'+seed+' '+[...sc].join(' | '))}
   for(const env of ['desert','swamp','frost']){const b=PX.buildingModel({type,people:'human',seed:3,env,stilts:env==='swamp',fort:1});look(b,type+'/'+env,N);n++}}
 const ms=performance.now()-t0;
 const L=(k,m)=>ok(!bad[k].length,m+(bad[k].length?': '+bad[k].slice(0,8).join(', ')+(bad[k].length>8?' …':''):''));
 L('cell',n+' models ('+all.length+' types x 4 peoples x 2 seeds x their facings, and each climate): each exactly its cell from the size table, standing on its bottom row, nothing cut off');
 L('soft','every pixel opaque or empty');L('rim','the outline round the silhouette only, a shade darker than the body it borders (engine/pixel.js PX.rim)');L('turn','each facing its own picture');
 ok(!plan.length,'one model a building, simply turned: its four facings from the same plan (the same parts, sizes, materials and features)'+(plan.length?': '+plan.slice(0,6).join(', '):''));
 ok(!scl.length,'and at the same scale in every facing (never drawn smaller turned)'+(scl.length?': '+scl.slice(0,4).join(', '):''));
 ok(!front.length,'every building\'s front view shows its door (a castle centre\'s its gate), its walls at least about a third of its height (least '+(100*Math.min(...share)).toFixed(0)+'%, middle '+(100*share.slice().sort((a,b)=>a-b)[share.length>>1]).toFixed(0)+'%)'+(front.length?': '+front.slice(0,8).join(', '):''));
 // (W4) the side views as wide as the front (within a quarter; PX.MODEL_LONG's long and thin aside); never a 1 px stick above a roof (authored fine poles and pennants aside)
 // (a column's topmost pixels a pixel wide for 2 or more, standing on what is below: a finial, a cone's tip, a pole); and no sprite of
 // one material (a building 3 or more, an object 2 or more, each at least 3% of its pixels)
 {const thin=[],lines=[],mono=[],LONG=PX.MODEL_LONG||{},MAT=PX.MODEL_MAT;let least=9,lt='';
  const width=b=>{const N=b.cell;let x0=N,x1=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(b.mask[y*N+x]===1){if(x<x0)x0=x;if(x>x1)x1=x}return x1-x0+1};
  const stick=b=>{const N=b.cell,B=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&b.mask[y*N+x]===1,one=(x,y)=>B(x,y)&&!B(x-1,y)&&!B(x+1,y);
    for(let x=0;x<N;x++){let y=0;while(y<N&&!B(x,y))y++;let k=0;while(one(x,y+k))k++;if(k>=2&&B(x,y+k)){const I=b.px,F=I.F,f=F[I.fi[y*N+x]];if(f&&f.fine)continue;return x+','+y}}return null};
  for(const type of all)for(const people of P)for(const seed of [1,2]){const ws=[];for(const yaw of yaws(type)){const b=PX.buildingModel({type,people,seed,yaw,fort:2}),s=stick(b);if(s)lines.push(type+'/'+people+'/'+seed+'/'+yaw+' at '+s);ws.push(width(b));
      if(yaw===0&&people==='human'){const n={},N=b.cell;let t=0;for(let i=0;i<N*N;i++)if(b.mask[i]===1){t++;const m=MAT[b.px.m[i]];n[m]=(n[m]||0)+1}if(t&&Object.values(n).filter(c=>c>=t*.03).length<(N>=32&&!CAMP.includes(type)?3:2))mono.push(type+'/'+seed+' '+Object.keys(n).join('/'))}}
    if(ws.length===4&&SZ[type].cell>=32&&!LONG[type]&&!CAMP.includes(type)){const r=Math.min(ws[1],ws[3])/ws[0];if(r<least){least=r;lt=type+'/'+people+'/'+seed}if(r<.75)thin.push(type+'/'+people+'/'+seed+' '+ws.join('/'))}}
  ok(!thin.length,'every building\'s side views at least three quarters as wide as its front (least '+(100*least).toFixed(0)+'%, '+lt+'; the long and thin aside: '+Object.keys(LONG).join(', ')+')'+(thin.length?': '+thin.slice(0,8).join(', '):''));
  ok(!lines.length,'never a 1 px stick above a roof (authored fine poles and pennants aside) (a finial, a cone\'s tip, a pole: 2 px or more)'+(lines.length?': '+lines.slice(0,8).join(', '):''));
  ok(!mono.length,'no sprite of one material: a building shows 3 or more, an object 2 or more'+(mono.length?': '+mono.slice(0,8).join(', '):''))}
 L('edge','never a square backdrop: the picture never fills an edge of its cell, its ground and shadow reach the edge only thinly');
 // the castle centres straight on, their gate on the middle column; the capital at 128
 {const g=['keep','citadel','gatehouse','village'].filter(t=>{const b=PX.buildingModel({type:t,people:'human',seed:1,fort:2,yaw:4});return b.yaw!==0||b.gateX!==b.cell/2||!b.marks.gate||Math.abs(b.marks.gate[0]-b.cell/2)>1||!b.flag});
  const c=PX.buildingModel({type:'citadel',people:'human',seed:1,fort:3,capital:true});look(c,'capital',128);
  ok(!g.length&&c.cell===128&&!c.clipped,'the castle centres stand straight on whatever the yaw, their gate on the cell\'s middle column, flying the flag; a capital\'s citadel 128'+(g.length?': '+g.join(', '):''))}
 // the households: each home at least 2 (fewer, bigger houses), work places none
 {const b=[];for(const type of all){const m=PX.buildingModel({type,people:'human',seed:1,fort:1}),D=SZ[type].dwellings,h=m.buildings.filter(x=>x.role==='home');
   if(m.households!==m.buildings.reduce((a,x)=>a+x.dwellings,0)||(SZ[type].cell>=32&&h.some(x=>x.dwellings<2))||(D&&m.households!==D))b.push(type+' '+m.households)}
  const r=PX.clusterModel({kind:'row',people:'human',seed:1}),q=PX.clusterModel({kind:'quarter',people:'human',seed:1});
  ok(!b.length&&r.households>=6&&q.households>r.households*3,'the households: each building\'s from the table, a house at least 2 (a cottage 2, a townhouse 3, a longhouse 4); a town row '+r.households+', a quarter '+q.households+(b.length?': '+b.join(', '):''))}
 // the peoples' roofs, the same whoever holds the place
 // (a culture's other colours of its roof, its own materials of the roof's texture (the Horde's hides by look, B2): that roof)
 {const R={human:['tile','thatch'],dwarf:['slate'],elf:['leaf','copper'],orc:['hide']},TEXOF=PX.MODEL_EXTRA.textures||{},b=[];
  for(const people of P)for(const type of ['cottage','townhouse','tavern','church','keep','village']){const s=PX.buildingModelSpec({type,people,seed:1,fort:1});
   const mats=s.parts.filter(p=>p.k==='roof'&&!p.keep&&!/canvas|awning|linen/.test(p.mat)&&p.form!=='flat').map(p=>p.mat).concat(s.parts.filter(p=>p.k==='tower'&&!p.free&&p.roof&&p.roof.form==='cone'&&p.roof.mat!=='blossom').map(p=>p.roof.mat));// (not the detail kit's hedges of bushes: free; nor the crown of a living tree: blossom)
   if(!mats.length||mats.some(m=>!R[people].includes(TEXOF[m]||m)))b.push(people+' '+type+' '+mats.join('/'))}
  ok(!b.length,'each people its own roof: humans tile (thatch in the country), dwarves slate, elves copper gone green (a hut of leaves), orcs hide'+(b.length?': '+b.slice(0,6).join(', '):''))}
 // (W5) the elves' hall without trees, in their own language: no tree's parts (a crown of leaves, a trunk) in its plan or its picture,
 // whoever holds it; the elves' a swept roof of green copper, dressed pale stone and gold in every facing, a carved arched door (2026-12-24,
 // the owner: "redesign the elves buildings": it was leaves, living wood and lavender)
 {const b=[],MAT=PX.MODEL_MAT;for(const people of P)for(const seed of [1,2]){const s=PX.buildingModelSpec({type:'elfhall',people,seed}),mats=s.parts.flatMap(p=>[p.wall,p.topMat,p.roof&&p.roof.mat]);
   if(s.parts.some(p=>p.rough||p.wall==='log')||mats.some(m=>m==='canopy'||m==='autumn'))b.push(people+'/'+seed+' plan');
   if(people==='elf'&&(!s.parts.some(p=>p.k==='roof'&&p.form==='leaf')||!s.decals.some(d=>/^DoorElf/.test(d.kind))))b.push('elf/'+seed+' its roof and door');
   for(const yaw of PX.MODEL_YAWS){const m=PX.buildingModel({type:'elfhall',people,seed,yaw}),N=m.cell,seen=new Set();for(let i=0;i<N*N;i++)if(m.mask[i]===1)seen.add(MAT[m.px.m[i]]);
     if(seen.has('canopy')||seen.has('autumn'))b.push(people+'/'+seed+'/'+yaw+' a crown');if(people==='elf'&&!['verdigris','sylvanStone','gold'].every(k=>seen.has(k)))b.push('elf/'+seed+'/'+yaw+' '+[...seen].join('/'))}}
  ok(!b.length,'the elves\' hall stands without trees (no crown or trunk in its plan or picture), in the elves\' language: a swept roof of green copper, pale stone and gold in every facing, a carved arched door'+(b.length?': '+b.slice(0,6).join(', '):''))}
 // clusters and camps: turned whole, at near full scale and the same in every facing, their buildings each a kind, a role, a door
 {bad.edge=[];bad.rim=[];bad.cell=[];const bc=[],sc=[],tu=[];let nc=0;for(const kind of PX.CLUSTER_MODELS)for(const people of ['human','orc']){const ss=new Set();for(const yaw of PX.MODEL_YAWS){const b=PX.clusterModel({kind,people,seed:2,yaw}),B=b.buildings||[],id=kind+'/'+yaw+'/'+people;nc++;
    look(b,id,PX.MODEL_SIZES.clusters[kind]);if(!b.role||!B.length&&!/^bandit|^drillpen|^arena|^tilt/.test(kind)||B.some(d=>!d.kind||!d.role||!(d.area>0)||!d.door))bc.push(id+' ('+B.length+')');if(Math.min(b.scale.u,b.scale.v)<.85||b.scale.z<.8)sc.push(id+' '+[b.scale.u,b.scale.v,b.scale.z].join('/'));ss.add([b.scale.u,b.scale.v,b.scale.z].join())}
    if(ss.size>1)tu.push(kind+'/'+people)}
  ok(!bc.length,nc+' clusters and camps ('+PX.CLUSTER_MODELS.join(', ')+') turned to each side: each its role, its buildings each a kind, a role, a footprint and a door (a bandits\' lookout, pen, cage, stash and gate, a hamlet\'s drill ground, an arena and a tilt yard are works, no building among them)'+(bc.length?': '+bc.slice(0,6).join(', '):''));
  ok(!sc.length&&!tu.length,'a cluster turned stands at near its full scale, the same in every facing'+(sc.length||tu.length?': '+sc.concat(tu).slice(0,6).join(', '):''));
  L('cell','the clusters each exactly its cell (64; a quarter 128; a camp 32), nothing cut off');L('edge','the clusters never a square backdrop either');L('rim','the clusters\' outline round the silhouette only');
  const c=PX.clusterModel({kind:'camp',seed:3}),h=PX.clusterModel({kind:'hideout',seed:3});ok(c.marks.fire&&h.marks.fire&&h.flag&&c.cell===32&&h.cell===64,'the camps: tents and wagons round a fire (marks.fire), a hideout 64 with its flag')}
 // (the owner, 2026-10-31: "some clustered builds are a bit off") a cluster's buildings stand apart: seen from its street or either
 // side (its back aside: the yard behind its house), no building's front wall more than half hidden by another piece standing before
 // it (the plan's boxes on the screen: x along it, the depth at the camera's share (PX.MODEL_CAMERA), each part's top with its roof);
 // a row of houses and a quarter are wall to wall, and stalls may stand in a row. A stable's and a pasture's big barn (the owner,
 // 2026-12-25: "Make stable size more bigger ... Same goes for farm or pasture") hides what stands past it from the side, as a drill ground's butts do its armoury: from their
 // street alone; a farmstead's bigger barn may hide six tenths
 {const pre=n=>n.split('.')[0],D=PX.MODEL_CAMERA.depth,hid=[];
  const solid=Q=>{const rise={};for(const p of Q.parts)if(p.k==='roof')rise[p.on]=Math.max(rise[p.on]||0,p.rise||4);
   return Q.parts.filter(p=>p.name&&p.name.includes('.')&&(p.k==='box'||p.k==='tower')).map(p=>{const r=p.k==='tower'&&(p.r||p.w/2),u=r?[p.c[0]-r,p.c[0]+r]:p.u,v=r?[p.c[1]-r,p.c[1]+r]:p.v,pc=Q.parts.find(q=>q.name&&pre(q.name)===pre(p.name)&&q.dw!=null);
    return{id:pre(p.name),dw:p.dw!=null,stall:!!pc&&Q.dwellings[pc.dw].kind==='stall',u,v,wall:p.z[1],top:p.z[1]+(rise[p.name]||0)+(p.roof&&p.roof.rise||0)}}).filter(p=>p.top>=3)};
  // (a box at a facing: x across the screen, g toward the camera)
  const turn=(p,yaw)=>{const [a,b]=[[1,0],[0,1],[-1,0],[0,-1]][yaw/2],x=[p.u[0]*a-p.v[0]*b,p.u[1]*a-p.v[1]*b],g=[p.u[0]*b+p.v[0]*a,p.u[1]*b+p.v[1]*a];return Object.assign({},p,{x0:Math.min(...x),x1:Math.max(...x),g0:Math.min(...g),g1:Math.max(...g)})};
  for(const culture of PX.MODEL_CULTURES)for(const kind of PX.CLUSTER_MODELS){if(kind==='row'||kind==='quarter')continue;const Q=PX.clusterModelSpec({kind,culture,seed:1,yaw:0}),S=solid(Q);
   for(const yaw of kind==='stable'||kind==='pasture'||/^drill/.test(kind)?[0]:[0,2,6]){const A=S.map(p=>turn(p,yaw));for(const id of new Set(A.filter(p=>p.dw).map(p=>p.id))){const W=A.filter(p=>p.id===id&&p.dw),x0=Math.min(...W.map(p=>p.x0)),x1=Math.max(...W.map(p=>p.x1)),g1=Math.max(...W.map(p=>p.g1)),y1=g1*D,y0=y1-Math.max(...W.map(p=>p.wall));let n=0,c=0;
    for(let x=Math.floor(x0)+.5;x<x1;x++)for(let y=Math.floor(y0)+.5;y<y1;y++){n++;if(A.some(a=>a.id!==id&&!(a.stall&&W[0].stall)&&a.g1>g1+.5&&x>=a.x0&&x<=a.x1&&y>=a.g0*D-a.top&&y<=a.g1*D))c++}
    if(n&&c/n>(kind==='farmstead'?.6:.5))hid.push(culture+' '+kind+'/'+yaw+' '+id+' '+Math.round(c/n*100)+'%')}}}
  ok(!hid.length,'a cluster\'s buildings stand apart: none more than half hidden behind another, from its street or either side (every culture\'s clusters)'+(hid.length?': '+hid.slice(0,8).join(', '):''))}
 // the snow overlay: by thirds, cached, inside the body and the yard, more with more snow, in shapes rather than a speckle
 {const bs=[];let iso=0,tot=0;for(const type of all){const b=PX.buildingModel({type,people:'human',seed:1}),N=b.cell,gr=px(b.ground);let last=-1;
   if(PX.modelSeason(b,'snow',0)!==null||PX.modelSeason(b,'snow',.3)!==PX.modelSeason(b,'snow',1/3))bs.push(type+' cache');
   for(const a of [1/3,2/3,1]){const s=PX.modelSeason(b,'snow',a),si=px(s.img),sg=px(s.ground);let c=0;
     for(let i=0;i<N*N;i++){if(si[i*4+3]){c++;if(b.mask[i]!==1)bs.push(type+' outside');}if(sg[i*4+3]&&!gr[i*4+3])bs.push(type+' off its ground')}
     if(c<last)bs.push(type+' less at '+a.toFixed(2));last=c;
     if(a===1)for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!si[i*4+3])continue;tot++;if(![i-1,i+1,i-N,i+N].some(j=>si[j*4+3]))iso++}}
   if(!last&&!['fence','signpost'].includes(type))bs.push(type+' no snow')}
  ok(!bs.length,'the snow overlay: none at 0, the same layer for the same third, only on the building and its yard, more as it deepens'+(bs.length?': '+[...new Set(bs)].slice(0,6).join(', '):''));
  ok(iso/Math.max(1,tot)<.04,'full snow in solid shapes, not a speckle: '+(100*iso/Math.max(1,tot)).toFixed(1)+'% of its pixels alone');
  // (no long line of one colour, the owner 2026-11-06: no run of body pixels alike longer than RUNS.len + RUNS.step, across or down)
  {const X=PX.MODEL_RUNS,lim=X.len+X.step,long=[];for(const type of all){const b=PX.buildingModel({type,people:'human',seed:3}),N=b.cell,d=px(b.img);let worst=0;
    for(const across of [true,false])for(let a=0;a<N;a++){let n=1;for(let k=1;k<N;k++){const i=across?a*N+k:k*N+a,j=across?a*N+k-1:(k-1)*N+a;if(b.mask[i]===1&&b.mask[j]===1&&d[i*4]===d[j*4]&&d[i*4+1]===d[j*4+1]&&d[i*4+2]===d[j*4+2]){n++;worst=Math.max(worst,n)}else n=1}}
    if(worst>lim)long.push(type+' '+worst)}
   ok(!long.length,'no long line of one colour on any building (at most '+lim+' alike in a row)'+(long.length?': '+long.slice(0,8).join(', '):''))}
  const b=PX.buildingModel({type:'cottage',people:'human',seed:1,env:'frost'});ok(b.snow&&b.snow.amount===1&&b.groundKey==='snow','the frost has full snow by default, its yard trodden snow')}
 // the rotors (2026-11-08, the owner: "draw mills separately from the building to animate it"): a windmill's sails and a watermill's
 // wheel are not in its picture but its rotors (m.rotors: hub, axes), drawn apart turning (PX.rotorFrame); the building the same size
 // (the rotor's ghost counts in the fit); with PX.ROTORS off, drawn into the picture as before
 {const R=PX.ROTORS,bad=[];for(const c of PX.MODEL_CULTURES)for(const type of ['windmill','watermill'])for(const seed of [1,2,3]){const m=PX.buildingModel({type,culture:c,seed});
    const r=m.rotors&&m.rotors[0];if(!r||r.kind!==(type==='windmill'?'sails':'wheel')||!(Math.hypot(...r.ez)>3)||r.c[0]<0||r.c[0]>m.cell||r.c[1]<0||r.c[1]>m.cell)bad.push(c+' '+type+' '+seed)}
  ok(!bad.length,'every culture\'s windmill carries its sails and every watermill its wheel as a rotor, its hub on the picture'+(bad.length?': '+bad.join(', '):''));
  const m=PX.buildingModel({type:'windmill',culture:'vale',seed:1}),r=m.rotors[0],a=PX.rotorFrame(r,0),b=PX.rotorFrame(r,.4),pa=px(a.img).join(),pb=px(b.img).join(),again=PX.rotorFrame(r,Math.PI/2);
  ok(pa!==pb&&px(again.img).join()===pa&&a.img===again.img,'its sails drawn at their angle: another a fifth of a turn on, the same a quarter on (four sails), a frame kept');
  const side=PX.rotorFrame(PX.buildingModel({type:'windmill',culture:'vale',seed:1,yaw:2}).rotors[0],.3),sp=px(side.img);let n=0;for(let i=3;i<sp.length;i+=4)n+=sp[i]?1:0;ok(n>=6,'seen from the side, edge on, its sails still show ('+n+' px)');
  const sc0=m.scale;R.on=false;PX.modelCacheClear();try{const o=PX.buildingModel({type:'windmill',culture:'vale',seed:1});ok(!(o.rotors&&o.rotors.length)&&o.scale.u===sc0.u,'with PX.ROTORS off the sails are in its picture as before, the building at the same scale ('+sc0.u+')')}
  finally{R.on=true;PX.modelCacheClear()}}
 // the same spec, the same pixels: a hash a type and a cluster (INFO), checked against EXPECT once recorded
 {const got={};PX.modelCacheClear();const add=(H,b)=>{H.b(px(b.img)).b(px(b.ground)).b(px(b.shadow));if(b.snow)H.b(px(b.snow.img)).b(px(b.snow.ground));H.s(JSON.stringify([b.flag,b.door,b.windows,b.groundKey,b.buildings.map(d=>[d.kind,d.role,d.area,d.dwellings])]))};
  for(const type of all){const H=fnv();for(const people of P)for(const yaw of yaws(type))add(H,PX.buildingModel({type,people,seed:5,yaw,fort:2}));add(H,PX.buildingModel({type,people:'human',seed:6,env:'frost'}));got[type]=H.x}
  for(const kind of PX.CLUSTER_MODELS){const H=fnv();for(const yaw of PX.MODEL_YAWS)add(H,PX.clusterModel({kind,people:'human',seed:5,yaw}));got['cluster:'+kind]=H.x}
  const again=PX.buildingModel({type:'tavern',people:'elf',seed:5,yaw:2,fort:2});PX.modelCacheClear();const fresh=PX.buildingModel({type:'tavern',people:'elf',seed:5,yaw:2,fort:2});
  ok(px(again.img).join()===px(fresh.img).join()&&px(again.ground).join()===px(fresh.ground).join(),'the same spec draws the same pixels, cached or made afresh');
  const keys=Object.keys(got),diff=keys.filter(k=>EXPECT[k]&&EXPECT[k]!==got[k]),none=keys.filter(k=>!EXPECT[k]);
  info(keys.map(k=>k+':'+got[k]).join(' '));ok(!diff.length&&!none.length,'every type and cluster looks as recorded'+(diff.length?': changed '+diff.join(', '):'')+(none.length?': none recorded for '+none.length:''))
  // (K0) the same a culture: each shared type and its own (its facings, the frost, the desert, the swamp) and each cluster (its
  // facings, the desert) as the culture builds it, checked against its own block of EXPECT_CULTURE, which only its own file changes
  // (re-record only that block: copy its INFO line). Another culture's own types it builds: in EXPECT above
  const OWN=PX.MODEL_OWN||{},byC={};for(const c of Object.keys(EXPECT_CULTURE)){const g={},mine=OWN[c]||[],foreign=Object.values(OWN).flat().filter(t=>!mine.includes(t));
   for(const type of all.filter(t=>!foreign.includes(t))){const H=fnv();for(const yaw of yaws(type))add(H,PX.buildingModel({type,culture:c,seed:5,yaw,fort:2}));
    for(const [env,seed] of [['frost',6],['desert',7],['swamp',8]])add(H,PX.buildingModel({type,culture:c,seed,env,stilts:env==='swamp',fort:1}));g[type]=H.x}
   for(const kind of PX.CLUSTER_MODELS){const H=fnv();for(const yaw of PX.MODEL_YAWS)add(H,PX.clusterModel({kind,culture:c,seed:5,yaw}));add(H,PX.clusterModel({kind,culture:c,seed:7,env:'desert'}));g['cluster:'+kind]=H.x}
   byC[c]=g;info('culture '+c+': '+Object.keys(g).map(k=>k+':'+g[k]).join(' '))}
  const cd=[];for(const c in byC){for(const k in byC[c])if(EXPECT_CULTURE[c][k]!==byC[c][k])cd.push(c+' '+k);for(const k in EXPECT_CULTURE[c])if(!byC[c][k])cd.push(c+' '+k+' (gone)')}
  ok(!cd.length,'each culture\'s types and clusters look as recorded in its own block ('+Object.keys(byC).join(', ')+')'+(cd.length?': changed or new '+cd.slice(0,12).join(', ')+(cd.length>12?' …':''):''))}
 // (the owner, 2026-12-13: "Dont let them spawn in desert": no hedge in the desert, neither the clipped bushes (canopy, r 1.5, rough
 // .6) nor the elves' green ring round a fortified village; on grass they still grow)
 {const hedge=s=>s.parts.filter(p=>p.wall==='canopy'&&(p.round?p.r===1.5&&p.rough===.6:/(^|\.)(h[NWE]|hS[01])$/.test(p.name))).length,n={grass:0,desert:0};
  for(const env of ['grass','desert'])for(const culture of ['vale','sylvan'])for(const type of ['cottage','townhouse','elfhall','village'])for(let seed=1;seed<=12;seed++)
   n[env]+=hedge(PX.buildingModelSpec({type,culture,seed,fort:1,...(env==='desert'?{env}:{})}));
  ok(n.desert===0&&n.grass>0,'no hedge grows in the desert ('+n.desert+' hedge parts there, '+n.grass+' on grass)')}
 // the cost: a big holding's first view (every type in its facings and every cluster in its 4, made afresh)
 {PX.modelCacheClear();const t1=performance.now();let k=0;for(const type of all)for(const yaw of yaws(type)){PX.buildingModel({type,people:'human',seed:9,yaw,fort:2});k++}
  for(const kind of PX.CLUSTER_MODELS)for(const yaw of PX.MODEL_YAWS){PX.clusterModel({kind,people:'human',seed:9,yaw});k++}const t=performance.now()-t1;
  info('first view: '+k+' models in '+t.toFixed(0)+' ms ('+(t/k).toFixed(1)+' ms each); the sweep above '+n+' in '+ms.toFixed(0)+' ms');ok(t/k<25,'quick enough for a big holding\'s first view: '+(t/k).toFixed(1)+' ms a model')}
 // the cultures (K0, the owner's doc: the culture chooses the architecture, the owner the banners): each its own file, its style
 // table of the one shape with its climates' slots; a spec's culture from its people unless given, the same pixels either way; the
 // Salt League on the Vale's style whoever its people; a holding's centre by tier; each culture's own types
 {const C=PX.MODEL_CULTURES||[],L=PX.MODEL_LOOK||{},want=['vale','league','karn','ashgor','sylvan'],keys=['people','roof','walls','frame','stone','fort','fieldstone','wood','silo','trim','accent','ground','forms','cones','hall','door','win','finial','townhouse','village','swap','desert','swamp','frost'];
  const bad=want.filter(c=>!C.includes(c)||keys.some(k=>!(k in L[c]))||['desert','swamp','frost'].some(k=>typeof L[c][k]!=='object'));
  ok(!bad.length&&want.every(c=>C.includes(c)),'the cultures each register their style (build-vale.js with the League, build-karn.js, build-ashgor.js, build-sylvan.js), a style table of the one shape with desert, swamp and frost slots: '+C.join(', ')+(bad.length?': '+bad.join(', '):''));
  const own={sylvan:['treehouse','elfhall','spire'],karn:['stonehall','forge'],ashgor:['yurt','hidehall','watchtower']},miss=Object.entries(own).flatMap(([c,ts])=>ts.filter(t=>!all.includes(t)).map(t=>c+' '+t));
  ok(!miss.length,'each culture\'s own types are built (any culture may build them): '+Object.entries(own).map(([c,ts])=>c+' '+ts.join('/')).join('; ')+(miss.length?': missing '+miss.join(', '):''));
  const same=(a,b)=>px(a.img).join()===px(b.img).join()&&px(a.ground).join()===px(b.ground).join(),cb=[];
  for(const [pp,c] of Object.entries(PX.CULTURE_OF))for(const type of ['cottage','village','keep','spire']){const a=PX.buildingModel({type,people:pp,seed:3,fort:1}),b=PX.buildingModel({type,culture:c,seed:3,fort:1});
   if(a.culture!==c||b.people!==pp||!same(a,b))cb.push(pp+'/'+type)}
  for(const kind of ['smithy','row'])for(const [pp,c] of Object.entries(PX.CULTURE_OF)){if(!same(PX.clusterModel({kind,people:pp,seed:3}),PX.clusterModel({kind,culture:c,seed:3})))cb.push(pp+' cluster '+kind)}
  ok(!cb.length,'a spec\'s culture is its people\'s own unless given (human vale, dwarf karn, elf sylvan, orc ashgor), the same pixels named either way'+(cb.length?': '+cb.join(', '):''));
  const lg=['cottage','tavern','village','citadel'].filter(type=>{const v=PX.buildingModel({type,culture:'league',people:'human',seed:4,fort:2});return['elf','orc'].some(pp=>{const m=PX.buildingModel({type,culture:'league',people:pp,seed:4,fort:2});return m.culture!=='league'||m.people!==pp||!same(m,v)})});
  ok(!lg.length,'the culture, not the people, chooses the building: a Salt League holding builds alike whether its people are human, elf or orc'+(lg.length?': '+lg.join(', '):''));
  const fs=PX.clusterModel({kind:'smithy',culture:'karn',seed:2}).buildings.map(d=>d.kind),hs=PX.clusterModel({kind:'smithy',culture:'vale',seed:2}).buildings.map(d=>d.kind);
  ok(fs.includes('forge')&&!hs.includes('forge'),'a culture builds its own in place of another in its clusters (look.swap): the Clans\' smithy yard has the forge ('+fs.join(', ')+'), the Vale\'s its smithy');
  const T0={camp:['kind','camp'],hamlet:['kind','yard'],village:['type','village'],fort:['kind','fort'],town:['kind','townhall'],city:['type','citadel'],castle:['type','keep']},cz=[];
  for(const [tier,[k,v]] of Object.entries(T0)){const m=PX.centreModel({tier,people:'dwarf',seed:2,fort:2});if(m[k]!==v||m.culture!=='karn')cz.push(tier)}
  const cap=PX.centreModel({tier:'city',culture:'vale',seed:2});
  ok(!cz.length&&cap.cell===128,'a holding\'s centre by its tier (PX.centreModel): a camp and a hamlet\'s yard, a village, a fort\'s tower and barracks, a town\'s hall and market, a city\'s citadel at 128, a castle\'s keep'+(cz.length?': '+cz.join(', '):''));
  // (last: a culture registered here, built on the Clans: its own type, its plans wrapping the generic, its cluster, its centre)
  const reg=PX.registerBuildStyle('k0test',{from:'karn',look:{roof:'thatch',village:{goods:['crate','crate']}},
    own:{types:{k0hut:{cell:32,dwellings:2,look:{wall:null},plan(Q,o){const dw=Q.home('k0hut');PX.planKit.house(Q,{w:16,d:14,dw,wall:o.look.k0hut.wall||o.wall})}}}},
    types:{cottage(Q,o,base){base(Q,o);Q.prop('barrel',[0,10])}},clusters:{yard(C,base){base(C);PX.planKit.prop(C,'trough',[0,0])}},centres:{town:{type:'keep'}}});
  const sp=PX.buildingModelSpec({type:'cottage',culture:'k0test',seed:2}),hut=PX.buildingModel({type:'k0hut',people:'orc',seed:1}),lk=PX.MODEL_LOOK.k0test;
  ok(reg&&lk.roof==='thatch'&&lk.cones===false&&lk.village.goods[0]==='crate'&&lk.village.door==='Rune'&&sp.parts[sp.parts.length-1].type==='barrel'&&sp.parts[sp.parts.length-1].at.join()==='0,10'&&sp.parts.some(p=>p.k==='roof'&&p.mat==='thatch')
   &&PX.clusterModelSpec({kind:'yard',culture:'k0test',seed:2}).parts.some(p=>p.type==='trough')&&PX.centreModel({tier:'town',culture:'k0test',seed:2}).type==='keep'
   &&PX.MODEL_TYPES.includes('k0hut')&&PX.MODEL_SIZES.types.k0hut.cell===32&&hut.households===2&&hut.cell===32,
   'PX.registerBuildStyle: a culture built on another (from) takes its look and plans where it gives none, its plans wrap the generic (base), its own cluster layout and centre; its own type joins the lists, at its size, built by any culture');
  let late='';try{PX.registerBuildStyle('k0late',{materials:{k0mat:['#ffffff','#cccccc','#888888','#444444']}})}catch(e){late=e.message}
  ok(PX.MODEL_EXTRA&&/before model\.js/.test(late)&&!PX.MODEL_CULTURES.includes('k0late'),'a culture\'s own materials, decal letters and decals go to model.js through PX.MODEL_EXTRA, given before model.js loads (after: refused, '+late+')')}
  // ---- depth (the owner, 2026-12-03: "inside detail ... a correct angle and depth, level of detail how shading work", model.js
  // PX.MODEL_DEPTH): a window set into its wall, its glass in the shade of its lintel and its left jamb, a glint at its far corner; the
  // model shading itself where another of its faces stands in the light's way (a chimney's shade on its roof); off, none of it
  {const Dp=PX.MODEL_DEPTH,mk=(type,seed,r,c)=>{const r0=Dp.recess.on,c0=Dp.cast.on;Dp.recess.on=r;Dp.cast.on=c;try{return PX.model(PX.buildingModelSpec({type,culture:'vale',seed,detail:2}))}finally{Dp.recess.on=r0;Dp.cast.on=c0}};
   const rgb=m=>m.img.getContext('2d').getImageData(0,0,m.img.width,m.img.height).data;
   const glass=m=>{const d=rgb(m),ch=m.px.ch;let deep=0,glint=0;for(let i=0;i<ch.length;i++){if(ch[i]!==103&&ch[i]!==71)continue;const v=d[i*4]+d[i*4+1]+d[i*4+2];if(v<=0x14+0x14+0x16)deep++;else if(v>=0x3a+0x42+0x58)glint++}return [deep,glint]};
   const on=glass(mk('townhouse',2,true,false)),off=glass(mk('townhouse',2,false,false));
   ok(on[0]>0&&on[1]>0&&off[0]===0,'a window set into its wall: '+on[0]+' px of its glass in the shade of its lintel and jamb, '+on[1]+' its glint (off: '+off[0]+' in the shade)');
   const a=rgb(mk('smithy',3,false,true)),b=rgb(mk('smithy',3,false,false));let dk=0,lt=0;for(let i=0;i<a.length;i+=4){const s=a[i]+a[i+1]+a[i+2]-b[i]-b[i+1]-b[i+2];if(s<0)dk++;else if(s>0)lt++}
   ok(dk>8&&!lt,'a smithy shades itself: '+dk+' px a tone deeper where its chimney stands in the light\'s way, none lighter')}
  // (the owner, 2026-12-11, a townhouse's front gable cut flat on the map: "Why house roof look like this? Shouldnt it shape like ^".
  // A model drawn finer (detail 2, the map's) was laid out on a buffer sized by its coarse cell, and what stood above it ran off:
  // engine/model.js render, now sized by the cell at its detail.) A gable to the front comes to its peak: the top three rows of the
  // finer picture no wider than a quarter of its widest (cut flat, 26 px of 38 to 48)
  {const top=c=>{const x=c.getContext('2d').getImageData(0,0,c.width,c.height).data,run=y=>{let m=0,k=0;for(let i=0;i<c.width;i++){k=x[(y*c.width+i)*4+3]?k+1:0;m=Math.max(m,k)}return m};
     let y0=0;while(y0<c.height&&!run(y0))y0++;let W=0;for(let y=y0;y<c.height;y++)W=Math.max(W,run(y));return[Math.max(run(y0),run(y0+1),run(y0+2)),W]},bad=[];let n=0,t0=0;
   for(let seed=0;seed<12;seed++){const sp={type:'townhouse',culture:'vale',seed,yaw:0,env:'grass'},f=PX.buildingModelSpec(sp).parts.find(q=>q.k==='roof'&&q.on==='h');if(f.axis!=='v')continue;
     const [t,W]=top(PX.buildingModel(Object.assign({detail:2},sp)).img);n++;t0=Math.max(t0,t);if(t>W/4)bad.push(seed+': '+t+' of '+W)}
   ok(n>=4&&!bad.length,n+' townhouses, their gable to the front, drawn finer come to a peak (their top at most '+t0+' px wide)'+(bad.length?' (cut flat: '+bad.join('; ')+')':''))}
 // ---- the second redesigns (the owner, 2026-12-26: "Go for ruins, League citadel, dwarf houses, landmarks and shared shapes")
 {const envs=['grass','desert','swamp','frost'],S=sp=>PX.buildingModelSpec(sp),names=sp=>S(sp).parts.map(q=>q.name),has=(sp,...ns)=>{const P=new Set(names(sp));return ns.every(n=>P.has(n))},
    whole=m=>!m.clipped&&m.scale.u===1&&m.scale.v===1&&m.scale.z===1,way=m=>!!m.door&&m.door.seen;
  // ruins: 64 px, each form its own parts, whole in its cell in every climate, a way in (the temple's platform is open), no green in the desert
  {const mark={fort:['tw','a','k'],gate:['a','c8','c9'],hall:['g0','g2','a'],temple:['s2','ln','alt'],barrow:['md','bp']},bad=[];
   for(const form of PX.RUIN_FORMS)for(const env of envs)for(let seed=1;seed<=3;seed++){const sp={type:'ruins',form,seed,env},m=PX.buildingModel(sp);
     if(m.cell!==64||!whole(m)||!has(sp,...mark[form])||(form!=='temple'&&!way(m))||(env==='desert'&&/moss|Ivy/.test(JSON.stringify(S(sp)))))bad.push(form+' '+env+' '+seed)}
   ok(PX.RUIN_FORMS.join()==='fort,gate,hall,temple,barrow'&&!bad.length,'ruins in five forms (a fort\'s tower stump and walls, a gate, a roofless hall, a temple, a barrow), 64 px, whole in their cell, a way in, no green in the desert'+(bad.length?' (not: '+bad.slice(0,6).join('; ')+')':''));
   ok(PX.buildingModel({type:'ruins',form:'fort',seed:4,env:'grass'}).img!==PX.buildingModel({type:'ruins',form:'hall',seed:4,env:'grass'}).img&&names({type:'ruins',form:'nope',seed:4}).length>5,'a ruin\'s form is part of what is kept; an unknown form falls to its dice')}
  // the League's citadel: its tower a lighthouse (a foot with a door, two teal bands, a railed gallery, a lantern), teal caps
  {const bad=[];for(let seed=1;seed<=4;seed++){const sp={type:'citadel',culture:'league',capital:true,seed},P=S(sp).parts,lh=n=>P.find(q=>q.name===n);
     if(!['lh','lhf','lhb30','lhb68','lhc','lhg','lhr','lhl'].every(lh)||P.filter(q=>/^lhp\d$/.test(q.name)).length!==8||lh('lhl').roof.mat!=='leagueTeal'||!S(sp).decals.some(q=>q.wall.startsWith('lhf.')&&/^Door/.test(q.kind))||lh('lhg').r<=lh('lh').r)bad.push(seed)}
   ok(!bad.length,'the League citadel\'s round tower is a lighthouse: a stone foot with its door, a banded shaft, a railed gallery wider than it, a lantern under a teal cap'+(bad.length?' (not seeds '+bad+')':''))}
  // the Clans' everyday houses: four outlines (a low longhouse with its central stack and outshot, a tall town house, a forge with its furnace stack and work bay, a granary of two round bins)
  {const K=t=>({type:t,culture:'karn',seed:1,env:'grass'}),bad=[];
   for(const t of ['forge','smithy','granary','cottage'])for(const env of ['grass','desert','frost'])for(let seed=1;seed<=4;seed++)if(!whole(PX.buildingModel({type:t,culture:'karn',seed,env})))bad.push(t+' '+env+' '+seed);
   ok(has(K('forge'),'fs','fl','wb','hb')&&has(K('smithy'),'fs','wb')&&has(K('cottage'),'hc','os')&&!has(K('cottage'),'fs')&&has(K('granary'),'gp','g','g2','lb')&&has(K('townhouse'),'hu')&&S(K('granary')).parts.filter(q=>q.round).length>=2&&!bad.length,
     'the Clans\' forge, cottage, granary and town house each have their own outline, whole in their cell on dry ground'+(bad.length?' (not: '+bad.slice(0,6).join('; ')+')':''))}
  // landmarks at a size to stand beside: a windmill 64 px for every people and the Court's spire, whole, a door; the League's granary a loft on piers
  {const bad=[];for(const culture of ['vale','league','karn','ashgor','sylvan'])for(const env of envs)for(let seed=1;seed<=3;seed++){const m=PX.buildingModel({type:'windmill',culture,seed,env});if(m.cell!==64||!whole(m)||!way(m)||!m.rotors.length)bad.push(culture+' '+env+' '+seed)}
   const sp=PX.buildingModel({type:'spire',culture:'sylvan',seed:1,env:'grass'}),lg={type:'granary',culture:'league',seed:1,env:'grass'};
   ok(!bad.length&&sp.cell===64&&whole(sp)&&way(sp),'a windmill is 64 px for every people, whole in its cell, its door seen, its sails turning; the Court\'s spire 64 px too'+(bad.length?' (not: '+bad.slice(0,6).join('; ')+')':''));
   ok(has(lg,'gf','w','st0')&&names(lg).filter(n=>/^gp/.test(n)).length===6&&way(PX.buildingModel(lg))&&PX.buildingModel(lg).cell===32,'the League\'s granary is a grain loft on six piers, its stair and door at the front')}
  // shared shapes: a watchtower of each people's own, its door seen; the League's own crane, lumber shed and mine head
  {const CU=['vale','league','karn','ashgor','sylvan'],wt=c=>({type:'watchtower',culture:c,seed:1,env:'grass'}),sig=CU.map(c=>names(wt(c)).filter(n=>n&&!/^p\d+$/.test(n)).join()),bad=CU.filter(c=>{const m=PX.buildingModel(wt(c));return m.cell!==32||!way(m)||!S(wt(c)).flag});
   ok(new Set(sig).size===CU.length&&!bad.length,'each of the '+sig.length+' peoples builds its own watchtower, 32 px, its door seen, its flag flown'+(bad.length?' (not: '+bad+')':''));
   const own=['crane','lumbershed','minehead'].filter(t=>JSON.stringify(S({type:t,culture:'league',seed:2,env:'grass'}).parts)!==JSON.stringify(S({type:t,culture:'vale',seed:2,env:'grass'}).parts));
   ok(own.length===3&&has({type:'crane',culture:'league',seed:2,env:'grass'},'hf','hs','ld')&&way(PX.buildingModel({type:'crane',culture:'league',seed:2,env:'grass'})),'the League\'s crane (a round wheel house), lumber shed and mine head are its own ('+own.join(', ')+')')}}
 // a seat of power is no screen: its main hall (the roofed body with the most ground) at least 55% as deep as it is wide (the owner,
 // 2026-12-27: "the some castles or lord house buildings are only wide but depth is too short"; before, a palace 28 for 64, a village
 // hall 16 for 32), for every people
 {const bad=[],seen=[];for(const c of ['vale','league','karn','ashgor','sylvan'])for(const x of [{type:'village'},{type:'keep'},{type:'citadel'},{type:'citadel',capital:true},{kind:'fort'},{kind:'townhall'}])for(const seed of [1,2,3]){
    const s=(x.kind?PX.clusterModelSpec:PX.buildingModelSpec)(Object.assign({culture:c,seed,env:'grass',detail:2},x)),on=new Set(s.parts.filter(p=>p.k==='roof').map(p=>p.on));
    let b=null;for(const p of s.parts){const w=p.k==='box'?p.u[1]-p.u[0]:(p.r||0)*2,d=p.k==='box'?p.v[1]-p.v[0]:w;if(!(p.k==='box'?on.has(p.name):p.k==='tower')||p.z[1]-p.z[0]<10)continue;if(!b||w*d>b.w*b.d)b={w,d,n:p.name}}
    const n=c+' '+(x.type||x.kind)+(x.capital?' (capital)':'');if(!b||b.d/b.w<.55)bad.push(n+(b?' '+b.n+' '+b.w+' x '+b.d:' (none)'));else if(seed===1)seen.push(b.d/b.w)}
  ok(!bad.length&&seen.length===30,'a lord\'s hall, keep, fort, town hall and palace, every people\'s: its main body at least 55% as deep as wide ('+Math.round(Math.min(...seen)*100)+'% the least)'+(bad.length?' (not: '+[...new Set(bad)].join(', ')+')':''))}
 // one being made a step at a time asked for again meanwhile (the painter's yard and the build-ahead): its steps shared, made once,
 // the same model as made whole; then kept (a step of none)
 {const sp={type:'cottage',culture:'vale',seed:917,yaw:2,env:'grass',detail:2};let made=0;const f=PX.modelSteps;PX.modelSteps=function(...a){made++;return f.apply(this,a)};let A,B,n=0;
  try{const a=PX.buildingModelSteps(sp),b=PX.buildingModelSteps(sp);let ra,rb;do{ra=ra&&ra.done?ra:a.next();rb=rb&&rb.done?rb:b.next();n++}while(!ra.done||!rb.done);A=ra.value;B=rb.value}finally{PX.modelSteps=f}
  const C=PX.buildingModel(sp),g=PX.buildingModelSteps(sp);let k=0;while(!g.next().done)k++;
  ok(made===1&&n>2&&A.img===B.img&&C.img===A.img&&k<=1,'a building asked for twice while it is made a step at a time: made once ('+made+'), in '+n+' steps, both given the same model, then kept ('+k+' steps after)')}
}catch(e){o.push('EXC '+e.message+'\n'+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.join('\n');document.body.appendChild(d)};
