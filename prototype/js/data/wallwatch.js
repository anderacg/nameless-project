'use strict';
/* ---------- data: the garrison on the walls (doc/FORTIFICATIONS_DESIGN.md §10; the owner, 2026-12-09: "the holding's garrison is
   seen on its walls in peace. Sentries walk the wall walk through the tower doors, archers in the towers, guards at the gates.
   Their number follows the real garrison; fewer at night, with torches"; world/wallwatch.js WallWatch) ---------- */
/* WALL_WATCH, the one table. on; share: the garrison's share on its walls (day, night, siege: W1, W9); perTile: one man at most for
   so many of the map's tiles its walls stand on; most: the most by the holding's kind (other: any other), siegeMost: times that
   under siege; mix: the order its posts are filled in, by day, by night and under siege (gate, beat, top: W2); beat: a second
   sentry on a beat this many tiles long or more; gait: their walk (data/speed.js SPEED.gait); stand, rest: world seconds stood at
   a beat's end with no door, rested in a tower at one with a door [least, most]; look: seconds between an archer's turns [least,
   most]; edge: the lane, plan px in from the deck's south edge (W4); back: plan px in a south gate's guards stand, the first that is open ground (out from behind its gatehouse's picture: W5); door: plan px before a walk door's sill he goes in from; foot:
   map px past his ground line (W10, ringworks.js RING_FIGHT.foot); near, forget: px from you a ring is watched, and forgotten;
   torch (W7): light, glow, band, fade as gfx/marchgear.js MARCH_GEAR's; most: the torches lit a frame */
const WALL_WATCH={on:true,share:{day:.5,night:.25,siege:.9},perTile:4,most:{fort:4,castle:6,city:9,other:4},siegeMost:1.5,
  mix:{day:['gate','beat','top','beat'],night:['gate','beat','beat','top'],siege:['beat','top','beat','gate']},beat:14,
  gait:'stroll',stand:[3,7],rest:[6,14],look:[4,9],edge:4,back:[80,96,64],door:3,foot:1,near:720,forget:1100,
  torch:{light:14,glow:.4,band:.9,fade:.25,most:16}};
