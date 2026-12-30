'use strict';
/* ---------- the orders your armies take from the map (world/armyorders.js ArmyOrders, ui/highcommand.js HighCommand;
   doc/COMMANDER_DESIGN.md; the owner, 2026-12-28: "how about the gameplay like using high commander mode where you can control army in
   big picture etc.") ----------
   A kind: label and icon (its button), to: what a tap sends it to (ground, hold: a holding, foe, friend, you), leash: how near a foe
   it can beat must be for it to turn on it, px (from its way; holding or escorting, from its post; none given: as far as it weighs
   them, WORLD_SCALE.ai.compFoes), col: its way's colour on the map, own: given and carried out here (the others are older:
   world/companions.js cpOrder). besiege and defend: a holding of a foe's, of yours (step 2; world/armysiege.js) */
const ARMY_ORDERS={
  go:{label:'Go',icon:'move',to:['ground','hold'],leash:45,col:'#f6e6b8',own:true},
  attack:{label:'Attack',icon:'attack',to:['foe'],leash:0,col:'#ff6a58',own:true},
  besiege:{label:'Besiege',icon:'ladder',to:['foehold'],leash:45,col:'#ff6a58',own:true},
  defend:{label:'Defend',icon:'shield',to:['yourhold'],leash:45,col:'#8fd67e',own:true},
  hold:{label:'Hold',icon:'hold',to:[],leash:80,col:'#f6e6b8',own:true},
  escort:{label:'Escort',icon:'shield',to:['friend'],leash:80,col:'#8fd67e',own:true},
  patrol:{label:'Patrol',icon:'region',to:[],col:'#f6e6b8'},
  follow:{label:'Follow',icon:'people',to:[],col:'#9fc0ff'},
  stay:{label:'Stay in town',icon:'house',to:[],col:'#f6e6b8'},
  return:{label:'Return',icon:'rally',to:['you'],col:'#9fc0ff'}
};
/* dare: a foe more than that many times as strong is too strong for it: it holds off and sends word. see: how far its scouts see, px
   (half in woods). word: hours it goes after a foe it has lost, to where it was last seen; chase: hours it goes after one foe at most.
   wait: hours it stands off from a strong foe across its way before it gives up; clear: the foe gone when that many times compFoes
   away. stuck: hours without a step before it says it cannot get on. at: arrived within that many px; by: how close it keeps to whom it
   escorts; gate: its place before a holding's gate, px apart from the next army's. post: what takes an order to it out of your sight, as fast as a letter
   (data/dispatches.js DISPATCH: a bird, as a courier is slower than an army on the march). pact: those sent at one foe attack it
   together (the owner, 2026-12-29: "Ok"): back: how far off the foe the first of them waits, px (in its sight, out of the reach it
   runs from: WORLD_SCALE.ai.compFlee); near: beside the one that waits within that, half of it its place; wait: hours at most */
const ARMY_RULES={dare:1.2,see:90,word:12,chase:48,wait:8,clear:1.5,stuck:5,at:10,by:34,gate:18,post:'bird',pact:{near:40,back:80,wait:24}};
/* your armies' sieges (world/armysiege.js ArmySiege). dare: its might against the walls' to storm by itself; poor: under that, too weak;
   camp: how far from its camp its siege still stands, px; tents: how far from its fire it stands, apart: from another army's place, px; post: how near its camp a foe must be for it to turn on it. held, broken: the
   share of an army lost inside a holding that holds, that falls. out, far: how near a holding's homes, and its middle, a raider brings
   its defenders out, px; look: hours between two looks */
const ARMY_SIEGE={dare:1.15,poor:.85,camp:70,tents:40,apart:60,post:80,held:.12,broken:.45,out:60,far:320,look:.25};
/* orders to the lords who serve you: those of the realm you rule (world/lordorders.js LordOrders; the owner, 2026-12-29: "Ok"), by
   letter. kinds: its button's label and icon, hold: aimed at a holding (a foe's to besiege, one of the realm's to defend), say: in a
   line of news, col: its way on the map. post: what carries the letter, and his answer back (data/dispatches.js DISPATCH); days: an
   order stands that long at most; cost: what an order costs of his regard for you. He refuses: rel: his regard for you at or under
   that; men: fewer men than that, or share: under that share of his full company (his losses; not to defend); odds: his might, with
   the lords sent there already, under that share of the walls' */
const LORD_ORDERS={post:'bird',days:14,cost:1,refuse:{rel:-20,men:9,share:.5,odds:.6},
  kinds:{besiege:{label:'Besiege',icon:'ladder',hold:true,say:'besiege',col:'#ff6a58'},defend:{label:'Defend',icon:'shield',hold:true,say:'defend',col:'#8fd67e'},
    join:{label:'Join me',icon:'people',say:'join you',col:'#9fc0ff'},free:{label:'Release',icon:'move',say:'serve under your orders',col:'#f6e6b8'}}};
