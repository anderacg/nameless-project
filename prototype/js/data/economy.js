'use strict';
/* ---------- data: the economy: estates and walls, what they make, what people need, taxes, building materials, caravans ---------- */

/* estates and walls (estates.js): t.bld = {farm:lv, …}, t.wall = 0..its kind's wallMax (holdings.js) */
const ESTATES={
  farm:{n:'Farmland',goods:['grain','fruit'],cost:70,ground:'open',work:'farmer',d:'Fields: 6 grain and a little fruit a day per level (less in frost, desert and swamp).'},
  pasture:{n:'Pasture',goods:['meat','milk','cheese','wool','hides'],cost:80,ground:'open',work:'herder',d:'Herds behind a fence: meat, milk, cheese, 2 wool and a hide a day per level.'},
  lumber:{n:'Woodcutter',goods:['timber','charcoal','bowstaves'],cost:60,ground:'forest',work:'woodcutter',d:'A logging camp: 4 timber a day per level; it burns half a timber into 1 charcoal and cuts a few bowstaves.'},
  mine:{n:'Mine',goods:['iron'],cost:120,ground:'rock',work:'miner',d:'A mine in the hills: 3 iron a day per level.'},
  quarry:{n:'Quarry',goods:['stone'],cost:90,ground:'rock',work:'miner',d:'Cut stone for walls and halls: 4 stone a day per level.'},
  port:{n:'Port',goods:['fish','spice'],cost:140,ground:'shore',work:'fisher',d:'Piers and boats: 5 fish a day per level, and ships bring spice.'},
  workshop:{n:'Weavers & Tanners',goods:['cloth','leather','arrows','bolts','furs'],cost:90,ground:null,d:'Turns 2 wool into 2 cloth and 2 hides into 1.5 leather a day per level, and its fletchers make arrows and bolts of timber; trappers bring furs in the frost.'},
  smithy:{n:'Smithy',goods:['tools','steel'],cost:110,ground:null,d:'Turns 1 iron and 1 charcoal into 1 tools a day per level, and as much again into half a bar of steel.'},
  brewery:{n:'Brewery',goods:['ale'],cost:80,ground:null,d:'Turns 2 grain into 2 ale a day per level. Ale keeps people content.'},
  granary:{n:'Granary',goods:[],cost:90,ground:null,d:'+50% storage per level, food spoils half as fast, and more people can live here.'},
  market:{n:'Market',goods:[],cost:110,ground:null,d:'Stalls and a counting house: +3 gold a day in dues per level, and caravans set out more often.'}
};
// some estates need others first: a brewery needs the grain of level-2 farmland, weavers and tanners a pasture's wool and hides,
// a market a granary to store what it trades
const ESTATE_NEEDS={brewery:{farm:2},workshop:{pasture:1},market:{granary:1}};
/* what each place of work needs of its land (the owner's play-test, 2026-10-23: "I don't want mine or any other buildings to spawn
   or build in the area that is not relevant to them"), besides its ground (ESTATES ground; lots.js lotGround, landFits): fertile:
   its building and its fields on fertile ground (FERTILE); wood: this share of the tiles in and round its building wooded; rock:
   this share of its building's tiles at the rock (a hill, or beside a mountain); ore: an ore vein of its holding's land within this
   many tiles of its building; face: its back to the rock; pier: water for a pier (lots.js pierOk). A holding with no such spot in
   its land has no such estate, and is never offered one (buildings.js canHave): why, the Fief's reason */
const ESTATE_LAND={
  farm:{fertile:true,why:'No fertile open ground'},
  pasture:{why:'No open grazing ground'},
  lumber:{wood:.4,why:'No forest near'},
  mine:{rock:.75,ore:3,face:true,why:'No ore in this land'},
  quarry:{rock:.75,face:true,why:'No hills or rock near'},
  port:{pier:true,why:'No water for a pier'}};
// fertile ground: all but the desert's dry sand; there, ground at least this moist (WM.moist, 0-255), or water within this many tiles
const FERTILE={moist:20,water:3};
const WALL_N=['No walls','Palisade','Stone walls','Great walls'],WALL_COST=[0,100,300,650];

