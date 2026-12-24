'use strict';
/* ---------- encampments (doc/ENCAMPMENTS_DESIGN.md; the owner, 2026-11-14: "make them have some people standing there have their
   life", "camp can be more larger area or have more tents etc based on people live there") ----------
   Each kind of camp (its place in the list is a camp's kind, world/encampments.js Encampment; the first six were the old
   travellers'): n, race (null: the people of the land it stands in), goods sold, col (its colour), special (bless, song, counsel,
   alms), d (what you see riding in), see (what your scouts call it); pop: how many live there [least, most]; life: settled (stays),
   seasonal or wandering (moves on after stay days); ground: where it pitches (road: 2-4 tiles off a road; wood: a wood's edge;
   hills: under the mountains; desert; wild: far from holdings and roads; water: by water, near a road); roles: who lives there,
   [role, share], filled in order (ENCAMP_ROLES); count: how many on the base world (ENCAMP.count); mercs: sellswords to hire
   (levy: its own folk as levies); beasts: its pack animals and herds grazing by it ([critter, how many]: data/critters.js); away: its tiles from every holding at least (else data/world.js SITE_AWAY's camps'; refugees nearer, by the people they fled to); props: its pieces round the tents (ENCAMP_PROPS), [kind, how many]; tents: their look (gfx/campart.js:
   styles, the first its biggest tent's, then by each tent's seed; cloth and trim colours) */
