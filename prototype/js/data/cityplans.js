'use strict';
/* ---------- the plans a city is laid out by (doc/CASTLE_LAYOUT_DESIGN.md §3 "A city", §4.1 cities, §7 step 6; the owner,
   2026-12-07: "Ok go step 4, 5 and 6") ----------
   A row an arrangement (§4.1 cities). A, the first: a walled town with its citadel at a corner (world/cityplan.js CityPlan):
   - front, deep: the tiles within its curtain along its longer side and its shorter, least and most (either may run east-west).
     Its size what it holds: the least the slot grid gives (world/lots.js LOT_GRID) with room for its houses and works, or the
     seed's one more (CityPlan.need, room). house: the folk a house holds, about (world/lots.js HOUSING); room: its houses' slots,
     what its folk need on its first day times this (room to grow: a city's folk grow to twice and more; what is left on its
     first day its dwellings take, dwell);
   - cuts: what a corner's cut may be, tiles, each corner its own by the seed (none at its citadel's; a round wall's its shape's;
     small: a slot by a cut needs its lane round it, so a deep cut leaves a wedge within no house may stand in);
   - square: its market square, tiles (whole cells wide; a lane, a row and a lane deep): the holding's heart, where its streets meet;
   - hall: its market hall's side, tiles, on the square's north side (its slot is kept for it);
   - craft: the works that stand together by one wall; nooks: its square's small things;
   - land: its test of the ground round it, folk: the cultures it is theirs by, need: only where its test passes (as a
     castle's row's, CastlePlan.choose). use: the rows in use, in their order (A alone: every city as A); like: the rows a
     culture favours, each one's weight; pick base: a row's weight where its culture gives none.
   The others are A laid out another way: C, a river town: one side, its quay side, along water (CityPlan#shore: the side
   with the most water within quay tiles of its curtain, in or out past its ditch, shore of those tiles at least; the water
   within quay tiles of such a side is its own, the rest as A's: a river along it, not through it; open: on a quay side no wall
   stands within that many tiles of the water, world/mapplan.js: open to it); E, a high street (street): its square one street from wall to wall past its ward, along its
   longer side (east-west or north-south), a gate at each end where a road comes in at each (none such: not E), its market
   hall at its middle, its houses fronting it both sides; F, a round town: its corners cut as a round
   wall's (row round). Not in use: a round town's citadel stands in its middle, its streets spokes to its gates, and a ward
   walled all round is not laid yet (world/mapplan.js WallLine: a corner's two walls).
   ward: what a building keeps off its citadel's ward (the ward's own wall a tile out of it, then a wall's yard: north, east,
     south, west of the ward); gate: a town gate's tiles from where the ward's wall meets the curtain, at least; turn: what
     the ward's own gate off the citadel's column costs its way, tiles; yard: a tile of its way within the ward, against one
     in the town (its own yard: the way round the citadel within it, not round the ward outside it, Grimhold's horseshoe).
   port: false, a port city has no plan (the fitted ring, open to its water as before; C walls its quay side, and a port's
     side open to its water waits on world/mapplan.js).
   fit: what a place costs more, with CASTLE_PLANS.fit's (CastlePlan#cost): wet, land, rock: the most of its tiles within its
     curtain that may be water, another holding's land, and rock or ore (more: no such place); corner, tall: not the seed's own corner for its
     citadel, or its longer side not the seed's way; round: the most steps a road may go round outside its ditch to a gate
     (farther: its own gate where it meets the curtain, CityPlan#spurUp). A road with none, or another holding's road over
     its curtain: no such plan. grow: the share of seeds a size more than the least that holds what it needs (0: the least
     always, its curtain round its town); area: a tile within its box, whatever its corner (a smaller box at another corner
     before a bigger one at the seed's: Grimhold's); bank: its corners cut where the land cuts them too, as TOWN_WALL.bank
     would (CityPlan.banks: water, rock or another's land in a corner; tried after the seed's cuts and none; false: never).
   dwell: its dwellings (CityPlan#dwell): on false, none; fill: the share of its house slots still free once all else stands
     that they take, from its square out (the rest left as yards).
   slot: a slot's score. deep: a tile between it and a street or the square; far: the most a house may have (two rows deep);
     front: its door on a street (off its score); mid: a house's tile from the square (it grows out from there); craft: a
     house's within a big craft's width (4 tiles) of the crafts' wall (theirs first); off: a
     craft's tile off its wall; lone: a house's or a craft's slot with none beside it on its row, nor a house's slot free (it stands alone); wall: the most tiles a big craft (its row's widest) stands off it, where a wall has room
     for one, a gate's first, not the market hall's (CityPlan#craftWall); near: a tile from the crafts already standing; hall: a tile between the market hall's door and the square; keep: a granary's tile from the citadel's ward.
   G, an outer town (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.3, T5; the owner, 2026-12-12: "Before its gates"): A's town (its old
   town, walled as A's: its holding's wall) and before its main gate an outer town, its lower wall joined to the town's at
   both ends (CASTLE_PLANS.lines' outer line's pieces there). town: deep, its tiles out from the old town's wall (a street
   along that wall, a row of houses, the lane inside its own); core: the share of what it needs its old town holds at least
   (its houses grow out from its square and from its outer gate both: CityPlan#grows). land town: tried before the rest for a city of a culture in
   folk, where its land has room (world/cityplan.js CityPlan.suburbOf).
   on: false, and every city is laid out as before the plans (the fitted ring, its houses round its heart). ---------- */
const CITY_PLANS={on:true,port:false,
  use:{city:['A','C','E','G']},pick:{base:1},
  like:{vale:{city:{A:3,E:2}},league:{city:{C:3,E:2}},karn:{city:{C:3,A:2}},sylvan:{city:{F:3,A:2}},ashgor:{city:{A:3,F:2}}},
  A:{front:[18,30],deep:[16,26],house:24,room:1.25,cuts:[0,0,1,1,2],square:{w:8,h:4},hall:4,craft:['smithy','workshop','brewery'],nooks:['stall','stall','stall','well'],land:'open'},
  C:{front:[18,32],deep:[16,28],house:24,room:1.25,cuts:[0,0,1,2],square:{w:8,h:4},hall:4,craft:['smithy','workshop','brewery'],nooks:['stall','stall','stall','well'],land:'shore',need:true,quay:4,shore:.3,open:2},
  E:{street:true,front:[28,38],deep:[14,26],house:24,room:1.25,cuts:[0,0,1,2],square:{w:14,h:3},hall:4,craft:['smithy','workshop','brewery'],nooks:['stall','stall','stall','well'],land:'road'},
  G:{front:[18,30],deep:[16,26],house:24,room:1.25,cuts:[0,0,1],square:{w:8,h:4},hall:4,craft:['smithy','workshop','brewery'],nooks:['stall','stall','stall','well'],land:'town',folk:['vale','league'],town:{deep:7,core:.6}},
  F:{front:[18,30],deep:[16,26],house:24,room:1.25,cuts:[0],round:true,square:{w:8,h:4},hall:4,craft:['smithy','workshop','brewery'],nooks:['stall','stall','stall','well'],land:'open',folk:['sylvan']},
  ward:{n:3,e:2,s:2,w:2,gate:3,turn:1.5,yard:.25},
  fit:{corner:1,tall:.5,round:45,wet:.02,land:.03,rock:.02,grow:0,area:.05,bank:true},
  dwell:{on:true,fill:.9},
  slot:{deep:1.5,far:3,front:1,mid:.15,craft:4,off:3,wall:3,lone:5,near:2,hall:3,keep:.5}};
