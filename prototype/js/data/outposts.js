'use strict';
/* ---------- data: outposts (doc/OUTPOSTS_DESIGN.md): a realm's flags on its land, their guards ---------- */
// OUTPOST: its guards by level (1-3: guards[lv]); hold: the hours you must stay by one whose guards you beat (within r px) to raise
// your banner; renown for one you take, and thanks (honour) from the realm you take it for; regrow: a realm's guards back a day;
// hostile: attacking one of a realm not at war with you (days hostile, honour); I0: their site numbers (far past the world's own)
// grow: held in peace days[lv] days, it grows to lv + 1, paid cost[lv + 1] from its realm's nearest holding's stores; repair: a
// tower broken in its taking mended days on, paid cost; sentries (the owner, 2026-11-11: "patrol around the flag and stop, dont
// make them always walk, and they should go rest in the tower like garrison"; 2026-11-15: "The speed is too fast and not matching
// with walking speed. They should be a group of three sentry guarding around there"; world/outposts.js OutpostWatch): at most most (gate: and so many at its yard's gate)
// of its guards, one knot of men (knot: each one's place, px along and across the way it goes, its leader first) walking together
// at their gait (data/world.js ON_FOOT) from post to post in an arc in front of the flag (posts of them, r px either side), a stand of
// stand world seconds at each, then rest s by its tower's door (none standing: the flag's foot); a man behind his place walks up
// at catch × the gait; only within near px of you
// (an outpost's site type in W.sites, as saves keep it; 'standard' till 2026-11-14, the owner: "make sure the standard term is the outpost")
const OUTPOST_TYPE='outpost';
const OUTPOST={on:true,guards:[0,3,6,10],hold:4,r:44,renown:4,thanks:6,regrow:1,I0:200000,hostile:{days:20,honor:-10},
  grow:{days:[0,8,14],cost:{2:{timber:14},3:{timber:8,stone:20}}},repair:{days:4,cost:{timber:6,stone:6}},sentries:{most:3,gate:2,r:28,posts:4,gait:'stroll',stand:[5,10],rest:25,knot:[[0,0],[-6,-4],[-6,4]],catch:1.3,near:640},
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
  // top3: the same in the 3D view, whose platform is a model of its own (gfx/outposts3d.js) and stands as high as a watchtower
  // should against a man (about nine px tall there): near two men's height, so he walks under its deck and climbs to it (the
  // owner, 2026-12-26: "Check tower and watch tower size make sure structure can bee climbed or access"; was top's, a man's height)
  tower:{rise:[0,0,2,3],perch:[0,0,2,4],top:[0,0,.26,.3],top3:[0,0,.5,.6],ladder:3,look:.5},
  // foot: what stands in the way at one (world/outposts.js Outpost footing), px from its point: plinth: its flag's stepped plinth
  // [x, y, w, h] (its picture's: outpostSprite); tower: its tower's foot, w and d of its model's side wide and deep, its back that
  // much of its side up from base px under the point, the model gap px left of the pole; yard: what the 3D view stands round its
  // tower (gfx/outposts3d.js place, which reads these), from the tower's middle: its two stake fences (runs: from x px to x px),
  // z px behind, d deep, as high as a man's shoulders; from level lv a guard hut (shelter), w by d, a man's door in it and room for the
  // watch (the owner, 2026-12-27, of one its own guards stood taller than: "Make sure structure building is in correct proportion");
  // gate (the owner's go, 2026-12-26: "a small fenced post
  // with a watchtower, a guard hut and a gate, dressed for the culture that holds it"): its gate z px before the tower's middle,
  // its posts half px either side of it (each post px out from its middle), a stretch of stake fence west px to its west and
  // east px to its east (to the tower's corner: the flag's side stays open), d deep; its two guards stand guard px out from its posts [x, z], the others' rounds stopping no nearer them than clear px
  foot:{plinth:[-8,2,16,6],tower:{w:.5,d:.3,back:.45,base:10,gap:5},yard:{fence:{runs:[[-25.5,-3],[3,15.4]],z:-10.2,d:1.1},shelter:{lv:2,x:-17,z:-1.5,w:13,d:10.6},gate:{z:12.5,half:4.6,guard:[1.6,4],clear:10,post:.95,west:20.9,east:4.1,d:1.1}}},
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
// dress: its yard's colours in the 3D view (gfx/outposts3d.js OutpostModel3D), plain what the Vale, a band or no one builds, and
// each other culture's own over it: wood (its timber: dark, mid, light, a cut end), plank (its deck's boards), stake (its fence's
// stakes, round each) and their rail, ladder (rails, rungs), stone (its courses), cap, mortar, wall (its hut's wall and gable),
// roof (its hut's and its gate's: two slopes, the ridge), tip (its stakes' caps; none: bare points), crest (over its gate's lintel:
// roof a small pitched roof, spire a copper cap on each post and a gilt finial, horns two horns and a skull)
const OUTPOST_ART={stone:['#c4bcae','#a39b8c','#7f786b','#5a554b'],iron:['#8a8c94','#5e6068','#3e4048'],rag:'#6a5a48',rope:'#c8b070',broken:.45,
  dress:{plain:{wood:[0x6a3927,0x975531,0xc17e46,0xe2ab65],plank:[0xb67a45,0xc48a53],stake:[0x945d3a,0xb7814c,0x67402d],rail:0x583829,ladder:[0x744429,0xc18a50],
      stone:[0xa69f94,0x918c89,0xb5ac9c,0x99928a,0x827e7e],cap:0xd4c9b6,mortar:0x574f4d,wall:[0xccb893,0xb19b7c],roof:[0x666679,0x555669,0x848194],tip:null,crest:'roof'},
    league:{wood:[0x4a4244,0x6b6062,0x8f8482,0xb5aaa2],plank:[0x8f8482,0x9c918c],stake:[0x6b6062,0x857a78,0x4a4244],rail:0x3c3638,ladder:[0x5a5052,0x9c918c],
      stone:[0xcfc6b0,0xbdb49e,0xdcd4c0,0xc6bda8,0xaaa290],cap:0xece6d6,wall:[0xe6e0d0,0xcfc8b6],roof:[0x3f8f8a,0x327a78,0x5fb0a6]},
    karn:{wood:[0x3e2a22,0x5c3f30,0x7d5a40,0xa37c58],plank:[0x7d5a40,0x8a6648],stake:[0x5c3f30,0x7d5a40,0x3e2a22],rail:0x2e2220,ladder:[0x4a3228,0x8a6648],
      stone:[0x7c7a80,0x6a686e,0x8a888c,0x74727a,0x5e5c64],cap:0x9a989c,mortar:0x3c3a40,wall:[0x8a888c,0x74727a],roof:[0x4a4e5c,0x3c404c,0x666a78],tip:0x8a8f9a},
    sylvan:{wood:[0x8f886f,0xb8af94,0xd6ceb4,0xefe9d6],plank:[0xd0c6aa,0xdcd2b8],stake:[0xc4b998,0xe2d9c0,0x998e72],rail:0xa69b80,ladder:[0xa69b80,0xe2d9c0],
      stone:[0xdcd8cc,0xc8c4b8,0xe8e4d8,0xd0ccc0,0xb8b4a8],cap:0xf0ece0,mortar:0x8a877c,wall:[0xece5d2,0xd0c6aa],roof:[0x6ab39d,0x437f78,0xa9dcc6],tip:0x6ab39d,crest:'spire'},
    ashgor:{wood:[0x3a2420,0x5a3428,0x7a4a34,0x9c6a48],plank:[0x7a4a34,0x86543a],stake:[0x5a3428,0x7a4a34,0x3a2420],rail:0x2c1c18,ladder:[0x4a2c22,0x86543a],
      stone:[0x9a7a68,0x86685a,0xa88874,0x8e7060,0x745a4e],cap:0xb89a84,mortar:0x4a342c,wall:[0x8a5a3c,0x744a32],roof:[0x6a4630,0x543624,0x865c40],tip:0xe8dcc0,crest:'horns'}},
  ladder:{w:6,top:4,step:3,over:3,lean:2,rail:['#a8794a','#7d5532','#56381f'],rung:['#c69257','#8e6036'],rope:'#cdb67a',knot:'#4a2f19',shadow:'rgba(24,16,8,.3)',broken:.5}};
