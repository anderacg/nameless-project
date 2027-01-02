'use strict';
/* ---------- the quests' numbers: the boards, a job's timing, giving one up, what a job asks of you, the journal
   (world/quests.js, story/quest.js, ui/questwindow.js; doc/STORY_DESIGN.md QM) ---------- */
// the boards: the offers a holding shows at once, and the days till they change
const JOB_OFFERS=2,JOB_REFRESH=7;
// a timed job paid late: perDay less a day past its best-by day, never under floor; a job the world closed: gold, its share of
// the reward's
const QUEST_LATE={perDay:.1,floor:.5},QUEST_CLOSED={gold:.25};
// a job given up (the owner, 2026-10-23): its cost grows with its size, clamp(round(rep × its reputation (a lord's: honor × its
// honor) + its gold ÷ gold), min, max), lost at its holding (a lord's: honour with his realm, and his regard as ever); and its
// giver has no work for you for shut days
const QUEST_ABANDON={rep:1.5,honor:1.5,gold:40,min:4,max:20,shut:3};
// what a job asks of you before it is given (till then it is shown greyed, with them): a holding's, your standing there; a
// lord's, his regard for you and your honour with his realm; the bigger kinds, renown or level besides
const JOB_NEEDS={holding:{standing:-10},lord:{rel:RELATION.jobsAt,honor:0},kinds:{clear:{renown:20},troops:{level:3},lordkill:{renown:40}}};
// the journal (your Quests, C): its categories (each a tab: tab, its name; n, one of them), the states every quest and story
// reads, and the ended ones it keeps
const QUEST_CATS={main:{tab:'Main',n:'Main quest'},side:{tab:'Side',n:'Side quest'},job:{tab:'Jobs',n:'Job'}};
const QUEST_STATES={locked:'Locked',available:'Available',active:'Active',completed:'Completed',done:'Done',failed:'Failed',abandoned:'Abandoned'};
const QUEST_ARCHIVE={keep:60};
/* the givers (doc/QUESTS_DESIGN.md §4; world/givers.js): the people of a holding who give work, each a row: n (their trade, as
   said), at (where there is one: kind, a holding kind among these; estate, it has one; walls, at least that wall; temple, its
   kind keeps one: data/holdings.js temple), jobs (the
   kinds they give, world/quests.js), why (what they care about, said on their offers), pays (gold: a share of a job's gold they
   pay, the rest in goods of the holding's (GIVER_PAY)), stand (where they stand on the map: the place or estate whose door,
   GIVER_FIG), where (that place, as said; not built, the hall: world/givers.js place). A holding has every one whose at fits, in this order. To add one: a row */
const GIVERS={
  reeve:{stand:'keep',where:'the reeve’s house',n:'reeve',at:{kind:['village','hamlet']},jobs:['beast','bounty','hunt','missing','message'],why:'The village is mine to keep.',pays:.5},
  herder:{stand:'pasture',where:'the pasture',n:'herder',at:{estate:'pasture'},jobs:['beast'],why:'Every ewe lost is a winter lost.',pays:.4},
  captain:{stand:'recruit',where:'the watch house',n:'captain of the watch',at:{walls:1},jobs:['bounty','clear','troops','outlair'],why:'The roads are the watch’s to keep.',pays:1},
  steward:{stand:'keep',where:'the lord’s hall',n:'steward',at:{kind:['town','city','castle','fort']},jobs:['supply','courier','troops','mend','message'],why:'The stores answer to me.',pays:1},
  merchant:{stand:'trade',where:'the market square',n:'merchant',at:{estate:'market'},jobs:['supply','bounty','convoy','message'],why:'My caravans go out on those roads.',pays:1},
  tanner:{stand:'workshop',where:'the tanners’ yard',n:'tanner',at:{estate:'workshop'},jobs:['hunt'],why:'No hides, no leather.',pays:.7},
  innkeeper:{stand:'tavern',where:'the tavern',n:'innkeeper',at:{kind:['hamlet','village','town','city']},jobs:['hunt'],why:'A full table keeps the tavern full.',pays:.6},
  priest:{stand:'keep',where:'the hall',n:'priest',at:{temple:true},jobs:['missing','message'],why:'Every soul of this parish is in my keeping.',pays:.8}};
