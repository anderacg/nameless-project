'use strict';
/* ---------- data: factions ---------- */
// four single-race kingdoms and one mixed league; gender: each named lord's, as the portraits show them (core/pronouns.js: a
// Thane or a Warchief may be a woman)
const FACS={
  vale:{n:'Vale Crown',col:'#e07a48',d:'Human kingdom of the western farmlands. Shield walls, pikes and armored knights.',races:['human'],lords:['Lord Aldric','Lady Maren','Ser Corwin','Lady Rowena'],
    gender:{'Lord Aldric':'m','Lady Maren':'f','Ser Corwin':'m','Lady Rowena':'f'}},
  karn:{n:'Karn Clans',col:'#6b9cf0',d:'Dwarf holds in the frozen north-east. Axes, crossbows and stubborn walls.',races:['dwarf'],lords:['Thane Borka','Thane Hroth','Thane Dain','Thane Gimra'],
    gender:{'Thane Borka':'f','Thane Hroth':'m','Thane Dain':'m','Thane Gimra':'f'}},
  sylvan:{n:'Sylvan Court',col:'#e7a0d8',d:'Elven realm of the south-western woods. Archers without equal and swift riders.',races:['elf'],lords:['Lady Ithriel','Lord Caelan','Warden Sylas','Lord Faelar'],
    gender:{'Lady Ithriel':'f','Lord Caelan':'m','Warden Sylas':'m','Lord Faelar':'m'}},
  horde:{n:'Ashgor Horde',col:'#c84040',d:'Orc warbands of the eastern desert. Brutal, fast and many.',races:['orc'],lords:['Warchief Ulgra','Gash Bonecleaver','Mok the Red','Grukk Ironjaw'],
    gender:{'Warchief Ulgra':'f','Gash Bonecleaver':'m','Mok the Red':'m','Grukk Ironjaw':'m'}},
  salt:{n:'Salt League',col:'#4cc0a8',d:'Free merchant ports of the south coast, where elves, humans and orcs trade and fight side by side.',races:['elf','human','orc'],lords:['Admiral Cass','Captain Ivo','Admiral Neri','Captain Mirelle'],
    gender:{'Admiral Cass':'m','Captain Ivo':'m','Admiral Neri':'f','Captain Mirelle':'f'}}
};
// a named lord's title as shown, by her name in the realm's list (the owner, 2026-11-01: "change whatever you see fits for now, just make
// sure it can be changed in the future"): women lords of the dwarves and orcs by the female titles (worldplace.js LORD_SHE). The list's
// name stays its key (its portrait, its gender, an old save's lord); empty it and every name is the list's again
const LORD_RETITLE={'Thane Borka':'Clanmother Borka','Thane Gimra':'Clanmother Gimra','Warchief Ulgra':'Warmother Ulgra'};
const lordTitled=n=>LORD_RETITLE[n]||n,lordListed=n=>Object.keys(LORD_RETITLE).find(k=>LORD_RETITLE[k]===n)||n;
// city guards: every holding sends a patrol out of its garrison to ride its land (world/patrols.js); how many, and the guard it
// keeps behind, by its kind (holdings.js patrol). days: how long it stays out; see: how far it spots trouble (px); speed: on foot;
// fine: gold per point of reputation a crime cost, demanded when the guards catch you; wanted: days they remember it
const PATROL={days:2,see:110,speed:24,fine:3,wanted:5,rest:1};// rest: days a beaten watch keeps in
// the two standing watches of every holding (world/patrols.js watchesOf): n its name; its make-up, its first kinds (lead) then
// drawn from its mix (seeded by the holding; 'spear' is its people's second footman), by the holding's peoples in turn; beat:
// what it is about; say: its words when it stops you (quiet: one by the day; band: bandits on its land; mine: your own fief's).
// The day watch rides the roads (riders and archers among its foot), the night watch keeps close by torchlight (spearmen and
// shield foot), both under their realm's pennant (parties.js PatrolParty banner). refill: men a day a watch takes back from the garrison for its fallen
const WATCH={refill:1,
  day:{n:'Day watch',lead:['horse','ranged'],mix:['melee','shield','horse','melee','ranged','shield'],beat:'riding the roads of',
    say:{quiet:['Roads are clear to the next milestone. Keep to them and keep moving.','Carts, drovers, pilgrims: all on the move, and all of it ours to watch. On your way.','Clear and dry. Ride on while the light lasts.'],
      band:'Bandits on our roads. We will have them by noon; keep your blade loose till then.',mine:'The roads are clear, my {you.lord}. Nothing moves on them we have not seen.'}},
  night:{n:'Night watch',lead:['spear','shield'],mix:['spear','shield','melee'],beat:'keeping the dark round of',
    say:{quiet:['Who goes there? ... Hm. Keep to the lit lanes, stranger, and be quick about it.','Nothing honest walks about this late. Say your business, then get indoors.','Quiet tonight. Too quiet. Keep your torch where we can see it.'],
      band:'There are cutthroats out past the fields tonight. Stay in the light.',mine:'The gates are shut and the lanes are lit, my {you.lord}. All quiet.'}}};
