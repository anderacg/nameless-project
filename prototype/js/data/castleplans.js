'use strict';
/* ---------- the plans a fort or a castle is laid out by (doc/CASTLE_LAYOUT_DESIGN.md §3, §4.2, §6, step 3; the owner,
   2026-12-07: "make it like a real castle layout", "Can you have more layout variations? Not just fix to a perfect shapes",
   "Please complete 3 as well") ----------
   A row an arrangement, by kind (§4.1). A, the first: a fort's one ward, its hall across from its gate; a castle's keep in its
   own ward at a back corner:
   - front, deep: the tiles within its curtain along its front and from its front to its back, least and most. Its sides fall
     on the slot grid (world/lots.js LOT_GRID), so only some of these can be: the seed picks among them;
   - keep: where its keep stands, at the back: mid, across from its gate; corner, in a back corner;
   - ward: its keep's own ward, tiles a side, kept clear of every other building (its own wall is step 4's);
   - big: the widest building a slot takes (a brewery's yard): where the plan leaves no room for one, one side's band is that deep;
   - cuts: what a corner's cut may be, tiles, each corner its own by the seed (a round wall's are its shape's: TOWN_WALL.oct);
   - walls: the wall each building likes, the first first (back, side, front); a house where none is named;
   - nooks: its court's small things; postern: one in its back wall, where its works have not taken it (TOWN_WALL.gates).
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
     slot (kept for one while another slot is free).
   gate: corner, its tiles from a corner (and its cut); out: the tiles before it that must be dry land; fore: how far before it
     its works and any house past its slots are counted from.
   street: its roads' last stretch (world/streets.js): reach, the tiles round its curtain a street is laid in, then twice that
     where the land gives no way so near (then along its ditch's own tiles); most, how long one may be (times the road's old
     stretch, and tiles more: a road from its back goes round to its gate).
   on: false, and every holding is laid out as before the plans. ---------- */
const CASTLE_PLANS={on:true,
  fort:{A:{front:[12,14],deep:[12,16],keep:'mid',big:4,cuts:[0,0,1,2],nooks:['well'],
    walls:{granary:['back','side'],brewery:['side','back'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}}},
  castle:{A:{front:[16,18],deep:[17,21],keep:'corner',ward:8,big:4,postern:true,cuts:[0,0,1,2,3],nooks:['well'],
    walls:{granary:['back','side'],brewery:['back','side'],smithy:['side','front'],workshop:['side','front'],market:['front','side'],house:['front','side','back']}}},
  band:{w:3,e:3,n:3,s:4},
  fit:{wet:6,rock:3,court:3,brook:2,line:[1.5,.5],land:2,bridge:50,side:10,size:1,mirror:.3,shift:1.5,turn:.5,most:.15,apart:3,ring:[5,2],look:12,round:{fort:[1,3],castle:[1,1]}},
  slot:{off:3,wall:1,wide:4},
  gate:{corner:3,out:2,fore:3},
  street:{reach:5,most:[4,40]}};
