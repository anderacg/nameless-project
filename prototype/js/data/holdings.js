'use strict';
/* ---------- data: the kinds of holding. Everything that differs between a village, a fort, a town, a city and a castle lives in its
   entry here and is read through the holding itself (t.T, t.label, t.has(tab), ...). To add a kind: give it an entry, a
   class in world/holding.js (or reuse one), and holdings of that kind in places.js. ---------- */
// tier / next: its step on the growth path (camp 0 … city or castle 4) and the kinds it may grow into (holdingOf(t, next); nothing
// grows yet) · centre: what stands at its heart, by its first people (_: anyone; lots.js) · pop0 / popCap: people at the start /
// at most ·
// store: the market's room for each good · gar: garrison · patrol: the watch it sends out (size) and the guard it keeps (keep) ·
// wall0 / wallMax: fortification at the start / at best (WALL_N) · estMax: highest estate level · reach / growMax: its land, tiles
// out from it, and how far that grows in peace · ring / tries: how far from the centre its houses stand, how hard it looks for room ·
// needs / wants: what 100 of its people use each day (wants: luxuries, and a fort's or castle's arrows and bolts and the leather, steel and bowstaves of its armoury, which
// nobody makes now: doc/ITEMS_DESIGN.md §2b) · jobs: the work it offers (quests.js) · sack: gold for
// sacking it · income: a fief's daily base · handover: what a realm pays you for it · renown: for taking it · guards: extra
// caravan guards · tabs: its window · hires: the kinds of troop it raises (RACES) · train / tourney / broker / contract: what
// its barracks and tavern offer · mounts: which stables' horses it sells (MOUNTS where; 'local': by race and climate) ·
// herds: livestock grazes round it · rural: farms first, few trades · fort: a stockpile and no market or workshops ·
// temple: a temple and its priest (the town window's Temple, ui/town.js) · smoke: chimneys that smoke
// quarter (the owner, 2026-11-14: "the small village can store up mounts and entire army within just a small house?"): the men a
// holding has room to quarter; an army with more stays outside, camped by its gate (world/parties.js shelterWhy, gatefile.js)
const HOLDING_TYPES={
  // (a hamlet: the free folk's (no realm: doc/WORLD_DESIGN.md §6.3), a yard at its heart, a few homes and one estate, a militia
  // of three, no walls, no watch out on its land; grows into a village)
  hamlet:{n:'hamlet',quarter:12,tier:1,next:['village'],centre:{_:'hamlet'},pop0:30,popCap:70,store:80,gar:3,patrol:{size:0,keep:0},wall0:0,wallMax:0,estMax:1,
    reach:6,growMax:3,ring:6,tries:40,needs:{food:5,cloth:.3,timber:.5,tools:.2,ale:.3},wants:{},jobs:['beast','hunt'],
    sack:40,income:4,handover:30,renown:5,guards:0,tabs:['recruit','trade','jobs','tavern'],hires:['melee'],
    mounts:['any'],herds:true,rural:true,smoke:1},
  village:{n:'village',quarter:30,tier:2,next:['town'],centre:{_:'village'},pop0:60,popCap:140,store:150,gar:6,patrol:{size:3,keep:2},wall0:0,wallMax:1,estMax:2,
    reach:10,growMax:7,ring:9,tries:60,needs:{food:5,cloth:.4,timber:.6,tools:.3,ale:.4},wants:{},jobs:['bounty','beast','hunt','hunt'],
    sack:80,income:8,handover:60,renown:10,guards:0,tabs:['recruit','trade','stable','jobs','tavern'],hires:['melee','shield'],
    mounts:['any'],herds:true,rural:true,smoke:2},
  // (a town (the owner, 2026-11-06: only castles, forts and cities walled; one citadel a realm): open, its hall and market at its heart)
  town:{n:'town',quarter:120,tier:3,next:['city','castle'],centre:{_:'townhall'},pop0:200,popCap:420,store:320,gar:16,patrol:{size:6,keep:6},wall0:0,wallMax:0,estMax:3,
    reach:15,growMax:10,ring:10,tries:60,needs:{food:5,cloth:1,timber:.8,tools:.5,ale:.8,spice:.5,iron:.3},wants:{copper:.15,tin:.08,silver:.12,gold:.05,gems:.05,pearls:.03,leather:.2},
    jobs:['bounty','supply','courier','clear','beast','outlair','mend'],sack:300,income:25,handover:150,renown:25,guards:2,
    tabs:['recruit','trade','smith','stable','jobs','tavern'],hires:['melee','shield','ranged'],train:true,tourney:true,broker:true,contract:true,
    mounts:['any','town','local'],herds:true,temple:true,smoke:3},
  city:{n:'city',quarter:300,tier:4,next:[],centre:{_:'citadel'},pop0:320,popCap:700,store:480,gar:24,patrol:{size:8,keep:8},wall0:3,wallMax:3,estMax:3,
    reach:17,growMax:12,ring:12,tries:90,needs:{food:5,cloth:1.2,timber:.9,tools:.6,ale:1,spice:.8,iron:.4},wants:{copper:.2,tin:.1,silver:.18,gold:.08,gems:.08,pearls:.05,leather:.3},
    jobs:['bounty','supply','courier','clear','beast','supply','outlair','mend'],sack:450,income:40,handover:250,renown:40,guards:3,
    tabs:['recruit','trade','smith','stable','jobs','tavern'],hires:['melee','shield','ranged'],train:true,tourney:true,broker:true,contract:true,
    mounts:['any','town','castle','local'],herds:true,temple:true,smoke:4},
  // (a fort (the owner, 2026-11-06: "a new fort kind", between village and castle): a small walled post on its realm's frontier,
  // a palisade at the start, its tower and barracks at its heart, few people, a strong garrison, stores and no market)
  fort:{n:'fort',quarter:120,tier:3,next:['castle'],centre:{_:'fort'},pop0:40,popCap:90,store:140,gar:12,patrol:{size:5,keep:4},wall0:1,wallMax:2,estMax:1,
    reach:12,growMax:6,ring:7,tries:50,needs:{food:5,cloth:.4,timber:.6,tools:.4,iron:.4,ale:.4},wants:{arrows:1.5,bolts:.8,leather:.3,steel:.05,bowstaves:.2},
    jobs:['troops','bounty','clear','outlair','mend'],sack:100,income:8,handover:110,renown:18,guards:1,
    tabs:['recruit','stores','stable','jobs'],hires:['melee','shield','ranged'],
    mounts:['any','town'],fort:true,smoke:2},
  castle:{n:'castle',quarter:200,tier:4,next:[],centre:{_:'keep'},pop0:80,popCap:170,store:220,gar:18,patrol:{size:8,keep:6},wall0:3,wallMax:3,estMax:2,
    reach:18,growMax:10,ring:9,tries:60,needs:{food:5,cloth:.5,timber:.6,tools:.6,iron:.6,ale:.5},wants:{copper:.15,tin:.08,silver:.04,arrows:3,bolts:1.5,leather:.4,steel:.08,bowstaves:.3},
    jobs:['troops','courier','bounty','clear','outlair','mend'],sack:200,income:15,handover:200,renown:30,guards:2,
    tabs:['recruit','stores','smith','stable','jobs'],hires:['melee','shield','ranged','horse'],train:true,tourney:'ground',
    mounts:['any','town','castle','local'],fort:true,smoke:3}
};
// a temple's priest's blessing, once a day (ui/town.js Temple): morale
const BLESSING={morale:5};
/* a holding's places on the map (the owner, 2026-11-24: "Make holding have the same mechanic as camp where the shop and market should
   be interact at estate or certain buildings"; world/holdspots.js): on: the badges (off: a holding's window holds all its places, as
   before); near: how close to its centre (world px) they show; shops: the places with a building of their own, in the order they take
   houses, the barracks and stable by the gate first; at: the estate whose building a shop stands in where that estate is built; keep: its centre's badge's
   name by kind (the rest of its places; a castle, at every holding, your foe's too, where it is the way to besiege it: the owner,
   2026-12-20: "Can you add castle icon to interact with the holding?"); board: the place kept at the notice board before its hall, where that board stands (the 3D
   view's: the owner, 2026-12-17: "Can you make town board icon at the actual board object position?"); ico: each badge's picture
   (ui/icons.js); up: how high over its building's foot a badge stands (px; board: over the board's); css, gap, tap: the badges' size,
   the gap between two, a finger's slack round each (screen px, as a camp's); est: each estate's picture, a badge over its building
   where it stands built (its window: ui/estate.js; at your foe's too, the way to raid or wreck it), the market and the smithy only
   where no shop's badge stands there already (the owner, 2026-12-21: "Make icons for all other building to indicate the access and
   interaction"); taps: the buildings themselves answer a tap too (off: the badges alone, the owner, 2026-12-21: "Remove clicking at
   building that popup the menu. We use icons right?"; but a house your quest leads to: HoldingObject pickQuestHouses) */