// battles on the map between parties (world/fights.js) take time, so you (and others nearby) can join: one lasts about
// base + per x every fighter in it (world time), each side wearing the other down by their strength; a side whose strength
// falls below rout x the other's breaks. join: how close a lord or patrol must be to ride in
const FIGHT={base:3,per:.25,rout:.3,join:60};
// reinforcements: armies near your fight that join it (battle/engage.js nearAllies; the owner, 2026-10-23). r: how near you (px) for a
// fight on the battle screen (a siege, a cave); a fight on the map takes those whose army reaches its sides' ground (engage.js inFightReach);
// max: how many join you (the nearest first; of those within band px of each other, the strongest); foes: how many join your
// enemy; guards: the guards a caravan you save on the road fights with. A neutral one (a lord neither friend nor hostile, a
// watch off its land) helps against a common enemy by chance: chance at a relation of 0, rising to sure at RELATION.helpAt and
// to none at -helpAt; and only if his strength and yours come to fair x theirs. Won: honor from each realm's force beside you
// (beside) and, for a common enemy cleared on a realm's land with its men beside you, once more from that realm (land);
// rep: a watch's holding thinks better of you once it fought beside you and won (battle/sides.js thanks);
// renown: yours x renown when a lord or a watch helped (they take their share of the gold by their men: reinfCut).
// walls (the owner, 2026-12-12: "Do guard in town or wall help player fight", yes: battle/engage.js wallForce): a fight within r px of
// a walled holding's walls brings out part of its garrison, its archers and gate guards, out of its gate nearest the fight: share of
// the garrison by day or night, at most most; only in a fight of these kinds (not over a siege, a raid, in a cave or a tournament)
const BATTLE_JOIN={armies:8,fighters:300};
const REINF={r:110,max:3,foes:2,band:30,guards:2,chance:.5,fair:.8,honor:{beside:3,land:2},rep:3,renown:.8,
  walls:{on:true,r:96,share:{day:.3,night:.2},most:8,kinds:['party','lord','patrol','caravan','monster','camp']}};