// what a giver who pays partly in goods pays the rest in: the first of these the holding has in stock, as many as that gold buys
const GIVER_PAY=['cheese','grain','ale','cloth','furs','tools'];
// a giver's regard for you (P.grel): what a job done, given up, and work offered by them asks (offered: their kinds at least
// that regard; a kind not listed none)
const GIVER_REGARD={done:3,left:-4,needs:{}};
/* a giver met where they stand (the owner, 2026-12-21: "Make quest giver appear on the map or at least make the quest actually go to the
   giver. The board is just the place to find job or quest but still have to go to the one who posted it"; world/giverfigure.js): each by
   the door of the building their trade keeps (GIVERS stand: a holding's place or estate, world/holdspots.js lotOf; none built, its
   hall's), seen while you are near it (its badges' reach) and it is not your foe's, besieged or ruined. The board names them and walks
   you there; their work taken and reported in their talk. on false: taken and reported at the board as before. ring: tiles from
   that door they may stand; clear: px they keep from a guard's place (world/townwatch.js WatchPosts.stands); way: tiles before
   a lord's door kept free, the way in between his guards (where your hero stands at the start, too); hide: what would hide
   one as the map looks, north up (a building within south tiles south of them; a nook only hard by, the low ones never). mark: the arrow over one
   with work posted (a board read), the quests' colour; say: their words for it ({title}, {text}) */
const GIVER_FIG={on:true,ring:3,clear:12,way:2,hide:{south:2,low:['barrels','crates','cart','well','woodpile']},mark:true,hi:{rx:5,ry:3,up:10,a:.8,pulse:.2,dim:.6},// (hi: the ring at a marked giver's feet (map px, its glow and pulse), the arrow's tip over their feet (map px: just over their head) and how faint the arrow over one whose work you carry)
  say:{offer:'I put up a notice on the board. {text}',taken:'Good. Come back to me when it is done.',sent:'Good. They will see you paid when it is done; no need to come back to me.',none:'No one needs that done any more.',you:'I will do it.'}};
/* carrying word (the owner, 2026-12-04: "some quest has to deliver a message to someone, or have to talk to submit quest";
   world/quests.js MessageQuest): a giver's spoken message for someone elsewhere, given by talking to them yourself. to: whom a
   giver's trade sends word to (a giver of one of those trades at another holding, near tiles from it; a lord as far as lordFar); a lord's message, and a
   steward's lordTo of the time, goes to a lord (a lord's: another lord not at war with his realm; a steward's: its realm's own);
   back: the chance you bring their answer home (reported to the sender in a talk), else you are paid as you give it; best by
   days, plus a day for every perTile tiles (twice that with an answer to bring); pay: gold, plus perTile a tile; rep (a lord's:
   honor) and xp. words: what each sender says ({town} the sender's holding), answers: what may be sent back */
const MESSAGE_JOB={near:[12,55],lordFar:110,lordTo:.4,back:.5,days:5,perTile:.125,pay:[18,1.3],rep:3,honor:2,xp:12,
  to:{reeve:['reeve','steward'],steward:['steward','reeve'],merchant:['merchant'],priest:['priest']},
  words:{
    reeve:['The ford below {town} is out. Send your carts by the hill road till we mend it.','We can spare seed grain come spring, if you can spare us a smith.','Wolves took three of our ewes this week. Keep your flocks in at night.'],
    steward:['The levy is called for the new moon. Have your men ready to march.','The granary tithe is due before the month is out.','Riders were seen on the east road. Keep the gates watched at night.'],
    merchant:['Salt is dear on the coast. Buy now and hold it.','My wagons will be with you within ten days. Keep me a stall.','The toll on the river road has doubled. Send your goods by the hills.'],
    priest:['The harvest feast is upon us. Send word to every house.','A sickness is in the low farms. Boil your water.','Pray with us for those we lost at the ford.'],
    lord:['My lord bids you to council at the next full moon.','Our borders are quiet. Let them stay so between us.','The roads between our lands need watching. Will you send riders?']},
  answers:['We will. Tell them so.','It will be done before the month is out.','Not this year. Tell them I am sorry for it.','We hear it, and we thank them for the warning.','Tell them we are ready.']};
