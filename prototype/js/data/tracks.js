'use strict';
/* ---------- data: tracks on the map (world/tracks.js keeps them, gfx/tracks.js draws them; doc/WORLD_DESIGN.md §12.7, the owner's
   2026-10-23). Every band that moves on the map leaves a trail: a point every sample px it walks, its men's prints drawn along it.
   One system for all (the owner, 2026-12-01: "can we have just one tracks system for all? The only difference that can happen is
   like how often or how many tracks are generated based on unit size, and tracks shapes"): your band's, a lord's, a beast's, the
   same store, the same prints, the same fade; only how many (by its size) and their shape (by who walks) differ.
   How clear a print is: its ground (snow, sand, marsh, wet ground by the water, grass, a road's dust), times its cover's; none on
   water, fords, the peaks and a bridge's deck. How long it lasts: its climate's life in hours (a road's, short), cut by the weather
   there (the frost's snow fills them fastest, the desert's wind too).
   Who sees them: your own always while they last, anyone's fresh ones too; older ones by Scouting. Units: px, game hours, Scouting
   levels (0-10). ---------- */
const TRACKS={on:true,head:true,// (head: laid at a marched army's foremost man, world/tracks.js trackHead)

  // a trail's point every sample px walked; a jump of more than gap samples (into a holding, out of one, a ferry) starts a new trail
  sample:24,gap:4,
  // between two points, the walker's head every tip px (tipMost at most): the line a stretch's prints lie on, never saved (the owner,
  // 2026-12-02: "The foot tracks are bending with character like a line joint": the newest stretch was drawn bent from its last point
  // to the head, swinging round that point as the band turned)
  tip:4,tipMost:24,
  // the points kept in all, the oldest dropped first (slack: how far over the cap before they are cut back), never older than keep hours
  cap:4000,slack:400,keep:48,
  // how clear a print is (0-1) on each ground (the prints your men left under their feet before 2026-12-01: worldterrain.js
  // stepPrint's), times its cover's off the roads (hills and woods fainter); bank: px from drawn water its ground is wet
  ground:{snow:1,sand:1,marsh:1,wet:1,grass:.85,dirt:.75,paving:.3},
  cover:{open:1,hill:.6,forest:.6},bank:6,
  // the hours a print lasts on open ground in clear weather, by its climate (the desert's wind fills them fast) …
  life:{grass:36,frost:30,desert:14,swamp:30},
  // … and how many times faster the weather fills them (the frost's snow the fastest; a blizzard's and a sandstorm's faster still:
  // data/weather.js, every kind)
  weather:{clear:1,cloudy:1,fog:1,heat:1,rain:2,storm:2.5,snow:3,blizzard:5,sandstorm:5},
  // on a road (the owner, 2026-10-23): dust prints on a dirt road (a track between places, an estate's track: ground.dirt), faint on a
  // great road's paving (ground.paving); the hours they last, short (the traffic and the carts tread them out; the weather cuts them too)
  road:{life:{dirt:10,great:5}},
  // others' tracks, by your Scouting (lv): none older than age[0] + age[1] x lv hours, nor farther than your sight x
  // (range[0] + range[1] x lv) (at most your sight); your own, and anyone's younger than fresh hours (as a band's prints under its
  // men's feet always showed: 2026-12-01), in all your sight while they last
  see:{age:[3,3],range:[.25,.075],fresh:2},
  // their card: from read[0] how many, how and which way; from read[1] who and how old; from read[2] their name and the hour.
  // A first reading of a trail trains Scouting by train
  read:[2,5,8],train:2,
  /* how often and how many (gfx/tracks.js drawTracks): each man walks his own line, a print every step px (a left, then a right, side
     px either side of it; a wagon's ruts and a dragged furrow, a dash a step), straying up to stray px; a band walks in files file px
     apart, as wide as spread x (its men's root - 1) px either side of its middle; at most rank men of a file drawn (the rest walk in
     their prints) and most in all; max prints a frame, the newest trails first (as many as the men's own prints kept before: some 2 ms
     headless) */
  step:{foot:2.6,hoof:3.2,paw:2.6,rut:3,drag:3},side:.8,stray:.4,
  file:{foot:3,hoof:5,paw:3,rut:0,drag:0},spread:2.2,rank:3,most:48,max:4000,
  // how dark at their clearest (a print's deep middle; its rim rim of that)
  alpha:.8,rim:.5,
  // their colour on each ground (r, g, b); a bounty's band's once you have read one of its trails (a faint gold)
  col:{snow:[110,130,170],sand:[150,112,66],marsh:[44,38,24],wet:[96,78,52],grass:[50,42,26],dirt:[54,38,22],paving:[54,38,22],known:[232,200,96]},
  // how a kind of beast walks (monsters by their kind; game: a size 1 animal paws, a bigger one hooves); the rest on foot
  beast:{wolf:'paw',boar:'hoof',tiger:'paw',bear:'paw',spider:'paw',troll:'foot',scorpion:'paw',wyrm:'drag',slime:'drag',griffin:'paw'},
  /* the prints' shape, by who left them (world/tracks.js Track#art): men in boots (soldiers, a band), refugees barefoot, riders
     hooves, a wagon's ruts; a beast by its kind (beast), game by its size (big, small); else by its style (style). Each shape
     (gfx/tracks.js printMask): a foot (PRINT_FOOT's, k times), a round pad (pad fine px across, k times), a wagon's two ruts k px
     apart or a dragged furrow k px wide */
  art:{who:{you:'boot',lord:'boot',patrol:'boot',cparty:'boot',band:'boot',refugee:'bare',caravan:'ruts'},mounted:'hoof',
    beast:{wolf:'paw',boar:'cloven',tiger:'cat',bear:'bear',spider:'talon',troll:'troll',scorpion:'talon',wyrm:'drag',slime:'drag',griffin:'talon'},
    game:{big:'cloven',small:'paw'},style:{foot:'boot',hoof:'hoof',paw:'paw',rut:'ruts',drag:'drag'}},
  shape:{boot:['foot',1],bare:['foot',.9],troll:['foot',1.6],hoof:['pad',1.1],cloven:['pad',1],paw:['pad',1],cat:['pad',1.1],bear:['pad',1.4],talon:['pad',1.1],ruts:['rut',5],drag:['drag',2]},
  pad:1.2,
  // what the card calls each style (mounted people: mounted)
  how:{foot:'on foot',hoof:'hooves',paw:'paws',rut:'wagon wheels',drag:'something dragged',mounted:'mounted'}
};
/* the game's trails as leads (the owner, 2026-12-03: "Make hunting more fun, add tracks tracking so the game use track as a leads
   (currently only show in gold when hunting begins)"; world/huntleads.js HuntLeads): a trail of wild game whose newest prints are at
   most fresh hours old (+ hunt × your Hunting, + your pets' lead, data/pets.js) and whose animals still roam shows in the known gold on
   the map; hold on it and Follow the trail: your band walks along it, every re (s) aiming ahead hops points past the nearest; stalk: while
   you follow and for quiet s after you find them, the herd sees you only within this share of its shy reach (critters.js
   WildlifeThreats: as a stalking hunter's noticeAt; that herd only); found: the herd in your sight, xp of Hunting for the find (train,
   once a herd); stall: re-aims in a row your band has not moved before the trail is lost */
const HUNT_LEADS={fresh:4,hunt:.08,most:12,re:.5,ahead:2,stalk:.45,quiet:20,train:3,far:900,stall:8};
