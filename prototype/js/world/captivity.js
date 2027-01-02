'use strict';
/* ---------- captivity: beaten but alive (doc/CAPTIVITY_DESIGN.md, phase 1). A band, a lord or a realm's men who rout your band may
   take you: first your chance to get away (escape: Agility, Athletics on foot or Riding mounted, the night, cover; less with
   riders among them or you badly hurt). Got away, you are on the map where you fled, a quarter of your gold gone, your troops
   scattered (some find you within days: scatter). Taken, their leader's page: pay the ransom (ransom: by your renown and level,
   lords and realms dearer), persuade them (persuade: Charisma, Persuasion, and how they see you: renown for a band, honour and his
   regard for a lord; one try, a failure makes the ransom harsher), serve them for a while (a band's raids cost you as if they
   were yours), your realm pays (it thinks well of you: realm), or refuse and sit in their cage (prison: let go after some days,
   stripped of your gold, your bag's gear and your troops). Freed, you are at a holding near; a ransom, a fine or your realm's
   help (light) costs one or two pieces from your bag too, their pick. Beasts take no captives: left for dead, you wake where you
   fell. Taken, each companion tries to get away too (their own Agility): those who do are out there.
   Lived, never skipped (the owner, 2027-01-01: "the game run in real time ... there should be no skipping time"): the map runs on while you
   sit in their cage or go with them (world/captive.js), and every talk about it is in the dialogue box. serve, realm.hours and sold.work
   are hours; the cage goes by the changes of its guard, CAPTIVE.watch hours each (watches: how many at most).
   Prison (phase 2), a guard's watch at a time (prison, watch): wait (their ransom comes down a little each watch; your realm may pay; after
   watches of them you are let go), try to break out (Agility, Athletics, a kind soul's help; less the closer they watch you: failing, they watch
   closer and beat you), bribe a guard (with the gold you hid on you: hidden; his price the more you are worth, his odds by
   Persuasion and Trade; refusing, you keep your coin; telling his captain, it is gone and they watch closer), talk with the other prisoners (news), or pay
   what they ask now. Most watches something happens (events): a guard who knows your name, a prisoner's news, a kind soul of the
   house; and your companions who got away may break you out (rescue). Out of their cage you have only the gold you hid.
   Their stash (phase 3: stash): what they took (the gold you paid them or they kept, the gear from your bag) is in their chest,
   in a camp or hideout of theirs near (a band's) or a holding of their realm (a lord's, a realm's); a quest marks it. Clear the
   camp or raid the holding, and 60% of it is yours (stash.back); or buy the gear back from a fence in any tavern at half its
   price (stash.fence). Not won back in 30 days (stash.days), it is sold off.
   Where: taken, you are carried to their camp or hideout near (a band's) or a holding of their realm (placeOf; none: where you
   fell); freed, at its gate, broken out a little way off it, alone (release.out); with no such place, or on the road with them, where you are (release).
   Sold (sold): a band may sell you on to a ransom broker in a holding far off, a new captor (his price higher, harder to talk
   round, work it off, his cage shorter and better kept); what the band kept goes to its stash.
   Let go by a lord or a realm any way but breaking out, the score is settled (pardon): their hostility ends, your crimes in their
   holdings are forgiven.
   Break-outs: none too hurt (break.hurt; a watch heals heal), none in chains after break.fails tries; one try, or one bribe, a watch.
   The traits (phase 4: traits; data/tree.js): Slippery (perk slippery: a better escape roll, yours or a companion's, and an
   easier break-out), Silver Tongue (silver: easier persuasion), Old Soldier (oldsoldier: a smaller ransom and fine, a piece
   fewer from your bag, half the service).
   Prisons (doc/PRISONS_DESIGN.md, phase 1): their cage is a prison of its place's kind (prisonOf; data/prisons.js PRISONS): a
   village's Lock-up, a town's Jail, a city's Prison, a castle's Dungeon, a camp's Cage, a hideout's pit; its own break-out and
   bribe numbers, harder behind walls and a garrison. At war (war: a lord or a realm at war with yours): no persuading, no serving,
   straight to the prison of their nearest walled holding; the war price (war.price times the ransom), never less; no release by
   time; your realm may pay it now and then (war.realm, from its treasury); a lord who thought well of you may let you go on your
   word (parole: by his relation when he took you and your honour with his realm); peace frees you.
   Phase 3: your realm may trade a lord of theirs it holds for you (an exchange: PRISON.exchange a watch, world/prisons.js); your
   companions taken with you (with) are freed with you, but left in their prison when you break out alone (broke; your companions'
   rescue, rescued, frees them all): Prisons.leave.
   A band strips you (band.strip; the owner, 2026-11-11: "when you captured by bandits normally you'll lose all your golds or
   inventories ... so after you lose you may not select to pay them gold"): as they take you they take your purse and your bag's
   gear (took), but the coin you hid (prison.hidden); so they ask no ransom of you (no Pay on their page nor in their cage): talk
   them round, ride with them (your gear given back, your gold theirs), your realm pays, a guard bribed with what you hid, a
   break-out, or their cage till they tire of you. What they took is their stash from that day. A stash, any captor's, holds all
   of it at first and less as they spend it (stash.back: from its first to its second over stash.fade days, then that till
   stash.days, when it is sold off; never under stash.least days to go for it once you are free). band.strip off: as before.
   Straight to their prison (straight): now and then a captor does not bargain at all: a band (band), a lord (lord: less the better
   he thinks of you, rel a point), a realm's men (realm), a free holding's folk (folk); you are thrown into the prison of their place at once, their ask on the
   cell's page as ever. ---------- */
const CAPTIVITY={escape:{base:.25,agi:.03,skill:.02,mounted:.15,night:.1,cover:.1,riders:.25,hurt:.15,min:.05,max:.9},
  ransom:{base:40,renown:.4,level:15,lord:1.5,harsh:1.25},persuade:{base:.2,cha:.04,pers:.04,renown:.001,honor:.004,regard:.004,war:.15,min:.05,max:.85,fine:.1},
  serve:{band:[24,36],lord:[30,48],folk:[18,30],rep:6,honor:4},realm:{honor:20,hours:[18,30],watch:.25},prison:{watches:21,hidden:.25,fall:.04,floor:.5,break:{base:.12,agi:.02,athl:.01,thief:.03,guard:.06,min:.03,max:.6,hurt:.4,fails:2},beat:.2,heal:.1,bribe:{base:20,guard:15,share:.15,ch:.5,pers:.03,trade:.02,step:.15,war:.15,report:.6},events:.35,help:.15,rescue:{each:.07,max:.3}},stash:{back:[1,.75],fade:10,least:7,fence:.5,days:30,near:60},band:{strip:true},release:{by:2,out:11,far:12,cool:24,near:14,loose:{tiles:60,near:16},clear:10},sold:{watch:.05,renown:.0005,floor:.1,far:40,price:1.2,persuade:.6,work:[18,30],watches:10,harder:.06},straight:{band:.35,lord:.25,realm:.4,folk:.25,rel:.005,min:.05,max:.8},war:{price:3,realm:.08,parole:{rel:20,base:.02,per:.002,honor:.001,max:.1}},traits:{slippery:{escape:.15,break:.1},silver:.15,oldsoldier:{cost:.75,serve:.5}},scatter:{base:.35,morale:.3,lead:.04,min:.2,max:.9,days:[1,3]},light:[1,2],
  beast:{hp:.25}};
