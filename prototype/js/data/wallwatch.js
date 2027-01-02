'use strict';
/* ---------- data: the garrison on the walls (doc/FORTIFICATIONS_DESIGN.md §10; the owner, 2026-12-09: "the holding's garrison is
   seen on its walls in peace. Sentries walk the wall walk through the tower doors, archers in the towers, guards at the gates.
   Their number follows the real garrison; fewer at night, with torches"; world/wallwatch.js WallWatch) ---------- */
/* WALL_WATCH, the one table. on; share: the garrison's share on its walls (day, night, siege: W1, W9); perTile: one man at most for
   so many of the map's tiles its walls stand on; most: the most by the holding's kind (other: any other), siegeMost: times that
   under siege; mix: the order its posts are filled in, by day, by night and under siege (gate, beat, top, door: W2, W12); beat: a second
   sentry on a beat this many tiles long or more; gates (the owner, 2026-12-27: "Make sure there's a guard defends gates"): every
   gate, a ward's too, has its men before any other post, by day, by night and under siege, and this share of the rest are still
   about with them; guards: so many at each ("Guard should be atleast two person right?"), every gate its first before any its
   second; alone (the owner, 2026-12-21: "For those on wall they tend to be single unit
   (except during siege)"): no second sentry but under siege, one man to a post up on the walls; gait: their walk (data/speed.js SPEED.gait); stand, rest: world seconds stood at
   a beat's end with no door, rested in a tower at one with a door [least, most]; look: seconds between an archer's turns [least,
   most]; edge: the lane, plan px in from the deck's south edge (W4); inset: plan px in from a tower's or gatehouse's south face its man stands in 3D, clear of its battlement (a round one's curves in); back: plan px in a south gate's guards stand, the first that is open ground (out from behind its gatehouse's picture: W5); before (the owner,
   2026-12-27: "Make sure there's a guard defends gates"; behind them nobody riding up saw one): in peace a gate's guards stand out
   before it, map px out from it (out, the first that is open ground) and off its opening's sides (side; on a moat's bridge the
   second, on its deck; one side open alone, the second this near the first: by), looking out; under siege, or with only water before it, back inside; door: plan px before a walk door's sill he goes in from; foot:
   map px past his ground line (W10, ringworks.js RING_FIGHT.foot); near, forget: px from you a ring is watched, and forgotten;
   torch (W7): light, glow, band, fade as gfx/marchgear.js MARCH_GEAR's; most: the torches lit a frame. slit (W12): a roofed
   tower's, at a share of its height up its front face (at), its size in map px (w, h), its light at night (light, glow); face:
   by day a face at it now and then, seconds shown and seconds between [least, most]; doorWard: plan px out along the walk from a
   roofed tower's walk door its ward stands (W12). ward (W13): the share of those shown on an inner ward's wall (most.ward its
   cap). busy (W15): times the share and every cap, the one number for busier walls */
const WALL_WATCH={on:true,share:{day:.5,night:.25,siege:.9},perTile:4,most:{fort:4,castle:6,city:9,other:4,ward:3},siegeMost:1.5,
  mix:{day:['gate','beat','top','beat','door'],night:['gate','beat','beat','top','door'],siege:['beat','top','beat','gate','door']},beat:14,gates:.5,guards:2,before:{out:[10,16],side:[5,-3],by:11},alone:true,
  gait:'stroll',stand:[3,7],rest:[6,14],look:[4,9],edge:4,inset:8,back:[80,96,64],door:3,foot:1,near:720,forget:1100,
  torch:{light:14,glow:.4,band:.9,fade:.25,most:16},slit:{at:.55,w:2,h:3,light:7,glow:.3},face:{show:[2,4],gap:[6,16]},doorWard:14,
  ward:{share:.25},busy:1};
/* TOWN_WATCH: the watch of a holding without walls, and its estates' guards (world/townwatch.js TownWatch; the owner, 2026-12-21:
   "Can you make guards/garrison visible unit on the world"). on; share: the garrison's share shown (day, night); most: the most by
   the holding's kind (other: any other; none behind walls: theirs are on them), its hall's not counted in it; hall (the owner,
   2026-12-27: "Make sure that there also the guards at lords house or castle"): so many men (men) before its lord's door, day and
   night, walls or none: the lord's own household, beside the garrison and none of its count (its gates and walls keep every man),
   as an estate's guards are; of: the centres that are a lord's, and what each is called (a hamlet's farmyard is none); side: px to
   either side of its door's middle one may stand, the first open; front: px out before its lot, the same; fire: px they keep off its gate's braziers; round (the owner, 2026-12-27: "having guared patrol
   around mansion"): so many more of them walking a round of the house itself, by its centre, about: tiles off its walls; up ("structure
   like balcony or tower top"): so many up on its decks (LORD_DECKS); mix: the order its posts
   are filled, by day and by night (way: a pair where a road comes in past its houses, beat: one walking that road to its centre,
   round: one on his rounds, a loop round its houses: round its on; snap, tiles a corner of it may move to open ground; least,
   its shortest in tiles); ways: the roads watched at most (roads first, then tracks); out: tiles past its houses a way's pair stands; front: px
   before a building its guards stand; gap: px between two side by side; stand: world seconds at a beat's end [least, most]; gait;
   estate.most: the most of an estate's guards shown (its own posts, as a raid would face them); near, forget: px from you a
   holding is watched, and forgotten */
