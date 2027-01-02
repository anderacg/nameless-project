'use strict';
// World fingerprints (doc/WORLD_DESIGN.md §2.0, Step 0.0, §15.2 "Which hashes may change, and when"): eight hashes of the classic
// world (the Classic preset, the generated world a plain run makes: seed CLASSIC at Normal) and B2 (begin twice, R3, below). Each
// is printed as an INFO line (to diff a change against) and PASSed against its constant in EXPECT.
//   W1 tiles and climate (the roads already led round the centres to the gates: lots.js roadsToGates, once a map)
//   W2 DEPOSITS (every field, in order) and DEP_AT
//   W3 TOWNS as JSON after begin's initWorld: owners, garrisons, economy, estates and lots (keys starting with _ left out: caches)
//   W4 LAND (the territory: an index into TOWNS or -1, a tile; hashed a byte a tile, as it was kept before R1 made it 16-bit)
//   W5 the painted world as the game holds it after begin, every byte of worldCv()'s pixels: painted afresh after begin (its
//      useWorld forgets the title screen's picture, worldart.js), so it shows begin's lots; the suite asks for the title's first,
//      so it is the same picture whether or not that frame came before the suite, and again after the second begin (equal)
//   W6 drawWorld() at three fixed spots (where begin puts you; map pixel (1792, 1280), the middle; (2688, 768)), each by day (clock
//      .3 of a day) and by night (.8): the whole 576 x 360 view (its fog, lights, labels and minimap); the six parts are printed too
//   W7 the save string (the quick slot, its time stamp 'at' left out) once 3 days have passed since begin
//   W8 the place of every party and mover after 600 frames of updateWorld(.05): you (walking toward +96, +48 px), the lords (dead
//      ones too), bands, patrols, companions' parties, caravans, beasts, herds, refugees, workers, ships and fights
// Mode: ONE begin('soldier') a page, then every hash in turn on that game: W1-W5, W6, then W8's 600 frames, then on until 3 days
// have passed, then W7. Then begin twice (R3, the world reset: useWorld's onWorld hooks): a second begin, after those days of
// play, must make what the page's first made: W1-W4 as above, and B2, the save straight after it, equal to the save a fresh
// page makes straight after its begin (recorded at R3 by saving there in a one-off run: saving at the first begin here would
// move W7). (Before R3 it made other lots and estates: initEstates read the last game's lots, and the holdings kept what the
// last game left on them.) Each stage seeds
// Math.random itself (as battlesetup does), so the page's seed changes nothing and an unseeded run gives the hashes of -Seed 1:
// begin 9001 (both begins); each of W6's draws 9061+k, with performance.now held at 1e7 + k x 1e4 (clocks, flicker and throttles read alike);
// W8 9008 (speed 1); the days to W7 9007 (you parked off the map at -999, -999, as visual/worldsim: nothing meets you; speed 3).
// The harness's switches hold (TERRAIN, FOG, AUDIO, FIELD_SIZES... off: all battle-side; the world's fog of war is on),
// G.quietEvents is on, and the view is the tests' fixed 576 x 360. Hash: FNV-1a 32-bit over bytes, char codes or 32-bit words;
// W8's places at 1e-6 px.
// And the sums the generator makes (WM.sum: the classic world, seeds s1-s3 at Normal and s1 at Large), against SUMS.
// The notes below call W1-W8 and B2 G1-G8 and GB2: their names while the old hand-made map kept W1-W8 (its own table, EXPECT
// then, went with the map, D49: the generated world's GEXPECT is EXPECT now).
window.RUN=()=>{const o=[],ok=(c,m)=>{const text=(c?'PASS ':'FAIL ')+m;o.push(text);Kit.progress('assertion',{text})},info=m=>{o.push('INFO '+m);Kit.progress('info',{text:m})},t=T,G=t.G,P=t.P,W=t.W;
// (G1-G8, GB2 and the sums recorded 2026-10-22 in wave 3's last merge (E), on 70970ed: A's classic terrain (the hints of §8.15) and
//  B's classic anchors (the old map's 37 holdings at their places), the first generated classic world the plan holds still. From here
//  they hold, re-recorded only with a reason; at the flip (wave 4) W1-W8 took their values. W6's spots are the
//  same map pixels (where begin puts you, the classic world's Ashford; (1792, 1280); (2688, 768)), on that world)
// (G6, G7, G8 and GB2 re-recorded 2026-10-22, on purpose, the spawn fix (world.js gateSpot, tests/herowalk.js): a new game put you
//  2 tiles under your home's tile, which on the generated classic world is Ashford's house lot (83, 87): you began standing on a
//  house. Now on the open land in front of its gate, the road at (81, 87), so the first spot's pictures (G6), the march from there
//  (G8), the save after it (G7) and the save straight after begin (GB2: your place) move. Checked by putting the old spot back in
//  gateSpot with every other change of that work kept (the hero routed round water, Hurry, the encounters halved, hunger and thirst
//  on your hero, camps on clear ground): all nine as before. Was G6 fd29ebee, G7 dccc7da8, G8 dfad1cf1, GB2 bc14e9a8; G1-G5 unchanged)
// (G5, G6 re-recorded 2026-10-22, on purpose, the owner's play-test of the generated world (gfx/worldart.js, engine/worldnature.js):
//  roads led round each holding's centre into its gate over worn ground, crossings met straight on their axis and a bridge's deck
//  by a ramp, forks carried onto the way they join, fords as soft rippled shallows with scattered stones, the frost's snow blended
//  into the grass, the fen's sparse mangroves. G6 moved at the first two spots (by day and night); the third's are as before. Was
//  G5 ab5e5d34, G6 fd29ebee (parts e1e70f57 36a23691 58231b1f 228b75d3); G1-G4, G7, G8 and GB2 unchanged)
// (G6 with both: the spawn's first spot and the art's two spots: measured on the two together at the merge: fb7895ea)
// (G7 and GB2 re-recorded 2026-10-22, on purpose, for item categories (doc/ITEMS_DESIGN.md: your gear's quiver slot, P.gear.quiver,
//  in every save; no smithy makes arrows or bolts). Checked by putting both back: both as they were. Was G7 8a722172, GB2 b4f0d917; G1-G6 and G8 unchanged)
// (G5, G6 re-recorded 2026-10-22, on purpose, the owner's second play-test of the generated world (gfx/worldart.js, gfx/
//  structures.js, engine/worldnature.js): the shores curves (wpx), the water's tones shading across a climate's edge (ClimMix: the
//  blocks of the frost's water in the grass's gone) and a river's into a lake's, fords by climate (and a road's tile on a river drawn
//  as the ford it is), the estates' ground on its land (pastures fenced on their own ground, fields by climate, ragged), the trees by
//  climate (PX.WORLD_TREES: a few bare and dead), the swamp's forest a bog, the mangrove redrawn. G6 moved at all three spots by
//  day and night (5fe0477c e5ff4475 fe0c0ce6 a0764108 5a4a17b0 7a468163 to d7cc4319 7378982a 3e74611b c618bbd4 2682905c 85e4496b:
//  water, woods or estates in view at each). Was G5 4ea4e263, G6 fb7895ea; G1-G4, G7, G8 and GB2 unchanged)
// (all nine re-recorded 2026-10-22, on purpose, the owner's play-test 2 (agent K): roads come to a holding at its gate, from in front,
//  its centre and the ring beside and behind it shut to the road search, and a line's first and last legs as drawn kept off water
//  (worldplace.js placeBox, dry: a road from behind had been led round Thornbrook's centre over the river), which moves the roads'
//  tiles (G1), the deposits laid round them (G2) and the land claimed (G4); no building nor field on a road as painted (lots.js
//  roadPaint: houses had stood on the generated roads' bands), and a village short of room clearing plots in the woods after its
//  open ground, which moves the lots (G3), the painted world (G5) and the views (G6); caravans keep to the roads (Router.travel's
//  road, WAY.keep), which with the rest moves the three days (G7), the 600 frames (G8) and the save after begin (GB2). Checked: with
//  the old road builder (worldplace.js at cbc36ad) G1, G2, G4 and the sums are as before; with it, roadPaint empty and WAY.keep 1, all
//  nine are as before. Were G1 94e87250, G2 6bc88128, G3 0240c3fb, G4 ceb55e1f, G5 4ea4e263, G6 fb7895ea, G7 9517c6f9, G8 f540d98e,
//  GB2 f56d6d82)
// (G5 and G6 with both the second play-test's art (J) and its roads and lots (K): measured together at the merge: 65f440b9, 57cf6053)
// (G3, G5-G8 and GB2 re-recorded 2026-10-22, on purpose, the owner's third play-test (agent L: gfx/worldart.js, engine/worldnature.js).
//  G5, G6: the climates' edges blended as the frost's (coverOf, landRGB: the swamp's wet and the desert's dry ground laid over the
//  grass in patches thinning out, the 3-px jittered blocks between climates gone), their small things mixed across the edge
//  (PX.worldNatureMix), a wood's fringe of undergrowth and trees (PX.WN_FRINGE), fords as real ones (the bed showing through the
//  shallows, ripples, rocks scattered, a track up each bank, reeds and ice by climate); G6 moved at all three spots by day and night
//  (to abd942ff 657754a3 a16ddcae a37cb05d 68c9f1ec b80d326c). G3 and with it G7, G8 and GB2: the roads' art meeting agent K's
//  roads, which lots.js roadPaint reads (artRoadMarks): a fork's end carried up to GENART.join 2 tiles (was .75) onto the way it
//  joins, a road turning back off a bridge running the whole lead out first, a road leaving a ford sideways starting in its
//  shallows (offDeck), so a few lots and fields stand otherwise. Checked: with those three as before (join .75, no turn-back lead,
//  offDeck as before) G3, G7, G8 and GB2 are as before (G5 294ab9d0, G6 7c2e1e64: the art). Was G3 a3673959, G5 65f440b9, G6
//  57cf6053, G7 9d580ef9, G8 0f487dba, GB2 dc1b8829; G1, G2, G4 and the sums unchanged)
// (all nine re-recorded 2026-10-22, on purpose, the owner's play-test 3 (agent M): each holding's rivers crossed near it, by a bridge
//  (worldplace.js placeHoldXing), and every bridge on the roads (a track from each end no road takes, to the nearest road on its bank;
//  a bridge no road reaches taken up), which moves the tiles (G1), the deposits laid round them (G2) and the land claimed (G4);
//  every lot and field on ground its holding's people walk to from its gate, not far round, its own bank first, never by a crossing's
//  end, a port town's harbour before its houses (lots.js lotWalk, lotWalks), which moves the lots (G3), the painted world (G5) and the
//  views (G6); with the rest the three days (G7), the 600 frames (G8) and the save after begin (GB2). Checked: with the holdings'
//  crossings and the bridges' tracks off, lots.js's walk, bank, far-round and harbour rules off, folk.js's DELIVER.grace 0 and
//  router.js's river legs as they were, all nine are as before. Were G1 81ce84b1, G2 5df96192, G3 a3673959, G4 3ffcfb90, G5
//  65f440b9, G6 57cf6053, G7 9d580ef9, G8 0f487dba, GB2 dc1b8829)
// (G3, G5-G8 and GB2 measured together 2026-10-22 at the merge of agents L (the art, above) and M (the crossings and lots, above):
//  each moved them alone, and together they give these; G1, G2, G4 are M's alone, the sums M's alone)
// (G3, G5-G8 and GB2 measured together 2026-10-22 at the merge of agent N (the fourth play-test's art, below) with L and M, and
//  N's follow-up there, M's tracks from a bridge's end (worldplace.js) met by the art: a line's end at a bridge's end no longer
//  carried onto another line nearby (joinEnds), a line turning back off a bridge led GENART.back 1.6 tiles out first (straightOn,
//  clear of the ramp), reeds kept off the water (a reed's head too). The first two move the painted
//  roads lots.js reads (artRoadMarks), so G3 and with it G7, G8 and GB2; checked: with those two as before (no bridge-end rule,
//  back .9) G3 5cee7bef, G7 7270d6c2, G8 8186ed74 and GB2 7149936a are as before, and with all three as before G5 ea4cd87b and
//  G6 08e9011b, the merge's own. Were G3 5cee7bef, G5 ea9098d7, G6 92c96e76, G7 7270d6c2, G8 8186ed74, GB2 7149936a; G1, G2, G4
//  and the sums unchanged)
// (all nine measured together 2026-10-22 at the merge of agent O (big climates: genClimTidy, the brooks' check; the holdings' spread:
//  PLACE.capMin, space, room, pull, a port at least) with agent M's follow-up on O's worlds (a holding's ferry only on a navigable
//  river, a track starting at a bridge's end where no lead fits, crossings re-priced and kept apart (PLACE.apart), no looping track,
//  the realms' land estimated with their bridges (placeHoldBridged), no far-round estate on a generated world) and N's art; O and M
//  each showed their rules off give the values before. Were G1 02a441ce, G2 500a5428, G3 d07ea9fc, G4 f81e1c01, G5 656f8bc9, G6
//  5794be9d, G7 c57a6cd8, G8 c613950a, GB2 c1a02414)
// (G3, G5, G7, G8 and GB2 re-recorded 2026-10-22, on purpose (agent Q, the merge's sweep: sprites -Gen, roads not kept clear): on O's
//  and M's world 14 tracks (worldplace.js) end on a bridge's deck with the middle of the bridge's end tile the point before, so
//  offDeck left a leg of no length there and straightOn made NaN of it: some 11 of each one's segments by the bridge were neither painted
//  nor kept clear, so lots.js (artRoadMarks) built on the road's way (Deepdelve's farm, market, mine and smithy; Redspire's lumber
//  camp, which finds no other spot now: 502 lots, was 503). offDeck drops that point (gfx/worldart.js). Checked: with that one line
//  out all nine are as before, the faster painting in (G5, G6 the same pixels). Were G3 6459947c, G5 b2110840, G7 c36d41d1, G8
//  aa0f12ac, GB2 bac70e4f; G1, G2, G4, G6 and the sums unchanged)
// (G5, G6 re-recorded 2026-10-22, on purpose, the owner's fifth play-test (agent T: gfx/worldart.js, engine/worldnature.js, world/
//  fog.js, gfx/mist.js): a road or a ford's track through a wood a wood's tile (the floor up to the path, trees beside it, PX.WN_LANE;
//  the path narrower and wandering, GENART.wood), the ford's shallows an S-bent ragged bar (GENART.ford), a road over the hills rising
//  with them and a rise's cast shadow soft (PX.WN_HILL), the mountains in kinds (PX.WORLD_MOUNTS), brooks not cut short by the art
//  (over clear ground, into and out of the water as drawn, beside a road they run along), nothing toned on water as drawn, and the
//  fog's edges a pale haze (G6 only). The painted world is all that moves: G1-G4, G7, G8 and GB2 as before. Checked: on the art
//  files as at f538fa7 both as before. Were G5 6d0f211d, G6 a8996932)
// (G6, G7, G8 and GB2 re-recorded 2026-10-22, on purpose (agent U, play-test 5: wild things grow with the world, data/world.js
//  DENSITY.grow): the generated classic seed, 3.19 times the old map's land, now holds its land's bands, beasts, game and sites
//  (76 bands, 153 / 191 beasts, 306 / 382 game) where it held the old map's, so more of them are drawn in the views (G6), they and
//  the draws spawning them move what moves (G8), and the saves hold them (G7, GB2); and a generated world packs its beasts', game's
//  and bands' records in a save (worldobject.js packRec: G7, GB2). Checked: with the classic seed at the old map's counts all but G7 and
//  GB2 are as before; with the packing off too, all nine are. W1-W8 and the sums unchanged. Were G6 a8996932, G7 6f3a5d30, G8
//  5d18c925, GB2 0f363bb3)
// (G6 measured together 2026-10-22 at the merge of agent T's art and agent U's wild things (both above): each moved it alone;
//  G7, G8 and GB2 are U's alone)
// (all nine re-recorded 2026-10-22, on purpose, the layout batch of play-tests 4 and 5 (agent S): a holding in the woods gets a
//  clearing as stage 8 begins (worldplace.js placeClear: forest to open ground, so G1's tiles, G2's deposits on them, G4's land
//  and everything after move); each outer estate no way comes near gets a track through the woods (lots.js estTrack: road tiles,
//  G1; the painted world, G5, G6; the land reckoned over them, G4); an outer estate with no room near looks out farther (LOT_FAR:
//  G3's lots); the workers keep to the roads and tracks (router.js WAY.folk: G7, G8, GB2). Checked: with placeClear, estTrack,
//  LOT_FAR's farther look, PLACE.regrow (1) and the workers' way off, the rest of the work in (the way graph charted again with
//  every road's ends, the land reckoned again, the capitals' liking as chosen, ponds and oases), all nine and the five sums are
//  as before; with placeClear alone off the sums and G2 are. Were G1 67bc5b4e, G2 1d53b207, G3 1efc5bb1, G4 1fb76c87, G5 6d0f211d,
//  G6 a8996932, G7 6f3a5d30, G8 5d18c925, GB2 0f363bb3)
// (all nine re-recorded 2026-10-22, on purpose, the owner's fifth play-test (agent R: the desert's water, springs, ponds and oases,
//  worldgen.js GEN_RIVER.desert, the new stage 5b genPonds, GEN_POND, GEN_OASIS): no rain on the desert's land and the drainage
//  rising into it move every river and brook of the classic world (G1), then the springs, ponds and oases laid as lake water, and
//  with them what reads the land: the deposits (G2), the holdings' lots (G3), the land claimed (G4), the painted world (G5), the
//  third view by day and night (G6: 61733260 4c2dfbbf 44b42095 5a88bca7 6f4fc957 ec38b3f9 to 906f71f7 621ba274 08e865a5 98f9c6ca
//  5658f362 798547ee), the three days (G7), the 600 frames (G8) and the save after begin (GB2). Checked: with those rules off (the
//  desert's rain counted, no rise, no terminal lake, no desert brook cut, stage 5b laying nothing, stage 10 cutting nothing) all
//  nine are as before; the navigable fix that came with it (a narrower river's rapids never clear a wider river's tiles) moves none
//  of them. Were G1 67bc5b4e, G2 1d53b207, G3 1efc5bb1, G4 1fb76c87, G5 6d0f211d, G6 a8996932, G7 6f3a5d30, G8 5d18c925, GB2 0f363bb3)
// (all nine measured together 2026-10-22 at the merge of agents S and R (each proved its own rules off above), with S's merge
//  fixes: no road's corner tile in a holding's ring, no crossing to a lone tile of land in a river (worldplace.js PLACE_HOLD.pocket))
// (all nine measured together 2026-10-22 at the merge of agents R (the generator's water: no desert rain, terminal lakes, springs, ponds and oases), S (estate tracks, forest clearings, estates farther out, oases drawing holdings, stage 7 regrown, roads round ponds) and U (the camps grown with the land, port piers preferring the sea) on main 880b6e7; each agent proved its own rules off give the values before)
// (G1, G4, G5 and G7 re-recorded 2026-10-22, on purpose (agent U, the -Gen sweep's resources check): an estate's track (lots.js
//  estTrack) was laid over an ore vein (Scorchwell's silver at 418,175 became a track tile); it keeps off the veins and fishing
//  grounds now (DEP_AT), so that track takes another line: the tiles (G1), the land claimed (G4), the painted world (G5) and the
//  save (G7). Checked: with that one condition out all nine are as before. Were G1 a1703670, G4 dd05f02b, G5 212e5174, G7 f39c5b43)
// (G5 re-recorded 2026-10-22, on purpose, the owner's notes on the fifth play-test's mountains (agent Y, engine/worldnature.js): each
//  range's kind drawn from its climates' pools (PX.WN_MOUNT.pool: the original look, the climate's own rock, kept as a kind of its own
//  beside the new ones), a forested range wooded with the world's trees standing on its slopes over a wood's floor (PX.WN_MOUNT.trees),
//  a range's look, trees and foot blended across a climate's edge by the covers (PX.WN_MOUNT.blend, foot). Only the ranges move: G6's
//  spots show none, so G6 and every other hash are as before. Checked: with engine/worldnature.js as at 880b6e7 G5 is as before.
//  Was G5 cdc20759)
// (G5 measured together 2026-10-22 at the merge of agent Y's mountains (real trees on forested ranges, a variety pool keeping the
//  original look, blends across climate borders: engine/worldnature.js) with eb6d89c; with main's worldnature.js G5 is as before)
// (W5, W6 re-recorded 2026-10-22, on purpose, the owner's art notes (agent AR, engine/worldnature.js): a group of hill tiles one
//  broad rise, not a small bump a tile (PX.WN_HILL: the pale blobs of his shot 68), and every wood tile a full stand at its edge, in
//  a small wood, by a road or a shore (PX.WN_WOOD; a leafy tree in the snow on a wood's tile a conifer, PX.WN_ECO.wood). Only the
//  painted world moves: W5, and W6 at all three spots by day and night (d6412570 c5a348cd 24520d5c b7e62338 1876cadd 34c366f6 to
//  c29e3aa3 5cf3c4df df275481 d22adbbe 294ecfac 50d051a5). Checked: with engine/worldnature.js as at 20882af W5 and W6 are as
//  before (gfx/worldart.js's farmPlot draws nothing until gfx/structures.js estateGround calls it: with that line W6 would be
//  acf0a308, the farms at the first two spots). Were W5 3d1b7695, W6 8c6b32ad; W1-W4, W7, W8 and B2 unchanged)
// (W6 re-recorded 2026-10-23 at AR's merge: with gfx/structures.js estateGround drawing farm plots by farmPlot (crops in rows) the
//  first two spots' farms show their crops; with the old furrows put back W6 is 494e07e1, AR's own value)
// (all nine re-recorded 2026-10-23, on purpose, the owner's play-test of 2026-10-22 (agent GP): the land's small patches tidied (worldgen.js genPatchTidy, GEN_PATCH),
//  the brooks through the holdings cut back (genHoldBrooks), the centres on dry ground (worldplace.js placeDry), ports only on harbour
//  water and the League liking it (portWater, PLACE_PORT; PLACE.regrow 5), piers and lots kept off ponds and brooks and the estate
//  tracks' painted lines off the fields (lots.js pierOk, brookAt, softClear), the sites' counts (data/world.js DENSITY.grow: caves,
//  ruins and shrines ^.35, hideouts ^.8, the travellers by the road) and the travellers' spacing and roadside draw (sites.js SITE_GAP,
//  TravellersCamp.pick), a dock on its pier's own water (ships.js dockOf): the classic world's kinds
//  (W1: tiles tidied, holdings and roads with them), the deposits on them (W2), the holdings' lots and estates (W3), the land claimed
//  (W4), the painted world (W5, W6), the sites and what follows (W7, W8: fewer travellers' camps, caves, ruins and shrines; the ships
//  from their docks) and the save after begin (B2). Checked: with every one of those rules off (GEN_PATCH.min 0, no brook cut,
//  placeDry, the old port rule (the open sea or a navigable river, the League by any lake), PLACE.regrow 3, no pier or brook rule,
//  no softClear, DENSITY's sites by the land at 1, no SITE_GAP, the travellers drawn anywhere, the old dockOf) all nine are as before.
//  Were W1 5ae838ac, W2 2fb848a2, W3 19419885, W4 9996d93d, W5 3d1b7695, W6 8c6b32ad, W7 62657eba, W8 e85c68b0, B2 7aad116d)
// (W5 and W6 measured together 2026-10-23 at the merge of GP's generator and placement with AR's hills, woods and crops; the
//  others are GP's alone)
// (W5 and W6 re-recorded 2026-10-23, on purpose (agent PB): a pond's and an oasis's bank lit with the ground's grain and dappled a
//  pixel at a time (worldart.js pgr, GENART.pgrain), and a pond's ring mottled at its water too (engine/worldnature.js
//  PX.WN_RING.soft): no straight run of one bank colour along a tile's edge. Only the painted world moves; checked: with the old
//  code back both are as before. Were W5 f6daaf45, W6 89ee63a7)
// (W1-W8 and B2 re-recorded 2026-10-23, on purpose, the building redesign's stage 3 (agent S3: lots.js, structures.js, worldart.js):
//  every building a model at the owner's scale, the towns laid out again with them. A village clears 110 tiles of woods (worldplace.js
//  PLACE_CLEAR, was 80) and its kinds and deposits with it (W1, W2); the centres 64 and 128 px, the roads led round them to their
//  gates, the houses 32 px, the estates 32 or 64, laid by the centre's middle, and their tracks (W1, W3, W4); the yards painted into
//  the land, the roads cut round the bigger centres (worldart.js cutThrough, gateLead's corners) (W5); the models drawn (W6); the
//  sites placed round the new lots (ruins kept off roads: sites.js Ruins.clear) and begin's draws with them, so what follows (W7, W8,
//  B2). Checked: with PLACE_CLEAR's village back at 80 and the centres at their old sizes, W2 and the five sums are as before; the
//  rest is the new layout and art throughout. Were W1 92f3e9c6, W2 9d9df44b, W3 d123d890, W4 9c23c683, W5 f6daaf45, W6 89ee63a7,
//  W7 bc579d54, W8 4fa9c9cb, B2 d90ef30c)
// (W5 and W6 measured together 2026-10-23 at the merge of stage 3 (S3: the towns' models and yards) with PB's pond banks)
// (W7 and W8 re-recorded 2026-10-23, on purpose, the owner's road notes (agent RB: world/roadband.js): a road's speed follows the road as
//  drawn (within 10 px of a great road's line, 8 of a track's, blended to the land's over 6 px more; an estate's track 1.15, not 1.3),
//  read by map.js speedAt for every party, caravan, refugee and beast, and a rider on the road's band not on rough ground (world.js
//  roughFor), so what moves in the 600 frames (W8) and the three days and their save (W7) move. The painted world (W5, W6) and the
//  save after begin (B2) hold. Checked: with ROAD_BAND's widths 0 (no band: the tile rule, an estate's track's tile 1.3) all nine are
//  as before. Were W7 7521bda3, W8 32682fb8)
// (W6, W7, W8 and B2 re-recorded 2026-10-23, on purpose, the owner's hideouts deep in the wilds (agent HO: world/sites.js
//  HIDEOUT_PLACE, HIDEOUT_BAND; data/world.js DENSITY.grow wild): 30 hideouts by the wild land (was 61 by the land), 22 tiles or
//  more from every holding and 8 from every road, 20 apart, drawn from the wild land and its clearings, so begin's draws for its
//  sites, and with them the bands and beasts placed after them, move: the third view by day and night (W6: e7c695bb b3a84845 to
//  19091725 ba5f5d14, the first two as before), the 600 frames (W8), the three days and their save (W7) and the save after begin
//  (B2); their bigger chieftains (levels 2-5, were 1-3) move the saves on their own (W7, B2). Checked: with every rule off (the old
//  ground, Site pick, SITE_GAP's hideout {travelers: 16}, DENSITY's hideouts by the land at .8, the den's row as the ruin's) all
//  nine are as before; with only the placement and the count off, W7 and B2 move (05614c15, 144fcc6d: the chieftains) and the
//  rest hold. Were W6 3c66cfdf, W7 3be1d2fa, W8 9323078a, B2 af5eb3da)
// (W5, W6 re-recorded 2026-10-23, on purpose, the owner's play-test (a square of bare sand round a hut by an oasis): the green
//  round an oasis or a pond (engine/worldnature.js PX.WN_RING) now runs on under clear ground, toned, so a holding's yard over it
//  takes its colour; its palms and tufts still keep off. Only the painted world moves; W1-W4, W7, W8 and B2 unchanged. Were W5
//  b11af87c, W6 8157cbb7)
// (W1, W3-W8 and B2 re-recorded 2026-10-23, on purpose, workplaces where they make sense (agent EW: data/economy.js ESTATE_LAND,
//  lots.js landFits and rockYaw, resources.js resOut, data/critters.js PASTURE_HERD; tests/workplaces.js): a mine only at the rock
//  by its land's ore (15 on the classic world, now 6), a quarry at the rock, a lumber camp in real woods, a farm on fertile ground,
//  a mine's and a quarry's back to the rock, so the holdings' estates and lots (W3), the estates' tracks laid on the tiles (W1) and
//  the land reckoned along them (W4), the painted world (W5) and its views (W6, all six parts: aea09d60 323c4da9 4c7d8e02 5a7027b0
//  b0cc9ffe fc5b002c), the workers and the pastures' herds of their land's animals (W8), and the saves (W7, B2) move; W2, the
//  deposits, holds. Checked: with the new rules off (ESTATE_LAND as the old rules: a lumber camp 2 wooded tiles, a mine or quarry 1
//  tile at the rock, no ore near, no fertile ground, no facing; resOut's iron and copper from nothing; the pasture's herd its people's
//  first grazer) all nine are as before. Were W1 47419c85, W3 154e87e1, W4 8e6f8677, W5 9dbdfd42, W6 1c8e6188, W7 83187faa,
//  W8 cb53c8cb, B2 06f1b51d)
// (W7 re-recorded 2026-10-23, on purpose, the owner's tracks (agent TR: world/tracks.js, data/tracks.js TRACKS): every band that
//  moves leaves a trail of points, saved under the world part's new key tracks (after band), so the save once 3 days have passed
//  holds the three days' trails (222,145 chars to 286,137, near the cap of 4,000 points). Sampling draws no Math.random and moves
//  nothing (W8 holds); begin leaves none (B2 holds); none are drawn in W6's views (none walked yet). Checked: with TRACKS.on false all
//  nine are as before. Was W7 343f89d9)
// (W7, W8 re-recorded 2026-10-23, on purpose, the owner's straight ways (agent PS: world/router.js WAY_SMOOTH, waySmooth,
//  wayStraight, wayGo; tests/straightways.js): every walker's way by the router is pulled straight (no staircase from tile middle
//  to tile middle; a road keeper's kept to its road; one pushed off its way finds it again), its legs over the land run on
//  together, a tile made for reached to WAY_SMOOTH.at px (was 3), a last stretch walked straight only when clear of every closed
//  tile, so where the lords, bands, patrols and workers are after the 600 frames (W8) and after three days, with the save then
//  (W7), move. The worlds (W1-W4), the painted world and its views (W5, W6) and the
//  save after begin (B2) hold; the battle suites, aishare and rts -Seed 1,2,44 hold. Checked: with WAY_SMOOTH.on false all nine are
//  as before. Were W7 343f89d9, W8 f10260e8)
// (W7 at the merge of the two above, 2026-10-23: the tracks' trails of the straightened walkers, both together: 5cf2a467 (tracks alone
//  91744a78, the straight ways alone 7d1fc458))
// (W7 re-recorded 2026-10-23, on purpose, the owner's tracks on roads (agent TR2: world/tracks.js trackRoad, trackSpot; data/tracks.js
//  TRACKS.road): the roads and the estates' tracks keep prints now (fainter, shorter-lived), so a trail runs on over a road instead
//  of ending there, and the save's tracks once 3 days have passed move (W7: fewer, longer trails within the same 4,000-point cap).
//  Nothing else reads them: W1-W6, W8 and B2 hold (W6's views draw no prints: none walked yet). The prints drawn from the kept points
//  only (gfx/tracks.js, the turning prints' fix) move no fingerprint. Checked: with TRACKS.road.ground 0 (no prints on roads) all
//  nine are as before. Was W7 5cf2a467)
// (W7, B2 re-recorded 2026-10-23, on purpose, the owner: a new band sets out in high spirits, morale 100 (core/state.js; was 80),
//  then drifts toward its troops' own as before. Only the saves move (P.morale); W1-W6, W8 and the battle suites hold. Were W7
//  4b9a64dd, B2 c1a2ab6a)
// (W7, B2 re-recorded 2026-10-23, on purpose, the owner's chronicle (agent CH: core/save.js, the save piece 'chronicle'): every
//  message is kept and saved with the game, as [day, m, cls, kind, ref], so both saves hold the messages logged so far (W7: the
//  three days', B2: the welcome after begin). Nothing else moves: W1-W6, W8 and the battle suites hold. Checked: with the piece's
//  save off (save:()=>undefined) all nine are as before. Were W7 5f125352, B2 3b5d8035)
// (W7 re-recorded 2026-10-23, on purpose, the owner's world log (agent WL: world/worldlog.js worldEvent): a world event you neither
//  took part in nor saw nor hear of by your realm's rider is news only, so the three days' save holds fewer war lines in the
//  chronicle and more news (war, peace and alliances, new armies, starving garrisons; what you learnt marked heard). Nothing else
//  moves: W1-W6, W8, B2 and the battle suites hold. Checked: with the gateway off (WORLD_LOG.on false) all nine are as before.
//  Was W7 a5c23047)
// (W7, B2 re-recorded 2026-10-23, on purpose, at the world log's merge: the save's rng piece now truly last (core/rng.js order
//  270 to 900, after band, tracks and chronicle: nothing loaded after it can move a restored stream; tests/streams.js wants it
//  last). Only the saves' key order moves. Were W7 ae446562 (the world log's), B2 8b5de408)
// W6 re-recorded 2026-10-23 for the requested brown HUD: the minimap has a gold outer frame and brown inner rim.
// Only those frame pixels move (parts 5bbf9f8b 2eecd9ea eaa57e59 ad7efa58 4403a5ea 8319b986); with the original
// gfx/render.js restored W6 is b5185fc6 again. W1-W5, W7, W8, B2 and every generator sum held.
// (W7 re-recorded 2026-10-24, on purpose, the owner's water (agent WK: world/supply.js, data/places.js CONTAINERS): one water is
//  one person's day of drink (SUPPLY.drink.perDay 1, was a quarter: (people + 1) ÷ 6 an hour), a new hero sets out with 4 full
//  waterskins (was the 2 days' 8 water) and each water drunk leaves an empty waterskin in the bag, so the bag in the three days'
//  save moves. W8 (places only) and B2 (saved before the first frame gives the skins) hold, as do W1-W6 and the generator's sums.
//  Checked: with perDay 4 (the old unit) and the skins off (no empty skins from drinking, filling as before, the start filled to
//  2 days, no recruit's skin) W7 is d2479c86 again. Was W7 d2479c86)
// W7 re-recorded 2026-10-24 for the requested persistent Journal discoveries: the optional known save piece stores
// learned realms, holdings and dated lord reports. Omitting only that piece restores d2479c86 (a temporary fixture,
// 16 checks passed). W1-W6, W8, B2 and every generator sum held; no simulation or art change.
// (W7 measured 2026-10-24 at the full sweep of f689b02: the waterskins (alone 29dbbd3a) and the Journal's known piece (Codex alone
//  9a7c43d8) together, f79b1a9c)
// W7 re-recorded 2026-10-24 for the discovery correction: passive sightings no longer identify unknown lords, so known
// holds fewer lord records. Restoring only the old watch rule restores f79b1a9c (temporary diagnostic: 16 checks passed).
// W1-W6, W8, B2 and every generator sum held; no simulation, rendering or save-schema change.
// W6 re-recorded 2026-10-24 for native-resolution world-map labels (Arial and a dark outline), requested for legibility.
// Was 6b64690d; now ca946ef1 (parts b20337fd 06f656b2 c148aa51 0c40944c 4403a5ea 8319b986). Switching only the
// queue flush back to txt restored the old W6 and all 16 checks. World data, simulation, saves, W1-W5, W7-W8 and B2 held.
// (W1, W3, W4, W5 re-recorded 2026-10-30, on purpose: the woods' glades (worldgen.js GEN_GLADE, stage 9b, after the holdings, roads
// and camps, so none of them moved) open ground in every wood of the world; W2 the same as before)
// (W3, W5-W8 and B2 re-recorded 2026-11-01, on purpose, at the sweep fix after the night of 2026-10-31. The baseline had stood since
//  4dd5c19 for W6-W8 and B2 (7abcc4c re-recorded only W1, W3-W5). Every move since, found commit by commit on the first-parent
//  history (a worktree at each commit, worldprint -Seed 1), each at a deliberate change by its message:
//  696de87 the owner's notes of 2026-10-25 (world speed, stamina): W7 b1a67c01>362675f6, W8 a465c56e>a1706c0a; e429a13 (wages),
//  544a6ad (world projectiles), 00ff53a (travel suspicion), a370b85, 251e298, 7bf495e (the awareness eyes): W6 ca946ef1>37d46e05>
//  4ba9619b>c6e62cc9>b9abfd36>0309b69e>00e43885; 177605b wildlife flee NPCs: W7 >e9ae8f2b, W8 >1e44ed99; aa3ed8d escape fatigue and
//  hunting areas: W6 >73de5eed, W7 >5d14aa18, W8 >638acc9a, B2 8712b6a2>041ef9cb; 67d4a94 free-for-alls: W7 >75359bd7; 3b9fbcb
//  waylay: W7 >953d6057, W8 >53e3067b; 322d202 a codex merge (Start Battle in the tests, sites off roads, companions' parties by your
//  group limit): W6 >5044015b, W7 >2db42af1, W8 >1b463b3e, B2 >7581642d; bebc14a captivity: W7 >8ae9da09, B2 >0a9d85fb; 3b0ff21 the
//  map's stamina badges gone: W6 >4f6f90b0; b0936ed, 7b6d7cb dialogue: W7 >8f2f1ed8>b4cee2d7, B2 >8d855332; 3634e7a prisons: W7
//  >a76f7726, B2 >57f1b515; d3158a5, 03371f2 hosts: W7 >90adcffc>1ef4227c, B2 >06ffd309; 46be83f the Nobody: W7 >0fd83ad6, B2
//  >664a93ef; 577cae4 a hero sprite (W6 >384c2ff4>95bb5a6e), reverted at 762e128 (W6 4f6f90b0 again); 7abcc4c the glades (W3
//  224e40e8>ba811bfe, W5 f284901d>59a8b3fa, recorded there): W6 >4d0788c2, W7 >e630360c, W8 >b9ea3d9d, B2 >22b80ef5; f8c7c00 world
//  battles on in the tests: W6 >4aaf2ce9, W7 >f29bdc5b; 1765c21 marchers apart: W6 >6e7aee49; 454af04, 8ddd843, 72cbebc ranks: W7
//  >46a6a16b>656144af>f0407fe0, B2 >27249675; 367c115 beasts on lords: W7 >0e5cee1e; 275f3d2, b6543dc the smooth march, 62aee5f
//  idle life, 6e66dd7 recruited prisoners: W6 >998cb9c6>1f61299e>c832c8c5>9d0d3a44; 803bd3a whole units: W3 >acc3f66b, W7
//  >ca58c8e8, B2 >0abb1e12. Then the night of 2026-10-31: the building clusters re-laid (engine/build*.js): W5 59a8b3fa>0b1fd5be,
//  and W6's first two spots; the troop tree (data/units.js, races.js, matchups.js, world/holding.js: the kinds, their names and
//  stats, the hires, the mage): W3 acc3f66b>3d4ee001, B2 0abb1e12>ccd4914c, with W7, W8 and W6's first two spots; the map's tiers
//  (WORLD_LOD) and travel 1.6x (WORLD_SCALE.travel): W7 ca58c8e8>ec3fbce8, W8 b9ea3d9d>8a273919; the figures (body and gear),
//  the map banner and the rings on the men's middle: W6 9d0d3a44>2686f07a (all six parts, cd1e7875 7684c955 454f6f5f 647fde13
//  ab701f26 b4d2da5e to f8f4b413 788a4114 a7dc90b5 2394fece 08abb60a 78a4df10). Checked: with engine/build*.js and those four troop
//  files as at 803bd3a, WORLD_LOD.on false and WORLD_SCALE.travel 2, W3, W5, W7, W8 and B2 are 803bd3a's again. W6 then still
//  differs at all six parts, also with world battles off (no marchers drawn: the map's small figures and banners) and with
//  gfx/people.js, sprites.js and weapons.js as at 803bd3a: its last part is the drawing, not proven by a switch (render.js and
//  march.js as at 803bd3a do not load with the rest). W1, W2, W4 and the five sums held)
// (W6 re-recorded 2026-11-01, on purpose, your sight every man's (fog.js Sight; the owner: "the vision and fog of war should be
//  based on all army units not only heroes"): the remembered scene is cut out under each eye by a feathered disk drawn once a
//  radius and stamped (fog.js fogDisk; a gradient drawn afresh for a dozen eyes cost ms a frame), not a gradient drawn at the eye
//  each frame, so its rim's alpha comes from a picture: measured on begin's screen, one pixel's alpha 1/255 apart. All six parts
//  move (f8f4b413 788a4114 a7dc90b5 2394fece 08abb60a 78a4df10 to ed2680a6 85467fe0 ee00bcaa 6cb20dd5 28b24219 205b4506). Checked:
//  with the cut-out drawn as before (a gradient disk at each eye, straight onto the scene) and the new sight whole (your army's
//  middle and every man's eye), W6 is 2686f07a again: begin's spots see as before (you alone, your eye where you stand). W1-W5, W7,
//  W8, B2 and the five sums held: what you learn and the save unchanged. Was W6 2686f07a)
// (W7 re-recorded 2026-11-01, on purpose, a host's column by its rings (world/hosts.js Host#back, Host#places; the owner: "big army,
//  bigger interaction touchpoint", armies never inside one another): a marshal's lords march each its ring behind the one ahead,
//  HOSTS.gap px between the rings, not 22 px apart, so the realms' campaigns move as the days run. Checked: with world/hosts.js as
//  before (march.js's jam rule kept), W7 is ec3fbce8 again; W1-W6, W8, B2 and the five sums held. Was W7 ec3fbce8)
// (W6 and W8 re-recorded 2026-11-01, on purpose, the army is where its men are and its ring the outline of their ground (march.js
//  MARCH_MOVE.menCentre, MARCH_RING; the owner: "why don't you calculate the center based on unit's position", "how about making a
//  ring like freeform based on the area?", meetings measure to the outline). W6: the rings drawn are your men's outline, not
//  circles, and you stand where your men are (the camera with you): all six parts move (ed2680a6 85467fe0 ee00bcaa 6cb20dd5 28b24219
//  205b4506 to 7617572a 1096644e eccb3319 93623e46 cfaf7c14 dcfb8c7f). W8: every army near you put at its men's middle each
//  moment, a little behind where its brain moved it (you at 1430.8,1447.4 for 1430.9,1447.4), so the parties' places after 600
//  frames move. Checked: with MARCH_MOVE.menCentre, MARCH_RING.on and MARCH_RING.meet false, W6 is 4624b5bf and W8 8a273919
//  again; W1-W5, W7, B2 and the five sums held both ways. Was W6 4624b5bf, W8 8a273919)
// (W6, W7 and W8 re-recorded 2026-11-01, on purpose, road travel by column (the owner, 2026-11-01: "when travel by road it will
//  force the marching to columns in order to snap them near the road, this should apply for all armies, otherwise no road bonus";
//  marchstyles.js TRAVEL_STYLES, TravelStyle, MarchColumn; world.js armyGround). Each army marches in its kind's travel style (a
//  column for a caravan, a lord on a long trip, a patrol on its beat) and its ground, so its pace, is its men's, not its point's.
//  W6: the first two spots' views by day and night move (7617572a 1096644e eccb3319 93623e46 to 90b8a0b7 ceb52f86 7ad32b78
//  c4206294), the third spot's two as before. W8: the parties' places after 600 frames (you at 1430.4,1447.2 for 1430.8,1447.4;
//  bands 75 for 74, fights 0 for 2). W7: the three days run so (a save 277499 chars for 261889). Checked: with TRAVEL_STYLES.on false (no columns, the
//  ground at each army's point), W6 is 83e0a0f1, W7 26e752f8 and W8 f3fea1fb again; W1-W5, B2 and the five sums held both ways.
//  Was W6 83e0a0f1, W7 26e752f8, W8 f3fea1fb)
// (W7 and W8 re-recorded 2026-11-01, on purpose: men fill the nearest free place (the owner, 2026-11-01: "when unit groups moving
//  in march formation or battle, just make units try to fill the position instead of fixed to one specific unit"; core/assign.js
//  SLOTFILL, world/march.js MarchArmy refill, battle/formations.js layForm). A group's men on the march take its places by the
//  least walking in all (its rows made again, a column formed or broken, its places turned, now and then on the march), and an
//  army is where its men are (menCentre), so the armies near you stand a little elsewhere: W8 the parties' places after 600 frames
//  (you at 1430.4,1447.2 as before; a save of the same counts), W7 the three days run so (a save 274063 chars for 277499). Checked:
//  with SLOTFILL.on false, W7 is da07007c and W8 235d3b93 again; W1-W6, B2 and the five sums held both ways. Was W7 da07007c,
//  W8 235d3b93)
// (W7 and B2 re-recorded 2026-11-01: unit kits step 2 (the owner, 2026-11-01), the part that moved them RANKS.mastery5: the world
//  part of a save carries its 'kits' piece (core/ranks.js: a save made before the five mastery levels is told apart, its groups'
//  picks read again; nine chars more, 274072 for 274063). Checked: with every part of step 2 off, W7 640de23c and B2 ccd4914c again;
//  W1-W6, W8 and the five sums held. Was W7 640de23c, B2 ccd4914c)
// (re-recorded 2026-11-01, the three women lords' titles (the owner: "change whatever you see fits for now, just make sure it can
// be changed in the future"; data/factions.js LORD_RETITLE: Clanmother Borka, Clanmother Gimra, Warmother Ulgra): their names are in
// the world's state. Proof: LORD_RETITLE {} gives W7 cd936f95 and B2 0dfcc7a7 again. Were W7 cd936f95, B2 0dfcc7a7)
// (re-recorded 2026-11-01, armies see by every man, lords keep to roads (the owner): W7 c86932ec → 5c351a7f, the lords' road keeping
// on long trips (marchstyles.js TRAVEL_STYLES.lordKeep 1.1; the routes' cache keyed by each road cost, router.js, moves nothing here).
// Proof: lordKeep 1 gives c86932ec again. Was W7 c86932ec)
// (re-recorded 2026-11-01, a bug fix: a lord over his unit slots lost the men he trained up (realms.js lordRecruit took the unit
// off, then the add was refused: no slot); now he trains none till he is within them. Proof: the guard taken out gives 5c351a7f
// again. Was W7 5c351a7f. The army's footing (march.js MARCH_MOVE.footing) moves nothing here)
// (re-recorded 2026-11-01, on purpose: no banner floats over an army (the owner: "remove a floating banner, show the banner detail
// only when you inspect them along with the detail window"; render.js drawBanners, ui.js tipFlag): W6, the map's pixels, without
// your banner, your eye and badges over your hero (heroTagAt). Proof: that patch's code taken out gives 738abfed again; W7, W8
// (the world's own) held. Was W6 738abfed)
// (W7 and W8 re-recorded 2026-11-01, on purpose, about face (the owner: a column sent the other way "kind of chaos, it takes several
//  seconds just to turn around"; march.js MARCH_MOVE.about, MarchArmy aboutColumn, reorder; marchstyles.js MarchColumn turn, pass):
//  an army near you sent back the way it came turns where it stands (a column's tail its head, a formation laid as it stood, its
//  guide on at once), its order coming back after a long leg or a halt, so the armies that turn back stand elsewhere. Outriders on
//  the map (march.js marchOutriders) moves nothing here: no army in it has the perk. W6 re-recorded with them, on purpose: the
//  army's flags on its marching men and torches after dark (gfx/marchgear.js; the owner: "20% of unit for each group", torches
//  "every army can use during night time"), drawn in the map's pixels. Checked: with MARCH_MOVE.about.on and MARCH_GEAR.flags and
//  torches false, W6 a1d57a54, W7 94c785ba and W8 71df061a again; the rest held. Were W6 a1d57a54, W7 94c785ba, W8 71df061a)
// (W6 re-recorded 2026-11-01, on purpose, realistic fire (the owner: "can you change a fire effect to be more realistic?";
//  gfx/fire.js): torches, camp and site fires drawn as they burn (PX.fireFlame's frames, by noise of the clock and their ids), the
//  night's lights pulsing unevenly with a pool on the ground and no small flame of their own over the torches'. Only the night's
//  three parts moved (63bf262d b5d6edb6 607ee460 to 56f76e49 1e3b5c68 0d2d6889); the day's held. Proof: FLAMES.on false gives
//  de8bb9db again; W1-W5, W7, W8 and B2 held. Was W6 de8bb9db)
// (W6 re-recorded 2026-11-01, on purpose: another army seen by its nearest man and drawn only where you see it (worldobject.js
//  spotted, march.js marchDraw; the owner: "a huge army roaming around but suddenly disappear even with in just few feet away"):
//  the map's pixels. Checked: SIGHT_EYES.armies false gives 06a05ba5 again; W7, W8 and the rest held. Was W6 06a05ba5)
// (W6 re-recorded 2026-11-01, on purpose, paths round obstacles (the owner: "can you make the pathfinder better for obstacles?
//  right now the units seem to bump into boundaries, houses, etc. which sometimes make them stuck"; and the buildings' footings: "make
//  sure that you also make the buildings actually have hidden wall that cannot be walked by in the map"; battle/route.js PATHS,
//  world/march.js marchFootings): your men at the first spot, by Ashford's centre (whose own foot is as before), keep their bodies'
//  room off its walls, so they stand a little elsewhere. Only the first spot's two views moved (c9c1d9ac 56f76e49 to 63b9fd07
//  19472329); the other four held. W7, W8, B2 and the five sums held. Proof: every PATHS switch off gives 3755c2ed again. Was W6
//  3755c2ed)
// (W6, W7, W8 re-recorded 2026-11-02, on purpose: holdings' walls solid and an army routing as one (the owner: "the holding walls is
//  not correct because the unit can walk through it"; "should the pathfinder calculated as a whole group first then make the unit
//  move together?"; battle/route.js PATHS.holding, PATHS.corridor; world/router.js holdShut), and columns that keep steady (the
//  owner: "if your army cannot form a column it'll keep reorganize and try to form the column", "for player army it should not auto
//  change formation if enemy is near"; world/marchstyles.js TRAVEL_STYLES.steady, yourChoice). W6: your men at the first spot, by
//  Ashford's citadel, now stand off its solid walls (PATHS.holding false gives c12fc40c again). W7, W8: every walker's way round the
//  holdings' walls to their gates, the armies' men by their corridors, the columns' switches held (each of PATHS.holding,
//  PATHS.corridor and steady with yourChoice off still moves both; all of them off, and MARCH_MOVE.formGiveUp, gives 13f8aeb3 and
//  bd7d9103 again; formGiveUp alone moves neither). W1-W5, B2 and the sums held. Were W6 c12fc40c, W7 13f8aeb3, W8 bd7d9103)
// (W7, W8 re-recorded 2026-11-02, on purpose: a marcher in a column keeps pace behind the comrade walking just ahead of him
//  (march.js marchLead, MARCH_MOVE.follow; the owner: "the unit will walk a bit, then stop, then walk again"), and meeting or
//  following another army aims at its edge (marchMeetAt, meetEdge), so the lords' columns and parties stand elsewhere. Checked:
//  MARCH_MOVE.follow null and meetEdge false give W7 3b34118e and W8 9a9b8841 again; the rest held. Were W7 3b34118e, W8 9a9b8841)
// (W6 re-recorded 2026-11-02, on purpose: the horse drawn as a horse (the owner: "can you fix the mounts sprites? i mean the horse
//  legs", "make sure to make it look like horse"; gfx/people.js HORSE_ART): its shape, its legs and its gaits, the mounted men and
//  riders in view at the first two spots. Proof: HORSE_ART.on false gives 6add129d again; W1-W5, W7, W8, B2 and the sums held. Was W6 6add129d)
// (W6 re-recorded 2026-11-03, on purpose: the horse's legs a px longer, its gathered gallop mended, and a horse's neck and one
//  head in every frame (the owner: "a second pass for leggier horses", a little longer only, then "dont you think the head seems
//  weird?", "the head when running is too small", "not too square"; gfx/people.js HORSE_ART.leg 1 and HORSE_ART.sized, the
//  rider sunk a px into the saddle so he sits where he did): the mounted men and horses in view at the first two spots (36e19f5c
//  5eb4083d bb7282c6 de574bd3 to 771304cb 50b850b3 a679b1ed 3a8cf2c7; the third spot's held). Proof: HORSE_ART.tall false gives 5d0472ad again; W1-W5, W7,
//  W8, B2 and the sums held. Was W6 5d0472ad)
// (W8 re-recorded 2026-11-04, on purpose: a slit between two buildings narrower than a man is shut on the march's grid (march.js
//  MarchGround shutSlits, MARCH_MOVE.slit; the owner: "unit seems to stuck if building is built like this", Ashford's guards
//  stuck in the gap by its smithy), so the patrols and lords by a holding walk round it. Proof: MARCH_MOVE.slit 0 gives c8a7a09f
//  again; W1-W5, W7, B2 and the sums held. W6, failing before this (f6ec2a06), moves with it to 3b1b4245 (men drawn where they now
//  stand); not re-recorded here. Was W8 c8a7a09f)
// (all nine re-recorded 2026-11-05, on purpose: the hamlets (doc/WORLD_DESIGN.md §6.3; the owner, "implement the hamlet and small
//  villages", the classic world to have them too): the classic seed's 24 free hamlets and villages, their roads, lots and estates
//  (W1-W3), the land and the world they share (W4-W6), the play on it (W7, W8) and the save (B2); and the lots' rules mended on it
//  (lots.js: every centre and the ground before each gate kept clear, a new world's estate tracks laid once every holding stands,
//  as a load lays them, a holding's lots walked to on foot with no ferry, a hamlet's estates on its own bank, a spur left in a
//  centre's ring opened). Proof for the generator: the sums below. Were W1 21d9cb5a, W2 975f62a1, W3 3d4ee001, W4 2bf73f82,
//  W5 0b1fd5be, W6 08300b7e, W7 b30568ab, W8 d229693c, B2 db4c9cc7)
// (W7 and B2 re-recorded 2026-11-05, on purpose: the humble start (doc/START_AND_GATES_DESIGN.md §1): every save keeps where you
//  began (P.home: your people's capital here, the harness's HUMBLE_START off). Proof: without the field both as before; W1-W6, W8
//  and the sums held. Were W7 6683fb0e, B2 905b24f3)
// (W7 and B2 re-recorded 2026-11-05, on purpose: the gates (doc/START_AND_GATES_DESIGN.md §2): every save keeps the holdings a quest
//  has sealed (the save piece sealed, world/gates.js: none here). Proof: without the piece both as before; the rest held. Were W7
//  f54cb046, B2 33568fdf)
// (W7 and B2 re-recorded 2026-11-05, on purpose: the ways past a gate (doc/START_AND_GATES_DESIGN.md §2.2, G2): every save keeps your
//  passes and the gates that know your face (P.passes, P.gateBan: none here). Proof: without the two fields both as before; the
//  rest held. Were W7 1a98e730, B2 3de81ea5)
// (W7, W8 and B2 re-recorded 2026-11-05, on purpose: the beasts far from the holdings and off their land (the owner: "monsters should
//  spawn far away from holdings. And they tend to avoid holding territories": WORLD_SCALE.spawn.monsterHold 256 px, was 64;
//  monsters.js beastKeepsOut), so the beasts lair and walk elsewhere. Proof: monsterHold 64 and beastKeepsOut off give all three
//  again; the rest held. Were W7 9e363d9f, W8 05f25f36, B2 7bbd9370)
// (W7 and B2 re-recorded 2026-11-06, on purpose: two kinds of hideout (the owner: "bandit hideout using camp sprite and bandit
//  lairs that may look like tunnel or cave"): HIDEOUT_LAIR.share of the hideouts are bandit lairs, by a hash of their tile, named
//  and drawn as one (a cave's mouth or a dug tunnel). Proof: share 0 gives both again; the rest held. Were W7 46f8b18a, B2 254d8a0a)
// (W3, W5, W7, W8 and B2 re-recorded 2026-11-06, on purpose: towns stand open (the owner: only castles, forts and cities walled; one
//  citadel a realm): a town's centre its hall and market (the townhall cluster, was a citadel) and no walls (wall0 0, was 2), so its
//  lots, its picture, its sieges and the save change. Proof: the town's old centre and walls give all five again; the rest held. Were
//  W3 ac2aba75, W5 414df094, W7 e9783bae, W8 065d57eb, B2 e9d35de0)
// (all nine re-recorded 2026-11-06, on purpose: the fort kind (the owner: "only castle, fort, city should have wall", "a new fort
//  kind"): each realm's village nearest a rival's made a small walled fort (worldplace.js placeForts), the classic world's five in its
//  own data (places.js: Coldmarch, Frosthelm, Gullhaven, Thistledown, Dustfang), so the holdings' kinds, lots, walls, garrisons,
//  roads round them and the save change. Proof: no forts (PLACE_FORT per 0, big 999, the five villages again) gives all nine and the
//  five sums again. Were W1 93537e2b, W2 264a7c7f, W3 d7f57400, W4 fbefe32d, W5 077d5587, W6 a8409953, W7 d8c679f9, W8 1d159ce7,
//  B2 394b7a5e)
// (W1, W3-W8 and B2 re-recorded 2026-11-06, on purpose: a holding's streets (the owner: "the buildings actually connected to the
//  road, if there's a lot of space the smaller ones"): its houses drawn to the road, small things a tile each along its streets
//  (nook lots), lanes worn from its doors to the road (lots.js LOT_STREET), so its lots, its picture and the save change; the
//  generator's sums held. Proof: LOT_STREET front 0, no nooks, lane max 0 gives all eight again. Were W1 8dc0ec99, W3 e5fc35f5,
//  W4 7caa9d3b, W5 7606b637, W6 3627d2a4, W7 1db84b36, W8 b3ff4495, B2 8a52874f)
// (W5, W6 re-recorded 2026-11-06, on purpose: a townhouse jettied front and back alike, so the towns' pictures change. Proof: the
//  one-sided jetty gives both again. Were W5 32f76f9f, W6 ec28b2c6)
// (W6 re-recorded 2026-11-06, on purpose: no long line of one colour on the buildings (engine/model.js breakRuns). Proof: RUNS.len
//  999 gives it again. Was W6 6e990bb2)
// (W5, W6 re-recorded 2026-11-06, on purpose: every lot on a yard of the land's worn earth and wider lanes (lots.js LOT_STREET yard,
//  lane), so the towns' pictures change. Proof: yard amt 0 and lane r 3 give both again. Were W5 dd631ed3, W6 de8a1345)
// (W5-W8 and B2 re-recorded 2026-11-06, on purpose: no square on the ground (the owner): the ground kept clear round each lot, gate,
//  camp and lane a rounded patch with a ragged rim (was a square), lanes stepping diagonally, their bends smoothed and wandering
//  a pixel or two, so the woods
//  grow otherwise round the holdings: the pictures, and what reads the woods as painted (the parties' ways, the save). Proof: aecf343,
//  these alone back, gives all five again. Were W5 14ec3130, W6 e7a48c56, W7 5bb3e27d, W8 a63c35d9, B2 58769e81)
// (W5, W6 re-recorded 2026-11-06, on purpose: the roads painted as worn earth (the owner: "straight lines with a transparent middle"):
//  their middle mottled earth, a track's crown grassed only in tufts, ruts in stretches, their edge broken (worldart.js ROADLOOK).
//  Proof: 81bc537, this alone back, gives both again. Were W5 796f4221, W6 5b7a8487)
// (W6 re-recorded 2026-11-06, on purpose: the soldiers and people on foot are paper dolls (engine/doll.js, gfx/dollfigs.js), so
//  the figures in its picture change; the battles' fingerprints held. Proof: eccde03, the figures as they were, gives it again. Was
//  W6 33e6041d)
// (W6 re-recorded 2026-11-06, on purpose: a paper doll's weapons as the owner's reference holds them (weapons.js HOLD_DOLL: a spear
//  across his back, a sword low; a line a pixel wide, unoutlined), the figures in its picture change. Proof: 5dcdc5d gives it again.
//  Was W6 b0f623df)
// (W6 re-recorded 2026-11-06, on purpose: paper dolls painted from a grayscale base (engine/doll.js PX.dollBase, dollPaint), their
//  cloth's mottle seeded by the man (never his side's colours) so every side shares his base: the figures in its picture change.
//  Proof: 259032c gives it again. Was W6 cc1f4852)
// (W6 re-recorded 2026-11-06, on purpose: a paper doll's weapon heads (weapons.js drawBlade thin: a spearhead's socket and leaf, a
//  sword's lit point and pommel), so the figures in its picture change. Proof: 2d27006 gives it again. Was W6 548e8fda)
// (W6 re-recorded 2026-11-06, on purpose: riders paper dolls, mounts with no outline, their edges a shade darker, a doll's
//  spearhead on its shaft's last pixels; the figures in its picture change. Proof: b4d4bf1 gives it again. Was W6 d2dd984e)
// (W6 re-recorded 2026-11-07, on purpose: the owner's sprite notes of the day, the figures in its picture only: pinholes filled
//  (people.js pfillHoles, 4c3b109), the walk's steps (doll.js POSES.walk, 374cc79), the horses' legs fuller (people.js horseLeg,
//  a1a15d2), the marchers' flags with no outline (marchgear.js, 9df57b4); W1-W5, W7 and W8 held at each. Proof: ebb0794 gives it
//  again. Was W6 42e6d237)
// (W6 again 2026-11-07, on purpose: the owner, "recheck any weird distorted pixels": a pinhole's colour the one most of its
//  neighbours share and a figure's loose pieces joined to it (people.js pfillHoles, pjoin; engine/beasts.js fillHoles, joinLoose):
//  the figures in its picture only. Proof: 8aaa2d8 gives it again. Was W6 d2f79352)
// (W5, W6 re-recorded 2026-11-07, on purpose: the owner, "the outline should blend with the sprite, a darker colour or shade of
//  it": every building's, tree's, rock's and mountain's outline a deep shade of what it borders, not navy (engine/pixel.js PX.rim,
//  model.js, worldnature.js): the painted world and its picture. Proof: PX.RIM.on false gives both again. Were W5 2e40b15c, W6
//  be5c3c88)
// (W6 again 2026-11-07, on purpose: round every figure on the map, a marcher, a rider, a beast, an animal, a blended outline, a deep
//  shade of what it borders (people.js prim, DOLL_FIGS.rim; engine/beasts.js PX.BEAST_RIM). Proof: both false give it again. Was
//  W6 d4ecf1f2)
// (W6 again 2026-11-07, on purpose: shields before the off arm with each people's device, each class's helm its own (a crest, horns,
//  a circlet, a wizard's hat, a skull): the figures in its picture. Proof: 0f9504c gives it again. Was W6 385930b9)
// (W6 again 2026-11-07, on purpose: the figures' outline natural, not square: thin lines unringed, the lit side lighter (people.js
//  prim, engine/beasts.js outline). Proof: 5ff3c16 gives it again. Was W6 d9a0271d)
// (W6 again 2026-11-07, on purpose: the owner's audit of the battle and the map's figures: the outline inside each figure, every
//  figure's feet on its row, the map's flags the battle's, weapons held as in battle and never through the ground, kneelers on the
//  ground. Proof: 9243c05 gives it again. Was W6 93f6a84f)
// (W6 again 2026-11-07, on purpose: the owner, "what's this?": a marcher drawn under a screen pixel a sprite pixel (this fixed
//  view's scale) shrunk first, each pixel the opaque one nearest its block's middle, so his spear's shaft and his flag's pole stay
//  whole (render.js mapPic, reduced). Proof: ca6ab67 gives it again. Was W6 24abfcf2)
// (W6 again 2026-11-07, on purpose: the owner's 4: a marcher's fist laid over his weapon's grip (render.js drawGrip): the figures
//  in its picture. Proof: 01eb8c5 gives it again. Was W6 9b70e5df)
// (W6 again 2026-11-07, on purpose: the owner, "the sword looks bending": a thin weapon drawn along the nearest of the slopes a
//  line steps evenly on (weapons.js cleanDeg): the marchers' weapons in its picture. Proof: 6fd183f gives it again. Was W6 8cd3d4d8)
// (W6 again 2026-11-07, on purpose: the owner, "not bending like a soft object": a doll's head and body never moved against each
//  other (no dip, lean or glance), only its limbs, a weapon's angle the same the whole walk (dollfigs.js DOLL_MOVES, doll.js
//  POSES.walk, weapons.js DOLL_DROP): the marchers in its picture. Proof: 55f13f5 gives it again. Was W6 55f6206b)
// (W6 again 2026-11-07, on purpose: the owner, "align flags use in all place. Camps, building": a holding's, a site's and a
//  siege camp's flag the battle's banner on a pole, an army's map banner outlined inside (structures.js flagSprite, sprites.js
//  bannerSprite): the towns' flags in its picture. Proof: 96b6711 gives it again. Was W6 de3dcb10)
// (W6 again 2026-11-07, on purpose: the owner, "make sure mount have more details": a horse's mane, shading and tack, a cloth
//  under every saddle, the stag's rack, the ram's fleece, the wolf's coat (people.js horseDetail, HORSE_TACK; engine/beasts.js
//  MOUNT_ART): the riders in its picture. Proof: 9b6a5bc gives it again. Was W6 313ddf12)
// (W6 again 2026-11-07, on purpose: the owner, "the mount portions still weird, check distort pixel": a horse's body two rows
//  deeper, a caparison to its belly, no reins or blotches (people.js HORSE_ART, horseDetail): the riders in its picture. Proof:
//  f20888e gives it again. Was W6 d82c660f)
// (W6 again 2026-11-07, on purpose: the owner, "add detail like furs, or shading to mounts": every mount's coat shaded down its
//  body, a wolf's and a ram's in fur (people.js mountCoat): the riders in its picture. Proof: 4f6f01f gives it again. Was W6 8e356ba3)
// (W6 again 2026-11-07, on purpose: the owner, "hero sprite looks weird", "too blocky and no need the crown": your hero in what he
//  wears, a jerkin over linen sleeves, his cape behind him only, no crown; an item's colour shaded (people.js lookOf, dollfigs.js
//  dollParts, engine/doll.js cloak): you in its picture. Proof: abf740f gives it again. Was W6 ab47f824)
// (W6 again 2026-11-07, on purpose: the owner, "blue cape is a square": a cape a mantle and a hanging edge, never a block
//  (engine/doll.js cloak): every caped man in its picture. Proof: 80b4972 gives it again. Was W6 d1d8030e)
// (W6 again 2026-11-07, on purpose: the owner, "please remove cape and revise head": your hero without a cape, his hair a crop
//  and an eye on his face (engine/doll.js crop, eye; people.js lookOf): you in its picture. Proof: 0f83689 gives it again. Was W6
//  4a1df363)
// (W6 again 2026-11-07, on purpose: the owner, "make the head look more forward": your hero's head seen from before him, his hair over
//  the top and a sideburn either side, his face its full width and two eyes (engine/doll.js crop, face, eye): you in its picture.
//  Proof: a2c7152 gives it again. Was W6 2c2de2df)
// (W6, W7 and B2 again 2026-11-07, on purpose: the owner, "utilize the portrait generator ... the lords, named heroes, companions
//  ... make hair style match with portraits": your face made as the game starts and kept in the save (its 'faces' key: W7, B2),
//  your figure's hair and beard your face's (W6) (ui/faces.js). Proof: FACES.on false gives all three again. Were W6 1c937eb8,
//  W7 0ad8975e, B2 484f767d)
// (W7 and B2 again 2026-11-07: the portrait engine's own update (c3a2978: soldier presets, armour, race helmets) draws your first
//  face otherwise, kept in the save. Proof: 39065a4, its merge, gives both already. Were W7 c8d71a5e, B2 2bb96756)
// (W6 again 2026-11-07, on purpose: the owner, "make heroes walking animation leg not spread", "why it's bob?", "head too big":
//  a step's legs straight under him, your hero's hair on his scalp, medium and long hair behind his neck (engine/doll.js POSES.walk,
//  crop, cropMid, cropLong, cropBun): the marchers and you in its picture. Proof: 39065a4 gives it again. Was W6 d453ae6d)
// (W7 and B2 again 2026-11-07, on purpose: the owner, "check battle map vs the actual faction sprites align": a realm's armies
//  its own peoples, the Salt League's lords no longer fielding the dwarves of a town it holds (world/realms.js Realm#races): the
//  lords' troops in the save. Proof: bf238d8 gives both again. Were W7 1b77d886, B2 1bfb3eb5)
// (W6 again 2026-11-07, on purpose: the owner, "fix posture" and "what is that brown thing": a bowman's quiver slung close behind his
//  shoulder, its fletching by his head (figures.js QuiverGear; it was a box at his hip), the string drawn to his chin (BOW_PULL): the
//  marching bowmen in its picture. Found commit by commit from f03ff9a: f949f0a moves it, nothing after. Proof: f03ff9a gives it again. Was W6 1242b66b)
// (W6 again 2026-11-07, on purpose: the owner, "make the left legs cross and go back", "make an archers unit sprite less bulky",
//  "the sprite seems like they are floating", "make weapon shift ... instead of changing the angle": the walk's legs scissor
//  (engine/doll.js LEG), a bowman's arms in at his sides (dollfigs.js DOLL_LEAN) and his quiver a pixel thin, a marcher's step by the
//  way he has walked (march.js marcherStep: u.walk / WALK.foot), his weapon moved, not turned (weapons.js WEAPON_SWAY): the map's
//  marchers in its picture. Proof: 097b588 gives d302d69f again. Was W6 d302d69f)
// (W6 again 2026-11-07, on purpose: the owner, "some of the weapon is longer than it has to be if compared with spear, and when walk
//  it touches the ground": a sword, a dagger, a one-handed axe and the great weapons shorter (people.js WPN), a one-handed axe carried
//  head up (weapons.js holdKind: hafted): the map's soldiers in its picture. Proof: c4b5964 gives 850bb5fa again. Was W6 850bb5fa)
// (W6 again 2026-11-07, on purpose: the owner, "make weapon sheathing like pointing downward near the waist; only when non battle":
//  the map's swordsmen with their swords sheathed at the hip, an axeman's axe in his belt (weapons.js SHEATH, sheathSprite). Proof:
//  SHEATH.on false gives 4e1d6cf1 again. Was W6 4e1d6cf1)
// (W6 again 2026-11-07, on purpose: the owner, "sprite looks weird, make weapon sheath sprite over the character": the scabbard two
//  pixels wide over him, lit, hanging down his near thigh from his hip (SHEATH.deg 108, long 0), and your hero's at his hip as he bears
//  your banner (march.js drawMarcherAt). Proof: SHEATH.on false gives 4e1d6cf1 again. Was W6 b132b655)
// (W5 and W6 again 2026-11-07, on purpose: the owner, "worker sprites has their item in the bag but it looks separated from their
//  back", "some world map sprites still has black outer line instead of darker shading colour": a load in against his back (figures.js
//  LOAD_AT), ships, carts and an encounter's horse edged in their own tones (g.edge), PX.outline a shade of what it borders, a dark
//  body's outline a lighter shade of it and no navy (engine/pixel.js PX.RIM.dark), a building's outline shaded from its final body
//  (engine/model.js). Proof: PX.RIM.dark null gives W5 c77905d4 again; c58c542 gives W6 780320e9. Were W5 c77905d4, W6 780320e9)
// (W6 again 2026-11-07, on purpose: the owner chose a sword, a dagger or an axe worn out of sight on the map ("the hero sheathing weapon
//  looks very confusing"; weapons.js SHEATH.show false): the map's swordsmen and your hero with none drawn. Proof: 25aa1fd gives 4e6ff830
//  again. Was W6 4e6ff830)
// (W6 again 2026-11-07, on purpose: the owner, "the hero and unit sprites hand looks longer than legs": a man on foot with his hands
//  at his hips, a row up, and his legs a row longer (engine/doll.js SKEL, RACES); riders as they were (seat). Proof: 3f31cd0 gives
//  28bcc57a again. Was W6 28bcc57a)
// (W6 again 2026-11-07, on purpose: the owner, "no need darker shader if that area is only 1 px": a figure's edge only where it is
//  3 px or more across (people.js prim), so legs, arms and a bow keep their colours. Proof: 8d1c9bf gives 8eca51db again. Was W6
//  8eca51db)
// (W6 again 2026-11-07, on purpose: the owner, "avoid using too many shading ... distinguishable for each body part", "mage should
//  wear robes", "knight sprite": the map's soldiers unmottled, the side's colour on the chest only, legs by the man, robes to the
//  feet, knights in white surcoats (engine/doll.js LOOK, robe skirt; dollfigs.js DOLL_TABARD, DOLL_LEGS). Proof: 8aff7c3 gives
//  3801ecd2 again. Was W6 3801ecd2)
// (W7, W8 and B2 2026-11-07, on purpose: the owner, "goblin enemy should also be added, similar to bandits": goblin camps in the
//  wilds and their warbands in the world and its save (data/goblins.js, world/goblins.js, sites.js GoblinCamp; their own stream, so
//  W1-W6 hold). Proof: GOBLINS.on false gives a9857aab, f6fce34e, 87554a09 again. Were W7 a9857aab, W8 f6fce34e, B2 87554a09)
// (W7 and B2 again 2026-11-07, on purpose: the owner, "add more variations for bandits not to use the soldier knight sprites": the
//  bands' men outlaws of their own kinds in the save (data/outlaws.js; the same rolls, so W8 holds). Proof: OUTLAWS.on false gives
//  fe3e98ed and d9a285d0 again. Were W7 fe3e98ed, B2 d9a285d0)
// (W6 again 2026-11-07, on purpose: the owner, "there should be no eyes and the head should look like others (facing a bit to the
//  left or right not center)": hoods, coifs, long hair and pelts open before the face, an elf's ear behind it (engine/doll.js).
//  Proof: 03bc563 gives ff470268 again. Was W6 ff470268)
// (W6 again 2026-11-08, on purpose: the owner, "recheck whether the body composition still match with the new sprites": the weapon
//  hand back on the hand's inner cell, a cape that keeps to him walking, a whole figure's blow with its arm and the weapon in its fist
//  (engine/doll.js, dollfigs.js, figures.js). Proof: 212b5c7 gives 5479c8e1 again. Was W6 5479c8e1)
// (W6 again 2026-11-08, on purpose: the owner, "for the unit sprites that have cape, make sure it just a small pixel and look like
//  cape": the map's caped men a pixel's cape behind them, fastened at the neck, not a block over the arm (engine/doll.js cloak).
//  Proof: 251bed8 gives 194e29b2 again. Was W6 194e29b2)
// (W6 again 2026-11-08, on purpose: the owner, "the moving icon seems to not smooth attach to the army": your travel badges (cover,
//  pace) and a band's marker put to the screen's own pixel as the figures under them, not whole game px (render.js). Proof:
//  44bccf0 gives 397e9353 again. Was W6 397e9353)
// (W6 again 2026-11-08, on purpose: the owner, "recheck whether all sprites is in the center": an army's label and banner over its
//  men themselves, a middle man's place across and over the topmost near him, not its point at the front of its column (render.js
//  armyHome, ARMY_TAG). Proof: d5c92c1 gives 3ab96f78 again. Was W6 3ab96f78)
// (W6 again 2026-11-08, on purpose: the owner, "check whether the unit and player hero is centered": every figure's picture centred
//  on its body (figures.js FigureRig.frame ax, people.js FIG_AXIS: it stood 2 px aside), so the map's marchers stand on their points.
//  Proof: with the frame's own middle again (ax ignored) it is 4141b1f3. Was W6 4141b1f3)
// (W6 again 2026-11-08, on purpose: the owner, "the outer line should be darker shading not completely black" and the parts inside a
//  building told apart: its buildings' outlines and seams (engine/pixel.js PX.BUILD_RIM, PX.SEAM). Proof: both off give 40af48fd. Was
//  W6 40af48fd)
// (W6 again 2026-11-08, on purpose: the owner, "remove text on holding or places in the world map": no holding's name under it
//  (structures.js holdingLabel). Proof: with holdingLabel as it was (99c96eb's) and everything else as now, it is 262a7159 again (the
//  sites' new looks are not in its view). Was W6 262a7159)
// (W7 and B2 again 2026-11-08, on purpose: the owner, "add goblin warrens near hills": the save holds the sites' names, and a
//  goblin camp's is now in its own word (a warren among hills "X Warren", a camp "X Camp": sites.js GoblinCamp setup). Proof: with
//  the old naming and GOBLINS.warren.on off both are as before (48736e1a, 68b4fcd8). Were W7 48736e1a, B2 68b4fcd8)
// (W6 again 2026-11-08, on purpose: the owner, "make weather effects and fogs soft edge": the fog of war's edge fades over a
//  wider band and frays less (gfx/mist.js MIST.fray .9 -> .55, MIST.ramp). Proof: with MIST's old fray and ramps it is 98a966f4
//  again. Was W6 98a966f4)
// (W7 and B2 again 2026-11-08, on purpose, for Proficiency (doc/PROFICIENCY_DESIGN.md): both hash a save, and your record in it
//  changed: the save is v4, your hero starts at level 0 with a past's free start (P.sk0: a Veteran's One-Handed 20, Leadership 10),
//  proficiency levels are stored ×9.9 and P.xp is the level's progress. The world itself held (W1-W6, W8). Proof: f357e21 gives
//  30a2328c and 3b944b30 again. Were W7 30a2328c, B2 3b944b30)
// (W5 and W6 again 2026-11-08, on purpose: the owner, "improve the building sprites like holding, estate ... using the same concept":
//  the Vale's smithy, barn, granary and warehouse and the generic chapel, windmill and watermill in three looks each (two for a
//  watermill) by their dice (engine/build-vale.js, engine/buildmodels.js); the painted world (W5) and the map's views (W6) show
//  them. Proof: only those two files and tests/buildmodels.js changed, and f69ca44 (the commit before) gives 3d518113 and deb9755d. Were
//  W5 3d518113, W6 deb9755d)
// (W5 again 2026-11-08, on purpose, the same ask: the League's townhouse (f19b718, engine/build-vale.js) and the Court's elf hall,
//  treehouse and lumber shed, the Horde's yurt, hide hall and barn and the Clans' townhouse and stone hall (engine/build-sylvan.js,
//  build-ashgor.js, build-karn.js) in three looks each; the painted world shows them, the map's three views (W6) none of them.
//  Proof: 889971b gives 12d89c90, f19b718 b95a03b2, and with the three culture files as at f19b718 it is b95a03b2 again. Was W5
//  12d89c90)
// (W6 again 2026-11-08, on purpose: the owner, "shield should come a bit closer": a shield on the arm a pixel in, against it
//  (gfx/dollfigs.js DOLL_FIGS.off [1,8] -> [2,8]); the map's men carry theirs. Proof: with off [1,8] it is 00eb5ca7 again. Was W6
//  00eb5ca7)
// (W7 again 2026-11-08, on purpose: the owner, "bandits or goblins, looters should rob caravans": a band rides down a caravan in
//  sight it can take (world/brains.js BandBrain hunt, data/outlaws.js BAND_HUNT), so the world the save holds after its days moves.
//  B2 holds. Proof: with BAND_HUNT.on false it is e3e03768 again. Was W7 e3e03768)
// (W6 again 2026-11-08, on purpose: the owner, "what is a weird beige spot on the shield?": a shield's device in its field's own
//  lightest (or deepest) shade, not cream (gfx/figures.js ShieldGear); the map's men carry theirs. Proof: only figures.js changed,
//  and 06ed59d gives 2106977a. Was W6 2106977a)
// (W7, W8 again 2026-11-08, on purpose: the owner, "make sure that bandits and goblins are hostile to each other": a goblin
//  warband and a bandit band ride each other down and fight on the map (world/brains.js BandBrain feud, data/goblins.js BAND_FEUD),
//  so after 600 frames 91 bands are left, not 96, and the save after its days moves. B2 holds. Proof: with BAND_FEUD.on false they
//  are 6c9e9789 and 51660bc5 again. Was W7 6c9e9789, W8 51660bc5)
// (W7 again 2026-11-08, on purpose: the owner, "proficiency increase too fast": a proficiency's level takes 2.5 times the practice
//  (data/progression.js PROF xp0 10, xpUp .3625), and the save after its days holds your proficiencies. Proof: with xp0 4, xpUp .145
//  it is 37b3d70f again. Was W7 37b3d70f)
// (W7 and B2 again 2026-11-08, on purpose: the owner, "make each skill tree separated by proficiency", and a level's choice of health,
//  stamina or mana: the save holds your record (tp gone, lvUp and lvPick), the lords' and chieftains' trees (opened by their
//  proficiencies now) and their numbers. Proof: with the others choosing no node, the old tp, the level's old numbers and its line,
//  the old code and the new give the same W7 (4168edf3) and B2 (a9339a6a). Was W7 dd0ee495, B2 a9339a6a)
// (W7 again 2026-11-08, on purpose: the owner, "player can freely spend based on their preferences": a tree's points (one each 15
//  levels of its proficiency) spent freely, so the lords and chieftains spend theirs as they like (characters.js autoTree) and the save
//  after its days holds their trees. Proof: with autoTree off, abaceed and this give the same W7 (2fea3867). Was W7 bbaa5061)
// (W7 again 2026-11-08, on purpose: the owner, "remove the log when you travel cross to the region or territory": no line in the log
//  crossing a border (world/territory.js landWatch), and the save holds the log. Proof: only landWatch changed; 22ef21a gives 541432df.
//  Was W7 541432df)
// (W6 again 2026-11-08, on purpose: the owner, "the map show on the worldmap should be a zoomed in version of new map": the minimap
//  a piece of the full map's parchment round the screen's middle, its holdings and places as sprites (gfx/render.js MINIMAP,
//  drawMiniMap). Proof: with MINIMAP.on false every hash (W1-W8, B2) is as before. Was W6 b1ff7a76)
// (W7 and B2 again 2026-11-08, on purpose: the owner, Skyrim's loop (doc/PROFICIENCY_DESIGN.md §11): your level from experience, a skill
//  point a level on any tree, no milestone; a node's strength by its proficiency; proficiencies' power smaller and no top; attributes gone
//  into their bonuses; pasts at 15 at most; lords and chieftains a point a level, spent on their strongest proficiency's tree. The save
//  holds your record (attr, lvUp, lvPick gone) and everyone's trees and numbers. W1-W6 and W8 hold. No one switch puts the old rules
//  back. Were W7 1c0d683b, B2 72712154)
// (W7 again 2026-11-08, on purpose: the owner, "one big circle node tree spans across each proficiency" (the round tree: a bonus
//  node between each two tiers, a node opened by one linked to it; lords and chieftains walk the paths to their class's nodes, an
//  active skill first): the save holds their trees. Was W7 e8ae4ea7)
// (W7 again 2026-11-09, on purpose: the owner, "add more attribute nodes to each proficiency" (two bonus nodes between each two
//  tiers, two past the last; riders aim at Blade Dash first): the save holds the lords' trees. Was W7 455f569f)
// (W7 and W8 again 2026-11-10, on purpose: the owner, "please fix pathfinder and the guide path to use a walkable path otherwise my
//  character would walk into obstacle and sometime stuck": your band's way kept to the router's route once it has one, round the
//  buildings of a holding (router.js WAY_FOOT, footMask), a click on what you cannot stand on the nearest open spot (Router.open), so
//  the hero walks another way in the 600 frames (W8) and the three days' save holds where he stands (W7). Proof: a7c2f8d (the commit
//  before 0cab5a5) gives W7 and W8 as before. Were W7 2e2d16ff, W8 1d99079f)
// (W5 and W6 again 2026-11-10, on purpose: the owner, "the castle building looks a bit odd for the balcony vs tower roof": a keep
//  whose towers wear cones roofs its donjon too (engine/buildmodels.js; tests/buildmodels.js keep) in the painted world (W5) and the
//  view (W6); and W6 also for "a panel bar above holding to show name (once discovered), lord crown visit icon and lock icon in one
//  place" and "can you make a bar more interesting?": the holding's bar of wood, trim, ribbon, shield, padlock and crowns drawn over
//  it (gfx/structures.js drawPlaques). W6 was b6e74327 already at a7c2f8d, before this batch (moved earlier, not by it); 6e16d3b gives
//  W5 as before. Were W5 f64851c8, W6 fa66e427)
// (W6 again 2026-11-10, on purpose: the owner, "do this kind of flag for a faction flag on units as well only for a large one. But
//  the pole should still at left side": a realm's banner at a flag man's back hung from a crossbar out from its pole, taller than
//  wide, gold-trimmed and fringed (gfx/marchgear.js hangBackFlag), on the marchers in the view. Proof: BATTLE_BANNER.hang.on false
//  gives W6 as before. Was W6 8a493d1b)
// (W7 and B2 again 2026-11-10, on purpose: the owner, "leather or harness can be wore by everyone": the approved orc study's eight
//  leather and harness kits open to every people (engine/face arts/grayscale/portrait-engine.js, its race limits), so the faces the
//  world makes for its people (in the save after begin and after three days) may wear them. Proof: those kits limited to orcs again
//  give W7 and B2 as before. Were W7 944093c1, B2 f37cd778)
// (W6 again 2026-11-10, on purpose: the owner, "It's too bland, can you make it like more ribbon and more detail?": the holding's
//  bar a ribbon behind its plank, gold-edged and stitched, drooping to a fold and a swallow-tailed tail each side, the plank framed
//  in gold with four rivets and a crest (gfx/structures.js drawPlaqueRibbon). Only that file changed; 51cf84d gives W6 as before.
//  Was W6 4e0e6b92)
// (W6 again 2026-11-10, on purpose: the owner, "Can you make a faction flag not cut the emblem off?": a battle banner 11 x 9, its
//  wave and swallow tail past its device, the back banner 9 x 11 with a margin round its device (gfx/marchgear.js BATTLE_BANNER), on the
//  holdings and the marchers in the view. Only that table changed; a9a40b1 gives W6 as before. Was W6 da35c7a1)
// (W6 again 2026-11-10, on purpose: the owner, "May need a bit more area at the end?": the banners 13 long, their device two
//  columns from the pole and plain cloth after it before a deeper swallow tail (gfx/sprites.js BANNER, gfx/marchgear.js
//  BATTLE_BANNER: dev, notch 3), on the holdings and the marchers in the view. 81e88a7 gives W6 as before. Was W6 8904cbc4)
// (W7 and B2 again 2026-11-10, on purpose: the owner, "every factions will also have a static flag in their territory": the
//  realms' standards (world/outposts.js, doc/OUTPOSTS_DESIGN.md phase 1), placed when a game begins by a pure reckoning of the
//  map (no random draw, so every site, band, beast and herd stands where it did), among the sites in the save after begin and
//  after three days. W1-W6 and W8 hold. Proof: OUTPOST.on false gives W7 and B2 as before. Were W7 fa8834d8, B2 90225f8a)
// (W5 and W6 again 2026-11-10, on purpose: a standard's tiles kept from every holding's building (world/outposts.js
//  Outposts.reserve, lots.js occReserve: the owner's "check edge cases"), so the life on the ground (gfx/ambient.js ambLot) leaves
//  them bare as it does a camp's ground, in the painted world (W5) and the view (W6). Proof: Outposts.reserve doing nothing gives
//  W5 and W6 as before. Were W5 eed44484, W6 1c401aea)
// (W7 again 2026-11-10, on purpose: standards phase 2 (doc/OUTPOSTS_DESIGN.md): each standard's works a day (world/outposts.js
//  Outpost#work: growth paid in timber and stone, a broken tower mended), what it waits on kept with it in the save after three
//  days. W1-W6, W8 and B2 hold. Proof: its day without work() gives W7 as before. Was W7 65bc6abf)
// (W7, W8 and B2 again 2026-11-10, on purpose. W7: the owner's 216886a (six shared full helmets and military preferences: the
//  world's faces in the save) gives W7 bc80b8b9 (checked at that commit); then standards phase 3 (doc/OUTPOSTS_DESIGN.md): no
//  band is raised within OUTPOST.safe tiles of a held standard (world.js spawnBandit), so the first bands stand elsewhere: the
//  save after begin (B2), the 600 frames (W8) and the three days (W7). Proof: OUTPOST.safe 0 gives W8 and B2 as before and W7
//  bc80b8b9. Were W7 2ad6afe1, W8 c6df5ce6, B2 cdc4c20b)
// (W7 and B2 again 2026-11-10, on purpose: standards phase 4 (doc/OUTPOSTS_DESIGN.md), outposts to the player (the owner: "can
//  we rename it to something more straightforward?"): each one's name ends in "outpost" and keeps the realm it began with (home0,
//  for a quest to retake it), both in the save, after begin (B2) and after three days (W7). W1-W6 and W8 hold. Proof: its name
//  without "outpost" and no home0 give W7 and B2 as before. Were W7 4385273b, B2 80f263f5)
// (W4, W6, W7, W8 and B2 again 2026-11-10, on purpose: outposts claim the land round them (doc/OUTPOSTS_DESIGN.md §4; the owner's
//  answer: "Yes" to land, sight, safety and renown): each held one's tiles its realm's nearest holding's (world/territory.js
//  landCompute, Outposts.claims), so the land (W4: 176 more tiles claimed), its borders and tint drawn (W6), and what stands on
//  whose land after begin and through the days (B2, W8, W7: where bands are raised, whose land a party crosses). W1-W3 and W5 hold.
//  Proof: no claims (Outposts.claims none) gives every one as before. Were W4 55a05137, W6 08c052b5, W7 6e5fbaa2, W8 c7207a9e,
//  B2 f41e4976)
// (B2 again 2026-11-10, on purpose: a game's first faces from the world's seed alone (core/rng.js Rng.worldOf, ui/faces.js
//  Faces.start), as a fresh page made them; they were made before the game's number was drawn, from the last game's, so a second
//  begin's faces were not a fresh page's (worldsave). B2 is that second begin: its faces' seed in the save. W1-W8 hold. Proof:
//  Rng.seedOf back in Faces.start gives B2 as before. Was B2 93e3e0b7)
// (W6 again 2026-11-11, on purpose: the approved campaign HUD places its desktop minimap inside the bottom console
//  instead of the top-right corner. worldMiniRect shares the DOM slot with drawing and hit testing; campaignhud checks
//  that alignment. W1-W5, W7-W8, B2 and all generator sums hold. Was W6 8d7629ca.)
// (W6 again 2026-11-11, on purpose: the shared HUD removes the desktop map's padded wood surround and aligns its
//  rim with the other console panels. The live map rectangle follows that tighter layout; W1-W5 hold in the targeted
//  world/view check. The full worldprint suite exceeded this runner's 600s timeout. Was W6 92f27da3.)
// (W6 again 2026-11-12, on purpose: the owner moved the desktop minimap from the bottom console back to the
//  upper-right, with zoom controls on its frame. drawWorld uses the framed slot's shared draw/hit rectangle.
//  Targeted W1-W6 measurement: W1-W5 hold; W6 a1a8a0c9 replaces 821e075c. No simulation or generation changes.)
// (W6 again 2026-11-12, on purpose: the owner temporarily removed the banners above holdings. HOLD_PLAQUE.on
//  is false, so the view omits their name/ribbon/lock/crown plaques. W1-W5 hold; W6 6d45a75b replaces a1a8a0c9.)
// (W6 again 2026-11-11, on purpose: the owner, "the holding or castles name ribbon seems a bit off and not like ui": a holding's bar a
//  plate of the HUD's own (a dark face in a thin gold frame, a diamond at each end, its name in the titles' face), on the screen's
//  pixels at one size whatever the zoom, its cloth ribbon and plank gone (gfx/structures.js drawPlaques, drawPlaquePlate), on the
//  holding in the view. Proof: 3bafce3, the bar as it was, gives 8d7629ca; with DISCOVER.r back at 6 (lowered to 4 in the same batch)
//  W6 is d9d0c82c still, so the distance moves nothing. Was 8d7629ca)
// (W7 re-recorded 2026-11-11, on purpose: a besieged holding works a quarter of its land and estates, and its gate is barred to
//  caravans (world/economy.js SIEGE_SHUT; a review of the rules: "then the garrison starves" never came, its farms fed it): a siege laid
//  in the three days moves the save. Was 900f09fc; checked: with SIEGE_SHUT.on false it is 900f09fc again, and W1-W6, W8 and B2 hold either way)
// (W7, W8 and B2 re-recorded 2026-11-12, on purpose: the owner, "add more monster variations": a lair may be one of its kind's breeds
//  by the ground it lies on (data/monsters.js MONSTER_BREEDS), and slimes, trolls, griffins and wyrms may now lair on their breeds'
//  ground too. B2: the lairs made at the start are other kinds in other places, the breeds saved with them; W7: those lairs and their
//  stronger fighters three days on; W8: the beasts and those they meet stand elsewhere after 600 frames. Was W7 8804095d, W8 850e9451,
//  B2 4df790ec; checked: with MONSTER_BREEDS.on false they are those again, and W1-W6 hold either way)
// Merge 2026-11-12: keep the requested hidden holding banners and HUD map geometry (W6), alongside the remote
// monster-breed and siege/save baselines (W7, W8, B2). Targeted combined world/view checks verify W1-W6.
// (W6 re-recorded 2026-11-12, on purpose: the owner, "make territory boundaries not look squared": the land's borders lines through its
//  tiles' edges' middles, cut at 45° where a tile stands out at a corner, the tint cut the same (world/territory.js LandArt,
//  data/world.js LAND_SMOOTH); the three spots show borders. Was d9d0c82c; checked: with LAND_SMOOTH.on false it is d9d0c82c again,
//  and W1-W5, W7, W8 and B2 hold either way)
// (W6 again after merging the two, 2026-11-12: the hidden banners and HUD geometry, and the smooth borders, both on the three spots.
//  Measured here: origin/codex alone (1dfa38a) gives 81e7015b, not its 6d45a75b (recorded on another machine?); merged with
//  LAND_SMOOTH.on false it is 81e7015b too, so the borders are all this side adds; on, d598257f)
// (W5, 2026-11-12: a pond's ring in the frost no longer a meadow's green (the owner: "why green in snow when neighbor tiles is also
//  snow"; engine/worldnature.js PX.WN_RING.frost): the 19 spring ponds there painted as trodden snow, their water iced. Was c817e41c;
//  checked: with the engine's change taken out it is c817e41c again, and W1-W4, W6-W8 and B2 hold either way)
// (W3, W5-W8 and B2 re-recorded 2026-11-13, on purpose: the owner, "make the area bigger" (a pasture's): its pen 4, 6, 8 tiles a level,
//  was 2, 3, 4 (world/estates.js PLOTS_AT), grown to 8 once its holding's tracks are laid (world/lots.js pensGrow, PLOTS_GROW), so the
//  buildings and tracks lie as they did (W1, W2, W4 hold). W3 the pens' tiles on the lots, W5 and W6 more fenced ground in the spots,
//  W7 and W8 more of each herd grazing in them, B2 the grown tiles in the save. Was W3 7fd84ad4, W5 e41cdb7c, W6 d598257f, W7
//  311da16e, W8 c590650a, B2 ba5f45e6; checked: with PLOTS_GROW.pasture 4 and PLOTS_AT.pasture lv+1 (the camel, the pens' ground and
//  the code that grows them kept) they are those again, all 16 holding)
// (W7, W8 and B2 re-recorded 2026-11-13, on purpose: the owner, "Griffin or rare monster should be spawn in far away": a rare beast
//  (a troll, a griffin, a wyrm: weight WORLD_SCALE.spawn.rare or less) lairs rareK (2) times as far from the holdings and from you,
//  a mythic one away from the holdings too (world/monsters.js spawnMonster, spawnMythic), so the beasts on the map stand elsewhere
//  (the land, holdings and herds hold: W1-W6). Was W7 c9c49005, W8 83997cd6, B2 83d3c7bb)
// (W7 and B2 re-recorded 2026-11-13, on purpose: the owner, "starting hero power seems too strong", "reduce stats or attributes
//  bonus", "make skill harder to unlock": your hero's numbers lower (data/progression.js HERO_BASE, LEVEL.dmg, a past's bonus), the
//  origins halved, a node 60% at its proficiency's 100 (TREE_SCALE.most), nodes cost by kind and open at a proficiency's level
//  (data/tree.js TREE_COST, TREE_GATE): the lords' trees and numbers, and yours in the save. Checked: with those put back (the new
//  tiers kept) all 16 hold. Was W7 4e3e79b8, B2 2578c11d)
// (W7 and W8 re-recorded 2026-11-14, on purpose: the owner, "lord army still moving back and forth or keep changing the formation
//  between column and normal marching formation": a lord keeps his column till his goal is nearer than band × long and an enemy's
//  land band × near, and holds a switch hold s of the world's time even far from you (world/marchstyles.js TravelStyle far,
//  enemyLand, steady); a place in a host's column moves back smoothly behind one lagging (world/hosts.js places). The lords' columns
//  take the roads' pace for other stretches, so where they stand moves. Checked: with those two files as they were (the bands' and
//  the watch's changes kept) all 16 hold. Was W7 0f3b0aa9, W8 da69073e)
// (W6 re-recorded 2026-11-14, on purpose: the owner, "make building transparent only player unit sprites when traveling", "make sure
//  the transparent building, tree looks obvious": what covers your men fades to WDEPTH.fade 0.5 (was 0.3) and their hidden part shows
//  as a ghost; a building no longer fades over another's (gfx/depth.js). The spots' figures drawn so. Checked: with depth.js as it
//  was (the new boats, fish and gates kept) all 16 hold. Was 7ddeb99d)
// (W6, W7, W8 and B2 re-recorded 2026-11-14, on purpose: the camps where people live (doc/ENCAMPMENTS_DESIGN.md, the owner: "make a
//  camp or location like actual places", "at least one for each and scale based on the world"): ten kinds, each as many as the land
//  gives (26 on this seed, were 21 travellers' camps), each on its kind's ground with its people (world/encampments.js). Placed from
//  the start stream (core/session.js startDraws), they move every draw after them: the hideouts, ruins and shrines, the herds, the
//  bands and the beasts stand elsewhere, so the spots draw other things (W6), the save holds other sites and a world 3 days on
//  (W7), the parties move elsewhere (W8), and begin twice draws so (B2). Checked: with the old travellers' placement put back over
//  everything else of this change (their class, DENSITY's 21 by the road, SITE_GAP 30) all nine hold. Was W6 9899ee85, W7
//  5d33eddc, W8 63276c56, B2 d81ddd1f; W1-W5 unchanged)
// (all nine re-recorded 2026-11-14, on purpose: the owner, “make sure that holdings are not too close to each other (spread out
//  more) and camps are not too close to the holding. Caves, monster lair should be more far away as well”: the holdings about 1.3
//  times as far apart (worldplace.js PLACE_GAP; a hamlet's margin 6, was 3), so every world's holdings, roads and land differ (W1-W5),
//  and the sites further out (data/world.js SITE_AWAY: a camp where people live 14 tiles from every holding, refugees 10, a cave 20,
//  were all 6; sites.js HIDEOUT_PLACE a hideout 18 from a hamlet, was 12; a monster's lair 352 px from one, monsterHold, was 256),
//  so the spots, the save, the parties and begin twice differ (W6-W8, B2). Checked: with those numbers put back all nine and the five
//  sums hold. Were W1 98411198, W2 8e3ee885, W3 781cbbb1, W4 50f147c1, W5 12a104e8, W6 6a9152f3, W7 114de65b, W8 de15fa32, B2 3db1d068)
// (W7 and B2 re-recorded 2026-11-14, on purpose: the owner, “make sure the standard term is the outpost”: an outpost's site type
//  in the save 'outpost' (data/outposts.js OUTPOST_TYPE, was 'standard'), so the save's words change; the world and its outposts
//  as before. Checked: with OUTPOST_TYPE 'standard' both are as recorded above. Were W7 7bc521e3, B2 2c5e4c3d)
// (W4-W8 and B2 re-recorded 2026-11-14, on purpose: the owner's rule, nothing built on a road: an outpost stands where none of the
//  tiles its picture covers at its biggest is a road (world/outposts.js onRoad, data/outposts.js OUTPOST_PLACE.foot; only its flag's
//  tile was looked at), so some stand elsewhere and two crossroads find no room (19 on seed 1, were 21): their land, the map's
//  picture, the save and the parties' ways differ. Checked: with foot [0,0,0,0] (its flag's tile alone) all six are as before.
//  Were W4 9bb821e8, W5 e1408b54, W6 99c0f3f4, W7 8d39cdc0, W8 8d52d85b, B2 447d8fea)
// (W5, W6 re-recorded 2026-11-14, on purpose: the owner, “enhance the bridge to get more detail”: every bridge painted in detail
//  (gfx/worldart.js BRIDGE_ART: a wooden one's planks, nails, rails on posts, piles and shade on the water; a stone one's setts,
//  coping, piers with foam, arches), so the painted world and its picture change. Proof: BRIDGE_ART.on false gives both again (all
//  16 hold). Were W5 d9c9b503, W6 3686da11)
// (W6 re-recorded 2026-11-14, on purpose: the owner, “remove the numbers above the group, make it available for dev mode only”: the
//  count over an army's, a herd's or a caravan's banner and the tally over a fight drawn only in dev mode (ui/ui.js PREFS.dev, off),
//  so the spots' pictures lose them. Proof: dev mode on by default gives it again. Was W6 18ff93ef)
// (W7 and B2 re-recorded 2026-11-14, on purpose, for another's change: c6dc154 "Repair portrait creator combinations and full-jaw hood
//  fitting" (engine/face arts/painted: which parts go together), so the faces the world draws for its people, kept in the save,
//  differ (W7), and begin twice with them (B2). Proof: its parent, 229fb68, gives both again (all 16 hold). Were W7 66401fd1, B2
//  f55d6365)
// (W5 re-recorded 2026-11-14, on purpose: a fix, no seam at a chunk's border. A chunk's ground was painted on the chunk only, its
//  apron (PX.WN_APRON px round it) left black; a range's foot blends with the ground under it and its rim takes the rock beside it,
//  so a rim pixel on a chunk's first column came out darker than the one window paints it (61 pixels, worldchunks' seam checks).
//  Now the ground covers the apron (gfx/worldart.js paintSteps) and the chunks stitched are the one window's picture. Proof: with
//  the old code, W5 hashed from the map painted as one window (no chunks) is 38e3c118. W6 and the rest held. Was W5 7acf9f33)
// (W5 re-recorded 2026-11-14, on purpose: a fix, a frost pond's ice plates on water only. Its ring reached a lake's tile, whose
//  curved shore counted as wet by the tile, so 29 pixels of ice lay on the shore (worldnature's water check). Now ice goes only on
//  the water as drawn (engine/worldnature.js, the rings). Proof: the old line gives 38e3c118 again. Was W5 38e3c118)
// (W7, W8 re-recorded 2026-11-14, on purpose: the owner, "reduce world moving speed for all": campaign travel 1.28 times the
//  base, was 1.6 (data/world.js WORLD_SCALE.travel), so every party covers less ground in the 600 frames (W8) and the three days
//  (W7). Proof: travel 1.6 gives both again (W1-W6, B2 held). Were W7 0cc26fac, W8 b871b922)
// (W1, W3, W4, W5, W6, W7, W8, B2 re-recorded 2026-11-15, on purpose: two fixes of the owner's, "There's case where the city not build a bridge
//  which is weird because it has a road connected to the edge" and "The farm tile or pasture tile should not overlap with water or
//  invalid tile". Once every road is laid, a ford with a road joined to the holdings at both its ends and an end within 8 tiles of a
//  town, city, castle or fort is built a bridge (worldplace.js PLACE.fordTown, placeTownBridges: its tiles road, not ford; 5 of
//  seed 1's 38 fords; the roads as they were), so the tiles (W1) and all placed after them move; and a field keeps a tile of land
//  from any water, ford or brook (lots.js FIELD_SHORE, fieldShore: no field tile of seed 1 by water now). W2 held. Proof:
//  PLACE.fordTown 0 and FIELD_SHORE 0 give every value again. Were W1 a5992687, W3 841fec64, W4 74e5a11d, W5 6fa8216f, W6 b43ed88c, W7 7492cbf5, W8 1ffe8f1a, B2 c315aa9a)
// (W5, W6 re-recorded 2026-11-15, on purpose: the owner, "what is that wooden with the line things, can we improve the visuals?
//  Give it more detail": every ferry painted in detail (gfx/worldart.js FERRY_ART, ferryArt: planked landings on beams and piles,
//  a tie post at each, the rope sagging between them with its shadow, a log raft with battens, a rail, its block on the rope and a
//  crate or a barrel), so the painted world and its picture change. Proof: FERRY_ART.on false gives both again (all 16 hold). Were
//  W5 039fbe31, W6 55f04aa1)
// (all nine re-recorded 2026-11-17, on purpose, three steps measured apart: (1) the lab's generator in the game (6bceba2 "World
//  generation from height" through a250c0a "New generator": land, height, rivers, climates from one height field) moved the world
//  itself: before this round's work (40efd91^) and on its last commit before the bay (a08040e) W1 71cb3034, W2 4d6b8d38, W3 7888b7c2,
//  W4 251c8b71, B2 da83ff96 alike. (2) This round's map work moved what is drawn and kept over it: W5 473ccdc1 to 4da5d171 and W6
//  e98dd0d0 to e6127b5d (rocky cave ground, crops at the fine px, camps' tents and fires spaced, prints shaped as feet), W7 4a1b6e1a to
//  2accd6df (the sites' warm-up flags no longer saved: SITE_WARM), W8 b4b6b059 to 866a0ccb (marchers beside a map fight at their own
//  pace: marchPace). (3) The Classic world's land hints back (c630feb: worldgen.js genLandHints, the League's bay, the ports' inlets,
//  Willowmere's isle; the fens' hint r 26) moved all nine to these. The fixes since (folk.js fieldStep, worldways.js bridgeOver) move
//  none: measured the same before and after them. Were W1 fcc9be4a, W2 6ba3aa7f, W3 0ba097f2, W4 85a7d384, W5 2ca5f850, W6 b590379c,
//  W7 a0041dfb, W8 4d549b20, B2 c916eeb1)
// (all nine re-recorded 2026-11-17 again, on purpose, the owner's "Go ahead", two steps measured apart: (1) the Classic world's
//  northern and Karn peaks and its great river past Stonebridge back (7570e2c: worldgen.js genElevHints, genValleyHint,
//  genValleyCut; Karn's hint r 14) gave W1 2fc54212, W2 5d0e0087, W3 e7fea2d6, W4 5b745ba8, W5 3c41e30e, W6 7b3e5bf6, W7 deacd6c3,
//  W8 129faf85, B2 173ecde0 alone; (2) the outposts off every lot and climbable on each side (3993b56: outposts.js built, climbable,
//  OUTPOST_PLACE.body), goblin camps seeking hillsides (3993b56: GOBLINS.warren.share) and the outposts held before the sites are
//  drawn (4651eae: Outposts.hold) move what stands on the land: W4 (the outposts' claims) and W5-W8, B2; W1-W3 hold. Were W1
//  00614f13, W2 c353914d, W3 08463f33, W4 d2fafb20, W5 2245c050, W6 cde2ee8f, W7 76d16ba7, W8 ef39e9b9, B2 5ede72a2)
// (W5, W6 re-recorded 2026-11-17 again, on purpose, the owner's map requests since: crops each its own plants in rows by the season
//  and a date palm whole (worldart.js FARM, engine/worldnature.js PX.worldCropFine), no grass on fields, the flat props baked into
//  the chunks' fine pictures (worldterrain.js p.bake) move the painted world (W5); and with them, in the view, the grass bent by every
//  foot and drawn over a man's feet (grassFeet, grassOver), nothing drawn on land never seen and nothing moving out of your sight
//  (fog.js VIEW_SEEN), the remembered scene cut at game px, pixel for pixel as before (fogMem) (W6). W1-W4, W7, W8, B2 and the sums
//  hold. Were W5 c8fd11f3, W6 3939e37e)
// (W5, W6 re-recorded 2026-11-18, on purpose, the owner's "Small water have a square shape around it", "The walkable path on river is
//  not realistic": a pool's or lake's tiles slope down to the water with no flat square floor (worldterrain.js, WORLD_TERRAIN.shore.basin),
//  the river's colour blended by its climates' shares, the ford a gravel bar with uneven, foamed edges and stepping stones
//  (WORLD_WAYS.river.fordBar) move the painted world (W5) and the view (W6), with the view's effects lifted with the land at each man
//  (effectcentre). W1-W4, W7, W8, B2 and the sums hold. Were W5 26f08294, W6 c306f4a3)
// (W5-W8, B2 re-recorded 2026-11-18 again, on purpose, the owner's "the sites is not in the same level as building?", "sites such as
//  stone pillar, abandon places, are too close to each other and even too close to the holding": sites cast their own shadows past their
//  pictures and lift at their foot (structures.js siteCast, SITE_SHADOW) (W5, W6), and stand 14 tiles apart, 8 from any lot, 12 from a
//  holding's centre, goblin warrens placed first (SITE_SPACE, SITE_AWAY.any) (W6-W8, B2). W1-W4 and the sums hold. Were W5 592981ea,
//  W6 d987c67d, W7 a9fc5330, W8 93ccd29a, B2 1c3f6432)
// (W5, W6 re-recorded 2026-11-18 again, on purpose, the owner's "Can you make river and lake, ponds colors and characteristics blend?":
//  a river's colours the open water's by depth (WORLD_TERRAIN.water), a lake's shore measured to real land only (DLR) so a river's mouth
//  eases into the still water, one broken foam on every shore and bank (waterRim), the mouth's plume circle gone and the river bed's
//  glints back. W1-W4, W7, W8, B2 and the sums hold. Were W5 4e3a2019, W6 1d51b245)
// (W6 re-recorded 2026-11-18 again, on purpose, the owner's "The jumping and animations should be based on the height": the water
//  at a man's legs drawn smoothly by its depth and at his ankles on drawn water of no depth (march.js wadeCut), the moves over an edge
//  by its height, at the edge (MARCH_ACT). W1-W5, W7, W8, B2 and the sums hold. Was W6 031dd03d)
// (W6-W8 re-recorded 2026-11-18 again, on purpose, the owner's "If too high or too low then we cannot go down or go up" and "check
//  the bridges": steps up over 9 px or down over 16 px block every mover (world/map.js LEDGE, router.js, world.js walk, MarchGround), and
//  the river beside a bridge is shut to routes and formations (bridgeSide), which moves where every party is (W7, W8) and the view (W6).
//  W1-W5, B2 and the sums hold. Were W6 76d8ceca, W7 2dafadb3, W8 1cdbeaf3)
// (W6-W8, B2 re-recorded 2026-11-18 again, on purpose, the owner's "a duck ... when it move onto the land it doesnt have leg", "add
//  more wildlife behavior and recheck correctness": herds drawn grazing, wary, bedded down, drinking, galloping (herdPose, PX.BEAST_GRAZE,
//  BEAST_REST) (W6), wild game kept off holdings' lots and 48 px round them when placed and walking off them, and new moves between
//  flights on the critters' own stream (WILD_LIFE) (W7, W8, B2). W1-W5 and the sums hold. Were W6 db7ef1b3, W7 cc683a1e, W8 ed3f924a,
//  B2 9fa9d7f3)
// (W5-W8 re-recorded 2026-11-18 again, on purpose, the owner's "Why bridge not connect to the land?", "make sure that the units
//  avoid bridge edge/beam", "Why there's a human made brick when there's no bridge?": road masonry only on dry faces, none dropping to
//  water, a deck's track no longer faded as a dead end at a T, ramps falling to the land (worldterrain.js, worldways.js waysOf,
//  bridgePic) (W5, W6), and decks walked inside their rails, entered at their ends (router.js deckLane, map.js ledgeOk), which moves
//  parties (W7, W8); with them the herds drawn as loose units (herdFlock) and the graphics quality (High in every test: unchanged).
//  W1-W4, B2 and the sums hold. Were W5 7762de70, W6 6f514d91, W7 3abd9f22, W8 cd18c93b)
// (W6 re-recorded 2026-11-19, on purpose, the owner's "The water lines sometimes float on the land", "more line on the big river":
//  a streak or foam pixel kept only where its water row is still the picture's last drawn there (worldterrain.js DEPF), and wide rivers'
//  lanes nearer the banks, longer, more lit (WORLD_WAYS.river.flow.wide) in the view's live water. W1-W5, W7, W8, B2 and the sums hold.
//  Was W6 e1f4bf45)
// (W6 re-recorded 2026-11-19 again, on purpose, the owner's "make sure that the tents in camps look like a fabrics": every canvas,
//  awning and hide drawn as sewn cloth (engine/model.js clothTexel, CLOTHT), camp tents with guy ropes, cloth flaps and pennants
//  (engine/build-camp.js), market awnings in the view with them. W1-W5, W7, W8, B2 and the sums hold. Was W6 a2ec191a)
// (W5 re-recorded 2026-11-19, on purpose, the owner's "I see waterfall in big river looks weird": wide reaches, the last stretch into
//  still water, a brook's tail in a bigger river and reaches by a bridge ease their levels to a slope with rapids, no white fall face
//  across them (worldways.js riverRamp, riverLevel; WORLD_WAYS falls.rapid). W1-W4, W6-W8, B2 and the sums hold. Was W5 09703e6f)
// (W5, W6 re-recorded 2026-11-19 again, on purpose, the owner's "please fix that straight line steep hill": a face's rock and sand
//  blended by noise, not picked per column, and painted as earth or rock with a ragged grassy lip, strata, cracks, roots and scree
//  (worldterrain.js faceCol, faceTexel; WORLD_TERRAIN.face). W1-W4, W7, W8, B2 and the sums hold. Were W5 ff899fde, W6 c2e6d9ef)
// Managed Linux Chromium: W6 f9a69e4c on both untouched 5ecd53f and 937a988, all six view hashes identical.
// The canonical W6 below is retained; the follow-up report records this pre-existing environment mismatch.
// (W1-W4 re-recorded 2026-11-27, on purpose: the holdings halved and every kind on the map (the owner: "Make holding less i feel it
//  too dense please reduce it by 50%"; worldsettings.js WORLD_LIMITS.holdings, worldplace.js PLACE_HAMLET, placeAllKinds): the
//  world's holdings, roads and the land round them all moved. Were W1 cf80f2ca, W2 5d0e0087, W3 579d48f1, W4 730c7111. W5-W8 and B2
//  moved with them too (Linux Chromium: W5 1ef61184, W6 cef01159, W7 66c5a9f0, W8 b4d047bc, B2 a515cc57), left as they were: on this
//  Linux Chromium they did not match before the change either (W5 dd093bbc, W6 255c61fb, W7 4bf588ba, W8 33a42c68, B2 db8853e7),
//  to be measured again on the owner's own browser)
// (W6, W7, W8 moved 2026-11-28, on purpose: the owner, "make the game use single time unit, speed and make all units, or characters even
//  the town folk or camps or armys or bandit using the same speed system": the one ladder (data/speed.js SPEED.gait: the battle's
//  speeds everywhere). W8, the parties' places after 600 frames, and W7, the save after three days: everyone on foot goes at the
//  ladder's gaits, a stroll .56 of a march (was .76), laden .5 (.54), hurry 1.13 (1.09), a run 1.28 (1.5), and the table's rows for
//  the bands going home or wandering, the beasts, the herds and the camps' animals are round numbers, up to 1.5% off the old ones.
//  W6, the views by day and night: the third spot's two (2e3e47e7 120f2805 to ac8d603e 9441a43e), what moves in that view (folk at the
//  ladder's gaits; a herd's animals on the map's own clock, core/time.js Time.t); the first two spots' four as before. The march's own change (8 px a
//  second for 14.5, a day as much longer) moves none: the world is stepped here in its own seconds. W1-W5 and B2 held. Linux
//  Chromium: W6 cef01159 to a7e796d4, W7 66c5a9f0 to eadc600f, W8 b4d047bc to 897d3497; the values below are the owner's own
//  browser's, which did not match here before this either: W6, W7 and W8 to be measured again there)
// (W6, W7, W8 moved again 2026-11-28, on purpose: the owner, "recheck pathfinding on bridges jump down water": a marching man keeps
//  out of water over knee deep unless his army's own way goes through it, and crosses a bridge on its deck (march.js MARCH_MOVE.wet).
//  An army is where its men are (its point their middle), so where a river is near, the armies marched man by man stand and go
//  elsewhere: W8, the parties' places after 600 frames (bands 99 to 100), W7, the save after three days, and W6's first spot, your
//  band by Ashford's river, by day and night (c7f5f5f7 d96c1bf3 to a660252f 5bb5483b); its other two spots' four as before. W1-W5
//  and B2 held. Linux Chromium: W6 a7e796d4 to 4d360aee, W7 eadc600f to 4e533969, W8 897d3497 to d24a5ce7; the values below still
//  the owner's own browser's, to be measured again there)
// (W6 moved a third time 2026-11-28, on purpose: the owner, "the grass shaking when unit touching is a bit weird please make it more
//  realistic or remove it completely and only keep grass waving to the wind": no foot bends or presses the grass now
//  (worldterrain.js terrainEnts). Its third spot by night only, where a clump stood bent at someone's feet (9441a43e to 7288086c); its
//  other five pictures, W1-W5, W7, W8 and B2 held. Linux Chromium: W6 4d360aee to 4864532b; to be measured again on the owner's PC)
// (W5 and W6 moved 2026-11-29, on purpose: the owner, a house at a lake's edge with the water under its corner, "make sure there's no
//  bug collapse between water and lands": a building's tile holds against the shore (gfx/worldterrain.js heldT: seed 1 had the sea's
//  or a lake's water painted on the ground of 24 of its first 60 lots by water, now none), so the painted world's px by those lots
//  changed (W5), and with them every one of W6's six pictures (its spots are by a holding). Nothing of the simulation: W1-W4, W7, W8
//  and B2 held. Linux Chromium: W5 1ef61184 to 641a624f, W6 4864532b to 4328eaf5; to be measured again on the owner's PC)
// (W5, W6 and W7 moved again 2026-11-29, each on purpose, measured one change at a time:
//  W5 641a624f to e8d112b5: the shore by a held building wanders a little more (data/world.js shore.calm .8 to .5; no px of a
//   building's ground is water still: tests/shorehold.js); nothing else moved with it.
//  W6 4328eaf5 to 7b741f67: the owner, "why i still see grass shaking when my hero hit them": the grass over a walker's feet laid
//   where the layer lies (worldterrain.js grassPlace); then to 142d43cb: the owner, "make the wind system so the grass not always
//   sway" (gfx/wind.js: each clump's lean by the wind's strength at the picture's moment, not always swaying) and "the vision view
//   distance make the sprite drawing weird" (map.js visMulAt eased from tile to tile: the rim of your sight in the pictures).
//  W7 4e533969 to 7b70de7d: that same easing of your sight by the ground (and of a wood's cover, sightCover): between tiles'
//   middles you see a little more or less than the one tile gave, so other tiles are known after three days; the save as long as
//   it was (328511 chars).
//  The allocation fixes and the pools (core/pool.js; travel detection's lists, the safe insets) moved nothing: after them W1-W5, W7,
//  W8 and B2 as before. W1-W4, W8 and B2 held through all of it. To be measured again on the owner's PC)
// (W7 and B2 moved 2026-12-03, on purpose: the owner, "Add undeads like skeletons, necromancer etc. They ahould be randomly in the
//  ruins or caves or dugeons, crypts": the crypts (world/sites.js Tomb, SITE_TYPES.crypt), placed last from their own stream, are
//  21 more sites on the classic world (220 to 241), so the saves hold them: W7 446aeea1 to 0a625afd (327477 to 330945 chars), B2
//  a515cc57 to 4b387b9f (250161 to 253629 chars). W1-W6, W8, the generator's sums, the battle suites and rts held. Linux Chromium,
//  measured on the code before and after in turn; there W5, W6, W8, W7 (446aeea1) and B2 (a515cc57) already differed from this
//  table before the change, left as they are; to be measured again on the owner's PC)
// (W6, W7, W8 and B2 re-recorded 2026-12-03, on purpose, with the owner's leave ("Ok"), on Linux Chromium:
//  - lone groups (87dd39a; the owner, "Make enemy or monster can be a group of one unit as well. Same goes for wildlife"): a beast's
//    lair, an outlaw band and a herd now and then one alone (data/world.js loneAt), so 3 of the 100 bands are lone men: W8 (parties'
//    places) 01f51357 to 65bac41f, W7 (the save after 3 days) 0a625afd to a55b3431, B2 (the save after begin) 4b387b9f to 66148628,
//    W6 97804470 to eb185a14;
//  - lights that light and buildings with depth (5467636; the owner, "In the night time it should be dark and the light from light
//    source should be actually a thing", "on the inside detail it should have a correct angle and depth"): the night a light map
//    (gfx/nightlights.js NightMap), windows and doors set into their walls and each model's own shade (engine/model.js
//    PX.MODEL_DEPTH): W6 eb185a14 to fedcaf44.
//  W1-W5, the generator's sums, the battle suites and rts held through both. W6 and W8 were the owner's PC's (36c65d13, d8a7e003),
//  which already differed here; these are Linux Chromium's, to be measured again on the owner's PC. W5 (bc12addb, here 1de8c8c1)
//  left as it is: unmoved by either)
// (W7 re-recorded 2026-12-04, on purpose, with the owner's leave ("Go"), on Linux Chromium: roaming undead (d68e57c; the owner,
//  "Is there a skeleton wandering around as well?", "Yes all"): night walkers, haunts near crypts and undead caves, rare roamers
//  (world/monsters.js, data/undead.js UNDEAD.roam), drawn from their own stream, so the save after 3 days holds the bands risen by
//  then and that stream: W7 a55b3431 to 6cd43b22 (325720 chars). With UNDEAD.roam off W7 was a55b3431 again. W1-W6, W8, B2, the
//  generator's sums, the battle suites and rts held (measured on the code before and after; W5 and the sums already differed
//  here, left as they are; to be measured again on the owner's PC))
// (W5 and W6 re-recorded 2026-12-04, on purpose, with the owner's leave ("Yes, re-record"), on Linux Chromium: the smithy's forge
//  and its smiths (b880f29, 56f07b6; the owner, "The blacksmith building need more detail, especially that anvil looking and fire in
//  the building", "Do we have a blacksmith working there", "Go"): its hearth and anvil in every smithy's model (engine/model.js), so
//  the painted world W5 1de8c8c1 to 3817d751 (it was bc12addb on the owner's PC and already 1de8c8c1 here before); the hearth burning
//  and its smiths at their posts (gfx/hearths.js, world/townfolk.js) in the smithy in sight at spot 1, W6 fedcaf44 to 0a0114a8.
//  W1-W4, W7, W8, B2, the battle suites and rts held; the generator's Normal and Large sums already differed here, left as they are)
// (W3, W7 and B2 re-recorded 2026-12-04, on purpose, with the owner's leave ("Make it happen"), on Linux Chromium: the materials of
//  arms and armour (41770a5; the owner, "Rebalance economy add new item such as materials relevant to equipments (if any)"): five new
//  goods in every holding's stores (data/places.js GOODS hides, leather, charcoal, steel, bowstaves), the estates' new lines of work
//  and the smith's new metal (data/economy.js MAKE more, FORGE), so the holdings as JSON W3 d8106001 to d2d559be, the save after 3
//  days W7 6cd43b22 to e00db0d6, the save after begin B2 66148628 to bb75ad8f. Their first stores come from a hash, not a draw
//  (world/economy.js Economy init), so W1, W2, W4-W6, W8, the battle suites and rts held; the generator's Normal and Large sums
//  already differed here, left as they are)
// (W7 and B2 re-recorded 2026-12-05, on purpose, with the owner's leave ("Ok"), on Linux Chromium; two saves' moves, nothing drawn:
//  - the backgrounds' starting bonuses (the codex merge cba7e7a): a past's gold, grain, gear and free levels at the start, so the save
//    after begin and after 3 days, W7 e00db0d6 to 268f4f87, B2 bb75ad8f to b883baf4 (found by trying the commits one by one);
//  - the crown (cd54711; the owner, "Add ambition, become a ruler ..."; doc/AMBITION_DESIGN.md): two new save keys, crown and invasion,
//    in every save, W7 268f4f87 to 57a3345c, B2 b883baf4 to e503a6ec. Checked: with Crown's save taken out, both as they were.
//  W1-W6, W8, the battle suites and rts held; the folk's talk and the inspection's stay (02dfad1) held them all; the generator's
//  Normal and Large sums already differed here, left as they are)
// (W1-W8 and B2 re-recorded 2026-12-05, on purpose, with the owner's leave ("1", then "Ok"), on Linux Chromium: crossings kept
//  apart (babc4ed; the owner's audit of the generator, "bridge spawn alongside which is not realistic"; world/worldplace.js placeApart,
//  placeMost, genRoads' route and twin, PLACE.near, PLACE.apart): a river's crossings no nearer than 12 tiles, any two no nearer than
//  3, a road that made a twin laid again without it. The game's world has 74 crossings for 94 and 29 bridges for 41, and its roads
//  run to the ones left, so everything laid on it moves, each value for that one reason:
//  - W1 fdc52781 to 65b5279c: the tiles (road and bridge tiles gone or moved);
//  - W2 99e50804 to 67030e2c: the deposits (their ground is what the roads leave);
//  - W3 d2d559be to e66d5c52: the holdings (lots and estates laid by other roads, a holding's own crossing 12 for 23);
//  - W4 444dcdf5 to 8f60c4e0: the land claimed (reckoned along the roads);
//  - W5 3817d751 to 1d8e7d25: the painted world (the same tiles, painted);
//  - W6 0a0114a8 to 1a5ddffc: the three views (Ashford's river and its bridges in the first two);
//  - W7 57a3345c to e1164013 and B2 e503a6ec to 47a25915: the saves (the world's seed-made parts, sites and parties with them);
//  - W8 65bac41f to c1f3fb9d: the movers' places (their ways run by the new roads).
//  The sums below with them. Measured twice, the same; the quest tracker's note and the stay's seconds (f2f316f) moved none)
// (W1, W3-W8 and B2 re-recorded 2026-12-06, on purpose, with the owner's leave ("3. Ok", to "Layouts: they move buildings in every
//  holding, so the world fingerprints need one re-record"), on Linux Chromium: a holding's heart and its forms (the owner, "Now to
//  improve the layout and variants"; world/lots.js LOT_HEART, LOT_FORMS, heartNooks, lotWet; doc/HOLDING_VARIANTS_DESIGN.md §2 "As
//  built"). Open ground is kept before every centre's gate; the inner works and the houses stand round it, along the road or in a
//  ring off it; its well and stalls are stood once the tracks are laid, the roads' paint read again then; no building's front is
//  all water. Every holding's lots move, and what is laid by them with them, each value for that one reason:
//  - W1 65b5279c to 512454f5: the tiles (the estates' tracks run to works that stand elsewhere);
//  - W3 e66d5c52 to 25b30815: the holdings (their lots, and the estates and fields placed after them);
//  - W4 8f60c4e0 to afb6fd7a: the land claimed (reckoned along the roads and tracks);
//  - W5 1d8e7d25 to 6feadfec: the painted world (the tracks and lanes, a heart's worn earth: worldart.js GENART.heart);
//  - W6 1a5ddffc to fa361d56: the three views (the holdings in them, laid out anew);
//  - W7 e1164013 to f97f65d7 and B2 47a25915 to ba0c379a: the saves (every holding's lots are in them);
//  - W8 c1f3fb9d to 6e4f8b23: the movers' places (their ways run by the new lots and tracks).
//  W2 and the sums held (the land and its deposits are as they were), rts 1, 2 and 44 too. The walls' two rules with it
//  (townwalls.js TOWN_WALL.shift three out, mapplan.js MapPlan#over) are in the same check. Checked: with the rules off (LOT_HEART
//  empty, one form, lotWet off, the inner works round the centre, the roads' paint not read again, shift and off as before) all
//  sixteen are as before, and the battle suites with them. Measured twice, the same. The battle suites' values moved too (their
//  fights begin on this world): noted in each, not re-recorded)
// (W1, W3-W8 and B2 re-recorded 2026-12-07, on purpose, with the owner's leave ("Yes, go with your recommendations", to "Fingerprints
//  may be re-recorded, each with its reason"), on Linux Chromium: few gates, the other roads led round the walls (step 1 of
//  doc/CASTLE_LAYOUT_DESIGN.md; world/mapplan.js MapPlan#rule, around; world/ringroads.js RingRoads; world/lots.js estTrack). A
//  walled holding keeps its kind's gates (TOWN_WALL.gates); the roads of the ways shut are led round outside to a gate kept, and the
//  estates' tracks keep clear of the walls or come in by a postern (MapPlan#foots: a work whose workers would walk far round gets
//  one), each ending on the way that brings its workers home soonest over the roads. They are led whether the map draws its walls
//  or not (this harness keeps them off), so this world's roads and tracks move, and what is laid by them with them, each value
//  for that one reason:
//  - W1 512454f5 to 0ef3fe6f: the tiles (the roads led round; the tracks clear of the walls or in by a postern);
//  - W3 25b30815 to e2155c55: the holdings (their lots, stood by the roads and tracks as they now run);
//  - W4 afb6fd7a to ef91ae2c: the land claimed (reckoned along the roads and tracks);
//  - W5 6feadfec to 4713ef87: the painted world (the roads and tracks where they now run);
//  - W6 fa361d56 to c3842386: the three views, for two reasons. It stood at 1000c1ff since 2e67d46 (2026-12-06, the buildings drawn
//    at the map's grain: the art alone, left unrecorded then; parts 0590738b 0c95edfc 104fb65d 818d3c3d 60d574ad f0d96696), and
//    from there the roads and tracks in view (to 733a0c23 b64e0290 cfd4992c 0ae72785 42a409f8 8887a5d7);
//  - W7 f97f65d7 to 5e1e927f and B2 ba0c379a to 16077013: the saves (every holding's lots are in them);
//  - W8 6e4f8b23 to a83ed0f8: the movers' places (their ways run by the roads and tracks as they now run).
//  W2 and the classic world's sum held (the land and its deposits are as they were). Checked: with the roads not led and the
//  tracks free of the walls' rule (RingRoads.lead and sync doing nothing, estTrack's off always false) W1-W5, W7, W8 and B2 are
//  the old values and W6 1000c1ff. Measured twice, the same. The roads are settled at the layout's end (RingRoads.sync from
//  lots.js Layout#init, once the hearts' wells stand). Values this step passed through, never recorded in a commit: with the
//  tracks only clear of the walls (no works' posterns: workers walked right round the rings, so it was changed the same day)
//  W1 0f7174db, W3 b98c1b5c, W4 89b40290, W5 1c2684c4, W6 e4f37b3c, W7 9e098bf1, W8 b558b982, B2 52686da3. The battle suites'
//  fights begin on this world: see their own notes)
// (W1, W3-W8 and B2 re-recorded 2026-12-07 again, on purpose, with the owner's leave ("Yes go with 2 but also fix the building slot
//  to attach to the grid and all components or objects should be in grid and make sure it looks compact  in grid"), on Linux
//  Chromium: the slot grid. A holding's own buildings stand in slots, side by side in rows (world/lots.js LOT_GRID), and its
//  roads come in as streets along the grid (world/streets.js TownStreets). Three faults the grid showed are mended with it: a
//  ring grown is moved off a road again (world/mapplan.js MapPlan#off dry; a ring is planned whether the map draws its walls or
//  not, and its roads are led by it), a road that runs along a ring's line and never in is led round it too (MapPlan#rule,
//  along: none does with the grid off), and a work's track ends at its door (gfx/worldart.js joinEnds). Each value for those
//  reasons:
//  - W1 0ef3fe6f to 31d126ee: the tiles (the streets; the roads and tracks as they now run to the lots and round the rings);
//  - W3 e2155c55 to 2ec843c1: the holdings (their lots, in slots);
//  - W4 ef91ae2c to ff72307b: the land claimed (reckoned along the roads, streets and tracks);
//  - W5 4713ef87 to c680a116: the painted world (the streets, the lots' ground, the tracks' ends);
//  - W6 c3842386 to 532434b8: the three views (733a0c23 b64e0290 cfd4992c 0ae72785 42a409f8 8887a5d7 to fee3aad0 4f4a1992
//    bfbc2cee cab25a87 bbd45bc9 ecaad1c6);
//  - W7 5e1e927f to 54fe9ce2 and B2 16077013 to bc61e3f0: the saves (every holding's lots are in them, and a centre's g: laid on
//    the grid);
//  - W8 a83ed0f8 to e82e9035: the movers' places (their ways run by the streets and lots as they now stand).
//  W2 and the generator's sums held (the land and its deposits are as they were), rts 1, 2 and 44 too. Checked: with LOT_GRID.on
//  and TOWN_STREETS.on false, a ring grown not moved off a road again and joinEnds without its door, all sixteen are as recorded
//  before. Measured twice, the same. Step 2 of doc/CASTLE_LAYOUT_DESIGN.md is in the same batch (a ring's corner cut along a
//  bank, its wall stepped round water or rock: MapPlan#bank, step) and moves none of these: with TOWN_WALL.bank and step null
//  all sixteen are as now (this harness keeps the walls off, and no road is led otherwise for them). The battle suites' fights
//  begin on this world: see their own notes)
// (W1, W3-W8 and B2 re-recorded 2026-12-07 once more, on purpose, with the owner's leave ("Please complete 3 as well": step 3 of
//  doc/CASTLE_LAYOUT_DESIGN.md, whose section 9 Q2 the owner answered "Yes, go with your recommendations": steps 1, 2, 3, 5 and
//  6 may re-record this suite), on Linux Chromium: a fort's and a castle's plan. Each is laid out by a plan fitted to its land
//  before any lot stands (data/castleplans.js CASTLE_PLANS, world/castleplan.js CastlePlan): the keep at the back, its houses
//  and inner works in slots against the curtain, a court kept clear, its works outside before the gate, one road in by the
//  gatehouse and the others led round or stopped (world/lots.js Layout.byPlan, keepWay; world/streets.js; world/mapplan.js).
//  Each value for those reasons:
//  - W1 31d126ee to 5b797ddd: the tiles (a planned holding's street to its gatehouse, the roads led round its curtain, its
//    works' tracks);
//  - W3 2ec843c1 to 6b888ecc: the holdings (a fort's and a castle's lots in their plan's slots: 49 holdings, 575 lots);
//  - W4 ff72307b to 6e1603db: the land claimed (reckoned along those roads, streets and tracks: 30539 tiles);
//  - W5 c680a116 to 79bb0343: the painted world (those lots' ground, the roads and tracks as they now run);
//  - W6 532434b8 to 1802222b: the three views (fee3aad0 4f4a1992 bfbc2cee cab25a87 bbd45bc9 ecaad1c6 to 52f8e0bf c79d98e2
//    27673497 20b9947e 37703085 0a6fcad4);
//  - W7 54fe9ce2 to 167563d9 and B2 bc61e3f0 to 1a241d7b: the saves (those lots and each centre's plan are in them);
//  - W8 e82e9035 to 7fffcee5: the movers' places (their ways run by the roads and lots as they now stand).
//  W2 and the generator's sums held (the land and its deposits are as they were), rts 1, 2 and 44 too. Checked: with
//  CASTLE_PLANS.on false all sixteen are as recorded before. Measured twice, the same. The battle suites' fights begin on this
//  world: see their own notes)
// (W1, W3-W8 and B2 re-recorded 2026-12-08, on purpose, with the owner's leave ("Ok go step 4, 5 and 6": steps 4 and 5's
//  first half of doc/CASTLE_LAYOUT_DESIGN.md, whose section 9 Q2 the owner answered "Yes, go with your recommendations": the
//  steps that move roads and lots re-record this suite), on Linux Chromium. A castle's keep stands in its own walled ward, its
//  way in bent through that ward's gate (world/mapplan.js WardWall; world/castleplan.js lay), its keep drawn half as large
//  again; and a fort or a castle takes an arrangement chosen by its land, culture, neighbour and seed (CastlePlan.choose):
//  Frosthelm a road fort, Dustfang a horde ring, Tidewatch a water castle. Each value for those reasons:
//  - W1 5b797ddd to e239f9ef: the tiles (the roads to those three's new gates; a castle's way to its keep through its ward's
//    gate, the ward's wall shut);
//  - W3 6b888ecc to c2aaa081: the holdings (those three's lots in their new plans, nothing on a ward's wall: 49 holdings, 573
//    lots);
//  - W4 6e1603db to d27bcd47: the land claimed (reckoned along those roads: 30581 tiles);
//  - W5 79bb0343 to 6165ed2f: the painted world (the ways worn, those three's lots and roads);
//  - W6 1802222b to 7cc8ade4: the three views (52f8e0bf c79d98e2 27673497 20b9947e 37703085 0a6fcad4 to 52f8e0bf b77a328f
//    561ecd05 38529310 923cadeb 78cd1e40: the ward's walls and the larger keep where a view shows a castle);
//  - W7 167563d9 to cab61b9f and B2 1a241d7b to 41a8ed77: the saves (those lots and plans are in them);
//  - W8 7fffcee5 to 34c18ebf: the movers' places (their ways run by the roads and walls as they now stand).
//  W2 and the generator's sums held. Checked: with CASTLE_PLANS.use A alone and inner.on false all sixteen are as recorded
//  before. Measured twice, the same. The battle suites' fights begin on this world: see their own notes)
// (all nine re-recorded 2026-12-08 again, on purpose, on Linux Chromium, with the owner's leave: "Go with your recommendations"
//  (the mountains, doc/MOUNTAINS_DESIGN.md steps 1 to 4) and "Ok go step 4, 5 and 6" (doc/CASTLE_LAYOUT_DESIGN.md step 5's second
//  half, step 6 and their rounds for any world), and "Go to the next steps skip full testing for each and test only relevant": one
//  re-record for the batch. The generator lays a mountain massif, its rock marked, highland about it and passes through it
//  (world/worldgen.js genMassif, genMassifTidy, genMountMark; GEN_MOUNT), so the land itself moves and all that stands on it; a
//  castle's wards may join, a city takes a plan (world/castleplan.js, world/cityplan.js); outer works go where their track reaches
//  a road to the gate (world/lots.js trackReach). Each value for those reasons:
//  - W1 e239f9ef to 47fbe883: the tiles (the massif's rock and highland, the roads round it and to the new gates);
//  - W2 67030e2c to 889355e5: the deposits (laid on the new land: 1243);
//  - W3 c2aaa081 to eff1df29: the holdings (their places on the new land, the plans' lots: 49 holdings, 601 lots);
//  - W4 d27bcd47 to e9406c0f: the land claimed (31603 tiles);
//  - W5 6165ed2f to 200efa95: the painted world (the rock and highland drawn, the ways worn);
//  - W6 7cc8ade4 to 26a7e862: the three views (52f8e0bf b77a328f 561ecd05 38529310 923cadeb 78cd1e40 to 8dc34cb9 14ecd155
//    469c103b cffad43b 857f3255 c4a8353f: the land under each spot);
//  - W7 cab61b9f to 642702b3 and B2 41a8ed77 to e3a1e2c4: the saves (the world, its holdings and plans are in them);
//  - W8 34c18ebf to 1d4906f8: the movers' places (their ways run round the rock, slower over the highland).
//  Checked: with battle/terrain.js and battle/worldbattle.js as at the last re-record (2801460) all fourteen are these same
//  values, so none comes from a battle rule. Measured twice, the same)
// (all nine re-recorded 2026-12-09, on purpose, on Linux Chromium, with the owner's leave: "Go with your recommendations, and for
//  the layout that has a castle at the edge, normally they have mountains cover their back" (doc/CASTLE_LAYOUT_DESIGN.md step 5c)
//  and "Go to the next steps skip full testing for each and test only relevant": one re-record for the batch. A castle or fort
//  moves up to 6 tiles to ground with one side covered by water, rock or a drop, after the hamlets stand (world/worldplace.js
//  placeStrongAll, PLACE_FORT.cover); its plan turns its back to the cover (world/castleplan.js, CASTLE_PLANS.cover); roads
//  through a ring are led round it (world/streets.js detour). The tower doors and joins of the same batch are art only and move
//  none. Each value for those reasons:
//  - W1 47fbe883 to eaaac575: the tiles (the forts' new places, their roads led round them);
//  - W2 889355e5 to 67ff5efc: the deposits (laid round the new places: 1243 to 1245);
//  - W3 eff1df29 to 98937fcd: the holdings (their places, the plans turned to the cover: 49 holdings, 601 to 602 lots);
//  - W4 e9406c0f to 5345f7d6: the land claimed (31603 to 31509 tiles);
//  - W5 200efa95 to 2df10dd1: the painted world (the moved forts and roads drawn);
//  - W6 26a7e862 to 4dcf8cbb: the three views (8dc34cb9 14ecd155 469c103b cffad43b 857f3255 c4a8353f to e47cf1d8 3f6541a8
//    7249d1cd 3783cc8a f1e59e03 d15cce36: the land under each spot);
//  - W7 642702b3 to 4577cae2 and B2 e3a1e2c4 to e2085774: the saves (the world, its holdings and plans are in them);
//  - W8 1d4906f8 to cc90a715: the movers (their ways from the new places; bands 95 to 93, folk 12 to 11).
//  Checked: with PLACE_FORT.cover 0 and CASTLE_PLANS.cover off all sixteen are as recorded before. Measured twice, the same)
// (W5 and W6 re-recorded 2026-12-09, on purpose (agent B1): the owner, "Can you improve the holding building styles and details?"
//  (doc/BUILDINGS_DESIGN.md: the detail kit, engine/buildmodels.js PX.detailKit; the Vale and the League dressed with it, each lot
//  its look number, world/lots.js lotVary; round 2: the culture's shutters kept, jetties, chimneys, cross-gables, wall tints,
//  dark framing, each model's garden or goods, the map's lot dressing (gfx/structures.js lotDress), smoke from the chimneys).
//  Art only, each value for that reason:
//  - W5 2df10dd1 to 083fe248: the painted world (the Vale's and the League's holdings' buildings in their new looks, their lots
//    dressed, the smoke at each sprite's own chimney);
//  - W6 4dcf8cbb to e2d0efdd: the three views (e47cf1d8 3f6541a8 7249d1cd 3783cc8a f1e59e03 d15cce36 to 9ce1ca96 5e64b074 6b460571
//    fcce7751 f1e59e03 d15cce36: the first two spots' holdings by day and night; the third, with none in view, unchanged).
//  W1-W4, W7, W8, B2 and the sums unchanged (a lot's look number is a cache, l._vary, never saved; the dressing is never stored on
//  a lot; the dressing's faces are free, with no footing points, so the march's footing is as before). Checked: with
//  PX.BUILD_DETAIL.on false and the old smoke all as recorded before. Measured twice, the same)
// (W5 re-recorded 2026-12-09, on purpose (agent B2): the same ask, the Clans', the Horde's and the elves' holdings dressed in their own
//  way (doc/BUILDINGS_DESIGN.md §2.5; engine/build-karn.js, build-ashgor.js, build-sylvan.js look.detail; gfx/structures.js
//  DRESS_ART). Art only:
//  - W5 083fe248 to 6cc7d19b: the painted world (the Karn, Ashgor and Sylvan holdings' buildings in their new looks, their lots
//    dressed by culture: kale walls and log stacks, tanning yards and stake pens, flower beds in living hedges).
//  W6 holds (its three spots show the Vale's and the League's holdings only); W1-W4, W7, W8, B2 and the sums unchanged (the free
//  parts carry P:[], so no footing, households or lots move). Checked: with PX.BUILD_DETAIL.on false W5 85cade8f and W6 4507e43a,
//  the same as eb4cefb with it off. Measured twice, the same)
// (W1, W3-W8 and B2 re-recorded 2026-12-10, on purpose, on Linux Chromium (agent M): the owner, "Please check moat, consider them
//  as water and make sure they blend well with water and other tiles. Moat should be wider as well and should completely place
//  around walls (if any)", with these re-records allowed where the moat moves them. A moated ring's band is 2 tiles now
//  (TOWN_WALL.moat.width) and closed round it (world/mapplan.js MapPlan#ditch, moatWays): roads that ran in it are led round it
//  or out across it, its posterns are found past it (foots), its works stand beyond it (world/lots.js wallBox), farther out where
//  none has room nearer (estateSpot: Ashford's pasture, Karnvein's farm and quarry). Rings are planned with the walls off too, so
//  these move. The moat's water itself is not in these (the harness keeps the walls off: TownWall.moats is empty). Each value
//  for those reasons:
//  - W1 eaaac575 to b8335002: the tiles (the roads led round the moats and out over them);
//  - W3 98937fcd to d1d01c75: the holdings (their works' places: 49 holdings, 602 to 604 lots);
//  - W4 5345f7d6 to 4a1d5769: the land claimed (31509 to 31589 tiles);
//  - W5 6cc7d19b to 938c6e12: the painted world (the moved roads and works drawn);
//  - W6 e2d0efdd to cab51aac: the three views (9ce1ca96 5e64b074 6b460571 fcce7751 f1e59e03 d15cce36 to
//    4c18c920 fe805d49 6b460571 aeff53a3 3c1f19a1 07627336: the moved roads, works and movers in view);
//  - W7 4577cae2 to 6246f155 and B2 e2085774 to 6972bdb0: the saves (the world, its holdings and plans are in them);
//  - W8 cc90a715 to ac6ea08c: the movers (spawned on the moved land; was bands 93, folk 11, fights 0: lords 20, bands 87, patrols 37, comps 0, caravans 0, monsters 153, critters 340, refugees 0, folk 11, ships 0, fights 1).
//  W2 and the sums unchanged (the generator's own world). Checked: with TOWN_WALL.moat.width 0 all sixteen are as recorded before.
//  Measured twice, the same)
// (re-recorded 2026-12-10 again, on purpose, on Linux Chromium: walls never on water. Leave: the owner's brief of 2026-12-10,
//  "First, dont spawn holding like this, wall should never cross the rivers", with these re-records allowed where the rule moves
//  them. A city, a castle or a fort stands where its ring's room is dry (world/worldplace.js PLACE_DRY), on the classic world and
//  every world the generator makes; its buildings on its centre's bank (world/lots.js lotBank), its ring's sides off the water
//  (world/mapplan.js dryOff, TOWN_WALL.dryOnly); a band's camp further off a walled one (genCamps). Each value for those reasons:
//  - W1 b8335002 to 32e85875: the tiles (the roads, the moved holdings' and camps' ground);
//  - W2 67ff5efc to 109e61c2: the generator's own world (its holdings placed dry, its camps);
//  - W3 d1d01c75 to 581114a9: the holdings (their places and lots);
//  - W4 4a1d5769 to 39e18d6b: the land claimed;
//  - W5 938c6e12 to d8254142: the painted world;
//  - W6 cab51aac to 9cbfacb4: the three views;
//  - W7 6246f155 to c0a7637c: the saves (the world, its holdings and plans are in them);
//  - W8 ac6ea08c to 3cf422f9: the movers (spawned on the moved land);
//  - B2 6972bdb0 to 7007c69b: the saves (as W7);
//  Checked: with TOWN_WALL.dryOnly and PLACE_DRY.on false all sixteen are as recorded before. Measured twice, the same)
// (re-recorded 2026-12-11, on purpose, on Linux Chromium: the dry rings' follow-ups. Leave: the owner's "Push and fix" of
//  2026-12-11, of the note above's brief. The reason: on the classic world a dry-walled port's harbour stands clear of the wall box
//  its dry box would have (world/lots.js estateSpot: Brinewatch's and Saltmere's, stranded under their walls before); a work no
//  track reaches from its gate's roads goes where one reaches a way within its walk (trackReach all: Saltmere's lumber camp,
//  Oakhurst's lumber camp and quarry, and its fishing port, which found no room before); and a new world's tracks are laid again
//  once its small things and pens stand, as a load lays them (world/ringroads.js RingRoads.relay: Highmoor's, which a save and load
//  laid a tile on). Each value for those reasons:
//  - W1 32e85875 to 13b6df1c: the tiles (the moved works' tracks, Highmoor's laid again: 4375 road tiles to 4382);
//  - W3 581114a9 to 45a784a2: the holdings (their works' lots: Brinewatch's and Saltmere's harbours, Saltmere's and
//    Oakhurst's lumber camps, Oakhurst's quarry and its new fishing port);
//  - W4 39e18d6b to 4d2437f5: the land claimed (round the moved works);
//  - W5 d8254142 to 755c2a35: the painted world (the works and tracks drawn);
//  - W6 9cbfacb4 to c2f215bc: the three views;
//  - W7 c0a7637c to 9b3e3b31: the saves (the works and tracks are in them);
//  - W8 3cf422f9 to f5754f03: the movers (their ways by the new tracks);
//  - B2 7007c69b to 2e75cfcd: the saves (as W7);
//  W2 and the five sums held (the generator's own world). Checked: with world/lots.js and world/ringroads.js as at 5796f35 all
//  sixteen are as recorded there. Measured twice, the same)
// (W6 re-recorded 2026-12-11, on purpose: the owner, "Why house roof look like this? Shouldnt it shape like ^": a model drawn finer
//  (detail 2, the map's) was laid out on a buffer sized by its coarse cell, and what stood above that ran off it: a gable to the front
//  cut flat at its back eaves, a spire's finial, a chimney's cap (engine/model.js render, now sized by the cell at its detail). The
//  coarse pictures are the same, pixel for pixel; 904 of the 3168 finer ones (each type, culture, facing, seeds 0-5) changed, each by
//  its top. W6 c2f215bc to 98d357d4: the three views, by day and night (45329291 584b758c d1a53a11 2433e65e cfbc6dde 7a0cf6e3 to
//  867d7a2b 51181a28 205b60e8 147daede cfbc6dde 7a0cf6e3: the third spot shows no house that stood tall). W1-W5, W7, W8 and B2 held)
// (W5 and W6 re-recorded 2026-12-11, on purpose: the owner, "Recheck weird rivers draw on the map". A stream (a one-tile river) was
//  drawn as a pale band and still water and wide rivers as deep tiles: where a stream ran into the sea or a lake its band was cut
//  square against the still water and the sea's beach drawn across its mouth (10 of seed 1's 14 such mouths stepped more than 32
//  of 255 in 3 px, now 1), and a stream run along a wide river a tile from it was a band of its own beside it, a sliver of land
//  between (77 such tiles). Now such a tile is the wide river's water (gfx/worldways.js riverWide, gfx/tileground.js), a stream's band
//  is water to the shallows and its colour eases into still water's and a wide river's (gfx/tileatlas.js BD, DRW). Each value:
//  W5 755c2a35 to 1dfeaba7: the painted world (its water where streams meet still water or a wide river); W6 98d357d4 to d17efa43:
//  the three views (867d7a2b 51181a28 205b60e8 147daede cfbc6dde 7a0cf6e3 to 67fdaebe 88ccfaa1 5b8f21a7 2dd3e069 cfbc6dde 7a0cf6e3:
//  the first two spots, each by a stream or a river's bank; the third has none in view). W1-W4, W7, W8 and B2 held: the drawing only)
// (W5 re-recorded 2026-12-11 again, on purpose: the owner, "Trees should not float above water". The ground's props (trees, bushes,
//  stones, tufts) were kept off still water and off a river's band, not off a wide river's water beyond its band: where a stream's
//  tile beside a wide river's became its water (just above), the trees on what had been a sliver of land stood in the river (515 of
//  44514 props in the 41 chunks by a stream's join on seed 1). Now none on any water drawn (gfx/tileground.js WET, wetAt). W5
//  1dfeaba7 to 027d791f: the painted world (its props baked in). W1-W4, W6 (no such prop in its three views), W7, W8 and B2 held)
// (re-recorded 2026-12-12, on purpose, on Linux Chromium: levels in the land (T3 of doc/CASTLE_LINES_LEVELS_DESIGN.md). Leave:
//  that design's §6, whose T3 row re-records these, and the owner's answers of 2026-12-12, "the holding or castles should find the
//  best spots. Or world generation should have that kind of layer" and "Go with recommendations". The reason: the generator lays
//  tiered hills in the lab's land before the water (world/worldgen.js labTiers, GEN_TIERS, a stream of their own) and eases roads
//  and fords to ramps (reliefOf, GEN_RELIEF.ramp); castles and forts move for a site's tiers as for its cover (world/worldplace.js
//  placeTiers, PLACE_FORT.tier) and their plans weigh the land's levels (world/castleplan.js CastlePlan#levels, CASTLE_PLANS.fit
//  high, step, spread); a face under a stone ring's walls is drawn as a revetment (TownWall.revets). Each value for those reasons:
//  - W1 13b6df1c to 8ed84ea7: the tiles (the land's kinds, rivers and roads laid round the hills; the holdings sited on them);
//  - W2 109e61c2 to 4a7a3193: the generator's own world (its heights: the hills' benches, the ramps);
//  - W3 45a784a2 to a2bf02d4: the holdings (their places, castles and forts moved for tiers, their plans and lots);
//  - W4 4d2437f5 to b974ebec: the land claimed (round the moved holdings);
//  - W5 027d791f to ec703433: the painted world (the benches and their faces, the revetments under stone walls);
//  - W6 d17efa43 to 472fd54b: the three views;
//  - W7 9b3e3b31 to b40c42fc: the saves (the world, its holdings and plans are in them);
//  - W8 f5754f03 to 2ca4b7bc: the movers (spawned on, and walking, the moved land);
//  - B2 2e75cfcd to 871cfee3: the saves (as W7);
//  - the sums the generator makes (each world's land laid with its hills): classic 55ee02aa to 51548fe9, Normal s1 80302d6e to
//    9391ec19, Normal s2 9f25f7e0 to 42501781, Normal s3 fd6c303e to afd4e6e9, Large s1 23e50f08 to dd93782c.
//  Checked: with GEN_TIERS.on false, GEN_RELIEF.rampN 0, PLACE_FORT.tier 0, PLACE_TIERS.most 0 and CASTLE_PLANS.fit high, step
//  and spread 0 all sixteen are as recorded before. Measured twice, the same)
// (re-recorded 2026-12-13, on purpose: the roads' materials (the owner, 2026-12-13: "can you also make a road variety? Like
//  different materials, stone road etc. the more good material road the more speed bonus ... And most big holding gonna have a
//  better road like stones"). Each way is worn, dirt, gravel or stone (world/roadband.js ROAD_MATS), stone near cities, towns and
//  castles; each its own speed (1.05, 1.1, 1.2, 1.3: a great road was 1.1 as a track was) and its own look (gfx/worldways.js
//  wayRoad: setts and a kerb, strewn gravel). Nothing stored: the generator, the holdings and the land are as they were. Each value:
//  - W5 ec703433 to df00d47c: the painted world (the roads drawn by their material);
//  - W6 472fd54b to 74cd087d: the three views (roads in all three);
//  - W7 b40c42fc to 1ce16e0c: the save after 3 days (every party moving faster on gravel and stone, so elsewhere when saved);
//  - W8 2ca4b7bc to f704b64c: the movers' places after 600 frames (as W7).
//  W1-W4, B2 and the generator's sums held. Checked: with ROAD_MATS.speed [1.05, 1.1, 1.1, 1.1], ROAD_MATS.pave {} and
//  WORLD_WAYS.road.pave.grit 0 all are as recorded before (16 of 16))
// (re-recorded 2026-12-13 again, on purpose: a road over the brooks it crosses (the owner, 2026-12-13: "Can you fix a small streams
//  above the road as well?"): the brook's water was painted over the road where no bridge took it; now the road lies over it
//  (gfx/tileatlas.js; WORLD_WAYS.bridge.brook paved, mouth, wade). Only the painting. Its one value:
//  - W5 df00d47c to 6b9d5519: the painted world (its crossings of brooks and roads);
//  W1-W4, W6-W8, B2 and the generator's sums held (none of the three views has such a crossing))
// (re-recorded 2026-12-13 again, on purpose: one well a holding (the owner, 2026-12-13: "Can you fix the well to not spawn too
//  much? And make them more realistic like water. - camp fire should mostly on in night, in days only when there some cooking"):
//  the streets' nooks stand a woodpile or crates for a well (world/lots.js LOT_STREET.nooks), the clusters and centres a prop for
//  their own (engine/buildmodels.js, build-*.js); water in a ring drawn with its lip, its shaft and deep water (engine/model.js
//  WATER_RING); a camp's fire banked by day between meals (gfx/fire.js campFireLit). Its values:
//  - W3 a2bf02d4 to be75240a: the holdings (their street nooks' types);
//  - W5 6b9d5519 to 5e65f802: the painted world (the holdings' pictures: their props for wells, the wells' water);
//  - W6 74cd087d to 9d99b155: the three views (the same pictures, and by day the camps' fires banked);
//  - W7 1ce16e0c to 81888ecc: the save after 3 days (its holdings' lots, as W3);
//  - B2 871cfee3 to e22bf1cf: the save straight after beginning (as W7);
//  W1, W2, W4, W8 and the generator's sums held. Checked: the commit before it, 16 of 16 as recorded)
// (re-recorded 2026-12-13 again, on purpose: your hero's own clothes (the owner, 2026-12-13: "Can you make hero default sprite more
//  cooler?"): a charcoal coat over a pale shirt, dark breeches, gloves and boots, a gold belt and a long crimson cape with a gold hem
//  (gfx/people.js HERO_LOOK.bare, SIGNATURE.hero). Only his figure. Its one value:
//  - W6 9d99b155 to 370e8fc1: the three views (your hero drawn in them);
//  W1-W5, W7, W8, B2 and the generator's sums held. Checked: with HERO_LOOK.bare and SIGNATURE.hero as before, 16 of 16 as recorded)
// (re-recorded 2026-12-15, on purpose: the roads' bed (the owner, 2026-12-15: "Can you plan on how the road should be built more
//  realistic? The same goes for bridges", then "Ok go"; doc/ROADS_DESIGN.md stage 1): where a road climbs a step of the painted
//  land, the land is shaped to a ramp under it (data/world.js ROAD_BED, gfx/worldways.js roadBed, gfx/tileatlas.js atlasChunk).
//  Drawing only. Its one value:
//  - W5 5e65f802 to 182202f4: the painted world (the land under those stretches of road, no face across them).
//  And one value owed since 2026-12-14, found now and not the bed's:
//  - W6 370e8fc1 to 7789e991: the three views. The third spot's two (c08ff3e7 487216a8 to abe5014e 5977fe47): it stands on raised
//    land, and since "Hills and mountains: taps, camera, hidden party, rock faces" (6b849d76, world/worldcamera.js: the camera
//    follows the party where it is drawn, up by its land's lift, in 2D too) its view is framed that much higher. Not re-recorded
//    then. Checked: the commit before it (4a6a8db1) gives 370e8fc1, that commit 7789e991; the bed on or off gives 7789e991.
//  W1-W4, W7, W8, B2 and the generator's sums held. Checked: with ROAD_BED.on false, W5 5e65f802 as recorded)
// (re-recorded 2026-12-15, on purpose: a road's dead ends (the owner, 2026-12-15: "Can we make road end more blend and not look like
//  circle?"): every road ended at its holding in a round knob; now a dead end narrows and fades into the land (gfx/worldways.js
//  roadEnds: an end is a run's end with no road past it, not a count of the pieces at it; gfx/tileatlas.js atlasChunk: the fade by
//  the road's own line; data/world.js WORLD_WAYS.road.fade 36 to 18). Drawing only. Its two values:
//  - W5 182202f4 to 81421093: the painted world (the roads' last px at their ends);
//  - W6 7789e991 to 65487f2b: the three views (road ends in them).
//  W1-W4, W7, W8, B2 and the generator's sums held. Checked: with no end listed, the code before and this code alike give W5
//  439e0431 and W6 7789e991 (the old rule found a few ends on this map, so not 182202f4): the ends are the whole change)
// (re-recorded 2026-12-16, on purpose: a holding's flag smaller (the owner, 2026-12-16: "Yes make it smaller"; gfx/structures.js
//  HOLD_FLAG, flagFine: a pole 10 px and a cloth 9 by 7, where it was 15 and 13 by 9). Drawing only. Its one value:
//  - W6 65487f2b to 3e1e1a67: the three views (a holding's flag in them).
//  W1-W5, W7, W8, B2 and the generator's sums held. Recorded late: the flag's commit (c8a39981) did not run this suite. Checked:
//  the commit before it (3255973e) gives 65487f2b, that commit 3e1e1a67, and every commit since the same 3e1e1a67)
// (re-recorded 2026-12-21, on purpose: a brook or a river into the sea or a lake drawn on to its water (the owner, 2026-12-21: "they
//  should always connect to water sources": its line ended at its last tile's middle, on the beach the painter drew there, so it
//  stopped short; gfx/worldways.js runOn, data/world.js WORLD_WAYS.river.inlet). Drawing only. Its one value:
//  - W5 81421093 to 142e7082: the painted world (those ends run on into the water).
//  And one value owed since 2026-12-16, not this change's (the code before it gives the same):
//  - W6 3e1e1a67 to a08daeaf: the three views, by three commits that did not run this suite: 97d67ff5 (town signs; 3e1e1a67 to
//    d98d0353), 7c283e20 (map badges by their buildings; to bc461150), 14b33edc (a castle badge at each holding; to a08daeaf).
//    Checked: each commit's parent gives the value before it.
//  - W6 a08daeaf to 1dc47ee2: Codex's barracks and stables (7e407d0f, 21c09fd5, b1b8c627: tiered barracks, stables, the stable's
//    pasture and horse), which did not run this suite; measured on 9fc4dc1d before the estates' badges, and the same with them.
//  W1-W4, W7, W8, B2 and the generator's sums held)
// (re-recorded 2026-12-21, on purpose: foes on the road (the owner, 2026-12-21: "Make sure caravan, lord have their interaction
//  with enemy such as bandits, monsters"; data/factions.js ROAD_FOES, world/defence.js, world/brains.js): a lord on the road turns
//  on a band he can beat and on a caravan of a realm at war with his, and rides to the aid of his realm's caravan; a band runs from
//  a lord or a watch far stronger; a caravan runs from a foe that outmatches its guards. The parties move otherwise. Its two values:
//  - W7 81888ecc to bb809d98: the save after 3 days (where the parties are, and who fought whom);
//  - W8 f704b64c to 5693b9cf: the movers' places after 600 frames.
//  W1-W6, B2 and the generator's sums held. Checked: with ROAD_FOES.on false, W7 81888ecc and W8 f704b64c as recorded)
// (re-recorded 2026-12-21, on purpose: the holding's men ride out, bands keep off, outposts off the walls (the owner, 2026-12-21:
//  "guards, lords in town should rush and fight bandits near holdings. otherwise please make bandit not near the holding too much,
//  especially a well guarded with walls. Outpost sohuld be for way from holding a bit and should not spawn in water"; data/outposts.js
//  OUTPOST_PLACE town 8 (was 7) and ring, world/outposts.js Outposts.ringed; data/factions.js SALLY, world/defence.js sally, lodged;
//  data/outlaws.js BAND_KEEP, world/brains.js BandBrain.keepOff). Seed 1 has 12 outposts for 19: those at a wall's foot or in a moat
//  gone. Its values:
//  - W4 b974ebec to dd8f6d5d: the land the outposts claim;
//  - W5 142e7082 to 7fdb1e40, W6 1dc47ee2 to 5dbff72e: the painted world and the three views (outposts drawn elsewhere or not);
//  - B2 e22bf1cf to 1e789fb9: the save after a begin (its sites);
//  - W7 bb809d98 to 8df72347, W8 5693b9cf to d4fda0ad: the 3 days and the movers after 600 frames (the outposts, sorties, bands
//    turning off the holdings).
//  W1-W3 and the generator's sums held. Checked: with SALLY.on and BAND_KEEP.on false, W4, W5, W6 and B2 as above (the outposts
//  alone), W7 81dc7f72 and W8 92ff67d4)
// (re-recorded 2026-12-20, on purpose: the fire redrawn (the owner, 2026-12-20: "Can you redesign the fire effect to be more
//  realistic?"; engine/pieces.js PX.fireFlame, gfx/fire.js: 12 frames, coals, smoke, embers, the wind's lean). Drawing only:
//  W6 5dbff72e to 34c87caa (the camp fires in the three views). W1-W5, W7, W8 and B2 held)
// (W6 re-recorded 2026-12-21, on purpose, the owner: "Make quest giver appear on the map" (world/giverfigure.js): a holding's givers
//  stand by their trade's doors near it, so the first two spots (by Ashford, by day and night) show them: 34c87caa to 51398425
//  (ca1a3e72 7f791fb6 3d511ea1 653a2220 to 161f2a43 7457e726 723391cb 48a7cbb4; the third spot's as before). Checked: with GIVER_FIG.on
//  false W6 is 34c87caa. W1-W5, W7, W8 and B2 held)
// (W7, W8 re-recorded 2026-12-22, on purpose: what stands blocks what is drawn (the owner, 2026-12-22: "make sure buildings
//  obstacle is correctly apply to the models. The same goes for small objects"; world/march.js modelFooting, MARCH_FOOT head/low,
//  siteFooting, gfx/structures.js dressFooting): on the 2D map a part raised off the ground (a house on its plinth, a cart's bed)
//  now blocks, a site blocks its picture's own model, and the dressing by the houses (gardens, goods, benches) blocks, so the
//  marchers and the folk walk round them. Its values: W7 8df72347 to 62519339 (the 3 days), W8 d4fda0ad to 503b3bb0 (the movers
//  after 600 frames). W1-W6, B2 and the generator's sums held. Checked: the commit before (bbf3a113) gives 8df72347 and d4fda0ad;
//  then W7 62519339 to befd367d the same day: a centre's hull is drawn round the building alone (holdMain), its fountain, carts and
//  crates on footings of their own, so its square is open to walk; W8 and the rest held)
// (W7, W8 re-recorded 2026-12-22, on purpose: a walker is slowed by a hill only where the drawn land rises under him the way he goes
//  (the owner, 2026-12-22: "Make movement slow only when going up hills in incline but once it stabilizes then the speed should back
//  to normal"; world/map.js GRADE, riseAt, gradeMul, world.js treadRise): every band's pace on the hills and the highland changed (it
//  was the tile's slope class and the highland's factor, slow across their level ground), so where each stands after a time moved.
//  Its values: W7 befd367d to 97190cd4 (the 3 days), W8 503b3bb0 to 7c1f2783 (the movers after 600 frames). W1-W6, B2 and the
//  generator's sums held: the generator and the router's costs (slopeMulAt) are untouched. Checked: the commit before (d3866844)
//  gives befd367d and 503b3bb0)
// (W7, W8 re-recorded 2026-12-22, on purpose: a tree stops a walker at its trunk (the owner, 2026-12-22: "Make sure trees have small
//  collision"; world/march.js MARCH_FOOT.trunk, MarchArmy#treeStep, world/ground.js trunksNear). W6 paints the land where you stand,
//  so its trees stand: in W8's 600 frames your hero, alone, meets one at frame 118 and goes round it, not through it, so his place
//  after the walk moves, and the save three days on with it. Its values: W8 7c1f2783 to 5c958f89, W7 97190cd4 to 6d1925bc. W1-W6,
//  B2 and the generator's sums held. Checked: with MARCH_FOOT.trunk.on false, or its march false, all are as before)
// (W7, W8 re-recorded 2026-12-23, on purpose: an army's shared way looks ahead the way its guide goes, not the way the army faces
//  (the owner, 2026-12-23: "Fix the hero getting stuck beside the tent"; world/march.js MarchArmy#corridor). An army's face turns
//  slowly, so one sent off sharply to a side built its way with its goal taken for a point behind it; its men now take the way to
//  where it goes, and the armies marched man by man in the 600 frames stand elsewhere (W8), the save three days on with them (W7).
//  Its values: W8 5c958f89 to d33ad14d, W7 6d1925bc to d79ab2ea. W1-W6, B2 and the generator's sums held. Checked: with that one
//  line as it was (ahead by its face) and the rest of this work in (route.js routeSearch, trunkHold's nav, LotDoors.gap), all are
//  as before)
// (re-recorded 2026-12-24, on purpose, on Linux Chromium: the owner, 2026-12-24, "Recheck road textures. Recheck small streams/river
//  generation. Make it realistic streams that link to another water sources". worldgen.js genStreams, last of the generator, moves the flow
//  alone: no holding, road, river, camp, height or kind of ground (compared layer by layer on the show world: 319 tiles of flow, nothing else;
//  21 of 273 buildings, laid after it, stand elsewhere to keep off a new stream).
//  - W1 8ed84ea7 to 641b29dd: the tiles (the estates' tracks and yards beside those);
//  - W3 be75240a to c4284d66: the holdings (their lots); W4 dd8f6d5d to 1535fb25: the land claimed; W2 held;
//  - W5 7fdb1e40 to 435adebd, W6 51398425 to 2b53d592: the painted world and the three views (the roads' surface, the streams' bends, springs and banks);
//  - W7 d79ab2ea to 37bbf0a0, W8 d33ad14d to 47ed9868, B2 1e789fb9 to 9d067f71: the game played and saved on that world;
//  - the sums the generator makes (each world's flow): classic 51548fe9 to 73cda06e, Normal s1 9391ec19 to 2f5f4542, Normal s2 42501781 to 33bb674e, Normal s3 afd4e6e9 to c7797890, Large s1 dd93782c to c388b498.
//  Checked: with GEN_STREAM.passes 0 and all else of the batch in, only W5 and W6 differ from before (the look). Measured twice, the same.)
// (re-recorded 2026-12-24, on purpose: the owner, "Please fix this", at the board before a village hall's door. The Vale's and the
//  League's village centre (engine/build-vale.js village): its civic marker stands on the green, clear of the door and the windows, a
//  desert village's two jars by the wall. The look alone: W5 435adebd to 4adec7a5, W6 2b53d592 to eb2901e0; W1 to W4, W7, W8 and B2 held;
//  e60af7e0, with the marker before the door, gives both as before)
// (re-recorded 2026-12-24, on purpose: the owner, "Can you redesign the elves buildings?" (doc/BUILDINGS_DESIGN.md 2.6): the elves'
//  buildings in the painted world. The look alone: W5 4adec7a5 to 442cd060; W1 to W4, W6 to W8 and B2 held)
// (re-recorded 2026-12-25, on purpose: the owner, "Yes add it", to clipped hedges round some human gardens (gfx/structures.js
//  LOT_DRESS.clip). The look alone: W6 eb2901e0 to 57357991; W1 to W5, W7, W8 and B2 held; with clip 0 it is eb2901e0 again)
// (re-recorded 2026-12-25, on purpose: the owner, "recheck all the roads and path in towns, holdings ... make it connect to
//  structures", "City or high prospect holdings should have ... city roads or ground tiles like in stone or city pavement"
//  (gfx/worldways.js townWays, world/lots.js lotLanes; README "Streets, squares and paving by the place"). W5, W6: the holdings'
//  lanes, squares and walks painted, each people's paving, a road's stray tiles not painted (W6's first four views: 778d1e0a
//  b9b182d7 7a37b1dc d1e6f0bd to 88ebfe86 be1aa0b3 65ff225c ef591868; the last two as before). W7, W8, B2: a lane now runs to
//  every building's door and its ground is kept clear, so the trees and boulders that stood there, which bands walk round, are
//  gone: parties near a holding step otherwise and draw the shared Math.random in another order (W8), and with it what the save
//  holds after 3 days (W7) and after the second begin that follows them (B2). Checked: with the lanes' cleared ground as it was
//  (worldart.js artPlan laying the old lotLanes) W7, W8 and B2 hold and only W5 (e998f476) and W6 (f7c0e1d3) move. W1 to W4 and
//  the sums held. Were W5 442cd060, W6 57357991, W7 37bbf0a0, W8 47ed9868, B2 9d067f71)
// (W6 re-recorded 2026-12-25, on purpose: the owner, "make sure quest givers are correctly draw and in the correct location in the
//  map": a holding's givers stand off every door's tile and its guards' places, in the open where a building just south would
//  hide them (world/giverfigure.js spot, keep, hidden), and W6's first two spots draw holdings with givers in view, by day and
//  night: 88ebfe86 be1aa0b3 65ff225c ef591868 to 2862922a 57648764 5f39226f 0b1828ee; the last two views as before. W1 to W5,
//  W7, W8, B2 and the sums held. Were W6 c007d105)
// (W1, W3 to W8 and B2 re-recorded 2026-12-25, on purpose: the owner, "Make stable size more bigger and have realistic portions
//  and props used in stables. Same goes for farm or pasture" and "avoid placing camp fire above small streams (overlap), please
//  audit these kind of misplacement" (world/lots.js STABLE_YARD, ESTATE_LOT; data/world.js STREAM_KEEP; README "Bigger stables,
//  pastures and farms", "Nothing built or pitched on a small stream"). W3: every holding with a stable has its yard, a lot of 4
//  tiles more, its pasture a steading of 4 tiles, and the camps, lairs, caves and outposts that stood on a stream stand beside it.
//  W1, W4: the estates' tracks run to the bigger steadings' doors and the claims are reckoned over them. W5, W6: the yards,
//  steadings and moved places painted and drawn. W7, W8, B2: bands walk round the new buildings and set out from the moved
//  camps, so the shared Math.random is drawn in another order (W8), and with it the save after 3 days (W7) and after the second
//  begin (B2). W2 and the sums held. Were W1 641b29dd, W3 c4284d66, W4 1535fb25, W5 1acc2944, W6 1d2e1f56, W7 44be3913,
//  W8 a7eee5b7, B2 9e6fbb6a)
// (W1, W3 to W8 and B2 re-recorded 2026-12-28, on purpose, on Linux Chromium: the owner, "Is this the main gate? Make sure the main
//  gate is big enough and not blocked by environment or landscape" (world/mapplan.js MapPlan#rule, before, reseat, fores;
//  world/castleplan.js fair, front; world/ringroads.js; TOWN_WALL.approach; doc/CASTLE_LAYOUT_DESIGN.md "The way out of a main gate").
//  W1: the roads led to the gates that moved: Highmoor's main from its south wall, houses before it, to its east; Saltmere's two
//  west gates, 3 tiles apart, one; Brinewatch's off the rock; Granitegate's and Redspire's along their wall; Karn Hold's east one a
//  tile; six posterns. W3: no lot stands on the ground before a planned holding's gates, and the lots by the moved ways stand
//  otherwise. W4: the claims are reckoned over them. W5, W6: those roads and lots painted, the ground before each main gate bare,
//  the gates' wider fronts, banners and bridges drawn. W7, W8, B2: bands walk by the moved roads and gates, so the shared
//  Math.random is drawn in another order (W8), and with it the save after 3 days (W7) and after the second begin (B2). W2 and the
//  sums held. Were W1 00c106cd, W3 611717eb, W4 bfc4d126, W5 bcb666b0, W6 6caa1451, W7 29be100b, W8 c87d40c7, B2 226ab500)
// (W1, W3 to W8 and B2 re-recorded 2026-12-29, on purpose, on Linux Chromium: the owner, "Stables field or tracks is too small
//  right?": a stable's riding field (world/lots.js STABLE_YARD, lotStep, lotAshore; PX.MODEL_SIZES.clusters.stable 80, was 64;
//  gfx/stableyard3d.js; README "Bigger stables, pastures and farms"). W3: each of the 39 holdings with a stable has its yard on
//  a plot of 5 tiles, was 4, on level ground a tile off the water where there is some: 12 stand within a tile of where they
//  stood, 27 elsewhere by their holding; 666 lots, as before. W1: the roads and tracks led to them and round them: 312 tiles a
//  road's that were not or no more one, 225 of them within 3 tiles of a yard, where it stood or stands, the rest along the ways
//  that lead there (the estates' tracks 113, were 110); no other kind of tile changed. W4: the claims reckoned over them (32308
//  tiles, were 32263). W5, W6: the yards painted and drawn where they stand, all six of W6's views (cd3f369a 705de0e7 20569718
//  6a978d83 c3037113 bc1d0c86 to a93d1d48 8218e568 6e087c74 1be4c945 13648634 81d475d7). W7, W8, B2: bands walk round the yards
//  where they stand now, so the shared Math.random is drawn in another order (W8), and with it the save after 3 days (W7) and
//  after the second begin (B2). W2 and the sums held. Were W1 0f0d1678, W3 78a1afcd, W4 6f5b72a5, W5 2c411319, W6 91cd9cd9,
//  W7 af0b714f, W8 16437e39, B2 dfdb92b2)
// (W5 re-recorded 2026-12-31 (63dca741 to 69544881), on purpose: a hideout with no open ground for its cage, stash or lookout has it cut
//  into the woods (world/sites.js LAIR_SPREAD.find), so the trees are cleared and the ground worn there. W1-W4, W6-W8, B2 and the sums
//  held. Checked: with find [[6,false]] alone, 16 of 16 as before)
// (W1, W3-W8 and B2 re-recorded 2026-12-31, on purpose: three faults in the laying out of holdings put right (lots.js), W2, the deposits, as
//  before. W3: Gullhaven's lumber camp, which no track reached past its harbour, stands where one does (trackReach); Brinewatch's
//  stable, lumber camp and port and Karn Hold's farm and pasture stand where every new game puts them, not only the second (Layout#init
//  forgets what the last one's tracks reached); some 20 lots' fronts turn to the roads as they run once led round the walls
//  (Layout#face), and six that looked onto water or rock to a dry side (faceDry). W1: those works' tracks. W4: the claims reckoned over
//  them. W5, W6: they and their yards painted. W7, W8, B2: the save holds the lots; beasts and bands on ground no longer free elsewhere)
// (W7, W8 re-recorded 2026-12-31 (b506c359 to 5e27dd71, 73585291 to ab6ba688), on purpose: the way drawn is the way walked. Your hero
//  walks to the point clicked itself, stopping short by his army's front, not to a point short of it that moved as he turned
//  (march.js marchAim), and an army's guide is held back along its way for men who lag, not drawn off it (MARCH_MOVE.aside): W8's
//  places after 600 frames, and the save after them. W1-W6, B2 and the sums held; the ways remembered (router.js FoundWays) move none)
// (W7 re-recorded 2026-12-31 (5e27dd71 to d0c231a8), on purpose: no way cuts a bridge's deck corner aslant (map.js ledgeOk; the owner:
// "Character stuck at bridge corner"), so the movers that did take the end's own tile. With that one rule out, 5e27dd71 again)
// (W5 re-recorded 2027-01-01 (4041c7fa to 92193a1c), on purpose, drawn only: lily pads and reeds are back on the swamps' still water
//  (gfx/tileground.js, data/world.js pool.water; that alone 13da5185), and a brook's drawn end reaches the river it joins (gfx/worldways.js
//  joinRiver; that alone 2aa87ed3). W1-W4, W6-W8, B2 and the sums held)
// (W1, W3-W5, W7, W8 and B2 re-recorded 2027-01-02, on purpose: the owner, "Make sure barracks or military buildings have more area. For
//  example drill area with dummy target" and "Make sure the arena has its own building" (world/lots.js DRILL_YARD, ARENA_YARD). W3: a
//  drill ground at each of the 27 holdings that hire, an arena at each of the 10 with lists, castles among them now, and every later
//  lot's id. W1: the roads and tracks led to them and round them. W4: the claims reckoned over them. W5: they and their ways painted, a
//  road's turn round a lot's corner keeping off it (ringroads.js bends). W7, W8, B2: bands walk round them, so the shared Math.random
//  is drawn in another order, and the save holds the lots. W2 and the sums held. Checked: with both yards, the castles' lists and that
//  turn off from the start, all but W6 are as before. W6 is left as it was: it was off before this (9cfd429c, its cause not found; 34b85927 now).
//  Were W1 4237f172, W3 965311a4, W4 5baf0f19, W5 92193a1c, W7 d0c231a8, W8 ab6ba688, B2 0d3eb171)
// (W1, W3-W5, W7, W8 and B2 re-recorded 2027-01-02, on purpose: the owner, "Add jousting arena and add its mini game as well"
//  (world/lots.js TILT_YARD). W3: a tilt yard at the holdings with lists that have the room, no other plot moved. W1: the roads and
//  tracks round them. W4: the claims reckoned over them. W5: they and their ways painted. W7, W8, B2: bands walk round them, so the
//  shared Math.random is drawn in another order, and the save holds the lots. W2 and the sums held. Checked: with TILT_YARD off from
//  the start, all but W6 are as before (W6, left as it was, 34b85927 as before this; 5a68463b with the yards).
//  Were W1 09f6fbd7, W3 063f012c, W4 4173c7fe, W5 7387c17d, W7 1da7fb53, W8 d46c283b, B2 0b7bb039)
// (W5 re-recorded 2027-01-02, on purpose: the owner, "Also fix the square look terrain, textures" (gfx/worldways.js pavingStone,
//  data/world.js WORLD_WAYS.road.pave): paving painted as round stones that sink into the earth where it thins, not as square ones.
//  Drawing only: W1-W4, W7, W8, B2 and the sums held. W6, left as it was, reads f6d93bd6 with it, 5a68463b before. Were W5 edf24682)
const EXPECT={W1:'dab40d63',W2:'4a7a3193',W3:'ef01835e',W4:'848dfdf1',W5:'77dda515',W6:'366d61d0',W7:'4745da02',W8:'ee5a9341',B2:'f8773c94'};
// (W3, W5, W7, B2 re-recorded 2026-12-28 (de99e469 to 611717eb, 3f30dcc1 to bcb666b0, a9653bab to 29be100b, c706cca6 to 226ab500), on
//  purpose: the owner's "Go" to the flaws left. A castle's port is a harbour too (world/lots.js HARBOUR: a warehouse on its quay, a
//  trade ship moored by it), and Tidewatch's moat leaves dry the way on from its south postern's bridge, which came down in water
//  (world/mapplan.js MapPlan#ditch, TOWN_WALL.moat.shore). With those two alone off, the rest of the batch in, all sixteen held.)
// (W5, W6, W7 re-recorded 2026-12-28 (e0109475 to 3f30dcc1, e772c47f to 6caa1451, f6aa0c66 to a9653bab), on purpose: the owner,
//  "Ok check and fix". W5: a Karn hamlet's yard gate is 16 px wide, not 8 (engine/build-karn.js yard: the march shut it as a slit, its
//  hall met from outside its wall), so its painted wall differs. W6, W7: a centre's footing is each of its parts on its own outline,
//  not one hull round them all (world/march.js holdFooting, holdFill, holdCourts), so those who stand at its door and walk by it
//  stand and step elsewhere, and the week goes on from there. W6 and W7 took these values with the footing alone, before the gate;
//  the door's rule (LotDoors stand: at the door first) moved none. W1 to W4, W8, B2 and the sums held.)
// (W5, W6, W7, W8 re-recorded 2026-12-27 (0a8ffe92 to e0109475, 438ffb67 to e772c47f, a6772ae9 to f6aa0c66, 78dd5d85 to c87d40c7), on
//  purpose: the owner, "I still feel like the some castles or lord house buildings are only wide but depth is too short" and "Recheck
//  texture": keeps, citadels, forts' centres and halls reach farther back on their lots, with new stone, timber and thatch
//  (engine/build-*.js, engine/buildmodels.js), so the painted buildings differ (W5, W6) and their footings are deeper, so the walkers
//  near them step round and the week goes on from there (W7, W8). The world as made (W1 to W4), B2 and the sums held; the guards of a
//  lord at home and the camp of an army over its beds, added after, changed none.)
// (W6 re-recorded 2026-12-27 (b3f63531 to 438ffb67), on purpose: the owner, "Make sure that there also the guards at lords house or
//  castle": two men stand before the lord's door of Ashford's citadel and of Millbrook's village hall now, and their quest givers keep
//  off those places and the way in between them (world/giverfigure.js keep, GIVER_FIG.way): Ashford's steward and priest and
//  Millbrook's reeve and innkeeper stand elsewhere by the door, in the first two spots' views by day and by night (5ba5e727 65800277 d0cc3dd7
//  bc65f9c7). The third spot's pictures, every other value and the sums held.)
// (W7 re-recorded 2026-12-27 (734bd465 to a6772ae9), on purpose: the owner, "Make sure there's a guard defends gates etc." and "Make
//  sure all units not clipping with walls etc.": an outpost's sentries keep out of its hut and tower, in file where a wall leaves no
//  room (world/outposts.js OutpostWatch.knot). The two saves differ in the place and steps of two men alone, at Wardenhall's iron
//  diggings, one of whom stood in its hut. Every other value and the sums held.)
// (W1, W3 to W8 and B2 re-recorded 2026-12-26, on purpose: the owner, "Re design wall styles a variations. Are threre a circle?" and
//  "Also wall textures" (doc/BUILDINGS_DESIGN.md 2.14). The curved corners alone (world/mapplan.js MapPlan#curve): with them off
//  (TOWN_WALL.turn.of empty), the new wall styles and masonry in, all sixteen held. 12 of this world's rings curve; a curve shuts other
//  tiles than the corner it stands in place of.
//  W1 (1d3ae8e8 to 00c106cd): roads and tracks led round the curves: 176 tiles of 143360 (87 more road, 89 no longer).
//  W3 (9f97a13b to de99e469): one lot of Coldmarch's stands elsewhere; every other holding's as they were.
//  W4 (9b79a602 to bfc4d126): the claims reckoned along those roads: 51 tiles.
//  W5 (a8ea61db to 0a8ffe92), W6 (1932cfc4 to b3f63531): the roads, the ground under the curves and Coldmarch's lot painted, the
//   curves drawn.
//  W7 (dabf32a0 to 734bd465), W8 (ced2674c to 78dd5d85), B2 (02b3e9c9 to c706cca6): bands walk those roads and round those walls, so
//   the shared Math.random is drawn in another order (W8), and with it the saves after 3 days and after the second begin; the lot
//   is in both saves.
//  W2 and the sums held.)
// (W5 and W6 re-recorded 2026-12-26, on purpose: the owner, "Redesign the castles buildings and structure since current castle looks
//  so flat" (doc/BUILDINGS_DESIGN.md 2.13). W5 (02677dd4 to a8ea61db): the new keeps' and citadels' yards painted under them. W6
//  (fb5ed3a3 to 1932cfc4): their models, and walls, towers and gates as tall as data/defences.js now has them. The band kept clear of
//  trees over a wall's picture (TOWN_WALL.rise) moved neither: with its old 20 and 52 px both are the same. W1 to W4, W7, W8, B2 and
//  the sums held: drawing only)
// (W1, W3 to W8 and B2 re-recorded 2026-12-26, on purpose: the owner, "Ok" to "place windmills and watermills in the world (windmills
//  at farm villages, watermills at river villages), and fix the watermill's wheel so it hangs on the mill's wall" (world/lots.js
//  MILL_LOT, Layout#mill; doc/BUILDINGS_DESIGN.md 2.12; README "Mills in the world"). Measured with the mills off and on in one
//  page (MILL_LOT.on): off, W1 is f30c427c as before and no lot stands elsewhere; on, 24 farming villages and hamlets have a mill
//  and no other lot moved (the mills are laid once every holding's houses and works stand, before the tracks).
//  W3 (9e82c696 to 9f97a13b): the 24 mill lots, and the ids of the small things laid after them.
//  W1 (f30c427c to 1d3ae8e8): Greywell's windmill stands where the track to one of its works ran; the track runs round it (18
//   tiles of track off, 11 on). Nothing else: climate and every other tile as they were.
//  W4 (9eca8ee9 to 9b79a602): the claims reckoned along that track: 17 tiles at Greywell.
//  W5 (0bacaa6d to 02677dd4), W6 (d593e2d9 to fb5ed3a3): the mills' yards painted, their models drawn, Greywell's track.
//  W7 (db494056 to dabf32a0), W8 (588b5dd5 to ced2674c), B2 (f4226240 to 02b3e9c9): the mills are in the save, and bands walk
//   round them, so the shared Math.random is drawn in another order (W8), and with it the saves after 3 days and after the
//   second begin.
//  W2 and the sums held.)
// (W5, W6, W7, W8 and B2 re-recorded 2026-12-26, on purpose, the owner's "Go for ruins, League citadel, dwarf houses, landmarks and
//  shared shapes" (doc/BUILDINGS_DESIGN.md 2.10). W1 to W4 held. Split by a run with the ruins' new placing off (world/sites.js,
//  data/world.js and gfx/worldart.js as they were, every new model in), which gave W5 68a8898c and W6, W7, W8 and B2 all held:
//  W5 (f7452ad6 to 0bacaa6d): the painted world. Two things: the yards painted under the new models that stand in holdings, on
//   other footprints (68a8898c in the split run; the Clans' cottage and forge for sure, W5 moved with their plans, the League's
//   granary, lumber shed, mine head and crane may add to it); and each ruin's worn ground and the trees cleared from inside its
//   walls (RUIN_YARD), on its new spot.
//  W6 (97368125 to d593e2d9): the drawn views. Ruins alone (it held in the split run): a ruin is 64 px in its name's form and stands
//   on open ground with nothing built under it (Ruins.clear, RUIN_FOOT), so the ruins in these views moved and are drawn anew.
//  W7 (ffaf7e38 to db494056), W8 (411ea1d0 to 588b5dd5), B2 (d7e13085 to f4226240): the save after three days, every party's place
//   and the save after the second begin. Ruins alone (all three held in the split run): the ruins' new spots are in the save, and
//   the bands that keep to them or pass them walk from other places.)
// (W3, W5, W7 and B2 re-recorded 2026-12-26, on purpose, the owner's "Go" on five redesigns (doc/BUILDINGS_DESIGN.md 2.9: the orcs'
//  seats, taller towers, the elves' fort wall and watchtower, outposts as fenced posts, harbours) and "Check tower and watch tower
//  size make sure structure can bee climbed or access". Split by a run with the harbours off (HARBOUR.kinds empty), which gave W3
//  6dc58718 and B2 dc9e2099 (both held), W5 5a4d3b2c, W7 d2437080:
//  W3 (6dc58718 to 9e82c696): the holdings' lots. A city's or a town's port lot is a warehouse behind a stone quay, not a fisher's
//   hut (world/lots.js HARBOUR, estateTypes): the one such port, Elderglen's. Nothing else in a lot changed.
//  B2 (dc9e2099 to d7e13085): the save straight after begin holds the same lots: Elderglen's port lot alone.
//  W5 (34e3cce4 to f7452ad6): the painted world holds each lot's ground kept clear of where its building's picture stands. The
//   redrawn pictures stand otherwise (5a4d3b2c with the harbours off: the orcs' keep and citadel, every people's fort centre with
//   its new towers), and Elderglen's warehouse stands where its hut did (to f7452ad6).
//  W7 (afba66ee to ffaf7e38): the save after three days. With the harbours off it moves too (d2437080): those who walk to and round
//   the redrawn buildings, whose doors and obstacles are their models', stand elsewhere three days on (which of them was not split
//   further); then Elderglen's lot as in B2.
//  W1, W2, W4, W6 (no redrawn building at its three spots) and W8 (600 frames) held)
// (W5 and W6 re-recorded 2026-12-26, on purpose, the owner's "Can you add more variations of roof windows, doors etc to the structures
//  for each theme, races, cultures? So it can be used for combinations": a building takes one of its people's three windows and one
//  of its three doors, and another shape for its ridged roof (a half hip, a gablet, a stepped gable), each from its own dice
//  (engine/buildmodels.js Detail#kind, Detail#top; look.detail.kinds, tops; tests/buildparts.js). W6: the buildings' pictures differ
//  at the first two spots, by day and night (a3cd77e2 7b8098a3 95b2274f 4cd74341 to f03f5a6e aadf9a54 648316e7 3ea062bf); the
//  third (0f7c7055 1f35c463) holds. W5: the painted world holds each lot's ground with its snow, kept clear of where its
//  building's picture stands; a roof of another shape stands a few pixels otherwise, so of the 285 lots three of Karn's differ, by a
//  pixel of ground at Ironhold's stable and a few of snow by Dunvein's pasture and Karngate's yard (measured lot by lot, with kinds
//  and tops off and on: no lot's scale, door or ground otherwise; a building is fitted as with its plain roof, engine/model.js
//  plainRoofs). Draw-side only: W1-W4, W7, W8, B2 and the sums hold. Were W5 f81dde90, W6 40d0549c)
// (W6 re-recorded 2026-12-25, on purpose, the owner's "Make sure building's props are maych with the building theme, like military
//  barrack should have different theme": what the map draws by a building follows its trade (gfx/structures.js LOT_DRESS.theme,
//  lotTrade, dressTrade): a barracks and a stable, houses' lots, lose their flower garden or bench for piled pikes, shields and a
//  chest, or hay and a trough (nothing where no tile by their side is free, and a tile so freed may take a neighbour's garden); a
//  smithy's pile is coal and iron, a brewery's casks, a granary's sacks. So the pictures by those buildings differ where W6 looks:
//  the first two spots, by day and night (eb66c3a2 037b83da 86b9f758 41e3fd9d to a3cd77e2 7b8098a3 95b2274f 4cd74341); the third
//  (0f7c7055 1f35c463) holds. Measured: with LOT_DRESS.theme {} this suite holds, 16 of 16 (W6 d5a22a0a, all six spots). Draw-side
//  only: W1-W5, W7, W8, B2 and the sums hold. Was W6 d5a22a0a)
// (W7, W8 re-recorded 2026-12-25, on purpose, the owner's "Yes, bring the single walkers onto the same list": whoever walks alone
//  within FOOT_WALK.near (640) px of you goes round what stands on the one list of footings (world/footgrid.js FootWalk, asked by
//  world.js walk; a holding's people by streets that cost more where a thing stands, townfolk.js TownWalk), so in W8's 600 frames
//  the workers, herds and townsfolk round you stand elsewhere and the shared Math.random is drawn in another order, and with it
//  what the save holds after 3 days (W7). With FOOT_WALK.on false both hold, and all nine and the sums (measured: this suite run
//  so, 16 of 16). W1-W6, B2 and the sums hold. Were W7 2f1a6030, W8 832da216. W8 once more the same day: one standing in a thing
//  his goal is not in goes out of it by the nearest way first (FootWalk.out: a worker from his door), so those workers stand
//  elsewhere after the 600 frames; W7 held. Was W8 8616542c)
// (W7, W8 re-recorded 2026-11-21, on purpose, the owner's "I still get lag my phone": the far parties, caravans and ships think every
//  12th frame with 12x d, not every 4th (worldobject.js WORLD_LOD.farEvery), so the far ones step on other frames and draw the
//  shared Math.random in another order, which moves parties (W8) and what the save holds after 3 days (W7). With farEvery 4 both hold
//  (measured); the route tables' new search (router.js wayEdges), the wide grid box and folkNear change neither. W6 fails as on the
//  untouched tree (42fcc344: the stealth eye, re-recorded below). W1-W5, B2 and the sums hold. Were
//  W7 5c44bdb4, W8 5466914a)
// (W6 re-recorded 2026-11-21, on purpose, the owner's "check why one of the house roof seem flat": Vale's townhouse's roof rises 9
//  over its 8 px half span either way it lies (engine/build-vale.js look.townRise; it rose 6 along its front, 8 gable to the
//  street), and W6 draws a holding with townhouses in it. W1-W5, W7, W8, B2 and the sums hold. Were W6 d974d304)
// (W5, W6 re-recorded 2026-11-21, on purpose, the owner's "Why dont you make a stairs based on the height that player have to go up?
//  For those bridges": the road is no longer raised on a fill to a bridge's deck within 28 px of its ends (data/world.js
//  WORLD_WAYS.bridge.fill 0), the bank painted as it lies and the bridge down to it by stairs, so the painted ground by every
//  bridge differs (W5); W6 draws that ground, and with it the hails' marks at one scale (the "!" in a square, the edge's arcs a
//  fine px: worldui.js) and a bridge's shadow cast by its height: after those two alone it was a56c5f43 (measured), with the
//  stairs d974d304. W1-W4, W7, W8, B2 and the sums hold. Were W5 dad150d3, W6 6c01e664)
// (W6 re-recorded 2026-11-21, on purpose, the owner's "Recheck encounter and ui icons whether they are scale correctly": your stealth
//  eye, which W6 draws over your men, is painted at its drawn size in device px and laid one px to one (render.js devPic, putDev), not
//  a 72 px picture shrunk at every draw (tests/pixels.js failed on it), so its px differ; the minimap's rim the same. Measured twice,
//  on the fork's tree and merged: 6c01e664. W1-W5, W7, W8, B2 and the sums hold. Were W6 42fcc344)
// (W6 re-recorded 2026-11-21, on purpose, the owner's "that weird grey line" (163c1df): your stealth eye shut is now a closed lid
//  and four lashes (ui/icons.js uiIndicator), not a lens 4 deep, and W6 draws your men with others about, their eye shut over them.
//  Bisected: f17f8e7 gives 8248ed12, 163c1df 42fcc344; the grass's half rate (dd7540f) holds it. Were W6 8248ed12)
// (W6 re-recorded 2026-11-20, on purpose, the owner's "The grasses should shake only the one that touch unit" (the wind's sway
//  kept): a clump bends only under a man's own footprint (data/world.js WORLD_FLORA.grass touch, worldterrain.js grassFeet), 1 clump
//  under a man's foot where 4 bent, 2 under a rider's where 8; W6 draws the land with your men standing in its grass. The rest hold.
//  Were W6 fb9bd4c5)
// (W1, W3-W8, B2 re-recorded 2026-11-19, on purpose, the owner's "Buildings should not be spawn at the edge of hills": lots, sites
//  placed in play and outposts off a hill's edge by a cost, a bandits' camp by one nudged to a clear spot near, its tiles opened
//  (data/world.js EDGE_PLACE, holding.js campOffEdge), a moving camp never back onto its own spot (encampments.js); W2 and the
//  generator's sums hold, the made world's tiles as they were. Were: W1 2fc54212, W3 e7fea2d6, W4 2e253f27, W5 e9f4056f, W6 fd6aba67, W7
//  7eb11ba5, W8 1c2960d1, B2 05b4d278)
// (G5, G6 re-recorded 2026-10-22, on purpose, the owner's fourth play-test (agent N: gfx/worldart.js, engine/worldnature.js): the
//  grass's hills shaded lighter (what read as swamp) and running on under the roads, their palette and a wood's floor by the
//  climates' covers (PX.WN_BLEND), the trees across a climate's edge an ecotone (PX.WN_ECO, ecoLean), a road's colour blended
//  across it (roadPal), brooks crossing roads (PX.WN_XING), a bridge's abutments no wider than its deck, the shore's sand or mud by
//  the nearest water that is no bridge's, worn ground, bank stones and trees never on the water as drawn. G6 moved at all three
//  spots by day and night (to 5b3cd6fd 7a7efab9 a746a887 77d5c809 1c7f7e1b ccf23d61). Checked: with those two files as at f97112f
//  G5 and G6 are as before. Was G5 00f1be5d, G6 7c2e1e64; G1-G4, G7, G8, GB2 and the sums unchanged)
// (all nine re-recorded 2026-10-22, on purpose, the owner's fourth play-test (agent O: "ensure that the biomes are big enough"):
//  stage 3 smooths the temperature and the low ground before its cuts and then tidies the climates (worldgen.js GEN_CLIMATE blur,
//  strip, minArea; genClimTidy: no strip, no 1-tile neck, no piece under 400 tiles but an isle's or a classic holding's home), so
//  the classic world's climates move (G1), and with them what reads them: the deposits (G2), the forests, the holdings' notes,
//  prices and lots (G3), the land claimed (G4), the painted world (G5), the third view by day and night (G6: 68c9f1ec b80d326c to
//  3d988fcc 1e801a73; the first two as before), the three days (G7), the 600 frames (G8) and the save after begin (GB2).
//  Checked: with the tidying off (GEN_CLIMATE blur n 0 and low [2, 0], strip 0, minArea 0) all nine are as before; the rivers'
//  new rule (every brook ends in water: genRiverCheck) moves nothing, no world needing a retry for it. Were G1 81ce84b1, G2
//  5df96192, G3 ca3464b3, G4 3ffcfb90, G5 00f1be5d, G6 7c2e1e64, G7 e73ec214, G8 7afe2f79, GB2 65d5ff21)
// (the random presets' sums re-recorded 2026-10-22, on purpose, Phase 2b: the owner's "the holdings seem a bit too much": Normal
//  27 holdings by default (was 37), Large 40 (was 55), so their settings (in the sum) and placement change; with them two clamps
//  of stage 7 the fewer holdings needed (worldplace.js): a port only on the open sea (placeOpen: a strait a road bridged had left
//  Normal s1's Fernmere on a lake) and each realm's land within 24% of the mean as placed (PLACE.even; the roads moved Normal
//  redwater's to 38%). Checked by putting back 37 / 55 holdings, the old port rule and 30% at stage 7: all four as before, and the
//  classic world unchanged throughout. Were Normal s1 128cfb7e, s2 2b581da4, s3 c38ac906, Large s1 5af09941)
// (all five re-recorded 2026-10-22, on purpose, the owner's play-test 2 (agent K): the road builder's new rule (roads in at the gate,
//  from in front; lines' end legs kept off water: G1 above). Checked: with worldplace.js as at cbc36ad all five as before. Were
//  classic 7333836c, Normal s1 103bc267, s2 bf4d8d77, s3 23d160c1, Large s1 ab0227f1)
// (all five re-recorded 2026-10-22, on purpose, the owner's fourth play-test (agent O): the climates tidied (GEN_CLIMATE: G1-G8
//  above), the climate layer of every generated world, and what follows it. Checked the same way: with the tidying off all five
//  as before. Were classic e9ff637f, Normal s1 edfd56e4, s2 fdb0fae4, s3 28976823, Large s1 7df7120f)
// (all five re-recorded 2026-10-22, on purpose, the owner's play-test 3 (agent M): the holdings' crossings and the bridges' tracks
//  (G1 above). Checked: with both off and router.js's river legs as they were all five as before. Were classic e9ff637f, Normal s1
//  edfd56e4, s2 fdb0fae4, s3 28976823, Large s1 7df7120f)
// (all five measured together 2026-10-22 at the merge of agents O and M (G1 above). Were classic 2eb1e165, Normal s1 d934ba19, s2
//  bd7c17d3, s3 746d0808, Large s1 0f0a9fa1)
// (all five re-recorded 2026-10-22, on purpose, the clearings of agent S (worldplace.js placeClear: a holding in the woods, forest
//  opened round it as stage 8 begins, so the kind layer moves). Checked: with placeClear off all five as before. Were classic
//  e9407a0b, Normal s1 d3fe6e28, s2 db154067, s3 5d075e09, Large s1 631760e5)
// (all five re-recorded 2026-10-22, on purpose, the owner's fifth play-test (agent R: G1 above): every generated world's rivers,
//  brooks, terminal lakes, springs, ponds and oases, and what placement makes of them. Checked the same way: with those rules off
//  all five as before, the navigable fix moving none. Were classic e9407a0b, Normal s1 d3fe6e28, s2 db154067, s3 5d075e09, Large
//  s1 631760e5)
// (all five measured together 2026-10-22 at the merge of agents S and R, as G1-G8 above)
// (all five measured together 2026-10-22 at the merge of agents R (the generator's water: no desert rain, terminal lakes, springs, ponds and oases), S (estate tracks, forest clearings, estates farther out, oases drawing holdings, stage 7 regrown, roads round ponds) and U (the camps grown with the land, port piers preferring the sea) on main 880b6e7; each agent proved its own rules off give the values before)
// (all five re-recorded 2026-10-23, on purpose, the owner's play-test of 2026-10-22 (agent GP, W1-W8 above): every generated
//  world's kinds tidied, its brooks cut back from the holdings, its centres on dry ground and its ports on harbour water. Checked the
//  same way: with those rules off all five as before. Were classic f9503f0b, Normal s1 1909f780, s2 f9df3b16, s3 0eb8d0bf, Large s1
//  4e80c5cb)
// (classic and Normal s1-s3 re-recorded 2026-10-23, on purpose, stage 3 of the building redesign (W1-W8 above): a village's clearing
//  of 110 tiles (PLACE_CLEAR, was 80) for its 64 px centre. Checked: with it back at 80 all five as before (Large s1 never moved).
//  Were classic efa9e400, Normal s1 f9e8cbcf, s2 be89157c, s3 5d829885)
// (all five re-recorded 2026-10-30, on purpose: the woods' glades, GEN_GLADE; the generator's stages before 9b as before)
// (all five re-recorded 2026-11-05, on purpose: the hamlets, the generator's stage 7b (worldplace.js genHamlets), at Normal in
//  every preset and the classic world. Checked: with the Hamlets setting None the generator makes what it made before them (Normal s1
//  at None 1a9d3280 on 244e94c, before the hamlets, and now; the setting is part of the sum, so None is not the old Normal's value).
//  Were classic c2e6ebf4, Normal s1 7de4f831, s2 994d7cb0, s3 d0b32a24, Large s1 03a19dc7)
// (all five re-recorded 2026-11-06, on purpose: the forts (above). Proof: no forts gives all five again. Were classic 313f5680,
//  Normal s1 c05c2a0b, s2 71336fed, s3 88b17161, Large s1 66607a42)
// (all five re-recorded 2026-11-14, on purpose: the holdings spread out (W1-W8 above). Proof: the old gaps give all five again.
//  Were classic 376eb788, Normal s1 0620ac51, Normal s2 8d537d0c, Normal s3 3c103cb4, Large s1 1a0f554e)
// (classic, Normal s1, Normal s3, Large s1 re-recorded 2026-11-15, on purpose: the fords by towns built bridges (W1-W8 above; Normal s2 has
//  none such). Proof: PLACE.fordTown 0 gives them again. Were classic 759ca6f8, Normal s1 2d3eb194, Normal s3 175fcc04, Large s1 3b4ad7bf)
// (all five re-recorded 2026-11-17, on purpose: the lab's generator (6bceba2 through a250c0a: W1-W8 above) makes every world
//  anew; Normal s1-s3 and Large s1 are the same before this round (40efd91^) and now. The classic world moved again with its land
//  hints back (c630feb: genLandHints; was b5072aae before it). Were classic 88f2e7f8, Normal s1 69fdd482, s2 812260ff, s3 4638513a,
//  Large s1 127d2d4d)
// (classic re-recorded 2026-11-17 again, on purpose: its peaks and great river back (7570e2c: W1-W8 above); the random presets'
//  sums hold, the hints the classic world's alone. Was classic 943ffc16)
// (all re-recorded 2026-11-27, on purpose: the holdings halved and every kind on the map (EXPECT above); the classic world's own 37
//  as designed, its hamlets halved. Were classic cddc33f6, Normal s1 91cae7e6, s2 3fd4482d, s3 43cecd26, Large s1 37ce35ca)
// (Normal s1, s2, s3 and Large s1 re-recorded 2026-11-28, on purpose: the owner, "I mean each holding should not too close to each
//  other, make holding like town, city more spread": a world's holdings are placed as far apart as its land takes, up to twice the
//  spacing table (worldplace.js PLACE_WIDE), so every generated world's holdings, and the roads, land and hamlets that follow them,
//  stand elsewhere. Were 33d414fc, 3616ea63, 145e56de, c4701fb1. The Classic world is placed as it was (its widening 1): its sum
//  and W1 to W8 and B2 above held)
// (Normal s1, s2, s3 and Large s1 re-recorded 2026-11-29, on purpose: the owner, of a long bridge laid along a lake's shore at a
//  river's mouth, "Bridge should not build Like this and the generation still buggy": in a generated world a road crosses a
//  river only where there is land past both banks, and never at a river's mouth (worldplace.js placeAcrossAt, F.mouthy, PLACE.mouth;
//  tests/bridgeplace.js), so its roads and bridges, and the land and hamlets that follow them, stand elsewhere. Were 1c0f9110,
//  2d3780a7, 122aa4ac, c718813e. The Classic world is built as it was (F.strict off for it): its sum, W1 to W4, W6 to W8 and B2
//  above held. W5 alone moved with that work, e8d112b5 to 1059198a on Linux Chromium: a bridge's two end tiles hold the shore as
//  a building's do (gfx/worldterrain.js heldT, WM.xEnds: its abutments stood in the water where the shore's curve cut their tile),
//  so the painted water's edge at each bridge's ends differs; W6's three spots show no bridge end)
// (W6 moved 2026-11-29 again, on purpose, 142d43cb to f03d4672 on Linux Chromium, all six pictures: the owner, "Do you really fix
//  the unit touching grass?": the grass over a walker's feet is cut to his own legs and kept out of the box the depth pass takes
//  for his body (gfx/worldterrain.js grassOver; tests/grasswalk.js), so the px by every figure in those pictures differ: no grass
//  laid over his neighbours, nothing beside him put back over it. Nothing else moved: W1-W5, W7, W8, B2 and the sums held)
// (W6 moved 2026-11-29 once more, on purpose, f03d4672 to d3edbab5 on Linux Chromium, three of its six pictures (those taken in
//  moving air): the owner, "make sure grass sway with the wind directions, and less sway when there no wind": a clump leans
//  downwind or stands upright, never against the wind, and fewer lean in light air (gfx/wind.js Wind.grassLean; data/weather.js
//  WIND.grass sway, gust; tests/wind.js), so the grass in those pictures stands otherwise. Nothing else moved: W1-W5, W7, W8, B2
//  and the sums held)
// (W5 and W6 moved 2026-11-29, on purpose, 1059198a to 5dce3faa and d3edbab5 to 5ed1cb6d on Linux Chromium (all six of W6's
//  pictures): the owner, "Can you make the edge more outstanding? Or should we have shadow system?": the land's edges painted
//  stronger (its lip, its foot, the crest of an unseen face: WORLD_TERRAIN.edge, rim) and high ground's shade on the ground beside
//  it (WORLD_TERRAIN.cast; gfx/worldterrain.js terrainChunk; tests/landshade.js); the levels' window wider west and north for it,
//  so a chunk's steps by its edges are evened over the same ground as its neighbour's. The painted land only: W1-W4, W7, W8, B2
//  and the sums held)
// (W5 and W6 moved 2026-11-29, on purpose, 5dce3faa to 200ea792 and 5ed1cb6d to fafcbd21 on Linux Chromium: the owner, "Water color
//  seems to have a sharp cut, can you make them blend more together", "Recheck water flow effect, right now it looks weird" and
//  "Can we make the bridge have the center that has no stair". The painted water where two waters meet (a lake's shallows no
//  longer along a big river's water, a brook's pale wedge out in a big river gone, a ford a track was laid over painted a ford:
//  gfx/worldterrain.js DLR, ownSeg, fordTile, terDepthField; WORLD_TERRAIN.water.mouth, up; tests/waterblend.js): W5 and W6. The
//  streaks on a big river fewer, shorter and fainter (WORLD_WAYS.river.flow.ink, wide.on, wide.len) and a bridge's cart way
//  (gfx/worldways.js bridgeSlope; tests/bridgeroads.js), both drawn over the painted land: W6 only (663a5826 with the streaks 9 px
//  long, fafcbd21 at 11). The generator untouched: W1-W4, W7, W8, B2 and the sums held)
// (W6 moved 2026-11-30, on purpose, fafcbd21 to a7163273 on Linux Chromium (its pictures by day and night): the owner, "The night
//  seems not dark enough" (the night multiplied toward a deep blue: data/weather.js NIGHT_SKY), "fix bandit lair flag to match with
//  new flag looks" (a site's flag the parties' pole banner, a lair's in its band's colour: world/sites.js), "fix the units armor to
//  look more like armor" (mail's rings, plate's polish and pauldrons, the side's colour on the cloth under them: gfx/dollfigs.js,
//  engine/doll.js), the leaves' shapes and the spotted marks (gfx/wind.js, render.js AlertMarks), all drawn only. W1-W5, W7, W8,
//  B2 and the sums held)
// (W6 moved 2026-11-30 again, on purpose, a7163273 to 34dd5bb4 on Linux Chromium (its pictures): the owner, "Shield should not
//  always blue" (an equipped shield's face its item's colour: gfx/figures.js ShieldGear), "Why heroe alway wears orange bottom?"
//  (greaves, boots and gauntlets drawn, plain dark trousers: gfx/dollfigs.js), and the gear rebalanced with its sets (the
//  characters' numbers: data/gear.js). W1-W5, W7, W8, B2 and the sums held)
// (W6 moved 2026-11-30 again, 34dd5bb4 to fe319b58 on Linux Chromium, at the weapon tiers (9a60247; bisected: unchanged at 208cd96,
//  20f662f and e8fbf2c): its six pictures differ only where two resting deer by your party lie (135, 19 and 39 px), the same deer
//  placed elsewhere; that commit draws no untempered weapon differently and adds no Math.random, so it is the frame's order of its
//  random draws, not a look. Nothing since moved it (the armour and weapon cards, barding, the carcass outline, the ground in front:
//  fe319b58 at 9a60247, 8a238f7 and 5743451). W1-W5, W7, W8, B2 and the sums held)
// (W6 moved 2026-11-30 again, on purpose, fe319b58 to 7eb24a18 on Linux Chromium: the owner, "Make night lighting across the world"
//  (gfx/nightlights.js, NIGHT_LIGHTS): the first and the second spots' night frames lie by a holding, its windows, lanterns and braziers
//  lit now (754834dc to 62e30f56, 0bfa35d3 to af671be1); the day frames and the third night unchanged, drawing only. W1-W5, W7, W8, B2
//  and the sums held)
// (W7 and W8 moved 2026-12-02, on purpose, not re-recorded: the owner, "Make wildlife also tired from running away". A herd away
//  from you thinks every few frames and ran that many frames' way in one step, spending one frame's wind: it now spends them all
//  (world/exertion.js EscapeStamina.run secs, world/critters.js HERD_MIND), and its bolt after a hunt spends too, so game fleeing
//  a band away from you tires and stops sooner: the save's herds and the movers' places. On Linux Chromium W7 a8544ad2 to 3a07ff92,
//  W8 d24a5ce7 to 74e9c410; W1-W6 and B2 held. To be measured again on the owner's PC)
// (W6 and the generated worlds' sums moved 2026-12-02, on purpose, not re-recorded: the owner, 2026-12-01, "Fix bridge generation,
//  avoid using stair bridge ... the bridge require same level land to be no stair, or going to higher one will require stair", "Also
//  bridge like in attached picture is also not allow, it's over kill". On a generated world a crossing is laid only straight across
//  to the nearest land, its banks within a level (world/worldplace.js placeShort, placeRise, PLACE.stair, PLACE_ROAD.xing.stair), so
//  its bridges, roads and the land by them move: Normal s1 d13b56ff to 3eed5d9b, s2 00c4e252 to b387069b, s3 ac5b694b to 80d2c2af,
//  Large s1 ce16e24d to 98fd3882; the classic world's crossings as they were (F.strict): its sum held. A deck drawn at its higher
//  bank's level, not 1.4 levels over its water (gfx/worldways.js bridgeDeck), its run-on and slant (bridgePic, waysOf): W6's first two
//  spots by day and night, by Ashford's river and its bridges, on Linux Chromium 0fa392ed f8ef4f6f 144f02e9 5522b51f to 526d0ac2
//  c7847099 12eb5e36 db3c4a4e (W6 5e6dcaa8 to 28447f9f); its third spot as before. W1-W5, W7, W8 and B2 held (W5 200ea792 here
//  before and after: the bridges are their own layer, not painted into the ground). To be measured again on the owner's PC)
// (the five sums re-recorded 2026-12-05, on purpose, with the owner's leave ("Ok"), on Linux Chromium: crossings kept apart (babc4ed,
//  the note over EXPECT): the classic world's ae8faef9 to 5c49c20d. The four generated ones had moved before and were left (the
//  2026-12-02 note above: the short, level crossings; Normal s1 d13b56ff to 3eed5d9b, and on since), so their records were three
//  changes old; recorded now as they stand: Normal s1 3e95db87, s2 9d43a663, s3 31b7aab0, Large s1 7dda4922)
// (the four generated sums re-recorded 2026-12-07, on purpose, with the same leave, on Linux Chromium: a generated world's holdings
//  stand on one bank (4ba5d98, 2026-12-06: worldplace.js placeBank; the classic seed keeps its anchors, so its sum held), left
//  unrecorded since: Normal s1 3e95db87 to 44a7d238, s2 9d43a663 to ad32eed8, s3 31b7aab0 to cc38dbe3, Large s1 7dda4922 to
//  faee4814. The walls' roads (the note over EXPECT) move none of them: the same four with the roads led and not led, a sum being
//  taken before a holding is laid out)
// (the five sums re-recorded 2026-12-08, on purpose, with the leave in the note over EXPECT, on Linux Chromium: the mountains
//  (world/worldgen.js genMassif, GEN_MOUNT on) lay a massif on every world the generator makes, the classic seed's too: classic
//  5c49c20d to e87696de, Normal s1 44a7d238 to 48874c93, s2 ad32eed8 to 518cbd1b, s3 cc38dbe3 to 6290ccbd, Large s1 faee4814 to
//  6f9063af. Measured twice, the same, and the same with the battle files as at the last re-record)
// (the five sums re-recorded 2026-12-09, on purpose, with the leave in the note over EXPECT, on Linux Chromium: castles and forts
//  move to ground with their backs to the cover (world/worldplace.js placeStrongAll) on every world the generator makes: classic
//  e87696de to fc4adabc, Normal s1 48874c93 to e4081e8d, s2 518cbd1b to 36d9bdb3, s3 6290ccbd to e74a73d3, Large s1 6f9063af to
//  fa2945f6. Measured twice, the same, and as before with the cover off)
// (the five sums re-recorded 2026-12-10, on purpose, with the leave in the note over EXPECT, on Linux Chromium: walled holdings
//  stand where their rings' room is dry (world/worldplace.js PLACE_DRY) and camps keep further off them, on every world the
//  generator makes: classic fc4adabc to 55ee02aa, Normal s1 e4081e8d to 80302d6e, Normal s2 36d9bdb3 to 9f25f7e0, Normal s3
//  e74a73d3 to fd6c303e, Large s1 fa2945f6 to 23e50f08. Measured twice, the same, and as before with PLACE_DRY.on false)
// (re-recorded 2026-12-12: levels in the land, the note over EXPECT)
// (re-recorded 2026-12-24: the streams as one net, the note over EXPECT)
// (re-recorded 2026-12-28, on purpose: the owner, "Do we even have a castle above the hills? The one without moat?", "Make them
//  mixed varieties" (world/worldplace.js placeHill, PLACE_HILL; README "Castles sited as a mix"): a world where no castle stood
//  on a hill moves one onto the best hill within reach. Normal s1 2f5f4542 to 30176253 (Dunhold), Normal s3 c7797890 to 1096ecf4
//  (Brookford), Large s1 c388b498 to 5e5ef0a7 (one castle). classic and Normal s2 held: a castle on a hill there already. EXPECT
//  held too: the test world's generator is as it was, and a moat's cut left dry on a low rise (MapPlan.ringOf) is laid as a moat's.
//  Checked: with PLACE_HILL.on false, and TOWN_WALL.moat.high and sure false, every sum and every value as recorded before)
const SUMS={classic:'73cda06e','Normal s1':'30176253','Normal s2':'33bb674e','Normal s3':'1096ecf4','Large s1':'5e5ef0a7'};
const r0=Math.random,pn=performance.now,t0=pn.call(performance),restorePaint=Kit.paintProgress();
Kit.progress('worldprint start');
try{
 try{localStorage.clear()}catch(e){}
 const fnv=()=>{let h=2166136261;const H={
   b(a){for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619)>>>0;return H},// bytes, or 32-bit words (a Uint32Array)
   s(x){x=String(x);for(let i=0;i<x.length;i++)h=Math.imul(h^x.charCodeAt(i),16777619)>>>0;return H},
   n(v){h=Math.imul(h^(Math.round(v*1e6)|0),16777619)>>>0;h=Math.imul(h^(Math.round(v)|0),16777619)>>>0;return H},
   get x(){return h.toString(16).padStart(8,'0')}};return H};
 const bytes=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength),words=a=>new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);
 const got={},lines={},check=(id,h,what)=>{got[id]=h;lines[id]=id+' '+h+' '+what;Kit.progress('fingerprint',{id,hash:h,what})},seed=n=>{Math.random=t.seeded(n)};
 // ---- the game: one begin (the world's picture made first, as the title screen makes it)
 Kit.progress('painting initial whole world');t.worldCv();Kit.progress('starting first game');seed(9001);t.act('begin','soldier');G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();const d0=G.day;
 // W1-W4: the world begin leaves (asked again after the second begin)
 const world=()=>{const h={};
  h.W1=[fnv().b(t.tiles).b(t.climate).x,'tiles and climate ('+t.MW+'x'+t.MH+')'];
  {const x=fnv();for(const d of t.DEPOSITS)x.s(JSON.stringify(d));x.b(bytes(t.DEP_AT));h.W2=[x.x,'DEPOSITS ('+t.DEPOSITS.length+') and DEP_AT']}
  {const s=JSON.stringify(t.TOWNS,(k,v)=>k[0]==='_'?undefined:v);h.W3=[fnv().s(s).x,'TOWNS as JSON ('+t.TOWNS.length+' holdings, '+t.TOWNS.reduce((a,z)=>a+(z.lots||[]).length,0)+' lots, '+s.length+' chars)']}
  // (LAND a byte a tile: TOWNS is far under 128 long, so its 16-bit values are the bytes it had)
  {t.landFresh();const L=t.LAND;h.W4=[fnv().b(bytes(Int8Array.from(L))).x,'LAND ('+L.filter(v=>v>=0).length+' tiles claimed)']}
  return h};
 // the save (the quick slot, its time stamp left out)
 // (held out of it, 2027-01-02: your wins at the joust and every character's Smithing and Thievery, the mini games' own; ui/knackgrow.js)
 const save=()=>{t.saveGame(true,'quick');const raw=localStorage.getItem(t.SAVE+'.quick'),sv=raw&&JSON.parse(raw);if(sv)delete sv.at;try{localStorage.removeItem(t.SAVE+'.quick')}catch(e){}return sv?JSON.stringify(sv,(k,v)=>k==='joustWins'||((k==='smith'||k==='thief')&&v&&v.xp!==undefined)?undefined:v):''};
 const w1=world();for(const id in w1)check(id,w1[id][0],w1[id][1]);
 const paint=()=>{const c=t.worldCv();return [fnv().b(words(c.getContext('2d', { willReadFrequently: true }).getImageData(0,0,c.width,c.height).data)).x,c.width+'x'+c.height]};
 {const [h,wh]=paint();check('W5',h,'the painted world ('+wh+')')}
 // ---- W6: three spots, by day and by night
 {const spots=[[P.x,P.y],[1792,1280],[2688,768]],keep={x:P.x,y:P.y,clock:G.clock},parts=[],h=fnv();let k=0,now=1e7;
  performance.now=()=>now;
  for(const [x,y] of spots)for(const day of [.3,.8]){P.x=x;P.y=y;P.tx=P.ty=null;G.chase=null;G.clock=day*t.DAY;seed(9061+k);now=1e7+k*1e4;
   Kit.progress('drawing world view',{k,x,y,day});t.drawWorld();const p=fnv().b(words(t.ctx.getImageData(0,0,t.VW,t.VH).data)).x;parts.push(p);h.s(p);k++}
  performance.now=pn;P.x=keep.x;P.y=keep.y;G.clock=keep.clock;
  check('W6',h.x,'drawWorld at 3 spots by day and night ('+t.VW+'x'+t.VH+': '+parts.join(' ')+')')}
 // ---- W8: 600 frames, you on the move
 {seed(9008);t.setSpeed(1);P.tx=P.x+96;P.ty=P.y+48;for(let f=0;f<600;f++){if(!(f%100))Kit.progress('march simulation',{frame:f});t.updateWorld(.05)}
  const h=fnv().n(P.x).n(P.y),n=[],lists={lords:W.lords,bands:t.bandits,patrols:W.patrols,comps:t.cparties(),caravans:W.caravans,monsters:W.monsters,
   critters:W.critters,refugees:W.refugees,folk:W.folk,ships:W.ships,fights:W.fights};
  for(const k in lists){const L=lists[k]||[];h.s(k).n(L.length);for(const q of L)h.n(q.x).n(q.y);n.push(k+' '+L.length)}
  check('W8',h.x,'every party\'s place after 600 frames (you at '+P.x.toFixed(1)+','+P.y.toFixed(1)+', mode '+G.mode+'; '+n.join(', ')+')')}
 // ---- W7: on until 3 days have passed, then the save
 {seed(9007);P.x=-999;P.y=-999;P.tx=P.ty=null;G.chase=null;t.setSpeed(3);let f=0;
  for(;f<4000&&G.day<d0+3;f++){if(!(f%250))Kit.progress('three-day simulation',{frame:f,day:G.day});t.updateWorld(.05)}
  const mode=G.mode;G.mode='world';const s=save();
  // (W7 moved 2026-12-01, on purpose, on Linux Chromium (a8544ad2 there, was 7b70de7d): the skill trees redesigned (the owner, "Redesign
  //  the skill tree to make more progression ...", doc/PROFICIENCY_DESIGN.md §11c): the save holds the lords' and chieftains' trees,
  //  spent on the new trees. Checked: the save with every tree and slots taken out hashes the same before and after (e28111e0); W1-W6,
  //  W8 and B2 as before. Not re-recorded: to be measured on the owner's machine)
  check('W7',fnv().s(s).x,'the save once 3 days have passed (day '+G.day+', '+f+' more frames, mode '+mode+', '+s.length+' chars)')}
 // ---- begin twice: the same world and the same game as the first begin, a fresh page's
 {Kit.progress('starting second game');seed(9001);t.act('begin','soldier');G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();
  const w2=world(),s=save(),diff=Object.keys(w1).filter(id=>w2[id][0]!==w1[id][0]),p2=paint()[0];
  ok(p2===got.W5,'begin twice: the second paints the world as the first did (W5'+(p2===got.W5?'':'; differs: '+p2)+')');
  ok(!diff.length,'begin twice: the second makes the world the first made (W1-W4'+(diff.length?'; differ: '+diff.map(id=>id+' '+w2[id][0]).join(', '):'')+')');
  check('B2',fnv().s(s).x,'begin twice: the save straight after the second begin, as a fresh page makes it ('+s.length+' chars)')}
 // (W1-W8 and B2, against EXPECT)
 for(const id in EXPECT)if(lines[id])info(lines[id]);
 for(const id in EXPECT)if(EXPECT[id])ok(got[id]===EXPECT[id],id+' equals the baseline ('+got[id]+(got[id]===EXPECT[id]?'':'; baseline '+EXPECT[id])+')');
  else o.push('FAIL '+id+' has no baseline ('+got[id]+')');
 // ---- the generator's sums: the classic world, seeds s1-s3 at Normal, s1 at Large
 {const S={classic:t.classicSettings(),'Normal s1':{preset:'normal',seed:'s1'},'Normal s2':{preset:'normal',seed:'s2'},'Normal s3':{preset:'normal',seed:'s3'},'Large s1':{preset:'large',seed:'s1'}};
  for(const k in SUMS){Kit.progress('generator checksum',{world:k});const h=t.genWorld(S[k]).map.sum.toString(16).padStart(8,'0');info('sum '+k+' '+h);if(SUMS[k])ok(h===SUMS[k],'the sum the generator makes, '+k+', equals the baseline ('+h+(h===SUMS[k]?'':'; baseline '+SUMS[k])+')');else o.push('FAIL sum '+k+' has no baseline ('+h+')')}}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
finally{Math.random=r0;performance.now=pn;restorePaint()}
info('took '+((pn.call(performance)-t0)/1000).toFixed(1)+' s');
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