/* a building's door on the map (world/lotdoors.js): out: px before its door your hero stands (his body's room off a wall); reach:
   px from there he, or the nearest of your band, is at it; near, wait, gain: standing still (not moved gain px for wait s) within
   near px of it, he is at it too, as near as the ground lets him; stuck: s he stands still further off, still on his way, before no way to it is taken; room: px to either side of him a footing bars his way within; least: px of room there
   must be before a door to stand at it (out and room: a lane he can walk; less: its next side); fit, body: px of room enough at the door itself, clear of a man's body (px to either side of him), on ground the march stands on, with a walk out of its lot from there (lotdoors.js DoorGround); face: how square to its lot's way
   a door's wall must look (the cosine); mid: a holding's centre's gate is the door within that many px of its front's middle; kinds: the model's decals that are doors; on false: a building is met where your army
   first reaches its lot, as before; sites: a cave, a ruin, a camp, an outpost entered at its own entrance the same way (false:
   where your army reaches its picture, as before) */
const LOT_DOOR={on:true,sites:true,out:8,reach:4,near:12,wait:.5,stuck:5,gain:.5,room:6,least:14,fit:12,body:3,face:.7,mid:4,kinds:/^(door|barn|forge|rune|gate|adit|arch|hatch|flap)/i};
// (far: px from you the badges of its arena and its tilt yard show from, farther than the rest: MAP_BADGES.near; the owner, 2027-01-02:
//  "How can i access to jousting and arena? Do we have icon for access?": none showed even beside a far yard: HoldSpots.reach)
const HOLD_SPOTS={on:true,taps:false,near:170,far:{tourney:170,joust:170},shops:['tourney','joust','recruit','stable','trade','smith','tavern'],at:{trade:'market',smith:'smithy'},board:'jobs',
  keep:{hamlet:'Yard',village:'Green',town:'Town hall',city:'Citadel',fort:'Fort',castle:'Keep'},
  ico:{trade:'stall',smith:'anvil',tavern:'mug',tourney:'tourney',joust:'joust',stable:'shoe',recruit:'recruit',jobs:'noticeboard',keep:'castle'},
  est:{farm:'wheat',pasture:'sheep',lumber:'axe',mine:'pick',quarry:'stone',port:'anchor',workshop:'spool',smithy:'anvil',brewery:'barrel',granary:'sack',market:'stall'},up:{lot:18,centre:28,board:9},css:26,gap:3,tap:5};