const ENCAMP_KINDS=[
  {key:'merchants',props:[['wagon',2],['crates',3],['barrels',2]],tents:{styles:['pavilion','marquee','ridge','porch','bell'],cloth:['#d8ccb0','#c8b890','#3d74d6'],trim:['#b03a2a','#d8a840']},n:'Merchant caravan',race:'human',goods:['cloth','spice'],col:'#3d74d6',pop:[8,14],life:'wandering',ground:'road',count:2,mercs:true,
    roles:[['trader',.3],['guard',.3],['drover',.25],['cook',.15]],d:'Wagons circled for the night, guards dozing by the fire.'},
  {key:'prospectors',beasts:[['goat',2]],props:[['cart',1],['barrels',3],['sacks',2]],tents:{styles:['ridge','porch','pup','ridge'],cloth:['#9a7a58','#8a6a4a','#b09070'],trim:['#5a4a3a','#c08040']},n:'Dwarf prospectors',race:'dwarf',goods:['iron','cheese'],col:'#8a6a4a',pop:[5,10],life:'seasonal',ground:'hills',count:1,mercs:true,
    roles:[['miner',.5],['guard',.25],['smith',.15],['cook',.1]],d:'Dwarves with picks and pack ponies, arguing over a map.'},
  {key:'wanderers',props:[['woodpile',1],['sacks',2]],tents:{styles:['pavilion','bell','porch'],cloth:['#5a9a6a','#4f8a4e','#9ac8a8'],trim:['#e8e0b0','#c8d8e8']},n:'Elf wanderers',race:'elf',goods:['timber','fruit'],col:'#3f8a3e',pop:[5,9],life:'wandering',ground:'wood',count:1,mercs:true,
    roles:[['ranger',.5],['singer',.3],['cook',.2]],d:'A quiet camp under lanterns. They watch you a while before they greet you.'},
  {key:'hunters',props:[['rack',2],['woodpile',2]],tents:{styles:['tepee','hut','yurt','tepee'],cloth:['#a07850','#8a6040','#b89068'],trim:['#7e2a26','#d8d0bc']},n:'Orc hunters',race:'orc',goods:['furs','meat'],col:'#7e2a26',pop:[6,12],life:'seasonal',ground:'wood',count:2,mercs:true,
    roles:[['hunter',.5],['skinner',.2],['child',.2],['cook',.1]],d:'Meat on spits and trophies on poles. They laugh loudly as you ride in.'},
  {key:'pilgrims',props:[['shrine',1],['cart',1],['sacks',2]],tents:{styles:['bell','ridge','marquee','pup'],cloth:['#ece6d4','#d8d0bc'],trim:['#c8a040','#7a98c8']},n:'Pilgrims',race:null,goods:['grain','fruit'],col:'#e8e4d0',special:'bless',pop:[6,16],life:'wandering',ground:'road',count:2,
    roles:[['priest',.1],['pilgrim',.9]],d:'Robed pilgrims singing softly. They offer bread and blessings.'},
  {key:'minstrels',props:[['wagon',1],['stall',1],['barrels',2]],tents:{styles:['pavilion','marquee','bell'],cloth:['#c58af0','#e0a040','#d85050','#50a0d0'],trim:['#f0e070','#f4f0e8']},n:'Minstrels',race:null,goods:['cloth','spice'],col:'#c58af0',special:'song',pop:[4,8],life:'wandering',ground:'road',count:1,
    roles:[['player',.6],['dancer',.25],['cook',.15]],d:'Painted wagons and a fiddle. They trade songs for coin and news.'},
  {key:'burners',poor:true,props:[['mound',2],['woodpile',3]],tents:{styles:['leanto','hut','leanto'],cloth:['#7a7468','#8a8070'],trim:['#4a4440','#6a5a4a']},n:'Charcoal burners',race:'human',goods:['timber','tools'],col:'#5a5650',pop:[4,8],life:'settled',ground:'wood',count:1,
    roles:[['burner',.4],['woodcutter',.35],['child',.25]],d:'Smoking mounds of earth by the trees, and soot-black folk tending them.'},
  {key:'nomads',beasts:[['camel',2],['goat',3]],props:[['crates',2],['barrels',3],['sacks',3]],tents:{styles:['yurt','marquee','pavilion','yurt'],cloth:['#c86a40','#d8a040','#a04030','#e0c890'],trim:['#3a5a9a','#e8e0d0']},n:'Desert nomads',race:'human',goods:['spice','cloth'],col:'#d8a040',pop:[8,16],life:'seasonal',ground:'desert',count:1,mercs:true,
    roles:[['herder',.35],['guard',.25],['trader',.2],['child',.2]],d:'Wide tents of dyed wool, goats, and veiled riders who greet you with water.'},
  {key:'hermit',poor:true,props:[['woodpile',1]],tents:{styles:['leanto','hut'],cloth:['#8a7a5a'],trim:['#5a4a3a']},n:'Hermit',race:'human',goods:[],col:'#9a8a6a',special:'counsel',pop:[1,1],life:'settled',ground:'wild',count:1,see:'a hermit’s camp',
    roles:[['hermit',1]],d:'One small tent, a fire and a bent old man who seems to have been expecting you.'},
  {key:'refugees',poor:true,away:10,props:[['cart',1],['sacks',3],['barrels',1]],tents:{styles:['leanto','pup','leanto'],cloth:['#a89a80','#8a8270','#b0a490'],trim:['#6a5a4a','#8a6040']},n:'Refugees',race:null,goods:[],col:'#b0a890',special:'alms',pop:[6,14],life:'settled',ground:'water',count:1,levy:true,
    roles:[['folk',.55],['child',.3],['guard',.15]],d:'Ragged tents by the water, folk who fled their homes. They look at your band with hope and fear.'}
];
const TRAVELERS=ENCAMP_KINDS;// (the old name)
/* who does what: look (people.js folkLook's: their dress) or unit (a soldier of their race: melee or ranged); work by day (fire: at the
   fire; ring: walks round the camp; goods: by the wares; tend: about the animals and carts; tent: at his tent's door (a burner: at
   his mound); out: out to work on the ground round it, to (wood, rock, grass, any); pray: kneels at midday; play: music and dance
   by the fire; run: a child at play; idle: about the tents); watch: keeps the night's watch; child: smaller. Talked to (a click on
   him): at (the place of its page he opens: trade, hire, fire) and say (what he does as you come up, after his name and calling);
   chores: the camp's chores he takes (CAMP_CHORES; none given: ENCAMP.chores.any; []: none, he keeps to his calling);
   act: what he is seen doing at his own work, [act, tool] (a smith hammering at his tent, a burner at his mound) */
