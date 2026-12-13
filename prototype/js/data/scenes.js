'use strict';
/* ---------- data: interior scenes: who you meet inside a place, the buildings they work in, and how each people builds ---------- */
// A scene is a small walkable map of a place you enter (16 px tiles, drawn zoomed in). Each role is someone you walk up to:
// bld is the building they keep (stall: a market stall in the square), tab is the town panel tab that talking to them opens
// (a role whose tab this holding lacks stays home; null just talks), icon marks them, say is how they greet you, look is
// how they dress (guard: armed, as a soldier of the town's people; the rest wear their work clothes).
const SCENE_ZOOM=2;
/* SETTLEMENT, a holding's own map (the owner, 2026-12-05: "Windvale looks like a small farming village"; a city "should feel large
   enough to walk through and defend"; doc/SETTLEMENT_DESIGN.md; scene/settlement.js SettlementLayout): one plan for a holding, walked
   in peace (scene/town.js; its siege is fought on the map, battle/ringworks.js). size: its tiles a side by kind (its core); land: the
   country round that, tiles more on every side (open ground, the roads on from its gates, woods: wood, a tile's chance of a tree
   and how many tiles it keeps off the ring); deep: a south wall stands so many rows over the ground behind it (who comes in by a
   south gate, and its guards, stand that much further in); cut: its ring's
   corners cut (tiles) by kind; gates: at most so many, each gateW tiles wide, off: how far a gate may stand off its side's middle
   (a share of the side); reach: a road within reach[0] tiles of the holding's tile is its road, the side it leaves by where it is
   reach[1] tiles on; sides: the order gates are kept in (after the great roads'); keep: the sides its keep likes, the first with no
   gate; square: the market square's tiles by kind; k / kc: its buildings' and its keep's pictures, times their model (kc: the kinds
   in big); foot: a picture's footprint at its feet (its share of the width and height); hall: its centre's model by kind; model:
   each place's; has: the tab that gives a holding that place (temple: its kind's); houses: one a per people, [least, most] by
   kind, their models by draw; fields: a rural holding's crop fields, [n, w, h]; port: the sea's tiles along its east side and its
   pier's; out: leaving by a gate, you stand that many tiles off its tile on the map, [nearest, farthest]; scar: what an assault leaves (scene/settlement.js Scars): mended after days, at most holes breaches
   remembered */
