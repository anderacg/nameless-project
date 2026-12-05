'use strict';
/* ---------- a holding's defences: the types its pieces are (doc/FORTIFICATIONS_DESIGN.md; the owner, 2026-12-05: "each wall or
   door may have upgrades in the future. I plan to add more wall type, upgrades, also towers, defensive weapons, structures") ----------
   A holding's wall is cut into pieces (scene/settlement.js SettlementLayout#pieces): a stretch of wall, a tower, a gate. Each has
   a type, a row here (world/defences.js Defences); a new type is a row and, for a new shape, a recipe (gfx/scenedraw.js
   DefenceArt.towers, .gates). Every row knows its own key (id).
   base: the type each kind of piece has by its holding's wall level (WALL_N: none, palisade, stone, great) till it has its own.
   wall: n its name; lv the wall level it stands for; z its walk's height (px); over: a tower's rise over it (px); crown: its
     parapet's merlons, or a palisade's stake points [long, high, the gap between] (px); mat, top, crownMat: its face's, its
     walk's and its crown's material (none: its culture's stone, PX.MODEL_LOOK fort); watch: sentries walk it.
   tower: look its recipe; out: how far it stands out of the wall (px); mat: its own material (none: its wall's); roof: a roofed
     one's [form, rise]; banner: the holder's banner on one beside a north or south gate.
   gate: look its recipe (none: an open way); rise: its height over the wall (px); mat: as a tower's; arch: its opening [wide, high] ---------- */
const DEFENCES={
  base:{wall:['fence','palisade','stone','great'],tower:[null,'log','square','square'],gate:['gap','posts','gatehouse','gatehouse']},
  wall:{
    fence:{n:'Fence',lv:0,z:0},
    palisade:{n:'Palisade',lv:1,z:13,over:6,crown:[2,3,2],mat:'stakes',top:'plank',crownMat:'log'},
    stone:{n:'Stone wall',lv:2,z:22,over:9,crown:[5,3,3],watch:true},
    great:{n:'Great wall',lv:3,z:26,over:11,crown:[5,3,3],watch:true}},
  tower:{
    log:{n:'Log tower',look:'log',out:4,mat:'log',roof:['pyramid',10]},
    square:{n:'Square tower',look:'square',out:4,banner:true}},
  gate:{
    gap:{n:'Open way'},
    posts:{n:'Timber gate',look:'posts',rise:9,mat:'log'},
    gatehouse:{n:'Gatehouse',look:'house',rise:9,arch:[20,19]}}
};
for(const k of ['wall','tower','gate'])for(const id in DEFENCES[k])DEFENCES[k][id].id=id;