// the land defended (world/defence.js; the owner, 2026-10-19). A threat: a bandit band or a beast (not a mythic one, nor one a
// quest set out), out of any fight. A holding sends its watch at one on its land that the watch (PATROL.see) or the holding or
// one of its estates (see, px) has in sight, if the watch is at least edge times as strong. A lord at or near home (resting,
// going home or riding his lands, within home px of one of his realm's holdings) rides at one on his realm's land that comes
// within near px of one of its holdings or estates and within ride px of him, on the same edge; he gives it up past leash px
// from where he set out, and after it waits cool (worldTime: a day is DAY, 12) before he looks again. A beast falls on a band
// it meets (meet px), and the band fights back; a beast beaten in a fight on the map is cut down as it flees, rout of its pack
// (rounded up: a lone beast dies). look: how often the land is looked over (the map's own time, as the watch check).
// Off their lands too (the owner, 2026-10-31: "lords dont attack monsters nor monster attack the lord, caravans, and other
// entity while travelling"): a beast falls on any other party it meets (a lord's army, a watch, a caravan, a companion's
// party) when it is at least dare times as strong; a lord on the road or at home turns on a beast within pass px that he can
// beat (on the same edge), and gives it up past leash
// withYou (the owner, 2026-11-14: "guards not kill the bandits or not react to the bandits when chasing me"): a threat on the land
// within withYou px of you, hostile to you, the watch weighs with your army beside it (they fight it with you: battle/sides.js
// local duty), and goes after it wherever it is on the land, not only near the homes
// the holding's garrison rides out (the owner, 2026-12-21: "guards, lords in town should rush and fight bandits near holdings"):
// a threat within DEFEND.near of a holding's homes that its watch out cannot beat, and that no lord rides at, brings a sortie of
// its garrison out after it (LandDefence.sally): the fewest men who beat it, from min a step at a time, no more than share of
// its garrison, keep (or its watch's keep) left in; none where all it can spare would not. A lord lodged in it rides out
// first, unless on war business (busy: his march, siege or relief). At you too, its foe, seen that near (LandDefence.atYou; the owner,
// 2026-12-24: "Attacking guards or garrison still not hostile"): again: the map's time (a day is 12) before the next one at you
const SALLY={on:true,again:12,min:4,step:2,share:.6,keep:4,busy:['march','siege','relieve']};
const DEFEND={see:110,edge:1.2,home:200,near:80,ride:200,leash:260,cool:3,meet:12,rout:.5,look:.5,dare:.8,pass:48,withYou:160};
// foes on the road (the owner, 2026-12-21: "Make sure caravan, lord have their interaction with enemy such as bandits, monsters"):
// a lord on the road turns on a band, as on a beast, within DEFEND.pass that he can beat, and on a caravan of a realm at war
// with his; one rides to a fight within aid px where his foes set on a caravan of his realm or a friend's, and joins it there
// (fights.js FIGHT.join), giving it up past DEFEND.leash. A band (none a quest's, none lying in wait) runs from a lord or a
// watch within bandSee px that is more than bandDare times as strong; a caravan from a band, a beast or a lord at war with it
// within see px that outmatches its guards (a band's power more than dare times its own; a beast that dares it, DEFEND.dare):
// for its gate if the gate is nearer it than the foe, else away. on false: as before
const ROAD_FOES={on:true,aid:160,bandSee:90,bandDare:1,see:80,dare:1};
// personal relations (world/relations.js): you and each lord, and lords with each other, from -100 to 100, apart from
// realm honor. levels name them; the rest is what moves them, and what they buy. A lord's friends and rivals feel some of
// what you do to them (ripple). Relations drift back toward where they started by decay a day.
const RELATION={
  levels:[[60,'Sworn friend','good'],[30,'Friend','good'],[10,'Warm','good'],[-9,'Neutral',''],[-29,'Cool','bad'],[-59,'Rival','bad'],[-100,'Enemy','bad']],
  fightBeside:6,beatThem:-15,letGo:8,ransom:-6,jobDone:6,jobFailed:-5,breakSiege:10,harmRealm:-2,ripple:.4,
  gift:{gold:100,rel:5,days:7},decay:.02,
  helpAt:30,   // rides to help you in a fight even when their realm is only at peace with you
  spareAt:50,  // will not attack you while their realm is merely hostile to you (not at war with your employer)
  troopsAt:40,troops:3,troopsDays:10, // lends you soldiers from their army
  jobsAt:-20,  // below this, no work for you
  friend:20,rival:-30, // between lords: friends ride to each other's help, rivals won't
  together:4,beaten:-8 // lords who win a fight side by side; a lord beaten by another
};
/* what each deed against a realm costs you with it (world/realms.js Realm.provoke, wrath: the one door to it; the owner, 2026-12-30:
   "make sure that each unit in cluding guards use the same class and link to the same faction logics"): hostile for days, and
   honour lost. Fighting its men: guards (a holding's, where they stand), watch (its patrol; fine: you refused its fine), caravan,
   lord, outpost, join (you took the other side in a fight of others), sally (out at the lord besieging the holding you are in),
   relieve (at the besiegers from outside). Its land: siege (you turn on a holding of its, or storm one with another), capture
   (you took it), traitor (kept from the realm you took it for). A deed with numbers of its own table goes by those (a break-out:
   PRISON.brk; war by letter: DISPATCH.war; wronging its people: CONDUCT). slain: days more for each of its guards, its watch or an
   outpost's men you slay, most: never past so many days from today by that */
const HOSTILITY={slain:2,most:60,
  guards:{days:20,honor:10},watch:{days:20,honor:10},fine:{days:20,honor:5},caravan:{days:20,honor:10},lord:{days:20,honor:15},outpost:{days:20,honor:10},
  join:{days:20,honor:10},sally:{days:20,honor:15},relieve:{days:20,honor:15},siege:{days:60,honor:20},capture:{days:60,honor:15},traitor:{days:30,honor:30}};