/* SETTLE_ART, how a holding's map is drawn (gfx/scenedraw.js; the owner, 2026-12-05, of a painted castle town: "Why cant you make
   something like this"). Its walls', towers' and gates' own numbers are their types' (data/defences.js DEFENCES). fade: how
   thin the wall's end over an east or west gate is drawn while you stand in its way; sentry: a guard on the walk at so many of its tiles (a share); crest: a wall's south parapet stands this far before its wall's ground line (px), so a man on the walk is behind it; back: and he this far behind its outer face (px); strip: a wall aslant is drawn in strips this wide (px), each by its own ground line; cren: its merlons, blocks this wide and deep (px, across and along the map) every so many px along the slant; octa: a wall's tower of eight sides, walked through (DefenceArt.octas): at each end of a cut corner min half tiles deep or more, at its middle too on one mid deep or more, at a wall's end; r its eight sides' distance from its middle (plan px), its doorways the towers' (door), cut its walls' height over the walk drawn cut away while one of yours stands in it, pocket where its stores stand either side of the walk (of r);
   earth: inside a ring the ground is packed earth where this much of the noise and the nearness of a street say so (town: a walled
   or town-sized place; country: a village); tree: a tree's picture (engine/ground.js PX.battleTree) and its shadow's width; sun: a wall's shadow falls this far east and
   south a px of its height (engine/model.js SUN, the buildings' own); pass: a gate's passage (the owner, 2026-12-06: "Make gate more
   realistic like transparent not dark"): its floor's dark [at the arch, at its far end], its veil's mid way and a side gate's
   floor's (alpha: the road and whoever stands in it show through); gap: a parapet's top between its merlons, this many tones
   under theirs (seen from above a battlement is its blocks, the gaps between them dark); lintel: an east or west gate's gatehouse
   stands this far over an arch's height above its walk (px; 2026-12-07, when a doorway was there; blind since 2026-12-13); door: a tower's door at its walk's
   height (DefenceArt.walkDoor) and the octa's doorways: size its opening [wide, high] (one for both: the owner, 2026-12-08, "the
   door should have the same size as well"; was 8 by 14 on a square tower), frame its stone's width round it (plan px), cut a
   square tower's front corners cut this far into its wall's walk past its out (px, DefenceArt.fit: on a map tile's tower its
   front a door and its frame wide), blind none on a tower whose front looks on the country (D10, the owner,
   2026-12-11: its doors on its sides and back, out of sight), band its iron bands (shares of its height), stone the octa's frame's [arch, sides, edge],
   timber a timber gate's lintel [lintel, posts, edge], wood its planks' [sill, face, seams], iron; its look by a hash of its
   tower's tile (DefenceArt.doorLook): frames each culture's (one of them), looks each frame's arch (round, segment, pointed,
   flat), stone [lit, face, edge], lintel (a px wider and deeper), rune its cuts' glow, keyst its keystone, timber (logs: a
   timber tower's, whatever its culture); state its leaves' shares (shut, one open, both open), touch each touch's share
   (studs on its bands, a grille, a lamp beside it, a step under its sill); moat: a moat's bridges (world/mapplan.js
   MapPlan#ditch; its water is the map's own, world/townwalls.js TownWall.moats): deck a bridge's width for a way a tile wide (plan
   px; a map tile 32, each tile more of its way a tile wider), over how far it runs in under its wall's face, bank how far onto
   the bank past its water, plank its boards, their seams and its rails, post its posts' colour (a post each side at its bank); lap its water up the foot of
   the faces it meets (MoatArt.laps; the owner, 2026-12-11): a its rows' alphas from the foot's row up, deep the tone its water
   darkens to along it, wave its waterline's [px a crest, px high], frames and fps its loop (frames a second), col its water's colour
   by climate (its shallows on the map, measured off it), glint [colour, one every px along it, px it slides, alpha]; surf its water's life on the map (MoatArt.surf; the owner,
   2026-12-11: "it looks like a blue things"): glint [a tile's, alpha, fine px long, loops a second, fine px it slides], rip its
   ripples [n a tile's, sp loops a second, drift fine px, len [fine px long from, to], a alpha], col by climate [crest, trough, glint];
   ditch a dry ditch's earth (MoatArt.ditch, a hillfort's): floor its bottom, face its banks [lit, mid, deep] (its far bank
   face px high, its sides side px wide), shade the shadow at its far face's foot, lip its near rim's light, specks its floor's
   stones [colour, one in so many px], map
   its colour on the full map */
/* SETTLE_ART.dress: a wall's dressing by its holding's climate (DefenceArt.dress; the owner, 2026-12-11: "can we add snow or some
   kind of effect to those wall to fit with its biome"): ramp its colours, light to deep (the frost's the buildings' snow,
   engine/model.js); top, floor: its tops' and its walk's share dressed in blocks of block px, deep tones deeper (a trodden walk);
   lip the share of a face's row under a dressed top (its edge hanging over); vine: vines down its faces from
   their tops by their place on the plan (DefenceArt.vines: a clump a cell px at share, w px wide, strands len px, leaf the share of
   its nodes with a leaf, ramp light to deep); foot: its faces' foot, lo to hi px high, a column's
   height eased over blk px, its ramp or tint's colour to a alpha at the ground; skip the materials it leaves bare; turf: a bank's
   turf (its material moss) all of it in these tones, light to deep, by its own light, mottled in blocks of 2 px at mottle (the owner,
   2026-12-12, of a hillfort's bank green on the sand: "Why there's a green color on the wall") */