const TOWN_WATCH={on:true,share:{day:.6,night:.35},most:{hamlet:2,village:4,town:6,other:4},hall:{men:2,of:{keep:'keep',citadel:'citadel',fort:'stronghold',townhall:'hall',village:'hall'},side:[10,13,16,19,22,7],front:[6,3,9,12],fire:6,round:{keep:2,citadel:2,fort:1,townhall:1,village:1},up:{keep:3,citadel:4,fort:1,townhall:1,village:1},about:1},mix:{day:['way','round','beat'],night:['way','round','beat']},round:{on:true,snap:3,least:12},
  ways:2,out:1,front:6,gap:10,stand:[4,9],gait:'stroll',estate:{most:4},near:720,forget:1000};
/* GUEST_WATCH: the guard a lord at home (or you, or a companion's party) keeps at the lord's house, beside its household
   (world/guestwatch.js GuestWatch; the owner, 2026-12-27: "When the lord garison in his palace then it should be more guards etc"). on;
   per: a man for so many of his army inside, least and most: no fewer, no more; mix: the order their places are filled (hall: a pair
   out past the household's before the door, then another; corner: at the house's corners; deck: up on it; about: on its rounds); row: px such a pair
   stands out past the one before; out: px a corner's man stands off the round's way; clear: px from where a giver of work stands */
const GUEST_WATCH={on:true,per:10,least:2,most:10,mix:['hall','hall','deck','corner','corner','about','deck','about','hall','hall'],row:9,out:7,clear:9};
/* CAMP_GUARD: the guard of a big army's camp (world/campguard.js CampGuard; the owner, 2026-12-27: "Some of them may display as guards
   or patrol around that stayed area"). on; from: a camp of fewer men keeps none but its fire's watch; per: a man on guard for so
   many, in pairs, most at most; out: px past its tents they stand, the next where no side has room so near; pair: px between the two; ways: the ways round the camp looked for a
   place; patrol: an army of from men has two more walking round it, out px past its tents, by points places, one gap px behind the
   other, a round of least px at least, at gait, standing stop s at each quarter of it; clear: px from a tent and from a tied mount */
const CAMP_GUARD={on:true,from:24,per:16,most:8,out:[18,32,46],pair:9,ways:24,patrol:{from:50,out:30,points:14,gap:9,least:160,gait:'stroll',stop:6},clear:[14,9]};
/* LORD_DECKS: the places up on a lord's house a man may stand (world/lorddecks.js LordDecks). on; from: px up at least; room: px of
   level floor to each side of him at least; wide: with so much, a roomy one, manned first; mid: px from its building's middle a deck
   counts as over it (he looks out over the door); pace: px of its outer edge he walks up and down, a shorter one he stands at; tall: how
   much a px of height counts beside one across, spreading them; not: what no man stands on (a tree's crown) */
const LORD_DECKS={on:true,from:12,room:1.5,wide:3,mid:5,pace:7,tall:1,not:['canopy','blossom']};
/* HIGH_POST: a guard up on a tower, a wall's walk or his lord's house attacked: he keeps his place (battle/highpost.js; the owner,
   2026-12-27: "how the battle play out if the tower can stand only 1 unit? How can ground unit kill him?"). on; cover: what his
   parapet leaves of a shot from below; range: how much further he shoots from up there; stones: with no bow, one let fall on a foe
   within r map px of him or of the foot of his way, every s, the first after first s, hurt; room: how many foes fight him at once,
   on a roomy place (wide) or any other (one); at: map px from the foot of the way one goes up; near: a foe on the ground this
   near, and he turns on him; pace: map px a s along a wall's stair and walk; stairs: px of height a s up a house's, inside: s at
   least and at most; gap: map px between the two who fight up there; give: s with no headway to its foot, and he gives it up;
   look: s between looks; idle: s with no one able to reach him, and he slips away; last: field px your hero is held back by, a
   rider half of it; yield: hurt to hp of his health with a foe beside him, the odds he throws down his weapon; rest: s up there
   after he falls; watch: px round a lord's door guard attacked his bowmen up on the house join him from, most of them */
const HIGH_POST={on:true,cover:.5,range:1.3,stones:{r:20,every:[3,5],first:[1.5,3],hurt:[7,12]},room:{wide:2,one:1},at:4,near:14,pace:16,stairs:16,inside:[1.5,5],
  gap:4.5,give:6,look:.4,idle:8,last:400,yield:{hp:.35,odds:.5},rest:.8,watch:{px:70,most:2}};
