'use strict';
/* ---------- the crown's numbers: rulers, your claim, your own realm, ruling it, and the beasts' invasions (world/crown.js Crown;
   doc/AMBITION_DESIGN.md; the owner, 2026-12-04: "Add ambition, become a ruler where you make everyone respect you and let you become
   the ruler") ---------- */
const CROWN={
  // a ruler's title by realm ([his, hers]; a realm made in play by '_'; a rebels' by the realm it broke from)
  titles:{vale:['King','Queen'],karn:['High Thane','High Thane'],sylvan:['High Lord','High Lady'],horde:['Great Khan','Great Khan'],salt:['Doge','Dogaressa'],_:['King','Queen']},
  // ---- a claim on a realm's crown: your renown, your honour with it, its people's standing of you (the mean at its holdings), and
  // its lords: one backs you at back or more and more than he likes his ruler; his ruler's friend over you, or oppose or less, stands
  // with the ruler. Backers' share of its lords: peace or more, the ruler yields; war or more, civil war (two holdings or more to split)
  claim:{renown:250,honor:30,people:20,back:30,oppose:0,peace:.6,war:.33},
  // ---- your own realm proclaimed: your holdings and renown
  proclaim:{renown:200,holdings:2},
  // the day you are crowned: renown; your backers' regard; the old ruler's who yielded
  crowned:{renown:50,rel:10,yielded:-20},
  // a lord of another realm swears to yours: his regard rel or more, over his ruler's bond by over; his realm's honour with you down
  // honor, its lords' regard down turncoat; his seat (his house's) comes with him while his realm keeps another
  swear:{rel:40,over:15,honor:10,turncoat:-4},
  // ---- ruling: your share of the realm's taxes a day; a holding granted (his regard up rel, the other landless lords' down envy)
  tax:.25,grant:{rel:15,envy:-3},
  // your lords called to your host: at most max of them, troops men or more each, for days
  summon:{max:6,troops:6,days:[6,10],cost:1},
  // war and peace: war declared costs honour with that realm (at peace a while: truce days or less, honour more); peace offered: their
  // odds (base, more the longer the war, the more holdings you hold over them, the wearier they are), tried again after wait days;
  // an alliance: a foe in common, or their ruler's regard for you ally or more
  diplo:{war:5,truce:10,breakTruce:15,peace:{base:.25,day:.02,fief:.06,weary:.25,max:.9},wait:3,ally:30},
  // ---- your lords' regard a day: a holding granted (fief, each), none while another has one (landless), the treasury in debt
  // (broke), each war past the first (wars); at plot or less a lord plots: a day's chance to go over to another realm (defect), and
  // with rebel.n or more plotting, to rise against you together (rebel.chance)
  mood:{fief:.35,landless:-.15,broke:-.6,wars:-.25},plot:-20,defect:.04,rebel:{n:2,chance:.05},
  // ---- the beasts' invasions, once you rule: the first after days, then every [a, b] days; bands of beasts (n of each, a band's
  // level the season's + lv), more of them and stronger each time (grow); they march on the holdings nearest their way in, yours first
  invade:{after:30,every:[25,40],bands:[3,4],grow:1,lv:2,kinds:['wolf','troll','spider','boar','bear','scorpion','slime','tiger'],
    n:{wolf:[8,12],troll:[3,5],spider:[7,10],boar:[5,8],bear:[3,4],scorpion:[6,9],slime:[7,10],tiger:[3,4]},
    from:500,assault:1.3,reward:{renown:40,honor:10,rel:6}}
};
