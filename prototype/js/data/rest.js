'use strict';
/* where an army's men rest in a holding, each by his kind (the owner, 2026-12-23: "Can you make unit rest according to its type,
   right now all units walk into the building including mount units"; doc/UNIT_REST_DESIGN.md; world/billets.js): on: off, all to
   one point before the hall, as before;
   men: the places of each kind of man, the first there is with a bed left: barracks, tavern, houses (each in turn, the nearest the
   hall first), hall. foot: soldiers; folk: refugees; lead: a lord, a companion, your hero where he is known; guest: your hero
   paying for his bed;
   beds: how many a building takes before the next (none: no end); spare: houses looked at past those its men would fill;
   mounts: where a mount is left, by its kind: stable: its rider down before the stable, it is led into the yard (the 3D view's,
   gfx/stable3d.js), yard of them at most; that full, or no yard in this view, tied in a line beside it, line of them at most in a
   holding; more, in at the stable's door (no stable: tied on open ground before the barracks); pack: a picket of its own, side px along from the horses; wild: open ground on their other
   side. A beast of the army's own (a Warg Master's wolves) goes where its kind's mounts go, one not listed to the wild;
   row, deep: px between two mounts side by side, and between two rows of five; look: places tried for one tied outside, for clear ground; off: px out from the stable's door the row begins; down: s to get out of the saddle;
   in: px a man goes on past the spot before a door, into it; fade: px over which he fades there; stay: s a mount tied outside is
   still seen after the last man is in, fading over the last of them;
   most: s the longest walk in takes: farther, they all go quicker for it, up to quick times a walk; those still about after
   last s go in at the nearest door;
   while you stay (world/quarters.js): every: s between looks at who is inside; about: how many of your men are about, day and
   night, by px from the door (at: the places tried, that many times it along the wall and out from it), near px from a mount, seen or gone over show s;
   out: they come out where they rest and walk to their places in the march: gap: s between two at one door; most, quick: as going
   in; again: s and px before one looks for his way anew, his place having moved; last: s after which one still on his way fades out
   and is in his place, over fade s;
   ways: men whose way is looked for in one frame, going in; ready: px off a holding from which its doors are made ready;
   ease: what a man at rest is at (a stance of gfx/rig3d.js RIG_CLIPS, '' on his feet, his weapon in hand; the 2D view lets him down
   on his legs): fire: those round a camp's fire, each in turn; tent: those by its tents; door: your man seated by the barracks'
   door; mount: the one who sees to a horse; the watch by night is on his feet always;
   camp: in a camp (world/picket.js) its riders are on foot and their mounts at its edge, line of each place's: stable: the picket
   line, a rope between two stakes, mounts to both sides of it, off px from it, row px apart; pack: a line of its own across the camp;
   wild: loose on open ground, loose px apart; r: px from the fire a line is looked for, from, to and by; ways: the ways round tried;
   tent, clear: px from a tent, and from another line's mounts; need: the share of its places that must be fit ground */
const REST={on:true,
  men:{foot:['barracks','houses','hall'],folk:['houses','hall'],lead:['hall','houses'],guest:['tavern','hall','houses']},
  beds:{barracks:40,houses:12},spare:2,yard:5,line:8,
  mounts:{horse:'stable',ram:'stable',stag:'stable',wolf:'pack',warg:'pack'},
  side:48,row:9,deep:18,look:15,off:4,down:.5,in:6,fade:6,stay:3,most:12,quick:3,last:30,
  ways:2,ready:420,ease:{fire:['rest:cross','rest','rest:warm','rest:cross'],tent:['','rest','crouch',''],door:'rest',mount:'tend'},
  every:.5,about:{day:3,night:1,by:9,at:[[1,0],[-1,0],[2,0],[-2,0],[1,1],[-1,1],[3,0],[-3,0],[2,2],[-2,2],[4,0],[-4,0],[5,1],[-5,1]],near:7,show:1},
  out:{gap:.12,most:6,quick:3,again:[.6,16],ways:4,last:14,fade:.8},
  camp:{line:{stable:8,pack:4,wild:2},off:9,row:9,loose:22,r:[30,140,10],ways:12,clear:17,tent:26,need:.6}};
/* your men at drill by day (world/drill.js; the owner, 2026-12-25: soldiers drilling at the barracks' yard and in your camp, "Ok"):
   dark: the darkness from which none drill, fading out over the fade of it before;
   reach: px a man stands from the dummy he strikes, pole px more with a spear or the like, from his mate too; range: px a bowman stands from his butt; spar: px between two sparring, out
   px before the barracks' door;
   blow: a blow's s, and the s on his guard before the next (rest); looks: the blows struck, in turn (gfx/blows3d.js BLOW3D.looks);
   shot: a bowman's s drawing, holding, loosing, reaching for his next arrow and standing;
   bout: two sparring: wait s between one's blow and the other's, the other's guard up over that share of the blow (up);
   turns: each party of three sits down in its turn, sit s at a time (Drill.sits), down s to get down and up again;
   camp: your camp's ground: men: an army of more than that many puts one up; r: px from the fire it is looked for, from, to and
   by; ways: the ways round tried; tent, clear: px its things keep from a tent, and from a picket line and its mounts; pad: px about
   it nothing stands in; dummy, butt:
   where each stands from its middle, px;
   cols: the 2D view's dummy and butt (the 3D view's are models: gfx/siege3d.js) */
const DRILL={on:true,dark:.3,fade:.15,reach:4.2,pole:2.6,range:13,spar:5.5,out:6,
  blow:{s:.8,rest:1.1},looks:['swing','overhead','thrust'],
  shot:{aim:1.1,hold:.5,loose:.3,load:1,stand:.7},bout:{wait:.7,up:[.3,.8]},turns:{of:3,sit:24},down:.45,
  camp:{men:6,r:[34,120,10],ways:12,tent:30,clear:14,pad:5,dummy:[-10,4],butt:[11,-4]},
  cols:{post:'#5a3e24',straw:'#c9ad62',dry:'#a98c48',cord:'#7a5a38',white:'#f1ead8',red:'#b43834'}};
/* the garrison at drill on its holding's drill ground (world/drillguard.js DrillMan; the owner, 2027-01-02: "training guards at
   barracks etc should also get some rest right?"): share: of the garrison, least at least, as many as the ground has places at most;
   hours: shares of the day they come out at and go in to sleep, each apart after the one before him; gait: to and fro; at: px from
   the end of a way by the streets he is there; stall: s held up before he is put where he goes, out of your sight */
const DRILL_WATCH={on:true,share:.3,least:3,hours:[.045,.55],apart:.003,gait:'stroll',at:3,stall:3};
