'use strict';
/* ---------- data: trade goods, towns, castles, villages and bandit camps ---------- */
// trade goods live in the bag like any other item; stack is how many fit in one bag slot; cat: its category (data/items.js
// ITEM_CATS) where its kind's default (core/items.js Good: food, drink, a regional good's resource, else trade) is not it.
// food: the band eats any of these; spoil is the share of a stack that goes bad each day
const GOODS={grain:{n:'Grain',base:8,stack:30,icon:'sack',col:'#d8b860',food:true,spoil:0,d:'Keeps for months. Plain, but it fills bellies.'},
  meat:{n:'Meat',base:10,stack:20,icon:'meat',col:'#c0503a',food:true,spoil:.08,d:'From the hunt or the herd. Spoils within a couple of weeks.'},
  fish:{n:'Fish',base:7,stack:20,icon:'fish',col:'#8ab0c8',food:true,spoil:.1,d:'Cheap by the water. Spoils quickly.'},
  milk:{art:'loot_milk',n:'Milk',base:5,stack:20,icon:'jug',col:'#eeeae0',food:true,spoil:.2,d:'Fresh from the herds. Drink it within days.'},
  cheese:{n:'Cheese',base:13,stack:25,icon:'cheese',col:'#e8c040',food:true,spoil:0,d:'Hard dwarven and farm cheeses. Never spoils.'},
  // (ammo: no longer an item (doc/ITEMS_DESIGN.md §2b: a quiver holds your shots, full at every battle's start); the garrisons' own:
  // fletchers make them (data/economy.js MAKE workshop), forts and castles use them (HOLDING_TYPES wants); never in your bag)
  arrows:{n:'Arrows',base:2,stack:50,icon:'arrows',col:'#c8b48a',ammo:true,d:'Sheaves of arrows for a holding’s archers.'},
  bolts:{n:'Bolts',base:3,stack:40,icon:'bolts',col:'#9aa3ad',ammo:true,d:'Crossbow bolts for a holding’s garrison.'},
  fruit:{n:'Fruit',base:9,stack:25,icon:'fruit',col:'#d84a3a',food:true,spoil:.05,d:'Apples, dates and berries. Slow to spoil.'},
  iron:{cat:'resource',n:'Iron',base:28,stack:15,icon:'ingot',col:'#9aa3ad',d:'Heavy bars for smiths. Cheap in the mountain holds.'},
  cloth:{n:'Cloth',base:20,stack:20,icon:'bolt',col:'#b05a4a',d:'Bolts of woven cloth from the lowland towns.'},
  timber:{cat:'resource',n:'Timber',base:14,stack:15,icon:'logs',col:'#8b5a2b',d:'Cut logs from the forests. Bulky for what it is worth.'},
  furs:{cat:'resource',n:'Furs',base:24,stack:20,icon:'pelt',col:'#8a6a4a',d:'Keep your band warm in the frost: carry 1 for every 5 people.'},
  stone:{cat:'resource',n:'Stone',base:6,stack:25,icon:'stone',col:'#a7a49a',d:'Cut blocks from the quarries. Walls and halls are built of it.'},
  wool:{cat:'resource',n:'Wool',base:9,stack:25,icon:'wool',col:'#eeeae0',d:'Shorn from the herds. Weavers turn it into cloth.'},
  tools:{n:'Tools',base:48,stack:10,icon:'tools',col:'#9aa3ad',d:'Saws, picks and hammers from the smithies. Every building project and estate wears them out.'},
  ale:{cat:'water',n:'Ale',base:12,stack:15,icon:'barrel',col:'#c88a3a',d:'Brewed from grain. Towns drink it; content people work harder. On the road one is a person’s day of drink, and it lifts your band\u2019s spirits as it comes into your stores.'},
  spice:{n:'Spice',art:'item_spicejar',base:34,stack:25,icon:'jar',col:'#d87a30',d:'Light and precious. Worth the most per bag slot.'},
  // regional goods (res): only mines and ports whose land holds them bring them up (resources.js), so they are cheap at the source
  // and dear everywhere else
  copper:{n:'Copper',base:16,stack:15,icon:'ingot',col:'#cd7f32',res:'ore',d:'Soft red metal from the hills. Smiths cast bronze from copper and tin.'},
  tin:{n:'Tin',base:18,stack:15,icon:'ingot',col:'#c8ccd0',res:'ore',d:'Bright and brittle. Bronze needs it as much as copper.'},
  silver:{n:'Silver',base:60,stack:15,icon:'ingot',col:'#dfe4ea',res:'ore',d:'Mined deep in the mountains. Coin, plate and silver arms.'},
  gold:{n:'Gold',base:110,stack:15,icon:'ingot',col:'#e8c040',res:'ore',d:'Washed and dug from the desert hills and a few mountain seams.'},
  gems:{cat:'valuable',n:'Gems',base:90,stack:20,icon:'gem',col:'#d84a8a',res:'ore',d:'Rough stones from desert and mountain mines. Towns pay well for them.'},
  mithril:{n:'Mithril',base:240,stack:15,icon:'ingot',col:'#7fd8e8',res:'ore',d:'Light as silver, hard as steel. Found only under the frozen peaks.'},
  adamant:{n:'Adamantite',base:400,stack:15,icon:'ingot',col:'#b07af0',res:'ore',d:'The rarest metal of all, in a handful of deep mountain seams.'},
  salmon:{art:'loot_salmon',n:'Salmon',base:16,stack:20,icon:'fish',col:'#e88a6a',food:true,spoil:.08,res:'fish',d:'Caught in cold rivers and northern waters. Prized at every table.'},
  eel:{art:'loot_eel',n:'Eel',base:11,stack:20,icon:'fish',col:'#6a7a4a',food:true,spoil:.07,res:'fish',d:'Trapped in the bogs and slow waters of the swamp.'},
  pearls:{cat:'valuable',n:'Pearls',base:150,stack:25,icon:'pearl',col:'#f0ece0',res:'fish',d:'Dived for in warm southern waters. A fortune in a pouch.'},
  // the materials of arms and armour (the owner, 2026-12-04: "Rebalance economy add new item such as materials relevant to
  // equipments"): hides from the herds and the hunt (and the pelts and hides you sell), tanned to leather; charcoal burned from timber;
  // steel from iron and charcoal; bowstaves from the forests. Made by the estates (data/economy.js MAKE more), taken by the smith for
  // what it forges (FORGE, FORGE_PART), wanted by the garrisons (HOLDING_TYPES wants); mat: one of them (a holding's first
  // store of it by a hash, not a draw: world/economy.js Economy init)
  hides:{cat:'resource',mat:true,n:'Hides',base:12,stack:20,icon:'pelt',col:'#a07850',d:'Raw skins from the herds and the hunt. Tanners make leather of them; a market takes your pelts and hides as them.'},
  leather:{cat:'resource',mat:true,n:'Leather',base:26,stack:20,icon:'gloves',col:'#8a5a32',d:'Tanned hides. Smiths need it for gloves, boots, belts, saddles and barding.'},
  charcoal:{cat:'resource',mat:true,n:'Charcoal',base:9,stack:30,icon:'sack',col:'#4a4440',d:'Burned from timber in the woods. Every smithy fires its forge with it.'},
  steel:{cat:'resource',mat:true,n:'Steel',base:90,stack:15,icon:'ingot',col:'#c8d0dc',d:'Iron worked with charcoal at a smithy. Every iron piece a smith forges takes some.'},
  bowstaves:{cat:'resource',mat:true,n:'Bowstaves',base:20,stack:20,icon:'bow',col:'#a8743a',d:'Seasoned yew and ash from the forests, for bows and crossbows.'}};