// the ways out of a cage by your own hand (ui/knackgames.js): what you choose, and how it ends when it goes wrong
const BREAK_WAYS={lock:{label:'Pick the lock',note:'Feel for the right spot, and do not force it',lost:'Your last pick snaps in the lock. They hear it, and beat you for it.'},
  bars:{label:'File through a bar',note:'While the guard looks away',lost:'The guard hears the file, and they beat you for it.'},
  keys:{label:'Lift the guard’s keys',note:'As he walks by',lost:'The guard catches your hand at his belt, and they beat you for it.'}};
class Captivity{
  static held=null;static scattered=[];
  // who would take you: a band, a lord, a realm's men; null: beasts (or no one)
  static captor(e){if(!e||['monster','cave','tourney','hunt'].includes(e.kind))return null;
    if(e.kind==='lord'&&e.ref)return{k:'lord',id:e.ref.id,fac:e.ref.fac,name:lordName(e.ref)};
    // (a band: its kind (bandits, raiders, bog raiders, goblins), and taken at its camp, that camp; a party of a realm's men: theirs)
    if(e.kind==='party'&&!FACS[foeRealm(e)]||e.kind==='camp'){const site=e.kind==='camp'&&e.ref instanceof Lair?e.ref:null,band=site?site.bandKind:e.ref?.kind||'bandits';
      return{k:'band',band,...(site?{site:{i:site.i,seed:site.seed}}:{}),name:'the '+(band==='raiders'?'raiders':band==='bog'?'bog raiders':band==='goblins'?'goblins':'bandits')}}
    // (an outpost's garrison: its realm's men, or the band that holds it; a holding with no realm over it, its guards, its people or
    // its walls: the folk of it. The owner, 2026-12-31: "Because i fought the guard but not get captured")
    if(e.kind==='outpost'&&e.ref?.band)return this.captor({kind:'party',ref:{kind:e.ref.band}});
    const f=e.kind==='outpost'?e.ref?.realm:foeRealm(e);if(f&&FACS[f])return{k:'realm',fac:f,name:'the men of the '+FACS[f].n};
    const t=!f&&this.folkOf(e);return t?{k:'folk',town:t.name,name:'the folk of '+t.name}:null}
  // (the holding with no realm whose own men fight you in e; else null)
  static folkOf(e){const o=e.ref,n=o&&{guards:o.town,villagers:o.town,estate:o.town,patrol:o.home,caravan:o.from}[e.kind],t=o instanceof Holding?o:n?townBy(n):null;return t&&!t.owner?t:null}
  static lord(c){return c?.k==='lord'?W.lords.find(l=>l.id===c.id)||null:null}
  // (taken at war: a lord or a realm's men at war with your realm)
  static atWar(c){return !!P.fac&&!!c?.fac&&(c.k==='lord'||c.k==='realm')&&atWar(P.fac,c.fac)}
  // the prison they hold you in: its kind's row (PRISONS), its title, its break-out odds with its walls and garrison (brk); null:
  // their cage (no place, or a broker's house)
  static prisonOf(c){const s=c&&c.k!=='broker'&&c.at&&this.spot(c.at),X=PRISONS;if(!s)return null;
    if(s.site){const k=s.site instanceof Hideout?'hideout':'camp';return{...X[k],kind:k,title:k==='hideout'?'In the pit':'In their Cage'}}
    const t=s.town,row=X[t.kind];return row?{...row,kind:t.kind,title:'In the '+row.name+' of '+t.name,brk:row.brk-wallOf(t)*X.walls-Math.min(X.garMax,(t.gar||0)*X.garrison)}:null}
  // (your first watch in it: n, when the next begins)
  static jail(c,event){return{n:1,next:Clock.hours()+CAPTIVE.watch,tried:false,guard:this.prisonOf(c)?.watch||0,hidden:c.hidden??Math.floor(P.gold*CAPTIVITY.prison.hidden),offer:c.ransom,talked:false,help:0,event}}
  // (a lord's word, a watch's chance at war: by his relation with you when he took you (rel) and your honour with his realm)
  static paroleChance(c){const X=CAPTIVITY.war.parole;if(!c.war||!this.lord(c)||(c.rel||0)<X.rel)return 0;
    return Math.min(X.max,X.base+(c.rel-X.rel)*X.per+Math.max(0,honorWith(c.fac))*X.honor)}
  // your chance to get away as the rout comes
  static escapeChance(e){const X=CAPTIVITY.escape,mounted=!!P.gear.mount,list=e.list||[],riders=list.length?list.filter(k=>ST[k]&&(ST[k].mounted||ST[k].beast)).length/list.length:0;
    return clamp(X.base+skill(mounted?'ride':'athl')*X.skill+(mounted?X.mounted:0)+(Clock.isNight?X.night:0)+(hiddenAt(P.x,P.y)?X.cover:0)-riders*X.riders-(P.hp<vitals()[0]/2?X.hurt:0)+(has('slippery')?CAPTIVITY.traits.slippery.escape:0),X.min,X.max)}
  // the defeat, as the battle is lost (resolution.js conclude): the words for the battle's page
  static defeat(e,b){if(e&&e.kind==='keep')return KeepFight.beaten(e);// (beaten inside a keep: dragged out by your own, world/keepfight.js)
    P.siege=null;P.raid=null;const c=this.captor(e);
    // (your whole side down to beasts: the roll to live, world/death.js; else, left for dead)
    if(!c&&Death.beastLoss(e,b))return Death.fall(e);
    if(!c){P.hp=Math.max(1,Math.min(P.hp,Math.round(vitals()[0]*CAPTIVITY.beast.hp)));return{how:'beast',text:'Left for dead among the fallen, you wake where you fell, badly hurt.'}}
    const ch=this.escapeChance(e);const won=Dice.check(ch,'Slip away in the rout',undefined,skill(P.gear.mount?'ride':'athl')*CAPTIVITY.escape.skill);return Dice.after(()=>{if(won){const lose=Math.floor(P.gold*.25);P.gold-=lose;const o=e.ref;if(o&&Number.isFinite(o.x)){escapeStep(o,40)}
      const back=this.scatter();return{how:'escaped',text:'In the rout you slip away ('+Math.round(ch*100)+'% chance) and lose '+lose+' gold in the flight. Your soldiers scatter'+(back?': '+back+' of them may find you in the next days.':'.')}}
    const away=compsInBand().filter(id=>{const o=compInit(id);return Math.random()<clamp(CAPTIVITY.escape.base+profPow(o?.sk?.athl?.lv||0)*CAPTIVITY.escape.agi+(o?.perks?.includes('slippery')?CAPTIVITY.traits.slippery.escape:0),CAPTIVITY.escape.min,CAPTIVITY.escape.max)});
    const war=this.atWar(c),l=this.lord(c),at=this.placeOf(c,war),s=at&&this.spot(at),h=this.held={...c,since:G.day,from:Clock.hours(),tried:[],away,with:compsInBand().filter(id=>!away.includes(id)),at,war,rel:l?relWith(l):0};h.ransom=this.ransomOf(h);if(c.k==='band'&&CAPTIVITY.band.strip)this.strip(h);if(s)this.put(s);
    const pk=this.prisonOf(h),where=pk?pk.title.replace(/^In t/,'t')+(s?.site?' at '+s.name:''):'their cage',cell=war||Math.random()<this.straight(c);
    if(cell)h.prison=this.jail(h,war?'A prisoner of war: the '+FACS[c.fac].n+' will not bargain with you, nor let you go while the war lasts.':h.took?'No talk: they bind your hands and throw you into '+where+'.':c.k==='band'?'No talk of ransom: they bind your hands and throw you into '+where+'. Their ask comes later.':cap1(c.name)+' have no words for you: you are taken to '+where+'. Their ask comes later.');
    return{how:'taken',text:'The rout catches you ('+Math.round(ch*100)+'% chance to get away): you are taken by '+c.name+(war?', a prisoner of war':'')+(s?', to '+(pk?where:s.name):'')+(cell&&!war?'. They do not bargain: straight into '+where:'')+'.'+(h.took?' '+this.tookSay(h)+'.':'')+(away.length?' '+away.map(id=>COMPS[id].short).join(' and ')+' got away.':'')}})}
  // (a band's: your purse and your bag's gear taken as they take you, but the coin you hid (prison.hidden): h.took {gold, gear}, h.hidden)
  static strip(h){const keep=Math.floor(P.gold*CAPTIVITY.prison.hidden),gold=P.gold-keep;P.gold=keep;h.hidden=keep;h.took={gold,gear:this.stripBag()}}
  // (what they took, in words)
  static tookSay(h){const T=h.took,n=T.gear.length,w=[T.gold&&'your purse, '+T.gold+' gold',n&&n+' piece'+(n>1?'s':'')+' of gear from your bag'].filter(Boolean);
    return (w.length?'They take '+w.join(', and '):'They find nothing on you worth taking')+(h.hidden?'; '+h.hidden+' gold you hid stays on you':'')}
  // (the share of a stash still there d days after it was taken: stash.back's first, down to its second over stash.fade days)
  static stashShare(d){const X=CAPTIVITY.stash,[a,b]=X.back;return a+(b-a)*clamp(d/X.fade,0,1)}
  // (the chance they do not bargain, straight to their prison: straight; a broker always does)
  static straight(c){const X=CAPTIVITY.straight,l=this.lord(c);return c.k==='broker'?0:clamp((X[c.k]||0)-(l?relWith(l)*X.rel:0),X.min,X.max)}
  static ransomOf(c,harsh=false){const X=CAPTIVITY.ransom;return Math.round((X.base+P.renown*X.renown+P.level*X.level)*(c.k==='band'||c.k==='folk'?1:c.k==='broker'?CAPTIVITY.sold.price:X.lord)*(c.war?CAPTIVITY.war.price:1)*(harsh?X.harsh:1)*(has('oldsoldier')?CAPTIVITY.traits.oldsoldier.cost:1)/5)*5}
  static persuadeChance(c){const X=CAPTIVITY.persuade,l=this.lord(c),regard=l?relWith(l):0,honor=c.k==='folk'?repAt(c.town):c.fac&&FACS[c.fac]?honorWith(c.fac):0;
    return clamp(X.base+skill('pers')*X.pers+(c.k==='band'?P.renown*X.renown:honor*X.honor+regard*X.regard)-(c.fac&&hostileTo(c.fac)?X.war:0)+(has('silver')?CAPTIVITY.traits.silver:0),X.min,X.max)*(c.k==='broker'?CAPTIVITY.sold.persuade:1)}
  static realmPays(c){return !!P.fac&&P.fac!==c.fac&&FACS[P.fac]&&honorWith(P.fac)>=CAPTIVITY.realm.honor}
  static serves(c){return c.k==='band'||c.k==='broker'||c.k==='folk'||!P.fac}
  // (how long they keep you in their cage: a broker less, waiting for a buyer)
  static limit(c){return c.k==='broker'?CAPTIVITY.sold.watches:CAPTIVITY.prison.watches}
  static limitSay(c,n=1){return hoursSay(Math.max(1,this.limit(c)-n+1)*CAPTIVE.watch)}
  static since(c){return hoursSay(Clock.hours()-(c.from??Clock.hours()))}
  // (the talk with who holds you: with their leader, or in their cage with your guard)
  static talk(c){const cls=c.prison?GaolerSpeaker:CaptorSpeaker;return this.cv?.sp.o===c&&this.cv.sp.constructor===cls?this.cv:(this.cv=new Conversation(new cls(c)))}
  // (what you do for them, in words)
  static workSay(c){return c.work?.lead?(c.k==='band'?'riding with the band':'serving '+c.name):c.k==='broker'?'working off your price':c.k==='folk'?'working their fields':'working for '+c.name}
  // the captor's page: a talk with them (story/conversation.js CaptorSpeaker): what has happened (facts), their words, your choices
  // (replies), with what each costs and the odds where there are some (the frame: its bar's way out is refusing)
  static open(){const c=this.held;if(!c)return;if(c.prison)return this.cell();G.mode='dialog';const cv=this.talk(c);
    if(c.work)return cv.show({close:['held-wait',null,'Back to it']});
    cv.show({body:c.took?'<p class="muted">Persuasion or your realm’s help: freed at a holding near, your troops scattered; what they took stays in their chest (a quest marks it: all of it there at first, less as they spend it). Riding with them: your gear is given back, your gold stays theirs. Refusing: '+(this.prisonOf(c)?.title.replace(/^In t/,'t')||'their cage')+', for about '+this.limitSay(c)+' at most; out of it you have only the gold you hid, and your troops are lost.</p>':'<p class="muted">Ransom, persuasion or your realm’s help: freed at a holding near, your troops scattered, a piece or two from your bag taken. Serving them: you keep your goods. Refusing: '+(this.prisonOf(c)?.title.replace(/^In t/,'t')||'their cage')+', for about '+this.limitSay(c)+' at most, and out of it you keep only the gold you hide on you; your bag’s gear and your troops are lost.</p>',
      close:['held-refuse',null,'Refuse'+(this.prisonOf(c)?' (to the '+this.prisonOf(c).name.replace(/^The /,'').toLowerCase()+')':'')]})}
  static facts(c){if(c.work)return '<p><b>'+cap1(this.workSay(c))+'.</b> About '+hoursSay(c.work.until-Clock.hours())+' more, and they let you go.</p>';return '<p><b>'+(c.k==='broker'?'Sold.':'Taken captive.')+'</b> '+(c.note?c.note+' ':'')+'You are held by '+c.name+'. '+(c.took?this.tookSay(c)+'. They ask no ransom of a man they have already robbed.':c.k==='band'?'They want gold, and know your name.':c.k==='broker'?'He paid for you, and wants his price back with a profit.':c.k==='folk'?'You drew steel on them in their own streets, and they want it paid for.':c.fac&&hostileTo(c.fac)?'You are an enemy of the '+FACS[c.fac].n+', and worth something to them.':'They will hear you out.')+'</p>'+
    (c.tried.includes('persuade')?'<p class="bad">Your words failed'+(c.took?'.':': they ask more now.')+'</p>':'')}
  static replies(c){const odds=this.persuadeChance(c),tried=k=>c.tried.includes(k),span=hoursSay((([a,b])=>(a+b)/2*this.serveShare())(this.serveHours(c)));
    if(c.work)return [!c.took&&{act:'held-pay',label:'Pay the ransom after all, '+c.ransom+'g',why:P.gold<c.ransom?'You have '+P.gold+'g':''}].filter(Boolean);
    return [!c.took&&{act:'held-pay',label:'Pay the ransom, '+c.ransom+'g',why:P.gold<c.ransom?'You have '+P.gold+'g':'',primary:true},
      !tried('persuade')&&{act:'held-persuade',why:goblinTongueWhy(c.band==='goblins',true),label:'Persuade them to let you go'+andRead(insight([null,odds>=.5?'they may well listen':'they might listen','about '+Math.round(odds*100)+'%'],'know the odds'))},
      this.serves(c)&&{act:'held-serve',label:(c.k==='band'?'Ride with the band':c.k==='broker'?'Work off your price':c.k==='folk'?'Work their fields':'Serve '+c.name)+', about '+span},
      this.realmPays(c)&&{act:'held-realm',label:'Wait in their cage for the '+FACS[P.fac].n+' to pay for you'}].filter(Boolean)}
  static act(a,arg){const c=this.held;if(!c)return;if(c.prison)return this.cellAct(a,arg);
    if(a==='held-pay'){if(c.took||P.gold<c.ransom)return;P.gold-=c.ransom;return this.free('light','You pay '+c.ransom+' gold, and they let you go.',c.ransom)}
    if(a==='held-persuade'&&!c.tried.includes('persuade')&&!goblinTongueWhy(c.band==='goblins',true)){const won=Dice.check(this.persuadeChance(c),'Persuade them',undefined,skill('pers')*CAPTIVITY.persuade.pers);return Dice.after(()=>{c.tried.push('persuade');train('pers',4);if(won){const fine=c.took?0:Math.floor(P.gold*CAPTIVITY.persuade.fine*(has('oldsoldier')?CAPTIVITY.traits.oldsoldier.cost:1));P.gold-=fine;return this.free('light','Your words carry: they let you go'+(fine?' for a fine of '+fine+' gold':'')+'.',fine)}
      c.ransom=this.ransomOf(c,true);if(c.took){log('Your words fail: '+c.name+' will hear no more of it.','bad','war');return this.open()}
      log('Your words fail: '+c.name+' raise the ransom to '+c.ransom+' gold.','bad','war');this.cv?.say(DIALOGUE.captor.you,false,heroName()||'You').say(DIALOGUE.captor.no+' '+c.ransom+' gold.');return this.open()})}
    if(a==='held-serve'&&this.serves(c)&&!c.work){const [lo,hi]=this.serveHours(c),h=Math.ceil(rint(lo,hi)*this.serveShare()),lead=Captive.leadFor(c);c.work={until:Clock.hours()+h,lead};
      const back=this.scatter();log(cap1(this.workSay(c))+', for about '+hoursSay(h)+'.'+(back?' Your soldiers scattered: '+back+' of them may find you once you are free.':''),'','war');return this.wait()}
    if(a==='held-realm'&&this.realmPays(c)){c.paid=Clock.hours()+rint(...CAPTIVITY.realm.hours);c.prison=this.jail(c,'They send word to the '+FACS[P.fac].n+', and lock you up until the money comes.');return this.cell()}
    if(a==='held-wait'&&c.work)return this.wait();
    if(a==='held-refuse'){c.prison=this.jail(c,'Their cage is cold, and the guards bored.');return this.cell()}}
  // (the hours of their service, and the share of them an Old Soldier does)
  static serveHours(c){const X=CAPTIVITY.serve;return c.k==='band'?X.band:c.k==='broker'?CAPTIVITY.sold.work:c.k==='folk'?X.folk:X.lord}
  static serveShare(){return has('oldsoldier')?CAPTIVITY.traits.oldsoldier.serve:1}
  // (the talk shut: the map runs on, and you in your place on it: world/captive.js)
  static wait(){const c=this.held;closeDialog();if(Captive.still()){Captive.seat(c);MapCam.home()}}
  // your service done (or why: nobody left to hold you to it)
  static served(why=''){const c=this.held,X=CAPTIVITY.serve;
    if(c.k==='band'){repNear(P.x,P.y,-X.rep);FIDS.forEach(f=>addHonor(f,-X.honor,true));return this.free('serve',(why||'Your time with the band is up, and they let you go.')+' Their raids are yours to answer for (reputation −'+X.rep+', honour −'+X.honor+' with every realm).')}
    return this.free('serve',why||(c.k==='broker'?'You have worked off your price in '+c.town+', and he lets you go.':c.k==='folk'?'You have worked the fields of '+c.town+' long enough, and they let you go.':'You have served '+c.name+' long enough, and they let you go.'))}
  // your realm's money come (c.paid: when)
  static paidFor(){return this.free('light','After '+this.since(this.held)+' the '+(FACS[P.fac]?.n||'money')+' pay for you, and you are let go.',0)}
  // ---- prison: the talk with your guard (the frame: its bar's way out is to wait, the map running on)
  /* out of their cage (the owner, 2027-01-01: "Add mini game for breaking the prison"): by a way of your own (BREAK_WAYS: ui/knack.js, the map
     running on behind it), and then past their guards on the map (world/sneak.js), each as easy as half the break-out's chance is
     (its root: both together are about the chance itself); or all of it left to one roll, as it was. One try a watch, from your first touch */
  static breakOut(way){const c=this.held,q=c.prison,p=this.breakChance(q);if(this.breakWhy(q)||q.tried)return;
    const o={p,ease:Math.sqrt(p),label:'Break out',bonus:this.breakSkill(),begin:()=>{q.tried=true},holds:()=>this.held===c,back:()=>this.cell()};
    if(!way)return Knack.chance(o,won=>won?this.broke():this.breakFailed(null));
    closeDialog();Captive.seat(c);MapCam.home();Captive.guardOf(c);const w=BREAK_WAYS[way];
    return Knack.ask(way,{...o,look:{guard:lookOf(Captive.guard.type,1,false,Captive.guard.id)}},(won,by)=>{if(this.held!==c)return;if(!won)return this.breakFailed(by==='hand'?w.lost:null);if(by==='chance')return this.broke();
      return void Sneak.begin(Math.sqrt(p),{won:t=>{const h=c.at&&this.spot(c.at)?.town;c.slipped=!(h&&wallOf(h)>0);/* (inside a wall: out over it, as it was) */this.broke(t)},fail:t=>this.breakFailed(t)})})}
  static broke(text){return this.free('broke',text||'In the dark you slip your bonds and get over the wall.')}
  static breakFailed(text){const c=this.held,q=c.prison,X=CAPTIVITY.prison;
    q.guard++;q.fails=(q.fails||0)+1;P.hp=Math.max(1,Math.round(P.hp-vitals()[0]*X.beat*(this.prisonOf(c)?.beat||1)));q.help=0;q.event=(text||'They catch you at the wall and beat you for it.')+' '+(q.fails>=X.break.fails?'They put you in chains.':'They watch you closer now.');return this.cell()}
  // (what your own skills add: Athletics and Thievery)
  static breakSkill(){const X=CAPTIVITY.prison.break;return skill('athl')*X.athl+skill('thief')*X.thief}
  static breakChance(q){const X=CAPTIVITY.prison.break;return clamp(X.base+this.breakSkill()+q.help-q.guard*X.guard+(this.prisonOf(this.held)?.brk||0)+(has('slippery')?CAPTIVITY.traits.slippery.break:0)-(this.held?.k==='broker'?CAPTIVITY.sold.harder:0),X.min,X.max)}
  // (a guard's price: his own, more as they watch you, and a share of what they ask for you (a guard knows what you are worth); his
  // odds by your Persuasion and Trade, less as they watch you, less still for a prisoner of war)
  static bribe(q){const X=CAPTIVITY.prison.bribe,c=this.held;return{cost:Math.round((X.base+q.guard*X.guard+(q.offer||0)*X.share)*(this.prisonOf(c)?.bribe||1)/5)*5,
    ch:clamp(X.ch+skill('pers')*X.pers+skill('trade')*X.trade-q.guard*X.step-(c?.war?X.war:0),.05,.85),sk:skill('pers')*X.pers+skill('trade')*X.trade}}
  // (no break-out in chains (after break.fails tries), nor too hurt (under break.hurt of your health: a watch in the cage heals heal))
  static breakWhy(q){const X=CAPTIVITY.prison.break;return (q.fails||0)>=X.fails?'They keep you in chains now':P.hp<vitals()[0]*X.hurt?'Too hurt: rest a while first':''}
  // (the others held where you are (world/prisons.js): none in a cage of no prison's, or an empty one: no one to talk with; the
  // owner, 2026-10-29)
  static fellows(c){return c?.at?Prisons.of(Prisons.keyOf(c.at)).reduce((n,r)=>n+(r.k==='men'?r.n:1),0):0}
  static cell(){const c=this.held,q=c.prison;G.mode='dialog';Captive.seat(c);const cv=this.talk(c);if(q.event){cv.say(q.event,true);q.event=''}cv.show({body:'<p class="muted">'+this.cellTerms(c)+'</p>',close:['held-wait',null,'Wait']})}
  // (how it stands, over the words; what may free you, behind the i)
  static cellFacts(c){const q=c.prison,pk=this.prisonOf(c);return '<p><b>'+(pk?pk.title:'In their cage')+'.</b> Held '+this.since(c)+(c.war?', a prisoner of war':', about '+this.limitSay(c,q.n||1)+' more at most')+'. '+['They watch you as they watch anyone','They watch you closely','They never take their eyes off you'][Math.min(2,q.guard)]+'. '+(q.hidden?q.hidden+'g hidden on you.':'')+(c.paid?' The '+(FACS[P.fac]?.n||'realm')+'’s money is on its way, about '+hoursSay(c.paid-Clock.hours())+'.':'')+'</p>'}
  static cellTerms(c){const realm=this.realmPays(c)&&FACS[P.fac].n;return 'The guard changes every '+CAPTIVE.watch+' hours: one try at breaking out or a bribe in each. '+(c.war?'No prisoner of war is let go while the war lasts: peace frees you'+(realm?'; the '+realm+' may pay your war price':'')+(this.paroleChance(c)?'; '+c.name+' might take your word':'')+'.':c.took?'They have your purse already and ask no ransom: they may sell you on, or tire of you'+(realm?'; the '+realm+' may pay for you':'')+'.':'Their ransom comes down a little with each guard'+(realm?'; the '+realm+' may pay for you':'')+'.')}
  static cellReplies(c){const q=c.prison,br=this.breakChance(q),bb=this.bribe(q),eyes=q.tried?'Their eyes are on you: wait for the guard to change':'';
    const odds=andRead(insight([null,br>=.3?'you might make it':'it is a long chance','about '+Math.round(br*100)+'%'],'know the odds')),why=this.breakWhy(q)||eyes,ways=Knack.can()?Object.entries(BREAK_WAYS):[];
    return [...(ways.length?[...ways.map(([k,w],i)=>({act:'held-break',arg:k,topic:'break',label:w.label,note:w.note,why,primary:!i})),{act:'held-break',topic:'break',label:'Leave it to chance'+odds,why}]:[{act:'held-break',label:'Try to break out'+odds,why,primary:true}]),
      {act:'held-bribe',label:'Bribe the guard, '+bb.cost+'g',why:q.hidden<bb.cost?'You hid '+q.hidden+'g':eyes},
      {act:'held-talk',label:'Talk with the other prisoners',why:!this.fellows(c)?'No one else is held here':q.talked?'Not again in this watch':''},
      !c.took&&{act:'held-pay',label:(c.war?'Pay the war price, ':'Pay what they ask now, ')+q.offer+'g',why:P.gold<q.offer?'You have '+P.gold+'g':''}].filter(Boolean)}
  static cellAct(a,way){const c=this.held,q=c.prison,X=CAPTIVITY.prison;
    if(a==='held-pay'){if(c.took||P.gold<q.offer)return;P.gold-=q.offer;return this.free('light','You pay '+q.offer+' gold, and they let you out.',q.offer)}
    if(a==='held-talk'){if(q.talked||!this.fellows(c))return;q.talked=true;train('pers',1);q.event=this.news()||'The others have nothing new to tell.';return this.cell()}
    if(a==='held-break')return this.breakOut(BREAK_WAYS[way]?way:null);
    // (a guard: takes it and unbars the door; else tells his captain (your coin gone, they watch you closer) or will not (your coin kept))
    if(a==='held-bribe'){const b=this.bribe(q);if(q.hidden<b.cost||q.tried)return;q.tried=true;const won=Dice.check(b.ch,'Bribe a guard',undefined,b.sk);return Dice.after(()=>{if(won){q.hidden-=b.cost;P.gold=Math.max(0,P.gold-b.cost);return this.free('broke','The guard takes your '+b.cost+' gold and leaves the door unbarred.')}
      if(Math.random()<CAPTIVITY.prison.bribe.report){q.hidden-=b.cost;P.gold=Math.max(0,P.gold-b.cost);q.guard++;q.event='The guard takes your '+b.cost+' gold, and tells his captain. They watch you closer now.';return this.cell()}
      q.event='The guard looks at your coin a long while, and shakes his head. You keep it.';return this.cell()})}
    if(a==='held-wait')return this.wait()}
  // the guard changes (world/captive.js, each CAPTIVE.watch hours): their ask comes down, your realm may pay, your companions may come, something may happen; let go at the end
  static watch(){const c=this.held,q=c.prison,X=CAPTIVITY.prison;q.n=(q.n||1)+1;q.talked=q.tried=false;P.hp=Math.min(vitals()[0],P.hp+Math.round(vitals()[0]*X.heal));
    if(c.war&&!this.atWar(c))return this.free('peace','The '+FACS[c.fac].n+' are at war with your realm no more: peace, and their prisoners are let go.');
    if(!c.war)q.offer=Math.max(Math.round(c.ransom*X.floor/5)*5,q.offer-Math.max(5,Math.round(q.offer*X.fall/5)*5));
    if(this.realmPays(c)&&Math.random()<(c.war?CAPTIVITY.war.realm:CAPTIVITY.realm.watch)&&(!c.war||payRealm(P.fac,c.ransom)))return this.free('light','After '+this.since(c)+' the '+FACS[P.fac].n+' pay '+(c.war?'your war price, '+c.ransom+' gold,':'for you')+' and you are let out.',0);
    {const x=c.war&&Prisons.heldBy(P.fac,r=>r.k==='lord'&&r.fac===c.fac);if(x&&Math.random()<PRISON.exchange){Prisons.out(x.r,x.key,'exchanged');return this.free('exchange','After '+this.since(c)+' the '+FACS[P.fac].n+' trade '+x.r.name+', a '+lordWord(x.r)+' of the '+FACS[c.fac].n+' they hold, for you.')}}
    if(Math.random()<this.paroleChance(c))return this.free('parole','After '+this.since(c)+' '+c.name+' sends for you: '+pr(this.lord(c)||c.name).he+' remembers you from before the war, and lets you go on your word.');
    if(c.away.length&&Math.random()<Math.min(X.rescue.max,c.away.length*X.rescue.each))return this.free('rescued',c.away.map(id=>COMPS[id].short).join(' and ')+' come for you in the night and break you out.');
    if(c.k==='band'&&this.sells(c,q))return this.sell(c,q);
    if(!c.war&&q.n>this.limit(c))return this.free('prison',c.k==='broker'?'No buyer comes for you; after '+this.since(c)+' he lets you go.':'After '+this.since(c)+' they tire of you and turn you out, with nothing but what you hid.');
    const e=Math.random()<X.events?this.event():'';if(e){q.event=e;log(e,'','war')}}
  // (a band in want of its gold sells you on to a ransom broker: a watch's chance (sold.watch, more for your renown, more once their ask
  // is at its floor))
  static sells(c,q){const S=CAPTIVITY.sold,X=CAPTIVITY.prison,floor=q.offer<=Math.round(c.ransom*X.floor/5)*5;return Math.random()<S.watch+P.renown*S.renown+(floor?S.floor:0)}
  // sold: they keep all you had but the gold you hid (in their stash), and carry you to a holding with a ransom broker, sold.far tiles
  // off or the farthest; your companions lose track of you; a new captor, his page
  static sell(c,q){const S=CAPTIVITY.sold,bs=TOWNS.filter(t=>t.T.broker).map(t=>[t,Math.hypot(t.x-P.x,t.y-P.y)]).sort((a,b)=>a[1]-b[1]),pick=bs.find(([,d])=>d>=S.far*TILE)||bs[bs.length-1];
    if(!pick)return;const t=pick[0],keep=q.hidden,took=Math.max(0,P.gold-keep)+(c.took?.gold||0);P.gold=Math.min(P.gold,keep);const gear=[...(c.took?.gear||[]),...this.stripBag()];
    for(const g of partyRoster(P).groups.slice())partyRoster(P).remove(g.type,g.count,g.id);const st=(took||gear.length)&&this.stash(c,took,gear,c.took?c.since:G.day);
    this.held={k:'broker',name:'the ransom broker of '+t.name,town:t.name,since:G.day,from:Clock.hours(),tried:[],away:[],with:c.with||[],at:{k:'holding',town:t.name},hidden:keep};this.held.ransom=this.ransomOf(this.held);this.put(this.spot(this.held.at));
    this.held.note='After '+this.since(c)+' '+c.name+' sell you to a ransom broker, who carries you to '+t.name+'. They keep all you had but the gold you hid'+(st?' (in '+st.to.name+': a quest marks it)':'')+'.'+(c.away.length?' '+c.away.map(id=>COMPS[id].short).join(' and ')+' lose'+(c.away.length>1?'':'s')+' track of you.':'');
    log('Sold to the ransom broker of '+t.name+'.','bad','war');return this.open()}
  // (what happens: a guard who knows your name watches you less; a prisoner's news; a kind soul of the house, who will help)
  static event(){const c=this.held,q=c.prison,k=['name','news','kind'][Math.floor(Math.random()*3)];
    if(k==='name'&&P.renown>=40&&q.guard>0){q.guard--;return 'A guard knows your name, and watches you less.'}
    if(k==='kind'&&c.k!=='band'){q.help=CAPTIVITY.prison.help;return 'A kind soul of the house slips you a word: the north wall is badly kept. (A better chance to break out.)'}
    return this.news()||''}
  static news(){const l=W.lords.filter(l=>!l.dead&&!KNOWLEDGE.knowsLord(l));if(!l.length)return '';const o=l[Math.floor(Math.random()*l.length)];KNOWLEDGE.lord(o);return 'A prisoner tells you of '+o.name+' of the '+FACS[o.fac].n+'.'}
  // freed: at a holding near the captor (theirs or not hostile to you); what it cost by the way out
  static free(how,text,took=0){const c=this.held;this.held=null;const lost=[],gear=[],T=c.took||null,pcs=n=>n+' piece'+(n>1?'s':'')+' of gear';
    // (T: what a band took as it took you (strip): theirs still, but your gear given back to one who rode with them)
    if(how==='prison'||how==='broke'||how==='rescued'){const keep=c.prison?.hidden||0;let g=T?T.gold:0;if(P.gold>keep){g+=P.gold-keep;took+=P.gold-keep}P.gold=Math.min(P.gold,keep);if(T){took+=T.gold;gear.push(...T.gear)}gear.push(...this.stripBag());
      if(g)lost.push(g+' gold');const n=gear.length;if(n)lost.push(pcs(n));const t=troopCount();for(const g of partyRoster(P).groups.slice())partyRoster(P).remove(g.type,g.count,g.id);if(t)lost.push(t+' soldiers')}
    else{if(how==='light'&&!T){gear.push(...this.stripBag(rint(...CAPTIVITY.light)-(has('oldsoldier')?1:0)));const n=gear.length;if(n)lost.push(pcs(n)+' from your bag')}
      if(T){took+=T.gold;if(T.gold)lost.push(T.gold+' gold');if(how==='serve'){let k=0;for(const id of T.gear)if(invAdd('gear',id,1))k++;if(k)text+=' They give you back your gear ('+pcs(k)+'); your gold they keep.'}else{gear.push(...T.gear);if(T.gear.length)lost.push(pcs(T.gear.length))}}
      const back=this.scatter();if(back)text+=' Your soldiers scattered: '+back+' of them may find you in the next days.'}
    // (their stash, near where they took you; a band's from the day it took you)
    const st=c.k!=='broker'&&(took||gear.length)&&this.stash(c,took,gear,T?c.since:G.day);
    const at=this.release(c,how);if(how!=='broke'&&how!=='rescued')this.leaveBe(c);Captive.done();
    if(c.away?.length)text+=' '+c.away.map(id=>COMPS[id].short).join(' and ')+', who got away, '+(c.away.length>1?'find':'finds')+' you.';
    if(st)text+=' What they took is in '+st.to.name+': a quest marks it.';
    // (yours taken with you: with you, but in their prison still when you broke out alone)
    {const w=(c.with||[]).filter(id=>P.comps[id]);if(how==='broke'&&w.length&&c.at)text+=' '+w.map(id=>COMPS[id].short).join(' and ')+' '+(w.length>1?'are':'is')+' still in '+Prisons.leave(w,c.at,c.fac||c.k)+'.'}
    if(how!=='broke'&&how!=='rescued'&&this.pardon(c))text+=' '+(c.k==='folk'?cap1(c.name):'The '+FACS[c.fac].n)+' hold nothing against you now.';
    // (let go by them, not broken out: they leave you be a while (sitelife.js spare), or they were on you again at their own gate)
    if(how!=='broke'&&how!=='rescued'&&at.site&&SiteLife.spare(at.site))text+=' They leave you be for half a day.';
    log('Freed near '+at.name+'.','gold','war');
    // (told in the same box as all of it: who held you, or, out on your own, you: story/conversation.js FreedSpeaker)
    G.mode='dialog';new Conversation(new FreedSpeaker({...c,out:how==='broke'||how==='rescued',near:at.name,say:text+(lost.length?' Lost: '+lost.join(', ')+'.':'')+' You are near '+at.name+'.'})).show({close:['dlg-ok',null,'Continue']});updateHUD(true)}
  // (let go, they do not fall on you again at once: the bands of their kind near you)
  static leaveBe(c){const X=CAPTIVITY.release;if(c.k==='band')for(const b of bandits)if((b.kind||'bandits')===(c.band||'bandits')&&Math.hypot(b.x-P.x,b.y-P.y)<X.near*TILE)b.cool=Math.max(b.cool||0,X.cool)}
  // (let go by a lord or a realm (served, ransomed, fined, your term done): the score settled: their hostility over, your crimes in
  // their holdings forgiven; the honour you lost stays lost (paying a debt earns no praise); a war with your employer is not theirs
  // to forgive. true: settled)
  static pardon(c){const v=c?.k==='folk'&&townBy(c.town);if(v){const was=!!crimeAt(v)||(v.angry||0)>G.day;v.crime=null;v.angry=0;return was}
    if(!c||!c.fac||!FACS[c.fac]||c.k==='band'||c.k==='broker')return false;const h=Timed.of(P,'hostile'),was=h.has(c.fac)||TOWNS.some(t=>t.owner===c.fac&&crimeAt(t));
    h.clear(c.fac);for(const t of TOWNS)if(t.owner===c.fac)t.crime=null;return was}
  // (their pick from your bag: n pieces of gear, or all of it; the ids taken)
  static stripBag(n=Infinity){const ids=[];for(const s of P.inv.slice()){if(ids.length>=n)break;if(s&&s.k==='gear'){const id=s.id,k=playerInventory.take('gear',id,Math.min(s.n||1,n-ids.length));for(let i=0;i<k;i++)ids.push(id)}}return ids}
  // where they keep you and what they took: a camp or hideout of a band's within stash.near tiles, a holding of their realm (at war,
  // its nearest walled one); null: none
  // (a band's: the camp it took you at, else the nearest lair of its own kind, and of no other's: never a goblin camp for men's
  // bands nor theirs for goblins (the owner, 2026-11-08, "captured by human bandit but then I was sent to goblin camp"), nor
  // another kind of men's (the owner, 2026-11-29, "Why i saw two bandit group figthing eachother?": bandits left you at a
  // raiders' hideout, and the kinds are foes in a fight, battle/sides.js armyRelation: its men and a band of your captors' near
  // it fell on each other as they found you); none of its own kind near: held where you fell)
  static placeOf(c,war=false){if(c.k==='band'){const band=c.band||'bandits',at=c.site&&W.sites.find(s=>s.i===c.site.i&&s.seed===c.site.seed&&!s.cleared);if(at)return{k:'site',i:at.i,seed:at.seed};
      const l=Spatial.nearest(W.sites.filter(s=>s instanceof Lair&&!s.cleared&&!s.within&&s.bandKind===band&&Math.hypot(s.x-P.x,s.y-P.y)<=CAPTIVITY.stash.near*TILE),P.x,P.y);return l?{k:'site',i:l.i,seed:l.seed}:null}
    if(c.k==='folk')return{k:'holding',town:c.town};
    const own=TOWNS.filter(t=>t.owner===c.fac),walled=war?own.filter(t=>wallOf(t)>0):[],t=Spatial.nearest(walled.length?walled:own,P.x,P.y);return t?{k:'holding',town:t.name}:null}
  // (that place on the map now: {x, y, name, site | town}; null: gone)
  static spot(h){if(h.k==='site'){const s=W.sites.find(x=>x.i===h.i&&x.seed===h.seed);return s?{x:s.x,y:s.y,name:'the '+s.name,site:s}:null}const t=townBy(h.town);return t?{x:t.x,y:t.y,name:t.name,town:t}:null}
  // (you at it: a holding's gate, a camp's edge (release.by tiles); out tiles off it, away from it: broken out)
  static put(s,out=0){if(s.town)heroAtGate(s.town);else{P.x=s.x;P.y=s.y+CAPTIVITY.release.by*TILE}
    if(out){const a=Math.atan2(P.y-s.y,P.x-s.x)+(Math.random()-.5);P.x+=Math.cos(a)*out*TILE;P.y+=Math.sin(a)*out*TILE}unstick(P);P.tx=P.ty=null;P.stuck=0}
  // freed: broken out (or by your companions), off their camp or holding, alone (out tiles); let go by a realm at war with yours, far
  // from its gate (far tiles: clear of its watch and its caravans); any other way, at their gate; with them on the road, or their
  // place gone (or none), where you are: never carried off to another holding
  static release(c,how){const s=c.work?.lead?null:c.at&&this.spot(c.at),X=CAPTIVITY.release,war=!!P.fac&&!!c.fac&&atWar(P.fac,c.fac),out=how==='broke'||how==='rescued'?X.out:0;
    if(c.slipped);/* (out on your own feet: where you are, sneak.js) */else if(s)this.put(s,war?X.far:out);else if(out)this.put({x:P.x,y:P.y},out);
    this.loosen();if(s&&s.site)this.offFooting(s.site);this.unbind();G.lastTown=Spatial.nearestHolding(P.x,P.y);G.encCool=4;return s||G.lastTown}
  // (can one walk off (x, y): the tiles one could step onto from it by findPath's own rules (world/router.js: a ledge, a bridge's
  //  sides, a holding's walls, deep water for one who cannot swim), at least loose.tiles of them. A tile passable in itself (unstick)
  //  may still be boxed in by them, and the land's pieces (landPieces) read only the tiles' kinds: Router.reach says yes there)
  static loose(x,y){holdShut();const X=CAPTIVITY.release.loose,tx=Math.floor(x/TILE),ty=Math.floor(y/TILE),s=ty*MW+tx,swim=heroSwims(),can=i=>walkTile(i)&&!bridgeSide(i)&&!(SHUT&&SHUT[i])&&(swim||tiles[i]!==T_WATER||waterBand(i)<4);
    if(tx<0||ty<0||tx>=MW||ty>=MH||!can(s))return false;const seen=new Set([s]),q=[s];
    while(q.length&&seen.size<X.tiles){const i=q.pop(),cx=i%MW,cy=(i-cx)/MW;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=cx+dx,ny=cy+dy,j=ny*MW+nx;
      if((!dx&&!dy)||nx<0||ny<0||nx>=MW||ny>=MH||seen.has(j)||!can(j)||!ledgeOk(i,j))continue;seen.add(j);q.push(j)}}
    return seen.size>=X.tiles}
  // (you on ground you can walk off: where you stand, else the nearest such tile within loose.near, else at the gate of the nearest
  //  holding not hostile to you; the owner, 2026-11-18: "When I got captured by bandits and got released I cannot walk")
  static loosen(){if(this.loose(P.x,P.y))return true;const X=CAPTIVITY.release.loose,tx=Math.floor(P.x/TILE),ty=Math.floor(P.y/TILE);
    for(let r=1;r<=X.near;r++){let best=null,bd=Infinity;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
      const x=(tx+dx+.5)*TILE,y=(ty+dy+.5)*TILE,d=dx*dx+dy*dy;if(d<bd&&this.loose(x,y)){bd=d;best={x,y}}}if(best){P.x=best.x;P.y=best.y;return false}}
    const safe=TOWNS.filter(t=>!foeAt(t));heroAtGate(Spatial.nearest(safe.length?safe:TOWNS,P.x,P.y));return false}
  /* (clear of what is drawn of the place they held you at (the owner, 2026-11-30: "I tapped and it seems my unit cannot move to that
     location", captured and released at a hideout): set down at its front, within a few px of its picture's footing (march.js
     siteFooting: walls to your marching men, never to your hero's way), your men stood against it and your band could not march
     off, every tap round it (a probe of seed 1's 76 lairs: 152 taps of 152 from there). Now, if you stand within release.clear px of
     it, the nearest spot that is not, on ground you can walk off (loose), searched ring by ring out to loose.near tiles, its front
     (south) first) */
  static offFooting(s){if(typeof siteFooting!=='function')return;const R=siteFooting(s),m=CAPTIVITY.release.clear,near=(x,y)=>R.some(r=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m);
    if(!near(P.x,P.y))return;const x0=P.x,y0=P.y,N=CAPTIVITY.release.loose.near*TILE;
    for(let d=4;d<=N;d+=4)for(let k=0;k<16;k++){const a=Math.PI/2+Math.ceil(k/2)*Math.PI/8*(k&1?1:-1),x=x0+Math.cos(a)*d,y=y0+Math.sin(a)*d;if(walkAt(x,y)&&!near(x,y)&&this.loose(x,y)){P.x=x;P.y=y;return}}}
  // (free, nothing of before holds you: no way, chase, follow, pitch or road trip still running, no page of a place or a fight, no
  //  camp or stay left where you were taken; your army stands where you do)
  static unbind(){P.tx=P.ty=null;P.stuck=0;G.chase=null;G.follow=null;G.pitch=null;G.byRoad=null;G.site=null;G.enc=null;P.stay=null;
    if(P.camp){P.camp=null;CampSite.strike('you')}const a=MARCH_ARMIES.get(P);if(a)a.relocate(P.x,P.y)}
  // their stash: where it is (where they kept you, else placeOf), and the quest that marks it; null: nowhere
  // (since: the day it was taken)
  static stash(c,gold,gear,since=G.day){const holder=c.at||this.placeOf(c);
    if(!holder)return null;const home=Spatial.nearestHolding(P.x,P.y),q=Quest.make('stash',home,null,{holder,gold,gear,by:c.name,since});return q&&q.accept()?q:null}
  // your fit troops scattered: a share of each group (by your band's morale and your Leadership) finds you within days; the rest
  // are lost. How many may come back
  static scatter(){const X=CAPTIVITY.scatter,share=clamp(X.base+P.morale/100*X.morale+skill('lead')*X.lead,X.min,X.max),r=partyRoster(P);let back=0;
    for(const g of r.groups.slice()){const n=Math.round(g.count*share);r.remove(g.type,g.count,g.id);if(n){this.scattered.push({type:g.type,n,at:Clock.hours()+24*rint(...X.days)});back+=n}}return back}
  // each hour: the scattered who reach you rejoin (if there is room for them); a captivity left open by a load opens again
  static hour(){if(this.held){if(!this.held.prison&&!this.held.work&&G.mode==='world'&&!G.modal)this.open();return}const now=Clock.hours(),r=partyRoster(P);
    for(const s of this.scattered.filter(s=>s.at<=now)){this.scattered.splice(this.scattered.indexOf(s),1);let k=0;while(k<s.n&&partyRoom()>0&&r.canAdd(s.type)&&r.add(s.type,1))k++;
      log(k?k+' of your scattered '+ST[s.type].n.toLowerCase()+(k>1?'s':'')+' find you again.':'Your scattered '+ST[s.type].n.toLowerCase()+'s find no room in your band, and go their way.',k?'good':'bad','war')}}
  static save(){return this.held||this.scattered.length?{held:this.held,scattered:this.scattered}:null}
  static load(v){this.held=v?.held||null;this.scattered=v?.scattered||[]}
}
/* the stash's quest (a side quest, never offered on a board; step kind 'stash', story/steps.js StepQuest): its holder a camp or
   hideout (cleared: won) or a holding (raided by you, or yours or your realm's: won); won, what is left of its gold and gear
   (Captivity.stashShare by the days since it was taken, since: all of it at first, stash.back's second after stash.fade days). Its
   gear can be bought back from a fence in any tavern (Captivity.fenceCard). Its days up, or its holder cleared by another: sold. */
