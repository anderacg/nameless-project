'use strict';
/* ---------- data: a holding's walls as the map lays them out and draws them: its shape, its size, what an assault leaves, and
   the look of its walls, towers, gates and moat ---------- */
/* SETTLEMENT (doc/SETTLEMENT_DESIGN.md; the owner, 2026-12-05: "Windvale looks like a small farming village"; a city "should feel
   large enough to walk through and defend"): trace, the shape of its ring by kind (any), and a culture's own for a kind (none: the
   cut square; world/trace.js Trace.of); size: its core's tiles a side by kind (Trace.core; world/lots.js its buildings' box); cut:
   its ring's corners cut (tiles) by kind (world/mapplan.js); scar: what an assault leaves (world/scars.js Scars): mended after days,
   at most holes breaches remembered; one fought out of your sight (Scars.storm): least: the breaches of a wall that fell, stray: how
   far from the stormed gate they may lie, tiles */
const SETTLEMENT={trace:{any:{fort:'yard',castle:'yard'},ashgor:{fort:'round',castle:'round',village:'round',hamlet:'round'},sylvan:{castle:'round',village:'round',hamlet:'round'}},size:{hamlet:26,village:30,town:42,fort:28,castle:38,city:52},cut:{fort:3,castle:5,city:7},scar:{days:14,holes:3,least:1,stray:4}};
/* SETTLE_ART, how a holding's map is drawn (gfx/defenceart.js; the owner, 2026-12-05, of a painted castle town: "Why cant you make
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
const SETTLE_ART={dress:WALL_DRESS,fade:.35,sentry:.07,crest:6,back:3,strip:4,cren:[5,2,9],octa:{r:24,min:7,mid:11,cut:9,pocket:.55},earth:{town:.42,country:.78},tree:[32,20],sun:[.6,.15],pass:{floor:[.24,.08],veil:.12,side:.14},gap:2,lintel:6,relief:{course:[2,1.5],corbel:[2,4,3],every:4,butt:[7,4,.55,2,.82],pier:[5,2],bracket:[3,8,5],arcade:[2,5.33,7],string:[.52,2,1],slope:[7,5,.8],round:[3.5,.74,4],tip:{cap:[1,.6,1],saddle:2,point:3,tail:3,step:2}},palings:{rails:[.3,.72],rail:[2,1.5],every:2,post:[4,2.5,4]},door:{size:[10,18],frame:2,cut:9,blind:true,band:[.3,.7],stone:['#c9c2b4','#b4ad9f','#5e5850'],timber:['#8a6640','#6e5034','#3a2818'],wood:['#3e2a1a','#6b4a2e','#57391f'],iron:'#3a3a42',
    frames:{vale:['round'],league:['segment'],sylvan:['pointed'],karn:['lintel','rune'],ashgor:['timber']},
    looks:{round:{arch:'round',stone:['#c9c2b4','#b4ad9f','#5e5850'],keyst:'#e2dccf'},segment:{arch:'segment',stone:['#f4f0e8','#dcd6ca','#7c776c'],keyst:'#4f9c94'},
      pointed:{arch:'pointed',stone:['#e6eee2','#c9d6c5','#64735e']},lintel:{arch:'flat',stone:['#a2a4ac','#80828c','#3c3e46'],lintel:true},
      rune:{arch:'flat',stone:['#a2a4ac','#80828c','#3c3e46'],lintel:true,rune:'#7fe0d6'},timber:{arch:'flat',stone:['#8a6640','#6e5034','#3a2818'],lintel:true,timber:true}},
    state:{shut:.45,leaf:.3,open:.25},touch:{studs:.4,grille:.3,lamp:.25,step:.35}},moat:{lap:{a:[.9,.8,.6,.4,.2],deep:'#3e6c92',wave:[11,.8],frames:8,fps:5,col:{grass:'#5888a2',swamp:'#5888a2',desert:'#5888a2',frost:'#c8dcec'},glint:['#e8f2f6',10,4,.85]},surf:{glint:[3,.6,3,.35,3],rip:{n:2,sp:.09,drift:4,len:[4,9],a:.55},col:{grass:['#8cb8d6','#2f5a82','#d8ecfa'],desert:['#8cb8d6','#2f5a82','#d8ecfa'],swamp:['#86ac8a','#2c4a40','#8ab08a'],frost:['#a8c8e0','#33608a','#e8f2fa']}},deck:20,road:28,over:14,bank:8,plank:['#8f6c45','#6d5133','#523b24'],post:'#3e2c1a',
  ditch:{floor:'#6e553a',face:['#b08f63','#94744d','#77593b'],shade:'#523e2a',far:12,side:5,lip:'#c2a678',specks:['#56422c',19],map:[110,85,58]}}};
/* a plan's shape (world/trace.js; doc/FORTIFICATIONS_DESIGN.md §5). TRACE.round: how square a round plan is (2 a circle); size: a
   walled shape's core, a share of its kind's (a yard is tight); mid: a tower at a side's middle stands that many tiles clear of the others */
const TRACE={round:3,size:{yard:.86,round:.92},mid:5};