// the road's drinks (world/supply.js SUPPLY.drink; ale, a trade good above, counts as one too; all three of the category Water): goods in the bag like any other
// (GOODS[id]), but no market trades them. They are kept out of GOODS's keys (not enumerable), so no holding stocks or prices them
// and the world's draws stay as they were. One of each is one person's day of drink (the owner, 2026-10-24). Water is carried in
// waterskins (CONTAINERS): a full one is the good water, an empty one skin_empty (of the category Water too, but no drink), filled
// free from a river, a lake, an oasis or a holding's well; markets and taverns sell empty ones at its base price; liquor is sold
// in taverns, at its base price
const DRINK_GOODS={water:{n:'Waterskin',base:2,stack:50,icon:'skin',col:'#6aa8d8',drink:true,d:'A full waterskin: one person’s day of drink. Your band drinks on the march: with something to drink, stamina drains at its normal rate. Drunk, it is an empty waterskin; refill it free beside a river, a lake, an oasis or a well.'},
  skin_empty:{cat:'water',n:'Empty waterskin',base:2,stack:50,icon:'skinflat',col:'#a8845a',d:'An empty waterskin. Fill it free beside a river, a lake, an oasis or a well: it holds one person’s day of drink. Markets and taverns sell them.'},
  liquor:{n:'Liquor',art:'item_liquor',base:56,stack:20,icon:'vial',col:'#d89a3a',drink:true,d:'Spirits from the taverns, one person’s day of drink. It lifts your band’s spirits more than ale as it comes into your stores, and counts as a drink on the road.'}};