/* what each estate makes per level per day, from what (inputs come out of the holding's stock), and what people need (economy.js);
   more: its other lines of work, each the same (the owner, 2026-12-04: "Rebalance economy add new item such as materials relevant to
   equipments"): a woodcutter's bowstaves and charcoal, a pasture's hides, a workshop's tanners and fletchers, a smithy's steel */
const MAKE={
  farm:{out:{grain:6,fruit:.8}},pasture:{out:{meat:1.5,milk:2,cheese:.6,wool:2},more:[{out:{hides:1}}]},lumber:{out:{timber:4},more:[{out:{bowstaves:.25}},{in:{timber:.5},out:{charcoal:1}}]},
  mine:{out:{iron:3}},quarry:{out:{stone:4}},port:{out:{fish:5,spice:.6}},
  workshop:{in:{wool:2},out:{cloth:2},more:[{in:{hides:2},out:{leather:1.5}},{in:{timber:.5},out:{arrows:6,bolts:3}}]},
  smithy:{in:{iron:1,charcoal:1},out:{tools:1},more:[{in:{iron:1,charcoal:1},out:{steel:.5}}]},brewery:{in:{grain:2},out:{ale:2}},
  market:{},granary:{}
};
const FARM_CLIM={grass:1,frost:.5,desert:.7,swamp:.75};
const WORKERS=8; // people needed per estate level
// daily needs per 100 people: by kind of holding (holdings.js needs; food is pooled across every kind of food)
const TAX_RATE=[.04,.07,.11],TAX_N=['Low','Normal','High'];

/* where the regional goods are found (resources.js): ore veins on hills and mountains, fishing grounds in the water, by climate.
   Weights: how likely a vein of each ore is, on a hill and on a mountain, and in each climate; a fishing ground's catch by climate */
const ORE_W={
  copper:{hill:3,mount:1,clim:{grass:1,swamp:1,desert:1,frost:.3}},tin:{hill:2,mount:.8,clim:{grass:1,swamp:.8,desert:.5,frost:.6}},
  iron:{hill:2.5,mount:2.5,clim:{grass:1,frost:1.2,desert:.8,swamp:1}},silver:{hill:.3,mount:1.2,clim:{grass:1,frost:1,desert:.6,swamp:.4}},
  gold:{hill:.25,mount:.6,clim:{grass:.4,frost:.3,desert:1.6,swamp:.3}},gems:{hill:.2,mount:.5,clim:{grass:.5,frost:.4,desert:1.4,swamp:.6}},
  mithril:{hill:0,mount:.3,clim:{grass:.1,frost:1.4,desert:0,swamp:0}},adamant:{hill:0,mount:.12,clim:{grass:.4,frost:.6,desert:.8,swamp:1.2}}};