const ENCAMP_ROLES={
  trader:{look:'merchant',work:'goods',chores:['haul'],at:'trade',say:'spreads out the wares for you'},guard:{unit:'melee',work:'ring',watch:true,chores:[],at:'hire',say:'sizes you up, and names a price for a sword'},
  drover:{look:'groom',work:'tend',chores:['feed','haul','water','mend'],at:'trade',say:'pats a wagon and says the traders will see you'},cook:{look:'innkeeper',work:'fire',chores:['cook','cook','water','stoke','forage'],at:'fire',say:'offers you a bowl from the pot'},
  miner:{look:'smith',work:'out',to:'rock',chores:['chop','mend','haul','water'],at:'trade',say:'shows you a lump of ore, grinning'},smith:{look:'smith',work:'tent',act:['work','hammer'],chores:['mend','chop','haul'],at:'trade',say:'hammers on, and points you to the goods'},
  ranger:{unit:'ranged',work:'out',to:'wood',watch:true,chores:['stoke','water','forage'],at:'hire',say:'watches you in silence, then nods'},singer:{look:'folk',work:'play',chores:['water','forage','haul','stoke','wash'],at:'fire',say:'hums a tune and waves you to the fire'},
  hunter:{unit:'ranged',work:'out',to:'wood',watch:true,chores:['stoke','water','racks'],at:'hire',say:'eyes your weapons and laughs'},skinner:{look:'folk',work:'tent',act:['work','dagger'],chores:['racks','racks','wash','water','haul'],at:'trade',say:'scrapes a hide and grunts at the furs for sale'},
  priest:{look:'priest',work:'pray',chores:['shrine','stoke'],at:'fire',say:'blesses your road'},pilgrim:{look:'folk',work:'pray',chores:['water','firewood','chop','stoke','mend','haul','forage','wash','shrine','shrine'],at:'fire',say:'murmurs a prayer for you'},
  player:{look:'innkeeper',work:'play',chores:['water','haul','stoke','mend'],at:'fire',say:'plays a few notes in your honour'},dancer:{look:'folk',work:'play',chores:['water','forage','wash','stoke'],at:'fire',say:'twirls past and laughs'},
  burner:{look:'smith',work:'tent',act:['kneel',null],chores:['firewood','chop','water'],at:'trade',say:'wipes the soot away and points you to the charcoal'},woodcutter:{look:'folk',work:'out',to:'wood',chores:['chop','chop','stoke','mend'],at:'trade',say:'leans on the axe and points to the woodpile'},
  herder:{look:'folk',work:'out',to:'grass',chores:['feed','water','mend'],at:'trade',say:'whistles to the goats and greets you'},hermit:{look:'priest',work:'out',to:'any',chores:['water','firewood','chop','stoke','forage'],at:'fire',say:'has been expecting you'},
  folk:{look:'folk',work:'idle',at:'fire',say:'asks whether you have news of home'},child:{look:'folk',work:'run',child:true,chores:['water','forage'],at:'fire',say:'stares at your banner, then runs to tell the others'}
};
/* a camp's chores (the owner, 2026-11-29: "make them have chore to do not just sitting only at the camp fire, give them some
   schedule"; world/encampments.js CampChore): n (what he is doing, told on him), and its legs in turn, each a walk to a place of
   the camp (at) and a while there (time s, [least, most]) seen at it (act: chop, an overhead blow again and again; work, a swing;
   kneel; none: standing), a tool in his hand the while (tool: gfx/people.js WPN), and what he has on his back when he leaves
   it (take: gfx/people.js LOADS, a pail the churn, firewood the logs, stores a sack, forage a basket; null: put down).
   The places (CampChore.AT): fire (beside it), pot (at it, the cook's side), pile (the woodpile; none: a chopping place by the fire),
   water (the bank of the nearest water within ENCAMP.chores.reach tiles; none: its barrels), wood (the nearest wood's edge within
   reach; none: its woodpile), tents (beside one of the tents), door (his own tent's), goods (its wagon, cart, crates, sacks or
   barrels), beasts (one of its animals), grass (open ground just past the tents), shrine, rack. A chore one of whose places the
   camp lacks is not taken there (no feeding with no animals, no shrine but the pilgrims') */