for(const k in DRINK_GOODS)Object.defineProperty(GOODS,k,{value:DRINK_GOODS[k],enumerable:false});
/* what water is carried in (world/supply.js): each container's goods, full (a drink) and empty. Drunk, a full one turns empty;
   filled, an empty one full; with no empty ones nothing fills. One today, the waterskin (one person's day); bigger skins and
   barrels to come (the owner, 2026-10-24) */
const CONTAINERS={skin:{full:'water',empty:'skin_empty'}};
// the classic holdings: plain data, each made one of its kind, with its prices and its point, by makeHolding (holdings.js);
// realm: the realm it starts under; tx, ty: where it stood on the old hand-made map (224 x 160), which the classic seed's anchors
// are drawn from (worldplace.js classicAnchors)
const CLASSIC_PLACES=[
  {name:'Ashford',realm:'vale',races:['human'],kind:'city',clim:'grass',tx:36,ty:40,col:'#e8b94a',seed:1,mod:{grain:.7,iron:1.4,cloth:1.1,timber:1,furs:1.3,spice:1.4},note:'Farmland on open grassland. Grain is cheap here.'},
  {name:'Karn Hold',realm:'karn',races:['dwarf'],kind:'city',clim:'grass',tx:172,ty:44,col:'#5a8fe8',seed:2,mod:{grain:1.3,iron:.7,cloth:1.2,timber:1.3,furs:.7,spice:1.3},note:'Dwarven mining town below the peaks. Iron and furs sell cheap.'},
  {name:'Saltmere',realm:'salt',style:'port',races:['elf','human'],kind:'city',clim:'grass',tx:108,ty:124,col:'#78c474',seed:3,mod:{grain:1,iron:1.1,cloth:.75,timber:.65,furs:1.4,spice:1},note:'Forest port with weavers. Cloth and timber are cheap.'},
  {name:'Greywell',realm:'horde',races:['orc'],kind:'village',clim:'desert',tx:196,ty:128,col:'#c7a46a',seed:4,mod:{grain:.8,iron:1.5,cloth:1.3,timber:1.5,furs:1.5,spice:.6},note:'A desert village by a well. Grain, spice and recruits.'},
  {name:'Highmoor',realm:'vale',races:['human'],kind:'castle',clim:'grass',tx:64,ty:80,seed:5,note:'A stone keep on the moor. Hires mounted troops.'},
  {name:'Dunrak',realm:'karn',races:['dwarf'],kind:'castle',clim:'frost',tx:144,ty:20,seed:6,note:'A dwarven fortress cut into the frozen mountain. Hires mounted troops.'},
  {name:'Brinewatch',realm:'salt',style:'port',races:['elf','orc'],kind:'castle',clim:'swamp',tx:148,ty:92,seed:7,note:'A sea fort above the mire. Hires mounted troops.'},
  {name:'Thornwick',realm:'vale',races:['human'],kind:'village',clim:'grass',tx:16,ty:72,seed:8,mod:{grain:.7,iron:1.4,cloth:1.2,timber:.7,furs:1.4,spice:1.5},note:'A farming village on the western fields. Grain, timber and recruits.'},
  {name:'Elderglen',realm:'sylvan',races:['elf'],kind:'city',clim:'grass',tx:40,ty:116,seed:9,mod:{grain:1,iron:1.3,cloth:.9,timber:.6,furs:1.3,spice:1.2},note:'An elven town in the old woods. Timber is cheap here.'},
  {name:'Frosthelm',realm:'karn',races:['dwarf'],kind:'fort',clim:'frost',tx:200,ty:16,seed:10,mod:{grain:1.4,iron:.9,cloth:1.3,timber:1.2,furs:.6,spice:1.5},note:'A dwarven fort on the eastern ice. Hires spearmen and archers.'},
  {name:'Sunreach',realm:'horde',races:['orc'],kind:'city',clim:'desert',tx:160,ty:144,seed:11,mod:{grain:1.2,iron:1,cloth:1.2,timber:1.4,furs:1.6,spice:.65},note:'The orc capital on the spice road. Spice is cheap here.'},
  {name:'Brookhollow',realm:'vale',races:['human'],kind:'village',clim:'grass',tx:80,ty:28,seed:16,mod:{grain:.65,iron:1.4,cloth:1.1,timber:.8,furs:1.2,spice:1.5},note:'A mill village on a cold brook. Grain is cheapest here.'},
  {name:'Ironvein',realm:'karn',races:['dwarf'],kind:'village',clim:'frost',tx:116,ty:12,seed:17,mod:{grain:1.4,iron:.6,cloth:1.4,timber:1.3,furs:.8,spice:1.6},note:'A dwarven mining camp over a rich seam. Iron is cheapest here.'},
  {name:'Mossdell',realm:'sylvan',races:['elf'],kind:'village',clim:'grass',tx:28,ty:144,seed:18,mod:{grain:.9,iron:1.5,cloth:.7,timber:.65,furs:1.3,spice:1.3},note:'Elven weavers in a mossy hollow. Cloth and timber.'},
  {name:'Bonepit',realm:'horde',races:['orc'],kind:'village',clim:'desert',tx:180,ty:152,seed:19,mod:{grain:1.1,iron:1.2,cloth:1.5,timber:1.5,furs:.9,spice:.7},note:'An orc hunting camp ringed with bones. Spice and furs.'},
  {name:'Stonebridge',realm:'salt',style:'bridge',races:['human','dwarf'],kind:'town',clim:'grass',tx:92,ty:92,seed:20,mod:{grain:.9,iron:.9,cloth:1,timber:1,furs:1.1,spice:1.1},note:'A river-crossing market where humans and dwarves trade everything at fair prices.'},
  {name:'Gullhaven',realm:'salt',style:'port',races:['human','elf'],kind:'fort',clim:'grass',tx:128,ty:148,seed:21,mod:{grain:.9,iron:1.3,cloth:.8,timber:.9,furs:1.4,spice:.9},note:'A League sea fort on the south coast. Hires spearmen and archers.'},
  {name:'Silverbough',realm:'sylvan',races:['elf'],kind:'castle',clim:'grass',tx:60,ty:108,seed:13,note:'An elven keep grown from living trees. Hires mounted troops.'},
  {name:'Willowmere',realm:'sylvan',races:['elf'],kind:'village',clim:'grass',tx:16,ty:128,seed:14,mod:{grain:.85,iron:1.5,cloth:.9,timber:.6,furs:1.4,spice:1.3},note:'An elven village among the willows. Grain, timber and recruits.'},
  {name:'Skullrock',realm:'horde',races:['orc'],kind:'castle',clim:'desert',tx:200,ty:100,seed:15,note:'An orc stronghold on a skull-shaped crag. Hires wolf riders.'},
  {name:'Mirefen',realm:'salt',style:'stilt',races:['orc','human'],kind:'village',clim:'swamp',tx:76,ty:140,seed:12,mod:{grain:.9,iron:1.4,cloth:1.3,timber:.7,furs:1.5,spice:1.2},note:'Stilt huts above the bog where orcs and humans fish side by side. Grain, timber and recruits.'},
  {name:'Coldmarch',realm:'vale',races:['human'],kind:'fort',clim:'frost',tx:24,ty:14,seed:22,mod:{grain:1.2,iron:1.2,cloth:1.2,timber:.8,furs:.6,spice:1.6},note:'A Vale fort holding the frozen march to the north. Hires spearmen and archers.'},
  {name:'Wardenhall',realm:'vale',races:['human'],kind:'castle',clim:'grass',tx:48,ty:60,seed:23,note:'The Vale’s western bastion. Hires mounted troops.'},
  {name:'Millbrook',realm:'vale',races:['human'],kind:'village',clim:'grass',tx:60,ty:40,seed:24,mod:{grain:.6,iron:1.4,cloth:1.1,timber:.9,furs:1.3,spice:1.5},note:'Water mills and wide fields. Grain is cheap.'},
  {name:'Oakhurst',realm:'vale',races:['human'],kind:'town',clim:'grass',tx:100,ty:56,seed:25,mod:{grain:.9,iron:1.2,cloth:1,timber:.7,furs:1.2,spice:1.3},note:'A timber town in the oak country. Timber sells cheap.'},
  {name:'Coldforge',realm:'karn',races:['dwarf'],kind:'village',clim:'frost',tx:168,ty:12,seed:26,mod:{grain:1.4,iron:.7,cloth:1.4,timber:1.2,furs:.7,spice:1.6},note:'Forges in the snow. Iron and furs.'},
  {name:'Granitegate',realm:'karn',races:['dwarf'],kind:'castle',clim:'frost',tx:210,ty:50,seed:27,note:'A dwarven gatehouse over the eastern pass. Hires mounted troops.'},
  {name:'Deepdelve',realm:'karn',races:['dwarf'],kind:'town',clim:'grass',tx:128,ty:38,seed:28,mod:{grain:1.2,iron:.75,cloth:1.2,timber:1.2,furs:.9,spice:1.3},note:'A dwarven mining town that trades with the lowlands. Iron is cheap.'},
  {name:'Thistledown',realm:'sylvan',races:['elf'],kind:'fort',clim:'grass',tx:12,ty:100,seed:29,mod:{grain:.85,iron:1.5,cloth:.8,timber:.7,furs:1.4,spice:1.3},note:'An elven fort on the western downs. Hires spearmen and archers.'},
  {name:'Moonwell',realm:'sylvan',races:['elf'],kind:'town',clim:'grass',tx:36,ty:84,seed:30,mod:{grain:1,iron:1.4,cloth:.8,timber:.65,furs:1.3,spice:1.1},note:'An elven town around a silver spring. Timber and cloth are cheap.'},
  {name:'Fernhollow',realm:'sylvan',races:['elf'],kind:'village',clim:'grass',tx:56,ty:152,seed:31,mod:{grain:.9,iron:1.4,cloth:.85,timber:.7,furs:1.4,spice:1.2},note:'A fern-choked hollow by the southern sea. Timber and recruits.'},
  {name:'Dustfang',realm:'horde',races:['orc'],kind:'fort',clim:'desert',tx:216,ty:148,seed:32,mod:{grain:1.1,iron:1.3,cloth:1.5,timber:1.6,furs:1,spice:.6},note:'An orc fort in the southern dust. Hires spearmen and archers.'},
  {name:'Redspire',realm:'horde',races:['orc'],kind:'castle',clim:'desert',tx:176,ty:120,seed:33,note:'A red rock tower over the spice road. Hires wolf riders.'},
  {name:'Scorchwell',realm:'horde',races:['orc'],kind:'village',clim:'desert',tx:214,ty:72,seed:34,mod:{grain:.9,iron:1.4,cloth:1.4,timber:1.5,furs:1.3,spice:.65},note:'A well in the hot rocks. Grain, spice and recruits.'},
  {name:'Pearlbay',realm:'salt',style:'port',races:['human','elf'],kind:'village',clim:'grass',tx:104,ty:152,seed:35,mod:{grain:1,iron:1.3,cloth:.8,timber:1,furs:1.4,spice:.85},note:'Pearl divers and fishers on the south coast. Cloth and spice from the boats.'},
  {name:'Tidewatch',realm:'salt',style:'port',races:['human','orc'],kind:'castle',clim:'swamp',tx:124,ty:104,seed:36,note:'A League fort over the tidal marsh. Hires mounted troops.'},
  {name:'Crossmere',realm:'salt',races:['human','orc'],kind:'town',clim:'grass',tx:128,ty:70,seed:37,mod:{grain:1,iron:1,cloth:1,timber:1.1,furs:1.1,spice:1},note:'A crossroads market in the middle of Ashmark. Fair prices on everything.'}
];
// eaten first: whatever spoils fastest
const FOODS=Object.keys(GOODS).filter(g=>GOODS[g].food).sort((a,b)=>GOODS[b].spoil-GOODS[a].spoil);
// standing needed to hire by troop tier, and the trust your own race gives
const REP_NEED={1:15,2:30,3:50},RACE_TRUST=10;
/* the classic seed's terrain hints (doc/WORLD_DESIGN.md §8.15 step 2): what Ashmark's land must say about its places, read by the
   generator when the world is classic (worldgen.js: g.hints) as soft nudges, warped-falloff bumps of temperature, moisture or
   elevation, never stamps. Each hint: id; kind:
     sea: these ports on one bay of the sea, open to the frame on side, an inlet up to each (genLandHints);
     temp, moist: a bump of d (-1..1 of the field's range) over r tiles round at, or a band r tiles deep along side (dry: moisture
       down with it); clim: this climate at home in its reach, rarer elsewhere (GEN_CLIMATE.home);
     elev: a range of peaks r tiles off at, on side;
     island: at stands on land ringed by a narrow lake, joined by bridges;
     river: a great river from the highest ground of the north (from) to the coast on side to, past at (just east of it), crossed
       there by a bridge (genValleyHint);
   at: a holding's name, or several (its anchor, worldplace.js classicAnchors), or a point as shares of the map [x, y]; note: what
   it is for. Tuned on the classic seed at Normal (tests/worldgen.js, tests/rivers.js, tests/classicseed.js) */