const WALL_DRESS={
  frost:{ramp:['#fbfcff','#e0e8f2','#b4c2d8','#8494b6'],top:{share:1,block:1},floor:{share:1,block:1,deep:1},lip:.55,foot:{lo:1,hi:6,blk:9},skip:['iron','ember','water']},
  swamp:{ramp:['#7e8c4a','#5e6e36','#46562a','#33401f'],foot:{lo:4,hi:12,blk:7,tint:'#34401f',a:.6},vine:{cell:13,share:.5,w:[3,8],len:[8,30],leaf:.6,ramp:['#8aa64e','#5e7e36','#3e5a28']},skip:['iron','ember','water']},
  desert:{ramp:['#ecd29a','#d6b678','#b8955c','#8e7048'],floor:{share:.45,block:3},turf:{ramp:['#d4bc80','#bfa266','#a28652','#836a40'],mottle:.35},foot:{lo:0,hi:4,blk:8},skip:['iron','ember','water']}};
const SETTLE_ART={dress:WALL_DRESS,fade:.35,sentry:.07,crest:6,back:3,strip:4,cren:[5,2,9],octa:{r:24,min:7,mid:11,cut:9,pocket:.55},earth:{town:.42,country:.78},tree:[32,20],sun:[.6,.15],pass:{floor:[.24,.08],veil:.12,side:.14},gap:2,lintel:6,door:{size:[10,18],frame:2,cut:9,blind:true,band:[.3,.7],stone:['#c9c2b4','#b4ad9f','#5e5850'],timber:['#8a6640','#6e5034','#3a2818'],wood:['#3e2a1a','#6b4a2e','#57391f'],iron:'#3a3a42',
    frames:{vale:['round'],league:['segment'],sylvan:['pointed'],karn:['lintel','rune'],ashgor:['timber']},
    looks:{round:{arch:'round',stone:['#c9c2b4','#b4ad9f','#5e5850'],keyst:'#e2dccf'},segment:{arch:'segment',stone:['#f4f0e8','#dcd6ca','#7c776c'],keyst:'#4f9c94'},
      pointed:{arch:'pointed',stone:['#e6eee2','#c9d6c5','#64735e']},lintel:{arch:'flat',stone:['#a2a4ac','#80828c','#3c3e46'],lintel:true},
      rune:{arch:'flat',stone:['#a2a4ac','#80828c','#3c3e46'],lintel:true,rune:'#7fe0d6'},timber:{arch:'flat',stone:['#8a6640','#6e5034','#3a2818'],lintel:true,timber:true}},
    state:{shut:.45,leaf:.3,open:.25},touch:{studs:.4,grille:.3,lamp:.25,step:.35}},moat:{lap:{a:[.9,.8,.6,.4,.2],deep:'#3e6c92',wave:[11,.8],frames:8,fps:5,col:{grass:'#5888a2',swamp:'#5888a2',desert:'#5888a2',frost:'#c8dcec'},glint:['#e8f2f6',10,4,.85]},surf:{glint:[3,.6,3,.35,3],rip:{n:2,sp:.09,drift:4,len:[4,9],a:.55},col:{grass:['#8cb8d6','#2f5a82','#d8ecfa'],desert:['#8cb8d6','#2f5a82','#d8ecfa'],swamp:['#86ac8a','#2c4a40','#8ab08a'],frost:['#a8c8e0','#33608a','#e8f2fa']}},deck:20,over:14,bank:8,plank:['#8f6c45','#6d5133','#523b24'],post:'#3e2c1a',
  ditch:{floor:'#6e553a',face:['#b08f63','#94744d','#77593b'],shade:'#523e2a',far:12,side:5,lip:'#c2a678',specks:['#56422c',19],map:[110,85,58]}}};
/* a plan's shape (scene/trace.js; doc/FORTIFICATIONS_DESIGN.md §5). TRACE.round: how square a round plan is (2 a circle); size: a
   walled shape's core, a share of its kind's (a yard is tight); mid: a tower at a side's middle stands that many tiles clear of the others.
   SETTLEMENT.trace: the shape by kind (any), and a culture's own for a kind; none: the cut square. streets: a shape's ways (none: the
   cross); bend: where a bent path turns, a share of its way [least, most]. yard: a walled yard's or round's hall, its culture's own
   (PX.MODEL_LOOK hall), so much of the width inside (hall).
   SETTLE_YARD: what stands in such a yard, by its culture (the owner's sheet, 2026-12-05): blds, more of its own buildings; objs,
   small things [the builders' object, how many]; plots, fenced plots (flowers: of flowers) */