const CAMP_CHORES={
  water:{n:'fetching water',legs:[{at:'water',act:'kneel',time:[1.5,3],take:'herder'},{at:'pot',act:'kneel',time:[1,1.5],take:null}]},
  firewood:{n:'gathering firewood',legs:[{at:'wood',act:'chop',tool:'axe',time:[4,7],take:'woodcutter'},{at:'pile',act:'kneel',time:[1,1.5],take:null}]},
  chop:{n:'splitting firewood',legs:[{at:'pile',act:'chop',tool:'axe',time:[5,9]}]},
  stoke:{n:'feeding the fire',legs:[{at:'pile',act:'kneel',time:[.8,1.2],take:'woodcutter'},{at:'fire',act:'kneel',time:[2,3],take:null}]},
  cook:{n:'cooking',legs:[{at:'pot',act:'work',tool:'dagger',time:[5,9]}]},
  mend:{n:'mending a tent',legs:[{at:'tents',act:'work',tool:'hammer',time:[4,8]}]},
  haul:{n:'carrying stores',legs:[{at:'goods',act:'kneel',time:[1,2],take:'farmer'},{at:'door',act:'kneel',time:[1,1.5],take:null}]},
  feed:{n:'feeding the animals',legs:[{at:'goods',act:'kneel',time:[1,2],take:'farmer'},{at:'beasts',act:'kneel',time:[3,5],take:null}]},
  forage:{n:'foraging',legs:[{at:'grass',act:'kneel',time:[3,5]},{at:'grass',act:'kneel',time:[3,5],take:'fisher'},{at:'pot',act:'kneel',time:[1,1.5],take:null}]},
  wash:{n:'washing clothes',legs:[{at:'water',act:'kneel',time:[5,8]}]},
  shrine:{n:'praying at the shrine',legs:[{at:'shrine',act:'kneel',time:[5,9]}]},
  racks:{n:'tending the drying racks',legs:[{at:'rack',act:'work',tool:'dagger',time:[4,7]}]}};
/* the numbers: count (each kind's number grows with the world's land, (land / the base's)^pow, at least one: the owner, "at least one
   for each and scale based on the world"); poor: a poor group's, its camp makeshift (lean-tos and pup tents, bedrolls by the fire:
   world/campsite.js CAMP_SITE.makeshift; the owner, 2026-11-15, "Same goes for poor group of people"); tents (a tent for every per people, most at most, within rings rings round the fire: CampSite.place); stay (days a seasonal or wandering
   camp stays: [least, most]); gap (tiles to the next camp); the day (Clock.frac, its first half daylight): its parts in turn, each
   [till, what the camp does]: meal (all to the fire and seated, the cook on his feet at the pot, one guard still walking the ring),
   work (each at his calling, ENCAMP_ROLES work, with a chore between by his work's share: chores.share), chores (the camp's hour
   of chores, CAMP_CHORES: each takes one after another, by chores.hour's share), fire (the evening round the fire), then night
   (asleep, the watch up); dusk: its animals stand from then; pray (the pilgrims' midday prayer, from to); chores: any (the chores
   of one whose role names none), share (by a role's work: the share of his working time he gives to chores; idle folk all of it, a
   guard none), hour (the same in the hour of chores: all but these), reach (tiles: how far for water and wood), tries (chores
   tried for one the camp has the places for), beat (blows a second at a chopping or a hammering), out (what one who works out on
   his ground is seen doing there and brings back, by his ground: act, tool, load); folk (their pace px, a child's run x, how long they stop [least, most],
   how far out to work, tiles [least, most], how long at it; graze: its animals' tether (out px past the tents) and how far
   they wander from it (r px), their pace and stops; route: a walk longer than this (tiles) goes by the router (its ways
   round water and rock), near: how far a camp's people are kept for (px from you), most drawn,
   seat: the ring round the fire, px; open: the share of it left empty, the far side of the fire; row: more than row[0] seated,
   every other one row[1] px further out; sit: a seated figure's rows of legs, and the rows they are drawn in; rest: the ways one sits as a model in the 3D view, by which he is (gfx/rig3d.js rests); danger px: a band or beast that near sends them in; clear: px
   they keep from a tent's or a piece's picture [at its sides, over and under it] as they walk round it, null: straight through;
   cell: px of the grid their way round them is found on; gap: px between two seats at the fire, one moved out from under a
   tent's picture); travellers: the first kinds who travel and may camp anywhere, among a ruin's broken walls too (sites.js RUIN_OCC) */