/* GUARD_TALK: a guard met where he stands (world/guardtalk.js GuardTalk; the owner, 2026-12-21: "Make sure that guard or garrison can
   be interact to attack or help defense somethings"). on; call: px from a man up on a wall or a tower he answers you at, from its
   foot; near: px round him the guards at his post stand who fight beside him; most: the most of them; down: px beside his lord's
   house you call up to a man on it from (HIGH_POST off: before you a man up high comes down to, attacked); threat: tiles from the
   holding a battle (fight) or a band or a beast (foe) is its threat; hear (the owner, 2026-12-30: "they should walk and join from their
   position"; world/watchcall.js): px from guards attacked the others on the ground hear it, most of them, first: s till the nearest sets
   off, pace: px further away a s later; those up high and indoors as well (the owner, 2027-01-02: "Guard at balcony or in the building
   not join the fight"): up, the most of those on a balcony, a tower or a wall: a bowman who reaches the fight shoots from up there, the
   rest come down and out at the door (or by the wall's stair), as does any up there with no foe in his reach for come s; inside, the most of those in the
   barracks or the hall, asleep or of the garrison not on watch: out of its door, wake s later, apart s between two; city (the owner, 2026-12-30: "The city should have some consequence"): what a fight with them
   costs the holding: fear, days its people keep indoors and its fields and workshops give half, slain, each guard slain adds, most; pros,
   the prosperity lost to it, slain, to each guard slain, most; rep: what attacking them costs you there (conduct.js wrong,
   with its fine: PATROL); slain: what each of them you slew costs you more; again: turned on when already your foe, honour with
   its realm and its days of hostility anew; empty: days the post of a man you slew stands empty, each one more slain a day longer
   (one place filled a day), fled: of one beaten who ran, longer while his wounds heal to fit of his health; beaten (the owner,
   2027-01-02, in Thai: "I finish fighting, he can run away, and when I come back it's like he can run away again"): he runs from you once.
   known: days his post remembers it; broken again by then, or caught on the run, he throws down his weapon and waits on your word till
   you are wait px off, then goes home; taken, spare, mercy: what taking him prisoner costs you there, what letting him go wins back (less than the attack cost: no gain in beating men to spare them),
   and what cutting him down costs over a slain man's; run (the owner, 2026-12-28: "he's
   disappeared once the battle ends. What to do?"; world/guardrun.js): how he runs for his holding: gait, first and once winded, after
   wind world s (a real one .4 of them; a number: a share of a march); at: px from a door he is in; shy: px from it you stand before he looks for another; look: s
   between looks; stall: s held up before he does; far: px from you he is as good as in; fade: s he is seen going in; alarm: the map's
   time (a day is 12) his holding knows of you once he is in; chase: a foe of theirs, they come at you (GuardTalk.roused,
   chase): see, px one sees you (in a wood cover of it); leash, px from his post he follows; close: px you come to one, or to the gate he guards, and he falls
   on you however few they are (else only a match for you: engage.js stance), but not when you make for its hall or stand within
   hall px of it (they fight with its militia there); gait; look: s between looks; shout: s between shouts;
   face: px from him a band or a beast he turns to;
   say: their words, {t} the holding, {n} the threat, {f} its realm */
const GUARD_TALK={on:true,call:56,near:40,most:6,down:26,threat:{fight:14,foe:12},hear:{on:true,px:150,most:6,first:.6,pace:75,up:3,come:2.5,inside:3,wake:2,apart:.9},
  city:{fear:{base:1,slain:.5,most:4},pros:{base:1,slain:1,most:8}},rep:8,slain:{rep:2,honor:1},again:{honor:5,days:20},empty:5,fled:2,fit:.9,
  beaten:{known:15,wait:150,taken:{rep:1},spare:{rep:1},mercy:{honor:3}},
  run:{gait:['run',.7],wind:3,at:3,shy:40,look:.4,stall:1.2,far:720,fade:.4,alarm:3},
  chase:{on:true,see:110,cover:.55,leash:170,close:26,hall:11,gait:'run',look:.3,shout:12,face:130},
  say:{quiet:['All quiet. Move along, traveller.','Keep your blade sheathed within the bounds of {t}.','Nothing to report. Long watch, short pay.','We keep the peace of {t}. Mind you keep it too.'],
    mine:'All quiet, my lord. The watch of {t} stands ready.',hostile:'Away with you, enemy of the {f}! Not one step closer.',run:'Keep off! All of {t} will hear of this!',caught:'No more... I can run no further. What will you do with me?',yield:'Mercy! My weapon is down. I am in your hands.',spared:'I saw no one. You have my word.',known:'You again. I have not forgotten our last meeting. Keep your distance!',arms:'To arms! An enemy of the {f}!',crime:'You have wronged the people of {t}. Pay what you owe, or answer for it.',
    fight:'There is fighting by {t}! Our men are in it. Will you lend us your swords?',foe:'{n} prowl close to {t}. Ride at them and we ride with you.',siege:'{n} lays siege to {t}. Strike them from outside and the garrison sallies to meet you!'}};