const TRACE={round:3,size:{yard:.86,round:.92},mid:5};
const SETTLE_YARD={
  vale:{objs:[['haystack',2],['cart',1],['woodpile',1]],plots:2},
  league:{objs:[['crates',2],['barrels',2],['stall',1]]},
  karn:{blds:['forge'],objs:[['woodpile',2],['crates',1],['barrels',1]]},
  sylvan:{blds:['treehouse'],objs:[['barrels',1]],plots:2,flowers:true},
  ashgor:{blds:['yurt','yurt'],objs:[['woodpile',2],['haystack',1]]}};
const SETTLEMENT={on:true,land:6,trace:{any:{fort:'yard',castle:'yard'},ashgor:{fort:'round',castle:'round',village:'round',hamlet:'round'},sylvan:{castle:'round',village:'round',hamlet:'round'}},
  streets:{yard:'path',round:'path'},bend:[.35,.65],yard:{hall:.34,plot:[3,2]},size:{hamlet:26,village:30,town:42,fort:28,castle:38,city:52},cut:{fort:3,castle:5,city:7},gates:3,gateW:2,off:.12,reach:[3,9],
  sides:['S','W','E','N'],keep:['N','E','W'],square:{hamlet:[6,4],village:[8,4],town:[12,6],fort:[8,5],castle:[10,6],city:[14,8]},
  k:2,kc:3,big:['fort','castle','city'],foot:[.72,.42],hall:{hamlet:'longhouse',village:'village',town:'longhouse',fort:'keep',castle:'keep',city:'citadel'},
  model:{tavern:'tavern',smithy:'smithy',temple:'church',stable:'barn',barracks:'longhouse',stores:'granary'},order:['barracks','stable','tavern','smithy','temple','stores'],
  has:{barracks:'recruit',stable:'stable',tavern:'tavern',smithy:'smith',stores:'stores'},
  houses:{per:28,n:{hamlet:[3,5],village:[5,8],town:[12,18],fort:[4,6],castle:[7,11],city:[26,38]},models:['cottage','cottage','townhouse']},
  fields:[3,6,4],port:{sea:8,pier:[6,2]},out:[3,8],wood:[.2,2],deep:3,scar:{days:14,holes:3}};