class StashQuest extends StepQuest{
  setup(t,lord,s){this.holder=s.holder;this.gold=s.gold||0;this.gear=s.gear||[];this.by=s.by;this.since=s.since??G.day;this.days=Math.max(CAPTIVITY.stash.least,CAPTIVITY.stash.days-(G.day-this.since));this.prize={};this.forfeit={};this.reward=StepQuest.reward({});
    const h=this.place();if(!h)return false;this.to={k:'spot',x:h.x,y:h.y,name:h.name,...(h.town?{town:h.town.name}:{})};this.x=h.x;this.y=h.y;this.giver=t.name;
    this.title='Take back what they took';this.text=cap1(s.by)+' keep '+this.what()+' in '+h.name+'. '+(this.holder.k==='site'?'Clear it out':'Raid it')+' and what is left of it is yours again: all of it at first, less as they spend it ('+Math.round(CAPTIVITY.stash.back[1]*100)+'% after '+CAPTIVITY.stash.fade+' days); a fence in any tavern sells the gear back. In '+this.days+' days it is sold off.'}
  // (its holder: the camp or hideout bound, or the holding)
  place(){return Captivity.spot(this.holder)}
  what(){return [this.gold&&this.gold+' gold',this.gear.length&&this.gear.length+' piece'+(this.gear.length>1?'s':'')+' of your gear'].filter(Boolean).join(' and ')||'nothing now'}
  begin(){const h=this.place();if(h?.site)h.site.seen=true}
  get deed(){return this.holder?.k==='site'?'site:cleared':'holding:raided'}
  hits(d){const h=this.holder;return h.k==='site'?!!d.site&&d.site.i===h.i&&d.site.seed===h.seed:!!d.town&&d.town.name===h.town}
  // (the share of it still there today)
  share(){return Captivity.stashShare(G.day-(this.since??G.day))}
  // (won: what is left of the gold and of the gear, the rest spent or sold)
  finish(){const k0=this.share(),g=Math.round(this.gold*k0),n=Math.round(this.gear.length*k0),got=[];P.gold+=g;if(g)got.push(g+' gold');
    let k=0;for(const id of this.gear.slice(0,n))if(invAdd('gear',id,1))k++;if(k)got.push(k+' piece'+(k>1?'s':'')+' of your gear');
    this.lines={cleared:'In their chest you find '+(got.join(' and ')||'nothing left of yours')+'.'};this.pay('won','cleared')}
  todo(){return (this.holder.k==='site'?'Clear ':'Raid ')+this.to.name+' ('+Math.round(this.share()*100)+'% of it is there still), or buy your gear back from a fence.'}
  lapse(){const h=this.place();if(!h||h.site?.cleared)return this.over('gone','gone');if(h.town&&(h.town.owner==='player'||P.fac&&h.town.owner===P.fac))return this.finish();super.lapse()}
  sayOf(k){return {late:'What they took has been sold off.',gone:'Their stash is gone: someone else got there first.'}[k]||super.sayOf(k)}
}
defineKind('step','stash',{cls:StashQuest});
// a fence in a tavern (ui/town.js Tavern): a card while a stash of yours holds gear, its Buy back at stash.fence of its price
Captivity.fenceCard=(t,race)=>{const qs=P.quests.filter(q=>q.type==='stash'&&q.gear?.length).map(q=>Quest.as(q));if(!qs.length)return null;
  return {pic:personPic('merchant',race,2),name:'A fence',role:'Deals in what was taken',facts:qs.map(q=>q.gear.length+' piece'+(q.gear.length>1?'s':'')+' of your gear, from '+q.by),
    acts:qs.map(q=>{const p=Captivity.fencePrice(q);return ['held-fence',q.id,'Buy back '+p+'g',P.gold<p?'You have '+P.gold+'g':'']})}};