const CLASSIC_HINTS=[
  {id:'southSea',kind:'sea',side:'s',ports:['Saltmere','Gullhaven','Pearlbay','Brinewatch','Tidewatch'],note:'a south coast, the League’s ports on one sea'},
  {id:'frostNorth',kind:'temp',side:'n',r:62,d:-1,note:'frost in the north'},
  {id:'frostMarches',kind:'temp',at:['Coldmarch','Granitegate'],r:12,d:-1,note:'frost too at Coldmarch and on the north-east heights by Granitegate'},
  {id:'desertSouthEast',kind:'temp',at:['Sunreach','Redspire','Skullrock','Greywell','Scorchwell','Bonepit','Dustfang'],r:22,d:1,dry:1,clim:'desert',note:'desert in the south-east, the Horde’s land'},
  {id:'greenWest',kind:'moist',at:['Elderglen','Mossdell','Willowmere','Fernhollow','Thistledown','Pearlbay','Gullhaven'],r:16,d:-.8,note:'the Sylvan woods and the League’s south coast green, not fen'},
  {id:'northPeaks',kind:'elev',at:[.44,.16],side:'n',r:16,note:'the northern peaks, where the great river rises'},
  {id:'karnPeaks',kind:'elev',at:'Karn Hold',side:'n',r:14,note:'Karn Hold below the peaks'}/* (r 14, was 20, 2026-11-17: the lab's range is narrower than the old one and kept 9 tiles off every anchor (worldgen.js GEN_HINT_ELEV), so at 20 its peaks stood past the 16 tiles north of the hold) */,
  {id:'willowIsle',kind:'island',at:'Willowmere',bridges:true,note:'Willowmere an island village with bridges (tests/routes.js)'},
  {id:'stonebridge',kind:'river',at:'Stonebridge',from:'n',to:'s',great:true,bridge:true,note:'a great river from the northern peaks to the south coast, past Stonebridge, bridged there'},
  {id:'fens',kind:'moist',at:['Mirefen','Tidewatch','Brinewatch'],r:26,d:1,clim:'swamp',note:'Mirefen, Tidewatch and Brinewatch in fen'}/* (r 26, was 20, 2026-11-17: with the League's bay put back (worldgen.js genLandHints) the fen round Brinewatch and Mirefen ended in a disc at 13-15 tiles: tests/classicseed.js) */
];
