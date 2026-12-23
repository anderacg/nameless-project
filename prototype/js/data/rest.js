'use strict';
/* where an army's men rest in a holding, each by his kind (the owner, 2026-12-23: "Can you make unit rest according to its type,
   right now all units walk into the building including mount units"; doc/UNIT_REST_DESIGN.md; world/billets.js): on: off, all to
   one point before the hall, as before;
   men: the places of each kind of man, the first there is with a bed left: barracks, tavern, houses (each in turn, the nearest the
   hall first), hall. foot: soldiers; folk: refugees; lead: a lord, a companion, your hero where he is known; guest: your hero
   paying for his bed;
   beds: how many a building takes before the next (none: no end); spare: houses looked at past those its men would fill;
   mounts: where a mount is left, by its kind: stable: before the stable, and led in at its door (no stable: tied on open ground
   before the barracks, a picket line); pack: a picket of its own, side px along from the horses; wild: open ground on their other
   side. A beast of the army's own (a Warg Master's wolves) goes where its kind's mounts go, one not listed to the wild;
   row, deep: px between two mounts side by side, and between two rows of five; look: places tried for one tied outside, for clear ground; off: px out from the stable's door the row begins; down: s to get out of the saddle;
   in: px a man goes on past the spot before a door, into it; fade: px over which he fades there; stay: s a mount tied outside is
   still seen after the last man is in, fading over the last of them;
   most: s the longest walk in takes: farther, they all go quicker for it, up to quick times a walk; those still about after
   last s go in at the nearest door */
const REST={on:true,
  men:{foot:['barracks','houses','hall'],folk:['houses','hall'],lead:['hall','houses'],guest:['tavern','hall','houses']},
  beds:{barracks:40,houses:12},spare:2,
  mounts:{horse:'stable',ram:'stable',stag:'stable',wolf:'pack',warg:'pack'},
  side:48,row:9,deep:18,look:15,off:4,down:.5,in:6,fade:6,stay:3,most:12,quick:3,last:30};