const FISH_W={salmon:{grass:1,frost:1.6,desert:0,swamp:.2},eel:{grass:.4,frost:0,desert:0,swamp:1.8},pearls:{grass:.2,frost:0,desert:.6,swamp:.1}};
// what a mine or port brings up per level from each vein or fishing ground in its land (rich ones up to twice that)
const RES_RATE={copper:3,tin:2.5,iron:3,silver:1,gold:.5,gems:.4,mithril:.2,adamant:.12,salmon:2,eel:2.5,pearls:.15};
const RES_RANGE=WORLD_SCALE.econ.resRange,HOME_RANGE=WORLD_SCALE.econ.homeRange;// tiles from a holding to the veins and waters it works (to its own home deposit)
// what a smith takes from its holding's stock to forge a piece of each material tier (wood, bronze, iron, silver, gold, mithril,
// adamant), for a piece of the tier's middle worth (10 x 2^tier): a piece takes its share by its worth (between FORGE_PART.w's), so
// a ring less, a mail more; it forges only what its holding has the metal for. Its metal about half a piece's worth (was twice a
// piece's own: 2 bars each; the owner, 2026-12-04: "Rebalance economy"), the iron tier of steel
const FORGE=[{timber:.4},{copper:.35,tin:.35},{steel:.25},{silver:.75},{gold:.8},{mithril:.75},{adamant:.9}];
// besides: leather for the stitched and strapped, bowstaves for bows (by the piece's kind, BASES), when its holding has them; w: a
// piece's share of its tier's metal, at least and at most
const FORGE_PART={leather:{n:.5,bases:['gloves','boots','belt','greaves','saddle','saddlebags','barding','chanfron','pack']},bowstaves:{n:1,bases:['bow','crossbow']},w:[.5,3]};
// a smith's price: a piece's own (Gear cost), metal its share of it, that share by what its metal costs in this market (its price ÷ its
// base, between lo and hi): cheap at the mines, dear far from them
const SMITH_PRICE={metal:.5,lo:.7,hi:1.6};
// trophies sold at a market go into its stock as the goods they are (pelts and hides as hides, spider silk as cloth; per trophy), and
// fetch their worth by that good's price there (its price ÷ its base, between lo and hi); the rest their worth as ever
// commissions (the owner, 2026-12-04: "For Not done, do it": your own materials to a smith; ui/town.js Smithy commission): a piece of
// any kind and tier made of your materials, its metal, leather and bowstaves (forgeOf) in whole bars from your bag (what is left of a
// bar the smith's stores', its worth at its market off the fee, past it paid to you); work: its fee, a share of the piece's own price. beast: the beasts'
// own pieces from their trophies (data/monsters.js MATS) and what else each takes; the dragon's none (it leaves no trophy)
const COMMISSION={work:.4,beast:{fangdagger:{pelt:3,iron:1},fangcharm:{pelt:3},tuskcharm:{tusk:3},clawblade:{tigerpelt:1,iron:1},bearcoat:{bearhide:2,leather:1},
  silkvest:{silk:4,leather:1},widowcloak:{silk:6},trollhide:{trollhide:3,leather:1},trollclub:{trollhide:1,timber:2,iron:1},scorpplate:{venom:4,leather:1},
  wyrmspear:{scale:1,steel:1,timber:1},wyrmeye:{scale:1,gems:1},wyrmscale:{scale:1,steel:1,leather:1},griffcharm:{feather:1,silver:1},griffhelm:{feather:2,steel:1}}};
const TROPHY_INTO={into:{pelt:{hides:1},hide:{hides:1},rabbitfur:{hides:.3},bearhide:{hides:3},trollhide:{hides:4},tigerpelt:{hides:4},silk:{cloth:1}},lo:.6,hi:1.6};

/* building projects: gold, plus materials from the holding's own stock */
const ESTATE_MAT=(k,lv)=>({timber:6*lv,tools:lv,...(['mine','quarry','port','market','granary','smithy'].includes(k)?{stone:5*lv}:{})});
const WALL_MAT=[null,{timber:30,tools:2},{stone:60,timber:10,tools:6},{stone:120,iron:15,tools:12}];

/* the Realm economy setting, realm treasuries, and your caravans (hire cost, guard cost, daily upkeep, how many) */
const ECON_MODES={full:['Full','Realms pay for every soldier, garrison and wall from taxes, and feed their armies from their holdings. A broke or starving realm loses soldiers and sues for peace.'],
  light:['Light','Realms pay half, may run into debt, and never lose soldiers to it. Shortages still slow their recruiting.'],
  off:['Off','Realms raise armies and garrisons for free, as in older versions. Markets, people and caravans still work.']};
const TREAS0=300;
const PCV={hire:50,guard:12,upkeep:2,guardUp:1,max:6};

/* people on the map: workers' colors, what a robbed worker carries, why refugees leave */
const JOBS={farmer:{col:'#c8a24a',tool:'#d8c890'},herder:{col:'#8a6a3a',tool:'#a8783a'},woodcutter:{col:'#5a7a3a',tool:'#c9ced8'},miner:{col:'#6a6a7a',tool:'#9aa3ad'},fisher:{col:'#4a7aa8',tool:'#d8c890'}};
const JOB_GOODS={farmer:['grain',4],herder:['meat',3],woodcutter:['timber',3],miner:['iron',2],fisher:['fish',4]};// (a miner and a fisher carry their holding's own catch: jobGood)
const REFUGEE_WHY={crowded:'there is no room left for them',sacked:'their home was sacked',raided:'raiders burned their fields',hunger:'there is no food',siege:'the siege',hardship:'hard times',conquest:'new masters'};
/* buying back (ui/trade.js Buyback; the owner, 2026-11-12: "let you buy things back in case player accidentally sold their items"):
   what you sell from your bag, each kept by the market that bought it for days days, the last max of them (the oldest go first),
   at the price it paid you (markup: a share more; 0, the same, so nothing is made or lost by it) */
const BUYBACK={on:true,max:30,days:7,markup:0};