Captivity.fencePrice=q=>Math.max(5,Math.round(q.gear.reduce((n,id)=>n+gearPrice(id),0)*CAPTIVITY.stash.fence/5)*5);
onAct('held-',(a,arg)=>{if(a==='held-fence'){const q=P.quests.find(q=>q.id===+arg||q.id===arg);if(!q)return;const Q=Quest.as(q),p=Captivity.fencePrice(Q);if(P.gold<p)return;
  // (what your bag takes, at its share of the price: the rest the fence keeps for you. A full bag paid the whole and lost it all)
  const left=[];let k=0,sum=0;for(const id of Q.gear){if(invAdd('gear',id,1)){k++;sum+=gearPrice(id)*CAPTIVITY.stash.fence}else left.push(id)}
  if(!k){log('Your bag is full: the fence keeps your gear for you.','bad','story',Q.journalKey);return}const paid=left.length?Math.min(p,Math.max(5,Math.round(sum/5)*5)):p;P.gold-=paid;Q.gear=left;
  log('You buy back '+k+' piece'+(k>1?'s':'')+' of your gear from a fence for '+paid+' gold'+(left.length?': '+left.length+' more wait there, your bag is full.':'.'),'gold','story',Q.journalKey);if(!Q.gold&&!left.length)Q.over('bought','bought');if(G.town){updateHUD(true);renderTown()}return}Captivity.act(a,arg)});
onWorld(()=>{Captivity.held=null;Captivity.scattered=[];Captivity.cv=null});
Systems.add({name:'captivity',order:{hour:160},hour:()=>Captivity.hour()});
Saves.add({key:'captivity',order:330,defaults:null,save:()=>Captivity.save(),load:v=>Captivity.load(v)});
