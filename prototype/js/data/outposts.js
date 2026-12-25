'use strict';
/* ---------- data: outposts (doc/OUTPOSTS_DESIGN.md): a realm's flags on its land, their guards ---------- */
// OUTPOST: its guards by level (1-3: guards[lv]); hold: the hours you must stay by one whose guards you beat (within r px) to raise
// your banner; renown for one you take, and thanks (honour) from the realm you take it for; regrow: a realm's guards back a day;
// hostile: attacking one of a realm not at war with you (days hostile, honour); I0: their site numbers (far past the world's own)
// grow: held in peace days[lv] days, it grows to lv + 1, paid cost[lv + 1] from its realm's nearest holding's stores; repair: a
// tower broken in its taking mended days on, paid cost; sentries (the owner, 2026-11-11: "patrol around the flag and stop, dont
// make them always walk, and they should go rest in the tower like garrison"; 2026-11-15: "The speed is too fast and not matching
// with walking speed. They should be a group of three sentry guarding around there"; world/outposts.js OutpostWatch): at most most
// of its guards, one knot of men (knot: each one's place, px along and across the way it goes, its leader first) walking together
// at their gait (data/world.js ON_FOOT) from post to post in an arc in front of the flag (posts of them, r px either side), a stand of
// stand world seconds at each, then rest s by its tower's door (none standing: the flag's foot); a man behind his place walks up
// at catch × the gait; only within near px of you
// (an outpost's site type in W.sites, as saves keep it; 'standard' till 2026-11-14, the owner: "make sure the standard term is the outpost")
const OUTPOST_TYPE='outpost';
const OUTPOST={on:true,guards:[0,3,6,10],hold:4,r:44,renown:4,thanks:6,regrow:1,I0:200000,hostile:{days:20,honor:-10},
  grow:{days:[0,8,14],cost:{2:{timber:14},3:{timber:8,stone:20}}},repair:{days:4,cost:{timber:6,stone:6}},sentries:{most:3,r:28,posts:4,gait:'stroll',stand:[5,10],rest:25,knot:[[0,0],[-6,-4],[-6,4]],catch:1.3,near:640},
  // (phase 3) capture: a lord with more times its guards within r tiles takes it, chance a day; a band takes one held by weak guards
  // or fewer, its men its guards (lairMost at most); lair: the bands that make one their lair (kinds), a band out of it every
  // days while fewer than most are out, of n men (and the days'); own: yours keeps a man a day from your nearest holding's
  // garrison while it keeps keep; sight: tiles of fog lifted round yours and your employer's; safe: no band raised within safe
  // tiles of a held one (world.js spawnBandit)
  capture:{r:6,more:2,chance:.5,weak:1,lairMost:12},lair:{kinds:['bandits','raiders','bog','goblins'],every:4,most:2,n:[3,5]},own:{keep:4},sight:7,safe:9,
  // (phase 5) tower: its tower in a fight on the world map (world/outposts.js OutpostTower): its top rise[lv] levels over the ground
  // (HILL.range a level on its archers' range; no blade between its top and the ground: terrain.js apart), perch[lv] of its archers posted on it in a fight for it,
  // its men drawn top[lv] of its model's height up (its platform), its ladder ladder cells wide on the side away from your army (a world battle's man needs more than one: terrain.js routeBody); look: s between
  // its archers' looks for a foe up on its top (then they fall back from the ladder)
  tower:{rise:[0,0,2,3],perch:[0,0,2,4],top:[0,0,.26,.3],ladder:3,look:.5},
  // foot: what stands in the way at one (world/outposts.js Outpost footing), px from its point: plinth: its flag's stepped plinth
  // [x, y, w, h] (its picture's: outpostSprite); tower: its tower's foot, w and d of its model's side wide and deep, its back that
  // much of its side up from base px under the point, the model gap px left of the pole; yard: what the 3D view stands round its
  // tower (gfx/outposts3d.js place, which reads these), from the tower's middle: its two stake fences (side: one either side, x px
  // out), z px behind, each w by d; from level lv a stone shelter
  foot:{plinth:[-8,2,16,6],tower:{w:.5,d:.3,back:.45,base:10,gap:5},yard:{fence:{x:9.2,z:-10.2,w:12.4,d:1.1},shelter:{lv:3,x:-16,z:-1,w:8,d:6}}},
  // land: the land a held one claims round it for its realm (world/territory.js, as a holding's reach: travel cost from its tile),
  // reach[lv] by its level (one fewer while its tower lies broken); its tiles its realm's nearest holding's
  land:{reach:[0,5,7,9]},
  T:{n:'Outpost',ico:'banner',col:'#e8b94a',d:'A realm’s outpost on its land: a tall flag pole on a stepped stone plinth, its banners hung from a crossbar, its guards beside it.'}};
