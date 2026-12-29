'use strict';
/* ---------- a holding's defences: the types its pieces are (doc/FORTIFICATIONS_DESIGN.md; the owner, 2026-12-05: "each wall or
   door may have upgrades in the future. I plan to add more wall type, upgrades, also towers, defensive weapons, structures") ----------
   A holding's wall is cut into pieces (world/defences.js Defences.cut): a stretch of wall, a tower, a gate. Each has
   a type, a row here (world/defences.js Defences); a new type is a row and, for a new shape, a recipe (engine/defmodels.js
   PX.DEFENCE.towers, .gates). Every row knows its own key (id).
   base: the type each kind of piece has by its holding's wall level (WALL_N: none, palisade, stone, great) till it has its own
     (a holding's def, world/defences.js Defences#type); great: its one great tower's (the tall one by its keep); at: a tower's by
     its place on the ring (the owner, 2026-12-06: "plan and design to use variants"): corner, where the wall turns; mid, along a
     stretch; road, beside the gate of a great road; gate, beside any other (2026-12-06: a gate between two towers that stand over it, as on
     the owner's boards; none: tower's, as a wall's end's is); road: the gate's
     of a great road.
   wall: n its name; lv the wall level it stands for; z its walk's height (px); over: a tower's rise over it (px; a stone one's high enough for its door at the walk's height and stone over it: the owner,
     2026-12-07, "Fix tower door as provided picture, it should high enough to have door frame"; was 9 and 11); para: its
     parapet's height over the walk (px; none: 2. With its merlons a battlement to a man's waist, his knees between them: the
     owner, 2026-12-06, "is it a battlement and there should be a battlement instead of just a wall?"); crown: its
     parapet's merlons, or a palisade's stake points [long, high, the gap between, jag: every other one this much lower, a
     palisade's stakes cut at two heights] (px); thick: its parapet's thickness (px;
     none: 2. The owner, 2026-12-06: "Redesign the buildings and structures to be more detailed and like the reference": on
     the boards a battlement is blocks a man's hand broad, read from the map's height; ours were 5 by 2 px, a faint edging);
     mat, top, crownMat: its face's, its
     walk's and its crown's material (none: its culture's stone, PX.MODEL_LOOK fort); kerb: a low one along its walk's inner
     edge, this high (px; the owner, 2026-12-06: a wall seen from its side read as a plain strip); rail: that kerb's own
     merlons, as crown's (the owner's board of a wall-walk, 2026-12-06: an inner rail, lower than the outer parapet; none: a
     plain kerb); slit: an arrow slit in its face toward the country every so many half tiles; watch: sentries walk it;
     batter: its foot sloped out toward the country [high, out] (px; doc/CASTLE_PARTS_DESIGN.md §3.2, the references' plinth: its
     lowest high px stand out px, its face above set back by them), its towers' too; gallery: a passage in its thickness, a row of loops
     [z, every] (px up its face, one every so many half tiles; battle/wallgarrison.js holds more men on it, WALL_GARRISON.gallery);
     bind: a palisade's stakes bound across its face by ropes at these shares of its height. A palisade as whole as a stone wall
     (the owner, 2026-12-07: "Can you fix other tower and walls, battlement to have the same quality as stone one?": a plank walk
     edged by a picket, its towers flat roofs): a walk of boards (top 'boards', engine/defmodels.js) behind a parapet of logs cut
     at two heights, a rail of posts along its inner edge, its watch on it; over high enough for a tower's door at the walk.
   tower: look its recipe; out: how far it stands out of the wall (px); up: its rise over the wall's other towers (px; each
     goes straight up to its battlements, a gate too, none out on corbels: the owner's marked picture, 2026-12-28, "remove those
     weird platform around tower"); turrets: on its top's corners [n, r, up]
     (px: as many, so wide, so far over its parapet); mat: its
     own material (none: its wall's); roof: a roofed one's [form, rise, material (none: its culture's roof)]; banner: the holder's
     banner on one beside a north or south gate; flag: the holder's standard on its top; lamp: a light in it by night (its colour).
     A palisade's (2026-12-07): its gate's and its stretches' log towers open on top, a deck of boards in a parapet of stakes, a
     door at the walk; its corners' and its great one's a deck jutting over its logs (engine/defmodels.js gallery), the great one taller, the
     holder's standard on it.
   gate: look its recipe (none: an open way); rise: its height over the wall (px); mat: as a tower's; arch: its opening [wide,
     high], one to each tile of the map it spans (the owner, 2026-12-06: "gates should be bigger": a rider's height and more, as
     wide as its towers leave it, they standing over it as on the boards; a third 'sq': a square opening under a lintel, a timber
     gate's, its doors shut in it, no portcullis. A main gate's is twice as wide as a postern's, all its one tile takes with its
     jambs, and as tall as its gatehouse leaves it: the owner, 2026-12-28, "Is this the main gate? Make sure the main gate is
     big enough"; its towers stand back from it by as far as they stand out, gfx/defenceart.js DefenceArt.fit); horns: its posts' horns (their material); holes: pitch holes in its
     passage's roof, the pitch at it worse (battle/siegeworks.js SIEGE_FIGHT.pitch.holes; not drawn). An east or west gate, seen from its side: leaf: each of its doors [wide,
     high] (px); over its way a gatehouse of the same recipe across its wall, its arch toward you (2026-12-06; was a walk across it).
     base.postern: a postern's type by its wall (2026-12-07; world/mapplan.js MapPlan#rule: a small gate a tile wide, no towers
     of its own): a palisade's wicket, a stone wall's postern. Riders come by it too, so it clears one as every gate does (the owner,
     2026-12-27: "Make sure all units not clipping with walls etc."): DEFENCES.rider px, a tall helm's top on his mount; dike: a bank's,
     raised over it so far.
   A culture's own look of a type is the engine's (engine/defmodels.js PX.registerDefenceStyle, PX.DEFENCE.styles): what it says
   of a type is laid over the type's row (Defences.styled) ---------- */
