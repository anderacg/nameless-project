'use strict';
/* ---------- the plans a fort or a castle is laid out by (doc/CASTLE_LAYOUT_DESIGN.md §3, §4.2, §6, step 3; the owner,
   2026-12-07: "make it like a real castle layout", "Can you have more layout variations? Not just fix to a perfect shapes",
   "Please complete 3 as well") ----------
   A row an arrangement, by kind (§4.1). A, the first: a fort's one ward, its hall across from its gate; a castle's keep in its
   own ward at a back corner. Step 5's that are one ward (the owner, 2026-12-07: "All, I love them all!"): a castle's F, the
   Water castle: one tight ward, its keep its greatest corner tower. A fort's C, the Ringwork: an oval, no straight side; E, the
   Road fort: long and narrow along its great road, its gate at one end; F, the Horde ring: a round stockade, its dwellings in
   a ring round its court (its fire: engine/buildmodels.js firepit). Step 5's joined wards and open sides (the owner,
   2026-12-08: "Ok go step 4, 5 and 6"): a castle's B, Wards in a row: three wards one behind the other, each its own width,
   the keep's at the far end; C, a Ring within a ring: the keep's ward in the middle, the court and the buildings all round
   it; D, a Shell on a mound: the keep's ward across the back, its back corners cut round, the bailey before it; E, a Spur:
   a wedge, its back to a cliff and no wall there. A fort's B, a Motte and bailey: its hall in a ward of its own against its
   back wall, the yard before it; D, a Promontory: water or rock on three sides, a wall across its neck:
   - front, deep: the tiles within its curtain along its front and from its front to its back, least and most. Its sides fall
     on the slot grid (world/lots.js LOT_GRID), so only some of these can be: the seed picks among them;
   - keep: where its keep stands, at the back: mid, across from its gate; corner, in a back corner; tower, in a back corner
     against its curtain, no ward of its own; row, at the middle of its back in a ward of its own, wards before it (wards);
     ring, in a ward of its own in the middle (back: the tiles at least behind that ward; pad: that ward its keep's least box
     this many tiles wider a side);
   - wards (row): its walled wards from the back, each its keep's least box w tiles wider a side (as wide as its curtain at
     most) and, past the first, d tiles deep (the seed picks); the last of them faces its court. Each wall between two
     wards an inner wall with a gate (world/mapplan.js WallLine); its curtain the outline of them all, a narrower ward's
     sides its own where bite (else each ward's wall its own all round but its back); shell: its first ward's back corners cut this many tiles (the seed picks), round;
   - open: no wall where its line is on rock or water (back: its back; sides: every side but its front), the wall ending
     in a tower each side (world/mapplan.js MapPlan#lay); cliff: the share of those sides' line that must be so;
   - wedge: its front corners cut this many tiles (the seed picks), its back ones square;
   - tall: its keep stands over its towers, as one in a ward of its own (CASTLE_PLANS.inner keep);
   - ward: its keep's own ward, tiles a side, kept clear of every other building (its own wall is step 4's);
   - big: the widest building a slot takes (a brewery's yard): where the plan leaves no room for one, one side's band is that deep;
   - cuts: what a corner's cut may be, tiles, each corner its own by the seed (a round wall's are its shape's: TOWN_WALL.oct);
   - walls: the wall each building likes, the first first (back, side, front); a house where none is named;
   - nooks: its court's small things; postern: one in its back wall, where its works have not taken it (TOWN_WALL.gates);
   - round: its wall round by its plan, whatever its culture's trace (its eight sides: TOWN_WALL.oct; every corner cut); grow:
     its box that much wider and deeper where its wall is round (fit round's, its own); along: its depth along
     its great road, its front at one end of it; ring: its buildings spread round its court (slot ring), not wall by wall;
     holds: its box fitted to what it holds (the Ringwork): these front, deep and grow in place of its own, and the least
     box of them whose court has room for the widest of its own inner works (a brewery's 4 where it has one), not the seed's
     size (false: its own sizes, by the seed);
   - lists: a concentric castle's (G, doc/CASTLE_LINES_LEVELS_DESIGN.md §2, T1): its main line a whole circuit round the box
    its front and deep give, this many tiles of bare lists round that (the seed picks), its curtain round them: the outer line,
    lower (world/defences.js Defences kit outer); its main line its holding's wall a step higher, its keep's ward at a back
    corner of it (as A's at its curtain's) a step higher again; seat: its land test, its realm's seat (CastlePlan.seat). A
    fort's G, the Hillfort (T5): its palisade the main line, its curtain an earth bank (kit: DEFENCES.kits bank), a dry ditch
    before it; hillfort: its land test, a fort of its folk on a rise;
  - land: its test of the ground round it (CastlePlan.LAND; open: any); folk: the cultures it is theirs by, a test passed
     as its ground's is; need: only where its test passes, whatever its culture favours.
   use: the rows in use, by kind, in their order (the switch: A alone, and every plan is as before step 5). Not in use, as no
     holding of worlds 1 to 20 is fitted by them: a castle's E, the Spur (no castle there has a cliff by it: its land, spur, the
     straightest rock a side, .4 at most); a fort's D, the Promontory (its land, neck, at three forts, Sunreach, Willowdell and
     Silverwell, each with a road or a track of its own in over its water: CastlePlan#sound).
   like: the rows a culture favours and each one's weight (§5; a row not in use counts for nothing). pick base: the weight of
     a row its culture does not name.
   land: what the tests read (CastlePlan.land): r, the tiles round it a side is read over; wet, rock: the share of a side
     that makes it water, rock; neck: the share of water and rock together that makes a side shut (three of them: a neck); rise: how far over the land r tiles out a low rise stands, and a hill (WM.elev's count, 11 a
     level: GEN_RELIEF.per); roads: its own great roads that make one run through it; narrow: free ground that many
     tiles across at most (and twice that along); cliff: the share of a line across a side that makes it a cliff (spur), the
     line that many tiles long, read from that many tiles out to r.
   band: a wall's band, tiles: its yard and a slot's depth (west, east, north, south: a wall hides the tile north of it, so the
     south's yard is two). The court is what the bands leave, before its keep.
   fit: what a place for it costs, the least taken (CastlePlan.make). wet, rock: a tile of water or of rock and ore within;
     court: times that under its court or its ways; brook: a brook's tile; line: a tile of its curtain in water, on rock;
     land: a tile of another holding's land; bridge: a bridge's; side: its front turned away from its greater road (half that a
     quarter turn); size, mirror, shift: not the seed's own size, mirror, or its keep a step off its place; turn: the seed's
     own liking for a side; most: the share of it water and rock at most, else no plan (the fitted ring, as before the plans);
     apart: tiles between it and another holding's centre; ring: tiles between its curtain and another walled holding's
     walls, and the room a wall takes past its houses' reach where it has no plan to go by (CastlePlan.walls); look: how far
     back along a road its side is read; round: a round wall's box that much wider and deeper (across, down), a fort's and a
     castle's: its eight sides take its corners' slots. open: a tile of an open side's line on dry land. keep: how many of a
     row's places, the cheapest first, are tried for one that leaves the holding every work it has (CastlePlan#keeps); long:
     a row laid along its road (along) is so many times as deep as its front at least (CastlePlan#ends).
     clear: half tiles from each corner (or its cut, deeper) where no other holding's road nor bridge may lie on its box
     (CastlePlan#clear: MapPlan squares a cut corner one crosses, and keeps a gate either side of a square one it clips).
     cover: what its cover takes off (CastlePlan.shield, 1 a side covered): its back's, and the side its keep stands nearest
     across its back (a corner keep's or a tower's), where CASTLE_PLANS.cover is on.
     high, step, spread, stepAt: what its levels take off (CastlePlan#levels; doc/CASTLE_LINES_LEVELS_DESIGN.md §3.2): high a
     whole level its keep's ward stands over its ring's mean; step a tile of a ward's wall or its curtain on a step of the land
     (stepAt levels at least, its higher side inside); spread, a cost, each level a ward's ground spans past one.
   slot: a slot's score: off, a tile off its wall; wall, a step down its building's liking; wide: on its widest building's
     slot (kept for one while another slot is free); ring: a radian round its court from the nearest building (a ring's).
   gate: corner, its tiles from a corner (and its cut); out: the tiles before it that must be dry land; fore: how far before it
     its works and any house past its slots are counted from.
   street: its roads' last stretch (world/streets.js): reach, the tiles round its curtain a street is laid in, then twice that
     where the land gives no way so near (then along its ditch's own tiles); most, how long one may be (times the road's old
     stretch, and tiles more: a road from its back goes round to its gate).
   cover: its back to cover (§4.4 rule 0, step 5c; the owner, 2026-12-08: "for the layout that has a castle at the edge,
     normally they have mountains cover their back, other wise it is useless the place the strategic building at the edge
     right?", "Go with your recommendations"). A side is covered where reach tiles out past it, along it and wide more each way,
     share of the land is water (no ford), rock (a mountain, a cliff) or fall levels under its keep's tile (a steep fall)
     (CastlePlan.shield). Its plan turns its back to the best covered side and its keep to the next (fit cover), over its greater
     road's side; a castle with no side covered takes its kind's row with its keep in the middle (C) first (CastlePlan.bare), a
     fort its own (its hall is not a stronghold). A city's citadel goes to the corner with the most cover (world/cityplan.js).
     on: false, every plan as before step 5c (with world/worldplace.js PLACE_FORT cover 0: every holding where it stood).
     last: where no row finds a place by the rules before, how many of its last row's places are tried for one that keeps
     every work, before one that may cost a work (the moved test world's Redspire and Highmoor: their cheapest places stood
     over their mines' veins). roads: other holdings' roads led round its curtain, not through it (world/streets.js, the
     map plan's ring roads: world/mapplan.js around), and a track's end joined across a lot's side (gfx/worldart.js): a moved
     holding's plan meets roads no plan met before.
   on: false, and every holding is laid out as before the plans. ---------- */