/* a camp's pieces, drawn pixel by pixel (gfx/campart.js CampArt.prop): stack: n of it heaped in one pile (the owner: "if they are a
   cluster then just stack them"), else each on its own; smoke: a thin smoke over it (a charcoal mound); ring: px past the tents
   they stand at; gap: px kept from a tent and from one another */
const ENCAMP_PROPS={wagon:{},cart:{},stall:{},shrine:{},rack:{},mound:{smoke:true},crates:{stack:true},barrels:{stack:true},sacks:{stack:true},woodpile:{stack:true},ring:12,gap:13};
// (ground: where a camp whose tents cannot stand moves its fire when first drawn, r px round it, every step px: Encampment#ground)
const ENCAMP={ground:{r:64,step:12},travellers:6,count:{pow:.5},tents:{per:3,most:8,rings:2},stay:{seasonal:[20,40],wandering:[3,8]},gap:24,
  day:{parts:[[.035,'meal'],[.18,'work'],[.2,'meal'],[.31,'chores'],[.455,'work'],[.5,'fire']],dusk:.5,pray:[.2,.24]},
  chores:{any:['water','firewood','chop','stoke','mend','haul','forage','wash'],share:{idle:1,pray:.8,fire:.8,play:.6,tend:.6,tent:.45,out:.3,goods:.2,run:.2,ring:0},hour:{ring:0,goods:.5,run:.5},reach:5,tries:4,beat:3,
    out:{wood:{act:'chop',tool:'axe',load:'woodcutter'},rock:{act:'chop',tool:'pick',load:'miner'},any:{act:'kneel',load:'fisher'}}},
  folk:{graze:{r:10,pause:[3,9],out:22},route:2,gait:'stroll',run:1.5,pause:[1.5,4],out:[3,6],work:[4,9],near:520,most:16,seat:13,open:.25,row:[8,5],sit:[6,3],rest:['rest','rest:cross','rest:warm','rest:cross'],danger:90,ring:10,clear:[3,1],cell:2,gap:4},
  // (its services' icons on the map (world/encampments.js CampSpots; the owner, 2026-11-18: "interactable icons ... for each camp sites",
  //  "icons when close"): shown within near px of you and in your sight; css: the shared illustrated badge's size in CSS px;
  //  up: world px over its ground by what it stands at (a tent, a piece, the fire); gap: CSS px kept between two, and off your hero;
  //  tap: CSS px of slack round one for a finger; ico: the ui/icons.js illustrated symbol of each service)
  icons:{near:120,css:26,up:{tent:20,prop:13,fire:11},gap:3,tap:5,ico:{trade:'stall',hire:'recruit',fire:'fire'}}};
/* every badge over a place on the map, a camp's, a holding's, a lair's (world/encampments.js MapBadges; the owner, 2026-12-19: "Can you
   make these icon shown when near buildings?"): each shows only while you are within near px of what it stands over, coming in
   over the fade px past it (drawn fainter the farther, none past near + fade); a camp's, a holding's or a lair's own near still says
   which places are looked at */
// (hot: the badge the mouse is on, or on whose building, grown scale times, lit with a gold glow, the rest dimmed to dim; eased at
//  ease a second: the owner, 2026-12-21, "In pc, make buttons more focus than the building")
const MAP_BADGES={on:true,near:80,fade:24,hot:{scale:1.35,ease:16,dim:.7,glow:'232,185,74'}};
