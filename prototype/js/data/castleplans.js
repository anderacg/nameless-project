'use strict';
/* ---------- the plans a fort or a castle is laid out by (doc/CASTLE_LAYOUT_DESIGN.md §3, §4.2, §6, step 3; the owner,
   2026-12-07: "make it like a real castle layout", "Can you have more layout variations? Not just fix to a perfect shapes",
   "Please complete 3 as well") ----------
   A row an arrangement, by kind (§4.1). A, the first: a fort's one ward, its hall across from its gate; a castle's keep in its
   own ward at a back corner. Step 5's that are one ward (the owner, 2026-12-07: "All, I love them all!"): a castle's F, the
   Water castle: one tight ward, its keep its greatest corner tower. A fort's C, the Ringwork: an oval, no straight side; E, the
   Road fort: long and narrow along its great road, its gate at one end; F, the Horde ring: a round stockade, its dwellings in
   a ring round its court (its fire: a model of its own to come, engine/buildmodels.js):
   - front, deep: the tiles within its curtain along its front and from its front to its back, least and most. Its sides fall
     on the slot grid (world/lots.js LOT_GRID), so only some of these can be: the seed picks among them;
   - keep: where its keep stands, at the back: mid, across from its gate; corner, in a back corner; tower, in a back corner
     against its curtain, no ward of its own;
   - ward: its keep's own ward, tiles a side, kept clear of every other building (its own wall is step 4's);
   - big: the widest building a slot takes (a brewery's yard): where the plan leaves no room for one, one side's band is that deep;
   - cuts: what a corner's cut may be, tiles, each corner its own by the seed (a round wall's are its shape's: TOWN_WALL.oct);
   - walls: the wall each building likes, the first first (back, side, front); a house where none is named;
   - nooks: its court's small things; postern: one in its back wall, where its works have not taken it (TOWN_WALL.gates);
   - round: its wall round by its plan, whatever its culture's trace (its eight sides: TOWN_WALL.oct; every corner cut); grow:
     its box that much wider and deeper where its wall is round (fit round's, its own); along: its depth along
     its great road, its front at one end of it; ring: its buildings spread round its court (slot ring), not wall by wall;
   - land: its test of the ground round it (CastlePlan.LAND; open: any); folk: the cultures it is theirs by, a test passed
     as its ground's is; need: only where its test passes, whatever its culture favours.
   use: the rows in use, by kind, in their order (the switch: A alone, and every plan is as before step 5).
   like: the rows a culture favours and each one's weight (§5; a row not in use counts for nothing). pick base: the weight of
     a row its culture does not name.
   land: what the tests read (CastlePlan.land): r, the tiles round it a side is read over; wet, rock: the share of a side
     that makes it water, rock; rise: how far over the land r tiles out a low rise stands, and a hill (WM.elev's count, 11 a
     level: GEN_RELIEF.per); roads: its own great roads that make one run through it; narrow: free ground that many
     tiles across at most (and twice that along).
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
     castle's: its eight sides take its corners' slots.
   slot: a slot's score: off, a tile off its wall; wall, a step down its building's liking; wide: on its widest building's
     slot (kept for one while another slot is free); ring: a radian round its court from the nearest building (a ring's).
   gate: corner, its tiles from a corner (and its cut); out: the tiles before it that must be dry land; fore: how far before it
     its works and any house past its slots are counted from.
   street: its roads' last stretch (world/streets.js): reach, the tiles round its curtain a street is laid in, then twice that
     where the land gives no way so near (then along its ditch's own tiles); most, how long one may be (times the road's old
     stretch, and tiles more: a road from its back goes round to its gate).
   on: false, and every holding is laid out as before the plans. ---------- */
const CASTLE_PLANS={on:true,use:{fort:['A','C','E','F'],castle:['A','F']},
  fort:{A:{front:[12,14],deep:[12,16],keep:'mid',big:4,cuts:[0,0,1,2],nooks:['well'],land:'open',
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    C:{front:[14,16],deep:[15,17],keep:'mid',round:true,grow:[3,6],big:4,cuts:[0],nooks:['well'],land:'rise',folk:['sylvan'],
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}},
    E:{front:[12,12],deep:[19,21],keep:'mid',along:true,big:4,cuts:[0,0,1],nooks:['well'],land:'road',
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}},
    F:{front:[14,16],deep:[14,16],keep:'mid',round:true,ring:true,big:4,cuts:[0],nooks:['well'],folk:['ashgor'],
      walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','front','back']}}},
  castle:{A:{front:[16,18],deep:[17,21],keep:'corner',ward:8,big:4,postern:true,cuts:[0,0,1,2,3],nooks:['well'],land:'open',
      walls:{granary:['back','side'],brewery:['back','side'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}},
    F:{front:[14,16],deep:[15,18],keep:'tower',grow:[3,3],big:4,postern:true,cuts:[0,0,1,2],nooks:['well'],land:'wet2',need:true,
      walls:{granary:['back','side'],brewery:['back','side'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['side','back','front']}}},
  like:{vale:{castle:{A:3,C:2,D:2},fort:{A:3,B:2}},league:{castle:{F:3,A:2},fort:{A:3,D:2}},karn:{castle:{E:3,B:2},fort:{E:3,A:2}},
    sylvan:{castle:{C:3,D:2},fort:{C:3}},ashgor:{castle:{D:3,C:2},fort:{F:3,C:2}}},
  pick:{base:1},land:{r:12,wet:.15,rock:.2,rise:[11,22],roads:2,narrow:9},
  band:{w:3,e:3,n:3,s:4},
  fit:{wet:6,rock:3,court:3,brook:2,line:[1.5,.5],land:2,bridge:50,side:10,size:1,mirror:.3,shift:1.5,turn:.5,most:.15,apart:3,ring:[5,2],look:12,round:{fort:[1,3],castle:[1,1]}},
  slot:{off:3,wall:1,wide:4,ring:3},
  /* (step 4, a castle's keep in its own walled ward: on false, no wall of its own, its ways as before; keep: its keep's
     picture, times its lot's size, 1 as before; way: its ways worn, a tile's reach (px) and how much) */
  inner:{on:true,keep:1.5,way:[7,.8]},
  gate:{corner:3,out:2,fore:3},
  street:{reach:5,most:[4,40]}};