const DEFENCES={
  rider:25,
  base:{wall:['fence','palisade','stone','great'],tower:[null,'log','square','square'],gate:['gap','posts','gatehouse','gatehouse'],great:[null,'lookout','great','great'],
    at:{corner:[null,'hoard','corner','corner'],mid:[null,'stake','mid','mid'],road:[null,'log','gatetower','gatetower'],gate:[null,'log','gatetower','gatetower']},road:['gap','posts','gatehouse','greatgate'],postern:['gap','wicket','postern','postern']},
  wall:{
    fence:{n:'Fence',lv:0,z:0},
    palisade:{n:'Palisade',lv:1,z:20,over:20,para:4,thick:3,crown:[3,5,0,2],mat:'stakes',top:'boards',crownMat:'log',kerb:2,rail:[2,3,4],bind:[.3,.72],watch:true},
    stone:{n:'Stone wall',lv:2,z:36,over:28,para:5,thick:4,crown:[9,5,7],kerb:3,rail:[4,2,4],slit:4,watch:true,batter:[8,2]},
    bank:{n:'Bank',lv:1,z:9,over:12,para:2,thick:3,crown:[2,5,2,1],mat:'soil',top:'moss',crownMat:'log',kerb:0,batter:[5,4],watch:true},
    mantle:{n:'Outer wall',lv:2,z:26,over:22,para:4,thick:3,crown:[7,4,6],kerb:2,rail:[3,2,4],slit:6,watch:true},
    great:{n:'Great wall',lv:3,z:44,over:30,para:5,thick:4,crown:[9,5,7],kerb:3,rail:[4,2,4],slit:4,watch:true,batter:[10,3],gallery:[20,2]}},
  tower:{
    log:{n:'Log tower',look:'square',out:4,up:4,mat:'log',banner:true},
    square:{n:'Square tower',look:'square',out:4,banner:true},
    lookout:{n:'Lookout',look:'hoard',out:4,up:14,mat:'log',flag:true},
    great:{n:'Great tower',look:'tiers',out:8,up:14,flag:true,turrets:[4,3,6]},
    stake:{n:'Stake tower',look:'square',out:2,up:-2,mat:'log'},
    hoard:{n:'Hoarded tower',look:'hoard',out:3,up:4,mat:'log'},
    corner:{n:'Corner tower',look:'round',out:5,up:3},
    mid:{n:'Wall tower',look:'square',out:2,up:-3},
    half:{n:'Half tower',look:'round',out:3,up:0,open:true},
    gatetower:{n:'Gate tower',look:'square',out:4,up:10,banner:true}},
  gate:{
    gap:{n:'Open way'},
    posts:{n:'Timber gate',look:'house',rise:22,arch:[28,30,'sq'],leaf:[14,14]},
    dike:{n:'Bank gate',look:'house',rise:26,arch:[28,28,'sq'],leaf:[14,12]},
    gatehouse:{n:'Gatehouse',look:'house',rise:24,arch:[28,44],leaf:[14,22],holes:true},
    greatgate:{n:'Great gate',look:'house',rise:26,arch:[28,50],leaf:[14,24],holes:true},
    wicket:{n:'Wicket',look:'house',rise:10,arch:[14,26,'sq'],leaf:[6,9]},
    postern:{n:'Postern',look:'house',rise:4,arch:[14,31],leaf:[6,10]}}
};
// (the salt a holding's walls draw their style by: world/defences.js Defences.look)
DEFENCES.look=7759;
/* (a line's kit (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.2, T1): the types its pieces are in place of base's, where its wall is
   stone or better (world/defences.js Defences kit). outer: a concentric castle's curtain, the line outside its main one: lower
   and thinner (mantle, a low stone wall with a walk), its towers half towers flush with its walk (half; open: open to the court,
   no shelter to whoever takes it, a rule of the fight's, T2), its gates a type under its main gate's. bank: a hillfort's curtain
   (fort G, T5): an earth bank (soil, a turf walk, its foot spread by its batter) crowned with stakes (the elves': a hedge,
   engine/defmodels.js), stake platforms for its towers, timber gates; any: at any wall level (a fort's palisade); ditch: a dry ditch dug round it (world/townwalls.js TOWN_WALL.ditch) */
DEFENCES.kits={outer:{wall:'mantle',tower:'half',gate:'posts',road:'gatehouse',postern:'postern'},
  bank:{wall:'bank',tower:'stake',gate:'dike',road:'dike',postern:'dike',any:true,ditch:true}};
for(const k of ['wall','tower','gate'])for(const id in DEFENCES[k])DEFENCES[k][id].id=id;
// (a culture's own look of a type: the engine's, engine/defmodels.js PX.registerDefenceStyle; its old name)
const DEFENCE_STYLE=PX.DEFENCE.styles;
