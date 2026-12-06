'use strict';
/* ---------- a holding's defences: the types its pieces are (doc/FORTIFICATIONS_DESIGN.md; the owner, 2026-12-05: "each wall or
   door may have upgrades in the future. I plan to add more wall type, upgrades, also towers, defensive weapons, structures") ----------
   A holding's wall is cut into pieces (scene/settlement.js SettlementLayout#pieces): a stretch of wall, a tower, a gate. Each has
   a type, a row here (world/defences.js Defences); a new type is a row and, for a new shape, a recipe (gfx/scenedraw.js
   DefenceArt.towers, .gates). Every row knows its own key (id).
   base: the type each kind of piece has by its holding's wall level (WALL_N: none, palisade, stone, great) till it has its own;
     great: its one great tower's (the tall one by its keep).
   wall: n its name; lv the wall level it stands for; z its walk's height (px); over: a tower's rise over it (px); crown: its
     parapet's merlons, or a palisade's stake points [long, high, the gap between] (px); mat, top, crownMat: its face's, its
     walk's and its crown's material (none: its culture's stone, PX.MODEL_LOOK fort); kerb: a low one along its walk's inner
     edge, this high (px; the owner, 2026-12-06: a wall seen from its side read as a plain strip); watch: sentries walk it.
   tower: look its recipe; out: how far it stands out of the wall (px); up: its rise over the wall's other towers (px); mat: its
     own material (none: its wall's); roof: a roofed one's [form, rise, material (none: its culture's roof)]; banner: the holder's
     banner on one beside a north or south gate; flag: the holder's standard on its top; lamp: a light in it by night (its colour).
   gate: look its recipe (none: an open way); rise: its height over the wall (px); mat: as a tower's; arch: its opening [wide,
     high]; horns: its posts' horns (their material). An east or west gate, seen from its side: leaf: each of its doors [wide,
     high] (px); span: the walk across it [wide, thick (px), crowned: a parapet on both its edges].
   DEFENCE_STYLE: a culture's own look (the owner's sheet of the five cultures' holdings, 2026-12-05): what it says of a type is
   laid over the type's row (Defences.styled), so a culture's style is the rows it changes; none: the plain one ---------- */
const DEFENCES={
  base:{wall:['fence','palisade','stone','great'],tower:[null,'log','square','square'],gate:['gap','posts','gatehouse','gatehouse'],great:[null,'lookout','great','great']},
  wall:{
    fence:{n:'Fence',lv:0,z:0},
    palisade:{n:'Palisade',lv:1,z:13,over:6,crown:[2,3,2],mat:'stakes',top:'plank',crownMat:'log'},
    stone:{n:'Stone wall',lv:2,z:22,over:9,crown:[5,3,3],kerb:2,watch:true},
    great:{n:'Great wall',lv:3,z:26,over:11,crown:[5,3,3],kerb:2,watch:true}},
  tower:{
    log:{n:'Log tower',look:'log',out:4,mat:'log',roof:['pyramid',10]},
    square:{n:'Square tower',look:'square',out:4,banner:true},
    lookout:{n:'Lookout',look:'log',out:6,up:10,mat:'log',roof:['pyramid',13],flag:true},
    great:{n:'Great tower',look:'square',out:8,up:14,flag:true}},
  gate:{
    gap:{n:'Open way'},
    posts:{n:'Timber gate',look:'posts',rise:9,mat:'log',leaf:[10,11],span:[6,2]},
    gatehouse:{n:'Gatehouse',look:'house',rise:9,arch:[20,19],leaf:[10,16],span:[8,3,1]}}
};
for(const k of ['wall','tower','gate'])for(const id in DEFENCES[k])DEFENCES[k][id].id=id;
const DEFENCE_STYLE=(()=>{const white={mat:'leagueStone'},pale={mat:'sylvanStone',crown:[2,4,3]},dark={crown:[7,3,2]},stakes={mat:'stakes',top:'plank',crownMat:'log',crown:[2,4,2]};return{
  vale:{},
  league:{wall:{stone:white,great:white},tower:{square:{look:'roofed',roof:['pyramid',9,'leagueTeal']},great:{look:'roofed',roof:['pyramid',17,'leagueTeal']}}},
  karn:{wall:{stone:dark,great:dark},tower:{square:{look:'round'},great:{look:'round'}}},
  sylvan:{wall:{stone:pale,great:pale},tower:{square:{look:'spire',out:2,roof:['cone',12,'leaf']},great:{look:'spire',out:5,up:12,roof:['cone',22,'leaf'],lamp:'150,230,244'}}},
  ashgor:{wall:{stone:stakes,great:stakes},tower:{square:{look:'log',mat:'log',roof:['pyramid',10]},great:{look:'legs',mat:'log',up:10,roof:['pyramid',9]}},
    gate:{gatehouse:{look:'posts',rise:12,mat:'log',arch:null,horns:'bone'}}}}})();