const CASTLE_PLANS={on:true,use:{fort:['A','B','C','E','F','G'],castle:['A','B','C','D','F','G']},
  fort:{A:{front:[12,14],deep:[12,16],keep:'mid',big:4,cuts:[0,0,1,2],nooks:['well'],land:'open',
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    C:{front:[14,16],deep:[15,17],keep:'mid',round:true,grow:[3,6],holds:{front:[12,14],deep:[14,16],grow:[2,4]},big:4,cuts:[0],nooks:['well'],land:'rise',folk:['sylvan'],
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}},
    E:{front:[12,12],deep:[19,21],keep:'mid',along:true,big:4,cuts:[0,0,1],nooks:['well'],land:'road',
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}},
    F:{front:[14,16],deep:[14,16],keep:'mid',round:true,ring:true,big:4,cuts:[0],nooks:['firepit'],folk:['ashgor'],
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}},
    B:{front:[14,16],deep:[15,18],keep:'row',wards:[{w:1}],big:4,cuts:[0,0,1],nooks:['well'],land:'hill',
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    D:{front:[12,14],deep:[12,15],keep:'mid',open:'sides',cliff:.5,big:4,cuts:[0],nooks:['well'],land:'neck',need:true,
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}},
    G:{front:[12,14],deep:[12,16],keep:'mid',lists:[2,3],kit:'bank',big:4,cuts:[0],nooks:['well'],land:'hillfort',folk:['ashgor','sylvan'],need:true,
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}}},
  castle:{A:{front:[16,18],deep:[17,21],keep:'corner',ward:8,big:4,postern:true,cuts:[0,0,1,2,3],nooks:['well'],land:'open',
      walls:{granary:['back','side'],brewery:['back','side'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    F:{front:[14,16],deep:[15,18],keep:'tower',grow:[3,3],big:4,postern:true,cuts:[0,0,1,2],nooks:['well'],land:'wet2',need:true,
      walls:{granary:['back','side'],brewery:['back','side'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','back','front']}},
    B:{front:[18,20],deep:[23,27],keep:'row',wards:[{w:2},{w:4,d:[5,7]}],bite:true,tall:true,big:4,cuts:[0,0,1,2],nooks:['well'],land:'narrow',
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    C:{front:[20,22],deep:[22,26],keep:'ring',back:4,pad:1,tall:true,big:4,postern:true,cuts:[0,0,1,2],nooks:['well'],land:'open',
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}},
    D:{front:[16,18],deep:[18,21],keep:'row',wards:[{w:99}],shell:[4,5],tall:true,big:4,cuts:[0,0,1],nooks:['well'],land:'hill',
      walls:{granary:['side','back'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    G:{front:[16,18],deep:[17,21],keep:'corner',ward:8,lists:[2,3],big:4,cuts:[0],nooks:['well'],land:'seat',need:true,
      walls:{granary:['back','side'],brewery:['back','side'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    E:{front:[14,16],deep:[14,17],keep:'mid',open:'back',cliff:.6,wedge:[3,4],big:4,cuts:[0],nooks:['well'],land:'spur',need:true,
      walls:{granary:['back','side'],brewery:['back','side'],smithy:['side','back'],workshop:['side','back'],market:['side','front'],house:['side','back','front']}}},
  like:{vale:{castle:{A:3,C:2,D:2},fort:{A:3,B:2}},league:{castle:{F:3,A:2},fort:{A:3,D:2}},karn:{castle:{E:3,B:2},fort:{E:3,A:2}},
    sylvan:{castle:{C:3,D:2},fort:{C:3}},ashgor:{castle:{D:3,C:2},fort:{F:3,C:2}}},
  pick:{base:1},land:{r:12,wet:.15,rock:.2,neck:.25,rise:[11,22],roads:2,narrow:9,cliff:.6,line:15,from:6},
  band:{w:3,e:3,n:3,s:4},
  fit:{wet:6,rock:3,court:3,brook:2,line:[1.5,.5],land:2,bridge:50,side:10,size:1,mirror:.3,shift:1.5,turn:.5,most:.15,apart:3,ring:[5,2],look:12,round:{fort:[1,3],castle:[1,1]},open:2,keep:24,long:1.4,clear:5,cover:[14,4],high:6,step:2,spread:1,stepAt:.6},
  cover:{on:true,reach:4,wide:3,share:.3,fall:2,last:300,roads:true},
  slot:{off:3,wall:1,wide:4,ring:3},
  /* (step 4, a castle's keep in its own walled ward: on false, no wall of its own, its ways as before; keep: its keep's
     picture, times its lot's size, 1 as before; way: its ways worn, a tile's reach (px) and how much; rise: its wall drawn this
     much higher than its curtain, its towers with it (px; doc/CASTLE_PARTS_DESIGN.md §3.2, the references' inner curtain a level up) */
  inner:{on:true,keep:1.5,way:[7,.8],rise:4},
  /* (lines of wall (doc/CASTLE_LINES_LEVELS_DESIGN.md §2, T1; the owner, 2026-12-12: "Can we also have a design for multi-layered
     walls?", "Go with recommendations"): most, the lines a holding has at most (its curtain, a main line within it, its keep's
     ward's); turn, the tiles along its wall a line's gate stands at least from the gate of the line before it (else on the next
     side round: the way in turns in the lists); towers, a main line's towers every so many tiles along it, its corners' drums
     besides; folk, the cultures whose realm's seat is a concentric castle (§5: the Vale Crown's); tries, how many of a seat's
     places are tried for one that keeps its works (fit.keep's for any other row); days, power (§2.4, T2): for each line beyond its
     main one, a lord's siege of it lasts so many times as long, its defenders count so many times as strong when it is resolved.
     raise (T5, the estate's "Raise an outer wall", world/castleplan.js CastlePlan.raised): a castle of walls of level wall or better (2: stone) and
     one line may have one raised round it, lists tiles of lists between; room: the tiles past its new curtain that must be free
     of lots, fields and other walls too; cost: its first cost, of its main wall's (gold and materials), its days its main wall's */
  lines:{most:3,turn:4,towers:6,folk:['vale'],tries:96,days:1.25,power:1.15,raise:{wall:2,lists:2,room:2,cost:.6}},
  gate:{corner:3,out:2,fore:3},
  street:{reach:5,most:[4,40]}};