/* supply lines (world/supplylines.js SupplyLines, ui/supplyview.js; doc/COMMANDER_DESIGN.md; the owner, 2026-12-30: "Go commander
   mode"). A siege camp eats a day of its food a day and is fed from a base, a holding of its side, along the road between them.
   start: the days of food a camp is pitched with; store: the most it keeps; bring: the days of food a day an open line brings;
   ration: food a man a day, out of the base's stores (a garrison's: economy.js foodNeed); spare: the days of its own food a holding
   must have to be a base. cut: how near the line a foe must stand to cut it, px; men: with that many fighters at least; half: a line
   cut that many hours of a day brings nothing that day. Hungry (no food left): the siege's days stand still; past desert hungry days
   a share loss of its men leave each day (down to least, no further); at lift hungry days an army or a lord lifts the siege.
   sit: a lord too weak to relieve a holding stands on the besiegers' line, that share of it from their camp.
   map (ui/supplyview.js, CSS px): w, dash: its line; col: open, bad: cut, foe: a foe's; wagon: its mark's size; pace: px a second
   it rolls; every: ms between two looks at which lines are known */
const SUPPLY_LINES={on:true,start:3,store:5,bring:2,ration:.25,spare:2,cut:26,men:6,half:12,desert:2,loss:.1,least:6,lift:5,sit:.5,
  map:{w:2,dash:[2,5],col:'#e9c46a',bad:'#ff5a48',foe:'#c8b8a0',wagon:12,pace:10,every:400}};
/* seen from above (ui/highcommand.js), CSS px. r: a marker's disc, on: the chosen one's; stem: its foot to its middle; tap: how near its
   middle a tap takes it, tapTo: how near a foe, a friend or a holding; step: two markers' middles at least; flag: its flag's height; font;
   way: a line's width (thin: of one not chosen), its dashes, its arrow; every: ms between two looks at what your armies see */
const HIGH_COMMAND={r:14,on:18,stem:28,tap:24,tapTo:22,step:[58,44],flag:17,font:11,way:{w:3,thin:1.75,dash:[7,5],head:10},every:300,
  ink:'#1a120b',face:'#2a1f16',halo:'rgba(20,12,6,.88)',text:'#fff3d2',gold:'#f3c552',fight:'#ff5a48'};
/* the region view (ui/regionview.js RegionView, world/sightings.js Sightings; doc/COMMANDER_DESIGN.md section 4; the owner, 2026-12-30: "Go
   commander mode"): from afar (the Country and Realm stops), whose land, where their hosts were last seen, your holdings' food and
   guards. on: false, the map as before; key: where its switch is remembered; every: ms between two looks at the holdings and hosts.
   land: your realm's land marked over the paper's own tints: px a tile of its kept picture (fewer on a wide map: most px across),
   tint: its alpha, rim: its edge's width (CSS px at any stop) and alpha, hatch: over a holding under siege or raided (its colour,
   the lines' gap and width, CSS px at any stop, their alpha, wash: the alpha of the same colour under them), look: ms between two
   checks that it still holds, keep: px at most of the view's kept picture of all that (a still camera's).
   seen: the hosts worth a mark: a foe's lord, a marshal, an invasion's host, a band of band men or more; in your sight, an army's
   scouts' (ARMY_RULES.see) or a holding's watch's (DEFEND.see, woods: its share of that into woods); forget: days a mark stays;
   most: marks kept; fresh: hours a mark of a host marching on a holding of yours still troubles it; r: a mark's size, pale: an old
   one's alpha; arrow: to the holding it marched on; tap: how near a tap takes it; cut: words dropped from a name on the map.
   plate: over a holding: h: its height, tall: with a word; pad, gap: between two; font; hit: a tap's reach at least, px; hungry:
   food for fewer days than that; thin: guards under that share of its room; ico, sp: its two signs and the gaps by them. Where it
   stands: slots: beside its holding's mark (right, left, under, over, then the corners), kept clear of a marker (flag: half its
   width with its words) and of every holding's mark as the paper draws it (gfx/farview.js: its icon by kind and stop; mark: half
   its width at least, name: its name under it, over: how far over it the province's danger stands (x the icon's scale) and overH:
   half that word's height); ring: round a holding fought over, that far past its mark.
   list: rows at most in the Armies window */
const REGION_VIEW={on:true,key:'ashmark.region',every:400,
  land:{px:3,most:1536,tint:.16,rim:[2,.85],hatch:{col:'#ff5a48',gap:11,w:1.25,a:.5,wash:.07},look:600,keep:3.2e6},
  seen:{band:12,woods:.55,forget:6,most:24,fresh:24,r:7,pale:.6,font:10,arrow:{w:1.5,a:.75,dash:[5,4],head:7},tap:22,col:'#ff6a58',cut:/^A host of /},
  plate:{h:18,tall:30,pad:6,gap:3,font:10,hit:44,hungry:3,thin:.5,ico:8,sp:3,flag:34,mark:10,name:14,over:26,overH:8,ring:4,
    slots:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]],
    bg:'rgba(26,18,11,.9)',bad:'rgba(92,22,16,.94)',rim:'#8a6f43',badRim:'#ff6a58',food:'#e9c46a',men:'#b9c6d8',text:'#fff3d2',word:'#ffb4a6'},
  list:8};
