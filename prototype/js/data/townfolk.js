'use strict';
/* ---------- townsfolk: the people of each holding and their day (world/townfolk.js; the owner, 2026-11-15: "Add people to the
   town and make their daily life routines") ---------- */
/* TOWNFOLK, the one table. on: false, no townsfolk (everything as before). near / forget: a holding's people about while you are
   this near it (px), forgotten past near + forget (made again from its seed). per: one out and about for every per of its people,
   least to most (a hamlet's few, a city's crowd); child: the share of them children, folk: of the rest, those with no trade (at
   home and on errands). gait / haste: their pace about the day and home from danger (data/world.js ON_FOOT.gait: everyone's on foot); kid: a child's, times. pad:
   the tiles round the town they walk in; square: the tiles either side of the gate and out from it (the market square before the
   centre); danger: a band or a beast this near (px) sends them in; alarm (the owner, 2026-12-30: "Why townfolks dont react to the figthing?"): a fight on the map within near px
   of one of its buildings: word of it goes out from the fight, px reach at once and pace px a s more, and who hears it runs (gait) for
   his own door, or, where the way there goes within shy px of the fight, for the nearest that does not; cry: the share who cry out as
   they start, most a fight, by what they are; calm: s after it before they dare come out; searches: the most ways they look for in a frame.
   day (shares of the day, Clock.frac: 0 dawn, .5 dusk): each wakes between wake's two, comes out to his door, is at work from his
   hour in work, at the square, the market or the well between noon's (noon: the share who go), back to work, in the evening
   (from eve's) at the tavern if there is one (tavern: the share who go) or chatting outside, home between home's two (inside,
   unseen, through the night); still out at late, he slips in at once.
   idle: at a stop, a while (wait), then maybe to another spot of it (shift), a turn (turn), and facing whoever stands within
   chat px. cost: a step's cost by the ground (roads cheapest: they keep to the streets and lanes); foot: times as much on a tile
   with something standing in it, a cart, a well, a garden (the one list: world/footgrid.js FootGrid.tile; dearer, never shut); off: times as much off their streets,
   lanes and square as drawn (TownWalk ways), slack: a corner cut costs at most this much more (tiles) than the way round it.
   work: each place of work, an estate's building by its key or a street's nook by its type (world/lots.js INNER,
   LOT_STREET.nooks): who works there (role), how many, and their look (gfx/people.js folkLook) or a peasant's trade (data/units.js
   peasantKind: the estates' workers' figures); at: their posts in turn (the first one's, the second's), by craft. craft (the owner,
   2026-12-04: "Do we have a blacksmith working there"): a post at a place of work, where one works in his trade's look: anvil (by
   the smithy's anvil, facing it: off px aside; his blow (a pose of sprites.js ATK_BASE), its tool, beat blows a second, sparks off
   the anvil each blow) and forge (before its fire, off px aside, working it: its fire flares, gfx/hearths.js). apart: px two posts of one lot keep from each other. greet: what one says when you click him, by what he is about (TownFolk mode; the
   owner, 2026-11-15: "clicking at town folks should not open the city dialogue"); where: where one is, by the same, as his
   house's page tells it (ui/house.js). knows: the shares of grown folk, not busy, who have something for you a day (work, the
   holding's jobs: there are some; news), the rest a word over their heads (world/townfolk.js TownDweller#knows; the owner,
   2026-12-05: "the box callout above town folks will happen only when that person dont have much things to interact") */
const TOWNFOLK={on:true,knows:{work:.25,news:.3},near:520,forget:120,per:8,least:3,most:28,child:.15,folk:.3,gait:'stroll',haste:'hurry',kid:1.25,pad:3,square:{w:2,d:3},danger:110,alarm:{on:true,near:60,reach:70,pace:55,gait:'run',shy:34,cry:.4,most:4,calm:8},searches:12,
  day:{wake:[.004,.04],work:[.05,.09],noon:[.19,.23],back:[.28,.32],eve:[.39,.44],home:[.47,.53],late:.6},noon:.55,tavern:.6,
  idle:{wait:[1.5,5],shift:.35,turn:.4,chat:16},cost:{road:1,open:1.3,hill:1.8,forest:2.4,other:1.6,foot:8,off:2.5,slack:.25},
  work:{smithy:{role:'smith',n:2,look:'smith',at:['anvil','forge']},market:{role:'trader',n:3,look:'merchant'},workshop:{role:'artisan',n:2,look:'folk'},
    brewery:{role:'alewife',n:1,look:'innkeeper'},granary:{role:'granary keeper',n:1,look:'steward'},stall:{role:'stallholder',n:1,look:'merchant'},
    well:{role:'water carrier',n:1,look:'folk'},cart:{role:'carter',n:1,trade:'farmer'},barrels:{role:'cooper',n:1,trade:'farmer'},
    crates:{role:'porter',n:1,trade:'farmer'},woodpile:{role:'woodcutter',n:1,trade:'woodcutter'},haystack:{role:'farmhand',n:1,trade:'herder'}},
  craft:{anvil:{act:'overhead',tool:'hammer',beat:1.6,off:4,sparks:4},forge:{act:'swing',tool:'dagger',beat:.7,off:5,sparks:0}},apart:6,
  greet:{anvil:['Mind the sparks!','Strike while the iron\'s hot, they say.','Need a blade? Ask inside.'],forge:['Hot work, this.','Stand back from the fire, friend.','Iron won\'t heat itself.'],work:['Busy day. Mind the cart.','Can\'t stop, there\'s work to do.','Good day to you.'],noon:['Fine weather for the market.','Heard the roads are bad of late.','Good day, traveller.'],
    tavern:['The ale here is the best for leagues.','Buy a round, will you?','Evening, stranger.'],chat:['Evening.','Mind how you go.','A quiet day, thank the gods.'],
    door:['Morning.','Up early, are we?','Good morning.'],play:['Are you a knight?','Can I see your sword?','Catch me if you can!'],home:['Off home, it\'s late.','Stay safe out there.']},
  cries:{folk:['Guards! Guards!','Murder in the streets!','Inside, quick!','Bar the door!','Run!'],child:['Mother!','They\'re fighting!']},
  where:{anvil:'at the anvil',forge:'at the forge',home:'at home',door:'at the door',work:'at work',errand:'on errands',noon:'out at midday',tavern:'at the tavern',chat:'outside, talking',play:'at play in the square'}};