// OUTPOST_PLACE: where they stand (doc §2). score: by why (a deposit, a pass, a ford, a road crossing), and add more on a border with
// another realm's land (within border.r tiles); town: tiles from any holding, clear: tiles to anything built; gap: tiles between two; per province base + one for
// each per of its holdings, most at most, one more where it borders another realm, a kind it has already worth same less (its
// crossings, fords and passes as well as its deposits); lv: the score for level 2 and 3; near: tiles
// from its spot it may stand to keep off the road, wide: tiles it may go when all those are by a hill's edge (data/world.js
// EDGE_PLACE); foot: the tiles its picture covers round its flag at its biggest (its tower to the left), x0, y0, x1, y1: none of them a road (the owner, 2026-11-14, nothing built on a road); body: the tiles it stands on at its
// biggest (Outpost#tiles: its plinth, the tile in front, its tower to the left), x0, y0, x1, y1: nothing built on them or on the
// picture's tiles or a tile round them, and the middle tile beside each side ground its realm's nearest holding reaches (a fight's
// ladder may face any way: never an outpost on a river's spit, 2026-11-17)
// ring: tiles kept clear between any of its tiles and a walled holding's ring (its plan's box), none of them in its moat: none in a
// moat's water or at its wall's foot (the owner, 2026-12-21: "Outpost sohuld be for way from holding a bit and should not spawn in
// water"; town was 7: 19 outposts on seed 1 then, 12 now, those at a wall's foot gone)
const OUTPOST_PLACE={score:{deposit:3,fish:2,pass:2.5,ford:2,crossing:1.5},border:{r:8,add:2},town:8,ring:3,clear:2,gap:16,base:1,per:4,most:3,same:2,lv:[3,4.5],near:3,wide:6,foot:[-3,-2,1,0],body:[-3,-1,1,1]};
// its name by why it stands there: '<the nearest holding> ford', '<the nearest holding> iron diggings'
const OUTPOST_WHY={crossing:'crossroads',ford:'ford',pass:'pass',deposit:'diggings',fish:'fishing grounds'};
// its picture (world/outposts.js outpostSprite): the stone plinth's ramp, the iron pole's, the bare rags of one no one holds
// broken: the share of its tower's height gone when it lies broken
// ladder: its tower's ladder in battle (OutpostTower.draw, ladderSprite), world px: w wide at its foot, top at its top (it narrows
// up), a rung every step, over: its top over the parapet behind, lean: its foot that far out from the wall (a side's), rail: its
// rails' light, mid and shade, rung: a rung's top and its underside, rope: the lashings at every other rung, knot: the grain's,
// shadow: on the wall behind, broken: the chance one rung of it is snapped (half of it left)
const OUTPOST_ART={stone:['#c4bcae','#a39b8c','#7f786b','#5a554b'],iron:['#8a8c94','#5e6068','#3e4048'],rag:'#6a5a48',rope:'#c8b070',broken:.45,
  ladder:{w:6,top:4,step:3,over:3,lean:2,rail:['#a8794a','#7d5532','#56381f'],rung:['#c69257','#8e6036'],rope:'#cdb67a',knot:'#4a2f19',shadow:'rgba(24,16,8,.3)',broken:.5}};