const SCENE_ROLES={
  steward:{look:'steward',n:'Steward',bld:'hall',tab:'jobs',icon:'scroll',say:'The lord has work for those who can do it.'},
  reeve:{look:'steward',n:'Reeve',bld:'hall',tab:'fief',icon:'crown',say:'Welcome home, my {you.lord}. The ledgers are ready.'},
  captain:{look:'guard',n:'Captain of the guard',bld:'barracks',tab:'recruit',icon:'sword',say:'Looking for fighters? Some here would follow you.'},
  merchant:{look:'merchant',n:'Merchant',bld:'stall',tab:'trade',icon:'coin',say:'Fresh goods, fair prices. Mostly fair.'},
  smith:{look:'smith',n:'Smith',bld:'smithy',tab:'smith',icon:'anvil',say:'Blades, mail and arrows. Mind the sparks.'},
  groom:{look:'groom',n:'Stablemaster',bld:'stable',tab:'stable',icon:'shoe',say:'Good horses, if you can pay for them.'},
  innkeeper:{look:'innkeeper',n:'Innkeeper',bld:'tavern',tab:'tavern',icon:'mug',say:'A bed, a meal, and sellswords by the fire.'},
  priest:{look:'priest',n:'Priest',bld:'temple',tab:null,icon:'candle',say:'Rest a while, traveller. The gods keep their own counsel.'}
};
// two guards stand at every gate; anyone without a role is townsfolk with gossip (SCENE_GOSSIP)
// a priest's blessing, once a day: morale
const BLESSING={morale:5};
// buildings: footprint in tiles; the front faces south with the door in the middle. near: where it likes to stand
// (square: by the market square; gate: by the gate; north: at the top of the town; any: wherever there is room)
const SCENE_BLD={
  hall:{n:'Hall',w:8,h:5,near:'north'},temple:{n:'Temple',w:5,h:5,near:'square'},tavern:{n:'Tavern',w:6,h:4,near:'square'},
  smithy:{n:'Smithy',w:4,h:3,near:'square'},stable:{n:'Stable',w:5,h:3,near:'gate'},barracks:{n:'Barracks',w:5,h:3,near:'gate'},house:{n:'House',w:3,h:3,near:'any'}
};
// how a holding builds, by its style (holding.style, else its first people)
const SCENE_STYLE={
  human:{wall:'#d8c8a0',beam:'#6a4a2a',roof:['#a14b38','#8a3d2d','#7a5a3a','#5a6a8a']},
  dwarf:{wall:'#8a8e98',beam:'#5a5e68',roof:['#4a5060','#5a5048','#3e4652'],stone:true},
  elf:{wall:'#c8b890',beam:'#5a4a2a',roof:['#3a7a3a','#2f6a30','#4a8040'],leaf:true},
  orc:{wall:'#8a6a4a',beam:'#4a2e1e',roof:['#5a3a20','#6a4a2a','#7a3a2a'],spikes:true},
  port:{wall:'#e0d8c0',beam:'#5a4a3a',roof:['#4a6a9a','#5a7aa8','#a14b38']},
  stilt:{wall:'#8a7a52',beam:'#4a3a24',roof:['#6a5a3a','#5a4a2a'],spikes:true},
  bridge:{wall:'#d8c8a0',beam:'#6a4a2a',roof:['#a14b38','#7a5a3a']}
};
// ground by climate: base and speckle
const SCENE_GROUND={grass:['#5a8a3a','#4e7c34','#6a9a44'],frost:['#d8dde4','#c4ccd6','#eef2f6'],desert:['#d8b878','#c8a868','#e4c890'],swamp:['#5a6a3a','#4a5a32','#6a7a44']};
// what townsfolk talk about (a few are filled in from the world when you ask)
const SCENE_GOSSIP=['Taxes again. Always taxes.','My cousin went off to fight and never wrote back.','They say the roads are worse every year.','Have you tried the ale at the tavern? Don\'t.','The smith\'s boy is sweet on the miller\'s girl.','Mind the guards; they are in a mood today.'];
/* up on the walls in peace (scene/battlements.js WallWalk; the owner, 2026-12-12: "Normally, Can we go up to the battlement?", yes).
   on; every: a stair at most every so many px of a beat (one a beat at least); len: a stair's length along its wall's inside face,
   tiles; depth: how far it stands out from the face, px; rise: px a step; cast: px a side stair's shadow falls east at most; near: px from a stair's foot or head it is used; climb:
   seconds up or down it; pick: px from a walk's drawn line a tap takes it; faint: how you show in a tower; railDeep: px deep a walk's inner rail is (its cut); wood: the walls' materials whose stairs are timber; say: a sentry's words up there */
const BATTLEMENTS={on:true,every:384,len:2,depth:7,rise:5,cast:5,near:14,climb:1.1,pick:12,faint:.4,railDeep:2,wood:['log','plank','elfwood','bark'],
  say:['Quiet up here. Mind the edge.','You can see half the valley from this wall on a clear day.','Nothing on the road but carts. That is how I like it.',
    'The captain does not like visitors up here. Keep your hands where I can see them.','Cold wind tonight. Bring a cloak next time.']};
/* a walled holding walked on the land's own heights (scene/maplayout.js MapLayout#liftAt; doc/CASTLE_LINES_LEVELS_DESIGN.md §3.3, step T4).
   on; px: how far up a level of the map's land (landHeight) is drawn over its gate's; grid: px apart its heights are kept (read
   between); climb: px of rise from one tile's middle to the next's that is no way on foot, but on a street or a pier (the road's
   ramp); face: a drop's face, earth (its earth's darker shade) or, under a stone wall and the tiles by it, its revetment: courses
   course px tall of blocks block px wide, its stone mixed mix toward grey (as the map's, WORLD_TERRAIN.face.revet); shade: its
   lip's light and its foot's dark; slope: ground facing you darker by this for each px it drops a px toward you (1.5 at most) */
const SCENE_LIFT={on:true,px:8,grid:4,climb:5,face:{course:4,block:9,stone:[150,146,136],mix:.45,lip:1.12,foot:.7,slope:.22}};
